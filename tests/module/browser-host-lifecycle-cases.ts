import assert from "node:assert/strict";
import { object } from "./pack-operation.ts";
import { issue, recentLimits } from "./recent-history-cases.ts";
import { assertRecentCompaction, assertRecentCrashReopen, assertRecentNoReplay, assertRecentRecovered, fillRecentRecoveryWindow } from "./recent-history-recovery-cases.ts";
import {
  attach, call, closed, committed, domain, host, keep, observe, open, refused, row,
  storagePersisted, update, useful, waitBarrier, waitCounter, type CaseEnvironment, type CasePage, type Row,
} from "./browser-host-commands.ts";

/** The same native ownership and restart oracles run under both test drivers. */
export async function usefulOverlap<P extends CasePage>(environment: CaseEnvironment<P>): Promise<Row[]> {
  const page = await environment.page(); await open(page, "overlap", "document"); await attach(page);
  await call(page, { command: "hold-invoke", generation: "A" });
  const held = keep(useful(page, "A", "held")); await waitCounter(page, "entered", "A");
  committed(await update(page, "to-B", "B")); await useful(page, "B");
  const both = object(await call(page, { command: "ping" })); assert.deepEqual(both["delivered"], ["A", "B"]);
  const original = await call(page, { command: "remember", attempt: "to-B" });
  await call(page, { command: "fail-prepare", generation: "C", value: true });
  const failed = await update(page, "failed-C", "C"); assert.equal(object(failed["first"])["status"], "not-requested");
  await waitCounter(page, "released", "C"); assert.deepEqual(object(await call(page, { command: "ping" }))["delivered"], ["A", "B"]);
  const native = object(await call(page, { command: "native-record" })); assert.equal(object(native["head"])["generationId"], "B");
  assert.deepEqual(await call(page, { command: "remembered" }), original);
  await call(page, { command: "release-invoke", generation: "A" }); await held; await waitCounter(page, "released", "A");
  assert.deepEqual(object(await call(page, { command: "ping" }))["delivered"], ["B"]);
  await closed(page);
  assert.deepEqual((await observe(page))["released"], { A: 1, B: 1, C: 1 });
  const after = object(await call(page, { command: "ping" })); assert.deepEqual(after["delivered"], []);
  assert.ok(typeof after["sentinel"] === "number" && typeof both["sentinel"] === "number" && after["sentinel"] > both["sentinel"]);
  await environment.closePage(page);
  return [row("held-A-overlaps-useful-B-and-exact-native-listener-release", { both, after }),
    row("failed-C-cleans-original-owner-and-preserves-B-receipt", { failed, original, native })];
}

export async function contentionAndDebt<P extends CasePage>(environment: CaseEnvironment<P>): Promise<Row[]> {
  const owner = await environment.page(); const contender = await environment.page(); const sibling = await environment.page();
  await open(owner, "contention", "left"); await attach(owner);
  await call(contender, { command: "store", database: "contention", persistence: "best-effort" });
  await refused(contender, { command: "existing", ...domain("left") }, "domain-busy");
  await open(sibling, "contention", "right"); await attach(sibling); await useful(sibling, "A");
  await call(owner, { command: "cleanup-debt", generation: "A", value: true });
  const debt = object(await call(owner, { command: "close" })); assert.equal(debt["complete"], false);
  assert.deepEqual(object(await call(owner, { command: "ping" }))["delivered"], ["A"]);
  await refused(contender, { command: "existing", ...domain("left") }, "domain-busy");
  await useful(sibling, "A", "independent");
  await call(owner, { command: "cleanup-debt", generation: "A", value: false });
  const released = object(await call(owner, { command: "retry" })); assert.equal(released["complete"], true);
  assert.deepEqual(object(await call(owner, { command: "ping" }))["delivered"], []);
  await call(contender, { command: "existing", ...domain("left") }); await attach(contender); await useful(contender, "A");
  await call(owner, { command: "close-store" }); await closed(contender); await closed(sibling);
  for (const page of [owner, contender, sibling]) { await environment.closePage(page); }
  return [row("same-domain-contender-refused-independent-domain-remains-useful", { independent: true }),
    row("cleanup-debt-retains-native-Web-Lock-until-original-retry", { debt, released })];
}

async function openRestartStore(page: CasePage, policy: "required" | "best-effort"): Promise<void> {
  const nativePersistent = await storagePersisted(page);
  if (policy === "required") { assert.equal(nativePersistent, true); }
  const opened = await call(page, { command: "store", database: "restart",
    ...(policy === "best-effort" ? { persistence: policy } : {}) });
  assert.deepEqual(opened, { persistence: nativePersistent ? "persistent" : "best-effort", nativePersistent });
}

export async function realmLoss<P extends CasePage>(environment: CaseEnvironment<P>, policy: "required" | "best-effort" = "required") {
  const page = await environment.page();
  await openRestartStore(page, policy);
  const initial = object(await call(page, { command: "create", ...domain("document") })); await attach(page);
  committed(await update(page, "to-B", "B")); const original = await call(page, { command: "original", attempt: "to-B" });
  await call(page, { command: "hold-prepare", generation: "C" }); const held = keep(update(page, "interrupted-C", "C"));
  await waitCounter(page, "prepared", "C"); const before = await host(page);
  const native = object(await call(page, { command: "native-record" })); assert.equal(object(native["head"])["generationId"], "B");
  await environment.closePage(page); await assert.rejects(held);
  const restarted = await environment.page(); const after = await open(restarted, "restart", "document", true);
  assert.equal(object(after["head"])["generationId"], "B"); assert.notEqual(after["ownerEpoch"], initial["ownerEpoch"]);
  assert.deepEqual(after["history"], before["history"]); await attach(restarted); await useful(restarted, "B");
  assert.deepEqual(object((await observe(restarted))["prepared"]), { B: 1 });
  const interrupted = object(await call(restarted, { command: "original", attempt: "interrupted-C" }));
  assert.equal(interrupted["disposition"], "interrupted"); assert.equal(interrupted["receipt"], undefined);
  assert.deepEqual(await call(restarted, { command: "original", attempt: "to-B" }), original);
  const retainedNative = object(await call(restarted, { command: "native-record" }));
  const generationReuse = await update(restarted, "fresh-C", "C");
  assert.deepEqual((await host(restarted))["history"], after["history"]);
  assert.deepEqual(object(await call(restarted, { command: "native-record" }))["originals"], retainedNative["originals"]);
  await call(restarted, { command: "reconcile" });
  const attemptReuse = await update(restarted, "to-B", "D");
  assert.deepEqual((await host(restarted))["history"], after["history"]);
  assert.deepEqual(object(await call(restarted, { command: "native-record" }))["originals"], retainedNative["originals"]);
  assert.match(JSON.stringify(generationReuse), /generation identity was already used/u);
  assert.match(JSON.stringify(attemptReuse), /original attempt cannot prepare again/u);
  assert.deepEqual(object((await observe(restarted))["prepared"]), { B: 1 });
  assert.equal(object(after["history"])["attempts"], 2); assert.equal(object(after["history"])["maxAttempts"], 8);
  await call(restarted, { command: "reconcile" });
  assert.equal(await call(restarted, { command: "disable" }), "applied");
  const disabled = await host(restarted);
  return { original, disabled, rows: [row("realm-destruction-reconstructs-B-without-replaying-interrupted-C", { before, after, interrupted, native }),
    row("durable-attempt-and-generation-identities-refuse-reuse-with-spare-capacity", { generationReuse, attemptReuse })] };
}

export async function afterBrowserRestart<P extends CasePage>(environment: CaseEnvironment<P>, checkpoint: Awaited<ReturnType<typeof realmLoss>>, policy: "required" | "best-effort" = "required"): Promise<Row> {
  const page = await environment.page();
  await openRestartStore(page, policy);
  const reopened = object(await call(page, { command: "existing", ...domain("document") }));
  assert.equal(reopened["enabled"], false); assert.equal(object(reopened["head"])["generationId"], "B");
  assert.deepEqual(reopened["history"], checkpoint.disabled["history"]);
  const attachment = object(await call(page, { command: "attach" })); assert.equal(attachment["status"], "disabled");
  assert.deepEqual(object((await observe(page))["captures"]), {});
  assert.deepEqual(await call(page, { command: "original", attempt: "to-B" }), checkpoint.original);
  assert.equal(await call(page, { command: "enable" }), "applied"); await attach(page); await useful(page, "B");
  await closed(page); await environment.closePage(page);
  return row("persistent-profile-browser-restart-preserves-B-disable-and-lifetime-bytes", { reopened, attachment });
}

const recentCrashDatabase = "recent-crash-recovery";

async function reopenRecentCrashDomain<P extends CasePage>(environment: CaseEnvironment<P>, before: Record<string, unknown>) {
  const next = await environment.page();
  await open(next, recentCrashDatabase, "document", true, recentLimits);
  const native = object(await call(next, { command: "native-record" }));
  assertRecentCrashReopen(before, native);
  await attach(next);
  const command = (name: string, fields?: Readonly<Record<string, unknown>>) => call(next, { command: name, ...fields });
  await assertRecentRecovered(command, native, "");
  return { page: next, native, command };
}

/** Destroy the original renderers at the three durable boundaries; retain only native receipts for reopen. */
export async function beforeRecentCrashRestart<P extends CasePage>(environment: CaseEnvironment<P>) {
  const page = await environment.page();
  await open(page, recentCrashDatabase, "document", false, recentLimits);
  const created = object(await call(page, { command: "native-record" }));
  assert.deepEqual(object((await observe(page))["prepared"]), {});
  await environment.closePage(page); // Crash after durable creation, before attachment.
  const first = await reopenRecentCrashDomain(environment, created);
  const window = await fillRecentRecoveryWindow(first.command, async () => object(await first.command("native-record")));
  const lost = await issue(first.command, "lost-reservation");
  await first.command("fault", { fault: "hold-write-complete" });
  const reserving = keep(first.command("update", lost)); await waitBarrier(first.page);
  const reserved = object(await first.command("native-record"));
  assertRecentCompaction(window.native, reserved, lost, "reserved");
  assert.equal(object((await observe(first.page))["prepared"])[lost.generation], undefined);
  await environment.closePage(first.page); await assert.rejects(reserving);

  const second = await reopenRecentCrashDomain(environment, reserved);
  assert.deepEqual(await second.command("original", { attempt: window.first.attempt }), { status: "unknown" });
  await assertRecentNoReplay(second.command, window.first); await assertRecentNoReplay(second.command, lost);
  const published = await issue(second.command, "lost-publication");
  await second.command("hold-prepare", { generation: published.generation });
  const publishing = keep(second.command("update", published)); await waitCounter(second.page, "prepared", published.generation);
  await second.command("fault", { fault: "hold-read-complete" });
  await second.command("release-prepare", { generation: published.generation }); await waitBarrier(second.page);
  const committedNative = object(await second.command("native-record"));
  assertRecentCompaction(second.native, committedNative, published, "completed");
  await environment.closePage(second.page); await assert.rejects(publishing);
  return { created, reservation: reserved, interrupted: second.native, publication: committedNative, published };
}

/** The successor may be in a new native app process; it must reconstruct the same persisted installation. */
export async function afterRecentCrashRestart<P extends CasePage>(environment: CaseEnvironment<P>,
  checkpoint: Awaited<ReturnType<typeof beforeRecentCrashRestart>>): Promise<Row> {
  const third = await reopenRecentCrashDomain(environment, checkpoint.publication);
  await assertRecentNoReplay(third.command, checkpoint.published);
  const fresh = await issue(third.command, "after-crash");
  committed(object(await third.command("update", fresh)));
  await third.command("completion", { attempt: fresh.attempt }); await useful(third.page, fresh.generation);
  assertRecentCompaction(third.native, object(await third.command("native-record")), fresh, "completed");
  await closed(third.page); await environment.closePage(third.page);
  return row("recent-history-crash-after-create-compaction-and-publication-preserves-original-installation",
    { created: checkpoint.created, reservation: checkpoint.reservation, interrupted: checkpoint.interrupted,
      publication: checkpoint.publication, recovered: third.native, fresh });
}
