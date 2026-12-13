import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { prepareBrowserHostFixture } from "./browser-host-fixture.ts";
import { runPortableBrowserHostCases } from "./browser-host-cases.ts";

// Explicitly selected by the additional native-platform workflow; ordinary
// Linux full-suite tests continue to exercise the original required-grant path.
const engine = process.env["LMU_BROWSER_ENGINE"];
assert.ok(engine === "firefox" || engine === "webkit");
await test("installed durable Browser Host on " + engine, { timeout: 180_000 }, async () => {
  const fixture = await prepareBrowserHostFixture("browser-host-portable");
  try {
    const result = await runPortableBrowserHostCases(fixture, engine);
    assert.equal(result.complete, true);
    const names = result.rows.map(value => value.name);
    assert.equal(new Set(names).size, 21);
    assert.equal(names.length, 21);
    assert.ok(result.rows.every(value => value.outcome === "passed"));
    assert.ok(names.includes("persistent-profile-browser-restart-preserves-B-disable-and-lifetime-bytes"));
    assert.ok(names.includes("successful-native-put-followed-by-abort-is-never-publication"));
    assert.ok(names.includes("versionchange-seals-all-sessions-sharing-one-store"));
    await writeFile(join(fixture.destination, "native-results.json"), JSON.stringify({ ...fixture.identities, ...result }, null, 2) + "\n");
  } finally { await fixture.close(); }
});
