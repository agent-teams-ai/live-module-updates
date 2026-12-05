import assert from "node:assert/strict";
import fs, { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { setImmediate } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { NativeProcessClosedError, nativeChildren, startOwner, type OwnedProcess } from "../qualification/postgres-authority/process-fixture.ts";
import { processState } from "../qualification/postgres-authority/scenario-support.ts";

const probe = fileURLToPath(new URL("../qualification/postgres-authority/process-probe.ts", import.meta.url));
function ready(value: unknown, owner: OwnedProcess): void {
  assert.ok(typeof value === "object" && value !== null && "pid" in value && "lock" in value
    && "document" in value && "child" in value && "text" in value, "native owner readiness missing");
  assert.equal(value.pid, owner.pid, "flock wrapper retained authority outside actual Node owner");
  assert.ok(Array.isArray(value.lock) && value.lock.length === 1, "Node does not hold exactly one kernel lock descriptor");
  assert.ok(Array.isArray(value.document) && value.document.length === 1, "Node does not hold its native candidate descriptor");
  assert.equal(value.text, "Useful PostgreSQL Host document: Мир 🌍");
  const child = value.child;
  assert.ok(typeof child === "object" && child !== null && "lock" in child && "document" in child);
  assert.deepEqual(child.lock, [], "subprocess inherited the owner lock descriptor");
  assert.deepEqual(child.document, [], "subprocess inherited the candidate resource descriptor");
}
async function stopped(owner: OwnedProcess): Promise<void> {
  owner.signal("SIGSTOP");
  const deadline = Date.now() + 5_000;
  while (Date.now() < deadline) {
    if (/^State:\s+T\b/m.test(await readFile("/proc/" + String(owner.pid) + "/status", "utf8"))) { return; }
    await setImmediate();
  }
  assert.fail("kernel did not report the actual owner stopped");
}

await test("procfs process-state disappearance preserves other read and parse failures", async context => {
  const pid = 123;
  let response = Promise.resolve("Name:\tfixture\nState:\tS (sleeping)\n");
  const read = context.mock.method(fs, "readFile", async (path: unknown, encoding: unknown) => {
    assert.equal(path, "/proc/" + pid + "/status"); assert.equal(encoding, "utf8");
    return await response;
  });
  syncBuiltinESMExports();
  try {
    assert.equal(await processState(pid), "S");
    for (const code of ["ENOENT", "ESRCH"]) {
      const cause = Object.assign(new Error("process disappeared"), { code, syscall: code === "ESRCH" ? "read" : "open" });
      response = Promise.reject(cause);
      assert.equal(await processState(pid), "gone", code);
    }
    for (const cause of [
      ...["EACCES", "EPERM", "EIO", "ENOSYS"].map(code => Object.assign(new Error("procfs unavailable"), { code })),
      new Error("unknown read failure"), { code: "ESRCH" }, "untyped read failure", null,
    ]) {
      response = Promise.reject(cause);
      await assert.rejects(processState(pid), (actual: unknown) => actual === cause);
    }
    response = Promise.resolve("Name:\tfixture\n");
    await assert.rejects(processState(pid), { code: "ERR_ASSERTION" });
  } finally {
    read.mock.restore(); syncBuiltinESMExports();
  }
});

await test("actual Node PID retains flock while paused, releases on death, and excludes descriptor inheritance", { timeout: 20_000 }, async () => {
  const directory = await mkdtemp(join(tmpdir(), "lmu-owner-"));
  const lockFile = join(directory, "domain.lock"); const document = join(directory, "document.txt");
  const owners: OwnedProcess[] = [];
  const failures: unknown[] = [];
  const launch = async (): Promise<OwnedProcess> => {
    const owner = await startOwner({ lockFile, script: probe, args: ["owner", lockFile, document] });
    owners.push(owner); return owner;
  };
  try {
    await writeFile(document, "Useful PostgreSQL Host document: Мир 🌍");
    const first = await launch(); ready(await first.nextMessage(), first);
    const original = await stat(lockFile, { bigint: true });
    const liveContender = await launch();
    assert.deepEqual(await liveContender.exited, { code: 73, signal: null }, "live owner did not exclude contender");
    await assert.rejects(liveContender.nextMessage(), /native child closed/);
    await stopped(first);
    const pausedContender = await launch();
    assert.deepEqual(await pausedContender.exited, { code: 73, signal: null }, "paused owner lost kernel exclusion");
    await first.close(); assert.deepEqual(await first.exited, { code: null, signal: "SIGKILL" });
    const successor = await launch(); ready(await successor.nextMessage(), successor);
    const retained = await stat(lockFile, { bigint: true });
    assert.equal(retained.ino, original.ino); assert.equal(retained.dev, original.dev);
  } catch (cause) { failures.push(cause); }
  const joined = await Promise.allSettled(owners.map(owner => owner.close()));
  for (const result of joined) { if (result.status === "rejected") { failures.push(result.reason); } }
  if (joined.every(result => result.status === "fulfilled")) {
    try { await rm(directory, { recursive: true, force: true }); } catch (cause) { failures.push(cause); }
  }
  if (failures.length === 1) { throw new Error("native owner test failed; custody directory: " + directory, { cause: failures[0] }); }
  if (failures.length > 1) { throw new AggregateError(failures, "native owner failures; custody directory: " + directory); }
});

await test("native child census retains the actual child when procfs omits the optional children file", { timeout: 20_000 }, async context => {
  const directory = await mkdtemp(join(tmpdir(), "lmu-native-census-"));
  const lockFile = join(directory, "domain.lock"); const document = join(directory, "document.txt");
  await writeFile(document, "native child census");
  const owner = await startOwner({ lockFile, script: probe, args: ["parent", lockFile, document] });
  try {
    const value = await owner.nextMessage();
    assert.ok(typeof value === "object" && value !== null && "type" in value && "pid" in value && "child" in value && "observed" in value);
    assert.equal(value.type, "census-ready"); assert.equal(value.pid, owner.pid);
    assert.ok(typeof value.child === "number" && Number.isSafeInteger(value.child) && value.child > 0);
    const observed = value.observed; assert.ok(typeof observed === "object" && observed !== null && "pid" in observed);
    assert.equal(observed.pid, value.child, "parent did not retain its original captured native child");
    const optional = await readFile("/proc/" + owner.pid + "/task/" + owner.pid + "/children", "utf8").then(() => true, (cause: unknown) => {
      if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") { return false; } throw cause;
    });
    assert.deepEqual(await nativeChildren(owner.pid), [value.child], "actual native child missing from census");
    await stopped(owner);
    assert.deepEqual(await nativeChildren(owner.pid), [value.child], "quiesced parent lost its live original child");
    context.diagnostic(optional ? "actual children file census observed" : "actual live-parent PPid fallback observed: optional children file absent");
    owner.signal("SIGCONT"); await owner.send({ command: "close-original-child" });
    assert.deepEqual(await owner.nextMessage(), { type: "census-closed", child: value.child, exit: { code: null, signal: "SIGKILL" } });
    assert.deepEqual(await owner.exited, { code: 0, signal: null });
    await assert.rejects(nativeChildren(owner.pid), NativeProcessClosedError, "gone parent must not produce a false empty census");
  } finally {
    owner.signal("SIGCONT");
    if (owner.running()) { await owner.send({ command: "close-original-child" }); await owner.exited; }
    await owner.close(); await rm(directory, { recursive: true, force: true });
  }
});
