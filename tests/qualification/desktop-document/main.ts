import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { pathToFileURL } from "node:url";
import { app, BrowserWindow, ipcMain, type IpcMainInvokeEvent } from "electron";
import { parseManagementCall, parseManagementEndpoint, type ManagementCall } from "../postgres-authority/management-wire.ts";
import { identifier, record, string } from "../postgres-authority/protocol.ts";
import { ManagementClient } from "./management-client.ts";

const channel = "lmu-document-management/v1";
// A custom Electron executable keeps Playwright's inspector switches in argv.
// Bind the sole positional configuration to this exact entry, not a fixed index.
const entry = process.argv.indexOf(import.meta.filename);
assert.ok(entry > 0 && process.argv.lastIndexOf(import.meta.filename) === entry);
const launchArguments = process.argv.slice(entry + 1); assert.equal(launchArguments.length, 1);
const configPath = launchArguments[0]; assert.ok(configPath !== undefined && isAbsolute(configPath));
const bytes = readFileSync(configPath); assert.ok(bytes.length <= 4096);
const config = record(JSON.parse(bytes.toString("utf8")));
assert.deepEqual(Object.keys(config).toSorted(), ["domainId", "endpoint", "userData", "version"]); assert.equal(config["version"], 1);
const domain = identifier(config["domainId"]); const userData = string(config["userData"]); assert.equal(isAbsolute(userData), true);
mkdirSync(userData, { recursive: true, mode: 0o700 }); app.setPath("userData", userData);
const client = new ManagementClient(parseManagementEndpoint(config["endpoint"]), domain);
const index = join(import.meta.dirname, "index.html"); const approved = new URL(pathToFileURL(index)); approved.searchParams.set("domain", domain);
const url = approved.href; const preload = join(import.meta.dirname, "preload.cjs");
assert.equal(process.argv.some(value => value === "--no-sandbox" || value === "--disable-setuid-sandbox"), false);
assert.equal(app.commandLine.hasSwitch("no-sandbox") || app.commandLine.hasSwitch("disable-setuid-sandbox"), false);
let window: BrowserWindow | undefined; let closing = false; let closeSettled = false;

function authorized(event: IpcMainInvokeEvent): boolean {
  return !closing && window !== undefined && !window.isDestroyed() && event.sender === window.webContents
    && event.senderFrame === window.webContents.mainFrame && event.senderFrame.url === url;
}
ipcMain.handle(channel, async (event: IpcMainInvokeEvent, input: unknown): Promise<unknown> => {
  if (!authorized(event)) { return { status: "refused", reason: "unapproved-desktop-sender" }; }
  let call: ManagementCall;
  try { call = parseManagementCall(input); }
  catch { return { status: "refused", reason: "invalid-desktop-command" }; }
  try {
    const original = await client.request(call);
    return authorized(event) ? original : { status: "unavailable", reason: "retired-desktop-frame" };
  } catch { return { status: "unknown", reason: "original-owner-observation-required" }; }
});
async function openWindow(): Promise<void> {
  if (closing || window !== undefined) { return; }
  const current = new BrowserWindow({ width: 1060, height: 820, title: "Document modules — native reference",
    webPreferences: { preload, sandbox: true, contextIsolation: true, nodeIntegration: false, nodeIntegrationInSubFrames: false,
      webSecurity: true, webviewTag: false } });
  window = current;
  current.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  current.webContents.on("will-navigate", event => { event.preventDefault(); });
  current.webContents.session.setPermissionRequestHandler((_contents, _permission, callback) => { callback(false); });
  current.webContents.session.setPermissionCheckHandler(() => false);
  current.once("closed", () => { if (window === current) { window = undefined; } });
  await current.loadFile(index, { query: { domain } });
}
const activate = () => { void openWindow().catch(() => { app.exit(1); }); };
app.on("activate", activate);
// Closing the view does not replace or stop the canonical Host.
app.on("window-all-closed", () => {});
async function closeClient(): Promise<void> {
  await client.close();
  const line = JSON.stringify({ type: "desktop-client-closed", ...client.inspect(), receiverRemoved: true }) + "\n";
  await new Promise<void>((resolve, reject) => { process.stdout.write(line, cause => { if (cause) { reject(cause); } else { resolve(); } }); });
  closeSettled = true; app.quit();
}
app.on("before-quit", event => {
  if (closeSettled) { return; }
  event.preventDefault(); if (closing) { return; }
  closing = true; ipcMain.removeHandler(channel); app.removeListener("activate", activate);
  void closeClient().catch(() => { app.exit(1); });
});
// Electron waits for the ESM entry to settle before emitting ready. Register
// readiness without awaiting it at module scope; all pre-ready hooks above stay synchronous.
void app.whenReady().then(() => {
  process.stdout.write(JSON.stringify({ type: "desktop-ready", pid: process.pid, electron: process.versions.electron,
    chromium: process.versions.chrome, node: process.versions.node, sandboxBypass: false }) + "\n");
  return openWindow();
}).catch((cause: unknown) => { process.stderr.write(String(cause) + "\n"); app.exit(1); });
