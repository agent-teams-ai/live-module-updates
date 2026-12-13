import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium, firefox, webkit, type Page } from "playwright";
import { composedBrowserPin } from "./composed-browser.ts";
import { exerciseRecentHistory, exerciseRecentReopen, issue, recentLimits } from "./recent-history-cases.ts";
import { browserHostOrigin, connectBrowserHost, type BrowserHostEnvironment, type BrowserHostFixture } from "./browser-host-fixture.ts";
import { digest, object } from "./pack-operation.ts";
import {
  attach, call, closed, committed, domain, eventually, heldLocks, history, host, keep, observe, open, refused, reply, row,
  update, useful, waitBarrier, waitCounter, type Row,
} from "./browser-host-commands.ts";
import { lateAcquisitionVersionChange, lateAttachmentVersionChange, sharedStoreVersionChange } from "./browser-host-versionchange-cases.ts";

async function persistencePolicy(environment: BrowserHostEnvironment): Promise<Row> {
  const page = await environment.page();
  assert.equal(await page.evaluate(() => navigator.storage.persisted()), false, "fresh profile unexpectedly has persistent storage");
  const rejection = await refused(page, { command: "store", database: "policy-default" }, "persistence-required");
  const explicit = await call(page, { command: "store", database: "policy-explicit", persistence: "best-effort" });
  assert.deepEqual(explicit, { persistence: "best-effort", nativePersistent: false });
  await call(page, { command: "close-store" }); await environment.closePage(page);
  return row("required-persistence-refuses-and-best-effort-is-explicit", { rejection, explicit });
}

export async function usefulOverlap(environment: BrowserHostEnvironment): Promise<Row[]> {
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

export async function contentionAndDebt(environment: BrowserHostEnvironment): Promise<Row[]> {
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

async function failedAndClosingBoot(environment: BrowserHostEnvironment): Promise<Row[]> {
  const page = await environment.page(); const contender = await environment.page();
  await open(page, "failed-boot", "document");
  await call(page, { command: "fail-prepare", generation: "A", value: true });
  await call(page, { command: "cleanup-debt", generation: "A", value: true });
  await refused(page, { command: "attach" }); await refused(page, { command: "attach" });
  assert.equal(object((await observe(page))["captures"])["A"], 1);
  const debt = object(await call(page, { command: "close" })); assert.equal(debt["complete"], false); assert.equal(debt["bootstrapReleased"], false);
  await call(contender, { command: "store", database: "failed-boot", persistence: "best-effort" });
  await refused(contender, { command: "existing", ...domain("document") }, "domain-busy");
  await call(page, { command: "cleanup-debt", generation: "A", value: false });
  assert.equal(object(await call(page, { command: "retry" }))["complete"], true);
  await call(page, { command: "close-store" }); await call(contender, { command: "close-store" });
  await environment.closePage(page); await environment.closePage(contender);

  const closing = await environment.page(); const observer = await environment.page();
  await open(closing, "closing-boot", "document"); await call(closing, { command: "hold-prepare", generation: "A" });
  const attaching = keep(reply(closing, { command: "attach" })); await waitCounter(closing, "prepared", "A");
  const close = keep(call(closing, { command: "close" })); let settled = false;
  void close.then(() => { settled = true; return; }, () => { settled = true; return; });
  await call(observer, { command: "store", database: "closing-boot", persistence: "best-effort" });
  await refused(observer, { command: "existing", ...domain("document") }, "domain-busy");
  assert.equal(settled, false); await refused(closing, { command: "attach" });
  await call(closing, { command: "release-prepare", generation: "A" }); assert.equal((await attaching)["ok"], false);
  assert.equal(object(await close)["complete"], true);
  assert.deepEqual(object(await call(closing, { command: "ping" }))["delivered"], []);
  await call(observer, { command: "existing", ...domain("document") }); await closed(observer);
  await call(closing, { command: "close-store" }); await environment.closePage(closing); await environment.closePage(observer);
  return [row("failed-initial-readiness-retains-bootstrap-custody-and-lock", debt),
    row("close-during-boot-joins-original-preparation-and-refuses-reattach", { settled, complete: true })];
}

async function openRestartStore(page: Page, policy: "required" | "best-effort"): Promise<void> {
  const nativePersistent = await page.evaluate(() => navigator.storage.persisted());
  if (policy === "required") { assert.equal(nativePersistent, true); }
  const opened = await call(page, { command: "store", database: "restart",
    ...(policy === "best-effort" ? { persistence: policy } : {}) });
  assert.deepEqual(opened, { persistence: nativePersistent ? "persistent" : "best-effort", nativePersistent });
}

export async function realmLoss(environment: BrowserHostEnvironment, policy: "required" | "best-effort" = "required") {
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

export async function afterBrowserRestart(environment: BrowserHostEnvironment, checkpoint: Awaited<ReturnType<typeof realmLoss>>, policy: "required" | "best-effort" = "required"): Promise<Row> {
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

async function missingAndExisting(environment: BrowserHostEnvironment): Promise<Row> {
  const page = await environment.page(); await call(page, { command: "store", database: "identity", persistence: "best-effort" });
  await refused(page, { command: "existing", ...domain("document") }, "domain-missing");
  await call(page, { command: "create", ...domain("document") }); await closed(page); await environment.closePage(page);
  const next = await environment.page(); await call(next, { command: "store", database: "identity", persistence: "best-effort" });
  await refused(next, { command: "create", ...domain("document") }, "domain-exists");
  await refused(next, { command: "existing", ...domain("document"), incarnation: "different" }, "domain-mismatch");
  await refused(next, { command: "existing", ...domain("document"), initial: "different" }, "domain-mismatch");
  await refused(next, { command: "existing", ...domain("document", { ...history, maxAttempts: 9 }) }, "domain-mismatch");
  const canonical = await call(next, { command: "existing", ...domain("document") }); await attach(next); await useful(next, "A");
  await closed(next); await environment.closePage(next);
  return row("missing-reopen-refuses-create-never-overwrites-immutable-domain", canonical);
}

async function capacity(environment: BrowserHostEnvironment): Promise<Row[]> {
  const owner = await environment.page(); const limits = { maxAttempts: 2, maxBytes: 65_536 };
  await open(owner, "count-capacity", "document", false, limits); await attach(owner);
  committed(await update(owner, "to-B", "B")); const original = await call(owner, { command: "remember", attempt: "to-B" });
  committed(await update(owner, "to-C", "C"));
  assert.deepEqual(await call(owner, { command: "remembered" }), original);
  assert.deepEqual(await call(owner, { command: "original", attempt: "to-B" }), original);
  const full = await host(owner); await closed(owner); await environment.closePage(owner);
  const next = await environment.page(); const restored = await open(next, "count-capacity", "document", true, limits); await attach(next);
  assert.deepEqual(restored["history"], full["history"]);
  assert.deepEqual(await call(next, { command: "original", attempt: "to-B" }), original);
  const count = await update(next, "to-D", "D"); assert.match(JSON.stringify(count), /durable lifetime history capacity is exhausted/u);
  assert.equal(object((await observe(next))["prepared"])["D"], undefined);
  await call(next, { command: "reconcile" }); await useful(next, "C"); await closed(next); await environment.closePage(next);
  const bytes = await environment.page(); await open(bytes, "byte-capacity", "document", false, { maxAttempts: 8, maxBytes: 1024 }); await attach(bytes);
  const byte = await update(bytes, "to-B", "B"); assert.match(JSON.stringify(byte), /durable lifetime history capacity is exhausted/u);
  const observation = await observe(bytes); assert.equal(object(observation["prepared"])["B"], undefined);
  assert.equal(object(object(observation["host"])["history"])["attempts"], 0);
  await call(bytes, { command: "reconcile" }); await useful(bytes, "A"); await closed(bytes); await environment.closePage(bytes);
  return [row("finite-original-count-remains-full-after-native-reopen", { full, restored, count, original }),
    row("finite-byte-budget-refuses-before-native-preparation", { byte, observation })];
}

async function reservationCompletion(environment: BrowserHostEnvironment): Promise<Row> {
  const page = await environment.page(); await open(page, "reservation", "document"); await attach(page);
  await call(page, { command: "fault", fault: "hold-write-complete" });
  const publishing = keep(update(page, "to-B", "B")); await waitBarrier(page);
  const pending = await observe(page); assert.equal(object(pending["prepared"])["B"], undefined);
  assert.equal(object(pending["host"])["serving"], false); assert.equal(object(pending["host"])["pendingCalls"], 1);
  const native = object(await call(page, { command: "native-record" }));
  assert.equal(object(native["head"])["generationId"], "A");
  assert.ok(Array.isArray(native["originals"])); assert.equal(native["originals"].length, 1);
  assert.equal(object(native["originals"][0])["disposition"], "reserved");
  await call(page, { command: "release-completion" }); committed(await publishing); await useful(page, "B");
  const fault = object((await observe(page))["faults"]); assert.equal(fault["captured"], 1);
  assert.ok(Array.isArray(fault["durability"]) && fault["durability"].every(value => value === "strict"));
  await closed(page); await environment.closePage(page);
  return row("native-reservation-terminal-completion-precedes-user-preparation", { pending, native, fault });
}

async function publicationAbort(environment: BrowserHostEnvironment): Promise<Row> {
  const page = await environment.page(); await open(page, "publication-abort", "document"); await attach(page);
  await call(page, { command: "hold-prepare", generation: "B" });
  const publishing = keep(update(page, "to-B", "B")); await waitCounter(page, "prepared", "B");
  const before = object((await observe(page))["faults"]);
  await call(page, { command: "fault", fault: "abort-put" }); await call(page, { command: "release-prepare", generation: "B" });
  const first = await publishing; assert.equal(object(first["first"])["status"], "unknown");
  const after = await observe(page); const fault = object(after["faults"]);
  assert.equal(fault["putSuccesses"], Number(before["putSuccesses"]) + 1); assert.equal(fault["aborted"], Number(before["aborted"]) + 1);
  const native = object(await call(page, { command: "native-record" })); assert.equal(object(native["head"])["generationId"], "A");
  const original = object(await call(page, { command: "original", attempt: "to-B" }));
  assert.equal(original["disposition"], "reserved"); assert.equal(original["receipt"], undefined);
  assert.equal((await host(page))["serving"], false);
  assert.equal(object(await call(page, { command: "invoke", text: "blocked" }))["reason"], "authority-unavailable");
  await call(page, { command: "reconcile" }); await useful(page, "B");
  const recovered = object(await call(page, { command: "original", attempt: "to-B" }));
  assert.equal(recovered["disposition"], "completed"); assert.equal(object(recovered["receipt"])["status"], "committed");
  assert.deepEqual(recovered["request"], original["request"]);
  const recoveredNative = object(await call(page, { command: "native-record" }));
  assert.equal(object(recoveredNative["head"])["generationId"], "B");
  assert.equal(object((await observe(page))["prepared"])["B"], 1, "recovery may retry original publication, never preparation");
  const firstAgain = await call(page, { command: "first-publication", attempt: "to-B" });
  assert.deepEqual(firstAgain, first["first"], "the same browser handle must preserve its original unknown observation");
  await closed(page); await environment.closePage(page);
  return row("successful-native-put-followed-by-abort-is-never-publication", { before, fault, first, firstAgain, original, recovered, native, recoveredNative });
}

async function olderReadback(environment: BrowserHostEnvironment): Promise<Row> {
  const page = await environment.page(); await open(page, "older-readback", "document"); await attach(page);
  await call(page, { command: "hold-prepare", generation: "B" });
  const publishing = keep(update(page, "to-B", "B")); await waitCounter(page, "prepared", "B");
  await call(page, { command: "fault", fault: "hold-read-complete" }); await call(page, { command: "release-prepare", generation: "B" });
  await waitBarrier(page);
  const committedNative = object(await call(page, { command: "native-record" })); assert.equal(object(committedNative["head"])["generationId"], "B");
  assert.equal(await call(page, { command: "disable" }), "applied"); assert.equal(await call(page, { command: "invalidate" }), "applied");
  const newer = await host(page); assert.equal(newer["enabled"], false); assert.equal(newer["serving"], false);
  assert.equal(newer["pendingCalls"], 1); assert.equal(newer["uncertainMutations"], 1);
  const original = object(await call(page, { command: "original", attempt: "to-B" }));
  assert.equal(object(original["receipt"])["status"], "committed"); assert.equal((await host(page))["uncertainMutations"], 1);
  const nativeBefore = await call(page, { command: "native-record" });
  await call(page, { command: "release-completion" }); const first = await publishing; committed(first);
  const after = await host(page);
  assert.equal(after["enabled"], false); assert.equal(after["serving"], false); assert.equal(after["basis"], newer["basis"]);
  assert.deepEqual(after["head"], newer["head"]); assert.equal(after["pendingCalls"], 0); assert.equal(after["uncertainMutations"], 0);
  assert.equal(object(await call(page, { command: "invoke", text: "disabled" }))["status"], "refused");
  assert.deepEqual(await call(page, { command: "native-record" }), nativeBefore);
  await closed(page); await environment.closePage(page);
  return row("older-native-readback-cannot-undo-newer-disable-basis-or-mutation-token", { committedNative, newer, after, first, original });
}

async function recoverableVersionChange(environment: BrowserHostEnvironment): Promise<Row> {
  const page = await environment.page(); const contender = await environment.page();
  await open(page, "rollback-upgrade", "document"); await attach(page); committed(await update(page, "to-B", "B"));
  const original = await call(page, { command: "original", attempt: "to-B" });
  const before = await call(page, { command: "native-record" });
  assert.deepEqual(await call(page, { command: "upgrade", abort: true }), { aborted: true });
  const versions = await page.evaluate(() => indexedDB.databases());
  assert.equal(versions.find(database => database.name === "rollback-upgrade")?.version, 1);
  assert.equal((await host(page))["serving"], false); assert.equal((await host(page))["sealed"], true);
  await call(page, { command: "reconcile" });
  assert.equal((await host(page))["serving"], false, "native reconnect must not unseal the old Host");
  assert.equal((await host(page))["sealed"], true);
  assert.equal(object(await call(page, { command: "invoke", text: "sealed" }))["status"], "refused");
  const reconnected = object(await call(page, { command: "native-record" }));
  assert.equal(object(reconnected["head"])["generationId"], "B");
  assert.deepEqual(await call(page, { command: "original", attempt: "to-B" }), original);
  await call(contender, { command: "store", database: "rollback-upgrade", persistence: "best-effort" });
  await refused(contender, { command: "existing", ...domain("document") }, "domain-busy");
  await closed(page);
  await call(contender, { command: "existing", ...domain("document") }); await attach(contender); await useful(contender, "B");
  await closed(contender); await environment.closePage(page); await environment.closePage(contender);
  return row("aborted-native-schema-upgrade-reconnects-existing-bytes-without-readmission", { before, reconnected, original, versions });
}

async function incompatibleVersionChange(environment: BrowserHostEnvironment): Promise<Row> {
  const left = await environment.page(); const right = await environment.page(); const observer = await environment.page();
  await open(left, "schema-change", "left"); await attach(left); await open(right, "schema-change", "right"); await attach(right);
  await call(left, { command: "cleanup-debt", generation: "A", value: true });
  const before = heldLocks(await call(observer, { command: "native-locks" })); assert.equal(before.length, 2);
  assert.deepEqual(await call(left, { command: "upgrade" }), { aborted: false });
  for (const page of [left, right]) {
    const state = await host(page); assert.equal(state["serving"], false); assert.equal(state["sealed"], true);
    assert.equal(object(await call(page, { command: "invoke", text: "invalidated" }))["status"], "refused");
    await refused(page, { command: "create", ...domain("new") }, "storage-unavailable");
  }
  const leftClose = object(await call(left, { command: "close" })); const rightClose = object(await call(right, { command: "close" }));
  assert.equal(leftClose["complete"], false); assert.equal(leftClose["runtimeReleased"], false);
  assert.equal(rightClose["complete"], false); assert.equal(rightClose["runtimeReleased"], true);
  assert.deepEqual(object(await call(left, { command: "ping" }))["delivered"], ["A"]);
  assert.deepEqual(heldLocks(await call(observer, { command: "native-locks" })), before);
  await refused(observer, { command: "store", database: "schema-change", persistence: "best-effort" }, "schema-incompatible");
  await environment.closePage(left); await environment.closePage(right);
  const after = heldLocks(await eventually(() => call(observer, { command: "native-locks" }), value => heldLocks(value).length === 0));
  assert.deepEqual(after, []);
  await environment.closePage(observer);
  return row("committed-versionchange-seals-every-owner-and-retains-real-cleanup-claims", { before, leftClose, rightClose, after });
}

async function actualPersistentStorage(environment: BrowserHostEnvironment): Promise<Row> {
  const page = await environment.page();
  assert.equal(await page.evaluate(() => navigator.storage.persisted()), true, "native profile grant was not retained across browser launch");
  assert.equal(await page.evaluate(() => navigator.storage.persist()), true, "native persistent storage grant was not accepted");
  const observed = await call(page, { command: "store", database: "persistent-required" });
  assert.deepEqual(observed, { persistence: "persistent", nativePersistent: true });
  await call(page, { command: "create", ...domain("document") }); await attach(page); committed(await update(page, "to-B", "B"));
  await useful(page, "B"); await closed(page); await environment.closePage(page);
  return row("required-persistence-observes-real-browser-storage-grant", observed);
}

/** Provision the native browser setting only while its original process is closed. */
async function grantPersistentStorage(profile: string) {
  const path = join(profile, "Default", "Preferences");
  const before = await readFile(path, "utf8"); const preferences = object(JSON.parse(before));
  const configuredProfile = object(preferences["profile"] ?? {});
  const content = object(configuredProfile["content_settings"] ?? {});
  const exceptions = object(content["exceptions"] ?? {});
  const durable = object(exceptions["durable_storage"] ?? {});
  const pattern = browserHostOrigin + ":443,*";
  assert.equal(durable[pattern], undefined, "the native grant must be provisioned once, before the durable journey");
  // Chromium 159 registers PERSISTENT_STORAGE as durable-storage, maps '-' to
  // '_' in Preferences, and uses CONTENT_SETTING_ALLOW=1. Unlike a CDP override,
  // this actual profile permission remains after every DevTools session is gone.
  const after = JSON.stringify({ ...preferences, profile: { ...configuredProfile,
    content_settings: { ...content, exceptions: { ...exceptions,
      durable_storage: { ...durable, [pattern]: { setting: 1 } } } } } });
  await writeFile(path, after);
  return { source: "native-profile-content-setting", preference: "profile.content_settings.exceptions.durable_storage",
    pattern, setting: 1, beforeSha256: digest(before), afterSha256: digest(after) };
}

async function beforeNativeRestart(environment: BrowserHostEnvironment, rows: Row[], policy: "required" | "best-effort") {
  rows.push(...await usefulOverlap(environment), ...await contentionAndDebt(environment), ...await failedAndClosingBoot(environment));
  const checkpoint = await realmLoss(environment, policy); rows.push(...checkpoint.rows);
  return checkpoint;
}

async function afterNativeRestart(environment: BrowserHostEnvironment, rows: Row[], checkpoint: Awaited<ReturnType<typeof realmLoss>>,
  policy: "required" | "best-effort"): Promise<void> {
  rows.push(await afterBrowserRestart(environment, checkpoint, policy), await missingAndExisting(environment), ...await capacity(environment));
  rows.push(await reservationCompletion(environment), await publicationAbort(environment), await olderReadback(environment));
  rows.push(await recoverableVersionChange(environment), await incompatibleVersionChange(environment));
  rows.push(await lateAcquisitionVersionChange(environment), await lateAttachmentVersionChange(environment), await sharedStoreVersionChange(environment));
  rows.push(await recentHistory(environment));
}

async function recentHeldWork(environment: BrowserHostEnvironment): Promise<void> {
  const page = await environment.page(); await open(page, "recent-held-work", "document", false, recentLimits); await attach(page);
  const command = (name: string, fields?: Readonly<Record<string, unknown>>) => call(page, { command: name, ...fields });
  await call(page, { command: "hold-invoke", generation: "A" });
  const held = keep(useful(page, "A", "held")); await waitCounter(page, "entered", "A");
  try {
    const first = await issue(command, "first"); committed(object(await command("update", first)));
    await useful(page, first.generation);
    const next = await issue(command, "next");
    const before = await call(page, { command: "native-record" });
    assert.deepEqual(await command("update", next), { status: "refused", reason: "update-in-progress" });
    assert.deepEqual(await call(page, { command: "native-record" }), before, "refused compaction must not mutate durable history");
    await call(page, { command: "release-invoke", generation: "A" }); await held;
    await command("completion", { attempt: first.attempt });
    committed(object(await command("update", next))); await command("completion", { attempt: next.attempt });
    await useful(page, next.generation); await closed(page);
  } finally { await environment.closePage(page); }
}

async function recentHistory(environment: BrowserHostEnvironment): Promise<Row> {
  await recentHeldWork(environment);
  const first = await environment.page(); await open(first, "recent-history", "document", false, recentLimits); await attach(first);
  const checkpoint = await exerciseRecentHistory((command, fields) => call(first, { command, ...fields }),
    () => call(first, { command: "native-record" }), "");
  await closed(first); await environment.closePage(first);
  const next = await environment.page(); await open(next, "recent-history", "document", true, recentLimits); await attach(next);
  const successor = await exerciseRecentReopen((command, fields) => call(next, { command, ...fields }), checkpoint, "");
  await closed(next); await environment.closePage(next);
  return row("recent-history-bounds-durable-and-live-indices-and-refuses-old-intents", { checkpoint, successor });
}

export const browserHostExpectedCases = Object.freeze([
      "recent-history-bounds-durable-and-live-indices-and-refuses-old-intents",
      "required-persistence-refuses-and-best-effort-is-explicit",
      "held-A-overlaps-useful-B-and-exact-native-listener-release",
      "failed-C-cleans-original-owner-and-preserves-B-receipt",
      "same-domain-contender-refused-independent-domain-remains-useful",
      "cleanup-debt-retains-native-Web-Lock-until-original-retry",
      "failed-initial-readiness-retains-bootstrap-custody-and-lock",
      "close-during-boot-joins-original-preparation-and-refuses-reattach",
      "realm-destruction-reconstructs-B-without-replaying-interrupted-C",
      "durable-attempt-and-generation-identities-refuse-reuse-with-spare-capacity",
      "persistent-profile-browser-restart-preserves-B-disable-and-lifetime-bytes",
      "missing-reopen-refuses-create-never-overwrites-immutable-domain",
      "finite-original-count-remains-full-after-native-reopen",
      "finite-byte-budget-refuses-before-native-preparation",
      "native-reservation-terminal-completion-precedes-user-preparation",
      "successful-native-put-followed-by-abort-is-never-publication",
      "older-native-readback-cannot-undo-newer-disable-basis-or-mutation-token",
      "aborted-native-schema-upgrade-reconnects-existing-bytes-without-readmission",
      "committed-versionchange-seals-every-owner-and-retains-real-cleanup-claims",
      "versionchange-refuses-late-acquisition-without-losing-created-history",
      "versionchange-refuses-late-attachment-and-retains-bootstrap-custody",
      "versionchange-seals-all-sessions-sharing-one-store",
      "required-persistence-observes-real-browser-storage-grant",
    ]);
export const portableBrowserHostExpectedCases = Object.freeze([
  ...browserHostExpectedCases.filter(name => name !== "required-persistence-refuses-and-best-effort-is-explicit"
    && name !== "required-persistence-observes-real-browser-storage-grant"),
  "actual-engine-persistence-policy",
]);

export async function runBrowserHostCases(fixture: BrowserHostFixture) {
  const pin = { ...await composedBrowserPin(), launch: { browser: "chromium", channel: "chromium", headless: true,
    selection: "Playwright pinned full Chromium with native profile permissions" } };
  const profile = join(fixture.directory, "persistent-profile");
  const versions: unknown[] = []; const modules: unknown[] = []; const rows: Row[] = [];
  async function launch(): Promise<BrowserHostEnvironment> {
    const context = await chromium.launchPersistentContext(profile, { channel: "chromium", headless: true });
    try {
      const environment = await connectBrowserHost(context, fixture); const page = await environment.page();
      const cdp = await context.newCDPSession(page);
      try {
        const version = await cdp.send("Browser.getVersion");
        assert.equal(version.product.split("/").at(-1), pin.browserVersion); versions.push(version);
      } finally { await cdp.detach(); }
      await environment.closePage(page); return environment;
    } catch (cause) { await context.close(); throw cause; }
  }
  let environment = await launch();
  try {
    rows.push(await persistencePolicy(environment));
    modules.push(await environment.report()); await environment.close();
    const permission = await grantPersistentStorage(profile);
    environment = await launch(); rows.push(await actualPersistentStorage(environment));
    const checkpoint = await beforeNativeRestart(environment, rows, "required");
    modules.push(await environment.report()); await environment.close(); environment = await launch();
    await afterNativeRestart(environment, rows, checkpoint, "required");
    modules.push(await environment.report());
    return { complete: true, pin, permission, versions, modules, rows };
  } finally { await environment.close(); }
}

// A separate engine qualification deliberately does not reproduce Chromium's
// private grant provisioning. Observe the actual native permission and test
// the explicit best-effort policy without inventing a persistent grant.
export async function runPortableBrowserHostCases(fixture: BrowserHostFixture, engine: "firefox" | "webkit") {
  const browserType = engine === "firefox" ? firefox : webkit;
  const profile = join(fixture.directory, "persistent-profile");
  const versions: unknown[] = []; const modules: unknown[] = []; const rows: Row[] = [];
  async function launch(): Promise<BrowserHostEnvironment> {
    const context = await browserType.launchPersistentContext(profile, { headless: true });
    try {
      const environment = await connectBrowserHost(context, fixture); const page = await environment.page();
      versions.push(await page.evaluate(() => ({ userAgent: navigator.userAgent, secure: isSecureContext })));
      assert.equal(await page.evaluate(() => isSecureContext), true);
      await environment.closePage(page); return environment;
    } catch (cause) { await context.close(); throw cause; }
  }
  let environment = await launch();
  try {
    const page = await environment.page();
    const nativePersistent = await page.evaluate(() => navigator.storage.persisted());
    if (nativePersistent) {
      assert.deepEqual(await call(page, { command: "store", database: "portable-policy" }), { persistence: "persistent", nativePersistent: true });
      await call(page, { command: "close-store" });
    } else { await refused(page, { command: "store", database: "portable-policy" }, "persistence-required"); }
    const explicit = await call(page, { command: "store", database: "portable-explicit", persistence: "best-effort" });
    assert.deepEqual(explicit, { persistence: nativePersistent ? "persistent" : "best-effort", nativePersistent });
    await call(page, { command: "close-store" }); await environment.closePage(page);
    rows.push(row("actual-engine-persistence-policy", { nativePersistent, explicit }));
    const checkpoint = await beforeNativeRestart(environment, rows, "best-effort");
    modules.push(await environment.report()); await environment.close(); environment = await launch();
    await afterNativeRestart(environment, rows, checkpoint, "best-effort");
    modules.push(await environment.report());
    return { complete: true, engine, platform: process.platform, architecture: process.arch,
      executable: browserType.executablePath(), persistencePolicy: "best-effort", versions, modules, rows };
  } finally { await environment.close(); }
}
