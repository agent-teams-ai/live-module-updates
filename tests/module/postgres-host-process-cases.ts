import assert from "node:assert/strict";
import { mkdir, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { nativeDescriptors, startOwner, type OwnedProcess } from "../qualification/postgres-authority/process-fixture.ts";
import { eventually, processState } from "../qualification/postgres-authority/scenario-support.ts";
import { sql, type PostgresCluster } from "../qualification/postgres-authority/infrastructure.ts";
import type { PostgresHostFixture } from "./postgres-host-fixture.ts";

function record(value: unknown): Record<string, unknown> {
  assert.ok(typeof value === "object" && value !== null && !Array.isArray(value)); return value as Record<string, unknown>;
}
function string(value: unknown): string { assert.equal(typeof value, "string"); assert.ok(typeof value === "string"); return value; }
function count(value: unknown): number { assert.ok(typeof value === "number" && Number.isSafeInteger(value)); return value; }
async function observed<T>(flight: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([flight, new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => { reject(new Error("installed Host process observation timed out")); }, 15_000); timer.unref();
    })]);
  } finally { if (timer !== undefined) { clearTimeout(timer); } }
}
interface NativeHost { readonly native: OwnedProcess; readonly directory: string; readonly ready: Record<string, unknown> }
async function call(owner: NativeHost, op: string, fields: Readonly<Record<string, unknown>> = {}): Promise<unknown> {
  await owner.native.send({ op, ...fields });
  const reply = record(await observed(owner.native.nextMessage()));
  assert.equal(reply["ok"], true, string(reply["error"] ?? "Host command failed: " + op));
  return reply["value"];
}
async function refusal(owner: NativeHost, op: string): Promise<void> {
  await owner.native.send({ op }); const reply = record(await observed(owner.native.nextMessage()));
  assert.equal(reply["ok"], false); assert.ok(string(reply["error"]).length > 0);
}
const snapshot = (witness: unknown): Record<string, unknown> => record(record(witness)["state"]);
const history = (witness: unknown): Record<string, unknown> => record(snapshot(witness)["history"]);
async function useful(owner: NativeHost, generation: string): Promise<void> {
  assert.deepEqual(await call(owner, "invoke", { text: "useful" }), {
    status: "returned", generationId: generation, value: generation + ":document-" + generation + " — Мир 🌍:useful",
  });
}
async function descriptors(owner: NativeHost, generation: string, expected: number): Promise<readonly number[]> {
  const actual = await nativeDescriptors(owner.native.pid, join(owner.directory, generation + ".txt"));
  assert.equal(actual.length, expected, "actual " + generation + " descriptors for native PID " + owner.native.pid); return actual;
}
async function foreign(owner: NativeHost): Promise<void> {
  assert.equal((await nativeDescriptors(owner.native.pid, join(owner.directory, "foreign.txt"))).length, 1,
    "Host cleanup changed a descriptor outside its custody");
}

async function publishWhileOldWorkIsHeld(owner: NativeHost): Promise<unknown> {
  const originalDescriptor = await descriptors(owner, "A", 1);
  await call(owner, "hold-invocation");
  await eventually("the original A invocation reached its held work", () => call(owner, "witness"),
    value => record(value)["heldInvocationEntered"] === true);
  assert.deepEqual(await call(owner, "start", { generation: "B", attempt: "original-B" }), { status: "started" });
  const published = record(await call(owner, "first-publication", { attempt: "original-B" }));
  assert.equal(published["status"], "committed"); await useful(owner, "B");
  const overlapping = record(await call(owner, "witness")); assert.equal(overlapping["heldInvocationSettled"], false);
  assert.equal(record(overlapping["closes"])["A"], undefined, "old work must drain before any cleanup call");
  assert.deepEqual(await descriptors(owner, "A", 1), originalDescriptor); await descriptors(owner, "B", 1); await foreign(owner);
  await call(owner, "release-invocation"); const originalResult = await call(owner, "held-result");
  assert.deepEqual(originalResult, { status: "returned", generationId: "A", value: "A:document-A — Мир 🌍:held-A" });
  const completed = record(await call(owner, "completion", { attempt: "original-B" }));
  assert.equal(record(completed["publication"])["status"], "committed");
  await descriptors(owner, "A", 0); await descriptors(owner, "B", 1);
  assert.deepEqual(record(await call(owner, "witness"))["physicalCloses"], { A: 1 });
  return { originalDescriptor, overlapping, originalResult, publication: published };
}

async function inspectCleanupDebt(cleanup: NativeHost, canonical: () => Promise<Record<string, unknown>>): Promise<unknown> {
  assert.equal(cleanup.ready["attachment"], "attached");
  const originalDescriptor = await descriptors(cleanup, "A", 1); await useful(cleanup, "A");
  const incomplete = record(await call(cleanup, "close")); assert.equal(incomplete["complete"], false); assert.equal(incomplete["runtimeReleased"], false);
  const retainedAuthority = await canonical(); assert.equal(retainedAuthority["released"], false);
  assert.deepEqual(await descriptors(cleanup, "A", 1), originalDescriptor); await foreign(cleanup);
  assert.equal(record(await call(cleanup, "close"))["complete"], false);
  assert.equal((await canonical())["released"], false, "ordinary close cannot release durable authority while native cleanup debt remains");
  assert.deepEqual(record(await call(cleanup, "witness"))["closes"], { A: 1 }, "ordinary close must preserve original settled cleanup debt");
  await call(cleanup, "cleanup", { value: true }); const retried = record(await call(cleanup, "retry"));
  assert.equal(retried["complete"], true); assert.equal(retried["runtimeReleased"], true);
  const releasedAuthority = await canonical(); assert.equal(releasedAuthority["released"], true);
  await descriptors(cleanup, "A", 0); await foreign(cleanup);
  const released = record(await call(cleanup, "witness")); assert.deepEqual(released["closes"], { A: 2 }); assert.deepEqual(released["physicalCloses"], { A: 1 });
  return { incomplete, retried, released, originalDescriptor, authorityReleasedBeforeRetry: retainedAuthority["released"], authorityReleasedAfterRetry: releasedAuthority["released"] };
}

async function inspectFailedBootstrap(failed: NativeHost, canonical: () => Promise<Record<string, unknown>>): Promise<unknown> {
  assert.equal(failed.ready["attachment"], "failed");
  assert.equal(snapshot(failed.ready["witness"])["serving"], false); await descriptors(failed, "A", 1);
  assert.equal((await canonical())["released"], false, "failed attachment cannot discharge native bootstrap custody");
  await refusal(failed, "attach"); const bootClose = record(await call(failed, "close"));
  assert.equal(bootClose["complete"], false); assert.equal(bootClose["bootstrapReleased"], false);
  const retainedAuthority = await canonical(); assert.equal(retainedAuthority["released"], false);
  const bootDebt = record(await call(failed, "witness")); assert.deepEqual(bootDebt["captures"], { A: 1 }); assert.deepEqual(bootDebt["closes"], { A: 1 });
  await call(failed, "cleanup", { value: true }); const bootRetry = record(await call(failed, "retry"));
  assert.equal(bootRetry["complete"], true); assert.equal(bootRetry["bootstrapReleased"], true);
  const releasedAuthority = await canonical(); assert.equal(releasedAuthority["released"], true);
  await descriptors(failed, "A", 0); await foreign(failed);
  return { bootClose, bootDebt, bootRetry, authorityReleasedBeforeRetry: retainedAuthority["released"], authorityReleasedAfterRetry: releasedAuthority["released"] };
}

/** Installed ./postgres, real kernel exclusion and real PG persistence. No authority answer is supplied by this observer. */
export async function runPostgresHostProcessCases({ fixture, cluster }: { readonly fixture: PostgresHostFixture; readonly cluster: PostgresCluster }): Promise<void> {
  const owners: OwnedProcess[] = []; const failures: unknown[] = [];
  const rows: { readonly name: string; readonly outcome: "passed"; readonly evidence: unknown }[] = [];
  const connection = { host: cluster.connection.socket, database: cluster.connection.database, user: cluster.connection.user };
  const script = fixture.worker("postgres-host-process-worker.ts");
  async function configuration(domainId: string, options: { readonly cleanupAllowed?: boolean; readonly failInitial?: boolean; readonly existing?: boolean } = {}) {
    const directory = join(fixture.directory, domainId); await mkdir(directory);
    await Promise.all(["A", "B", "C", "D", "E", "F"].map(generation => writeFile(join(directory, generation + ".txt"), "document-" + generation + " — Мир 🌍")));
    await writeFile(join(directory, "foreign.txt"), "foreign custody");
    return { directory, domainId, connection, ...options };
  }
  async function launch(config: Awaited<ReturnType<typeof configuration>>): Promise<OwnedProcess> {
    const native = await startOwner({ lockFile: join(config.directory, "host.lock"), script, args: [JSON.stringify(config)] });
    owners.push(native); return native;
  }
  async function open(config: Awaited<ReturnType<typeof configuration>>): Promise<NativeHost> {
    const native = await launch(config); const ready = record(await observed(native.nextMessage()));
    assert.equal(ready["type"], "ready"); assert.equal(record(ready["witness"])["pid"], native.pid);
    return { native, directory: config.directory, ready };
  }
  async function canonical(domain: string): Promise<Record<string, unknown>> {
    return record(JSON.parse(await sql(cluster.connection,
      "SELECT document FROM lmu_authority_domains_v1 WHERE domain_id = :'domain';", { domain })));
  }
  async function killed(owner: NativeHost): Promise<void> {
    owner.native.signal("SIGKILL");
    assert.deepEqual(await observed(owner.native.exited), { code: null, signal: "SIGKILL" });
    assert.equal(await processState(owner.native.pid), "gone", "the original owner must actually leave procfs before reopen");
  }
  async function finished(owner: NativeHost): Promise<void> {
    assert.equal(record(await call(owner, "quit"))["complete"], true);
    assert.deepEqual(await observed(owner.native.exited), { code: 0, signal: null });
  }
  async function progress(name: string, evidence: unknown): Promise<void> {
    rows.push({ name, outcome: "passed", evidence });
    await writeFile(join(fixture.destination, "process-results.json"), JSON.stringify({ complete: false, rows }, null, 2) + "\n");
  }
  try {
    const config = await configuration("production-native-restart"); const first = await open(config);
    assert.equal(first.ready["attachment"], "attached"); await useful(first, "A"); await descriptors(first, "A", 1); await foreign(first);
    await refusal(first, "attach");
    assert.deepEqual(record(await call(first, "witness"))["captures"], { A: 1 }, "repeated attachment must not recapture the original native owner");
    const inode = await stat(join(config.directory, "host.lock"), { bigint: true });
    await progress("postgres-host-original-A-work-overlaps-useful-B", await publishWhileOldWorkIsHeld(first));
    const originalB = await call(first, "original", { attempt: "original-B" });
    assert.deepEqual(await call(first, "start", { generation: "C", attempt: "original-C", hold: true }), { status: "started" });
    const held = record(await eventually("C acquired only after durable original reservation", () => call(first, "witness"),
      value => record(record(value)["acquisitions"])["C"] === 1));
    const retainedBytes = count(history(held)["reservedBytes"]); assert.ok(retainedBytes > 0); assert.equal(history(held)["attempts"], 2);
    await descriptors(first, "B", 1); const heldDescriptors = await descriptors(first, "C", 1);
    const reservedC = record(await call(first, "original", { attempt: "original-C" }));
    assert.equal(reservedC["disposition"], "reserved"); assert.equal(reservedC["receipt"], undefined);
    const beforeStop = await canonical(config.domainId);
    first.native.signal("SIGSTOP");
    await eventually("the actual production Host is stopped by the kernel", () => processState(first.native.pid), value => value === "T");
    const contender = await launch(config);
    assert.deepEqual(await observed(contender.exited), { code: 73, signal: null });
    await assert.rejects(contender.nextMessage(), /native child closed/u);
    assert.deepEqual(await canonical(config.domainId), beforeStop, "a paused-owner contender must never mutate PostgreSQL authority");
    assert.deepEqual(await descriptors(first, "C", 1), heldDescriptors); await foreign(first);
    await progress("postgres-host-stopped-owner-excludes-contender", { pid: first.native.pid, contender: contender.pid, heldDescriptors, ownerEpoch: snapshot(held)["ownerEpoch"] });
    await killed(first);

    const second = await open({ ...config, existing: true }); assert.equal(second.ready["attachment"], "attached"); await useful(second, "B");
    const sameInode = await stat(join(config.directory, "host.lock"), { bigint: true });
    assert.equal(sameInode.dev, inode.dev); assert.equal(sameInode.ino, inode.ino);
    const restarted = second.ready["witness"];
    assert.ok(BigInt(string(snapshot(restarted)["ownerEpoch"])) > BigInt(string(snapshot(held)["ownerEpoch"])));
    assert.equal(history(restarted)["attempts"], 2); assert.equal(history(restarted)["reservedBytes"], retainedBytes);
    assert.deepEqual(record(restarted)["captures"], { B: 1 });
    await descriptors(second, "A", 0); await descriptors(second, "B", 1); await descriptors(second, "C", 0);
    const interruptedC = record(await call(second, "original", { attempt: "original-C" }));
    assert.deepEqual(interruptedC["request"], reservedC["request"]); assert.equal(interruptedC["disposition"], "interrupted");
    assert.equal(interruptedC["receipt"], undefined, "death must not fabricate a publication or cleanup receipt");
    assert.deepEqual(await call(second, "original", { attempt: "original-B" }), originalB);
    // Each identity guard is exercised with spare durable count/byte budget and a fresh local identity.
    // Rebinding the old attempt to D cannot be rejected merely because C was used; the separate C probe has a new attempt.
    assert.equal(history(restarted)["maxAttempts"], 3); assert.ok(retainedBytes < count(history(restarted)["maxBytes"]) / 2);
    for (const [attempt, generation] of [["original-C", "D"], ["replacement-C", "C"]] as const) {
      assert.deepEqual(await call(second, "start", { generation, attempt }), { status: "started" });
      const refusedIdentity = record(await call(second, "completion", { attempt }));
      assert.equal(record(refusedIdentity["preparation"])["status"], "failed");
      assert.equal(record(refusedIdentity["publication"])["status"], "not-requested");
      await call(second, "reconcile"); await descriptors(second, generation, 0);
      const identityWitness = await call(second, "witness");
      assert.equal(record(record(identityWitness)["acquisitions"])[generation], undefined);
      assert.equal(history(identityWitness)["attempts"], 2); assert.equal(history(identityWitness)["reservedBytes"], retainedBytes);
    }
    assert.deepEqual(await call(second, "original", { attempt: "original-C" }), interruptedC, "identity refusals must retain the complete interrupted original");
    assert.deepEqual(await call(second, "original", { attempt: "replacement-C" }), { status: "unknown" });
    await progress("postgres-host-killed-owner-reconstructs-canonical-original", { pid: second.native.pid, ownerEpoch: snapshot(restarted)["ownerEpoch"],
      originalB, interruptedC, history: history(restarted), identityProbesWithSpareCapacity: [["original-C", "D"], ["replacement-C", "C"]] });
    await useful(second, "B");
    assert.deepEqual(await call(second, "start", { generation: "E", attempt: "original-E" }), { status: "started" });
    const filled = record(await call(second, "completion", { attempt: "original-E" }));
    assert.equal(record(filled["publication"])["status"], "committed"); await useful(second, "E");
    await descriptors(second, "B", 0); await descriptors(second, "E", 1);
    const filledHistory = history(await call(second, "witness")); assert.equal(filledHistory["attempts"], 3);
    const fullBytes = count(filledHistory["reservedBytes"]); assert.ok(fullBytes > retainedBytes);
    assert.equal(await call(second, "enabled", { value: false }), "applied");
    assert.equal(snapshot(await call(second, "witness"))["serving"], false);
    await killed(second);

    const third = await open({ ...config, existing: true }); assert.equal(third.ready["attachment"], "disabled");
    const disabled = third.ready["witness"];
    assert.equal(snapshot(disabled)["enabled"], false); assert.equal(snapshot(disabled)["serving"], false);
    assert.deepEqual(record(disabled)["captures"], {}); assert.deepEqual(record(disabled)["acquisitions"], {});
    assert.equal(history(disabled)["attempts"], 3); assert.equal(history(disabled)["reservedBytes"], fullBytes);
    await descriptors(third, "E", 0); await foreign(third);
    assert.deepEqual(await call(third, "original", { attempt: "original-B" }), originalB);
    assert.equal(await call(third, "enabled", { value: true }), "applied"); assert.equal(await call(third, "attach"), "attached");
    await useful(third, "E");
    assert.deepEqual(await call(third, "start", { generation: "F", attempt: "over-capacity-F" }), { status: "started" });
    const capped = record(await call(third, "completion", { attempt: "over-capacity-F" }));
    assert.equal(record(capped["preparation"])["status"], "failed"); assert.equal(record(capped["publication"])["status"], "not-requested");
    await call(third, "reconcile");
    const full = await call(third, "witness"); assert.equal(history(full)["attempts"], 3); assert.equal(history(full)["reservedBytes"], fullBytes);
    assert.equal(record(record(full)["acquisitions"])["F"], undefined); await descriptors(third, "F", 0); await useful(third, "E");
    assert.deepEqual(await call(third, "original", { attempt: "original-B" }), originalB, "exact terminal history stays readable at capacity");
    assert.deepEqual(await call(third, "original", { attempt: "over-capacity-F" }), { status: "unknown" });
    await progress("postgres-host-disabled-and-full-history-survive-restart", { disabled, full, originalB });

    assert.equal(record(await call(third, "close"))["complete"], true); await descriptors(third, "E", 0); await foreign(third);
    await refusal(third, "attach"); await finished(third);

    const cleanupConfig = await configuration("production-native-cleanup", { cleanupAllowed: false });
    const cleanup = await open(cleanupConfig);
    await progress("postgres-host-explicit-cleanup-retry-releases-original-descriptor", await inspectCleanupDebt(cleanup, () => canonical(cleanupConfig.domainId)));
    await finished(cleanup);

    const failedConfig = await configuration("production-native-initial-failure", { cleanupAllowed: false, failInitial: true });
    const failed = await open(failedConfig);
    await progress("postgres-host-failed-initial-attachment-retains-cleanup-custody", await inspectFailedBootstrap(failed, () => canonical(failedConfig.domainId)));
    await finished(failed);
  } catch (cause) { failures.push(cause); }
  const joined = await Promise.allSettled(owners.map(owner => owner.close()));
  for (const result of joined) { if (result.status === "rejected") { failures.push(result.reason); } }
  await writeFile(join(fixture.destination, "process-results.json"), JSON.stringify({ complete: failures.length === 0, rows,
    failures: failures.map(cause => cause instanceof Error ? cause.stack ?? cause.message : String(cause)) }, null, 2) + "\n");
  if (failures.length === 1) { throw failures[0]; }
  if (failures.length > 1) { throw new AggregateError(failures, "installed PostgreSQL Host process qualification failed"); }
}
