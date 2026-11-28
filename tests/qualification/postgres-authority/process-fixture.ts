import assert from "node:assert/strict";
import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { readdir, stat } from "node:fs/promises";

export interface NativeExit { readonly code: number | null; readonly signal: NodeJS.Signals | null }
export interface LineProcess {
  readonly pid: number;
  readonly exited: Promise<NativeExit>;
  readonly nextLine: () => Promise<string>;
  readonly send: (text: string) => Promise<void>;
  readonly signal: (signal: NodeJS.Signals) => void;
  readonly stderr: () => string;
  /** Join this child only. Its exit does not prove a database operation settled. */
  readonly close: () => Promise<void>;
}

/** Bounded line transport shared by the actual Host and interactive psql child. */
export async function observeProcess(child: ChildProcessWithoutNullStreams): Promise<LineProcess> {
  const spawned = Promise.withResolvers<void>();
  const exited = Promise.withResolvers<NativeExit>();
  const readers: PromiseWithResolvers<string>[] = [];
  const lines: string[] = [];
  let pending = "";
  let errors = "";
  let failure: unknown;
  let stopped = false;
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
    fail(new Error("native child closed: " + JSON.stringify({ code, signal, stderr: errors })));
  });
  child.stdin.on("error", fail);
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (text: string) => { errors = (errors + text).slice(-65_536); });
  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (text: string) => {
    pending += text;
    if (pending.length > 1_048_576) {
      fail(new Error("native line exceeds fixture output bound")); child.kill("SIGKILL"); return;
    }
    for (let end = pending.indexOf("\n"); end >= 0; end = pending.indexOf("\n")) {
      const line = pending.slice(0, end).replace(/\r$/, ""); pending = pending.slice(end + 1);
      const reader = readers.shift();
      if (reader === undefined) { lines.push(line); } else { reader.resolve(line); }
    }
    if (lines.length > 256) { fail(new Error("native reply queue exceeds fixture bound")); child.kill("SIGKILL"); }
  });
  await spawned.promise;
  assert.ok(child.pid !== undefined, "spawned child has no native PID");
  return {
    pid: child.pid, exited: exited.promise,
    nextLine: () => {
      const line = lines.shift();
      if (line !== undefined) { return Promise.resolve(line); }
      if (failure !== undefined) { return Promise.reject(failure); }
      if (readers.length >= 256) { return Promise.reject(new Error("native reader queue exceeds fixture bound")); }
      const reader = Promise.withResolvers<string>(); readers.push(reader); return reader.promise;
    },
    send: text => new Promise<void>((resolve, reject) => {
      child.stdin.write(text, cause => { if (cause) { reject(cause); } else { resolve(); } });
    }),
    signal: signal => { if (!stopped) { child.kill(signal); } }, stderr: () => errors,
    close: async () => { if (!stopped) { child.kill("SIGKILL"); } await exited.promise; },
  };
}

export interface OwnedProcess extends Omit<LineProcess, "nextLine" | "send"> {
  readonly nextMessage: () => Promise<unknown>;
  readonly send: (message: unknown) => Promise<void>;
}
export interface OwnerLaunch {
  readonly lockFile: string;
  readonly script: string;
  readonly args?: readonly string[];
  readonly environment?: Readonly<Record<string, string>>;
}

/** The exec'd Node process, not a parent helper, physically holds the flock. */
export async function startOwner(options: OwnerLaunch): Promise<OwnedProcess> {
  const child = spawn("flock", ["--no-fork", "--nonblock", "--conflict-exit-code=73", options.lockFile,
    process.execPath, options.script, ...options.args ?? []], {
    env: { ...process.env, ...options.environment }, stdio: ["pipe", "pipe", "pipe"],
  });
  const native = await observeProcess(child);
  return { ...native,
    nextMessage: async () => { const value: unknown = JSON.parse(await native.nextLine()); return value; },
    send: message => native.send(JSON.stringify(message) + "\n"),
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
