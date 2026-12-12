import assert from "node:assert/strict";
import { PostgresAuthority } from "../qualification/postgres-authority/authority.ts";
import { historyGeneration, historyId, historyRequest, type HistoryPolicy } from "../qualification/postgres-authority/history.ts";
import type { InstalledProfile, ManagementReceipt, ManagementRequest } from "../qualification/postgres-authority/installed-contract.ts";
import { record, requestFor, string, transaction } from "../qualification/postgres-authority/protocol.ts";
import { openSqlSession, sql, startSql, type SqlCommand } from "../qualification/postgres-authority/infrastructure.ts";
import { originalManagementObservation } from "../qualification/postgres-authority/management.ts";
import { backend, eventually, type Campaign } from "../qualification/postgres-authority/scenario-support.ts";
import type { EvidenceRow } from "../qualification/postgres-authority/scenarios.ts";

function discardEvent(): void { /* These cases assert canonical state directly. */ }
const policy: HistoryPolicy = { incarnation: "HIST2", retentionMilliseconds: 1,
  maxClosedEras: 2, maxRecords: 128, maxBytes: 8_388_608 };
async function owned(campaign: Campaign, domain: string, selected: HistoryPolicy,
  run: (owner: PostgresAuthority) => Promise<unknown>, profile: InstalledProfile = "pure-document"): Promise<unknown> {
  const owner = await PostgresAuthority.acquire(campaign.connection, domain, discardEvent, false, { profile, history: selected });
  const failures: unknown[] = []; let evidence: unknown;
  try { evidence = await run(owner); } catch (cause) { failures.push(cause); }
  try { assert.equal((await owner.close()).complete, true, "history case left actual SQL/uncertainty custody"); }
  catch (cause) { failures.push(cause); }
  if (failures.length === 1) { throw failures[0]; }
  if (failures.length > 1) { throw new AggregateError(failures, "history authority case and original close failed"); }
  return evidence;
}
function request(owner: PostgresAuthority, local: string) {
  const current = owner.inspect();
  return requestFor(owner.read(), historyId(current, "update/" + local), historyGeneration(current, local));
}
async function publication(owner: PostgresAuthority, local: string) {
  const original = request(owner, local);
  assert.deepEqual(await owner.accept(original), { status: "accepted" }); await owner.prepare(original);
  const receipt = await owner.publish(original); assert.equal(receipt.status, "committed");
  return { original, receipt };
}
async function sealAndRollover(owner: PostgresAuthority) {
  const original = historyRequest(owner.inspect());
  assert.equal((await owner.historyControl("seal", original))["status"], "sealed");
  assert.equal((await owner.historyControl("rollover", original))["status"], "rolled");
  return original;
}
async function originalControls(campaign: Campaign): Promise<unknown> {
  return await owned(campaign, "history-originals", { ...policy, maxClosedEras: 1, retentionMilliseconds: 86_400_000 }, async owner => {
    const original = request(owner, "B"); const initial = owner.inspect(); const control = historyRequest(initial);
    assert.deepEqual(await owner.accept(original), { status: "accepted" }); await owner.prepare(original);
    owner.failReadback("history");
    assert.deepEqual(await owner.historyControl("seal", control), { status: "unknown" });
    assert.throws(() => owner.read(), /postgres-authority-unavailable/u);
    assert.deepEqual(await owner.historyControl("seal", control), { status: "pending", reason: "history-control-unsettled" });
    await owner.reconcileVisibility();
    const sealed = await owner.historyControl("seal", control); assert.equal(sealed["status"], "sealed");
    assert.equal(owner.inspect().basis, initial.basis, "seal invalidated an admitted original");
    assert.deepEqual(await owner.historyControl("rollover", control), { status: "pending", reason: "history-not-quiescent" });
    assert.deepEqual(await owner.accept(request(owner, "C")), { status: "refused", reason: "history-sealed" });
    const receipt = await owner.publish(original); assert.equal(receipt.status, "committed");
    const settledAt = await sql(campaign.connection, "SELECT clock_timestamp()::text;");
    const previous = owner.inspect(); const late = request(owner, "LATE"); owner.failReadback("history");
    assert.deepEqual(await owner.historyControl("rollover", control), { status: "unknown" });
    await owner.reconcileVisibility();
    const rolled = await owner.historyControl("rollover", control); assert.equal(rolled["status"], "rolled");
    const closure = record(JSON.parse(await sql(campaign.connection,
      "SELECT jsonb_build_object('closedAt',closed_at::text,'afterSettlement',closed_at>=:'settled'::timestamptz)"
        + " FROM test_lmu_authority.history_eras WHERE domain_id=:'domain' AND era=:'era'::bigint;",
      { domain: initial.domainId, era: control.era, settled: settledAt })));
    assert.equal(closure["afterSettlement"], true, "replay window began before the late admitted publication settled");
    assert.deepEqual(await owner.historyControl("rollover", control), rolled);
    assert.deepEqual(await owner.historyControl("seal", control), sealed);
    const current = owner.inspect();
    assert.deepEqual(current.head, previous.head); assert.equal(current.ownerEpoch, previous.ownerEpoch);
    assert.equal(current.history?.era, "1"); assert.notEqual(current.basis, previous.basis);
    assert.deepEqual(late.expectedHead, current.head);
    assert.deepEqual(await owner.publish(late), { status: "refused", request: late, reason: "history-scope" }, "late old-era effect ignored the final owner fence");
    assert.deepEqual(await owner.publish(original), receipt, "retained original replay lost to a current-era gate");
    assert.deepEqual(await owner.lookup(original), { status: "known", receipt });
    assert.deepEqual(await owner.accept({ ...original, candidate: request(owner, "D").candidate }), { status: "refused", reason: "attempt-payload-mismatch" });
    assert.deepEqual(await owner.historyControl("delete", control), { status: "pending", reason: "history-cutoff-required" });
    assert.deepEqual(await owner.historyControl("cutoff", control), { status: "pending", reason: "history-retention-window" });
    assert.deepEqual(await owner.historyControl("seal", historyRequest(current)), { status: "pending", reason: "history-retention-capacity" });
    const view = await owner.historyState();
    return { original, receipt, sealed, rolled, lateSettlement: { observedAt: settledAt, closure }, state: current, view, pendingControlsAreNotReceipts: true };
  });
}
async function boundedHistory(campaign: Campaign, metric: "records" | "bytes"): Promise<unknown> {
  const selected: HistoryPolicy = { ...policy,
    maxRecords: metric === "records" ? 16 : 128, maxBytes: metric === "bytes" ? 1_048_576 : 8_388_608 };
  return await owned(campaign, "history-bound-" + metric, selected, async owner => {
    const originals = [];
    for (let index = 0; index < 5; index++) { originals.push(await publication(owner, "B" + index)); }
    const overflow = request(owner, "C");
    assert.deepEqual(await owner.accept(overflow), { status: "refused", reason: "history-capacity" });
    assert.equal(await owner.findIntent(overflow.attemptId), undefined);
    const full = await owner.historyState(); const usage = record(full["usage"]);
    assert.equal(usage["records"], 6); assert.equal(usage["bytes"], 16_384 + 5 * 65_536);
    if (metric === "records") { assert.ok(usage["bytes"] + 65_536 + 671_744 < selected.maxBytes); }
    else { assert.ok(usage["records"] + 1 + 10 < selected.maxRecords); }
    const currentHead = owner.inspect().head;
    const control = await sealAndRollover(owner);
    const before = await owner.historyState(); const oldest = originals[0]; assert.ok(oldest);
    assert.equal((await owner.historyControl("cutoff", control))["status"], "cutoff");
    const cut = await owner.historyState();
    assert.deepEqual(cut["usage"], before["usage"], "cutoff released charge before actual deletion");
    assert.deepEqual(await owner.lookup(oldest.original), { status: "unknown" });
    assert.equal(await owner.findIntent(oldest.original.attemptId), undefined);
    assert.deepEqual(await originalManagementObservation(owner, oldest.original.attemptId), { status: "expired", attemptId: oldest.original.attemptId });
    assert.deepEqual(await owner.publish(oldest.original), { status: "refused", request: oldest.original, reason: "history-expired" });
    assert.deepEqual(await owner.accept(oldest.original), { status: "refused", reason: "history-expired" });
    assert.deepEqual(JSON.parse(await sql(campaign.connection,
      "SELECT receipt FROM test_lmu_authority.intents WHERE domain_id=:'domain' AND attempt_id=:'attempt';",
    { domain: oldest.original.domainId, attempt: oldest.original.attemptId })), oldest.receipt, "cutoff test had no actual retained original");

    assert.equal(owner.inspect().history?.expiredThrough, "0"); assert.equal(owner.inspect().history?.purgedThrough, "-1");
    owner.failReadback("history");
    assert.deepEqual(await owner.historyControl("delete", control), { status: "unknown" });
    assert.throws(() => owner.read(), /postgres-authority-unavailable/u); await owner.reconcileVisibility();
    assert.equal((await owner.historyControl("delete", control))["status"], "purged");
    const purged = await owner.historyState(); const remaining = record(purged["usage"]);
    assert.equal(remaining["records"], 1); assert.equal(remaining["bytes"], 16_384);
    assert.deepEqual(owner.inspect().head, currentHead, "reclamation lost canonical reconstruction");
    assert.deepEqual(await owner.lookup(oldest.original), { status: "unknown" });
    assert.deepEqual(await owner.publish(oldest.original), { status: "refused", request: oldest.original, reason: "history-expired" });
    assert.deepEqual(await owner.accept({ ...request(owner, "D"), attemptId: oldest.original.attemptId }), { status: "refused", reason: "history-expired" });
    assert.deepEqual(await owner.accept({ ...request(owner, "E"), candidate: oldest.original.candidate }), { status: "refused", reason: "generation-reused" });
    const fresh = await publication(owner, "B0");
    assert.notEqual(fresh.original.candidate.generationId, oldest.original.candidate.generationId, "a repeated local label reissued the old logical identity");
    const second = await sealAndRollover(owner);
    assert.equal((await owner.historyControl("cutoff", second))["status"], "cutoff");
    assert.equal((await owner.historyControl("delete", second))["status"], "purged");
    assert.equal(owner.inspect().history?.era, "2");
    assert.deepEqual(record((await owner.historyState())["usage"]), { records: 1, bytes: 16_384 });
    return { metric, full, beforeCutoff: before, cut, purged, fresh, final: owner.inspect(), oldIdentityNotReissued: true };
  });
}
async function controlSaturation(campaign: Campaign, metric: "records" | "bytes"): Promise<unknown> {
  const selected: HistoryPolicy = { ...policy,
    maxRecords: metric === "records" ? 16 : 128, maxBytes: metric === "bytes" ? 1_048_576 : 8_388_608 };
  return await owned(campaign, "history-control-bound-" + metric, selected, async owner => {
    const initial = owner.inspect(); const originals: { request: ManagementRequest; receipt: ManagementReceipt }[] = [];
    let overflow: ManagementRequest | undefined;
    for (let index = 0; index < 32; index++) {
      const current = owner.inspect();
      const original: ManagementRequest = { domainId: current.domainId, attemptId: historyId(current, "disable/" + index),
        expectedHead: current.head, basis: current.basis, action: "disable" };
      const receipt = await owner.manage(original);
      if (receipt.status === "refused") {
        assert.equal(receipt.reason, "history-capacity"); overflow = original; break;
      }
      assert.ok(receipt.status === "applied");
      originals.push({ request: original, receipt });
    }
    assert.ok(overflow, "control admission exhausted a finite count instead of preserving rollover capacity");
    assert.equal(originals.length, 13); assert.equal(await owner.findIntent(overflow.attemptId), undefined);
    const full = await owner.historyState(); const usage = record(full["usage"]);
    assert.deepEqual(usage, { records: 14, bytes: 16_384 + 13 * 65_536 });
    if (metric === "records") { assert.ok(usage["bytes"] + 65_536 + 147_456 < selected.maxBytes); }
    else { assert.ok(usage["records"] + 1 + 2 < selected.maxRecords); }
    const first = originals[0]; assert.ok(first);
    assert.deepEqual(await owner.manage(first.request), { status: "replayed", phase: "settled", receipt: first.receipt });
    assert.deepEqual(record((await owner.historyState())["usage"]), usage, "refusal/replay allocated another history record");

    const control = historyRequest(owner.inspect());
    assert.equal((await owner.historyControl("seal", control))["status"], "sealed", "controls spent the next-era reserve");
    const sealed = await owner.historyState();
    assert.deepEqual(sealed["usage"], { records: usage["records"] + 2, bytes: usage["bytes"] + 147_456 },
      "seal failed to transfer the protected checkpoint/bootstrap capacity exactly once");
    assert.equal((await owner.historyControl("rollover", control))["status"], "rolled");
    assert.deepEqual(await owner.lookupManagement(first.request), { status: "known", receipt: first.receipt });
    assert.equal((await owner.historyControl("cutoff", control))["status"], "cutoff");
    assert.equal((await owner.historyControl("delete", control))["status"], "purged");
    const final = await owner.historyState();
    assert.deepEqual(final["usage"], { records: 1, bytes: 16_384 });
    assert.deepEqual(owner.inspect().head, initial.head); assert.equal(owner.inspect().ownerEpoch, initial.ownerEpoch);
    return { metric, controls: originals.length, refused: overflow, full, sealed, final,
      controlSaturationPreservedRollover: true };
  }, "signed-document");
}
async function concurrentRollover(campaign: Campaign): Promise<unknown> {
  const domain = "history-concurrent-rollover";
  return await owned(campaign, domain, policy, async owner => {
    const published = await publication(owner, "B"); const original = historyRequest(owner.inspect());
    const before = owner.inspect(); assert.equal((await owner.historyControl("seal", original))["status"], "sealed");
    const blocker = await openSqlSession(campaign.connection); campaign.orphanClients.add(blocker.pid);
    const originals: { application: string; command: SqlCommand }[] = []; const failures: unknown[] = []; let evidence: unknown;
    try {
      await blocker.sendSql("BEGIN;\nSELECT pg_backend_pid() FROM test_lmu_authority.domains WHERE domain_id='" + domain + "' FOR UPDATE;");
      const blockerPid = Number(await blocker.nextLine()); assert.ok(Number.isSafeInteger(blockerPid) && blockerPid > 0);
      for (let index = 0; index < 2; index++) {
        const application = "lmu/history-concurrent-rollover/" + index;
        const input = transaction("test_lmu_authority.history_rollover(:'domain', :'epoch'::bigint, :'request'::jsonb)", application);
        const command = startSql(campaign.connection, input.text, { ...input.variables, domain,
          epoch: before.ownerEpoch, request: JSON.stringify(original) });
        originals.push({ application, command }); campaign.orphanClients.add(command.pid);
      }
      const waiting = await Promise.all(originals.map(async ({ application }) => {
        const observed = await eventually("both original rollovers wait at the same actual canonical row",
          () => backend(campaign.connection, application), value => value?.["waitType"] === "Lock");
        assert.ok(observed); return observed;
      }));
      assert.notEqual(waiting[0]?.["pid"], waiting[1]?.["pid"]);
      assert.ok(waiting.some(row => { const blockers = row["blockers"]; return Array.isArray(blockers) && blockers.includes(blockerPid); }));
      const held = await owner.historyState();
      assert.equal(record(held["history"])["era"], "0"); assert.equal(record(held["history"])["phase"], "draining");
      await blocker.sendSql("COMMIT;\n\\echo released"); assert.equal(await blocker.nextLine(), "released");
      const receipts = await Promise.all(originals.map(async ({ command }) => record(JSON.parse(await command.completed))));
      for (const receipt of receipts) {
        assert.equal(receipt["status"], "rolled"); assert.equal(receipt["nextEra"], "1");
        assert.deepEqual(receipt["request"], original); assert.deepEqual(receipt["head"], before.head);
      }
      assert.deepEqual(receipts[0], receipts[1], "concurrent originals produced different durable rollover receipts");
      await owner.reconcileVisibility();
      const current = owner.inspect(); assert.equal(current.history?.era, "1");
      assert.deepEqual(current.head, before.head); assert.equal(current.ownerEpoch, before.ownerEpoch);
      assert.deepEqual(await owner.historyControl("rollover", original), receipts[0], "later replay rewrote the winning original");
      assert.deepEqual(await owner.lookup(published.original), { status: "known", receipt: published.receipt });
      const final = await owner.historyState(); assert.equal(final["closedEras"], 1);
      assert.deepEqual(final["usage"], { records: 3, bytes: 65_536 + 2 * 16_384 });
      evidence = { original, waiting, beforeRelease: held, receipts, final, twoNativeRequestsOneDurableTransition: true };
    } catch (cause) { failures.push(cause); }
    try { await blocker.close(); campaign.orphanClients.delete(blocker.pid); } catch (cause) { failures.push(cause); }
    const joined = await Promise.allSettled(originals.map(({ command }) => command.completed));
    for (let index = 0; index < joined.length; index++) {
      const result = joined[index]; const originalCommand = originals[index]; assert.ok(result && originalCommand);
      campaign.orphanClients.delete(originalCommand.command.pid);
      if (result.status === "rejected") { failures.push(result.reason); }
    }
    if (failures.length === 1) { throw failures[0]; }
    if (failures.length > 1) { throw new AggregateError(failures, "concurrent original rollovers and native barrier cleanup failed"); }
    return evidence;
  });
}
async function initializationRace(campaign: Campaign): Promise<unknown> {
  const domain = "history-initialization-race"; const session = await openSqlSession(campaign.connection);
  campaign.orphanClients.add(session.pid);
  const failures: unknown[] = []; let competing: Promise<PostgresAuthority> | undefined; let unexpected: PostgresAuthority | undefined;
  let initial: unknown;
  try {
    await session.sendSql("BEGIN;\nSELECT test_lmu_authority.acquire_history('" + domain + "','pure-document','"
      + JSON.stringify(policy).replaceAll("'", "''") + "'::jsonb);");
    initial = JSON.parse(await session.nextLine());
    const started = Promise.withResolvers<string>();
    competing = PostgresAuthority.acquire(campaign.connection, domain, event => {
      if (event["type"] === "acquire-started") { started.resolve(string(event["applicationName"])); }
    });
    void competing.then(value => { unexpected = value; return null; }, () => null);
    const application = await started.promise;
    await eventually("finite acquisition really waits behind uncommitted history initialization",
      () => backend(campaign.connection, application), value => value?.["waitType"] === "Lock");
    await session.sendSql("COMMIT;\n\\echo committed"); assert.equal(await session.nextLine(), "committed");
    await assert.rejects(competing, /history-profile-required/u);
    const current = record(JSON.parse(await sql(campaign.connection, "SELECT test_lmu_authority.history_state(:'domain');", { domain })));
    assert.equal(current["ownerEpoch"], "1", "racing finite acquire bypassed the locked history policy");
  } catch (cause) { failures.push(cause); }
  try { await session.close(); campaign.orphanClients.delete(session.pid); } catch (cause) { failures.push(cause); }
  if (competing !== undefined) { await Promise.allSettled([competing]); }
  try { if (unexpected !== undefined) { assert.equal((await unexpected.close()).complete, true); } }
  catch (cause) { failures.push(cause); }
  if (failures.length === 1) { throw failures[0]; }
  if (failures.length > 1) { throw new AggregateError(failures, "history initialization race and original native cleanup failed"); }
  return { initial, concurrentFiniteAcquireRefused: true };
}
async function incarnationBinding(campaign: Campaign): Promise<unknown> {
  return await owned(campaign, "history-incarnation", policy, async owner => {
    const before = owner.inspect();
    await assert.rejects(PostgresAuthority.acquire(campaign.connection, before.domainId, discardEvent, false,
      { history: { ...policy, incarnation: "OTHER" } }), /history-policy-mismatch/u);
    await assert.rejects(PostgresAuthority.acquire(campaign.connection, before.domainId, discardEvent), /history-profile-required/u);
    assert.deepEqual(record(await owner.historyState())["ownerEpoch"], before.ownerEpoch, "refused policy change acquired an owner epoch");
    assert.deepEqual(await owner.historyControl("seal", { ...historyRequest(before), incarnation: "OTHER" }),
      { status: "refused", reason: "history-original-mismatch" });
    const unadmitted = request(owner, "B");
    assert.deepEqual(await owner.publish(unadmitted), { status: "unknown" }, "absence became a false final refusal before admission");
    return { before, after: owner.inspect(), race: await initializationRace(campaign), externallyIssuedIncarnationRequired: true };
  });
}
export const historyNames = ["history-original-seal-drain-rollover-and-retained-replay",
  "history-record-bound-control-reserve-and-cutoff", "history-byte-bound-control-reserve-and-cutoff",
  "history-incarnation-and-unadmitted-publication", "history-control-record-saturation-preserves-rollover",
  "history-control-byte-saturation-preserves-rollover", "history-concurrent-original-rollover-single-transition"] as const;
export async function runHistoryCases(campaign: Campaign,
  report: (rows: readonly EvidenceRow[]) => Promise<void>): Promise<readonly EvidenceRow[]> {
  const rows: EvidenceRow[] = [];
  for (const [name, run] of [[historyNames[0], originalControls], [historyNames[1], (owner: Campaign) => boundedHistory(owner, "records")],
    [historyNames[2], (owner: Campaign) => boundedHistory(owner, "bytes")], [historyNames[3], incarnationBinding],
    [historyNames[4], (owner: Campaign) => controlSaturation(owner, "records")],
    [historyNames[5], (owner: Campaign) => controlSaturation(owner, "bytes")],
    [historyNames[6], concurrentRollover]] as const) {
    rows.push({ name, outcome: "passed", evidence: await run(campaign) }); await report(rows);
  }
  return rows;
}
