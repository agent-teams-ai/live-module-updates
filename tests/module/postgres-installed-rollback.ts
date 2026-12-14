import assert from "node:assert/strict";
import { lstat, writeFile } from "node:fs/promises";
import { installedCaseSupport, type InstalledCaseInputs } from "../qualification/postgres-authority/installed-lifecycle-cases.ts";
import { liveAsset, releasedAsset, type Inventory } from "../qualification/postgres-authority/installed-plugin-assertions.ts";
import { parseUpdatePreview, type UpdatePreview } from "../qualification/postgres-authority/management.ts";
import { record, string } from "../qualification/postgres-authority/protocol.ts";
import { eventually, originalIntent, processState, state, type Campaign, type HostClient } from "../qualification/postgres-authority/scenario-support.ts";
import type { EvidenceRow } from "../qualification/postgres-authority/scenarios.ts";

const { seed, boot, request, management, inventory, selection, signed, userBytes, formatted } = installedCaseSupport;
type Setup = Awaited<ReturnType<typeof seed>>["setup"];

async function review(owner: HostClient, attempt: string, generation: string): Promise<UpdatePreview> {
  const result = record(await owner.call("preview-update", { attempt, generation }));
  assert.equal(result["status"], "ready");
  return parseUpdatePreview(result["preview"]);
}
async function apply(owner: HostClient, preview: UpdatePreview): Promise<void> {
  const started = record(await owner.call("apply-preview", { preview }));
  assert.equal(started["status"], "started"); assert.deepEqual(started["request"], preview.request);
}
async function receipt(owner: HostClient, preview: UpdatePreview) {
  const result = record(await owner.call("lookup", { request: preview.request }));
  assert.equal(result["status"], "known"); return record(result["receipt"]);
}
async function committed(owner: HostClient, preview: UpdatePreview) {
  const completion = record(await owner.call("completion", { attempt: preview.request.attemptId }));
  const publication = record(completion["publication"]);
  assert.equal(publication["status"], "committed");
  const observed = await receipt(owner, preview);
  assert.deepEqual(observed, publication["receipt"]); return observed;
}
function installed(view: Inventory, generation: string): Record<string, unknown> {
  const row = view.installations.find(value => value["generation"] === generation);
  assert.ok(row); assert.equal(row["removed"], false); return row;
}

/** Local installation keys are fresh; immutable artifact identity is the verified digest/reference. */
async function prepareRollback(owner: HostClient, input: InstalledCaseInputs) {
  const before = await inventory(owner);
  const oldEnable = await request(owner, "rollback/old-enable-A", { action: "enable", sourceId: "source/A" });
  const refusedEnable = await management(owner, oldEnable, "rejected");
  assert.equal(refusedEnable["reason"], "enable-cannot-change-generation");
  const oldGeneration = await review(owner, "rollback/reuse-A", "A");
  const refusedGeneration = await owner.call("apply-preview", { preview: oldGeneration });
  assert.deepEqual(refusedGeneration, { status: "refused", reason: "generation-reused" });
  assert.deepEqual(await inventory(owner), before, "refused old authority must not acquire or evaluate");

  const original = installed(before, "A");
  const selected = selection(input.artifacts.plain, "C");
  assert.deepEqual(original["reference"], selected.reference, "rollback selects the exact original immutable artifact");
  const install = await request(owner, "rollback/install-C", { action: "install", installation: selected });
  const installedReceipt = await management(owner, install);
  const cold = await inventory(owner); const fresh = installed(cold, "C");
  assert.deepEqual(fresh["reference"], original["reference"]);
  assert.deepEqual(record(fresh["description"])["facts"], record(original["description"])["facts"]);
  assert.notEqual(fresh["artifactId"], original["artifactId"]); assert.notEqual(fresh["sourceId"], original["sourceId"]);
  assert.equal(cold.evaluations, before.evaluations, "verification is inert, not activation");
  const verification = cold.acquisitions.find(value => value["purpose"] === "install" && value["generation"] === "C");
  assert.ok(verification); assert.equal(verification["disposition"], "disposed");
  assert.deepEqual(verification["currentCleanup"], { complete: true, settled: true, assetReleased: true, stagingCleared: true });
  await assert.rejects(lstat(string(verification["path"])), { code: "ENOENT" });
  return { oldEnable, refusedEnable, oldGeneration, refusedGeneration, install, installedReceipt, original, fresh, verification };
}

async function renewCurrentPermission(campaign: Campaign, setup: Setup, owner: HostClient) {
  const stale = await review(owner, "rollback/old-review-C", "C");
  const disable = await request(owner, "rollback/disable", { action: "disable" });
  const disabledReceipt = await management(owner, disable);
  const sealed = await inventory(owner);
  const refusedDisabled = await owner.call("apply-preview", { preview: stale });
  assert.deepEqual(refusedDisabled, { status: "refused", reason: "disabled" });
  assert.deepEqual(await inventory(owner), sealed);
  assert.equal(await originalIntent(campaign.connection, setup.domain, stale.request.attemptId), null);
  await owner.finish(); assert.equal(await processState(owner.native.pid), "gone");

  const disabled = await boot(campaign, setup);
  assert.equal(disabled.initial.enabled, false); assert.equal((await inventory(disabled.owner)).evaluations, 0);
  const enable = await request(disabled.owner, "rollback/enable-B", { action: "enable", sourceId: "source/B" });
  const enableReceipt = await management(disabled.owner, enable);
  assert.equal((await inventory(disabled.owner)).evaluations, 0, "permission alone must not construct a generation");
  await disabled.owner.finish(); assert.equal(await processState(disabled.owner.native.pid), "gone");
  const reopened = await boot(campaign, setup);
  assert.equal(reopened.initial.enabled, true);
  const before = await inventory(reopened.owner);
  const refusedStale = await reopened.owner.call("apply-preview", { preview: stale });
  assert.deepEqual(refusedStale, { status: "refused", reason: "stale-basis" });
  assert.deepEqual(await inventory(reopened.owner), before);
  assert.equal(await originalIntent(campaign.connection, setup.domain, stale.request.attemptId), null);
  return { owner: reopened.owner, evidence: { stale, refusedDisabled, refusedStale, disable, disabledReceipt, enable, enableReceipt, previousPid: owner.native.pid,
    disabledPid: disabled.owner.native.pid, enabledPid: reopened.owner.native.pid } };
}

async function activateRollback(campaign: Campaign, setup: Setup, owner: HostClient, input: InstalledCaseInputs) {
  const document = { revision: 8, text: "Current user-owned document survives rollback — β🌿" };
  const bytes = Buffer.from(JSON.stringify(document) + "\n"); await writeFile(setup.installed.document, bytes);
  await signed(owner, "B", input, "marked", document);
  const active = (await inventory(owner)).acquisitions.find(value => value["disposition"] === "active");
  assert.ok(active); assert.equal(active["generation"], "B");
  const asset = await liveAsset(owner, active);
  const held = owner.call("invoke", { text: "original B work", hold: "rollback-held-B" });
  await owner.event("invoke-held", { name: "rollback-held-B" });
  const preview = await review(owner, "rollback/fresh-C", "C");
  assert.deepEqual(preview.artifact, { artifactId: "artifact/C", digest: input.artifacts.plain.digest });
  assert.equal(preview.binding?.sourceId, "source/C");
  await apply(owner, preview);
  await eventually("fresh C is canonically selected", () => state(campaign.connection, setup.domain),
    value => value.head.generationId === "C");
  await eventually("fresh C actually serves", () => owner.call("invoke", { text: "rollback readback" }),
    value => record(value)["status"] === "returned" && record(value)["generationId"] === "C");
  await signed(owner, "C", input, "plain", document);
  await liveAsset(owner, active); await userBytes(setup, bytes);
  await owner.call("release", { name: "rollback-held-B" });
  const original = await held;
  assert.deepEqual(original, { status: "returned", generationId: "B", value: formatted(input, "marked", document) });
  const publication = await committed(owner, preview); await releasedAsset(owner, asset);
  const retired = (await inventory(owner)).acquisitions.find(value => value["acquisitionId"] === active["acquisitionId"]);
  assert.ok(retired); assert.equal(retired["disposition"], "disposed");
  await owner.finish(); assert.equal(await processState(owner.native.pid), "gone");
  return { document, bytes, preview, publication, original, retired, nativeAsset: asset, oldPid: owner.native.pid };
}

/** One actual signed Host lifecycle; do not introduce a rollback command or a second authority. */
export async function runInstalledRollback(campaign: Campaign, input: InstalledCaseInputs): Promise<EvidenceRow> {
  const prepared = await seed(campaign, input, "installed-fresh-rollback");
  const { setup } = prepared; const { owner } = await boot(campaign, setup);
  await signed(owner, "A", input, "plain");
  const update = await review(owner, "rollback/publish-B", "B"); await apply(owner, update);
  const bReceipt = await committed(owner, update); await signed(owner, "B", input, "marked");
  const cold = await prepareRollback(owner, input); await signed(owner, "B", input, "marked");
  const renewed = await renewCurrentPermission(campaign, setup, owner);
  const rollback = await activateRollback(campaign, setup, renewed.owner, input);

  const final = await boot(campaign, setup); assert.equal(final.initial.enabled, true);
  const current = await state(campaign.connection, setup.domain);
  assert.equal(current.head.generationId, "C"); assert.equal(current.currentSource, "source/C");
  await signed(final.owner, "C", input, "plain", rollback.document);
  assert.deepEqual(await receipt(final.owner, update), bReceipt);
  assert.deepEqual(await receipt(final.owner, rollback.preview), rollback.publication);
  for (const original of [...prepared.installed, { request: cold.install, receipt: cold.installedReceipt },
    { request: cold.oldEnable, receipt: cold.refusedEnable }]) {
    const known = record(await final.owner.call("management-lookup", { request: original.request }));
    assert.equal(known["status"], "known"); assert.deepEqual(known["receipt"], original.receipt);
  }
  const before = await inventory(final.owner);
  const beforeReplay = await state(campaign.connection, setup.domain);
  const replay = record(await final.owner.call("apply-preview", { preview: rollback.preview }));
  assert.equal(replay["status"], "replayed"); assert.deepEqual(replay["receipt"], rollback.publication);
  assert.deepEqual(await inventory(final.owner), before);
  assert.deepEqual(await state(campaign.connection, setup.domain), beforeReplay);
  await final.owner.finish(); assert.equal(await processState(final.owner.native.pid), "gone"); await userBytes(setup, rollback.bytes);
  return { name: "installed-rollback-reuses-verified-bytes-with-fresh-current-authority", outcome: "passed",
    evidence: { update, bReceipt, cold, renewed: renewed.evidence, rollback: {
      preview: rollback.preview, publication: rollback.publication, original: rollback.original, retired: rollback.retired,
      nativeAsset: rollback.nativeAsset, oldPid: rollback.oldPid,
    }, current, restartPid: final.owner.native.pid, replay, userBytesPreserved: true } };
}
