import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { prepareBrowserHostFixture } from "./browser-host-fixture.ts";
import { runBrowserHostCases } from "./browser-host-cases.ts";

await test("installed Browser Host preserves native IDB commits, Web Locks and persistent-profile restart", { timeout: 180_000 }, async context => {
  const fixture = await prepareBrowserHostFixture();
  try {
    const result = await runBrowserHostCases(fixture);
    assert.equal(result.complete, true);
    assert.deepEqual(result.rows.map(row => row.name).toSorted(), [
      "required-persistence-refuses-and-best-effort-is-explicit",
      "held-A-overlaps-useful-B-and-exact-native-listener-release",
      "failed-C-cleans-original-owner-and-preserves-B-receipt",
      "same-domain-contender-refused-independent-domain-remains-useful",
      "cleanup-debt-retains-native-Web-Lock-until-original-retry",
      "failed-initial-readiness-retains-bootstrap-custody-and-lock",
      "close-during-boot-joins-original-preparation-and-refuses-reattach",
      "realm-destruction-reconstructs-B-without-replaying-interrupted-C",
      "durable-attempt-and-generation-identities-refuse-reuse-with-spare-capacity",
      "persistent-profile-browser-restart-preserves-B-disable-and-lifetime-bytes",
      "missing-reopen-refuses-create-never-overwrites-immutable-domain",
      "finite-original-count-remains-full-after-native-reopen",
      "finite-byte-budget-refuses-before-native-preparation",
      "native-reservation-terminal-completion-precedes-user-preparation",
      "successful-native-put-followed-by-abort-is-never-publication",
      "older-native-readback-cannot-undo-newer-disable-basis-or-mutation-token",
      "aborted-native-schema-upgrade-reconnects-existing-bytes-without-readmission",
      "committed-versionchange-seals-every-owner-and-retains-real-cleanup-claims",
      "versionchange-refuses-late-acquisition-without-losing-created-history",
      "versionchange-refuses-late-attachment-and-retains-bootstrap-custody",
      "versionchange-seals-all-sessions-sharing-one-store",
      "required-persistence-observes-real-browser-storage-grant",
    ].toSorted());
    await writeFile(join(fixture.destination, "native-results.json"), JSON.stringify({ ...fixture.identities, ...result }, null, 2) + "\n");
    context.diagnostic("Installed ./browser and ordinary root: strict DOM declarations, no ORM peers, native IDB/Web Locks, original DOM custody and real persistent-profile restart passed.");
  } finally { await fixture.close(); }
});
