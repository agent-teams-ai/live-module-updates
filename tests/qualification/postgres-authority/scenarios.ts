import assert from "node:assert/strict";
import { openSqlSession } from "./infrastructure.ts";
import { nativeDescriptors } from "./process-fixture.ts";
import { record, requestFor, string } from "./protocol.ts";
import { disabledIngressRestart, foreignEndpoint, historyRenewal, incompleteCloseRecovery, pendingPublicationRenewal, prematureIngressRelease, staleIngressForeignReplacement, staleIngressRecovery } from "./renewal-scenarios.ts";
import { backend, closed, eventually, launch, number, originalIntent, processState, state, update, useful,
  type Campaign, type HostClient } from "./scenario-support.ts";

export interface EvidenceRow { readonly name: string; readonly outcome: "passed" | "rejected"; readonly evidence: unknown }
const lawNames = ["detached-read", "canonical-publication", "original-payload", "stale-head", "stale-basis", "pending-original", "lost-acknowledgement", "immutable-receipt"] as const;

async function pause(owner: HostClient, kind: string, phase: string, name: string): Promise<void> {
  await owner.call("pause", { kind, phase, name });
}
async function released(owner: HostClient, name: string): Promise<void> { await owner.call("release", { name }); }
function descriptors(value: unknown): readonly Record<string, unknown>[] {
  assert.ok(Array.isArray(value)); return value.map(record);
}
function noDuplicateDescriptors(value: unknown): void {
  for (const item of descriptors(value)) { assert.equal(item["opened"], 1); assert.equal(item["closed"], 1); }
}
async function exactReceipt(owner: HostClient, request: unknown): Promise<Record<string, unknown>> {
  const looked = record(await owner.call("lookup", { request })); assert.equal(looked["status"], "known");
  const receipt = record(looked["receipt"]); assert.equal(receipt["status"], "committed"); assert.deepEqual(receipt["request"], request); return receipt;
}

async function existingLaws(campaign: Campaign): Promise<unknown> {
  const rows = [];
  for (const name of lawNames) {
    const domain = "law-" + name; const owner = await launch(campaign, domain, { mode: "laws", law: name });
    const ready = await owner.event("ready"); assert.equal(ready["pid"], owner.native.pid);
    const row = await owner.event("law", { name }); assert.equal(row["outcome"], "passed");
    assert.equal((await owner.event("laws-complete"))["count"], 1);
    assert.deepEqual(await owner.native.exited, { code: 0, signal: null }, owner.native.stderr());
    rows.push({ name, domain, nodePid: owner.native.pid, lockFile: owner.lockFile });
  }
  return { laws: rows };
}

async function documentWork(campaign: Campaign): Promise<unknown> {
  const owner = await launch(campaign, "documents"); await owner.ready();
  const unrelated = await launch(campaign, "unrelated"); await unrelated.ready();
  await useful(owner, "A");
  const retained = owner.call("invoke", { text: "old work", hold: "old" }); await owner.event("invoke-held", { name: "old" });
  const first = record(await owner.event("descriptor-open", { generation: "A" }));
  const start = record(await owner.call("start", { attempt: "document-update", generation: "B" })); assert.equal(start["status"], "started");
  await eventually("B serving projection installed while A remains retained", async () => record(record(await owner.call("inspect"))["state"]), value => record(value["head"])["generationId"] === "B" && value["pending"] === 0);
  assert.equal((await state(campaign.connection, "documents")).head.generationId, "B");
  await useful(owner, "B"); await useful(unrelated, "A");
  assert.ok((await nativeDescriptors(owner.native.pid, string(first["path"]))).length > 0, "admitted A work lost its exact descriptor");
  await released(owner, "old");
  assert.deepEqual(await retained, { status: "returned", generationId: "A", value: "A:old work" });
  const retired = await owner.event("descriptor-closed", { generation: "A" }); assert.equal(retired["closed"], 1);
  assert.equal(record(record(await owner.call("completion", { attempt: "document-update" }))["publication"])["status"], "committed");
  assert.deepEqual(await nativeDescriptors(owner.native.pid, string(first["path"])), []);
  const replay = record(await owner.call("start", { attempt: "document-update", generation: "B" })); assert.equal(replay["status"], "replayed");
  assert.equal(record(await owner.call("start", { attempt: "document-update", generation: "C" }))["status"], "refused");
  assert.deepEqual(replay["receipt"], await exactReceipt(owner, start["request"]));
  const finished = await owner.finish(); noDuplicateDescriptors(finished["descriptors"]); await unrelated.finish();
  return { originalRequest: start["request"], originalRelease: retired, replay: replay["phase"] };
}

async function exclusion(campaign: Campaign): Promise<unknown> {
  const owner = await launch(campaign, "exclusive"); const original = await owner.ready();
  assert.ok((await nativeDescriptors(owner.native.pid, owner.lockFile)).length > 0);
  const live = await launch(campaign, "exclusive"); assert.deepEqual(await live.native.exited, { code: 73, signal: null });
  owner.native.signal("SIGSTOP"); await eventually("actual stopped Node owner", () => processState(owner.native.pid), value => value === "T");
  const stopped = await launch(campaign, "exclusive"); assert.deepEqual(await stopped.native.exited, { code: 73, signal: null });
  assert.equal((await state(campaign.connection, "exclusive")).ownerEpoch, original.ownerEpoch);
  await owner.kill();
  const successor = await launch(campaign, "exclusive"); const next = await successor.ready();
  assert.equal(BigInt(next.ownerEpoch), BigInt(original.ownerEpoch) + 1n); await useful(successor, "A");
  assert.equal(record(await successor.call("inspect"))["runtime"] !== null, true);
  await successor.finish();
  return { ownerPid: owner.native.pid, successorPid: successor.native.pid, epochs: [original.ownerEpoch, next.ownerEpoch], contenders: [73, 73] };
}

async function lostIntent(campaign: Campaign): Promise<unknown> {
  const owner = await launch(campaign, "lost-intent"); const initial = await owner.ready();
  const request = requestFor(initial, "lost-intent", "B");
  await pause(owner, "intent", "after-commit", "intent");
  const original = owner.call("start", { attempt: request.attemptId, generation: "B" });
  await owner.event("barrier", { name: "intent/after-commit" }); await closed(owner);
  const durable = await originalIntent(campaign.connection, initial.domainId, request.attemptId);
  assert.equal(durable?.["phase"], "accepted"); assert.equal(durable["receipt"], null);
  assert.deepEqual(descriptors(record(await owner.call("inspect"))["descriptors"]).map(item => item["generation"]), ["A"]);
  await owner.kill(); await assert.rejects(original);
  const successor = await launch(campaign, initial.domainId); await successor.ready(); await useful(successor, "A");
  const replay = record(await successor.call("start", { attempt: request.attemptId, generation: "B" }));
  assert.equal(replay["status"], "replayed"); assert.equal(replay["phase"], "interrupted"); assert.equal(replay["receipt"], null);
  assert.deepEqual(await successor.call("lookup", { request }), { status: "unknown" });
  const view = record(await successor.call("inspect")); assert.deepEqual(record(view["runtime"])["attempts"], []);
  assert.deepEqual(descriptors(view["descriptors"]).map(item => item["generation"]), ["A"]);
  await successor.finish(); return { originalRequest: request, hostDisposition: replay["phase"], publicationReceipt: null };
}

async function committedRestart(campaign: Campaign): Promise<unknown> {
  const owner = await launch(campaign, "committed-restart"); await owner.ready();
  await pause(owner, "publication", "after-commit", "publication");
  const start = record(await owner.call("start", { attempt: "committed", generation: "B" })); assert.equal(start["status"], "started");
  await owner.event("barrier", { name: "publication/after-commit" });
  assert.equal((await state(campaign.connection, "committed-restart")).head.generationId, "B"); await closed(owner);
  const original = await exactReceipt(owner, start["request"]);
  // A lookup/reconciliation while the original flight is still running cannot
  // discharge that flight's gate or become a substitute shutdown join.
  await owner.call("reconcile"); await closed(owner);
  assert.ok(number(record(record(await owner.call("inspect"))["state"])["pending"]) > 0);
  await owner.kill();
  const successor = await launch(campaign, "committed-restart"); const current = await successor.ready(); assert.equal(current.head.generationId, "B");
  await useful(successor, "B"); assert.deepEqual(await exactReceipt(successor, start["request"]), original);
  const inspected = record(await successor.call("inspect")); assert.deepEqual(record(inspected["runtime"])["attempts"], []);
  assert.deepEqual(descriptors(inspected["descriptors"]).map(item => item["generation"]), ["B"]);
  await successor.finish(); return { receipt: original, reconstructed: current.head, replayedUpdates: 0 };
}

async function lateBackend(campaign: Campaign, phase: "before-row" | "after-row", key: string): Promise<unknown> {
  const domain = "late-" + phase; const blocker = await openSqlSession(campaign.connection);
  campaign.orphanClients.add(blocker.pid);
  const failures: unknown[] = []; let result: unknown;
  try {
    await blocker.sendSql("SELECT pg_advisory_lock(" + key + ");\n\\echo locked");
    assert.equal(await blocker.nextLine(), ""); assert.equal(await blocker.nextLine(), "locked");
    const owner = await launch(campaign, domain); const initial = await owner.ready();
    await owner.call("native-barrier", { phase, key });
    const start = record(await owner.call("start", { attempt: "late", generation: "B" })); assert.equal(start["status"], "started");
    const started = await owner.event("sql-started", { kind: "publication" });
    const clientPid = number(started["pid"]); const applicationName = string(started["applicationName"]);
    const blocked = await eventually("original real backend blocked at " + phase, () => backend(campaign.connection, applicationName), value => value?.["waitType"] === "Lock" && value["waitEvent"] === "advisory");
    assert.ok(blocked); const backendPid = number(blocked["pid"]);
    const candidate = await owner.event("descriptor-open", { generation: "B" });
    assert.deepEqual(await nativeDescriptors(clientPid, owner.lockFile), [], "psql inherited serving exclusion");
    assert.deepEqual(await nativeDescriptors(clientPid, string(candidate["path"])), [], "psql inherited the candidate native resource");
    assert.ok((await nativeDescriptors(owner.native.pid, owner.lockFile)).length > 0);
    await closed(owner); await owner.kill(); campaign.orphanClients.add(clientPid);
    assert.ok(!["gone", "Z", "X"].includes(await processState(clientPid)), "late SQL client did not survive Node death");
    assert.equal(number(record(await backend(campaign.connection, applicationName))["pid"]), backendPid);
    const successor = await launch(campaign, domain);
    let successorState;
    if (phase === "after-row") {
      const acquiring = await successor.event("acquire-started"); const acquireName = string(acquiring["applicationName"]);
      const waiting = await eventually("successor waits for the original domain-row transaction", () => backend(campaign.connection, acquireName), value => {
        const blockers = value?.["blockers"]; return value?.["waitType"] === "Lock" && Array.isArray(blockers) && blockers.includes(backendPid);
      });
      assert.ok(waiting); assert.equal((await state(campaign.connection, domain)).ownerEpoch, initial.ownerEpoch);
    } else {
      successorState = await successor.ready(); assert.equal(successorState.head.generationId, "A");
      assert.equal(BigInt(successorState.ownerEpoch), BigInt(initial.ownerEpoch) + 1n); await useful(successor, "A");
      assert.equal((await originalIntent(campaign.connection, domain, "late"))?.["phase"], "interrupted");
      // A new valid C commits before the old backend is released. The old B
      // request must not flip that head or rewrite either historical record.
      await update(successor, "new-owner", "C"); await useful(successor, "C");
    }
    await blocker.sendSql("SELECT pg_advisory_unlock(" + key + ");"); assert.equal(await blocker.nextLine(), "t");
    if (phase === "after-row") { successorState = await successor.ready(); assert.equal(successorState.head.generationId, "B"); await useful(successor, "B"); }
    await eventually("old backend's actual terminal disappearance", () => backend(campaign.connection, applicationName), value => value === undefined);
    const nativeExit = await eventually("orphan psql native exit", () => processState(clientPid), value => ["gone", "Z", "X"].includes(value));
    campaign.orphanClients.delete(clientPid);
    const original = await originalIntent(campaign.connection, domain, "late"); assert.ok(original);
    if (phase === "after-row") { assert.deepEqual(await exactReceipt(successor, start["request"]), original["receipt"]); }
    else {
      assert.equal(original["phase"], "interrupted"); assert.equal(original["receipt"], null);
      assert.deepEqual(await successor.call("lookup", { request: start["request"] }), { status: "unknown" });
      assert.equal((await state(campaign.connection, domain)).head.generationId, "C"); await useful(successor, "C");
    }
    await successor.finish(); result = { phase, clientPid, backendPid, nativeExit, successorState, original };
  } catch (cause) { failures.push(cause); }
  try { await blocker.close(); campaign.orphanClients.delete(blocker.pid); } catch (cause) { failures.push(cause); }
  if (failures.length === 1) { throw failures[0]; }
  if (failures.length > 1) { throw new AggregateError(failures, "late backend scenario and/or original barrier client cleanup failed"); }
  return result;
}

async function controlRace(campaign: Campaign, first: "publication" | "control"): Promise<unknown> {
  const domain = "control-" + first; const owner = await launch(campaign, domain); await owner.ready();
  await pause(owner, "publication", "after-readback", "publication");
  const start = record(await owner.call("start", { attempt: "disabled-commit", generation: "B" }));
  await owner.event("barrier", { name: "publication/after-readback" });
  await pause(owner, "control", "after-readback", "control"); const disable = owner.call("disable");
  await owner.event("barrier", { name: "control/after-readback" });
  const canonical = await state(campaign.connection, domain); assert.equal(canonical.enabled, false); assert.equal(canonical.head.generationId, "B");
  await closed(owner); const receipt = await exactReceipt(owner, start["request"]);
  await released(owner, first);
  if (first === "control") { await disable; } else { await owner.call("completion", { attempt: "disabled-commit" }); }
  await closed(owner);
  assert.ok(number(record(record(await owner.call("inspect"))["state"])["pending"]) >= 1, "one completion released another flight's gate");
  await released(owner, first === "control" ? "publication" : "control"); await disable;
  const result = record(await owner.call("completion", { attempt: "disabled-commit" })); assert.equal(record(result["publication"])["status"], "committed");
  await closed(owner); assert.deepEqual(await exactReceipt(owner, start["request"]), receipt);
  assert.equal(record(record(await owner.call("inspect"))["state"])["enabled"], false, "older readback reverted disable");
  await owner.finish();
  const successor = await launch(campaign, domain); const boot = await successor.ready(); assert.equal(boot.enabled, false); await closed(successor);
  const view = record(await successor.call("inspect")); assert.equal(view["runtime"], null); assert.deepEqual(view["descriptors"], []);
  assert.deepEqual(await exactReceipt(successor, start["request"]), receipt); await successor.finish();
  return { completionOrder: [first, first === "control" ? "publication" : "control"], receipt, boot };
}

async function preparationControl(campaign: Campaign): Promise<unknown> {
  const owner = await launch(campaign, "preparation-control"); await owner.ready();
  await pause(owner, "preparation", "after-commit", "prepare");
  const start = record(await owner.call("start", { attempt: "never-published", generation: "B" }));
  await owner.event("barrier", { name: "preparation/after-commit" }); await owner.call("disable");
  await released(owner, "prepare");
  // No completion observer drives this transition; the Host owns the original
  // failed preparation's durable disposition even after observer abandonment.
  const terminal = await eventually("unobserved preparation is durably interrupted", () => originalIntent(campaign.connection, "preparation-control", "never-published"), value => value?.["phase"] === "interrupted");
  assert.ok(terminal); assert.equal(terminal["receipt"], null);
  const view = record(await owner.call("inspect"));
  for (const item of descriptors(view["descriptors"])) { if (item["generation"] === "B") { assert.equal(item["opened"], 0); } }
  assert.deepEqual(await owner.call("lookup", { request: start["request"] }), { status: "unknown" }); await closed(owner); await owner.finish();
  return { request: start["request"], hostDisposition: terminal["phase"], publicationReceipt: null, candidateAcquisitions: 0 };
}

async function visibilityWitness(campaign: Campaign, kind: "mutation" | "reconciliation", unsafeGate: boolean): Promise<unknown> {
  const domain = "visibility-" + kind + "-" + (unsafeGate ? "mutant" : "owned");
  const owner = await launch(campaign, domain, { unsafeGate }); await owner.ready();
  let recovery: Promise<unknown> | undefined;
  if (kind === "mutation") { await pause(owner, "publication", "after-commit", "publication"); }
  else { await owner.call("fail-readback"); await pause(owner, "control", "after-lookup", "recovery"); }
  const start = record(await owner.call("start", { attempt: "visibility", generation: "B" }));
  if (kind === "mutation") { await owner.event("barrier", { name: "publication/after-commit" }); }
  else {
    await owner.event("uncertain", { kind: "publication" });
    // Wait for the original LMU call to settle unknown; recovery must not be
    // mistaking a live psql client for absence or replacing its original Promise.
    await eventually("original unknown publication call has settled without losing its durable obligation", async () => {
      const snapshot = record(record(await owner.call("inspect"))["runtime"]); const attempts = snapshot["attempts"];
      assert.ok(Array.isArray(attempts)); return record(attempts[0]);
    }, value => { const holds = value["holds"]; return record(value["publication"])["status"] === "unknown" && Array.isArray(holds) && !holds.includes("authority"); });
    recovery = owner.call("reconcile", { attempt: "visibility" }); await owner.event("barrier", { name: "control/after-lookup" });
  }
  const current = await state(campaign.connection, domain); assert.equal(current.head.generationId, "B");
  const observation = record(await owner.call("invoke", { text: "independent witness" }));
  const stale = observation["status"] === "returned" && observation["generationId"] !== current.head.generationId;
  if (unsafeGate) { assert.equal(stale, true, "gate-bypass mutant did not reach the independent stale-head witness"); }
  else { assert.equal(observation["status"], "refused"); assert.equal(stale, false); }
  await released(owner, kind === "mutation" ? "publication" : "recovery");
  if (recovery) { await recovery; } else { await owner.call("completion", { attempt: "visibility" }); }
  await useful(owner, "B"); await exactReceipt(owner, start["request"]); await owner.finish();
  return { canonicalHead: current.head, observed: observation, discriminator: stale ? "stale-generation-admitted" : "closed-until-known-install" };
}

export async function runCampaign(campaign: Campaign, report: (rows: readonly EvidenceRow[]) => Promise<void>): Promise<readonly EvidenceRow[]> {
  const rows: EvidenceRow[] = [];
  const cases: readonly [string, () => Promise<unknown>][] = [
    ["existing-public-authority-laws", () => existingLaws(campaign)],
    ["useful-generation-retention-and-independent-domain", () => documentWork(campaign)],
    ["native-owner-exclusion-and-reacquisition", () => exclusion(campaign)],
    ["lost-intent-ack-no-preparation-or-replay", () => lostIntent(campaign)],
    ["committed-gap-reconstructs-original-head", () => committedRestart(campaign)],
    ["old-backend-commits-before-new-epoch", () => lateBackend(campaign, "after-row", "61001")],
    ["new-epoch-fences-delayed-old-backend", () => lateBackend(campaign, "before-row", "61002")],
    ["publication-completes-before-disable", () => controlRace(campaign, "publication")],
    ["disable-completes-before-older-publication-readback", () => controlRace(campaign, "control")],
    ["disable-after-preparation-claim-before-acquisition", () => preparationControl(campaign)],
    ["publication-visibility-admission-gate", () => visibilityWitness(campaign, "mutation", false)],
    ["reconciliation-visibility-admission-gate", () => visibilityWitness(campaign, "reconciliation", false)],
    ["quiescent-renewal-preserves-canonical-head-and-history", () => historyRenewal(campaign)],
    ["quiescent-renewal-joins-original-pending-publication", () => pendingPublicationRenewal(campaign)],
    ["crashed-host-recovers-owned-stale-document-ingress", () => staleIngressRecovery(campaign)],
    ["incomplete-close-retains-ingress-until-bounded-recovery", () => incompleteCloseRecovery(campaign)],
    ["foreign-exclusive-endpoint-is-preserved-on-bind-failure", () => foreignEndpoint(campaign)],
    ["disabled-restart-preserves-user-data-without-ingress", () => disabledIngressRestart(campaign)],
  ];
  for (const [name, run] of cases) { rows.push({ name, outcome: "passed", evidence: await run() }); await report(rows); }
  for (const kind of ["mutation", "reconciliation"] as const) {
    rows.push({ name: "gate-bypass-rejected-at-" + kind, outcome: "rejected", evidence: await visibilityWitness(campaign, kind, true) });
    await report(rows);
  }
  rows.push({ name: "premature-exclusive-ingress-release-rejected", outcome: "rejected", evidence: await prematureIngressRelease(campaign) });
  rows.push({ name: "stale-ingress-foreign-replacement-preserved", outcome: "rejected", evidence: await staleIngressForeignReplacement(campaign) });
  await report(rows);
  return rows;
}
