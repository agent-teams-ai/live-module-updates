import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { isAbsolute } from "node:path";
import { app, session } from "electron";

/** Shared native profile and narrow storage permission for the test-owned origin. */
export function configureBrowserHostProfile(userData: string, partition: string, origin: string) {
  assert.ok(isAbsolute(userData));
  assert.ok(/^persist:[a-z-]+$/u.test(partition));
  assert.ok(new URL(origin).origin === origin && new URL(origin).protocol === "https:");
  mkdirSync(userData, { recursive: true, mode: 0o700 }); app.setPath("userData", userData);
  assert.equal(app.commandLine.hasSwitch("no-sandbox") || app.commandLine.hasSwitch("disable-setuid-sandbox"), false);
  app.on("window-all-closed", () => {});
  function allowStorage(kind: "check" | "request", permission: string, requestedUrl: string): boolean {
    // Electron's check callback serializes GURL.spec(), not JavaScript URL.origin.
    const allowed = permission === "persistent-storage" && URL.canParse(requestedUrl) && new URL(requestedUrl).origin === origin;
    process.stdout.write(JSON.stringify({ type: "native-permission", kind, permission, requestedUrl, allowed }) + "\n");
    return allowed;
  }
  return app.whenReady().then(() => {
    const selected = session.fromPartition(partition);
    selected.setPermissionCheckHandler((_contents, permission, requestingOrigin) => allowStorage("check", permission, requestingOrigin));
    selected.setPermissionRequestHandler((_contents, permission, callback, details) => {
      callback(allowStorage("request", permission, details.requestingUrl));
    });
    return selected;
  });
}
