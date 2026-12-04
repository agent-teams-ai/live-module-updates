import assert from "node:assert/strict";
import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { readFile, readdir, stat } from "node:fs/promises";
import { createBoundedWriter, readBoundedLines, type CohortLane } from "./cohort-wire.ts";

export interface NativeExit { readonly code: number | null; readonly signal: NodeJS.Signals | null }
export class NativeProcessClosedError extends Error {}
export interface LineProcess {
  readonly pid: number;
  readonly exited: Promise<NativeExit>;
  readonly captured: Promise<void>;
  readonly running: () => boolean;
  readonly nextLine: () => Promise<string>;
  readonly send: (text: string, lane?: CohortLane | "ordinary") => Promise<void>;
  readonly signal: (signal: NodeJS.Signals) => void;
  readonly stderr: () => string;
  /** Join this child only. Its exit does not prove a database operation settled. */
  readonly close: () => Promise<void>;
}

/** Bounded line transport shared by the actual Host and interactive psql child. */
export async function observeProcess(child: ChildProcessWithoutNullStreams, maximumLineBytes = 1_048_576): Promise<LineProcess> {
  const spawned = Promise.withResolvers<void>();
  const exited = Promise.withResolvers<NativeExit>();
  const readers: PromiseWithResolvers<string>[] = [];
  const lines: string[] = [];
  let queuedBytes = 0;
  let errors = Buffer.alloc(0);
  let failure: unknown;
  let stopped = false;
  let closing: Promise<void> | undefined;
  const writer = createBoundedWriter(child.stdin);
  function fail(cause: unknown): void {
    failure ??= cause;
    for (const reader of readers.splice(0)) { reader.reject(failure); }
  }
  child.once("spawn", () => { spawned.resolve(); });
  child.once("error", cause => { fail(cause); spawned.reject(cause); });
  child.once("exit", () => { stopped = true; });
  child.once("close", (code, signal) => {
    stopped = true;
    exited.resolve({ code, signal });
    const cause = new NativeProcessClosedError("native child closed: " + JSON.stringify({ code, signal, stderr: errors.toString("utf8") }));
    // Preserve every final captured line before notifying outstanding readers of EOF.
    void captured.then(() => { fail(cause); return null; }, fail);
  });
  child.stdin.on("error", fail);
  child.stderr.on("data", (chunk: Buffer) => {
    const retained = chunk.subarray(Math.max(0, chunk.length - 65_536));
    errors = Buffer.concat([errors.subarray(Math.max(0, errors.length + retained.length - 65_536)), retained]);
  });
  const captured = readBoundedLines(child.stdout, maximumLineBytes, text => {
    const line = text.replace(/\r$/, ""); const reader = readers.shift();
    if (reader === undefined) {
      const bytes = Buffer.byteLength(line, "utf8") + 1;
      assert.ok(lines.length < 256 && queuedBytes + bytes <= maximumLineBytes * 4, "native reply queue exceeds fixture bound");
      queuedBytes += bytes; lines.push(line);
    } else { reader.resolve(line); }
  });
  void captured.catch((cause: unknown) => { fail(cause); if (!stopped) { child.kill("SIGKILL"); } });
  await spawned.promise;
  assert.ok(child.pid !== undefined, "spawned child has no native PID");
  return {
    pid: child.pid, exited: exited.promise, captured, running: () => !stopped,
    nextLine: () => {
      const line = lines.shift();
      if (line !== undefined) { queuedBytes -= Buffer.byteLength(line, "utf8") + 1; return Promise.resolve(line); }
      if (failure !== undefined) { return Promise.reject(failure); }
      if (readers.length >= 256) { return Promise.reject(new Error("native reader queue exceeds fixture bound")); }
      const reader = Promise.withResolvers<string>(); readers.push(reader); return reader.promise;
    },
    send: (text, lane = "ordinary") => writer.writeLine(text, lane),
    signal: signal => { if (!stopped) { child.kill(signal); } }, stderr: () => errors.toString("utf8"),
    close: () => {
      closing ??= (async () => { if (!stopped) { child.kill("SIGKILL"); } await exited.promise; })();
      return closing;
    },
  };
}

export interface OwnedProcess extends Omit<LineProcess, "nextLine" | "send"> {
  readonly nextMessage: () => Promise<unknown>;
  readonly send: (message: unknown, lane?: CohortLane | "ordinary") => Promise<void>;
}
export interface OwnerLaunch {
  readonly lockFile: string;
  readonly script: string;
  readonly args?: readonly string[];
  readonly environment?: Readonly<Record<string, string>>;
  readonly maximumLineBytes?: number;
}

/** The exec'd Node process, not a parent helper, physically holds the flock. */
export async function startOwner(options: OwnerLaunch): Promise<OwnedProcess> {
  const child = spawn("flock", ["--no-fork", "--nonblock", "--conflict-exit-code=73", options.lockFile,
    process.execPath, options.script, ...options.args ?? []], {
    env: { ...process.env, ...options.environment }, stdio: ["pipe", "pipe", "pipe"],
  });
  const native = await observeProcess(child, options.maximumLineBytes);
  return { ...native,
    nextMessage: async () => { const value: unknown = JSON.parse(await native.nextLine()); return value; },
    send: (message, lane) => native.send(JSON.stringify(message) + "\n", lane),
  };
}

/** Independent kernel census: aliases/hardlinks are compared by device/inode. */
export async function nativeDescriptors(pid: number, file: string): Promise<readonly number[]> {
  const target = await stat(file, { bigint: true });
  const root = "/proc/" + String(pid) + "/fd";
  const found: number[] = [];
  for (const name of await readdir(root)) {
    try {
      const descriptor = await stat(root + "/" + name, { bigint: true });
      if (descriptor.dev === target.dev && descriptor.ino === target.ino) { found.push(Number(name)); }
    } catch (cause) {
      // A transient inspection descriptor may close between readdir and stat.
      if (!(cause instanceof Error && "code" in cause && cause.code === "ENOENT")) { throw cause; }
    }
  }
  return found;
}

const absent = (cause: unknown): boolean => cause instanceof Error && "code" in cause && cause.code === "ENOENT";

async function liveIdentity(pid: number): Promise<string> {
  let value: string;
  try { value = await readFile("/proc/" + pid + "/stat", "utf8"); }
  catch (cause) {
    if (absent(cause)) { throw new NativeProcessClosedError("native census parent is gone: " + pid, { cause }); }
    throw cause;
  }
  const end = value.lastIndexOf(")"); const fields = value.slice(end + 2).trim().split(/\s+/u);
  assert.ok(value.startsWith(String(pid) + " (") && end > 0 && /^[A-Z]$/u.test(fields[0] ?? ""), "invalid native parent identity");
  const state = fields[0]; const started = fields[19];
  assert.ok(started !== undefined && /^\d+$/u.test(started), "native parent start time is unavailable");
  if (state === "Z" || state === "X") { throw new NativeProcessClosedError("native census parent has exited: " + pid); }
  return started;
}

async function childrenByParent(pid: number): Promise<readonly number[]> {
  const found: number[] = [];
  for (const name of await readdir("/proc")) {
    if (!/^[1-9]\d*$/u.test(name)) { continue; }
    let status: string;
    try { status = await readFile("/proc/" + name + "/status", "utf8"); }
    catch (cause) {
      // A sampled process may disappear after readdir or after its status file opens.
      if (absent(cause) || (cause instanceof Error && "code" in cause && cause.code === "ESRCH")) { continue; }
      throw cause;
    }
    const child = /^Pid:\s+([1-9]\d*)\s*$/mu.exec(status)?.[1];
    const parent = /^PPid:\s+(\d+)\s*$/mu.exec(status)?.[1];
    assert.ok(child === name && parent !== undefined, "native PPid census entry is unreadable: " + name);
    if (parent === String(pid)) { found.push(Number(child)); }
  }
  return found;
}

/** Observe the captured parent's children; this never adopts or terminates a PID. */
export async function nativeChildren(pid: number): Promise<readonly number[]> {
  assert.ok(Number.isSafeInteger(pid) && pid > 0, "native census requires an actual parent PID");
  const original = await liveIdentity(pid);
  let children: readonly number[];
  try {
    const value = await readFile("/proc/" + pid + "/task/" + pid + "/children", "utf8");
    const names = value.trim().split(/\s+/u).filter(Boolean);
    assert.ok(names.every(name => /^[1-9]\d*$/u.test(name)), "invalid native children census");
    children = names.map(Number);
  } catch (cause) {
    // Some Linux procfs profiles omit this optional file. Only its absence
    // permits the PPid census; permission and unknown failures remain failures.
    if (!absent(cause)) { throw cause; }
    children = await childrenByParent(pid);
  }
  assert.equal(await liveIdentity(pid), original, "native census parent identity changed during observation");
  assert.ok(children.every(child => Number.isSafeInteger(child) && child > 0));
  return children.toSorted((left, right) => left - right);
}
