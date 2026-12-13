import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { isAbsolute } from "node:path";
import { app, session } from "electron";

const entry = process.argv.indexOf(import.meta.filename);
assert.ok(entry > 0 && process.argv.lastIndexOf(import.meta.filename) === entry);
const launchArguments = process.argv.slice(entry + 1); assert.equal(launchArguments.length, 3);
const [userData, partition, origin] = launchArguments;
assert.ok(userData !== undefined && isAbsolute(userData));
assert.ok(partition !== undefined && /^persist:[a-z-]+$/u.test(partition));
assert.ok(origin !== undefined && new URL(origin).origin === origin && new URL(origin).protocol === "https:");
mkdirSync(userData, { recursive: true, mode: 0o700 }); app.setPath("userData", userData);
assert.equal(app.commandLine.hasSwitch("no-sandbox") || app.commandLine.hasSwitch("disable-setuid-sandbox"), false);
app.on("window-all-closed", () => {});
function allowStorage(kind: "check" | "request", permission: string, requestedUrl: string): boolean {
  // Electron's check callback serializes GURL.spec(), not JavaScript URL.origin.
  const allowed = permission === "persistent-storage" && URL.canParse(requestedUrl) && new URL(requestedUrl).origin === origin;
  process.stdout.write(JSON.stringify({ type: "native-permission", kind, permission, requestedUrl, allowed }) + "\n");
  return allowed;
}
const configurePermissions = () => {
  const selected = session.fromPartition(partition);
  selected.setPermissionCheckHandler((_contents, permission, requestingOrigin) => allowStorage("check", permission, requestingOrigin));
  selected.setPermissionRequestHandler((_contents, permission, callback, details) => {
    callback(allowStorage("request", permission, details.requestingUrl));
  });
  return null;
};
// The ESM entry must settle before Electron announces ready.
void app.whenReady().then(configurePermissions).catch((cause: unknown) => { process.stderr.write(String(cause) + "\n"); app.exit(1); });
