import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { lstat, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import type { ArtifactReference } from "./artifact-generation.ts";
import type { InstallationSelection, ManagementRequest } from "./installed-contract.ts";
import { assertInvalidPluginOutput, assertPluginDisabled, assertPluginPublished, assertPluginReboot, assertPluginRoots,
  assertUsefulPlugin, heldPluginObserver, hooks, inventory, liveAsset, plans, pluginBootstrap, queuedPluginObservers,
  releasedAsset, settlePluginObservers, type InstalledCaseInputs, type Inventory } from "./installed-plugin-assertions.ts";
import { sql } from "./infrastructure.ts";
import { parseState, record, string, type HostConfig, type InstalledHostConfig } from "./protocol.ts";
import { eventually, launch, number, originalIntent, processState, state, useful, type Campaign, type HostClient } from "./scenario-support.ts";
import type { EvidenceRow } from "./scenarios.ts";

export { liveAsset, releasedAsset, type InstalledCaseInputs, type Inventory } from "./installed-plugin-assertions.ts";
interface Document { readonly revision: number; readonly text: string }
interface Setup { readonly domain: string; readonly installed: InstalledHostConfig; readonly bytes: Buffer }
type Action = { readonly action: "install"; readonly installation: InstallationSelection }
  | { readonly action: "enable"; readonly sourceId: string } | { readonly action: "disable" }
  | { readonly action: "remove"; readonly sourceIds: readonly string[] };

const runNative = promisify(execFile);
const document: Document = { revision: 7, text: "  user-owned document stays independent  \n第二行" };
const hash = (bytes: string | Buffer): string => createHash("sha256").update(bytes).digest("hex");
function records(value: unknown): readonly Record<string, unknown>[] { assert.ok(Array.isArray(value)); return value.map(record); }
function only(values: readonly Record<string, unknown>[], description: string): Record<string, unknown> {
  assert.equal(values.length, 1, description); const selected = values[0]; assert.ok(selected); return selected;
}
function acquisition(view: Inventory, purpose: string, generation: string): Record<string, unknown> {
  return only(view.acquisitions.filter(item => item["purpose"] === purpose && item["generation"] === generation), "one exact physical acquisition");
}
function active(view: Inventory): Record<string, unknown> {
  return only(view.acquisitions.filter(item => item["disposition"] === "active"), "one active installed acquisition");
}
function disposed(item: Record<string, unknown>): void {
  assert.equal(item["disposition"], "disposed");
  assert.deepEqual(item["currentCleanup"], { complete: true, settled: true, assetReleased: true, stagingCleared: true });
}
async function request(owner: HostClient, attemptId: string, action: Action): Promise<ManagementRequest> {
  const current = parseState(record(await owner.call("inspect"))["state"]);
  return { domainId: current.domainId, attemptId, expectedHead: current.head, basis: current.basis, ...action };
}
async function management(owner: HostClient, original: ManagementRequest, status: "applied" | "rejected" = "applied") {
  const result = record(await owner.call("manage", { request: original }));
  assert.equal(result["kind"], "management"); assert.equal(result["status"], status, JSON.stringify(result)); assert.deepEqual(result["request"], original);
  return result;
}
async function lookupManagement(owner: HostClient, original: ManagementRequest) {
  const result = record(await owner.call("management-lookup", { request: original })); assert.equal(result["status"], "known");
  const receipt = record(result["receipt"]); assert.equal(receipt["kind"], "management"); assert.deepEqual(receipt["request"], original); return receipt;
}
function selection(reference: ArtifactReference, generation: string): InstallationSelection {
  return { artifactId: "artifact/" + generation, sourceId: "source/" + generation, generation, reference };
}
async function install(owner: HostClient, reference: ArtifactReference, generation: string) {
  const original = await request(owner, "install/" + generation, { action: "install", installation: selection(reference, generation) });
  return { request: original, receipt: await management(owner, original) };
}
async function paths(campaign: Campaign, input: InstalledCaseInputs, domain: string): Promise<Setup> {
  const directory = join(campaign.directory, domain); await mkdir(directory, { recursive: true, mode: 0o700 });
  const stagingRoot = join(directory, "verification"); await mkdir(stagingRoot, { mode: 0o700 });
  const path = join(directory, "user-document.json"); const bytes = Buffer.from(JSON.stringify(document) + "\n");
  await writeFile(path, bytes, { flag: "wx", mode: 0o600 });
  return { domain, installed: { ...input.config, stagingRoot, document: path }, bytes };
}
async function boot(campaign: Campaign, setup: Setup, options: Partial<Pick<HostConfig, "incompleteInitialRelease" | "failInstalledPreparation" | "processCohort" | "maxAttempts" | "history" | "management">> = {}) {
  const owner = await launch(campaign, setup.domain, { installed: setup.installed, ...options });
  const initial = await owner.ready(); assert.equal(initial.profile, "signed-document"); return { owner, initial };
}
function formatted(input: InstalledCaseInputs, variant: "plain" | "marked", current: Document = document): string {
  return variant === "plain" ? input.notes.plain + "\nDocument r" + current.revision + "\n" + current.text
    : input.notes.marked + "\n[Document r" + current.revision + "]\n> " + current.text;
}
async function signed(owner: HostClient, generation: string, input: InstalledCaseInputs, variant: "plain" | "marked", current: Document = document) {
  const result = await owner.call("invoke", { text: "read canonical user document" });
  assert.deepEqual(result, { status: "returned", generationId: generation, value: formatted(input, variant, current) }); return result;
}
async function ordinary(input: InstalledCaseInputs, setup: Setup, current: Document = document): Promise<unknown> {
  const implementation = await readFile(join(input.consumer, "node_modules/@fixture/author-document/dist/index.js"));
  assert.equal(hash(implementation), hash(input.authorSource), "ordinary and signed author implementation bytes differ");
  const result = await runNative(process.execPath, [join(input.consumer, "out/ordinary-author-probe.js"),
    JSON.stringify({ documentPath: setup.installed.document, plainNote: input.notes.plain, markedNote: input.notes.marked })],
  { cwd: input.consumer, timeout: 15_000, maxBuffer: 64 * 1024 });
  const value: unknown = JSON.parse(result.stdout);
  assert.deepEqual(value, { plain: formatted(input, "plain", current), marked: formatted(input, "marked", current) });
  return { publicSpecifier: "@fixture/author-document", implementationSha256: hash(implementation), outputs: value };
}
async function seed(campaign: Campaign, input: InstalledCaseInputs, domain: string, both = true) {
  const setup = await paths(campaign, input, domain); const { owner, initial } = await boot(campaign, setup);
  assert.equal(initial.enabled, false); assert.equal((await inventory(owner)).evaluations, 0);
  const installed = [await install(owner, input.artifacts.plain, "A")];
  if (both) { installed.push(await install(owner, input.artifacts.marked, "B")); }
  const cold = await inventory(owner); assert.equal(cold.evaluations, 0);
  for (const item of cold.acquisitions) { disposed(item); }
  const enabled = await request(owner, "enable/A", { action: "enable", sourceId: "source/A" });
  const receipt = await management(owner, enabled);
  assert.equal(record(await owner.call("invoke", { text: "enable is not bootstrap" }))["status"], "refused");
  await owner.finish(); return { setup, installed, enabled, enableReceipt: receipt, cold };
}
async function userBytes(setup: Setup, expected = setup.bytes): Promise<void> { assert.deepEqual(await readFile(setup.installed.document), expected); }
async function startB(owner: HostClient, attempt = "publish/B") {
  const started = record(await owner.call("start", { attempt, generation: "B" })); assert.equal(started["status"], "started"); return started;
}
async function committed(owner: HostClient, attempt = "publish/B") {
  const result = record(await owner.call("completion", { attempt })); const publication = record(result["publication"]);
  assert.equal(publication["status"], "committed"); return record(publication["receipt"]);
}

async function fullJourney(campaign: Campaign, input: InstalledCaseInputs, domain = "installed-journey", siblingDomain = "installed-sibling"): Promise<unknown> {
  const pluginProfile = input.config.pluginCatalog !== undefined;
  const prepared = await seed(campaign, input, domain, false); const { setup } = prepared;
  const { owner } = await boot(campaign, setup); const sibling = await launch(campaign, siblingDomain); await sibling.ready();
  const booted = await pluginBootstrap(pluginProfile, owner, prepared.cold);
  const parity = await ordinary(input, setup); await signed(owner, "A", input, "plain");
  await assertUsefulPlugin(owner, booted);
  const first = active(await inventory(owner)); const asset = await liveAsset(owner, first);
  const observerA = await heldPluginObserver(pluginProfile, owner, "A");
  const held = owner.call("invoke", { text: "retained original document", hold: "held-A" });
  const heldEvent = await owner.event("invoke-held", { name: "held-A" });
  await assertPluginRoots(pluginProfile, owner, 2);
  const composedA = record(heldEvent["composition"]);
  assert.equal(composedA["artifactDigest"], input.artifacts.plain.digest); assert.ok(string(composedA["planDigest"]));
  // Exercise the refused signed successor while A actually owns admitted work.
  const beforeRefusal = await inventory(owner); const beforeHead = await state(campaign.connection, setup.domain);
  const denied = await request(owner, "install/rejected-B", { action: "install", installation: selection(input.artifacts.revisionMismatch, "X") });
  const rejected = await management(owner, denied, "rejected");
  assert.equal(rejected["reason"], pluginProfile ? "c6a.metadata:unsupported-required-revision" : "installed.cold.unsupported-required-revision");
  assert.deepEqual(await lookupManagement(owner, denied), rejected);
  const afterRefusal = await inventory(owner);
  assert.deepEqual(afterRefusal.installations, beforeRefusal.installations);
  assert.equal(afterRefusal.evaluations, beforeRefusal.evaluations);
  if (pluginProfile) { assert.deepEqual(hooks(afterRefusal), hooks(beforeRefusal), "rejected whole metadata batch must neither solve nor execute authored hooks"); }
  const refusedAsset = acquisition(afterRefusal, "install", "X"); disposed(refusedAsset);
  await assert.rejects(lstat(string(refusedAsset["path"])), cause => cause instanceof Error && "code" in cause && cause.code === "ENOENT");
  const afterHead = await state(campaign.connection, setup.domain);
  assert.deepEqual(afterHead.head, beforeHead.head); assert.equal(afterHead.currentSource, "source/A"); assert.equal(afterHead.enabled, true);
  await liveAsset(owner, first); await signed(owner, "A", input, "plain");
  const acceptedB = await install(owner, input.artifacts.marked, "B");
  const ready = await inventory(owner); assert.equal(ready.evaluations, beforeRefusal.evaluations);
  if (pluginProfile) { assert.equal(hooks(ready).calls, hooks(beforeRefusal).calls + 1, "only cold B planning starts another solver call"); }
  disposed(acquisition(ready, "install", "B")); await liveAsset(owner, first);
  const started = await startB(owner);
  await eventually("signed B is canonical while original A is held", () => state(campaign.connection, setup.domain), value => value.head.generationId === "B");
  await eventually("signed B is actually admitted after original publication readback", () => owner.call("invoke", { text: "B readback witness" }),
    value => record(value)["status"] === "returned" && record(value)["generationId"] === "B");
  await signed(owner, "B", input, "marked"); await liveAsset(owner, first); await useful(sibling, "A");
  const composedB = record((await owner.event("installed-asset", { generation: "B" }))["composition"]);
  assert.equal(composedB["artifactDigest"], input.artifacts.marked.digest);
  assert.ok(string(composedB["planDigest"])); assert.notEqual(composedA["planDigest"], composedB["planDigest"]);
  const beforeDisable = await inventory(owner); assert.equal(active(beforeDisable)["sourceId"], "source/B");
  await assertPluginPublished(pluginProfile, owner, ready, beforeDisable);
  const observerB = await heldPluginObserver(pluginProfile, owner, "B");
  assert.equal(beforeDisable.acquisitions.find(item => item["acquisitionId"] === first["acquisitionId"])?.["disposition"], "retained");
  const edited: Document = { revision: 8, text: "  user edit while A is retained  \nтретья строка" };
  const editedBytes = Buffer.from(JSON.stringify(edited) + "\n"); await writeFile(setup.installed.document, editedBytes);
  const editedParity = await ordinary(input, setup, edited);
  await signed(owner, "B", input, "marked", edited);
  const queued = await queuedPluginObservers(pluginProfile, owner);
  const disable = await request(owner, "disable", { action: "disable" }); const disabled = await management(owner, disable);
  assert.equal(record(await owner.call("invoke", { text: "fresh work after disable" }))["status"], "refused");
  const sealed = await assertPluginDisabled(owner, queued);
  const remove = await request(owner, "remove-held", { action: "remove", sourceIds: ["source/A", "source/B"] });
  const refusal = await management(owner, remove, "rejected");
  await owner.call("release", { name: "held-A" });
  assert.deepEqual(await held, { status: "returned", generationId: "A", value: formatted(input, "plain", edited) });
  if (observerA !== undefined) {
    await assertPluginRoots(pluginProfile, owner, 1);
    await liveAsset(owner, first); assert.equal(hooks(await inventory(owner)).observerCompleted.length, 0);
    await owner.call("release", { name: observerA.name });
  }
  const completion = await committed(owner); await releasedAsset(owner, asset);
  await settlePluginObservers(owner, observerB);
  const afterDrain = await inventory(owner); disposed(only(afterDrain.acquisitions.filter(item => item["acquisitionId"] === first["acquisitionId"]), "original A disposition"));
  await useful(sibling, "A"); await owner.finish();
  const disabledBoot = await boot(campaign, setup); assert.equal(disabledBoot.initial.enabled, false);
  const disabledInventory = await inventory(disabledBoot.owner); assert.equal(disabledInventory.evaluations, 0);
  await assertPluginReboot(pluginProfile, disabledBoot.owner, disabledInventory, ready);
  assert.deepEqual(await management(disabledBoot.owner, remove, "rejected"), refusal, "refused removal was rewritten after drain");
  const removal = await request(disabledBoot.owner, "remove-after-drain", { action: "remove", sourceIds: ["source/A", "source/B"] });
  const removed = await management(disabledBoot.owner, removal);
  const tombstones = await inventory(disabledBoot.owner); assert.equal(tombstones.installations.length, 2);
  assert.ok(tombstones.installations.every(item => item["removed"] === true));
  assert.deepEqual(await lookupManagement(disabledBoot.owner, disable), disabled);
  assert.deepEqual(await lookupManagement(disabledBoot.owner, denied), rejected, "original signed refusal must survive restart");
  assert.deepEqual(await lookupManagement(disabledBoot.owner, acceptedB.request), acceptedB.receipt);
  const publication = record(await disabledBoot.owner.call("lookup", { request: started["request"] }));
  assert.equal(publication["status"], "known"); assert.deepEqual(publication["receipt"], completion);
  await disabledBoot.owner.finish();
  const removedBoot = await boot(campaign, setup); assert.equal(removedBoot.initial.enabled, false);
  const removedInventory = await inventory(removedBoot.owner); assert.equal(removedInventory.evaluations, 0);
  await assertPluginReboot(pluginProfile, removedBoot.owner, removedInventory, ready);
  assert.deepEqual(await lookupManagement(removedBoot.owner, removal), removed);
  assert.equal(record(await removedBoot.owner.call("invoke", { text: "removed source" }))["status"], "refused");
  await removedBoot.owner.finish(); await useful(sibling, "A"); await sibling.finish(); await userBytes(setup, editedBytes);
  return { parity: [parity, editedParity], composition: { A: composedA, B: composedB },
    ...(pluginProfile ? { plugins: { originalA: plans(prepared.cold), admitted: plans(ready), restored: plans(removedInventory),
      observerA, observerB, beforeDisable: queued, afterDisable: sealed, settled: hooks(afterDrain) } } : {}),
    heldAcquisition: first, nativeAsset: asset, rejectedSuccessor: rejected,
    rejectedAcquisition: refusedAsset, acceptedSuccessor: acceptedB.receipt, publication: completion, refusedRemoval: refusal,
    removal: removed, sourceTombstones: tombstones.installations, userBytesPreserved: true };
}

async function invalidPluginOutput(campaign: Campaign, input: InstalledCaseInputs): Promise<unknown> {
  assert.ok(input.config.pluginCatalog !== undefined && input.artifacts.invalidOutput !== undefined);
  const { setup } = await seed(campaign, input, "installed-plugin-output", false);
  const { owner } = await boot(campaign, setup); const sibling = await launch(campaign, "installed-plugin-output-sibling"); await sibling.ready();
  await signed(owner, "A", input, "plain"); const before = await inventory(owner);
  const installed = await install(owner, input.artifacts.invalidOutput, "B");
  const cold = await inventory(owner); assert.equal(cold.evaluations, before.evaluations);
  assert.equal(hooks(cold).calls, hooks(before).calls + 1);
  await startB(owner); await committed(owner);
  const current = await state(campaign.connection, setup.domain); assert.equal(current.head.generationId, "B");
  const outcome = await assertInvalidPluginOutput(owner, cold, await inventory(owner));
  assert.deepEqual((await state(campaign.connection, setup.domain)).head, current.head, "failed invocation must not choose an implicit A fallback");
  await useful(sibling, "A"); await owner.finish(); await useful(sibling, "A"); await sibling.finish(); await userBytes(setup);
  return { installed: installed.receipt, ...outcome, selectedHead: current.head, implicitFallback: false, userBytesPreserved: true };
}

/** The four-mode candidate traverses the existing direct PG owner and lifecycle, with its exact saved lock. */
export async function runPluginCases(campaign: Campaign, input: InstalledCaseInputs,
  report: (rows: readonly EvidenceRow[]) => Promise<void>): Promise<readonly EvidenceRow[]> {
  const rows: EvidenceRow[] = [];
  rows.push({ name: "installed-four-mode-exact-lock-whole-journey", outcome: "passed",
    evidence: await fullJourney(campaign, input, "installed-plugin-journey", "installed-plugin-sibling") }); await report(rows);
  rows.push({ name: "installed-four-mode-output-validator-no-fallback", outcome: "passed",
    evidence: await invalidPluginOutput(campaign, input) }); await report(rows);
  return rows;
}

async function coldBoundaries(campaign: Campaign, input: InstalledCaseInputs, domain = "installed-cold"): Promise<unknown> {
  const setup = await paths(campaign, input, domain); const { owner } = await boot(campaign, setup);
  await install(owner, input.artifacts.plain, "A");
  const baseline = await inventory(owner); assert.equal(baseline.evaluations, 0);
  const accepted = only(baseline.installations, "cold optional baseline");
  assert.deepEqual(records(record(accepted["description"])["omitted"]).map(item => item["id"]), ["document.optional-theme"]);
  const outcomes: unknown[] = [];
  const cases = [["X", input.artifacts.requiredUnknown, "unknown-required-contract"],
    ["Y", input.artifacts.revisionMismatch, "unsupported-required-revision"],
    ["Z", input.artifacts.grantExpansion, "invalid-contribution-payload"]] as const;
  for (const [generation, reference, reason] of cases) {
    const original = await request(owner, "install/" + generation, { action: "install", installation: selection(reference, generation) });
    const result = record(await owner.call("manage", { request: original }));
    assert.equal(result["kind"], "management"); assert.deepEqual(result["request"], original);
    assert.ok(result["status"] === "applied" || result["status"] === "rejected");
    if (result["status"] !== "rejected") { assert.fail("installed.cold-rejection"); }
    assert.equal(result["reason"], "installed.cold." + reason);
    assert.deepEqual(await lookupManagement(owner, original), result); outcomes.push(result);
  }
  const after = await inventory(owner); assert.equal(after.evaluations, 0);
  const reparent = await request(owner, "reparent-source", { action: "install", installation: {
    artifactId: "artifact/reparented", sourceId: "source/A", generation: "R", reference: input.artifacts.plain,
  } });
  const immutableParent = await management(owner, reparent, "rejected");
  assert.deepEqual(await inventory(owner), after, "an admitted source changed its immutable artifact parent or acquired again");
  for (const item of after.acquisitions) { disposed(item); await assert.rejects(lstat(string(item["path"])), cause => cause instanceof Error && "code" in cause && cause.code === "ENOENT"); }
  const enable = await request(owner, "enable-before-close", { action: "enable", sourceId: "source/A" });
  await owner.call("pause", { kind: "control", phase: "after-commit", name: "original-cold-control" });
  const pending = owner.call("manage", { request: enable }); await owner.event("barrier", { name: "control/after-commit" });
  const closing = owner.call("close"); let closed = false;
  void closing.then(() => { closed = true; return null; }, () => { closed = true; return null; });
  await owner.event("close-finalizing"); assert.equal(record(await owner.call("inspect"))["phase"], "finalizing");
  assert.equal(closed, false, "final close must join the original management acknowledgement");
  await assert.rejects(owner.call("manage", { request: enable }), /host-finalizing/u);
  await assert.rejects(owner.call("management-lookup", { request: enable }), /host-finalizing/u);
  await owner.call("release", { name: "original-cold-control" });
  const enabled = record(await pending); assert.equal(enabled["status"], "applied"); assert.deepEqual(enabled["request"], enable);
  await owner.finish(closing); await userBytes(setup);
  return { optional: accepted["description"], outcomes, immutableParent, evaluations: 0, applicationAssets: 0, originalControlJoinedAfterAdmissionSealed: true };
}

async function lostManagementAcknowledgement(campaign: Campaign, input: InstalledCaseInputs): Promise<unknown> {
  const setup = await paths(campaign, input, "installed-lost-ack"); const { owner } = await boot(campaign, setup);
  await install(owner, input.artifacts.plain, "A");
  const original = await request(owner, "enable-lost-ack", { action: "enable", sourceId: "source/A" });
  await owner.call("pause", { kind: "control", phase: "after-commit", name: "lost-enable" });
  const pending = owner.call("manage", { request: original }); await owner.event("barrier", { name: "control/after-commit" });
  const durable = await originalIntent(campaign.connection, setup.domain, original.attemptId); assert.ok(durable);
  const receipt = record(durable["receipt"]); assert.equal(receipt["kind"], "management"); assert.equal(receipt["status"], "applied");
  assert.deepEqual(receipt["request"], original); assert.equal((await state(campaign.connection, setup.domain)).enabled, true);
  assert.equal((await inventory(owner)).evaluations, 0, "desired permission must not start a runtime before bootstrap");
  await owner.kill(); await assert.rejects(pending);
  const successor = await boot(campaign, setup); await signed(successor.owner, "A", input, "plain");
  const before = await inventory(successor.owner); const canonical = await state(campaign.connection, setup.domain);
  assert.deepEqual(await lookupManagement(successor.owner, original), receipt);
  assert.deepEqual(await management(successor.owner, original), receipt);
  assert.deepEqual(await inventory(successor.owner), before, "exact management replay acquired or evaluated again");
  assert.deepEqual(await state(campaign.connection, setup.domain), canonical, "exact replay changed current canonical permission or revision");
  await successor.owner.finish(); await userBytes(setup);
  return { oldPid: owner.native.pid, newPid: successor.owner.native.pid, committedWithoutAcknowledgement: receipt,
    originalRequestReplay: true, repeatedEffects: 0 };
}

async function failedPreparation(campaign: Campaign, input: InstalledCaseInputs): Promise<unknown> {
  const { setup } = await seed(campaign, input, "installed-failed-prepare");
  const { owner } = await boot(campaign, setup, { failInstalledPreparation: true }); await signed(owner, "A", input, "plain");
  const original = await startB(owner, "failed/B"); const acquired = await owner.event("installed-asset", { generation: "B" });
  assert.equal(acquired["acquired"], true); assert.equal(acquired["released"], false); assert.ok(number(acquired["descriptor"]) >= 0);
  const completion = record(await owner.call("completion", { attempt: "failed/B" }));
  assert.equal(record(completion["preparation"])["status"], "failed"); assert.equal(record(completion["publication"])["status"], "not-requested");
  const after = await inventory(owner); const candidate = acquisition(after, "prepare", "B"); disposed(candidate);
  assert.equal(candidate["acquisitionId"], acquired["acquisitionId"]); assert.equal(candidate["path"], acquired["assetPath"]);
  assert.equal(after.evaluations, 2, "failed candidate must have reached the actual evaluator");
  await assert.rejects(lstat(string(candidate["path"])), cause => cause instanceof Error && "code" in cause && cause.code === "ENOENT");
  assert.equal((await state(campaign.connection, setup.domain)).head.generationId, "A"); await signed(owner, "A", input, "plain");
  const intent = await originalIntent(campaign.connection, setup.domain, "failed/B"); assert.equal(intent?.["phase"], "interrupted"); assert.equal(intent["receipt"], null);
  assert.deepEqual(await owner.call("lookup", { request: original["request"] }), { status: "unknown" });
  await owner.finish(); await userBytes(setup); return { acquired, candidate, completion, evaluations: after.evaluations, unchangedHead: "A", publicationReceipt: null };
}

async function sameHeadRenewal(campaign: Campaign, input: InstalledCaseInputs): Promise<unknown> {
  const { setup, enabled, enableReceipt } = await seed(campaign, input, "installed-same-head", false);
  const first = await boot(campaign, setup); await signed(first.owner, "A", input, "plain");
  const original = active(await inventory(first.owner)); const originalAsset = await liveAsset(first.owner, original);
  await first.owner.call("fail-readback", { kind: "control" });
  await assert.rejects(first.owner.call("reconcile"), /division by zero/u);
  assert.equal(record(await first.owner.call("invoke", { text: "failed recovery keeps admission closed" }))["status"], "refused");
  await first.owner.call("reconcile"); await signed(first.owner, "A", input, "plain");
  assert.deepEqual(active(await inventory(first.owner)), original, "read-only reconciliation replaced physical ownership");
  await first.owner.finish();
  const second = await boot(campaign, setup); await signed(second.owner, "A", input, "plain");
  assert.deepEqual(second.initial.head, first.initial.head); assert.equal(BigInt(second.initial.ownerEpoch), BigInt(first.initial.ownerEpoch) + 1n);
  const current = await inventory(second.owner); const successor = active(current); const successorAsset = await liveAsset(second.owner, successor);
  assert.notEqual(successor["acquisitionId"], original["acquisitionId"]); assert.notEqual(successor["path"], original["path"]);
  assert.equal(successor["artifactId"], original["artifactId"]); assert.equal(successor["sourceId"], original["sourceId"]);
  const old = only(current.acquisitions.filter(item => item["acquisitionId"] === original["acquisitionId"]), "retained original physical history"); disposed(old);
  await assert.rejects(lstat(originalAsset.path), cause => cause instanceof Error && "code" in cause && cause.code === "ENOENT");
  assert.deepEqual(await lookupManagement(second.owner, enabled), enableReceipt); await second.owner.finish(); await userBytes(setup);
  return { canonicalHead: second.initial.head, original: old, successor, nativeAssets: [originalAsset, successorAsset],
    failedReconciliationKeptAdmissionClosed: true, currentReconciliationRecoveredOriginalOwner: true, originalManagementReceipt: enableReceipt };
}

async function pendingAcquisitionClose(campaign: Campaign, input: InstalledCaseInputs): Promise<unknown> {
  const { setup } = await seed(campaign, input, "installed-pending-acquisition");
  const { owner } = await boot(campaign, setup); await signed(owner, "A", input, "plain");
  await owner.call("pause", { kind: "control", phase: "after-commit", name: "original-acquisition" });
  const started = await startB(owner, "pending/B"); await owner.event("barrier", { name: "control/after-commit" });
  const readInventory = async () => record(JSON.parse(await sql(campaign.connection,
    "SELECT test_lmu_authority.installed_state(:'domain');", { domain: setup.domain })));
  const reserved = only(records((await readInventory())["acquisitions"]).filter(item => item["purpose"] === "prepare"), "original pending acquisition");
  assert.equal(reserved["generation"], "B"); assert.equal(reserved["disposition"], "held"); assert.equal(reserved["originalCleanup"], null);
  await assert.rejects(lstat(string(reserved["path"])), cause => cause instanceof Error && "code" in cause && cause.code === "ENOENT");
  const completion = owner.call("completion", { attempt: "pending/B" });
  const closing = owner.call("close"); let closed = false;
  void closing.then(() => { closed = true; return null; }, () => { closed = true; return null; });
  await owner.event("close-draining");
  assert.equal(record(await owner.call("inspect"))["phase"], "draining");
  assert.equal(closed, false, "close must join the original reservation acknowledgement");
  const stillHeld = only(records((await readInventory())["acquisitions"]).filter(item => item["acquisitionId"] === reserved["acquisitionId"]), "same pending acquisition during close");
  assert.deepEqual(stillHeld, reserved, "pending reservation was disposed before its original operation settled");
  await owner.call("release", { name: "original-acquisition" });
  const completed = record(await completion); assert.equal(record(completed["publication"])["status"], "not-requested");
  const close = await owner.finish(closing);
  const released = only(records((await readInventory())["acquisitions"]).filter(item => item["acquisitionId"] === reserved["acquisitionId"]), "same joined acquisition after close"); disposed(released);
  assert.equal(released["description"], null, "closed pending candidate performed cold/native preparation");
  await assert.rejects(lstat(string(reserved["path"])), cause => cause instanceof Error && "code" in cause && cause.code === "ENOENT");
  const current = await state(campaign.connection, setup.domain); assert.equal(current.head.generationId, "A");
  assert.equal((await originalIntent(campaign.connection, setup.domain, "pending/B"))?.["receipt"], null);
  const successor = await boot(campaign, setup); await signed(successor.owner, "A", input, "plain");
  assert.equal((await inventory(successor.owner)).evaluations, 1); await successor.owner.finish(); await userBytes(setup);
  return { originalRequest: started["request"], reserved, duringClose: stillHeld, released, close, completion: completed,
    successorPid: successor.owner.native.pid, candidateEvaluated: false, canonicalHead: current.head };
}

async function incompleteCleanup(campaign: Campaign, input: InstalledCaseInputs): Promise<unknown> {
  const { setup } = await seed(campaign, input, "installed-cleanup-debt", false);
  const { owner } = await boot(campaign, setup, { incompleteInitialRelease: true }); await signed(owner, "A", input, "plain");
  const originalAcquisition = active(await inventory(owner)); const asset = await liveAsset(owner, originalAcquisition);
  const originalClose = record(await owner.call("close")); assert.equal(originalClose["complete"], false); assert.equal(record(originalClose["runtime"])["complete"], false);
  const retained = acquisition(await inventory(owner), "bootstrap", "A");
  assert.equal(record(retained["originalCleanup"])["complete"], false); assert.notEqual(retained["disposition"], "disposed"); await liveAsset(owner, retained);
  assert.deepEqual(await owner.call("close"), originalClose); await owner.call("retry-cleanup");
  const recovered = acquisition(await inventory(owner), "bootstrap", "A"); disposed(recovered);
  assert.deepEqual(recovered["originalCleanup"], retained["originalCleanup"], "cleanup recovery rewrote original incomplete result");
  await releasedAsset(owner, asset); assert.deepEqual(await owner.call("close"), originalClose);
  const final = record(await owner.call("finalize-close")); assert.equal(final["complete"], true); assert.equal(record(final["runtime"])["complete"], false);
  assert.equal(record(final["currentRuntime"])["ownershipReleased"], true); assert.equal(record(final["native"])["complete"], true); assert.deepEqual(final["issues"], []);
  assert.deepEqual(await owner.native.exited, { code: 0, signal: null }, owner.native.stderr());
  const successor = await boot(campaign, setup); await signed(successor.owner, "A", input, "plain");
  const history = only((await inventory(successor.owner)).acquisitions.filter(item => item["acquisitionId"] === originalAcquisition["acquisitionId"]), "original incomplete acquisition remains identifiable");
  assert.deepEqual(history, recovered); await successor.owner.finish(); await userBytes(setup);
  return { originalClose, originalAcquisition: retained, recovered, currentOwnershipReleased: true };
}

async function processLoss(campaign: Campaign, input: InstalledCaseInputs): Promise<unknown> {
  const { setup } = await seed(campaign, input, "installed-process-loss"); const { owner } = await boot(campaign, setup);
  await signed(owner, "A", input, "plain");
  await owner.call("pause", { kind: "publication", phase: "after-commit", name: "committed-before-visibility" });
  const started = await startB(owner); await owner.event("barrier", { name: "publication/after-commit" });
  const durable = await originalIntent(campaign.connection, setup.domain, "publish/B"); assert.ok(durable);
  const receipt = record(durable["receipt"]); assert.equal(receipt["status"], "committed"); assert.deepEqual(receipt["request"], started["request"]);
  assert.equal(record(receipt["head"])["generationId"], "B");
  const committedState = await state(campaign.connection, setup.domain); assert.equal(committedState.head.generationId, "B"); assert.equal(committedState.currentSource, "source/B");
  assert.equal(record(await owner.call("invoke", { text: "must refuse before local publication visibility" }))["status"], "refused");
  const before = await inventory(owner); const original = active(before); const asset = await liveAsset(owner, original); const bytes = await readFile(asset.path);
  assert.equal(original["generation"], "B");
  const pending = owner.call("completion", { attempt: "publish/B" }); await owner.kill(); await assert.rejects(pending);
  const successor = await launch(campaign, setup.domain, { installed: setup.installed });
  await eventually("signed successor refuses unresolved predecessor acquisition", () => processState(successor.native.pid), value => ["gone", "Z", "X"].includes(value));
  assert.deepEqual(await successor.native.exited, { code: 1, signal: null });
  assert.match(successor.native.stderr(), /installed\.bootstrap-retained-acquisition/u);
  const canonical = await state(campaign.connection, setup.domain); assert.equal(canonical.head.generationId, "B"); assert.equal(canonical.currentSource, "source/B");
  assert.deepEqual(canonical.head, committedState.head);
  const installed = record(JSON.parse(await sql(campaign.connection, "SELECT test_lmu_authority.installed_state(:'domain');", { domain: setup.domain })));
  const acquisitions = records(installed["acquisitions"]);
  assert.deepEqual(acquisitions.map(item => string(item["acquisitionId"])).toSorted(), before.acquisitions.map(item => string(item["acquisitionId"])).toSorted(),
    "failed successor created another physical acquisition before recovery");
  const unresolved = only(acquisitions.filter(item => item["acquisitionId"] === original["acquisitionId"]), "lost acquisition is still canonical");
  assert.notEqual(unresolved["disposition"], "disposed"); assert.equal(unresolved["originalCleanup"], null); assert.equal(unresolved["currentCleanup"], null);
  assert.deepEqual(await readFile(asset.path), bytes); assert.deepEqual((await originalIntent(campaign.connection, setup.domain, "publish/B"))?.["receipt"], receipt);
  await userBytes(setup); return { killedPid: owner.native.pid, refusedSuccessorPid: successor.native.pid, canonicalHead: canonical.head,
    originalRequest: started["request"], originalPublication: receipt, localVisibilityBeforeCrash: "refused", originalObserverRejected: true,
    unresolvedAcquisition: unresolved, fallbackEvaluated: false };
}

interface NativeOracle { readonly primary: unknown; readonly evidence: unknown }
async function joinOracle<T>(primary: unknown, cleanup: () => Promise<T>): Promise<T> {
  try { return await cleanup(); }
  catch (cause) {
    if (primary === undefined) { throw cause; }
    throw new AggregateError([primary, cause], "native oracle and original owner settlement failed", { cause });
  }
}
function rejectedAt(primary: unknown, oracle: string): { readonly name: string; readonly code: string; readonly message: string } {
  assert.ok(primary instanceof Error, "mutated native behavior did not reach its required first oracle");
  assert.equal(primary.name, "AssertionError"); assert.ok("code" in primary); assert.equal(primary.code, "ERR_ASSERTION");
  assert.equal(primary.message, oracle);
  return { name: primary.name, code: "ERR_ASSERTION", message: primary.message };
}
async function coldOracle(campaign: Campaign, input: InstalledCaseInputs): Promise<NativeOracle> {
  const baselineSetup = await seed(campaign, input, "installed-cold-mutant-baseline", false);
  const usefulBaseline = await boot(campaign, baselineSetup.setup); await signed(usefulBaseline.owner, "A", input, "plain");
  const baselineInventory = await inventory(usefulBaseline.owner);
  const baseline = only(baselineInventory.installations, "mutated cold owner retains useful compatible install");
  assert.deepEqual(records(record(baseline["description"])["omitted"]).map(item => item["id"]), ["document.optional-theme"]);
  const baselineAsset = await liveAsset(usefulBaseline.owner, active(baselineInventory)); await usefulBaseline.owner.finish();
  const setup = await paths(campaign, input, "installed-cold-mutant"); const managementOwner = await boot(campaign, setup);
  const original = await request(managementOwner.owner, "install/invalid-A", { action: "install", installation: selection(input.artifacts.requiredUnknown, "A") });
  const receipt = await management(managementOwner.owner, original);
  const enabled = await request(managementOwner.owner, "enable/invalid-A", { action: "enable", sourceId: "source/A" });
  await management(managementOwner.owner, enabled); await managementOwner.owner.finish();
  const { owner } = await boot(campaign, setup); await signed(owner, "A", input, "plain");
  const after = await inventory(owner); assert.ok(after.evaluations > 0, "mutated cold path never executed the signed author module");
  const forbiddenAsset = await liveAsset(owner, active(after), "mutated cold path never acquired its actual application asset");
  let primary: unknown;
  try { if (after.evaluations !== 0 || forbiddenAsset.descriptors.length !== 0) { assert.fail("installed.cold-rejection"); } }
  catch (cause) { primary = cause; }
  await joinOracle(primary, async () => { await owner.finish(); await userBytes(setup); await userBytes(baselineSetup.setup); });
  return { primary, evidence: { usefulOptionalBaseline: baseline["description"], usefulBaselineAsset: baselineAsset,
    originalReceipt: receipt, forbiddenEvaluations: after.evaluations, forbiddenAsset, nativeOwnersExited: true } };
}
async function heldOracle(campaign: Campaign, input: InstalledCaseInputs): Promise<NativeOracle> {
  const { setup } = await seed(campaign, input, "installed-held-mutant", false);
  const { owner } = await boot(campaign, setup); await signed(owner, "A", input, "plain");
  const original = active(await inventory(owner)); const before = await liveAsset(owner, original);
  const held = owner.call("invoke", { text: "retained native asset", hold: "held-original" });
  await owner.event("invoke-held", { name: "held-original" });
  let primary: unknown;
  try { await liveAsset(owner, original); } catch (cause) { primary = cause; }
  // The original invocation is observed even when the deliberately closed
  // native asset makes that invocation fail. It is not fabricated cleanup.
  const settlement = await joinOracle(primary, async () => {
    await owner.call("release", { name: "held-original" });
    const outcomes = await Promise.allSettled([held]); await owner.finish(); await userBytes(setup); return outcomes;
  });
  return { primary, evidence: { acquisition: original, originalNativeAsset: before,
    originalWork: settlement.map(outcome => outcome.status === "fulfilled" ? { status: outcome.status, value: outcome.value }
      : { status: outcome.status, error: outcome.reason instanceof Error ? outcome.reason.message : String(outcome.reason) }), nativeOwnerExited: true } };
}

async function mutated(input: InstalledCaseInputs, filename: string, before: string, after: string,
  run: () => Promise<NativeOracle>): Promise<{ readonly result: NativeOracle; readonly originalSha256: string; readonly mutatedSha256: string }> {
  const path = join(input.consumer, "out", filename); const original = await readFile(path);
  const source = original.toString("utf8"); assert.equal(source.split(before).length, 2, "one actual emitted mutation site: " + filename);
  const changed = source.replace(before, after); assert.notEqual(changed, source);
  const failures: unknown[] = []; let result: NativeOracle | undefined;
  try { await writeFile(path, changed); result = await run(); } catch (cause) { failures.push(cause); }
  try { await writeFile(path, original); assert.deepEqual(await readFile(path), original, "original emitted bytes were not restored"); }
  catch (cause) { failures.push(cause); }
  if (failures.length === 1) { throw failures[0]; }
  if (failures.length > 1) { throw new AggregateError(failures, "installed native control and/or emitted-byte restoration failed", { cause: failures[0] }); }
  assert.ok(result); return { result, originalSha256: hash(original), mutatedSha256: hash(changed) };
}

async function controls(campaign: Campaign, input: InstalledCaseInputs, rows: EvidenceRow[],
  report: (rows: readonly EvidenceRow[]) => Promise<void>): Promise<void> {
  const coldSite = "matchPointContributions(metadata, [";
  const cold = await mutated(input, "artifact-generation.js", coldSite,
    "matchPointContributions(Array.isArray(metadata) ? metadata.filter(row => !(row.required === true && row.contract.id !== installedDocumentContract.contract)) : metadata, [",
    () => coldOracle(campaign, input));
  rows.push({ name: "installed-drop-required-cold-contribution-rejected", outcome: "rejected", evidence: {
    primary: rejectedAt(cold.result.primary, "installed.cold-rejection"), native: cold.result.evidence,
    originalSha256: cold.originalSha256, mutatedSha256: cold.mutatedSha256, restored: true } }); await report(rows);
  const heldSite = 'this.#owners.emit({ type: "invoke-held",';
  const held = await mutated(input, "installed-owner.js", heldSite, "await native.close(); " + heldSite, () => heldOracle(campaign, input));
  rows.push({ name: "installed-premature-held-native-asset-release-rejected", outcome: "rejected", evidence: {
    primary: rejectedAt(held.result.primary, "installed.held-asset-retained"), native: held.result.evidence,
    originalSha256: held.originalSha256, mutatedSha256: held.mutatedSha256, restored: true } }); await report(rows);
}

export async function runInstalledCases(campaign: Campaign, input: InstalledCaseInputs,
  report: (rows: readonly EvidenceRow[]) => Promise<void>): Promise<readonly EvidenceRow[]> {
  const rows: EvidenceRow[] = [];
  const cases: readonly [string, () => Promise<unknown>][] = [
    ["installed-document-whole-journey-and-independent-domain", () => fullJourney(campaign, input)],
    ["installed-cold-required-revision-grant-and-optional-boundaries", () => coldBoundaries(campaign, input)],
    ["installed-management-original-receipt-after-lost-ack", () => lostManagementAcknowledgement(campaign, input)],
    ["installed-failed-candidate-releases-real-asset", () => failedPreparation(campaign, input)],
    ["installed-same-head-reconstruction-has-new-physical-owner", () => sameHeadRenewal(campaign, input)],
    ["installed-close-joins-pending-physical-acquisition", () => pendingAcquisitionClose(campaign, input)],
    ["installed-original-incomplete-cleanup-and-current-recovery", () => incompleteCleanup(campaign, input)],
    ["installed-process-loss-refuses-fabricated-cleanup-and-fallback", () => processLoss(campaign, input)],
  ];
  for (const [name, run] of cases) { rows.push({ name, outcome: "passed", evidence: await run() }); await report(rows); }
  await controls(campaign, input, rows, report);
  return rows;
}

/** Shared installed TEST setup; each native profile keeps its own physical oracles. */
export const installedCaseSupport = { paths, seed, boot, inventory, request, management, formatted, signed, userBytes, selection, fullJourney, coldBoundaries };
