import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { ManagementClient } from "../qualification/desktop-document/management-client.ts";
import type { InstalledCaseInputs } from "../qualification/postgres-authority/installed-lifecycle-cases.ts";
import { parseUpdatePreview } from "../qualification/postgres-authority/management.ts";
import { record } from "../qualification/postgres-authority/protocol.ts";
import { originalIntent, state, update, type Campaign } from "../qualification/postgres-authority/scenario-support.ts";
import { digest } from "./pack-operation.ts";
import { desktopCustomView } from "./desktop-custom-view-case.ts";
import { bootDesktopHost, closeDesktop, formatted, originalManagement, readUseful, refresh, reviewed,
  seedDesktop, startDesktop, type DesktopCampaign } from "./desktop-support.ts";

async function disabledPreview(campaign: Campaign, native: DesktopCampaign, input: InstalledCaseInputs) {
  const setup = await seedDesktop(campaign, native, input, "desktop-disabled-preview"); const owner = await bootDesktopHost(campaign, setup);
  const { session, page } = await startDesktop(native, setup); await readUseful(page, formatted(input, "plain"));
  const preview = parseUpdatePreview((await reviewed(page, "B"))["preview"]);
  const disable = await originalManagement(owner, "independent-disable", { action: "disable" });
  assert.equal(record(await owner.call("manage", { request: disable }))["status"], "applied");
  const before = await owner.call("installed");
  await page.getByRole("button", { name: "Apply reviewed update", exact: true }).click();
  await page.locator("#status").filter({ hasText: /^refused: disabled$/u }).waitFor();
  assert.equal(await originalIntent(campaign.connection, setup.domain, preview.request.attemptId), null);
  assert.deepEqual(await owner.call("installed"), before, "disabled reviewed apply acquired or evaluated a candidate");
  await closeDesktop(session); await owner.finish(); return { preview, disable, noAdditionalAcquisitionOrEvaluation: true };
}
export async function desktopStalePreview(campaign: Campaign, native: DesktopCampaign, input: InstalledCaseInputs): Promise<unknown> {
  const setup = await seedDesktop(campaign, native, input, "desktop-stale-preview"); const owner = await bootDesktopHost(campaign, setup);
  const { session, page } = await startDesktop(native, setup); await readUseful(page, formatted(input, "plain"));
  const preview = parseUpdatePreview((await reviewed(page, "B"))["preview"]);
  const competing = await update(owner, "independent-B", "B"); const before = await owner.call("installed");
  await page.getByRole("button", { name: "Apply reviewed update", exact: true }).click();
  await page.locator("#status").filter({ hasText: /^refused: stale-basis$/u }).waitFor();
  assert.equal(await originalIntent(campaign.connection, setup.domain, preview.request.attemptId), null);
  assert.deepEqual(await owner.call("installed"), before, "stale UI preview acquired or evaluated a candidate");
  await refresh(page); await readUseful(page, formatted(input, "marked")); await closeDesktop(session); await owner.finish();
  return { preview, competing, noRefreshedBaseline: true, noAdditionalAcquisitionOrEvaluation: true,
    currentPermission: await disabledPreview(campaign, native, input) };
}

async function receiverOracle(campaign: Campaign, native: DesktopCampaign, input: InstalledCaseInputs, domain: string) {
  const setup = await seedDesktop(campaign, native, input, domain); const owner = await bootDesktopHost(campaign, setup);
  const { session, page } = await startDesktop(native, setup); await readUseful(page, formatted(input, "plain"));
  const failures: unknown[] = []; let primary: unknown; let reply: unknown; let forbiddenEffect = false;
  const request = await originalManagement(owner, "foreign-window-disable", { action: "disable" });
  try {
    assert.deepEqual(await page.evaluate(() => window.documentManagement.request({ action: "close" })),
      { status: "refused", reason: "invalid-desktop-command" });
    const preview = parseUpdatePreview((await reviewed(page, "B"))["preview"]); const originalInventory = await owner.call("installed");
    assert.deepEqual(await page.evaluate(original => window.documentManagement.request({ action: "apply", preview: { ...original, version: 2 } }), preview),
      { status: "refused", reason: "invalid-desktop-command" });
    assert.equal(await originalIntent(campaign.connection, domain, preview.request.attemptId), null);
    assert.deepEqual(await owner.call("installed"), originalInventory);
    for (const [endpoint, target] of [
      [{ ...setup.endpoint, credential: "0".repeat(64) }, domain], [setup.endpoint, domain + "-foreign"],
    ] as const) {
      const unapproved = new ManagementClient(endpoint, target);
      try { assert.deepEqual(await unapproved.request({ action: "manage", request }), { status: "refused", reason: "invalid-or-unauthorized-management-request" }); }
      finally { await unapproved.close(); }
    }
    const before = await owner.call("installed");
    const foreignWindow = session.application.waitForEvent("window");
    await session.application.evaluate(async ({ BrowserWindow }, configuration) => {
      const foreign = new BrowserWindow({ show: false, webPreferences: { preload: configuration.preload, sandbox: true,
        contextIsolation: true, nodeIntegration: false, nodeIntegrationInSubFrames: false, webSecurity: true } });
      await foreign.loadURL(configuration.url);
    }, { preload: native.fixture.preload, url: page.url() });
    const foreign = await foreignWindow; await foreign.waitForFunction(() => typeof window.documentManagement === "object");
    assert.equal(await foreign.evaluate(() => window.documentManagement.sandboxed), true);
    reply = await foreign.evaluate(original => window.documentManagement.request({ action: "manage", request: original }), request);
    const canonical = await state(campaign.connection, domain); forbiddenEffect = !canonical.enabled;
    // The mutant must actually reach a forbidden canonical mutation. A parser,
    // launch or IPC setup failure cannot satisfy this independent oracle.
    assert.equal(canonical.enabled, true, "desktop.unapproved-sender-mutated-canonical-state");
    assert.deepEqual(reply, { status: "refused", reason: "unapproved-desktop-sender" });
    assert.equal(await originalIntent(campaign.connection, domain, request.attemptId), null);
    assert.deepEqual(await owner.call("installed"), before);
  } catch (cause) { primary = cause; }
  for (const cleanup of [() => closeDesktop(session), () => owner.finish()]) {
    try { await cleanup(); } catch (cause) { failures.push(cause); }
  }
  if (failures.length > 0) { throw new AggregateError([...(primary === undefined ? [] : [primary]), ...failures], "receiver oracle and native cleanup failed", { cause: failures[0] }); }
  return { primary, evidence: { request, reply, forbiddenEffect, exactOriginButUnapprovedWebContents: true } };
}
export async function desktopReceiver(campaign: Campaign, native: DesktopCampaign, input: InstalledCaseInputs): Promise<unknown> {
  const result = await receiverOracle(campaign, native, input, "desktop-receiver");
  if (result.primary !== undefined) {
    if (result.primary instanceof Error) { throw result.primary; }
    throw new Error("native receiver oracle threw a non-Error value", { cause: result.primary });
  }
  return { ...result.evidence, customView: await desktopCustomView(campaign, native, input) };
}
export async function desktopReceiverMutant(campaign: Campaign, native: DesktopCampaign, input: InstalledCaseInputs): Promise<unknown> {
  const original = await readFile(native.fixture.script); const source = original.toString("utf8"); const before = "if (!authorized(event))";
  assert.equal(source.split(before).length, 2, "one actual native receiver admission check");
  const changed = source.replace(before, "if (false)"); const failures: unknown[] = [];
  let result: Awaited<ReturnType<typeof receiverOracle>> | undefined;
  try { await writeFile(native.fixture.script, changed); result = await receiverOracle(campaign, native, input, "desktop-sender-mutant"); }
  catch (cause) { failures.push(cause); }
  try { await writeFile(native.fixture.script, original); assert.deepEqual(await readFile(native.fixture.script), original); }
  catch (cause) { failures.push(cause); }
  if (failures.length > 0) { throw new AggregateError(failures, "native receiver control and exact emitted restoration failed", { cause: failures[0] }); }
  assert.ok(result?.primary instanceof assert.AssertionError); assert.match(result.primary.message, /desktop\.unapproved-sender-mutated-canonical-state/u);
  assert.equal(result.primary.actual, false); assert.equal(result.primary.expected, true); assert.equal(result.evidence.forbiddenEffect, true);
  return { ...result.evidence, firstError: result.primary.message, originalSha256: digest(original), mutatedSha256: digest(changed), restored: true };
}
