import assert from "node:assert/strict";
import { mkdir, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { openSqlSession, sql, type PostgresCluster } from "../qualification/postgres-authority/infrastructure.ts";
import { nativeDescriptors, startOwner, type OwnedProcess } from "../qualification/postgres-authority/process-fixture.ts";
import { eventually, processState } from "../qualification/postgres-authority/scenario-support.ts";
import { object } from "./pack-operation.ts";
import { exerciseRecentHistory, exerciseRecentReopen, issue, recentLimits } from "./recent-history-cases.ts";
import { assertRecentCompaction, assertRecentCrashReopen, assertRecentNoReplay, assertRecentRecovered, exerciseRecentBytePressure, exerciseRecentByteReopen, fillRecentRecoveryWindow, recentByteLimits } from "./recent-history-recovery-cases.ts";
import { prepareReleasedPostgresWorker, type PostgresHostFixture } from "./postgres-host-fixture.ts";
import { startPostgresHostProxy, type PostgresFault } from "./postgres-host-proxy.ts";

interface WorkerClient {
  readonly ask: (command: string, fields?: Readonly<Record<string, unknown>>) => Promise<unknown>;
  readonly event: () => Promise<Record<string, unknown>>;
}
async function observed<T>(flight: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try { return await Promise.race([flight, new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => { reject(new Error("Installed PostgreSQL Host native observation timed out")); }, 15_000); timer.unref();
  })]); } finally { if (timer !== undefined) { clearTimeout(timer); } }
}
function client(owner: OwnedProcess): WorkerClient {
  const pending = new Map<number, PromiseWithResolvers<unknown>>();
  const events: Record<string, unknown>[] = []; const readers: PromiseWithResolvers<Record<string, unknown>>[] = [];
  let id = 0; let failure: unknown;
  void (async () => {
    try {
      while (owner.running()) {
        const message = object(await owner.nextMessage()); const responseId = message["id"];
        if (typeof responseId === "number") {
          const receiver = pending.get(responseId); assert.ok(receiver); pending.delete(responseId);
          if (message["error"] !== undefined) { const error = message["error"]; assert.ok(typeof error === "string"); receiver.reject(new Error(error)); }
          else { receiver.resolve(message["value"]); }
        } else {
          const receiver = readers.shift();
          if (receiver) { receiver.resolve(message); }
          else { assert.ok(events.length < 64); events.push(message); }
        }
      }
    } catch (cause) { failure = cause; for (const receiver of pending.values()) { receiver.reject(cause); } for (const receiver of readers) { receiver.reject(cause); } }
  })();
  return {
    ask: (command, fields = {}) => {
      if (failure !== undefined) { return Promise.reject(failure); }
      assert.ok(pending.size < 32); const receiver = Promise.withResolvers<unknown>(); id += 1; pending.set(id, receiver);
      void owner.send({ id, command, ...fields }).catch((cause: unknown) => { receiver.reject(cause); });
      return observed(receiver.promise);
    },
    event: () => {
      const queued = events.shift(); if (queued) { return Promise.resolve(queued); }
      if (failure !== undefined) { return Promise.reject(failure); }
      const receiver = Promise.withResolvers<Record<string, unknown>>(); readers.push(receiver); return observed(receiver.promise);
    },
  };
}
interface AuthorityCase { readonly name: string; readonly outcome: "passed"; readonly evidence: unknown }
function original(stored: Record<string, unknown>): Record<string, unknown> {
  const values = stored["originals"]; assert.ok(Array.isArray(values) && values.length === 1); return object(values[0]);
}
async function closeWorker(worker: { readonly channel: WorkerClient; readonly owner: OwnedProcess }): Promise<void> {
  assert.equal(object(await worker.channel.ask("close"))["complete"], true);
  await worker.channel.ask("close-store"); await worker.owner.close();
}

interface AuthorityWorker {
  readonly owner: OwnedProcess; readonly channel: WorkerClient; readonly lock: string; readonly resource: string; readonly name: string;
  readonly configuration: Readonly<Record<string, unknown>>;
}
interface AuthorityContext {
  readonly launch: (name: string, limits?: { maxAttempts: number; maxBytes: number }, script?: string) => Promise<AuthorityWorker>;
  readonly restart: (previous: AuthorityWorker, script?: string) => Promise<AuthorityWorker>;
  readonly state: (domain: string) => Promise<Record<string, unknown>>;
  readonly proxy: Awaited<ReturnType<typeof startPostgresHostProxy>>;
  readonly cluster: PostgresCluster;
  readonly rows: AuthorityCase[];
}
async function holdOriginalPublication(worker: AuthorityWorker, attempt: string): Promise<{ readonly result: Promise<unknown> }> {
  assert.equal((await worker.channel.event())["generation"], "A");
  await worker.channel.ask("hold", { generation: "B" });
  const result = worker.channel.ask("update", { attempt, generation: "B" });
  assert.equal((await worker.channel.event())["generation"], "B");
  return { result };
}
async function outOfOrderReadbackCase({ launch, state, proxy, rows }: Pick<AuthorityContext, "launch" | "state" | "proxy" | "rows">): Promise<void> {
  const worker = await launch("older-readback");
  const initial = object(await worker.channel.ask("open")); await worker.channel.ask("attach");
  const publication = await holdOriginalPublication(worker, "old-readback-B");
  const responseHeld = proxy.arm("held-publish-readback"); await worker.channel.ask("release", { generation: "B" });
  assert.deepEqual(await observed(responseHeld), { fault: "held-publish-readback", commitObserved: true, commitReplyForwarded: true });
  const older = await state(worker.name); assert.equal(older["enabled"], true); assert.equal(object(older["head"])["generationId"], "B");
  assert.equal(await worker.channel.ask("disable"), "applied");
  assert.equal(await worker.channel.ask("invalidate"), "applied");
  const newer = object(object(await worker.channel.ask("inspect"))["host"]);
  assert.equal(newer["enabled"], false); assert.notEqual(newer["basis"], initial["basis"]);
  assert.equal(newer["pendingCalls"], 1); assert.equal(newer["uncertainMutations"], 1); assert.equal(newer["serving"], false);
  const canonical = await state(worker.name); assert.equal(canonical["enabled"], false); assert.notEqual(canonical["basisRevision"], older["basisRevision"]);
  const backend = proxy.releaseHeldReadback();
  assert.equal(object(object(await publication.result)["first"])["status"], "committed");
  const delivered = object(object(await worker.channel.ask("inspect"))["host"]);
  assert.equal(delivered["pendingCalls"], 0); assert.equal(delivered["uncertainMutations"], 0);
  assert.equal(delivered["enabled"], false); assert.equal(delivered["serving"], false);
  assert.equal(delivered["basis"], newer["basis"]); assert.deepEqual(delivered["head"], newer["head"]);
  assert.deepEqual(await state(worker.name), canonical, "delivery of older bytes must not alter canonical authority");
  assert.equal(object(await worker.channel.ask("invoke", { text: "must-stay-disabled" }))["reason"], "authority-unavailable");
  await closeWorker(worker);
  rows.push({ name: "older-canonical-readback-cannot-undo-newer-disable-or-basis", outcome: "passed",
    evidence: { backend, before: initial["basis"], after: newer["basis"], canonicalHead: newer["head"], disabledAfterAllCalls: true } });
}
async function publicationCases({ launch, restart, state, proxy, cluster, rows }: AuthorityContext): Promise<void> {
  for (const fault of ["publish-commit", "publish-readback"] satisfies readonly PostgresFault[]) {
    const worker = await launch(fault, { maxAttempts: 1, maxBytes: 64_000 });
    await worker.channel.ask("open"); await worker.channel.ask("attach");
    const publication = await holdOriginalPublication(worker, "to-B");
    const loss = proxy.arm(fault); await worker.channel.ask("release", { generation: "B" });
    const updated = object(await publication.result);
    assert.equal(object(updated["first"])["status"], "unknown", fault + " must lose the actual original publication observation");
    assert.deepEqual(await observed(loss), { fault, commitObserved: true, commitReplyForwarded: fault === "publish-readback" });
    const committed = await state(fault); const receipt = original(committed)["receipt"];
    assert.equal(object(committed["head"])["generationId"], "B"); assert.equal(object(receipt)["status"], "committed");
    const waiting = object(await worker.channel.ask("inspect")); const host = object(waiting["host"]);
    assert.equal(host["serving"], false); assert.equal(host["uncertainMutations"], 1);
    assert.equal(object(waiting["prepared"])["B"], 1);
    assert.equal(object(await worker.channel.ask("invoke", { text: "closed" }))["reason"], "authority-unavailable");
    assert.deepEqual(object(await worker.channel.ask("original", { attempt: "to-B" }))["receipt"], receipt);
    assert.equal(await worker.channel.ask("invalidate"), "applied");
    const independent = object(object(await worker.channel.ask("inspect"))["host"]);
    assert.equal(independent["uncertainMutations"], 1); assert.equal(independent["serving"], false);
    assert.equal(object(await worker.channel.ask("invoke", { text: "still-closed" }))["reason"], "authority-unavailable");
    if (fault === "publish-commit") {
      assert.equal(object(await worker.channel.ask("reconcile"))["serving"], true);
      const known = object(await worker.channel.ask("original", { attempt: "to-B" })); assert.deepEqual(known["receipt"], receipt);
      const replay = object(await worker.channel.ask("update", { attempt: "to-B", generation: "B" }));
      assert.equal(replay["status"], "replayed"); assert.equal(object(replay["first"])["status"], "unknown");
      assert.equal(object(replay["snapshot"])["attemptId"], "to-B");
      assert.equal(object(object(replay["snapshot"])["publication"])["status"], "committed");
      assert.deepEqual(await worker.channel.ask("update", { attempt: "to-B", generation: "C" }), { status: "refused", reason: "attempt-payload-mismatch" });
      assert.deepEqual(await worker.channel.ask("invoke", { text: "published" }), { status: "returned", generationId: "B", value: "B:native-text:published" });
    }
    // Direct close of an unknown publication must recover before awaiting the ordinary runtime close flight.
    await closeWorker(worker);
    assert.deepEqual(original(await state(fault))["receipt"], receipt);
    rows.push({ name: fault === "publish-commit" ? "lost-commit-ack-exact-replay-at-full-capacity" : "lost-canonical-readback-close-recovers-before-runtime-join",
      outcome: "passed", evidence: { receipt, firstPublicationRemainsUnknown: true } });
  }

  const delayed = await launch("held-native-backend");
  await delayed.channel.ask("open"); await delayed.channel.ask("attach");
  const nativeLock = await stat(delayed.lock, { bigint: true });
  const delayedPublication = await holdOriginalPublication(delayed, "delayed-B");
  const delayedCommit = proxy.arm("held-publish-commit"); await delayed.channel.ask("release", { generation: "B" });
  const unresolved = object(await delayedPublication.result);
  assert.equal(object(unresolved["first"])["status"], "unknown");
  assert.deepEqual(await observed(delayedCommit), { fault: "held-publish-commit", commitObserved: false, commitReplyForwarded: false });
  const oldBackend = proxy.heldBackend();
  assert.equal(object((await state(delayed.name))["head"])["generationId"], "A");
  delayed.owner.signal("SIGKILL"); assert.deepEqual(await observed(delayed.owner.exited), { code: null, signal: "SIGKILL" });
  assert.equal(await processState(delayed.owner.pid), "gone");
  assert.equal(await sql(cluster.connection, "SELECT EXISTS (SELECT 1 FROM pg_stat_activity WHERE pid = :'pid'::integer);", { pid: String(oldBackend) }), "t",
    "process death alone did not settle its admitted PostgreSQL transaction");
  const successor = await restart(delayed); const opening = successor.channel.ask("open");
  let successorOpened = false; void opening.then(() => { successorOpened = true; return null; }, () => { successorOpened = true; return null; });
  await eventually("successor epoch acquisition waits for the actual old backend row lock", () => sql(cluster.connection,
    "SELECT EXISTS (SELECT 1 FROM pg_stat_activity WHERE application_name = :'application' AND wait_event_type = 'Lock' AND :'old'::integer = ANY(pg_blocking_pids(pid)));",
    { application: "lmu-authority/" + successor.owner.pid, old: String(oldBackend) }), value => value === "t");
  assert.equal(successorOpened, false);
  assert.equal(await observed(proxy.releaseHeldCommit()), oldBackend);
  const acquiredSuccessor = object(await opening); assert.equal(acquiredSuccessor["ownerEpoch"], "2");
  assert.equal(object(acquiredSuccessor["head"])["generationId"], "B");
  const retainedLock = await stat(successor.lock, { bigint: true }); assert.equal(retainedLock.ino, nativeLock.ino); assert.equal(retainedLock.dev, nativeLock.dev);
  await successor.channel.ask("attach");
  assert.deepEqual(await successor.channel.ask("invoke", { text: "after-native-commit" }), { status: "returned", generationId: "B", value: "B:native-text:after-native-commit" });
  const delayedOriginal = object(await successor.channel.ask("original", { attempt: "delayed-B" }));
  assert.equal(object(delayedOriginal["receipt"])["status"], "committed");
  await closeWorker(successor);
  rows.push({ name: "admitted-old-native-commit-serializes-before-successor-epoch", outcome: "passed",
    evidence: { oldBackend, originalOwner: delayed.owner.pid, successorOwner: successor.owner.pid, ownerEpoch: "2", original: delayedOriginal } });

  const oldPreparation = await launch("fenced-preparation");
  const oldEpoch = object(await oldPreparation.channel.ask("open"))["ownerEpoch"];
  await oldPreparation.channel.ask("attach"); assert.equal((await oldPreparation.channel.event())["generation"], "A");
  await oldPreparation.channel.ask("hold", { generation: "B" });
  const oldRequest = oldPreparation.channel.ask("update", { attempt: "old-preparation-B", generation: "B" });
  assert.equal((await oldPreparation.channel.event())["generation"], "B");
  assert.equal((await nativeDescriptors(oldPreparation.owner.pid, oldPreparation.resource)).length, 2);
  const newEpoch = object(await oldPreparation.channel.ask("reconcile"))["ownerEpoch"]; assert.notEqual(newEpoch, oldEpoch);
  await oldPreparation.channel.ask("release", { generation: "B" });
  const fenced = object(await oldRequest); assert.equal(object(fenced["first"])["status"], "refused");
  assert.equal(object(fenced["first"])["reason"], "owner-fenced");
  const oldOriginal = object(await oldPreparation.channel.ask("original", { attempt: "old-preparation-B" }));
  assert.equal(oldOriginal["disposition"], "interrupted"); assert.equal(oldOriginal["receipt"], undefined);
  assert.equal(object((await state(oldPreparation.name))["head"])["generationId"], "A");
  await eventually("fenced prepared candidate releases its original descriptor", () => nativeDescriptors(oldPreparation.owner.pid, oldPreparation.resource), value => value.length === 1);
  await closeWorker(oldPreparation);
  rows.push({ name: "old-admitted-preparation-cannot-publish-after-recovery-epoch", outcome: "passed", evidence: { oldEpoch, newEpoch, original: oldOriginal } });

  for (const changedCondition of ["head", "basis"] as const) {
    const stale = await launch("stale-" + changedCondition);
    await stale.channel.ask("open"); await stale.channel.ask("attach"); assert.equal((await stale.channel.event())["generation"], "A");
    await stale.channel.ask("hold", { generation: "B" });
    const pendingB = stale.channel.ask("update", { attempt: "stale-B", generation: "B" });
    assert.equal((await stale.channel.event())["generation"], "B");
    let winningReceipt: unknown;
    if (changedCondition === "head") {
      const winner = object(await stale.channel.ask("update", { attempt: "winner-C", generation: "C" }));
      const first = object(winner["first"]); assert.equal(first["status"], "committed"); winningReceipt = first["receipt"];
    } else { assert.equal(await stale.channel.ask("invalidate"), "applied"); }
    await stale.channel.ask("release", { generation: "B" });
    const rejected = object(object(await pendingB)["first"]); assert.equal(rejected["status"], "rejected");
    const receipt = object(rejected["receipt"]); assert.equal(receipt["reason"], "stale-" + changedCondition);
    assert.deepEqual(object(await stale.channel.ask("original", { attempt: "stale-B" }))["receipt"], receipt);
    if (changedCondition === "head") { assert.deepEqual(object(await stale.channel.ask("original", { attempt: "winner-C" }))["receipt"], winningReceipt); }
    assert.equal(object((await state(stale.name))["head"])["generationId"], changedCondition === "head" ? "C" : "A");
    await closeWorker(stale);
    rows.push({ name: "conditional-publication-rejects-stale-" + changedCondition, outcome: "passed", evidence: { receipt } });
  }

}
 
async function explicitAndRecentCases({ launch, restart, state, proxy, cluster, rows }: AuthorityContext): Promise<void> {
  const explicit = await launch("explicit-domain-identity");
  await assert.rejects(explicit.channel.ask("existing"), /requires the original durable domain/u);
  assert.equal(await sql(cluster.connection, "SELECT count(*) FROM lmu_authority_domains_v1 WHERE domain_id = 'explicit-domain-identity';"), "0");
  await explicit.channel.ask("create"); await explicit.channel.ask("attach");
  assert.deepEqual(await explicit.channel.ask("invoke", { text: "created" }), { status: "returned", generationId: "A", value: "A:native-text:created" });
  const published = object(await explicit.channel.ask("update", { attempt: "explicit-B", generation: "B" }));
  assert.equal(object(published["first"])["status"], "committed");
  const receipt = await explicit.channel.ask("original", { attempt: "explicit-B" });
  await closeWorker(explicit);
  const reopened = await restart(explicit);
  const beforeDuplicate = await state(explicit.name);
  await assert.rejects(reopened.channel.ask("create"), /cannot replace an existing durable domain/u);
  assert.deepEqual(await state(explicit.name), beforeDuplicate);
  const existingFault = proxy.arm("acquire-commit");
  await assert.rejects(reopened.channel.ask("existing"));
  assert.deepEqual(await observed(existingFault), { fault: "acquire-commit", commitObserved: true, commitReplyForwarded: false });
  const acquiredExisting = await state(explicit.name);
  await assert.rejects(reopened.channel.ask("create"), /exact unresolved acquisition/u);
  const existing = object(await reopened.channel.ask("existing"));
  assert.equal(existing["ownerEpoch"], acquiredExisting["epoch"]);
  assert.deepEqual(await reopened.channel.ask("original", { attempt: "explicit-B" }), receipt);
  await reopened.channel.ask("attach");
  assert.deepEqual(await reopened.channel.ask("invoke", { text: "reopened" }), { status: "returned", generationId: "B", value: "B:native-text:reopened" });
  await closeWorker(reopened);
  rows.push({ name: "explicit-create-reopen-never-reinitializes-and-recovers-original-acquisition", outcome: "passed",
    evidence: { missingRefused: true, duplicateRefused: true, originalReceipt: receipt, reopenedEpoch: existing["ownerEpoch"] } });

  const recent = await launch("recent-history", recentLimits);
  await recent.channel.ask("open"); await recent.channel.ask("attach");
  assert.equal((await recent.channel.event())["generation"], "A");
  const recentCommand: typeof recent.channel.ask = async (name, fields) => {
    const result = await recent.channel.ask(name, fields);
    if (name === "update" && object(result)["status"] === "started" && object(object(result)["first"])["status"] === "committed") {
      assert.equal((await recent.channel.event())["generation"], fields?.["generation"]);
    }
    return result;
  };
  const checkpoint = await exerciseRecentHistory(recentCommand, () => state(recent.name), "native-text:");
  await closeWorker(recent);
  const recentSuccessor = await restart(recent); await recentSuccessor.channel.ask("open"); await recentSuccessor.channel.ask("attach");
  const successor = await exerciseRecentReopen(recentSuccessor.channel.ask, checkpoint, "native-text:");
  await closeWorker(recentSuccessor);
  rows.push({ name: "recent-history-bounds-durable-and-live-indices-and-refuses-old-intents", outcome: "passed", evidence: { checkpoint, successor } });
}

async function recentBytePressure({ launch, restart, state, rows }: AuthorityContext): Promise<void> {
  const first = await launch("recent-byte-pressure", recentByteLimits);
  await first.channel.ask("create"); await first.channel.ask("attach");
  assert.equal((await first.channel.event())["generation"], "A");
  const command: typeof first.channel.ask = async (name, fields) => {
    const result = await first.channel.ask(name, fields);
    if (name === "update" && object(result)["status"] === "started" && object(object(result)["first"])["status"] === "committed") {
      assert.equal((await first.channel.event())["generation"], fields?.["generation"]);
    }
    return result;
  };
  const checkpoint = await exerciseRecentBytePressure(command, () => state(first.name), "native-text:");
  await closeWorker(first);
  const next = await restart(first); await next.channel.ask("existing"); await next.channel.ask("attach");
  assert.equal((await next.channel.event())["generation"], checkpoint.fresh.intent.generation);
  const reopened = await exerciseRecentByteReopen(next.channel.ask, () => state(next.name), checkpoint, "native-text:");
  await closeWorker(next);
  rows.push({ name: "recent-history-byte-pressure-evicts-with-free-slots-and-oversized-admission-is-atomic",
    outcome: "passed", evidence: { checkpoint, reopened } });
}

async function recentCrashRecovery({ launch, restart, state, proxy, rows }: AuthorityContext): Promise<void> {
  const first = await launch("recent-crash-recovery", recentLimits);
  await first.channel.ask("create");
  const created = await state(first.name);
  assert.deepEqual(object(await first.channel.ask("inspect"))["prepared"], {});
  const crash = async (worker: AuthorityWorker) => {
    worker.owner.signal("SIGKILL");
    assert.deepEqual(await observed(worker.owner.exited), { code: null, signal: "SIGKILL" });
    assert.equal(await processState(worker.owner.pid), "gone");
  };
  const reopen = async (previous: AuthorityWorker, before: Record<string, unknown>) => {
    await crash(previous);
    const worker = await restart(previous);
    await worker.channel.ask("existing");
    const native = await state(worker.name);
    assertRecentCrashReopen(before, native);
    await worker.channel.ask("attach");
    assert.equal((await worker.channel.event())["generation"], object(native["head"])["generationId"]);
    await assertRecentRecovered(worker.channel.ask, native, "native-text:");
    const command: typeof worker.channel.ask = async (name, fields) => {
      const result = await worker.channel.ask(name, fields);
      if (name === "update" && object(result)["status"] === "started" && object(object(result)["first"])["status"] === "committed") {
        assert.equal((await worker.channel.event())["generation"], fields?.["generation"]);
      }
      return result;
    };
    return { worker, native, command };
  };
  const initial = await reopen(first, created);
  const window = await fillRecentRecoveryWindow(initial.command, () => state(first.name));
  const lost = await issue(initial.command, "lost-reservation");
  const reservationLoss = proxy.arm("reserve-commit");
  const result = object(await initial.worker.channel.ask("update", lost));
  assert.equal(object(result["first"])["status"], "not-requested");
  assert.deepEqual(await observed(reservationLoss), { fault: "reserve-commit", commitObserved: true, commitReplyForwarded: false });
  const reserved = await state(first.name);
  assertRecentCompaction(window.native, reserved, lost, "reserved");
  assert.equal(object(object(await initial.worker.channel.ask("inspect"))["prepared"])[lost.generation], undefined);

  const second = await reopen(initial.worker, reserved);
  assert.deepEqual(await second.command("original", { attempt: window.first.attempt }), { status: "unknown" });
  await assertRecentNoReplay(second.command, window.first); await assertRecentNoReplay(second.command, lost);
  const published = await issue(second.command, "lost-publication");
  await second.worker.channel.ask("hold", { generation: published.generation });
  const publishing = second.worker.channel.ask("update", published);
  void publishing.catch(() => null);
  assert.equal((await second.worker.channel.event())["generation"], published.generation);
  const publicationLoss = proxy.arm("publish-commit");
  await second.worker.channel.ask("release", { generation: published.generation });
  assert.equal(object(object(await publishing)["first"])["status"], "unknown");
  assert.deepEqual(await observed(publicationLoss), { fault: "publish-commit", commitObserved: true, commitReplyForwarded: false });
  const committedNative = await state(first.name);
  assertRecentCompaction(second.native, committedNative, published, "completed");

  const third = await reopen(second.worker, committedNative);
  await assertRecentNoReplay(third.command, published);
  const fresh = await issue(third.command, "after-crash");
  assert.equal(object(object(await third.command("update", fresh))["first"])["status"], "committed");
  await third.command("completion", { attempt: fresh.attempt });
  assert.deepEqual(await third.command("invoke", { text: "fresh" }), {
    status: "returned", generationId: fresh.generation, value: fresh.generation + ":native-text:fresh",
  });
  assertRecentCompaction(third.native, await state(first.name), fresh, "completed");
  await closeWorker(third.worker);
  rows.push({ name: "recent-history-crash-after-create-compaction-and-publication-preserves-original-installation", outcome: "passed",
    evidence: { created, reservation: reserved, interrupted: second.native, publication: committedNative, recovered: third.native, fresh } });
}

async function releasedHostHandoff({ launch, restart, state, rows }: AuthorityContext, previousScript: string): Promise<void> {
  const old = await launch("released-host-upgrade", { maxAttempts: 6, maxBytes: 64_000 }, previousScript);
  await old.channel.ask("open"); await old.channel.ask("attach");
  assert.equal((await old.channel.event())["generation"], "A");
  assert.equal(object(object(await old.channel.ask("update", { attempt: "released-B", generation: "B" }))["first"])["status"], "committed");
  assert.equal((await old.channel.event())["generation"], "B");
  assert.deepEqual(await old.channel.ask("invoke", { text: "released" }), { status: "returned", generationId: "B", value: "B:native-text:released" });
  const receipt = await old.channel.ask("original", { attempt: "released-B" });
  assert.equal(object(receipt)["disposition"], "completed"); assert.equal(object(object(receipt)["receipt"])["status"], "committed");
  assert.equal(await old.channel.ask("disable"), "applied");
  await closeWorker(old);
  assert.equal(await processState(old.owner.pid), "gone");
  const before = await state(old.name);
  assert.equal(before["schemaVersion"], 1); assert.equal(before["released"], true); assert.equal(before["enabled"], false);
  assert.equal(object(before["head"])["generationId"], "B");

  const next = await restart(old);
  await next.channel.ask("existing"); const acquired = await state(next.name);
  const epoch = before["epoch"]; const revision = before["revision"];
  assert.ok(typeof epoch === "string" && typeof revision === "string");
  assert.notEqual(acquired["owner"], before["owner"]); assert.notEqual(acquired["processIdentity"], before["processIdentity"]);
  assert.deepEqual(acquired, { ...before, owner: acquired["owner"], processIdentity: acquired["processIdentity"], released: false,
    epoch: String(BigInt(epoch) + 1n), revision: String(BigInt(revision) + 1n) });
  assert.equal(object(await next.channel.ask("attach"))["status"], "disabled");
  assert.deepEqual(object(await next.channel.ask("inspect"))["prepared"], {});
  assert.deepEqual(await next.channel.ask("original", { attempt: "released-B" }), receipt);
  assert.equal(await next.channel.ask("enable"), "applied"); await next.channel.ask("attach");
  assert.equal((await next.channel.event())["generation"], "B");
  assert.deepEqual(await next.channel.ask("invoke", { text: "upgraded" }), { status: "returned", generationId: "B", value: "B:native-text:upgraded" });
  const stable = await state(next.name);
  const refused = object(await next.channel.ask("update", { attempt: "released-B", generation: "refused-reuse" }));
  assert.equal(object(refused["first"])["status"], "not-requested");
  await next.channel.ask("completion", { attempt: "released-B" });
  assert.equal(object(object(await next.channel.ask("inspect"))["prepared"])["refused-reuse"], undefined);
  assert.deepEqual(await state(next.name), stable);
  await next.channel.ask("reconcile");
  assert.equal(object(object(await next.channel.ask("update", { attempt: "candidate-C", generation: "C" }))["first"])["status"], "committed");
  assert.equal((await next.channel.event())["generation"], "C");
  assert.deepEqual(await next.channel.ask("original", { attempt: "released-B" }), receipt);
  assert.deepEqual(await next.channel.ask("invoke", { text: "fresh" }), { status: "returned", generationId: "C", value: "C:native-text:fresh" });
  const after = await state(next.name);
  assert.equal(after["schemaVersion"], 1);
  await closeWorker(next);
  rows.push({ name: "released-0.4-postgres-installation-upgrades-with-original-schema1-history",
    outcome: "passed", evidence: { previousPid: old.owner.pid, currentPid: next.owner.pid, before, acquired, receipt, refused, after } });
}

async function releasedReaderRefusal({ launch, restart, state, rows }: AuthorityContext, previousScript: string): Promise<void> {
  const current = await launch("released-reader-schema2", recentLimits);
  await current.channel.ask("create"); await current.channel.ask("attach");
  assert.equal((await current.channel.event())["generation"], "A");
  const intent = await issue(current.channel.ask, "schema2-receipt");
  assert.equal(object(object(await current.channel.ask("update", intent))["first"])["status"], "committed");
  assert.equal((await current.channel.event())["generation"], intent.generation);
  await current.channel.ask("completion", { attempt: intent.attempt });
  const receipt = await current.channel.ask("original", { attempt: intent.attempt });
  await closeWorker(current);
  const before = await state(current.name); assert.equal(before["schemaVersion"], 2);
  const old = await restart(current, previousScript);
  await assert.rejects(old.channel.ask("open"), /Unsupported durable authority schema/u);
  assert.deepEqual(await state(current.name), before, "old reader must not change the newer installation");
  // The historical reader conservatively retains its claim after an uncertain open.
  // Join the actual rejected test process rather than inferring that its claim is free.
  await old.owner.close(); assert.equal(await processState(old.owner.pid), "gone");

  const next = await restart(current); await next.channel.ask("existing");
  const reopened = await state(next.name);
  for (const key of ["domainId", "incarnation", "intentNamespace", "history", "initial", "head", "candidate", "originals"]) {
    assert.deepEqual(reopened[key], before[key], key);
  }
  await next.channel.ask("attach"); assert.equal((await next.channel.event())["generation"], intent.generation);
  await assertRecentRecovered(next.channel.ask, reopened, "native-text:");
  assert.deepEqual(await next.channel.ask("original", { attempt: intent.attempt }), receipt);
  await closeWorker(next);
  rows.push({ name: "released-0.4-reader-refuses-schema2-without-mutation-and-current-host-recovers",
    outcome: "passed", evidence: { refusedPid: old.owner.pid, recoveredPid: next.owner.pid, before, receipt, reopened } });
}

export async function runPostgresHostAuthorityCases(input: { readonly fixture: PostgresHostFixture; readonly cluster: PostgresCluster }): Promise<readonly AuthorityCase[]> {
  const { fixture, cluster } = input;
  const proxy = await startPostgresHostProxy(cluster.connection.socket);
  const owners: OwnedProcess[] = []; const rows: AuthorityCase[] = []; const failures: unknown[] = []; let sequence = 0;
  const directory = join(fixture.directory, "authority-cases"); await mkdir(directory);
  const launch = async (name: string, limits = { maxAttempts: 4, maxBytes: 64_000 },
    script = fixture.worker("postgres-host-authority-worker.ts")): Promise<AuthorityWorker> => {
    sequence += 1; const prefix = join(directory, String(sequence));
    const lock = prefix + ".lock"; const resource = prefix + ".resource";
    await writeFile(resource, "native-text");
    const configuration = {
      connection: { host: proxy.host, port: proxy.port, database: cluster.connection.database, user: cluster.connection.user },
      domain: name, lock, resource, history: limits,
    };
    const owner = await startOwner({ lockFile: lock, script, args: [JSON.stringify(configuration)] });
    owners.push(owner); const channel = client(owner);
    assert.deepEqual(await channel.event(), { ready: true, pid: owner.pid });
    return { owner, channel, lock, resource, name, configuration };
  };
  const restart = async (previous: AuthorityWorker, script = fixture.worker("postgres-host-authority-worker.ts")): Promise<AuthorityWorker> => {
    const owner = await startOwner({ lockFile: previous.lock, script, args: [JSON.stringify({ ...previous.configuration, install: false })] });
    owners.push(owner); const channel = client(owner); assert.deepEqual(await channel.event(), { ready: true, pid: owner.pid });
    return { ...previous, owner, channel };
  };
  const state = async (domain: string): Promise<Record<string, unknown>> => object(JSON.parse(await sql(cluster.connection,
    "SELECT document::text FROM lmu_authority_domains_v1 WHERE domain_id = :'domain';", { domain })));
  try {
    await sql(cluster.connection, "ALTER ROLE lmu_owner SET synchronous_commit = off;");
    const uncertainOpen = await launch("lost-open");
    await sql(cluster.connection, `CREATE TABLE lmu_durability_observations (setting text NOT NULL);
      CREATE FUNCTION lmu_observe_durability() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN INSERT INTO lmu_durability_observations VALUES (current_setting('synchronous_commit')); RETURN NEW; END $$;
      CREATE TRIGGER lmu_observe_durability BEFORE INSERT OR UPDATE ON lmu_authority_domains_v1
      FOR EACH ROW EXECUTE FUNCTION lmu_observe_durability();`);
    assert.equal(await sql(cluster.connection, "SELECT current_setting('synchronous_commit');"), "off");
    const openFault = proxy.arm("acquire-commit");
    await assert.rejects(uncertainOpen.channel.ask("open"));
    assert.deepEqual(await observed(openFault), { fault: "acquire-commit", commitObserved: true, commitReplyForwarded: false });
    const acquired = await state("lost-open"); assert.equal(acquired["epoch"], "1");
    await assert.rejects(uncertainOpen.channel.ask("close-store"), /still owns/u);
    await assert.rejects(uncertainOpen.channel.ask("open-different"), /exact unresolved acquisition/u);
    await assert.rejects(uncertainOpen.channel.ask("existing"), /exact unresolved acquisition/u);
    const retried = object(await uncertainOpen.channel.ask("open"));
    assert.equal(retried["ownerEpoch"], "1"); assert.equal(retried["serving"], false);
    assert.equal(object(await uncertainOpen.channel.ask("attach"))["status"], "attached");
    assert.deepEqual(await uncertainOpen.channel.ask("invoke", { text: "receiver" }), { status: "returned", generationId: "A", value: "A:native-text:receiver" });
    const duplicate = object(await uncertainOpen.channel.ask("thread-reentry"));
    assert.equal(duplicate["opened"], false); const duplicateError = duplicate["error"]; assert.ok(typeof duplicateError === "string");
    assert.match(duplicateError, /already owns the durable domain/u);
    assert.deepEqual(await uncertainOpen.channel.ask("invoke", { text: "still-owned" }), { status: "returned", generationId: "A", value: "A:native-text:still-owned" });
    await closeWorker(uncertainOpen);
    rows.push({ name: "lost-acquisition-keeps-original-owner-and-closed-startup", outcome: "passed", evidence: { epoch: retried["ownerEpoch"], preparedReceiver: true } });

    await explicitAndRecentCases({ launch, restart, state, proxy, cluster, rows });
    await recentCrashRecovery({ launch, restart, state, proxy, cluster, rows });
    await recentBytePressure({ launch, restart, state, proxy, cluster, rows });
    const previousScript = await prepareReleasedPostgresWorker(fixture);
    const context = { launch, restart, state, proxy, cluster, rows };
    await releasedHostHandoff(context, previousScript);
    await releasedReaderRefusal(context, previousScript);

    await publicationCases({ launch, restart, state, proxy, cluster, rows });
    await outOfOrderReadbackCase({ launch, state, proxy, rows });

    const reservation = await launch("lost-reservation", { maxAttempts: 1, maxBytes: 64_000 });
    await reservation.channel.ask("open"); await reservation.channel.ask("attach");
    const reserveFault = proxy.arm("reserve-commit");
    const reserveResult = object(await reservation.channel.ask("update", { attempt: "reserved-B", generation: "B" }));
    assert.equal(object(reserveResult["first"])["status"], "not-requested");
    assert.deepEqual(await observed(reserveFault), { fault: "reserve-commit", commitObserved: true, commitReplyForwarded: false });
    const beforeRecovery = object(await reservation.channel.ask("inspect"));
    assert.equal(object(beforeRecovery["captures"])["B"], 1); assert.equal(object(beforeRecovery["prepared"])["B"], undefined);
    assert.equal(object(beforeRecovery["host"])["serving"], false);
    assert.equal(original(await state("lost-reservation"))["disposition"], "reserved");
    await reservation.channel.ask("reconcile");
    const interrupted = original(await state("lost-reservation")); assert.equal(interrupted["disposition"], "interrupted");
    assert.equal(interrupted["receipt"], undefined, "Host interruption must not invent a core publication receipt");
    await reservation.channel.ask("update", { attempt: "over-cap", generation: "C" });
    const saturated = object(await reservation.channel.ask("inspect"));
    assert.equal(object(saturated["prepared"])["C"], undefined); assert.equal(object(object(saturated["host"])["history"])["attempts"], 1);
    await closeWorker(reservation);
    rows.push({ name: "lost-durable-reservation-never-enters-preparation", outcome: "passed", evidence: { disposition: "interrupted", actualPreparationsB: 0, durableAttempts: 1 } });

    const bytes = await launch("byte-cap", { maxAttempts: 4, maxBytes: 1024 });
    await bytes.channel.ask("open"); await bytes.channel.ask("attach");
    const refused = object(await bytes.channel.ask("update", { attempt: "no-byte-capacity", generation: "B" }));
    assert.equal(object(refused["first"])["status"], "not-requested");
    const byteSnapshot = object(await bytes.channel.ask("inspect"));
    assert.equal(object(byteSnapshot["prepared"])["B"], undefined);
    assert.deepEqual(object(object(byteSnapshot["host"])["history"]), { maxAttempts: 4, maxBytes: 1024, attempts: 0, reservedBytes: 0 });
    await closeWorker(bytes);
    rows.push({ name: "finite-byte-budget-refuses-before-native-preparation", outcome: "passed", evidence: { maxBytes: 1024, attempts: 0, nativePreparationsB: 0 } });

    const changed = await launch("reconstruction-basis");
    const before = object(await changed.channel.ask("open"));
    await changed.channel.ask("require-basis", { basis: before["basis"] }); await changed.channel.ask("hold", { generation: "A" });
    const blocker = await openSqlSession(cluster.connection);
    try {
      await blocker.sendSql("BEGIN; SELECT domain_id FROM lmu_authority_domains_v1 WHERE domain_id = 'reconstruction-basis' FOR UPDATE;");
      assert.equal(await blocker.nextLine(), "reconstruction-basis");
      const control = changed.channel.ask("invalidate");
      const attaching = assert.rejects(changed.channel.ask("attach"), /became incompatible/u);
      const prepared = await changed.channel.event(); assert.equal(prepared["generation"], "A");
      assert.equal((await nativeDescriptors(changed.owner.pid, changed.resource)).length, 1);
      await blocker.sendSql("COMMIT;"); assert.equal(await control, "applied");
      await changed.channel.ask("release", { generation: "A" });
      await attaching;
      assert.deepEqual(await nativeDescriptors(changed.owner.pid, changed.resource), []);
      await closeWorker(changed);
    } finally { await blocker.close(); }
    rows.push({ name: "reconstruction-rechecks-current-basis-after-native-readiness", outcome: "passed", evidence: { untransferredDescriptorReleased: true } });

    const boundary = await launch("d".repeat(256));
    assert.equal(object(await boundary.channel.ask("open"))["domainId"], "d".repeat(256));
    await closeWorker(boundary);
    rows.push({ name: "maximum-domain-identifier-is-a-valid-durable-key", outcome: "passed", evidence: { bytes: 256 } });
    const durabilityObserved = await sql(cluster.connection, "SELECT count(*) > 0 AND bool_and(setting = 'on') FROM lmu_durability_observations;");
    assert.equal(durabilityObserved, "t");
    rows.push({ name: "each-mutation-overrides-role-asynchronous-commit", outcome: "passed", evidence: { roleDefault: "off", allObservedMutations: "on" } });
  } catch (cause) { failures.push(cause); }
  const joined = await Promise.allSettled(owners.map(owner => owner.close()));
  const remaining = await Promise.allSettled([proxy.close(), sql(cluster.connection, "ALTER ROLE lmu_owner SET synchronous_commit = on;")]);
  for (const result of [...joined, ...remaining]) { if (result.status === "rejected") { failures.push(result.reason); } }
  if (failures.length === 1) { throw failures[0]; }
  if (failures.length > 1) { throw new AggregateError(failures, "installed authority custody did not complete"); }
  return rows;
}
