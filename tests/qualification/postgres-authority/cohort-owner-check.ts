import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import type { VerifiedArtifactFacts } from "@extension-foundation/node-artifact";
import { createCohortOwner, type CohortOwner } from "./cohort-owner.ts";
import { CohortProxy } from "./cohort-proxy.ts";
import { cohortOperationDigest } from "./cohort-wire.ts";
import { nativeDispositionComplete, type NativeAcquisitionKey } from "./installed-contract.ts";
import type { CohortIdentity, CohortOperation, CohortOutcome, CohortResult } from "./protocol.ts";

const [scenario, probe] = process.argv.slice(2);
assert.ok(probe !== undefined && (scenario === "lifecycle" || scenario === "debit" || scenario === "controls"
  || scenario === "history" || scenario === "observations" || scenario === "reservation-history"));
const directory = await mkdtemp(join(tmpdir(), "lmu-cohort-owner-"));
const owner = createCohortOwner(directory, probe);
const sender = {};
owner.attach(sender, "native-owner", "1", () => true);
let requestId = 0;
let expectedDebt = false;
const hasExpectedDebt = (): boolean => expectedDebt;
let paused: NativeAcquisitionKey | undefined;

const call = (operation: CohortOperation): Promise<CohortOutcome> => owner.dispatch(sender,
  { type: "native-request", id: "native-check/" + ++requestId, operation });
function key(id: string): NativeAcquisitionKey {
  return { domainId: "native-owner", ownerEpoch: "1", acquisitionId: id, generation: id.toUpperCase().replaceAll("-", "_") };
}
function path(identity: Pick<CohortIdentity, "key">): string {
  return join(directory, identity.key.domainId, identity.key.acquisitionId, "note.txt");
}
async function exists(file: string): Promise<boolean> {
  try { await stat(file); return true; }
  catch (cause) { if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") { return false; } throw cause; }
}
async function until(description: string, condition: () => boolean | Promise<boolean>): Promise<void> {
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) { if (await condition()) { return; } await delay(5); }
  assert.fail("native owner observation timed out: " + description);
}
function inspected(identity: CohortIdentity): ReturnType<CohortOwner["inspect"]>[number] {
  const observed = owner.inspect().find(entry => entry.key.acquisitionId === identity.key.acquisitionId);
  assert.ok(observed !== undefined); return observed;
}
function reserveOperation(id: string): Extract<CohortOperation, { action: "reserve" }> {
  const selected = key(id);
  return { action: "reserve", key: selected, selection: { acquisitionId: id, purpose: "prepare",
    artifactId: "native-artifact", sourceId: "native-source", generation: selected.generation, commandId: "native-command",
    path: path({ key: selected }) } };
}
async function reserve(id: string): Promise<CohortIdentity> {
  const outcome = await call(reserveOperation(id));
  assert.equal(outcome.status, "reserved");
  return { key: outcome.key, binding: outcome.binding };
}
function facts(mode: string): VerifiedArtifactFacts {
  const hash = `sha256:${"0".repeat(64)}` satisfies VerifiedArtifactFacts["digest"];
  return { repository: "owner-probe/" + mode, digest: hash,
    publisher: "native-probe", publisherKeyDigest: hash, target: "node", scope: "native-probe", contract: "document-probe",
    revision: 1, loader: "node-esm", entry: "index.js", files: [], signatureProfile: "cosign-direct-key", executableProfile: "self-contained-esm-v1" };
}
function launchOperation(identity: CohortIdentity, mode = "ready"): Extract<CohortOperation, { action: "launch" }> {
  const expected = facts(mode); return { action: "launch", ...identity, expected, content: { facts: expected, files: [] } };
}
function launch(identity: CohortIdentity, hold = false): Promise<CohortOutcome> {
  return call(launchOperation(identity, hold ? "held-ready" : "ready"));
}
async function ready(identity: CohortIdentity): Promise<void> {
  const outcome = await launch(identity); assert.equal(outcome.status, "ready");
  assert.ok(inspected(identity).pid !== undefined);
}
async function useful(identity: CohortIdentity): Promise<void> {
  const invocationId = "useful/" + identity.key.acquisitionId; const text = "Actual native document " + identity.key.generation + " — α🌿";
  assert.equal((await call({ action: "invoke", ...identity, invocationId, document: { revision: 1, text } })).status, "invoked");
  const chunk = await call({ action: "next", ...identity, invocationId, sequence: 0 });
  assert.ok(chunk.status === "chunk" && !chunk.done);
  assert.equal(Buffer.from(chunk.base64, "base64").toString("utf8"), text);
  assert.deepEqual(await call({ action: "next", ...identity, invocationId, sequence: 0 }), chunk, "same native chunk replay");
  const end = await call({ action: "next", ...identity, invocationId, sequence: 1 }); assert.ok(end.status === "chunk" && end.done);
  assert.equal((await call({ action: "finalized", ...identity, invocationId })).status, "finalized");
}
async function disposed(identity: CohortIdentity): Promise<void> {
  const operation = { action: "stop", key: identity.key, binding: identity.binding } as const;
  const original = await call(operation); assert.ok(original.status === "disposed");
  assert.equal(nativeDispositionComplete(original.disposition), true, "original native disposition is incomplete");
  assert.deepEqual(await call(operation), original, "repeated stop must join the original result");
  const observed = inspected(identity); assert.equal(observed.charged, false);
  if (observed.pid !== undefined) { assert.equal(await exists("/proc/" + observed.pid), false, "original native PID remains"); }
  assert.equal(await exists(path(identity)), false); assert.equal(await exists(join(directory, identity.key.domainId, identity.key.acquisitionId, "cohort.lock")), false);
}

async function lifecycle(): Promise<void> {
  const inert = await reserve("inert"); await disposed(inert);
  assert.equal(inspected(inert).disposition?.neverLaunched, true);
  const partial = await reserve("partial"); const originalLaunch = launch(partial, true);
  await until("original child acquired asset before readiness", async () => inspected(partial).pid !== undefined && await exists(path(partial)));
  assert.equal(inspected(partial).phase, "starting");
  await disposed(partial);
  assert.equal((await originalLaunch).status, "failed", "held original launch unexpectedly became ready");

  const corrupt = await reserve("corrupt"); await ready(corrupt);
  const originalInvoke = await call({ action: "invoke", ...corrupt, invocationId: "bad-reply", document: { revision: 1, text: "wrong-native-identity" } });
  assert.equal(originalInvoke.status, "failed");
  const stopped = await call({ action: "stop", ...corrupt }); assert.equal(stopped.status, "failed");
  const lookup = await call({ action: "lookup", ...corrupt }); assert.ok(lookup.status === "observed" && lookup.disposition !== null);
  assert.equal(nativeDispositionComplete(lookup.disposition), false, "protocol failure was laundered through cleanup lookup");
  assert.equal(inspected(corrupt).charged, true); expectedDebt = true;
}
async function pause(identity: CohortIdentity): Promise<void> {
  const pid = inspected(identity).pid; assert.ok(pid !== undefined); owner.signal(identity.key, "SIGSTOP"); paused = identity.key;
  await until("captured native child stopped by kernel", async () => /^State:\s+T\b/m.test(await readFile("/proc/" + pid + "/status", "utf8")));
}
async function debit(): Promise<void> {
  const a = await reserve("debit-a"); const b = await reserve("debit-b"); await ready(a); await ready(b); await useful(a); await useful(b);
  await pause(a);
  const originalStop = call({ action: "stop", ...a });
  await until("original stop retained", () => inspected(a).phase === "stopping");
  const cKey = key("debit-c");
  const third = await call({ action: "reserve", key: cKey, selection: { acquisitionId: cKey.acquisitionId, purpose: "prepare",
    artifactId: "native-artifact", sourceId: "native-source", generation: cKey.generation, commandId: "native-command", path: path({ key: cKey }) } });
  if (third.status === "reserved") { await ready({ key: third.key, binding: third.binding }); }
  const live = await Promise.all(owner.inspect().filter(entry => entry.pid !== undefined).map(async entry =>
    ({ pid: entry.pid, live: await exists("/proc/" + entry.pid) })));
  assert.ok(live.filter(entry => entry.live).length <= 2, "cohort.original-native-debit-retained");
  assert.deepEqual(third, { status: "refused", key: cKey, reason: "capacity" }, "cohort.original-native-debit-retained");
  assert.equal(inspected(a).charged, true, "cohort.original-native-debit-retained");
  owner.signal(a.key, "SIGCONT"); paused = undefined;
  assert.equal((await originalStop).status, "disposed"); await useful(b);
}
async function controls(): Promise<void> {
  const identity = await reserve("pressure"); await ready(identity); await useful(identity);
  const pending: Promise<CohortOutcome>[] = [];
  for (let index = 0; index < 4; index += 1) {
    const invocationId = "hold/" + index;
    assert.equal((await call({ action: "invoke", ...identity, invocationId, document: { revision: 1, text: "hold:" + index } })).status, "invoked");
    pending.push(index < 2 ? call({ action: "next", ...identity, invocationId, sequence: 0 })
      : call({ action: "finalized", ...identity, invocationId }));
  }
  await until("all four actual data replies pending", () => inspected(identity).dataPending === 4);
  const fresh = await call({ action: "invoke", ...identity, invocationId: "overflow", document: { revision: 1, text: "fresh" } });
  assert.deepEqual(fresh, { status: "refused", key: identity.key, reason: "capacity" });
  const replay = await call({ action: "invoke", ...identity, invocationId: "hold/0", document: { revision: 1, text: "hold:0" } });
  assert.equal(replay.status, "invoked", "exact replay must precede saturated admission");
  const cancellation = await call({ action: "cancel", ...identity, invocationId: "hold/0" });
  assert.equal(cancellation.status, "cancelled", "cohort.reserved-cancellation-under-data-pressure");
  assert.equal(inspected(identity).dataPending, 4, "cancellation acknowledgement cannot release held operation custody");
  await disposed(identity);
  const original = await Promise.all(pending);
  assert.ok(original.every(result => result.status === "finalized" || (result.status === "chunk" && result.done)), "reserved stop must join every original held reply");
}
async function history(): Promise<void> {
  const identity = await reserve("history"); await ready(identity);
  const text = "x".repeat(16_384);
  let first: CohortOutcome | undefined;
  for (let index = 0; index < 64; index += 1) {
    const invocationId = "history/" + index;
    assert.equal((await call({ action: "invoke", ...identity, invocationId, document: { revision: index, text } })).status, "invoked");
    for (let sequence = 0; sequence < 2; sequence += 1) {
      const chunk = await call({ action: "next", ...identity, invocationId, sequence });
      assert.ok(chunk.status === "chunk" && !chunk.done);
      assert.equal(Buffer.from(chunk.base64, "base64").byteLength, 8192);
      if (index === 0 && sequence === 0) { first = chunk; }
    }
    const terminal = await call({ action: "next", ...identity, invocationId, sequence: 2 });
    assert.ok(terminal.status === "chunk" && terminal.done && terminal.base64 === "", "cohort.terminal-demand-at-retained-byte-limit");
    assert.equal((await call({ action: "finalized", ...identity, invocationId })).status, "finalized");
  }
  assert.equal(inspected(identity).retainedChunkBytes, 1_048_576); assert.equal(inspected(identity).outstandingChunks, 0);
  assert.deepEqual(await call({ action: "next", ...identity, invocationId: "history/0", sequence: 0 }), first, "bounded historical bytes remain exactly replayable");
  assert.deepEqual(await call({ action: "invoke", ...identity, invocationId: "history/overflow", document: { revision: 65, text } }),
    { status: "refused", key: identity.key, reason: "capacity" });
  await disposed(identity);
}

function lostBridge(action: CohortOperation["action"], throwAfterDelivery = false) {
  const captured = Promise.withResolvers<CohortResult>(); const events: unknown[] = []; let drop = true;
  const proxy = new CohortProxy(async request => {
    const outcome = await owner.dispatch(sender, request);
    const reply: CohortResult = { type: "native-result", id: request.id, outcome };
    if (drop && request.operation.action === action) {
      drop = false; captured.resolve(reply);
      if (throwAfterDelivery) { throw new Error("native-check.writer-failed-after-original-delivery"); }
    } else { proxy.accept(reply); }
  }, event => { events.push(event); });
  return { proxy, captured: captured.promise, events };
}
async function observedReserve(): Promise<void> {
  const operation = reserveOperation("observed-reserve");
  // Wire parsing, not caller property order, defines the one payload identity.
  assert.equal(cohortOperationDigest(operation), cohortOperationDigest({ selection: operation.selection,
    key: { generation: operation.key.generation, acquisitionId: operation.key.acquisitionId,
      ownerEpoch: operation.key.ownerEpoch, domainId: operation.key.domainId }, action: "reserve" }));
  const bridge = lostBridge("reserve"); const pending = bridge.proxy.request(operation);
  const original = await bridge.captured; assert.equal(original.outcome.status, "reserved");
  await bridge.proxy.reconcile(); assert.deepEqual(await pending, original.outcome);
  bridge.proxy.accept(original); assert.deepEqual(bridge.events, []);
  assert.equal(bridge.proxy.inspect().pending, 0); await disposed(original.outcome);
}
async function conflictingReserve(): Promise<void> {
  const operation = reserveOperation("conflicting-reserve"); const original = await call(operation);
  assert.equal(original.status, "reserved");
  const bridge = lostBridge("reserve");
  const pending = bridge.proxy.request({ ...operation, selection: { ...operation.selection, sourceId: "another-source" } });
  assert.deepEqual((await bridge.captured).outcome, { status: "refused", key: operation.key, reason: "conflicting-identity" });
  await bridge.proxy.reconcile(); await assert.rejects(pending, /cohort\.original-payload-conflict/u);
  assert.equal(bridge.proxy.inspect().pending, 0); assert.equal(inspected(original).pid, undefined);
  assert.deepEqual(await call(operation), original); await disposed(original);
}
async function conflictingLaunch(): Promise<void> {
  const identity = await reserve("conflicting-launch"); await ready(identity); await useful(identity);
  const original = inspected(identity); const bridge = lostBridge("launch");
  const pending = bridge.proxy.request(launchOperation(identity, "changed-launch"));
  assert.deepEqual((await bridge.captured).outcome, { status: "refused", key: identity.key, reason: "conflicting-identity" });
  await bridge.proxy.reconcile(); await assert.rejects(pending, /cohort\.original-payload-conflict/u);
  assert.equal(bridge.proxy.inspect().pending, 0); assert.equal(inspected(identity).pid, original.pid);
  assert.deepEqual(inspected(identity).ready, original.ready); await useful(identity); await disposed(identity);
}
async function negativeLaunch(mode: "wrong-readiness" | "refused-launch"): Promise<void> {
  const identity = await reserve(mode); const operation = launchOperation(identity, mode); const bridge = lostBridge("launch");
  const pending = bridge.proxy.request(operation); const original = await bridge.captured;
  assert.equal(original.outcome.status, mode === "wrong-readiness" ? "failed" : "refused");
  assert.equal(inspected(identity).ready, null);
  await bridge.proxy.reconcile(); assert.deepEqual(await pending, original.outcome, "lookup must retain the exact negative original launch");
  assert.deepEqual(await call(operation), original.outcome); assert.equal(bridge.proxy.inspect().pending, 0);
  bridge.proxy.accept(original); assert.deepEqual(bridge.events, []); await disposed(identity);
}
async function inertLaunch(): Promise<void> {
  const identity = await reserve("stopped-before-launch"); await disposed(identity);
  const before = inspected(identity); const operation = launchOperation(identity); const bridge = lostBridge("launch");
  const pending = bridge.proxy.request(operation); const original = await bridge.captured;
  assert.deepEqual(original.outcome, { status: "refused", key: identity.key, reason: "invalid-state" });
  await bridge.proxy.reconcile(); assert.deepEqual(await pending, original.outcome);
  assert.deepEqual(await call(operation), original.outcome);
  assert.deepEqual(await call(launchOperation(identity, "changed-inert-launch")),
    { status: "refused", key: identity.key, reason: "conflicting-identity" });
  assert.deepEqual(inspected(identity), before, "a refused first launch must not alter original disposition or native custody");
  assert.equal(bridge.proxy.inspect().pending, 0);
}
async function failedReservation(): Promise<void> {
  const selected = reserveOperation("failed-reservation");
  const operation = { ...selected, selection: { ...selected.selection, path: join(directory, "outside-original-path.txt") } };
  const bridge = lostBridge("reserve"); const pending = bridge.proxy.request(operation); const original = await bridge.captured;
  assert.equal(original.outcome.status, "failed");
  await bridge.proxy.reconcile(); assert.deepEqual(await pending, original.outcome);
  assert.deepEqual(await call(operation), original.outcome);
  assert.equal(owner.inspect().some(entry => entry.key.acquisitionId === operation.key.acquisitionId), false);
  assert.equal(await exists(operation.selection.path), false);
}
async function uncertainWrite(): Promise<void> {
  const bridge = lostBridge("reserve", true); const pending = bridge.proxy.request(reserveOperation("uncertain-write"));
  const original = await bridge.captured; assert.equal(original.outcome.status, "reserved");
  await until("failed callback retains original effect flight", () => bridge.proxy.inspect().uncertainWrites === 1);
  assert.equal(bridge.proxy.inspect().pending, 1); assert.equal(inspected(original.outcome).charged, true);
  await bridge.proxy.reconcile(); assert.deepEqual(await pending, original.outcome);
  assert.equal(bridge.proxy.inspect().uncertainWrites, 0); assert.equal(bridge.proxy.inspect().pending, 0);
  const stopped = await bridge.proxy.stop({ key: original.outcome.key, binding: original.outcome.binding });
  assert.equal(nativeDispositionComplete(stopped), true);
  assert.equal(inspected(original.outcome).charged, false);
}
async function failedStop(): Promise<void> {
  const identity = await reserve("failed-stop"); await ready(identity);
  assert.equal((await call({ action: "invoke", ...identity, invocationId: "bad-stop-reply",
    document: { revision: 1, text: "wrong-native-identity" } })).status, "failed");
  expectedDebt = true;
  const bridge = lostBridge("stop"); const pending = bridge.proxy.stop(identity); const original = await bridge.captured;
  assert.equal(original.outcome.status, "failed"); assert.equal(inspected(identity).charged, true);
  await bridge.proxy.reconcile(); await assert.rejects(pending, /cohort\.stop-failed/u);
  assert.deepEqual(await call({ action: "stop", ...identity }), original.outcome);
  assert.equal(bridge.proxy.inspect().pending, 0); assert.equal(bridge.proxy.inspect().unresolvedStops, 0);
  const observed = await call({ action: "lookup", ...identity }); assert.equal(observed.status, "observed");
  assert.deepEqual(observed.stopOutcome, original.outcome); assert.ok(observed.disposition !== null);
  assert.equal(nativeDispositionComplete(observed.disposition), false); assert.equal(inspected(identity).charged, true);
}
async function observations(): Promise<void> {
  await observedReserve(); await conflictingReserve(); await conflictingLaunch();
  await negativeLaunch("wrong-readiness"); await negativeLaunch("refused-launch");
  await inertLaunch(); await failedReservation(); await uncertainWrite(); await failedStop();
}
async function reservationHistory(): Promise<void> {
  const a = await reserve("receipt-0"); const b = await reserve("receipt-1");
  const operation = reserveOperation("receipt-2"); const bridge = lostBridge("reserve");
  const pending = bridge.proxy.request(operation); const original = await bridge.captured;
  assert.deepEqual(original.outcome, { status: "refused", key: operation.key, reason: "capacity" });
  for (let index = 3; index < 64; index += 1) {
    const attempted = reserveOperation("receipt-" + index);
    assert.deepEqual(await call(attempted), { status: "refused", key: attempted.key, reason: "capacity" });
    const observed = await call({ action: "lookup", key: attempted.key }); assert.equal(observed.status, "reservation-observed");
    assert.equal(observed.reserveDigest, cohortOperationDigest(attempted));
    assert.deepEqual(observed.reserveOutcome, { status: "refused", key: attempted.key, reason: "capacity" });
  }
  await disposed(a); await disposed(b);
  await bridge.proxy.reconcile(); assert.deepEqual(await pending, original.outcome, "later free capacity must not replace the original refusal");
  assert.deepEqual(await call(operation), original.outcome);
  const unretained = lostBridge("reserve"); const exhausted = reserveOperation("receipt-64");
  const uncertain = unretained.proxy.request(exhausted); const refused = await unretained.captured;
  assert.deepEqual(refused.outcome, { status: "refused", key: exhausted.key, reason: "capacity" });
  let settled = false; void uncertain.then(() => { settled = true; return null; }, () => { settled = true; return null; });
  await unretained.proxy.reconcile(); assert.equal(settled, false);
  assert.equal(unretained.proxy.inspect().pending, 1, "history exhaustion must preserve explicit unknown custody");
  assert.deepEqual(await call({ action: "lookup", key: exhausted.key }), { status: "unknown", key: exhausted.key });
  assert.equal(owner.inspect().length, 2);
  unretained.proxy.accept(refused); assert.deepEqual(await uncertain, refused.outcome);
  const request = { type: "native-request", id: "receipt-authorization", operation: { action: "lookup", key: operation.key } } as const;
  assert.deepEqual(await owner.dispatch({}, request), { status: "refused", key: operation.key, reason: "stale-connection" });
  const replacement = {}; owner.attach(replacement, operation.key.domainId, "2", () => true);
  const recovered = await owner.dispatch(replacement, request); assert.equal(recovered.status, "reservation-observed");
  assert.deepEqual(recovered.reserveOutcome, original.outcome);
}

const failures: unknown[] = [];
let cleanupComplete = false;
try {
  if (scenario === "lifecycle") { await lifecycle(); }
  else if (scenario === "debit") { await debit(); }
  else if (scenario === "controls") { await controls(); }
  else if (scenario === "history") { await history(); }
  else if (scenario === "observations") { await observations(); }
  else { await reservationHistory(); }
} catch (cause) { failures.push(cause); }
if (paused !== undefined) { owner.signal(paused, "SIGCONT"); }
const closing = await Promise.allSettled([owner.close()]); const closed = closing[0];
if (closed.status === "rejected") { if (!hasExpectedDebt()) { failures.push(closed.reason); } }
else if (hasExpectedDebt()) { failures.push(new Error("expected native protocol debt was forgotten")); }
try {
  for (const entry of owner.inspect()) {
    if (entry.pid !== undefined) { assert.equal(await exists("/proc/" + entry.pid), false, "native test retained original process"); }
  }
  await rm(directory, { recursive: true, force: true });
  cleanupComplete = true;
} catch (cause) { failures.push(cause); }
console.log(JSON.stringify({ scenario, passed: failures.length === 0, originalIdentities: owner.inspect().length,
  expectedProtocolDebt: expectedDebt, cleanupComplete, failureCount: failures.length,
  firstFailure: failures[0] instanceof Error ? failures[0].message : failures.length === 0 ? null : String(failures[0]) }));
if (failures.length > 0) { throw new AggregateError(failures, "native cohort owner " + scenario + " failed", { cause: failures[0] }); }
