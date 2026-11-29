import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { lstat, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { ManagementClient } from "../qualification/desktop-document/management-client.ts";
import { parseInstalledState, parseManagementReceipt, type AcquisitionRecord, type InstallationSelection, type ManagementRequest } from "../qualification/postgres-authority/installed-contract.ts";
import type { InstalledCaseInputs } from "../qualification/postgres-authority/installed-lifecycle-cases.ts";
import { sql } from "../qualification/postgres-authority/infrastructure.ts";
import { parseUpdatePreview, type UpdatePreview } from "../qualification/postgres-authority/management.ts";
import { nativeDescriptors } from "../qualification/postgres-authority/process-fixture.ts";
import { record, type InstalledHostConfig } from "../qualification/postgres-authority/protocol.ts";
import { launch, originalIntent, state, useful, type Campaign, type HostClient } from "../qualification/postgres-authority/scenario-support.ts";
import type { EvidenceRow } from "../qualification/postgres-authority/scenarios.ts";

interface Setup { readonly domain: string; readonly directory: string; readonly installed: InstalledHostConfig; readonly bytes: Buffer }
type Action = { readonly action: "install"; readonly installation: InstallationSelection }
  | { readonly action: "enable"; readonly sourceId: string } | { readonly action: "disable" }
  | { readonly action: "remove"; readonly sourceIds: readonly string[] };
const document = { revision: 11, text: "  durable user bytes — 二 🌿  \nkept after finite history" };
function records(value: unknown): readonly Record<string, unknown>[] { assert.ok(Array.isArray(value)); return value.map(record); }
async function inventory(owner: HostClient) {
  const view = record(await owner.call("installed"));
  return { state: parseInstalledState(view["state"]), evaluations: view["evaluations"], loader: view["loader"] };
}
async function installed(campaign: Campaign, domain: string) {
  return parseInstalledState(JSON.parse(await sql(campaign.connection, "SELECT test_lmu_authority.installed_state(:'domain');", { domain })));
}
async function journal(campaign: Campaign, domain: string) {
  return records(JSON.parse(await sql(campaign.connection,
    "SELECT coalesce(jsonb_agg(to_jsonb(i) ORDER BY attempt_id COLLATE \"C\"),'[]'::jsonb) FROM test_lmu_authority.intents i WHERE domain_id=:'domain';", { domain })));
}
function preserved(before: readonly Record<string, unknown>[], after: readonly Record<string, unknown>[]): void {
  for (const row of before) { assert.deepEqual(after.find(item => item["attempt_id"] === row["attempt_id"]), row, "original durable intent/receipt changed"); }
}
async function request(campaign: Campaign, setup: Setup, attemptId: string, action: Action): Promise<ManagementRequest> {
  const current = await state(campaign.connection, setup.domain);
  return { domainId: setup.domain, attemptId, expectedHead: current.head, basis: current.basis, ...action };
}
async function manage(owner: HostClient, original: ManagementRequest, status: "applied" | "rejected" = "applied") {
  const receipt = parseManagementReceipt(await owner.call("manage", { request: original }));
  assert.equal(receipt.status, status); assert.deepEqual(receipt.request, original); return receipt;
}
function selection(input: InstalledCaseInputs, generation: string, variant: "plain" | "marked") {
  return { artifactId: "artifact/" + generation, sourceId: "source/" + generation, generation, reference: input.artifacts[variant] };
}
async function seed(campaign: Campaign, input: InstalledCaseInputs, domain: string) {
  const directory = join(campaign.directory, domain); const stagingRoot = join(directory, "verification");
  await mkdir(stagingRoot, { recursive: true, mode: 0o700 });
  const path = join(directory, "user-document.json"); const bytes = Buffer.from(JSON.stringify(document) + "\n");
  await writeFile(path, bytes, { mode: 0o600, flag: "wx" });
  const setup: Setup = { domain, directory, bytes, installed: { ...input.config, document: path, stagingRoot } };
  const owner = await launch(campaign, domain, { installed: setup.installed }); assert.equal((await owner.ready()).enabled, false);
  for (const [generation, variant] of [["A", "plain"], ["B", "marked"]] as const) {
    await manage(owner, await request(campaign, setup, "install/" + generation, { action: "install", installation: selection(input, generation, variant) }));
  }
  const enabled = await request(campaign, setup, "enable/A", { action: "enable", sourceId: "source/A" });
  const receipt = await manage(owner, enabled); assert.equal((await inventory(owner)).evaluations, 0);
  await owner.finish(); return { setup, enabled, receipt };
}
async function signed(owner: HostClient, input: InstalledCaseInputs, generation: "A" | "B"): Promise<void> {
  const value = generation === "A" ? input.notes.plain + "\nDocument r" + document.revision + "\n" + document.text
    : input.notes.marked + "\n[Document r" + document.revision + "]\n> " + document.text;
  assert.deepEqual(await owner.call("invoke", { text: "real finite-history document" }), { status: "returned", generationId: generation, value });
}
async function publishB(owner: HostClient, input: InstalledCaseInputs) {
  const reviewed = record(await owner.call("preview-update", { attempt: "approved/B", generation: "B" })); assert.equal(reviewed["status"], "ready");
  const preview = parseUpdatePreview(reviewed["preview"]);
  assert.equal(record(await owner.call("apply-preview", { preview }))["status"], "started");
  const completion = record(await owner.call("completion", { attempt: preview.request.attemptId }));
  const publication = record(completion["publication"]); assert.equal(publication["status"], "committed"); await signed(owner, input, "B");
  return { preview, receipt: publication["receipt"] };
}
async function replay(owner: HostClient, original: { readonly preview: UpdatePreview; readonly receipt: unknown }): Promise<void> {
  const repeated = record(await owner.call("apply-preview", { preview: original.preview }));
  assert.equal(repeated["status"], "replayed"); assert.deepEqual(repeated["receipt"], original.receipt);
  const changed = { ...original.preview, request: { ...original.preview.request, basis: "basis/9999" } };
  assert.deepEqual(await owner.call("apply-preview", { preview: changed }), { status: "refused", reason: "attempt-payload-mismatch" });
  assert.deepEqual(await owner.call("lookup", { request: original.preview.request }), { status: "known", receipt: original.receipt });
}
async function absent(path: string): Promise<void> {
  await assert.rejects(lstat(path), cause => cause instanceof Error && "code" in cause && cause.code === "ENOENT");
}
function disposed(acquisition: AcquisitionRecord): void {
  assert.equal(acquisition.disposition, "disposed");
  assert.deepEqual(acquisition.currentCleanup, { complete: true, settled: true, assetReleased: true, stagingCleared: true });
  assert.deepEqual(acquisition.originalCleanup, acquisition.currentCleanup);
}

async function ordinaryCapacity(campaign: Campaign, input: InstalledCaseInputs): Promise<unknown> {
  const seeded = await seed(campaign, input, "capacity-intents"); const { setup } = seeded;
  const owner = await launch(campaign, setup.domain, { installed: setup.installed }); await owner.ready(); await signed(owner, input, "A");
  const sibling = await launch(campaign, "capacity-intents-sibling"); await sibling.ready();
  const publication = await publishB(owner, input);
  await manage(owner, await request(campaign, setup, "install/C", { action: "install", installation: selection(input, "C", "plain") }));
  // Real requests receive original quiescence refusals; no seeded SQL or lowered limit.
  for (let index = 5; index < 24; index++) {
    const receipt = await manage(owner, await request(campaign, setup, "enable-live/" + index, { action: "enable", sourceId: "source/B" }), "rejected");
    assert.ok(receipt.status === "rejected"); assert.equal(receipt.reason, "enable-requires-quiescence");
  }
  const full = await journal(campaign, setup.domain); assert.equal(full.length, 24);
  const effects = await inventory(owner); assert.equal(effects.evaluations, 2);
  for (const action of [{ action: "install", installation: selection(input, "D", "plain") }, { action: "enable", sourceId: "source/B" }] as const) {
    const original = await request(campaign, setup, "full/" + action.action, action);
    assert.deepEqual(await owner.call("manage", { request: original }), { status: "refused", reason: "intent-capacity" });
    assert.equal(await originalIntent(campaign.connection, setup.domain, original.attemptId), null);
  }
  assert.deepEqual(await owner.call("start", { attempt: "full/publication", generation: "C" }), { status: "refused", reason: "intent-capacity" });
  assert.equal(await originalIntent(campaign.connection, setup.domain, "full/publication"), null);
  await replay(owner, publication); assert.deepEqual(await manage(owner, seeded.enabled), seeded.receipt);
  assert.deepEqual(await inventory(owner), effects); assert.deepEqual(await journal(campaign, setup.domain), full);
  const disable = await request(campaign, setup, "reserved/disable", { action: "disable" }); const disabled = await manage(owner, disable);
  assert.equal(record(await owner.call("invoke", { text: "disabled" }))["status"], "refused"); await useful(sibling, "A"); await owner.finish();
  const cold = await launch(campaign, setup.domain, { installed: setup.installed }); assert.equal((await cold.ready()).enabled, false);
  assert.equal((await inventory(cold)).evaluations, 0);
  const remove = await request(campaign, setup, "reserved/remove", { action: "remove", sourceIds: ["source/A", "source/B", "source/C"] });
  const removed = await manage(cold, remove);
  for (let index = 26; index < 32; index++) { await manage(cold, await request(campaign, setup, "reserved/disable/" + index, { action: "disable" })); }
  const complete = await journal(campaign, setup.domain); assert.equal(complete.length, 32); preserved(full, complete);
  const rejected = await request(campaign, setup, "full/control", { action: "disable" });
  assert.deepEqual(await cold.call("manage", { request: rejected }), { status: "refused", reason: "intent-capacity" });
  assert.equal(await originalIntent(campaign.connection, setup.domain, rejected.attemptId), null);
  assert.deepEqual(await manage(cold, disable), disabled); assert.deepEqual(await manage(cold, remove), removed); await replay(cold, publication);
  assert.deepEqual(await cold.call("manage", { request: { ...disable, basis: "basis/9999" } }), { status: "refused", reason: "attempt-payload-mismatch" });
  const final = await inventory(cold); assert.ok(final.state.installations.every(item => item.removed)); final.state.acquisitions.forEach(disposed);
  assert.deepEqual(await journal(campaign, setup.domain), complete); assert.deepEqual(await readFile(setup.installed.document), setup.bytes);
  await cold.finish(); await useful(sibling, "A"); await sibling.finish();
  return { ordinaryIntents: full.length, totalIntents: complete.length, publication: publication.receipt, disabled, removed,
    effectsAtOrdinaryRefusal: effects, originalHistoryPreserved: true, userBytesPreserved: true, siblingUseful: true };
}

async function renew(campaign: Campaign, input: InstalledCaseInputs, setup: Setup) {
  const previous = await installed(campaign, setup.domain); const owner = await launch(campaign, setup.domain, { installed: setup.installed });
  const booted = await owner.ready(); await signed(owner, input, "B"); const current = await inventory(owner);
  assert.equal(current.evaluations, 1); assert.equal(current.state.acquisitions.length, previous.acquisitions.length + 1);
  const live = current.state.acquisitions.filter(item => item.disposition === "active"); assert.equal(live.length, 1);
  const acquisition = live[0]; assert.ok(acquisition); assert.equal(acquisition.purpose, "bootstrap"); assert.equal(acquisition.ownerEpoch, booted.ownerEpoch);
  const file = await lstat(acquisition.path, { bigint: true }); assert.ok(file.isFile() && !file.isSymbolicLink());
  const descriptors = await nativeDescriptors(owner.native.pid, acquisition.path); assert.ok(descriptors.length > 0);
  await owner.finish(); await absent(acquisition.path);
  const after = await installed(campaign, setup.domain); after.acquisitions.forEach(disposed);
  for (const original of previous.acquisitions) { assert.deepEqual(after.acquisitions.find(item => item.acquisitionId === original.acquisitionId), original); }
  return { pid: owner.native.pid, epoch: booted.ownerEpoch, acquisitionId: acquisition.acquisitionId,
    path: acquisition.path, device: String(file.dev), inode: String(file.ino), descriptors, originalExitJoined: true };
}

async function controlAtAcquisitionCapacity(campaign: Campaign, setup: Setup, owner: HostClient,
  client: ManagementClient, publication: Awaited<ReturnType<typeof publishB>>) {
  const before = await installed(campaign, setup.domain); const originalRows = await journal(campaign, setup.domain);
  const view = record(await client.request({ action: "view" })); const visibility = record(view["visibility"]);
  assert.equal(record(view["canonical"])["enabled"], true); assert.equal(visibility["current"], true);
  assert.equal(visibility["runtimeConstructed"], false); assert.equal(visibility["servingRefusal"], "acquisition-capacity");
  assert.deepEqual(await client.request({ action: "invoke" }), { status: "refused", reason: "acquisition-capacity" });
  assert.deepEqual(await owner.call("start", { attempt: "full/start", generation: "C" }), { status: "refused", reason: "acquisition-capacity" });
  const reviewed = record(await client.request({ action: "preview", attempt: "full/preview", generation: "C" })); assert.equal(reviewed["status"], "ready");
  const preview = parseUpdatePreview(reviewed["preview"]);
  assert.deepEqual(await client.request({ action: "apply", preview }), { status: "refused", reason: "acquisition-capacity" });
  assert.equal(await originalIntent(campaign.connection, setup.domain, preview.request.attemptId), null);
  const repeated = record(await client.request({ action: "apply", preview: publication.preview }));
  assert.equal(repeated["status"], "replayed"); assert.deepEqual(repeated["receipt"], publication.receipt); await replay(owner, publication);
  const observed = record(await client.request({ action: "receipt", attempt: publication.preview.request.attemptId }));
  assert.equal(observed["status"], "known"); assert.equal(record(observed["receipt"])["status"], "committed");
  assert.deepEqual(await installed(campaign, setup.domain), before); assert.deepEqual(await journal(campaign, setup.domain), originalRows);
  const disable = await request(campaign, setup, "capacity/disable", { action: "disable" });
  const disabled = parseManagementReceipt(await client.request({ action: "manage", request: disable })); assert.equal(disabled.status, "applied");
  const remove = await request(campaign, setup, "capacity/remove", { action: "remove", sourceIds: ["source/A", "source/B", "source/C"] });
  const removed = parseManagementReceipt(await client.request({ action: "manage", request: remove })); assert.equal(removed.status, "applied");
  assert.deepEqual(await client.request({ action: "manage", request: disable }), disabled);
  assert.deepEqual(await client.request({ action: "manage", request: remove }), removed);
  preserved(originalRows, await journal(campaign, setup.domain));
  const final = await installed(campaign, setup.domain); assert.deepEqual(final.acquisitions, before.acquisitions);
  assert.ok(final.installations.every(item => item.removed)); assert.deepEqual(await readFile(setup.installed.document), setup.bytes);
  return { view, originalPublication: publication.receipt, disabled, removed, originalHistoryPreserved: true };
}

async function acquisitionCapacity(campaign: Campaign, input: InstalledCaseInputs): Promise<unknown> {
  const seeded = await seed(campaign, input, "capacity-acquisitions"); const { setup } = seeded;
  const first = await launch(campaign, setup.domain, { installed: setup.installed }); await first.ready(); await signed(first, input, "A");
  const publication = await publishB(first, input);
  await manage(first, await request(campaign, setup, "install/C", { action: "install", installation: selection(input, "C", "plain") }));
  await first.finish(); assert.equal((await installed(campaign, setup.domain)).acquisitions.length, 5);
  const sibling = await launch(campaign, "capacity-acquisitions-sibling"); await sibling.ready();
  const renewals = [];
  for (let index = 0; index < 59; index++) { renewals.push(await renew(campaign, input, setup)); }
  const full = await installed(campaign, setup.domain); assert.equal(full.acquisitions.length, 64); full.acquisitions.forEach(disposed);
  assert.equal(new Set(full.acquisitions.map(item => item.acquisitionId)).size, 64); await useful(sibling, "A");
  const current = await state(campaign.connection, setup.domain);
  const endpoint = { path: join(setup.directory, "management.sock"), credential: randomBytes(32).toString("hex") };
  const ingress = { path: join(setup.directory, "document.sock"), document: setup.installed.document };
  const owner = await launch(campaign, setup.domain, { installed: setup.installed, management: endpoint, ingress });
  const ready = await owner.ready(); assert.deepEqual(ready.head, current.head); assert.equal(ready.basis, current.basis); assert.equal(ready.enabled, true);
  const inspected = record(await owner.call("inspect")); assert.equal(inspected["runtime"], null); assert.equal(inspected["ingress"], null);
  assert.equal(inspected["servingRefusal"], "acquisition-capacity"); await absent(ingress.path);
  assert.ok((await lstat(endpoint.path)).isSocket()); assert.ok((await nativeDescriptors(owner.native.pid, owner.lockFile)).length > 0);
  const untouched = await inventory(owner); assert.deepEqual(untouched.state, full); assert.equal(untouched.evaluations, 0);
  assert.ok(Object.values(record(record(untouched.loader)["used"])).every(value => value === 0));
  assert.deepEqual(await readdir(setup.installed.stagingRoot), []);
  assert.deepEqual((await readdir(setup.directory)).filter(name => name.startsWith("acq-")), []);
  const client = new ManagementClient(endpoint, setup.domain); const failures: unknown[] = []; let controlled: unknown;
  try { controlled = await controlAtAcquisitionCapacity(campaign, setup, owner, client, publication); }
  catch (cause) { failures.push(cause); }
  try { await client.close(); } catch (cause) { failures.push(cause); }
  if (failures.length === 1) { throw failures[0]; }
  if (failures.length > 1) { throw new AggregateError(failures, "finite acquisition history and management observation cleanup failed"); }
  assert.deepEqual(client.inspect(), { closed: true, connections: 0 }); await owner.finish(); await absent(endpoint.path);
  await useful(sibling, "A"); await sibling.finish();
  return { coldAcquisitions: 3, initialBootstrapAndUpdate: 2, normalSameHeadRenewals: renewals,
    totalAcquisitions: full.acquisitions.length, noSixtyFifthAcquisition: true, refusedHostPid: owner.native.pid, controlled };
}

export const capacityNames = ["installed-finite-intent-history-reserves-control-and-preserves-replay",
  "installed-finite-acquisition-history-retains-real-management-owner"] as const;
export async function runCapacityCases(campaign: Campaign, input: InstalledCaseInputs,
  report: (rows: readonly EvidenceRow[]) => Promise<void>): Promise<readonly EvidenceRow[]> {
  const rows: EvidenceRow[] = [];
  for (const [name, run] of [[capacityNames[0], ordinaryCapacity], [capacityNames[1], acquisitionCapacity]] as const) {
    rows.push({ name, outcome: "passed", evidence: await run(campaign, input) }); await report(rows);
  }
  return rows;
}
