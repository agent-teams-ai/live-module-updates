import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { _electron, type ElectronApplication, type Page } from "playwright";
import type { InstallationSelection, ManagementRequest } from "../qualification/postgres-authority/installed-contract.ts";
import type { InstalledCaseInputs } from "../qualification/postgres-authority/installed-lifecycle-cases.ts";
import type { ManagementEndpoint } from "../qualification/postgres-authority/management-wire.ts";
import { parseState, record, string, type InstalledHostConfig } from "../qualification/postgres-authority/protocol.ts";
import { eventually, launch, processState, type Campaign, type HostClient } from "../qualification/postgres-authority/scenario-support.ts";
import type { prepareDesktopFixture } from "./desktop-package-fixture.ts";

export type DesktopFixture = Awaited<ReturnType<typeof prepareDesktopFixture>>;
export interface DesktopSession {
  readonly application: ElectronApplication;
  readonly pid: number;
  readonly exited: Promise<{ readonly code: number | null; readonly signal: NodeJS.Signals | null }>;
  readonly output: () => string;
  readonly observation: () => unknown;
}
export interface DesktopCampaign {
  readonly fixture: DesktopFixture;
  readonly directory: string;
  readonly destination: string;
  readonly sessions: DesktopSession[];
  unresolvedLaunches: number;
}
export interface DesktopSetup {
  readonly domain: string;
  readonly installed: InstalledHostConfig;
  readonly documentBytes: Buffer;
  readonly endpoint: ManagementEndpoint;
  readonly configPath: string;
}
export function records(value: unknown): readonly Record<string, unknown>[] { assert.ok(Array.isArray(value)); return value.map(record); }
export const personalDraft = "Unsent draft — keep this across module updates 🌿";
const document = { revision: 9, text: "  user-owned native document\n第二行" };
export function formatted(input: InstalledCaseInputs, variant: "plain" | "marked"): string {
  return variant === "plain" ? input.notes.plain + "\nDocument r9\n" + document.text : input.notes.marked + "\n[Document r9]\n> " + document.text;
}
export async function originalManagement(owner: HostClient, attemptId: string, action: { readonly action: "disable" }
  | { readonly action: "remove"; readonly sourceIds: readonly string[] }): Promise<ManagementRequest> {
  const state = parseState(record(await owner.call("inspect"))["state"]);
  return { domainId: state.domainId, attemptId, expectedHead: state.head, basis: state.basis, ...action };
}
async function install(owner: HostClient, selection: InstallationSelection): Promise<void> {
  const state = parseState(record(await owner.call("inspect"))["state"]);
  const request: ManagementRequest = { domainId: state.domainId, attemptId: "install/" + selection.generation,
    expectedHead: state.head, basis: state.basis, action: "install", installation: selection };
  const receipt = record(await owner.call("manage", { request })); assert.equal(receipt["status"], "applied");
}
export async function seedDesktop(campaign: Campaign, native: DesktopCampaign, input: InstalledCaseInputs, domain: string, installSuccessor = true): Promise<DesktopSetup> {
  const directory = join(campaign.directory, domain); await mkdir(directory, { recursive: true, mode: 0o700 });
  const stagingRoot = join(directory, "verified"); await mkdir(stagingRoot, { mode: 0o700 });
  const documentPath = join(directory, "document.json"); const documentBytes = Buffer.from(JSON.stringify(document) + "\n");
  await writeFile(documentPath, documentBytes, { flag: "wx", mode: 0o600 });
  const installed = { ...input.config, document: documentPath, stagingRoot };
  const cold = await launch(campaign, domain, { installed }); assert.equal((await cold.ready()).enabled, false);
  await install(cold, { artifactId: "artifact/A", sourceId: "source/A", generation: "A", reference: input.artifacts.plain });
  if (installSuccessor) {
    await install(cold, { artifactId: "artifact/B", sourceId: "source/B", generation: "B", reference: input.artifacts.marked });
  }
  const state = parseState(record(await cold.call("inspect"))["state"]);
  assert.equal(record(await cold.call("manage", { request: { domainId: domain, attemptId: "enable/A", expectedHead: state.head,
    basis: state.basis, action: "enable", sourceId: "source/A" } }))["status"], "applied");
  assert.equal(record(await cold.call("installed"))["evaluations"], 0); await cold.finish();
  return configureDesktop(campaign, native, { domain, installed, documentBytes });
}
/** The native UI observes an existing installed owner; it never creates another authority. */
export async function configureDesktop(campaign: Campaign, native: DesktopCampaign,
  existing: Pick<DesktopSetup, "domain" | "installed" | "documentBytes">): Promise<DesktopSetup> {
  const directory = join(campaign.directory, existing.domain);
  const endpoint = { path: join(native.directory, existing.domain + ".sock"), credential: randomBytes(32).toString("hex") };
  assert.ok(Buffer.byteLength(endpoint.path) <= 100);
  const configPath = join(directory, "desktop.json");
  await writeFile(configPath, JSON.stringify({ version: 1, domainId: existing.domain, endpoint, userData: join(directory, "view-state") }), { mode: 0o600 });
  return { ...existing, endpoint, configPath };
}
export async function bootDesktopHost(campaign: Campaign, setup: DesktopSetup, incompleteInitialRelease = false): Promise<HostClient> {
  const owner = await launch(campaign, setup.domain, { installed: setup.installed, management: setup.endpoint, incompleteInitialRelease });
  await owner.ready(); return owner;
}
export async function startDesktop(native: DesktopCampaign, setup: DesktopSetup): Promise<{ readonly session: DesktopSession; readonly page: Page }> {
  assert.equal(native.fixture.native.evidence.sandboxOwnerUid, 0); assert.equal(native.fixture.native.evidence.sandboxMode, 0o4755);
  native.unresolvedLaunches += 1;
  const application = await _electron.launch({ executablePath: native.fixture.native.executablePath, chromiumSandbox: true,
    args: [native.fixture.script, setup.configPath], timeout: 30_000,
    env: Object.fromEntries(Object.entries(process.env).filter((entry): entry is [string, string] => entry[0] !== "ELECTRON_RUN_AS_NODE" && entry[1] !== undefined)) });
  const child = application.process(); const pid = child.pid; assert.ok(pid !== undefined);
  const ended = Promise.withResolvers<{ code: number | null; signal: NodeJS.Signals | null }>();
  if (child.exitCode !== null || child.signalCode !== null) { ended.resolve({ code: child.exitCode, signal: child.signalCode }); }
  else { child.once("close", (code, signal) => { ended.resolve({ code, signal }); }); }
  let stdout = Buffer.alloc(0); let stderr = Buffer.alloc(0); let truncated = false;
  const capture = (stream: "stdout" | "stderr", chunk: Buffer) => {
    const previous = stream === "stdout" ? stdout : stderr; const remaining = 64 * 1024 - previous.length;
    truncated ||= chunk.length > remaining; const next = Buffer.concat([previous, chunk.subarray(0, remaining)]);
    if (stream === "stdout") { stdout = next; } else { stderr = next; }
  };
  child.stdout?.on("data", (chunk: Buffer) => { capture("stdout", chunk); });
  child.stderr?.on("data", (chunk: Buffer) => { capture("stderr", chunk); });
  let runtime: unknown = null; let sandboxed: boolean | null = null; let originalExit: unknown = null;
  void ended.promise.then(value => { originalExit = value; return null; });
  const session: DesktopSession = { application, pid, exited: ended.promise, output: () => stdout.toString("utf8"),
    observation: () => ({ pid, runtime, sandboxed, originalExit, stdout: stdout.toString("utf8"), stderr: stderr.toString("utf8"), truncated }) };
  native.sessions.push(session); native.unresolvedLaunches -= 1;
  const actual = await application.evaluate(({ app, BrowserWindow }) => ({ argv: process.argv, electron: process.versions.electron,
    node: process.versions.node, chromium: process.versions.chrome, pid: process.pid,
    initialAppReady: app.isReady(), initialWindowCount: BrowserWindow.getAllWindows().length }));
  runtime = actual;
  assert.equal(actual.pid, pid); assert.equal(actual.electron, native.fixture.native.evidence.version);
  assert.equal(actual.node, native.fixture.native.evidence.expectedNode); assert.equal(actual.chromium, native.fixture.native.evidence.expectedChromium);
  assert.equal(actual.argv.some(value => value === "--no-sandbox" || value === "--disable-setuid-sandbox"), false);
  const page = await application.firstWindow(); await page.getByText("Canonical facts refreshed", { exact: true }).waitFor();
  sandboxed = await page.evaluate(() => window.documentManagement.sandboxed); assert.equal(sandboxed, true);
  return { session, page };
}
export async function closeDesktop(session: DesktopSession): Promise<unknown> {
  await session.application.close(); const exited = await session.exited; assert.deepEqual(exited, { code: 0, signal: null });
  const lines = session.output().trim().split("\n").filter(line => line.startsWith("{"));
  const closed = lines.map(line => record(JSON.parse(line))).find(row => row["type"] === "desktop-client-closed");
  assert.deepEqual(closed, { type: "desktop-client-closed", closed: true, connections: 0, receiverRemoved: true });
  return { pid: session.pid, exited, client: closed };
}
export async function joinDesktop(native: DesktopCampaign | undefined): Promise<boolean> {
  if (native === undefined) { return true; }
  const outcomes = await Promise.allSettled(native.sessions.map(async session => {
    const current = await processState(session.pid);
    if (!["gone", "Z", "X"].includes(current)) { await session.application.close(); }
    await session.exited;
    await eventually("Electron main process exited", () => processState(session.pid), value => ["gone", "Z", "X"].includes(value));
  }));
  const failures: unknown[] = [];
  for (const outcome of outcomes) { if (outcome.status === "rejected") { failures.push(outcome.reason); } }
  if (native.unresolvedLaunches > 0) { failures.push(new Error("an Electron constructor failed without returning its native handle")); }
  try {
    await writeFile(join(native.destination, "desktop-processes.json"), JSON.stringify({ custodyJoined: failures.length === 0,
      unresolvedLaunches: native.unresolvedLaunches, sessions: native.sessions.map(session => session.observation()) }, null, 2) + "\n");
  } catch (observation) { failures.push(observation); }
  if (failures.length > 0) { throw new AggregateError(failures, "original native Desktop custody remains unresolved"); }
  return true;
}
export async function refresh(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Refresh facts", exact: true }).click();
  await page.getByText("Canonical facts refreshed", { exact: true }).waitFor();
}
export async function readUseful(page: Page, expected: string): Promise<void> {
  await page.getByRole("button", { name: "Read document", exact: true }).click();
  await eventually("actual native useful document", () => page.locator("#useful").textContent(), value => value === expected);
}
export async function reviewed(page: Page, generation: string) {
  await page.getByLabel("Installed revision", { exact: true }).selectOption(generation);
  await page.getByRole("button", { name: "Review update", exact: true }).click();
  await page.locator("#status").filter({ hasText: /^ready$/u }).waitFor();
  const result = record(JSON.parse(string(await page.locator("#review").textContent()))); assert.equal(result["status"], "ready"); return result;
}
export async function unchangedData(setup: DesktopSetup, page?: Page): Promise<void> {
  assert.deepEqual(await readFile(setup.installed.document), setup.documentBytes);
  if (page !== undefined) { assert.equal(await page.getByLabel("Draft notes", { exact: true }).inputValue(), personalDraft); }
}

export async function originalReceipt(page: Page, attempt: string) {
  await page.locator("#operations li").filter({ hasText: attempt }).getByRole("button", { name: "Original receipt", exact: true }).click();
  await page.locator("#status").filter({ hasText: /^known$/u }).waitFor();
  const observed = record(JSON.parse(string(await page.locator("#receipt").textContent()))); assert.equal(observed["attemptId"], attempt); return observed;
}
