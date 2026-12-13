import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { prepareBrowserHostFixture } from "./browser-host-fixture.ts";
import { browserHostExpectedCases, runBrowserHostCases } from "./browser-host-cases.ts";

await test("installed Browser Host preserves native IDB commits, Web Locks and persistent-profile restart", { timeout: 180_000 }, async context => {
  const fixture = await prepareBrowserHostFixture();
  try {
    const result = await runBrowserHostCases(fixture);
    assert.equal(result.complete, true);
    assert.deepEqual(result.rows.map(row => row.name).toSorted(), browserHostExpectedCases.toSorted());
    await writeFile(join(fixture.destination, "native-results.json"), JSON.stringify({ ...fixture.identities, ...result }, null, 2) + "\n");
    context.diagnostic("Installed ./browser and ordinary root: strict DOM declarations, no ORM peers, native IDB/Web Locks, original DOM custody and real persistent-profile restart passed.");
  } finally { await fixture.close(); }
});
