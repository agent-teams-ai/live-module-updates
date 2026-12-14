import assert from "node:assert/strict";
import { access, readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import type { Page } from "playwright";
import { installedCaseSupport, type InstalledCaseInputs } from "../qualification/postgres-authority/installed-lifecycle-cases.ts";
import type { DesktopAuthorCandidate } from "./desktop-author-edit.ts";
import { parseUpdatePreview } from "../qualification/postgres-authority/management.ts";
import { nativeDescriptors } from "../qualification/postgres-authority/process-fixture.ts";
import { record, string } from "../qualification/postgres-authority/protocol.ts";
import { eventually, launch, number, originalIntent, state, useful, type Campaign, type HostClient } from "../qualification/postgres-authority/scenario-support.ts";
import { digest } from "./pack-operation.ts";
import { bootDesktopHost, closeDesktop, formatted, personalDraft, readUseful, records, refresh, reviewed, seedDesktop,
  startDesktop, unchangedData, type DesktopCampaign, type DesktopSession } from "./desktop-support.ts";

async function view(owner: HostClient) { return record(await owner.call("management-view")); }
async function originalReceipt(page: Page, attempt: string) {
  await page.locator("#operations li").filter({ hasText: attempt }).getByRole("button", { name: "Original receipt", exact: true }).click();
  await page.locator("#status").filter({ hasText: /^known$/u }).waitFor();
  const observed = record(JSON.parse(string(await page.locator("#receipt").textContent()))); assert.equal(observed["attemptId"], attempt); return observed;
}
async function bootstrapAsset(owner: HostClient) {
  const installed = record(record(await owner.call("installed"))["state"]);
  const selected = records(installed["acquisitions"]).find(row => row["purpose"] === "bootstrap" && row["generation"] === "A"); assert.ok(selected);
  return selected;
}
async function releasedAsset(owner: HostClient, identity: { readonly dev: bigint; readonly ino: bigint }, path: string): Promise<void> {
  const matches = await Promise.all((await readdir("/proc/" + owner.native.pid + "/fd")).map(async name => {
    try { const current = await stat("/proc/" + owner.native.pid + "/fd/" + name, { bigint: true }); return current.dev === identity.dev && current.ino === identity.ino; }
    catch (cause) { if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") { return false; } throw cause; }
  }));
  assert.equal(matches.some(Boolean), false); await assert.rejects(access(path), { code: "ENOENT" });
}
async function quiescentRemoval(campaign: Campaign, native: DesktopCampaign, expected: string,
  setup: Awaited<ReturnType<typeof seedDesktop>>) {
  const owner = await bootDesktopHost(campaign, setup); const { session, page } = await startDesktop(native, setup);
  await unchangedData(setup, page);
  await page.getByLabel("Remove these installed sources and keep my document data", { exact: true }).check();
  await page.getByRole("button", { name: "Remove reviewed sources", exact: true }).click();
  await page.locator("#status").filter({ hasText: /^applied$/u }).waitFor();
  assert.ok(records((await view(owner))["installations"]).every(row => row["removed"] === true));
  const invocation = record(await page.evaluate(() => window.documentManagement.request({ action: "invoke" })));
  assert.equal(invocation["status"], "refused"); await unchangedData(setup, page);
  const receipt = record(JSON.parse(string(await page.locator("#receipt").textContent())));
  const exit = await closeDesktop(session); await owner.finish();
  return { receipt, exit, usefulBeforeRemoval: expected, userBytesUnchanged: true };
}

/** Authoring is a separate finite build while the actual Desktop and original Host are open. */
async function installAuthoredSuccessor(owner: HostClient, page: Page, input: InstalledCaseInputs,
  prepare: () => Promise<DesktopAuthorCandidate>) {
  const before = await installedCaseSupport.inventory(owner);
  assert.equal(before.installations.length, 1);
  const authored = await prepare();
  await readUseful(page, formatted(input, "plain"));
  const selected = installedCaseSupport.selection(authored.reference, "B");
  const request = await installedCaseSupport.request(owner, "install/B", { action: "install", installation: selected });
  const receipt = await installedCaseSupport.management(owner, request);
  const after = await installedCaseSupport.inventory(owner);
  assert.equal(after.evaluations, before.evaluations, "cold signed author installation must not evaluate the new code");
  const installed = after.installations.find(row => row["generation"] === "B");
  assert.ok(installed); assert.deepEqual(installed["reference"], authored.reference);
  const cold = after.acquisitions.find(row => row["purpose"] === "install" && row["generation"] === "B");
  assert.ok(cold); assert.equal(cold["disposition"], "disposed");
  assert.deepEqual(cold["currentCleanup"], { complete: true, settled: true, assetReleased: true, stagingCleared: true });
  await assert.rejects(access(string(cold["path"])), { code: "ENOENT" });
  await refresh(page);
  return { ...authored, receipt, cold };
}

export async function desktopJourney(campaign: Campaign, native: DesktopCampaign, input: InstalledCaseInputs,
  prepare: () => Promise<DesktopAuthorCandidate>): Promise<unknown> {
  const setup = await seedDesktop(campaign, native, input, "desktop-journey", false); const owner = await bootDesktopHost(campaign, setup);
  const sibling = await launch(campaign, "desktop-independent"); await sibling.ready();
  const { session, page } = await startDesktop(native, setup); await readUseful(page, formatted(input, "plain"));
  await page.getByLabel("Draft notes", { exact: true }).fill(personalDraft);
  const asset = await bootstrapAsset(owner); const path = string(asset["path"]);
  const authored = await installAuthoredSuccessor(owner, page, input, prepare);
  await unchangedData(setup, page);
  assert.ok((await nativeDescriptors(owner.native.pid, path)).length > 0, "authoring must preserve the original physical owner");
  // Keep the existing finite observation budget: build and cold verification
  // happen while A serves; only the live activation overlaps held A work.
  const held = owner.call("invoke", { text: "retained signed document", hold: "desktop-old-A" }); await owner.event("invoke-held", { name: "desktop-old-A" });
  const preview = parseUpdatePreview((await reviewed(page, "B"))["preview"]); assert.equal(preview.binding?.sourceId, "source/B");
  assert.deepEqual(preview.artifact, { artifactId: "artifact/B", digest: authored.reference.digest });
  await page.getByRole("button", { name: "Apply reviewed update", exact: true }).click();
  await eventually("Desktop selected B is actually visible", () => view(owner), value =>
    record(record(value["canonical"])["head"])["generationId"] === "B" && record(value["visibility"])["current"] === true);
  await refresh(page); await readUseful(page, authored.expected); await unchangedData(setup, page); await useful(sibling, "A");
  assert.ok((await nativeDescriptors(owner.native.pid, path)).length > 0, "actual held A asset was prematurely released");
  assert.match(string(await page.locator("#runtime-facts").textContent()), /A · retained · pending work 1/u);
  await page.screenshot({ path: join(native.destination, "signed-update-held-old.png"), fullPage: true });
  const receipt = await originalReceipt(page, preview.request.attemptId);
  const canonical = await originalIntent(campaign.connection, setup.domain, preview.request.attemptId); assert.ok(canonical);
  assert.equal(record(receipt["receipt"])["sha256"], digest(JSON.stringify(canonical["receipt"])));
  await page.getByRole("button", { name: "Disable document view", exact: true }).click();
  await page.locator("#status").filter({ hasText: /^applied$/u }).waitFor(); assert.equal((await state(campaign.connection, setup.domain)).enabled, false);
  await page.getByLabel("Remove these installed sources and keep my document data", { exact: true }).check();
  await page.getByRole("button", { name: "Remove reviewed sources", exact: true }).click();
  await page.locator("#status").filter({ hasText: /^rejected: source-held$/u }).waitFor();
  assert.ok((await nativeDescriptors(owner.native.pid, path)).length > 0); await unchangedData(setup, page); await useful(sibling, "A");
  await owner.call("release", { name: "desktop-old-A" });
  assert.deepEqual(await held, { status: "returned", generationId: "A", value: formatted(input, "plain") });
  assert.equal(record(record(await owner.call("completion", { attempt: preview.request.attemptId }))["publication"])["status"], "committed");
  await closeDesktop(session); const close = await owner.finish();
  assert.deepEqual(record(close["management"]), { phase: "closed", owned: false, connections: 0, calls: 0,
    lanes: { read: 0, update: 0, safety: 0 }, failed: false });
  await assert.rejects(access(setup.endpoint.path), { code: "ENOENT" });
  const removed = await quiescentRemoval(campaign, native, authored.expected, setup); await useful(sibling, "A"); await sibling.finish();
  return { preview, receipt, removed, authored: authored.evidence, independentConsumersSha256: authored.independentConsumersSha256,
    coldInstallation: authored.receipt, coldCleanup: authored.cold,
    actualHeldAssetRetained: true, siblingPid: sibling.native.pid, independentUserDraft: true };
}

async function reopenWindow(session: DesktopSession, page: Page): Promise<Page> {
  // Main releases its window owner on native closed, independently of Page close.
  await Promise.all([
    page.waitForEvent("close"),
    session.application.evaluate(({ BrowserWindow }) => {
      const window = BrowserWindow.getAllWindows()[0]; if (!window) { throw new Error("missing original window"); }
      return new Promise<void>(resolve => {
        window.once("closed", () => { resolve(); });
        window.close();
      });
    }),
  ]);
  const [current] = await Promise.all([
    session.application.waitForEvent("window"),
    session.application.evaluate(({ app }) => { app.emit("activate"); }),
  ]);
  await current.getByText("Canonical facts refreshed", { exact: true }).waitFor(); return current;
}
async function crashRenderer(session: DesktopSession, page: Page): Promise<Page> {
  const crashed = page.waitForEvent("crash");
  await session.application.evaluate(({ BrowserWindow }) => { const window = BrowserWindow.getAllWindows()[0]; if (!window) { throw new Error("missing renderer"); } window.webContents.forcefullyCrashRenderer(); });
  await crashed;
  // The pinned Playwright Page closes its execution scope on a native crash.
  // Recover through the actual window owner and observe a new renderer/Page.
  return await reopenWindow(session, page);
}
export async function desktopClientLoss(campaign: Campaign, native: DesktopCampaign, input: InstalledCaseInputs): Promise<unknown> {
  const setup = await seedDesktop(campaign, native, input, "desktop-client-loss"); const owner = await bootDesktopHost(campaign, setup);
  const { session, page: initial } = await startDesktop(native, setup); await readUseful(initial, formatted(input, "plain"));
  await initial.getByLabel("Draft notes", { exact: true }).fill(personalDraft);
  const reopened = await reopenWindow(session, initial); await unchangedData(setup, reopened);
  const page = await crashRenderer(session, reopened); await readUseful(page, formatted(input, "plain")); await unchangedData(setup, page);
  await owner.call("pause", { kind: "control", phase: "after-commit", name: "desktop-lost-ack" });
  await page.getByRole("button", { name: "Disable document view", exact: true }).click();
  await owner.event("barrier", { name: "control/after-commit" });
  const gap = await view(owner); assert.equal(record(gap["canonical"])["enabled"], false); assert.equal(record(gap["visibility"])["current"], false);
  const operation = records(gap["operations"]).find(row => row["action"] === "disable"); assert.ok(operation);
  const attempt = string(operation["attemptId"]); const canonical = await originalIntent(campaign.connection, setup.domain, attempt); assert.ok(canonical);
  const originalHash = digest(JSON.stringify(canonical["receipt"])); const before = record(await owner.call("installed"));
  const exit = await closeDesktop(session);
  // The actual Electron process exited while the original Host promise is
  // still held. This is abandonment, never cancellation or operation replay.
  const held = record(await owner.call("inspect")); assert.equal(held["phase"], "open"); assert.ok(number(record(held["state"])["pending"]) > 0);
  await eventually("disconnected original client connection closed", async () => record(record(await owner.call("inspect"))["management"]), value => value["connections"] === 0);
  const again = await startDesktop(native, setup); await unchangedData(setup, again.page);
  const receipt = await originalReceipt(again.page, attempt); assert.equal(record(receipt["receipt"])["sha256"], originalHash);
  assert.equal(records((await view(owner))["operations"]).filter(row => row["action"] === "disable").length, 1);
  await owner.call("release", { name: "desktop-lost-ack" });
  await eventually("original acknowledgement settled without its old observer", async () => record(record(await owner.call("inspect"))["management"]), value => value["calls"] === 0);
  const after = record(await owner.call("installed")); assert.deepEqual(after, before, "client recovery acquired or evaluated another generation");
  assert.deepEqual(await originalIntent(campaign.connection, setup.domain, attempt), canonical);
  assert.equal(record(await again.page.evaluate(() => window.documentManagement.request({ action: "invoke" })))["status"], "refused");
  const reconnectedExit = await closeDesktop(again.session); await owner.finish(); await unchangedData(setup);
  return { rendererActuallyCrashed: true, oldMain: exit, newMain: reconnectedExit, hostPid: owner.native.pid,
    originalAttempt: attempt, originalReceiptSha256: originalHash, receipt, duplicateEffect: false };
}

export async function desktopUnknownAndDebt(campaign: Campaign, native: DesktopCampaign, input: InstalledCaseInputs): Promise<unknown> {
  const setup = await seedDesktop(campaign, native, input, "desktop-debt"); const owner = await bootDesktopHost(campaign, setup, true);
  const { session, page } = await startDesktop(native, setup); await readUseful(page, formatted(input, "plain"));
  await page.getByLabel("Draft notes", { exact: true }).fill(personalDraft);
  const acquisition = await bootstrapAsset(owner); const path = string(acquisition["path"]); const identity = await stat(path, { bigint: true });
  const preview = parseUpdatePreview((await reviewed(page, "B"))["preview"]);
  await owner.call("fail-readback"); await page.getByRole("button", { name: "Apply reviewed update", exact: true }).click();
  await owner.event("uncertain", { kind: "publication" });
  await eventually("original native publication settled unknown", async () => {
    const attempts = records(record(record(await owner.call("inspect"))["runtime"])["attempts"]);
    const original = attempts.find(row => row["attemptId"] === preview.request.attemptId); assert.ok(original); return original;
  }, original => { const holds = original["holds"]; return record(original["publication"])["status"] === "unknown" && Array.isArray(holds) && !holds.includes("authority"); });
  await refresh(page);
  assert.match(string(await page.locator("#visibility").textContent()), /unavailable or pending/u);
  assert.equal(record(await page.evaluate(() => window.documentManagement.request({ action: "invoke" })))["status"], "refused");
  const receipt = await originalReceipt(page, preview.request.attemptId);
  assert.equal(record((await view(owner))["visibility"])["current"], false, "historical receipt lookup reopened serving");
  await page.getByRole("button", { name: "Reconcile visibility", exact: true }).click();
  const debt = await eventually("original incomplete native cleanup is durably visible", () => bootstrapAsset(owner), value => value["originalCleanup"] !== null);
  assert.equal(record(debt["originalCleanup"])["complete"], false); assert.ok((await nativeDescriptors(owner.native.pid, path)).length > 0);
  await refresh(page); assert.match(string(await page.locator("#acquisitions").textContent()), /original cleanup: incomplete · current cleanup: debt retained/u);
  await readUseful(page, formatted(input, "marked"));
  await page.getByRole("button", { name: "Retry owned cleanup", exact: true }).click();
  const recovered = await eventually("actual retained asset cleanup completed", () => bootstrapAsset(owner), value => value["disposition"] === "disposed");
  assert.deepEqual(recovered["originalCleanup"], debt["originalCleanup"]); assert.equal(record(recovered["currentCleanup"])["complete"], true);
  await releasedAsset(owner, identity, path); await refresh(page);
  assert.match(string(await page.locator("#acquisitions").textContent()), /original cleanup: incomplete · current cleanup: complete/u);
  assert.deepEqual(await originalReceipt(page, preview.request.attemptId), receipt); await unchangedData(setup, page);
  await closeDesktop(session); await owner.finish();
  return { preview, receipt, originalCleanup: debt["originalCleanup"], currentCleanup: recovered["currentCleanup"], actualAssetReleased: true };
}

export async function desktopRecoveryClose(campaign: Campaign, native: DesktopCampaign, input: InstalledCaseInputs): Promise<unknown> {
  const setup = await seedDesktop(campaign, native, input, "desktop-close-join"); const owner = await bootDesktopHost(campaign, setup);
  const { session, page } = await startDesktop(native, setup); await readUseful(page, formatted(input, "plain"));
  await owner.call("pause", { kind: "control", phase: "after-lookup", name: "desktop-original-recovery" });
  await page.getByRole("button", { name: "Reconcile visibility", exact: true }).click();
  await owner.event("barrier", { name: "control/after-lookup" });
  const closing = owner.call("close"); await owner.event("close-finalizing");
  assert.equal(record(await owner.call("inspect"))["phase"], "finalizing");
  await owner.call("release", { name: "desktop-original-recovery" });
  const joined = await owner.finish(closing); const exit = await closeDesktop(session);
  assert.deepEqual(joined["issues"], []); assert.equal(record(joined["management"])["connections"], 0);
  await unchangedData(setup); return { originalRecoveryJoined: true, joined, exit };
}
