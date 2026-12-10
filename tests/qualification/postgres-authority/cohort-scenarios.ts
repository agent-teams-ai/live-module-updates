import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { lstat, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { createCohortOwner, type CohortOwner } from "./cohort-owner.ts";
import { installedCaseSupport as installed, type InstalledCaseInputs } from "./installed-lifecycle-cases.ts";
import { nativeDispositionComplete } from "./installed-contract.ts";
import { nativeChildren, nativeDescriptors } from "./process-fixture.ts";
import { record, type CohortResult } from "./protocol.ts";
import { eventually, launch, originalIntent, processState, state, useful,
  type Campaign, type CohortBridgeProbe, type HostClient } from "./scenario-support.ts";
import type { EvidenceRow } from "./scenarios.ts";
import { holdObserverBeforeCrash, inspectObserverSoleHold, observeAfterRealReconstruction } from "./observation-recovery.ts";

type NativeEntry = ReturnType<CohortOwner["inspect"]>[number];
type Setup = Awaited<ReturnType<typeof installed.seed>>["setup"];
const hash = (bytes: string | Buffer): string => createHash("sha256").update(bytes).digest("hex");
const absent = (cause: unknown): boolean => cause instanceof Error && "code" in cause && cause.code === "ENOENT";

function native(campaign: Campaign): CohortOwner { assert.ok(campaign.cohorts); return campaign.cohorts; }
function domainEntries(campaign: Campaign, domain: string): readonly NativeEntry[] {
  return native(campaign).inspect().filter(entry => entry.key.domainId === domain);
}
function liveEntry(campaign: Campaign, domain: string, generation: string): NativeEntry {
  const found = domainEntries(campaign, domain).filter(entry => entry.key.generation === generation && entry.charged);
  assert.equal(found.length, 1, "one charged original native generation"); const entry = found[0]; assert.ok(entry);
  assert.equal(entry.phase, "ready"); assert.ok(entry.ready); assert.equal(entry.pid, entry.ready.observed.pid); return entry;
}
async function actualLive(entry: NativeEntry): Promise<void> {
  const ready = entry.ready; assert.ok(ready); assert.ok(entry.pid !== undefined && entry.pid > 0);
  assert.ok(!["gone", "Z", "X"].includes(await processState(entry.pid)), "cohort.original-native-holder-missing");
  const asset = await lstat(ready.asset.path); assert.ok(asset.isFile() && !asset.isSymbolicLink());
  assert.deepEqual({ device: asset.dev, inode: asset.ino }, { device: ready.asset.device, inode: ready.asset.inode });
  assert.ok((await nativeDescriptors(entry.pid, ready.asset.path)).includes(ready.asset.descriptor));
  const lock = join(dirname(ready.asset.path), "cohort.lock"); const inode = await lstat(lock);
  assert.equal(inode.dev, ready.observed.lockDevice); assert.equal(inode.ino, ready.observed.lockInode);
  assert.equal((await nativeDescriptors(entry.pid, lock)).length, 1);
  assert.deepEqual(await nativeChildren(entry.pid), [],
    "the trusted document child must retain its qualified no-descendant profile");
}
async function actualDisposed(campaign: Campaign, original: NativeEntry): Promise<NativeEntry> {
  const current = await eventually("the same native entry has original complete disposition", async () => {
    const found = native(campaign).inspect().find(entry => entry.key.acquisitionId === original.key.acquisitionId);
    assert.ok(found); return found;
  }, entry => entry.phase === "settled" && !entry.charged && entry.disposition !== null && nativeDispositionComplete(entry.disposition));
  assert.deepEqual(current.key, original.key); assert.deepEqual(current.binding, original.binding);
  assert.ok(current.disposition); assert.equal(current.disposition.neverLaunched, false);
  assert.equal(current.disposition.processExited, true); assert.equal(current.disposition.captureSettled, true);
  const ready = original.ready; const pid = original.pid; assert.ok(ready); assert.ok(pid !== undefined && pid > 0);
  await eventually("the captured original child exited", () => processState(pid), value => ["gone", "Z", "X"].includes(value));
  await assert.rejects(lstat(ready.asset.path), absent);
  await assert.rejects(lstat(join(dirname(ready.asset.path), "cohort.lock")), absent);
  return current;
}
async function boot(campaign: Campaign, setup: Setup, probe?: CohortBridgeProbe, maxAttempts?: number) {
  const previous = campaign.cohortProbe;
  if (probe === undefined) { delete campaign.cohortProbe; } else { campaign.cohortProbe = probe; }
  try { return await installed.boot(campaign, setup, { processCohort: true, ...(maxAttempts === undefined ? {} : { maxAttempts }) }); }
  finally { if (previous === undefined) { delete campaign.cohortProbe; } else { campaign.cohortProbe = previous; } }
}
async function publishB(campaign: Campaign, owner: HostClient, domain: string, input: InstalledCaseInputs) {
  const started = record(await owner.call("start", { attempt: "publish/B", generation: "B" })); assert.equal(started["status"], "started");
  await eventually("B is canonical with original A retained", () => state(campaign.connection, domain), value => value.head.generationId === "B");
  const usefulB = await eventually("B admits work after original publication visibility", () => owner.call("invoke", { text: "B native witness" }),
    value => record(value)["status"] === "returned" && record(value)["generationId"] === "B");
  assert.deepEqual(usefulB, { status: "returned", generationId: "B", value: installed.formatted(input, "marked") });
  return started;
}
async function finishPublication(owner: HostClient): Promise<Record<string, unknown>> {
  const completion = record(await owner.call("completion", { attempt: "publish/B" }));
  const publication = record(completion["publication"]); assert.equal(publication["status"], "committed"); return record(publication["receipt"]);
}
async function heldA(owner: HostClient) {
  const original = owner.call("invoke", { text: "original native A stream", hold: "held-A" });
  const event = await owner.event("invoke-held", { name: "held-A", generation: "A" });
  assert.equal(typeof event["invocationId"], "string", "the held work must be an original child stream"); return { original, event };
}
async function releaseA(owner: HostClient, held: Promise<unknown>, input: InstalledCaseInputs): Promise<void> {
  await owner.call("release", { name: "held-A" });
  assert.deepEqual(await held, { status: "returned", generationId: "A", value: installed.formatted(input, "plain") });
}
async function noHostEvaluation(owner: HostClient, entry: NativeEntry): Promise<void> {
  assert.equal((await installed.inventory(owner)).evaluations, 0, "the serving Host evaluated child module bytes");
  const ready = entry.ready; assert.ok(ready);
  assert.deepEqual(await nativeDescriptors(owner.native.pid, ready.asset.path), [], "the serving Host became a second asset owner");
}

async function overlapCapacityAndRenewal(campaign: Campaign, input: InstalledCaseInputs): Promise<unknown> {
  const { setup } = await installed.seed(campaign, input, "cohort-overlap");
  const cold = await installed.boot(campaign, setup);
  for (const generation of ["C", "D", "E"]) {
    const install = await installed.request(cold.owner, "install/" + generation,
      { action: "install", installation: installed.selection(input.artifacts.plain, generation) });
    await installed.management(cold.owner, install);
  }
  await cold.owner.finish();
  const { owner, initial } = await boot(campaign, setup, undefined, 2);
  const sibling = await launch(campaign, "cohort-independent"); await sibling.ready();
  await installed.signed(owner, "A", input, "plain"); const a = liveEntry(campaign, setup.domain, "A");
  await actualLive(a); await noHostEvaluation(owner, a);
  const held = await heldA(owner); const started = await publishB(campaign, owner, setup.domain, input);
  const b = liveEntry(campaign, setup.domain, "B"); assert.notEqual(a.pid, b.pid);
  assert.notEqual(a.binding.launchId, b.binding.launchId); assert.equal(a.binding.campaignId, b.binding.campaignId);
  await actualLive(a); await actualLive(b); await noHostEvaluation(owner, b); await useful(sibling, "A");
  const before = domainEntries(campaign, setup.domain);
  const third = record(await owner.call("start", { attempt: "capacity/C", generation: "C" })); assert.equal(third["status"], "started");
  const refused = record(await owner.call("completion", { attempt: "capacity/C" }));
  assert.equal(record(refused["publication"])["status"], "not-requested");
  assert.deepEqual(domainEntries(campaign, setup.domain).map(entry => entry.key), before.map(entry => entry.key),
    "cohort.third-native-child-before-capacity-refusal");
  const attempt = await originalIntent(campaign.connection, setup.domain, "capacity/C");
  assert.equal(attempt?.["phase"], "interrupted"); assert.equal(attempt["receipt"], null);
  await installed.signed(owner, "B", input, "marked"); await actualLive(a); await useful(sibling, "A");
  await releaseA(owner, held.original, input); const receipt = await finishPublication(owner);
  const disposed = await actualDisposed(campaign, a); await actualLive(b); await installed.signed(owner, "B", input, "marked");
  assert.deepEqual(await owner.call("start", { attempt: "attempt-overflow/D", generation: "D" }), { status: "refused", reason: "attempt-capacity" });
  const overflow = await originalIntent(campaign.connection, setup.domain, "attempt-overflow/D");
  assert.equal(overflow?.["phase"], "interrupted");
  const canonical = await state(campaign.connection, setup.domain); await owner.finish(); await actualDisposed(campaign, b);
  const successor = await boot(campaign, setup, undefined, 2);
  assert.notEqual(successor.owner.native.pid, owner.native.pid); assert.deepEqual(successor.initial.head, canonical.head);
  assert.ok(BigInt(successor.initial.ownerEpoch) > BigInt(initial.ownerEpoch));
  const renewed = liveEntry(campaign, setup.domain, "B"); assert.notEqual(renewed.pid, b.pid); assert.notDeepEqual(renewed.binding, b.binding);
  assert.deepEqual(await successor.owner.call("lookup", { request: started["request"] }), { status: "known", receipt });
  const fresh = record(await successor.owner.call("start", { attempt: "renewed/E", generation: "E" })); assert.equal(fresh["status"], "started");
  const result = record(await successor.owner.call("completion", { attempt: "renewed/E" })); assert.equal(record(result["publication"])["status"], "committed");
  await installed.signed(successor.owner, "E", input, "plain");
  assert.deepEqual(await originalIntent(campaign.connection, setup.domain, "attempt-overflow/D"), overflow);
  assert.deepEqual(await originalIntent(campaign.connection, setup.domain, "capacity/C"), attempt);
  await useful(sibling, "A"); await successor.owner.finish(); await sibling.finish(); await installed.userBytes(setup);
  assert.ok(domainEntries(campaign, setup.domain).every(entry => !entry.charged && entry.disposition !== null && nativeDispositionComplete(entry.disposition)));
  return { a, b, held: held.event, refusedThird: refused, originalA: disposed.disposition, receipt,
    explicitRenewal: { hostBefore: owner.native.pid, hostAfter: successor.owner.native.pid, canonicalHead: canonical.head, renewed },
    userBytesPreserved: true, independentDomainUseful: true };
}

async function hostCrashRecovery(campaign: Campaign, input: InstalledCaseInputs): Promise<unknown> {
  const { setup } = await installed.seed(campaign, input, "cohort-host-crash", false); const { owner } = await boot(campaign, setup);
  const sibling = await launch(campaign, "cohort-crash-sibling"); await sibling.ready();
  await installed.signed(owner, "A", input, "plain"); const held = await heldA(owner);
  const originalA = liveEntry(campaign, setup.domain, "A"); await actualLive(originalA);
  const observedA = await holdObserverBeforeCrash(owner);
  const before = await state(campaign.connection, setup.domain);
  const rejectedInstall = await installed.request(owner, "install/rejected-B",
    { action: "install", installation: installed.selection(input.artifacts.revisionMismatch, "X") });
  const rejection = await installed.management(owner, rejectedInstall, "rejected");
  assert.equal(rejection["reason"], "installed.cold.unsupported-required-revision");
  assert.deepEqual((await state(campaign.connection, setup.domain)).head, before.head);
  assert.deepEqual(domainEntries(campaign, setup.domain).map(entry => entry.key), [originalA.key]);
  await actualLive(originalA); await installed.signed(owner, "A", input, "plain");
  const installB = await installed.request(owner, "install/B", { action: "install", installation: installed.selection(input.artifacts.marked, "B") });
  const installedB = await installed.management(owner, installB);
  const started = await publishB(campaign, owner, setup.domain, input);
  const originals = [liveEntry(campaign, setup.domain, "A"), liveEntry(campaign, setup.domain, "B")];
  const composedA = originalA.ready?.composition; const composedB = originals[1]?.ready?.composition;
  assert.ok(composedA && composedB); assert.equal(composedA.artifactDigest, input.artifacts.plain.digest);
  assert.equal(composedB.artifactDigest, input.artifacts.marked.digest); assert.notEqual(composedA.planDigest, composedB.planDigest);
  await releaseA(owner, held.original, input);
  const heldObservation = await inspectObserverSoleHold(owner); await actualLive(originalA);
  const canonical = await state(campaign.connection, setup.domain); const history = await originalIntent(campaign.connection, setup.domain, "publish/B");
  assert.ok(history); assert.notEqual(history["receipt"], null); await owner.kill(); await Promise.allSettled([held.original]);
  for (const original of originals) { await actualLive(original); }
  assert.equal(domainEntries(campaign, setup.domain).filter(entry => entry.charged).length, 2); await useful(sibling, "A");
  // Replacement observation state must never manufacture release of originals
  // belonging to the surviving Campaign incarnation.
  const originalOwner = native(campaign);
  const replacement = createCohortOwner(campaign.directory, join(dirname(campaign.script), "cohort-child.js"));
  campaign.cohorts = replacement;
  let rejected: HostClient | undefined;
  try {
    rejected = await launch(campaign, setup.domain, { processCohort: true, installed: setup.installed });
    await assert.rejects(rejected.ready());
    await rejected.native.captured;
    assert.match(rejected.native.stderr(), /cohort\.prior-native-owner-unknown/u);
    assert.deepEqual(replacement.inspect(), [], "unknown owner incarnation launched a replacement");
    assert.ok(originalOwner.inspect().filter(entry => entry.key.domainId === setup.domain).every(entry => entry.charged));
    for (const original of originals) { await actualLive(original); }
  } finally {
    campaign.cohorts = originalOwner;
    await rejected?.terminate(); await replacement.close();
  }
  const successor = await boot(campaign, setup);
  assert.deepEqual(successor.initial.head, canonical.head); assert.ok(BigInt(successor.initial.ownerEpoch) > BigInt(canonical.ownerEpoch));
  for (const original of originals) { await actualDisposed(campaign, original); }
  const freshObservation = await observeAfterRealReconstruction(successor.owner, observedA);
  const recovered = await installed.inventory(successor.owner);
  for (const original of originals) {
    const row = recovered.acquisitions.find(item => item["acquisitionId"] === original.key.acquisitionId); assert.ok(row);
    assert.equal(row["ownerEpoch"], original.key.ownerEpoch); assert.deepEqual(row["nativeBinding"], original.binding);
    assert.equal(row["disposition"], "disposed");
    const current = record(row["currentCleanup"]); assert.equal(current["complete"], true);
    assert.deepEqual(record(current["native"])["binding"], original.binding);
  }
  const fresh = liveEntry(campaign, setup.domain, "B");
  assert.ok(originals.every(original => original.pid !== fresh.pid && original.key.acquisitionId !== fresh.key.acquisitionId));
  await installed.signed(successor.owner, "B", input, "marked"); await noHostEvaluation(successor.owner, fresh); await useful(sibling, "A");
  assert.deepEqual(await successor.owner.call("lookup", { request: started["request"] }), { status: "known", receipt: history["receipt"] });
  assert.deepEqual(await originalIntent(campaign.connection, setup.domain, "publish/B"), history);
  assert.deepEqual(fresh.ready?.composition, composedB, "reconstruction must select the original verified GM composition");
  assert.deepEqual(await successor.owner.call("management-lookup", { request: rejectedInstall }), { status: "known", receipt: rejection });
  assert.deepEqual(await successor.owner.call("management-lookup", { request: installB }), { status: "known", receipt: installedB });
  const disable = await installed.request(successor.owner, "disable", { action: "disable" });
  const disabled = await installed.management(successor.owner, disable);
  assert.equal(record(await successor.owner.call("invoke", { text: "disabled" }))["status"], "refused");
  const heldRemove = await installed.request(successor.owner, "remove-held", { action: "remove", sourceIds: ["source/A", "source/B"] });
  const refusedRemove = await installed.management(successor.owner, heldRemove, "rejected"); assert.equal(refusedRemove["reason"], "source-held");
  await successor.owner.finish(); await actualDisposed(campaign, fresh);
  const disabledBoot = await boot(campaign, setup); assert.equal(disabledBoot.initial.enabled, false);
  assert.deepEqual(await installed.management(disabledBoot.owner, heldRemove, "rejected"), refusedRemove);
  const remove = await installed.request(disabledBoot.owner, "remove", { action: "remove", sourceIds: ["source/A", "source/B"] });
  const removed = await installed.management(disabledBoot.owner, remove);
  await disabledBoot.owner.finish(); const removedBoot = await boot(campaign, setup);
  assert.equal(removedBoot.initial.enabled, false); assert.equal(record(await removedBoot.owner.call("invoke", { text: "removed" }))["status"], "refused");
  const tombstones = (await installed.inventory(removedBoot.owner)).installations;
  assert.equal(tombstones.length, 2); assert.ok(tombstones.every(row => row["removed"] === true));
  assert.deepEqual(await removedBoot.owner.call("management-lookup", { request: remove }), { status: "known", receipt: removed });
  assert.deepEqual(await removedBoot.owner.call("lookup", { request: started["request"] }), { status: "known", receipt: history["receipt"] });
  assert.ok(domainEntries(campaign, setup.domain).every(entry => !entry.charged && entry.disposition !== null && nativeDispositionComplete(entry.disposition)));
  await removedBoot.owner.finish(); await useful(sibling, "A"); await sibling.finish(); await installed.userBytes(setup);
  return { observedA, heldObservation, freshObservation, killedServingPid: owner.native.pid, retainedOriginals: originals, refusedReplacementIncarnation: replacement.campaignId,
    rejection, installedB, composition: { A: composedA, B: composedB }, disabled, refusedRemove, removed, tombstones,
    survivorCampaign: originalOwner.campaignId, fresh, canonicalHead: canonical.head, originalPublication: history["receipt"],
    exactPriorEpochCleanup: true, userBytesPreserved: true };
}

async function lostStopReply(campaign: Campaign, input: InstalledCaseInputs): Promise<unknown> {
  const { setup } = await installed.seed(campaign, input, "cohort-lost-stop");
  let dropped: CohortResult | undefined; let originalStops = 0;
  const probe: CohortBridgeProbe = {
    request: request => { if (request.operation.action === "stop" && request.operation.key.generation === "A") { originalStops += 1; } },
    replies: (request, response) => {
      if (request.operation.action === "stop" && request.operation.key.generation === "A" && dropped === undefined) {
        assert.equal(response.outcome.status, "disposed"); dropped = response; return [];
      }
      return [response];
    },
  };
  const { owner } = await boot(campaign, setup, probe); await installed.signed(owner, "A", input, "plain");
  const a = liveEntry(campaign, setup.domain, "A"); const held = await heldA(owner);
  await publishB(campaign, owner, setup.domain, input); const b = liveEntry(campaign, setup.domain, "B");
  await releaseA(owner, held.original, input);
  await eventually("the original stop reply was deliberately lost after actual disposition", async () => dropped, value => value !== undefined);
  const disposed = await actualDisposed(campaign, a); assert.equal(originalStops, 1);
  const pending = record(await owner.call("cohort-state")); assert.equal(pending["unresolvedStops"], 1);
  const before = await installed.inventory(owner); const original = before.acquisitions.find(item => item["acquisitionId"] === a.key.acquisitionId);
  assert.ok(original); assert.notEqual(original["disposition"], "disposed", "missing acknowledgement fabricated durable completion");
  await installed.signed(owner, "B", input, "marked"); await actualLive(b);
  const observed = record(await owner.call("cohort-reconcile")); assert.equal(observed["unresolvedStops"], 0);
  const receipt = await finishPublication(owner); assert.equal(originalStops, 1, "lookup recovery started another native stop");
  const after = await installed.inventory(owner); const recovered = after.acquisitions.find(item => item["acquisitionId"] === a.key.acquisitionId);
  assert.ok(recovered); assert.equal(recovered["disposition"], "disposed");
  assert.deepEqual(record(recovered["currentCleanup"])["native"], disposed.disposition);
  await owner.finish(); await actualDisposed(campaign, b); await installed.userBytes(setup);
  return { droppedReply: dropped, sameOriginalStopCalls: originalStops, receipt, originalDisposition: disposed.disposition,
    lookupRecoveredOriginalHostPromise: true };
}

async function failedPreparation(campaign: Campaign, input: InstalledCaseInputs): Promise<unknown> {
  const { setup } = await installed.seed(campaign, input, "cohort-failed-preparation");
  const { owner } = await installed.boot(campaign, setup, { processCohort: true, failInstalledPreparation: true });
  await installed.signed(owner, "A", input, "plain"); const a = liveEntry(campaign, setup.domain, "A");
  const before = await state(campaign.connection, setup.domain);
  const started = record(await owner.call("start", { attempt: "failed/B", generation: "B" })); assert.equal(started["status"], "started");
  const acquired = await owner.event("installed-asset", { generation: "B" });
  const result = record(await owner.call("completion", { attempt: "failed/B" }));
  assert.equal(record(result["publication"])["status"], "not-requested");
  const b = domainEntries(campaign, setup.domain).find(entry => entry.key.generation === "B"); assert.ok(b && b.ready);
  assert.equal(acquired["pid"], b.pid); assert.notEqual(b.pid, a.pid); await actualDisposed(campaign, b);
  assert.deepEqual((await state(campaign.connection, setup.domain)).head, before.head);
  await actualLive(a); await installed.signed(owner, "A", input, "plain"); await owner.finish(); await actualDisposed(campaign, a);
  await installed.userBytes(setup); return { originalA: a, rejectedCandidate: b, originalCandidateResult: result, canonicalHeadPreserved: before.head };
}

export async function independentServingHostStops(campaign: Campaign, input: InstalledCaseInputs, domain = "cohort-independent-stops"): Promise<unknown> {
  const { setup } = await installed.seed(campaign, input, domain);
  const bStopped = Promise.withResolvers<CohortResult>();
  let originalA: NativeEntry | undefined; let armed = false; let paused = false;
  const probe: CohortBridgeProbe = {
    request: request => {
      if (armed && request.operation.action === "stop" && request.operation.key.generation === "A") {
        assert.ok(originalA); assert.equal(paused, false, "one original A stop request");
        native(campaign).signal(originalA.key, "SIGSTOP"); paused = true;
      }
    },
    replies: (request, response) => {
      if (armed && request.operation.action === "stop" && request.operation.key.generation === "B") { bStopped.resolve(response); }
      return [response];
    },
  };
  const { owner } = await boot(campaign, setup, probe); await installed.signed(owner, "A", input, "plain");
  const a = liveEntry(campaign, setup.domain, "A"); originalA = a;
  const held = await heldA(owner); await publishB(campaign, owner, setup.domain, input);
  const b = liveEntry(campaign, setup.domain, "B"); await actualLive(a); await actualLive(b);
  const publication = await originalIntent(campaign.connection, setup.domain, "publish/B");
  try {
    armed = true; await releaseA(owner, held.original, input);
    await eventually("the serving Host's original A stop remains native-owned", async () => domainEntries(campaign, setup.domain)
      .find(entry => entry.key.acquisitionId === a.key.acquisitionId), entry => entry?.phase === "stopping" && entry.charged);
    assert.equal(paused, true);
    const closing = owner.call("close");
    const reply = await Promise.race([bStopped.promise, closing.then(() => null)]);
    assert.ok(reply !== null && reply.outcome.status === "disposed", "cohort.bridge-independent-stop-reserve");
    const retainedA = domainEntries(campaign, setup.domain).find(entry => entry.key.acquisitionId === a.key.acquisitionId);
    assert.ok(retainedA !== undefined && retainedA.charged && retainedA.phase === "stopping", "cohort.bridge-independent-stop-reserve");
    assert.ok(a.pid !== undefined); assert.equal(await processState(a.pid), "T", "original A must still physically hold its stop slot");
    assert.equal(nativeDispositionComplete(reply.outcome.disposition), true);
    native(campaign).signal(a.key, "SIGCONT");
    const completed = await owner.finish(closing);
    await actualDisposed(campaign, a); await actualDisposed(campaign, b);
    assert.deepEqual(await originalIntent(campaign.connection, setup.domain, "publish/B"), publication);
    await installed.userBytes(setup);
    return { originalA: a.key, originalB: b.key, bDisposedBeforeOriginalAResumed: reply.outcome.disposition,
      sameServingPid: owner.native.pid, completed, publication };
  } finally { armed = false; native(campaign).signal(a.key, "SIGCONT"); }
}

async function lateReplyWitness(campaign: Campaign, input: InstalledCaseInputs, domain: string) {
  const { setup } = await installed.seed(campaign, input, domain);
  let captured: CohortResult | undefined; let armed = false; let injected = false;
  const probe: CohortBridgeProbe = { replies: (request, response) => {
    if (request.operation.action === "next" && request.operation.key.generation === "A" && response.outcome.status === "chunk" && !response.outcome.done) {
      captured ??= structuredClone(response);
    }
    if (armed && !injected && request.operation.action === "next" && request.operation.key.generation === "B"
      && response.outcome.status === "chunk" && !response.outcome.done) {
      assert.ok(captured); injected = true;
      return [{ ...captured, id: response.id }, response];
    }
    return [response];
  } };
  const { owner } = await boot(campaign, setup, probe); await installed.signed(owner, "A", input, "plain");
  const held = await heldA(owner); await publishB(campaign, owner, setup.domain, input);
  const a = liveEntry(campaign, setup.domain, "A"); const b = liveEntry(campaign, setup.domain, "B");
  await actualLive(a); await actualLive(b); armed = true;
  const observation = record(await owner.call("invoke", { text: "independent B identity witness" }));
  assert.equal(injected, true); assert.equal(observation["status"], "returned"); assert.equal(observation["generationId"], "B");
  const expected = installed.formatted(input, "marked"); const wrongGenerationOutput = observation["value"] !== expected;
  await releaseA(owner, held.original, input); await finishPublication(owner); await actualDisposed(campaign, a);
  await installed.signed(owner, "B", input, "marked"); await owner.finish(); await actualDisposed(campaign, b); await installed.userBytes(setup);
  return { wrongGenerationOutput, observation, expected, injected, originalA: a.key, originalB: b.key, restoredUsefulB: true };
}

async function bindingControl(campaign: Campaign, input: InstalledCaseInputs, rows: EvidenceRow[], report: (rows: readonly EvidenceRow[]) => Promise<void>): Promise<void> {
  const baseline = await lateReplyWitness(campaign, input, "cohort-binding-baseline");
  assert.equal(baseline.wrongGenerationOutput, false, "cohort.original-generation-output");
  rows.push({ name: "cohort-late-A-reply-cannot-settle-B", outcome: "passed", evidence: baseline }); await report(rows);
  const path = join(input.consumer, "out/cohort-proxy.js"); const original = await readFile(path); const source = original.toString("utf8");
  const site = "if (!matches(flight.operation, reply.outcome)) {";
  assert.equal(source.split(site).length, 2, "one actual emitted full-binding check");
  const changed = source.replace(site, "if (false) {"); let mutant: Awaited<ReturnType<typeof lateReplyWitness>> | undefined;
  const failures: unknown[] = [];
  try { await writeFile(path, changed); mutant = await lateReplyWitness(campaign, input, "cohort-binding-defect"); }
  catch (cause) { failures.push(cause); }
  try { await writeFile(path, original); assert.deepEqual(await readFile(path), original); }
  catch (cause) { failures.push(cause); }
  if (failures.length > 0) { throw new AggregateError(failures, "cohort binding defect or exact source restoration failed"); }
  assert.ok(mutant); assert.equal(mutant.wrongGenerationOutput, true, "binding defect never reached wrong-generation native output");
  rows.push({ name: "cohort-request-id-only-reply-defect-rejected", outcome: "rejected", evidence: {
    oracle: "cohort.original-generation-output", originalSha256: hash(original), mutatedSha256: hash(changed),
    usefulSameByteBaseline: baseline, forbiddenNativeResult: mutant.observation, restored: true } }); await report(rows);
}

export const cohortNames = ["cohort-overlap-capacity-and-explicit-host-renewal", "cohort-host-crash-recovers-original-native-custody",
  "cohort-lost-stop-reply-joins-original-disposition", "cohort-failed-preparation-releases-original-child",
  "cohort-independent-stop-reserve-through-serving-host",
  "cohort-late-A-reply-cannot-settle-B"] as const;
export const cohortControls = ["cohort-request-id-only-reply-defect-rejected"] as const;
export async function runCohortCases(campaign: Campaign, input: InstalledCaseInputs,
  report: (rows: readonly EvidenceRow[]) => Promise<void>): Promise<readonly EvidenceRow[]> {
  const rows: EvidenceRow[] = [];
  const cases: readonly [string, () => Promise<unknown>][] = [
    [cohortNames[0], () => overlapCapacityAndRenewal(campaign, input)],
    [cohortNames[1], () => hostCrashRecovery(campaign, input)],
    [cohortNames[2], () => lostStopReply(campaign, input)],
    [cohortNames[3], () => failedPreparation(campaign, input)],
    [cohortNames[4], () => independentServingHostStops(campaign, input)],
  ];
  for (const [name, run] of cases) { rows.push({ name, outcome: "passed", evidence: await run() }); await report(rows); }
  await bindingControl(campaign, input, rows, report); return rows;
}
