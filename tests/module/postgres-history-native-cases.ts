import assert from "node:assert/strict";
import { readFile, rename, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import type { ArtifactReference } from "../qualification/postgres-authority/artifact-generation.ts";
import { PostgresAuthority } from "../qualification/postgres-authority/authority.ts";
import { historyGeneration, historyId, historyRequest, type HistoryPolicy, type HistoryRequest } from "../qualification/postgres-authority/history.ts";
import { openSqlSession, sql } from "../qualification/postgres-authority/infrastructure.ts";
import { installedCaseSupport as installedSupport, type InstalledCaseInputs } from "../qualification/postgres-authority/installed-lifecycle-cases.ts";
import { nativeDescriptors } from "../qualification/postgres-authority/process-fixture.ts";
import { parseState, record, string, type State } from "../qualification/postgres-authority/protocol.ts";
import { renewalCaseSupport as renewal } from "../qualification/postgres-authority/renewal-scenarios.ts";
import { backend, eventually, launch, number, processState, state, update, useful, type Campaign, type HostClient } from "../qualification/postgres-authority/scenario-support.ts";
import type { EvidenceRow } from "../qualification/postgres-authority/scenarios.ts";

const policy: HistoryPolicy = { incarnation: "HIST2", retentionMilliseconds: 1,
  maxClosedEras: 2, maxRecords: 128, maxBytes: 8_388_608 };
function discardEvent(): void { /* The case asserts canonical state directly. */ }
async function current(owner: HostClient): Promise<State> { return parseState(record(await owner.call("inspect"))["state"]); }
async function purge(owner: HostClient, original: HistoryRequest): Promise<void> {
  let cutoff = record(await owner.call("history-cutoff", { request: original }));
  if (cutoff["status"] === "pending" && cutoff["reason"] === "history-retention-window") {
    await delay(policy.retentionMilliseconds);
    cutoff = record(await owner.call("history-cutoff", { request: original }));
  }
  assert.equal(cutoff["status"], "cutoff", JSON.stringify(cutoff));
  assert.equal(record(await owner.call("history-delete", { request: original }))["status"], "purged");
}
async function purgeClosed(owner: HostClient): Promise<void> {
  const snapshot = await current(owner); const history = snapshot.history; assert.ok(history);
  for (let era = BigInt(history.purgedThrough) + 1n; era < BigInt(history.era); era++) {
    await purge(owner, { domainId: snapshot.domainId, incarnation: history.incarnation, era: era.toString() });
  }
}
async function beforeDurableSeal(owner: HostClient, generation: string) {
  const view = record(await owner.call("inspect")); assert.equal(view["phase"], "draining");
  assert.equal(record(view["runtime"])["closed"], false, "runtime close ran before durable seal was known");
  const descriptors = view["descriptors"]; assert.ok(Array.isArray(descriptors));
  const descriptor = descriptors.map(record).find(row => row["generation"] === generation); assert.ok(descriptor);
  assert.equal(descriptor["closed"], 0);
  assert.ok((await nativeDescriptors(owner.native.pid, string(descriptor["path"]))).length > 0);
  return view;
}
async function renewedHistory(campaign: Campaign): Promise<unknown> {
  const domain = "hist-native"; const ingress = await renewal.paths(campaign, domain);
  const userBytes = await readFile(ingress.document); const options = { history: policy, ingress, maxAttempts: 2 };
  const owner = await launch(campaign, domain, options); const initial = await owner.ready();
  const sibling = await launch(campaign, "hist-native-sibling"); await sibling.ready();
  const generation = historyGeneration(initial, "B");
  const first = await update(owner, historyId(initial, "update/B"), generation); await renewal.document(ingress.path, generation);
  const canonical = await state(campaign.connection, domain);
  const held = renewal.exchange(ingress.path, "history-held"); await owner.event("invoke-held", { name: "history-held" });
  await owner.call("fail-readback", { kind: "history" });
  const originalClose = record(await owner.call("close"));
  assert.equal(originalClose["complete"], false); assert.equal(record(originalClose["history"])["status"], "unknown");
  await beforeDurableSeal(owner, generation); await renewal.exclusive(ingress.path);
  assert.deepEqual(await owner.call("close"), originalClose, "recovery rewrote the original close result");
  assert.equal(record(await renewal.exchange(ingress.path))["status"], "refused");
  await useful(sibling, "A"); await owner.call("reconcile");
  const closing = owner.call("finalize-close"); await owner.event("history-draining");
  await renewal.retained(owner, generation); await renewal.exclusive(ingress.path);
  await owner.call("release", { name: "history-held" });
  assert.deepEqual(await held, { status: "returned", generationId: generation, value: generation + ":" + userBytes.toString("utf8").trim() });
  const completed = await owner.finish(closing); renewal.releasedDescriptors(completed);
  assert.equal(record(completed["history"])["status"], "rolled");
  const successor = await launch(campaign, domain, options); const boot = await successor.ready();
  assert.deepEqual(boot.head, canonical.head); assert.equal(boot.history?.era, "1");
  assert.equal(BigInt(boot.ownerEpoch), BigInt(initial.ownerEpoch) + 1n); await renewal.document(ingress.path, generation);
  assert.equal(record(await successor.call("lookup", { request: first["request"] }))["status"], "known");
  await purgeClosed(successor);
  const attempt = string(record(first["request"])["attemptId"]);
  assert.deepEqual(await successor.call("management-receipt", { attempt }), { status: "expired", attemptId: attempt });
  assert.deepEqual(await successor.call("lookup", { request: first["request"] }), { status: "unknown" });
  assert.deepEqual(await successor.call("start", { attempt, generation }), { status: "refused", reason: "history-expired" });
  const nextGeneration = historyGeneration(boot, "B"); assert.notEqual(nextGeneration, generation);
  await update(successor, historyId(boot, "update/B"), nextGeneration); await renewal.document(ingress.path, nextGeneration);
  const stable = (await current(successor)).head; renewal.releasedDescriptors(await successor.finish());
  const eras: unknown[] = [];
  for (let index = 0; index < 20; index++) {
    const next = await launch(campaign, domain, options); const observed = await next.ready();
    assert.equal(observed.history?.era, String(index + 2), "normal close did not advance the durable history era");
    assert.deepEqual(observed.head, stable, "same-head renewal replaced the logical generation");
    await renewal.document(ingress.path, nextGeneration); await useful(sibling, "A"); await purgeClosed(next);
    const history = record(await next.call("history-state")); const usage = record(history["usage"]);
    assert.ok(number(usage["records"]) <= policy.maxRecords && number(usage["bytes"]) <= policy.maxBytes);
    assert.ok(number(history["closedEras"]) <= policy.maxClosedEras);
    eras.push({ pid: next.native.pid, epoch: observed.ownerEpoch, era: observed.history.era, usage });
    renewal.releasedDescriptors(await next.finish());
  }
  assert.equal(new Set(eras.map(value => record(value)["epoch"])).size, 20);
  assert.equal((await state(campaign.connection, domain)).history?.era, "22");
  await sibling.finish(); assert.deepEqual(await readFile(ingress.document), userBytes);
  return { originalClose, completed, reconstructed: boot.head, stable, sameHeadEras: eras, repeatedLocalLabel: "B",
    siblingUsefulDuringEveryEra: true, canonicalUserBytesPreserved: true };
}
async function cleanupAndSealedStartup(campaign: Campaign): Promise<unknown> {
  const domain = "hist-cleanup"; const ingress = await renewal.paths(campaign, domain);
  const owner = await launch(campaign, domain, { history: policy, ingress, incompleteInitialRelease: true }); const initial = await owner.ready();
  const original = record(await owner.call("close")); assert.equal(original["complete"], false);
  assert.equal(record(original["runtime"])["complete"], false); await renewal.retained(owner, "A"); await renewal.exclusive(ingress.path);
  assert.equal((await state(campaign.connection, domain)).history?.era, "0", "rollover forgot an incomplete actual descriptor cleanup");
  assert.deepEqual(await owner.call("close"), original); await owner.call("retry-cleanup");
  const recovered = record(await owner.call("finalize-close")); assert.equal(recovered["complete"], true);
  assert.equal(record(recovered["runtime"])["complete"], false, "retry rewrote the immutable original cleanup report");
  assert.equal(record(recovered["currentRuntime"])["ownershipReleased"], true); renewal.releasedDescriptors(recovered);
  assert.deepEqual(await owner.native.exited, { code: 0, signal: null });
  const next = await launch(campaign, domain, { history: policy, ingress }); const boot = await next.ready();
  assert.deepEqual(boot.head, initial.head); await renewal.document(ingress.path, "A"); renewal.releasedDescriptors(await next.finish());

  // This sealed startup has no native generation. It does not qualify recovery
  // of unknown custody left by a process crash.
  const sealedDomain = "hist-sealed-start";
  const sealed = await PostgresAuthority.acquire(campaign.connection, sealedDomain, discardEvent, false, { history: policy });
  const originalEra = historyRequest(sealed.inspect());
  assert.equal((await sealed.historyControl("seal", originalEra))["status"], "sealed"); assert.equal((await sealed.close()).complete, true);
  const metadata = await launch(campaign, sealedDomain, { history: policy }); const metadataReady = await metadata.ready();
  assert.equal(metadataReady.history?.phase, "draining");
  const projection = record(await metadata.call("inspect")); assert.equal(projection["runtime"], null);
  assert.equal(projection["servingRefusal"], "history-sealed"); assert.deepEqual(projection["descriptors"], []);
  await metadata.kill(); assert.equal((await state(campaign.connection, sealedDomain)).history?.era, "0");
  const recoveredMetadata = await launch(campaign, sealedDomain, { history: policy }); const crashReady = await recoveredMetadata.ready();
  assert.ok(crashReady.history); assert.equal(crashReady.history.phase, "draining"); assert.equal(crashReady.history.era, "0");
  const crashProjection = record(await recoveredMetadata.call("inspect"));
  assert.equal(crashProjection["runtime"], null); assert.deepEqual(crashProjection["descriptors"], []);
  const recoveredClose = await recoveredMetadata.finish();
  assert.deepEqual(record(recoveredClose["history"])["request"], originalEra);
  assert.deepEqual(crashReady.head, sealed.inspect().head);
  const callable = await launch(campaign, sealedDomain, { history: policy }); const callableReady = await callable.ready();
  assert.equal(callableReady.history?.era, "1"); await useful(callable, "A"); await callable.finish();
  return { original, recovered, sameHead: boot.head, sealedStartup: projection, actualKilledMetadataPid: metadata.native.pid, crashRecovery: crashProjection, recoveredStartup: callableReady,
    noNativeAcquisitionBeforeEligibleRollover: true };
}
async function endpointCloseRecovery(campaign: Campaign, crash = false): Promise<unknown> {
  const domain = crash ? "hist-endpoint-crash" : "hist-endpoint"; const ingress = await renewal.paths(campaign, domain);
  const owner = await launch(campaign, domain, { history: policy, ingress }); const initial = await owner.ready();
  const saved = owner.lockFile + ".saved"; const foreign = owner.lockFile + ".foreign"; const foreignBytes = "foreign fixture marker\n";
  await rename(owner.lockFile, saved); await writeFile(owner.lockFile, foreignBytes, { flag: "wx", mode: 0o600 });
  const failures: unknown[] = []; let displaced = true; let result: unknown;
  try {
    const original = record(await owner.call("close")); assert.equal(original["complete"], false);
    const issues = original["issues"]; assert.ok(Array.isArray(issues));
    assert.ok(issues.some(issue => typeof issue === "string" && issue.includes("ingress-owner-lock-path-inode")));
    const after = record(await owner.call("inspect")); assert.equal(record(after["state"])["closed"], true);
    assert.equal((await state(campaign.connection, domain)).history?.era, "1", "late endpoint failure was not after actual rollover");
    assert.equal(await readFile(owner.lockFile, "utf8"), foreignBytes, "old owner altered the displaced foreign marker");
    renewal.releasedDescriptors(after); assert.equal(owner.native.running(), true);
    const originalDescriptors = after["descriptors"]; assert.ok(Array.isArray(originalDescriptors));
    for (const descriptor of originalDescriptors) {
      assert.deepEqual(await nativeDescriptors(owner.native.pid, string(record(descriptor)["path"])), [],
        "known rollover preceded actual native descriptor release");
    }
    if (crash) { await owner.kill(); }
    await rename(owner.lockFile, foreign); await rename(saved, owner.lockFile); displaced = false;
    const completed = crash ? null : await owner.finish(owner.call("finalize-close"));
    if (completed !== null) { renewal.releasedDescriptors(completed); }
    assert.equal((await state(campaign.connection, domain)).history?.era, "1", "endpoint retry performed a second rollover");
    const successor = await launch(campaign, domain, { history: policy, ingress }); const boot = await successor.ready();
    assert.equal(boot.history?.era, "1", "reconstruction after rollover repeated the era transition");
    assert.deepEqual(boot.head, initial.head); await renewal.document(ingress.path, "A"); renewal.releasedDescriptors(await successor.finish());
    assert.equal(await readFile(foreign, "utf8"), foreignBytes);
    result = { original, completed, killedAfterKnownRollover: crash ? owner.native.pid : null, reconstructed: boot.head };
  } catch (cause) { failures.push(cause); }
  try { if (displaced) { await rename(owner.lockFile, foreign); await rename(saved, owner.lockFile); } }
  catch (cause) { failures.push(cause); }
  if (failures.length === 1) { throw failures[0]; }
  if (failures.length > 1) { throw new AggregateError(failures, "late history endpoint close and exact path restoration failed"); }
  return result;
}

async function pendingPublication(campaign: Campaign): Promise<unknown> {
  const domain = "hist-pending"; const ingress = await renewal.paths(campaign, domain);
  const owner = await launch(campaign, domain, { history: policy, ingress }); const initial = await owner.ready();
  const sibling = await launch(campaign, "hist-pending-sibling", { history: policy }); await sibling.ready();
  const held = renewal.exchange(ingress.path, "pending-original-work"); await owner.event("invoke-held", { name: "pending-original-work" });
  const blocker = await openSqlSession(campaign.connection); campaign.orphanClients.add(blocker.pid);
  const failures: unknown[] = []; let result: unknown;
  try {
    await blocker.sendSql("SELECT pg_advisory_lock(62005);\n\\echo locked");
    assert.equal(await blocker.nextLine(), ""); assert.equal(await blocker.nextLine(), "locked");
    await owner.call("native-barrier", { phase: "after-row", key: "62005" });
    const generation = historyGeneration(initial, "B"); const attempt = historyId(initial, "pending/B");
    const start = record(await owner.call("start", { attempt, generation })); assert.equal(start["status"], "started");
    const started = await owner.event("sql-started", { kind: "publication" });
    const application = string(started["applicationName"]); const client = number(started["pid"]);
    const waiting = await eventually("history publication owns the actual canonical row before seal",
      () => backend(campaign.connection, application), value => value?.["waitType"] === "Lock" && value["waitEvent"] === "advisory");
    const closing = owner.call("close"); await owner.event("close-draining");
    await beforeDurableSeal(owner, generation); await renewal.exclusive(ingress.path);
    assert.deepEqual(await owner.call("lookup", { request: start["request"] }), { status: "unknown" });
    const before = await state(campaign.connection, domain);
    assert.equal(before.history?.era, "0"); assert.equal(before.history.phase, "open");
    assert.ok(!["gone", "Z", "X"].includes(await processState(client))); await useful(sibling, "A");
    await blocker.sendSql("SELECT pg_advisory_unlock(62005);"); assert.equal(await blocker.nextLine(), "t");
    await owner.event("history-draining"); await renewal.retained(owner, "A");
    await owner.call("release", { name: "pending-original-work" });
    assert.equal(record(await held)["generationId"], "A");
    const completed = await owner.finish(closing); renewal.releasedDescriptors(completed);
    await eventually("history close joined the original PostgreSQL child", () => processState(client),
      value => ["gone", "Z", "X"].includes(value));
    assert.equal(await backend(campaign.connection, application), undefined);
    const successor = await launch(campaign, domain, { history: policy, ingress }); const boot = await successor.ready();
    assert.equal(boot.history?.era, "1"); assert.equal(boot.head.generationId, generation);
    await renewal.document(ingress.path, generation);
    const receipt = record(await successor.call("lookup", { request: start["request"] })); assert.equal(receipt["status"], "known");
    renewal.releasedDescriptors(await successor.finish()); await sibling.finish();
    result = { waiting, beforeSeal: before, originalReceipt: receipt, completed, reconstructed: boot.head,
      independentSiblingUseful: true };
  } catch (cause) { failures.push(cause); }
  try { await blocker.close(); campaign.orphanClients.delete(blocker.pid); } catch (cause) { failures.push(cause); }
  if (failures.length === 1) { throw failures[0]; }
  if (failures.length > 1) { throw new AggregateError(failures, "history publication and original native barrier cleanup failed"); }
  return result;
}

async function nativeControlReserve(campaign: Campaign): Promise<unknown> {
  const domain = "hist-reserve"; const ingress = await renewal.paths(campaign, domain);
  const selected = { ...policy, maxRecords: 16 };
  const owner = await launch(campaign, domain, { history: selected, ingress, maxAttempts: 8 }); const initial = await owner.ready();
  let first: Record<string, unknown> | undefined; let generation = "";
  for (let index = 0; index < 5; index++) {
    generation = historyGeneration(initial, "B" + index);
    const started = await update(owner, historyId(initial, "update/B" + index), generation); first ??= started;
  }
  assert.ok(first); const originalRequest = first["request"];
  const refused = record(await owner.call("start", { attempt: historyId(initial, "overflow"), generation: historyGeneration(initial, "C") }));
  assert.deepEqual(refused, { status: "refused", reason: "history-capacity" });
  const held = renewal.exchange(ingress.path, "reserved-release"); await owner.event("invoke-held", { name: "reserved-release" });
  const blocker = await openSqlSession(campaign.connection); campaign.orphanClients.add(blocker.pid);
  const failures: unknown[] = []; let result: unknown;
  try {
    await blocker.sendSql("BEGIN;\nLOCK TABLE test_lmu_authority.intents IN ACCESS EXCLUSIVE MODE;\nSELECT pg_backend_pid();");
    const blockerPid = Number(await blocker.nextLine()); assert.ok(Number.isSafeInteger(blockerPid) && blockerPid > 0);
    const lookups: Promise<unknown>[] = [];
    const blocked = () => sql(campaign.connection,
      "SELECT count(*) FROM pg_stat_activity WHERE wait_event_type='Lock' AND position(:'domain' in query)>0 AND :'blocker'::integer=ANY(pg_blocking_pids(pid));",
      { domain, blocker: String(blockerPid) });
    // Write credit is released before Host-operation credit. Observe each real
    // native admission while all original lookup replies remain pending.
    for (let index = 0; index < 6; index++) {
      lookups.push(owner.call("lookup", { request: originalRequest }));
      await eventually("original native lookup " + (index + 1) + " occupies its recovery slot",
        blocked, value => value === String(index + 1));
    }
    assert.deepEqual(await owner.call("history-state"), { status: "refused", reason: "host-command-capacity" });
    const closing = owner.call("close"); await owner.event("close-draining");
    await eventually("reserved seal reaches PostgreSQL while ordinary recovery is full", blocked, value => value === "7");
    assert.deepEqual(await owner.call("release", { name: "reserved-release" }), { released: true });
    const usefulResult = record(await held); assert.equal(usefulResult["generationId"], generation);
    await blocker.sendSql("COMMIT;\n\\echo released"); assert.equal(await blocker.nextLine(), "released");
    for (const original of await Promise.all(lookups)) { assert.equal(record(original)["status"], "known"); }
    const completed = await owner.finish(closing); renewal.releasedDescriptors(completed);
    assert.equal((await state(campaign.connection, domain)).history?.era, "1");
    result = { ordinaryHistoryRefusal: refused, recoverySlots: 6, reservedActualSeal: true,
      reservedRelease: usefulResult, completed };
  } catch (cause) { failures.push(cause); }
  try { await blocker.close(); campaign.orphanClients.delete(blocker.pid); } catch (cause) { failures.push(cause); }
  if (failures.length === 1) { throw failures[0]; }
  if (failures.length > 1) { throw new AggregateError(failures, "history control reserve and original native blocker cleanup failed"); }
  return result;
}

async function scopedInstall(owner: HostClient, reference: ArtifactReference, label: string) {
  const snapshot = await current(owner); const generation = historyGeneration(snapshot, label);
  const selection = { ...installedSupport.selection(reference, generation),
    sourceId: historyId(snapshot, "source/" + label), artifactId: historyId(snapshot, "artifact/" + label) };
  const request = await installedSupport.request(owner, historyId(snapshot, "install/" + label), { action: "install", installation: selection });
  return { selection, request, receipt: await installedSupport.management(owner, request) };
}
async function activeInstallation(owner: HostClient) {
  const view = await installedSupport.inventory(owner);
  const active = view.acquisitions.filter(item => item["disposition"] === "active");
  assert.equal(active.length, 1); const acquisition = active[0]; assert.ok(acquisition);
  assert.ok((await nativeDescriptors(owner.native.pid, string(acquisition["path"]))).length > 0,
    "canonical active acquisition has no actual native descriptor");
  return { view, acquisition };
}
async function signedIdentity(campaign: Campaign, input: InstalledCaseInputs): Promise<unknown> {
  const setup = await installedSupport.paths(campaign, input, "hist-signed");
  const created = await installedSupport.boot(campaign, setup, { history: policy });
  const a = await scopedInstall(created.owner, input.artifacts.plain, "A");
  const b = await scopedInstall(created.owner, input.artifacts.marked, "B");
  const d = await scopedInstall(created.owner, input.artifacts.marked, "D");
  const enable = await installedSupport.request(created.owner, historyId(await current(created.owner), "enable/A"),
    { action: "enable", sourceId: a.selection.sourceId });
  await installedSupport.management(created.owner, enable); await created.owner.finish();

  const failed = await installedSupport.boot(campaign, setup, { history: policy, failInstalledPreparation: true });
  await installedSupport.signed(failed.owner, a.selection.generation, input, "plain");
  const originalA = await activeInstallation(failed.owner);
  const failedAttempt = historyId(failed.initial, "prepare/D");
  const admitted = record(await failed.owner.call("start", { attempt: failedAttempt, generation: d.selection.generation }));
  assert.equal(admitted["status"], "started");
  const attempted = record(await failed.owner.call("completion", { attempt: failedAttempt }));
  assert.equal(record(attempted["preparation"])["status"], "failed");
  assert.equal(record(attempted["publication"])["status"], "not-requested");
  const failedView = await installedSupport.inventory(failed.owner);
  assert.equal(failedView.evaluations, 2, "issued-but-aborted identity never reached actual preparation");
  assert.equal(failedView.acquisitions.find(item => item["generation"] === d.selection.generation)?.["disposition"], "disposed");
  assert.equal(await sql(campaign.connection,
    "SELECT generation_used FROM test_lmu_authority.installations WHERE domain_id=:'domain' AND source_id=:'source';",
    { domain: setup.domain, source: d.selection.sourceId }), "t");
  await failed.owner.finish();

  const replacement = await installedSupport.boot(campaign, setup, { history: policy }); const owner = replacement.owner;
  const renewedA = await activeInstallation(owner);
  assert.deepEqual(replacement.initial.head, failed.initial.head);
  assert.notEqual(renewedA.acquisition["acquisitionId"], originalA.acquisition["acquisitionId"]);
  assert.notEqual(renewedA.acquisition["path"], originalA.acquisition["path"]);
  assert.equal(renewedA.view.acquisitions.length, 1, "disposed prior eras leaked into current native inventory");
  const beforePurge = record(await owner.call("history-state")); assert.ok(number(record(beforePurge["usage"])["records"]) > 5);
  await purgeClosed(owner);
  const beforeRefusal = await installedSupport.inventory(owner);
  for (const [label, generation] of [["D", d.selection.generation], ["A", a.selection.generation]] as const) {
    const refused = await owner.call("start", { attempt: historyId(await current(owner), "reuse/" + label), generation });
    assert.deepEqual(refused, { status: "refused", reason: "generation-reused" });
  }
  assert.deepEqual(await installedSupport.inventory(owner), beforeRefusal, "reused identity acquired or evaluated another native generation");
  const held = owner.call("invoke", { text: "held old generation", hold: "hist-signed-A" });
  await owner.event("invoke-held", { name: "hist-signed-A" });
  const attempt = historyId(await current(owner), "publish/B");
  const started = record(await owner.call("start", { attempt, generation: b.selection.generation })); assert.equal(started["status"], "started");
  await owner.event("installed-asset", { generation: b.selection.generation });
  await eventually("unused old-era cold installation becomes the actual current generation",
    () => state(campaign.connection, setup.domain), snapshot => snapshot.head.generationId === b.selection.generation);
  await eventually("published old-era cold installation serves after original readback",
    () => owner.call("invoke", { text: "history publication witness" }),
    value => record(value)["status"] === "returned" && record(value)["generationId"] === b.selection.generation);
  await installedSupport.signed(owner, b.selection.generation, input, "marked");
  assert.ok((await nativeDescriptors(owner.native.pid, string(renewedA.acquisition["path"]))).length > 0,
    "retained original caller lost its native asset during old-era catalogue publication");
  await owner.call("release", { name: "hist-signed-A" });
  assert.equal(record(await held)["generationId"], a.selection.generation);
  assert.equal(record(record(await owner.call("completion", { attempt }))["publication"])["status"], "committed");
  const activeB = await activeInstallation(owner);
  await installedSupport.management(owner, await installedSupport.request(owner, historyId(await current(owner), "disable/B"), { action: "disable" }));
  await installedSupport.management(owner, await installedSupport.request(owner, historyId(await current(owner), "remove/A-D"),
    { action: "remove", sourceIds: [a.selection.sourceId, d.selection.sourceId].toSorted() }));
  await owner.finish();

  const metadata = await installedSupport.boot(campaign, setup, { history: policy }); await purgeClosed(metadata.owner);
  const live = await installedSupport.inventory(metadata.owner);
  assert.deepEqual(live.installations.map(item => item["sourceId"]), [b.selection.sourceId]);
  assert.equal(live.acquisitions.length, 0);
  await installedSupport.management(metadata.owner, await installedSupport.request(metadata.owner,
    historyId(metadata.initial, "enable/B"), { action: "enable", sourceId: b.selection.sourceId }));
  await metadata.owner.finish();
  const final = await installedSupport.boot(campaign, setup, { history: policy });
  await installedSupport.signed(final.owner, b.selection.generation, input, "marked");
  const finalB = await activeInstallation(final.owner);
  assert.equal(final.initial.head.generationId, b.selection.generation);
  assert.notEqual(finalB.acquisition["acquisitionId"], activeB.acquisition["acquisitionId"]);
  const resurrect = await installedSupport.request(final.owner, historyId(final.initial, "resurrect/D"), { action: "install",
    installation: { ...d.selection, sourceId: historyId(final.initial, "source/D"), artifactId: historyId(final.initial, "artifact/D") } });
  assert.deepEqual(await final.owner.call("manage", { request: resurrect }), { status: "refused", reason: "installation-identity-reused" });
  assert.deepEqual(await installedSupport.inventory(final.owner), finalB.view, "purged identity resurrection touched native custody");
  await final.owner.finish(); await installedSupport.userBytes(setup);
  return { issuedButAborted: attempted, beforePurge, sameHeadA: [originalA.acquisition, renewedA.acquisition],
    coldEarlierEraPublished: b.selection, sameHeadB: [activeB.acquisition, finalB.acquisition],
    catalogueAfterRemovalAndPurge: live, purgedGenerationCannotReinstall: true };
}

async function catalogueBound(campaign: Campaign, input: InstalledCaseInputs): Promise<unknown> {
  const setup = await installedSupport.paths(campaign, input, "hist-catalogue");
  const creator = await installedSupport.boot(campaign, setup, { history: policy });
  const first: Awaited<ReturnType<typeof scopedInstall>>[] = [];
  for (let index = 0; index < 12; index++) { first.push(await scopedInstall(creator.owner, input.artifacts.plain, "A" + index)); }
  await creator.owner.finish();
  const next = await installedSupport.boot(campaign, setup, { history: policy }); const owner = next.owner;
  for (let index = 0; index < 12; index++) { await scopedInstall(owner, input.artifacts.marked, "B" + index); }
  const full = await installedSupport.inventory(owner);
  assert.equal(full.installations.length, 24); assert.equal(full.acquisitions.length, 12); assert.equal(full.evaluations, 0);
  const rawAcquisitions = await sql(campaign.connection,
    "SELECT count(*) FROM test_lmu_authority.acquisitions WHERE domain_id=:'domain';", { domain: setup.domain });
  assert.equal(rawAcquisitions, "24", "projection silently deleted still-charged disposed history");
  const history = record(await owner.call("history-state")); const usage = record(history["usage"]);
  assert.ok(number(usage["records"]) + 3 + 10 < policy.maxRecords);
  assert.ok(number(usage["bytes"]) + 262_144 + 671_744 < policy.maxBytes);
  const snapshot = await current(owner); const generation = historyGeneration(snapshot, "C");
  const installation = { ...installedSupport.selection(input.artifacts.plain, generation),
    sourceId: historyId(snapshot, "source/C"), artifactId: historyId(snapshot, "artifact/C") };
  const overflow = await installedSupport.request(owner, historyId(snapshot, "install/C"), { action: "install", installation });
  assert.deepEqual(await owner.call("manage", { request: overflow }), { status: "refused", reason: "catalogue-capacity" });
  assert.deepEqual(await installedSupport.inventory(owner), full, "catalogue overflow performed cold acquisition or evaluation");
  assert.equal(await sql(campaign.connection,
    "SELECT count(*) FROM test_lmu_authority.intents WHERE domain_id=:'domain' AND attempt_id=:'attempt';",
    { domain: setup.domain, attempt: overflow.attemptId }), "0");
  for (let index = 0; index < first.length; index += 8) {
    const removal = await installedSupport.request(owner, historyId(await current(owner), "remove/" + index),
      { action: "remove", sourceIds: first.slice(index, index + 8).map(item => item.selection.sourceId).toSorted() });
    await installedSupport.management(owner, removal);
  }
  assert.equal((await installedSupport.inventory(owner)).installations.length, 24,
    "catalogue quota was released before physical history purge");
  await purgeClosed(owner);
  const purged = await installedSupport.inventory(owner); assert.equal(purged.installations.length, 12);
  const admitted = await scopedInstall(owner, input.artifacts.plain, "C");
  const final = await installedSupport.inventory(owner); assert.equal(final.installations.length, 13); assert.equal(final.evaluations, 0);
  await owner.finish(); await installedSupport.userBytes(setup);
  return { full, history, rawAcquisitions, overflow, purged, admitted, final,
    catalogueBoundIndependentFromPerEraHistory: true };
}

export const historyNativeNames = [
  "history-native-same-head-twenty-eras-and-sibling",
  "history-native-cleanup-debt-and-sealed-startup",
  "history-native-late-endpoint-close-recovery",
  "history-native-pending-publication-before-seal",
  "history-native-saturated-control-and-release-reserve",
  "history-native-signed-catalogue-identity-across-purge",
  "history-native-signed-total-catalogue-capacity",
  "history-native-open-era-crash-and-held-invocation",
  "history-native-post-rollover-crash-preserves-era",
  "history-native-reconstruction-retry-preserves-era",
] as const;
export async function runHistoryNativeCases(campaign: Campaign, input: InstalledCaseInputs,
  report: (rows: readonly EvidenceRow[]) => Promise<void>): Promise<readonly EvidenceRow[]> {
  const cases: readonly [string, () => Promise<unknown>][] = [
    [historyNativeNames[0], () => renewedHistory(campaign)],
    [historyNativeNames[1], () => cleanupAndSealedStartup(campaign)],
    [historyNativeNames[2], () => endpointCloseRecovery(campaign)],
    [historyNativeNames[3], () => pendingPublication(campaign)],
    [historyNativeNames[4], () => nativeControlReserve(campaign)],
    [historyNativeNames[5], () => signedIdentity(campaign, input)],
    [historyNativeNames[6], () => catalogueBound(campaign, input)],
    [historyNativeNames[7], () => renewal.staleIngressRecovery(campaign, policy)],
    [historyNativeNames[8], () => endpointCloseRecovery(campaign, true)],
    [historyNativeNames[9], () => renewal.foreignEndpoint(campaign, policy)],
  ];
  const rows: EvidenceRow[] = [];
  for (const [name, run] of cases) { rows.push({ name, outcome: "passed", evidence: await run() }); await report(rows); }
  return rows;
}
