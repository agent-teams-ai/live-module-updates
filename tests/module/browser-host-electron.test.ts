import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { runBrowserHostElectronCases } from "./browser-host-electron.ts";
import { prepareBrowserHostFixture } from "./browser-host-fixture.ts";
import { object } from "./pack-operation.ts";

await test("installed Browser Host runs in Electron's sandboxed renderer and survives actual app restart", { timeout: 180_000 }, async context => {
  const fixture = await prepareBrowserHostFixture("browser-host-electron");
  try {
    const result = await runBrowserHostElectronCases(fixture); assert.equal(result["complete"], true);
    const rows = result["rows"]; assert.ok(Array.isArray(rows)); assert.ok(rows.every((row: unknown) => object(row)["outcome"] === "passed"));
    const names = rows.map((row: unknown) => { const name = object(row)["name"]; assert.ok(typeof name === "string"); return name; });
    assert.deepEqual(names.toSorted(), [
      "held-A-overlaps-useful-B-and-exact-native-listener-release", "failed-C-cleans-original-owner-and-preserves-B-receipt",
      "same-domain-contender-refused-independent-domain-remains-useful", "cleanup-debt-retains-native-Web-Lock-until-original-retry",
      "realm-destruction-reconstructs-B-without-replaying-interrupted-C", "durable-attempt-and-generation-identities-refuse-reuse-with-spare-capacity",
      "persistent-profile-browser-restart-preserves-B-disable-and-lifetime-bytes",
      "recent-history-crash-after-create-compaction-and-publication-preserves-original-installation",
    ].toSorted());
    await writeFile(join(fixture.destination, "native-results.json"), JSON.stringify({ ...fixture.identities, ...result }, null, 2) + "\n");
    context.diagnostic("Installed ./browser: actual selected Electron 45.5.0 renderer, sandboxed DOM custody, same persistent partition and complete app restart passed.");
  } finally { await fixture.close(); }
});
