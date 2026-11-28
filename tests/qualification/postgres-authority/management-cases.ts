import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { parseUpdatePreview, type UpdatePreview } from "./management.ts";
import { record, type State } from "./protocol.ts";
import { eventually, launch, number, originalIntent, state, update, useful, type Campaign, type HostClient } from "./scenario-support.ts";
import type { EvidenceRow } from "./scenarios.ts";

const hash = (bytes: Buffer | string): string => createHash("sha256").update(bytes).digest("hex");
function records(value: unknown): readonly Record<string, unknown>[] { assert.ok(Array.isArray(value)); return value.map(record); }
async function preview(owner: HostClient, attempt: string, generation: string): Promise<UpdatePreview> {
  const result = record(await owner.call("preview-update", { attempt, generation })); assert.equal(result["status"], "ready");
  return parseUpdatePreview(result["preview"]);
}
async function complete(owner: HostClient, original: UpdatePreview) {
  const result = record(await owner.call("completion", { attempt: original.request.attemptId }));
  assert.equal(record(result["publication"])["status"], "committed");
  const lookup = record(await owner.call("lookup", { request: original.request })); assert.equal(lookup["status"], "known");
  return lookup["receipt"];
}
async function settle(owner: HostClient, primary: unknown): Promise<void> {
  try { await owner.finish(); }
  catch (cleanup) {
    if (primary === undefined) { throw cleanup; }
    throw new AggregateError([primary, cleanup], "management oracle and original owner cleanup failed", { cause: cleanup });
  }
}

async function staleOracle(campaign: Campaign, domain: string) {
  const owner = await launch(campaign, domain); await owner.ready(); await useful(owner, "A");
  let primary: unknown; let original: UpdatePreview | undefined; let current: State | undefined;
  let applied: Record<string, unknown> | undefined; let forbiddenUseful = false;
  try {
    original = await preview(owner, "reviewed-B", "B");
    await update(owner, "competing-C", "C"); current = await state(campaign.connection, domain);
    applied = record(await owner.call("apply-preview", { preview: original }));
    // A defect must reach actual useful successor work. A setup failure or a
    // rejected parser cannot stand in for the intended stale-preview oracle.
    if (applied["status"] === "started") {
      const result = record(await owner.call("completion", { attempt: original.request.attemptId }));
      assert.equal(record(result["publication"])["status"], "committed"); await useful(owner, "B"); forbiddenUseful = true;
    }
    assert.equal(applied["status"], "refused", "management.stale-preview-admitted");
    assert.equal(applied["reason"], "stale-basis");
    assert.equal(await originalIntent(campaign.connection, domain, original.request.attemptId), null);
    const view = record(await owner.call("inspect"));
    assert.equal(records(view["descriptors"]).some(row => row["generation"] === "B"), false, "refused preview acquired a candidate");
    await useful(owner, "C");
  } catch (cause) { primary = cause; }
  await settle(owner, primary);
  return { primary, evidence: { original, current, applied, forbiddenUseful, originalOwnerExited: true } };
}
export async function exactPreviewRefusal(campaign: Campaign): Promise<unknown> {
  const oracle = await staleOracle(campaign, "management-stale-preview");
  if (oracle.primary !== undefined) {
    if (oracle.primary instanceof Error) { throw oracle.primary; }
    throw new Error("management oracle threw a non-Error value", { cause: oracle.primary });
  }
  return oracle.evidence;
}

export async function previewReplay(campaign: Campaign): Promise<unknown> {
  const domain = "management-original-preview"; const owner = await launch(campaign, domain); await owner.ready();
  const original = await preview(owner, "approved-B", "B");
  assert.equal(record(await owner.call("apply-preview", { preview: original }))["status"], "started");
  const receipt = await complete(owner, original); await useful(owner, "B"); await owner.call("disable");
  const replay = record(await owner.call("apply-preview", { preview: original }));
  assert.equal(replay["status"], "replayed"); assert.deepEqual(replay["receipt"], receipt);
  const changed = { ...original, request: { ...original.request, basis: "basis/100" } };
  assert.deepEqual(await owner.call("apply-preview", { preview: changed }), { status: "refused", reason: "attempt-payload-mismatch" });
  const intent = await originalIntent(campaign.connection, domain, original.request.attemptId);
  assert.deepEqual(intent?.["request"], original.request); assert.deepEqual(intent["receipt"], receipt);
  await owner.finish();
  const successor = await launch(campaign, domain); assert.equal((await successor.ready()).enabled, false);
  const rebootReplay = record(await successor.call("apply-preview", { preview: original }));
  assert.equal(rebootReplay["status"], "replayed"); assert.deepEqual(rebootReplay["receipt"], receipt); await successor.finish();
  return { original, receipt, replayAfterDisableAndRestart: true, changedPayloadRefused: true };
}

export async function canonicalProjection(campaign: Campaign): Promise<unknown> {
  const domain = "management-canonical-projection"; const owner = await launch(campaign, domain); await owner.ready();
  const held = owner.call("invoke", { text: "held original", hold: "projection-A" }); await owner.event("invoke-held", { name: "projection-A" });
  const original = await preview(owner, "projection-B", "B");
  await owner.call("pause", { kind: "publication", phase: "after-commit", name: "projection-commit" });
  assert.equal(record(await owner.call("apply-preview", { preview: original }))["status"], "started");
  await owner.event("barrier", { name: "publication/after-commit" });
  const canonical = await state(campaign.connection, domain); const committed = await originalIntent(campaign.connection, domain, original.request.attemptId);
  const gap = record(await owner.call("management-view"));
  assert.deepEqual(record(gap["canonical"])["head"], canonical.head); assert.equal(canonical.head.generationId, "B");
  const operation = records(gap["operations"]).find(row => row["attemptId"] === original.request.attemptId); assert.ok(operation);
  assert.equal(operation["status"], record(committed?.["receipt"])["status"]); assert.equal(operation["status"], "committed");
  assert.equal(record(gap["visibility"])["current"], false); assert.ok(number(record(gap["visibility"])["pending"]) > 0);
  assert.equal(record(await owner.call("invoke", { text: "must remain closed" }))["status"], "refused");
  assert.doesNotMatch(JSON.stringify(gap), /"(?:path|repository|signatureBytes|publicKeyPem|connection|ownerEpoch)"\s*:/u);
  await owner.call("release", { name: "projection-commit" });
  const visible = await eventually("local visibility catches up to the canonical snapshot", async () => record(await owner.call("management-view")),
    view => record(view["visibility"])["current"] === true);
  await useful(owner, "B");
  const old = records(record(visible["runtime"])["generations"]).find(row => row["generationId"] === "A");
  assert.ok(old); assert.equal(old["pendingWork"], 1); assert.equal(old["retained"], true);
  await owner.call("release", { name: "projection-A" });
  assert.deepEqual(await held, { status: "returned", generationId: "A", value: "A:held original" });
  const receipt = await complete(owner, original); await owner.finish();
  return { gap, visible, receipt, oneStatementCanonicalProjection: true, nativeDetailsRedacted: true };
}

export async function refreshedPreviewControl(campaign: Campaign): Promise<unknown> {
  const original = await readFile(campaign.script); const source = original.toString("utf8");
  const before = "}, preview.request, preview.binding ?? undefined)";
  assert.equal(source.split(before).length, 2, "one actual emitted exact-preview application site");
  const changed = source.replace(before, "}, requestFor(authority.read(), preview.request.attemptId, preview.request.candidate.generationId), preview.binding ?? undefined)");
  const failures: unknown[] = []; let result: Awaited<ReturnType<typeof staleOracle>> | undefined;
  try { await writeFile(campaign.script, changed); result = await staleOracle(campaign, "management-refresh-mutant"); }
  catch (cause) { failures.push(cause); }
  try { await writeFile(campaign.script, original); assert.deepEqual(await readFile(campaign.script), original); }
  catch (cause) { failures.push(cause); }
  if (failures.length === 1) { throw failures[0]; }
  if (failures.length > 1) { throw new AggregateError(failures, "management control and emitted restoration failed", { cause: failures[0] }); }
  assert.ok(result?.primary instanceof assert.AssertionError); assert.match(result.primary.message, /management\.stale-preview-admitted/u);
  assert.equal(result.evidence.forbiddenUseful, true); assert.equal(result.primary.actual, "started"); assert.equal(result.primary.expected, "refused");
  return { ...result.evidence, firstError: result.primary.message, originalSha256: hash(original), mutatedSha256: hash(changed), restored: true };
}

export async function runManagementCases(campaign: Campaign, report: (rows: readonly EvidenceRow[]) => Promise<void>): Promise<readonly EvidenceRow[]> {
  const rows: EvidenceRow[] = [];
  for (const [name, run] of [
    ["management-exact-preview-refuses-stale-basis", exactPreviewRefusal],
    ["management-original-preview-replay-after-disable-and-restart", previewReplay],
    ["management-canonical-commit-and-local-visibility-are-distinct", canonicalProjection],
  ] as const) { rows.push({ name, outcome: "passed", evidence: await run(campaign) }); await report(rows); }
  rows.push({ name: "management-baseline-refresh-defect-rejected", outcome: "rejected", evidence: await refreshedPreviewControl(campaign) });
  await report(rows); return rows;
}
