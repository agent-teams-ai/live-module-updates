import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { startPostgres } from "../qualification/postgres-authority/infrastructure.ts";
import { preparePostgresHostFixture } from "./postgres-host-fixture.ts";
import { runPostgresHostAuthorityCases } from "./postgres-host-authority-cases.ts";
import { runPostgresHostProcessCases } from "./postgres-host-process-cases.ts";
import { object } from "./pack-operation.ts";

function assertPassedCases(rows: unknown, expected: readonly string[]): void {
  assert.ok(Array.isArray(rows));
  const names = rows.map((value: unknown) => {
    const row = object(value);
    assert.equal(row["outcome"], "passed");
    const name = row["name"];
    assert.ok(typeof name === "string");
    return name;
  });
  assert.deepEqual(names.toSorted((left, right) => left.localeCompare(right)), expected.toSorted((left, right) => left.localeCompare(right)));
}

await test("installed PostgreSQL Host preserves durable originals, runtime custody and real process exclusion", { timeout: 180_000 }, async context => {
  const fixture = await preparePostgresHostFixture(["postgres-host-authority-worker.ts", "postgres-host-process-worker.ts"]);
  try {
    const cluster = await startPostgres();
    try {
      const rows = await runPostgresHostAuthorityCases({ fixture, cluster });
      assertPassedCases(rows, [
        "lost-acquisition-keeps-original-owner-and-closed-startup",
        "explicit-create-reopen-never-reinitializes-and-recovers-original-acquisition",
        "recent-history-bounds-durable-and-live-indices-and-refuses-old-intents",
        "recent-history-crash-after-create-compaction-and-publication-preserves-original-installation",
        "recent-history-byte-pressure-evicts-with-free-slots-and-oversized-admission-is-atomic",
        "released-0.4-postgres-installation-upgrades-with-original-schema1-history",
        "released-0.4-reader-refuses-schema2-without-mutation-and-current-host-recovers",
        "lost-commit-ack-exact-replay-at-full-capacity",
        "lost-canonical-readback-close-recovers-before-runtime-join",
        "older-canonical-readback-cannot-undo-newer-disable-or-basis",
        "admitted-old-native-commit-serializes-before-successor-epoch",
        "old-admitted-preparation-cannot-publish-after-recovery-epoch",
        "conditional-publication-rejects-stale-head",
        "conditional-publication-rejects-stale-basis",
        "lost-durable-reservation-never-enters-preparation",
        "finite-byte-budget-refuses-before-native-preparation",
        "reconstruction-rechecks-current-basis-after-native-readiness",
        "maximum-domain-identifier-is-a-valid-durable-key",
        "each-mutation-overrides-role-asynchronous-commit",
      ]);
      await writeFile(join(fixture.destination, "authority-results.json"), JSON.stringify({ rows, versions: cluster.versions }, null, 2) + "\n");
      await runPostgresHostProcessCases({ fixture, cluster });
      const processResults: unknown = JSON.parse(await readFile(join(fixture.destination, "process-results.json"), "utf8"));
      const complete = object(processResults);
      assert.equal(complete["complete"], true);
      assertPassedCases(complete["rows"], [
        "postgres-host-original-A-work-overlaps-useful-B",
        "postgres-host-stopped-owner-excludes-contender",
        "postgres-host-killed-owner-reconstructs-canonical-original",
        "postgres-host-disabled-and-full-history-survive-restart",
        "postgres-host-explicit-cleanup-retry-releases-original-descriptor",
        "postgres-host-failed-initial-attachment-retains-cleanup-custody",
      ]);
      context.diagnostic("Public ./postgres installed with unpatched optional peers; exact strict declaration closure and native authority/process cases passed.");
    } finally {
      try { await writeFile(join(fixture.destination, "postgres.log"), await cluster.log()); }
      finally { await cluster.close(); }
    }
  } finally { await fixture.close(); }
});
