import assert from "node:assert/strict";
import { existsSync, realpathSync } from "node:fs";
import { isAbsolute } from "node:path";
import { app } from "electron";
import { configureBrowserHostProfile } from "./browser-host-electron-profile.ts";

// Electron's Windows launcher and ESM loader can use different separators
// or drive-letter spelling. Compare the actual existing file, not argv text.
const file = realpathSync(import.meta.filename);
const entries = process.argv.flatMap((value, index) =>
  isAbsolute(value) && existsSync(value) && realpathSync(value) === file ? [index] : []);
assert.equal(entries.length, 1, "exact Electron application entry must appear once");
const entry = entries[0]; assert.ok(entry !== undefined && entry > 0);
const launchArguments = process.argv.slice(entry + 1); assert.equal(launchArguments.length, 3);
const [userData, partition, origin] = launchArguments;
assert.ok(userData !== undefined && partition !== undefined && origin !== undefined);
void configureBrowserHostProfile(userData, partition, origin).catch((cause: unknown) => { process.stderr.write(String(cause) + "\n"); app.exit(1); });
