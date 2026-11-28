import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { startPostgres, sql, type PostgresCluster } from "../qualification/postgres-authority/infrastructure.ts";
import { runCampaign, type EvidenceRow } from "../qualification/postgres-authority/scenarios.ts";
import { eventually, processState, type Campaign } from "../qualification/postgres-authority/scenario-support.ts";
import { digest, root } from "./pack-operation.ts";
import { preparePostgresFixture } from "./postgres-package-fixture.ts";

async function reportCampaignFailure(fixture: Awaited<ReturnType<typeof preparePostgresFixture>>, failures: unknown[],
  custody: { readonly released: boolean; readonly removed: boolean; readonly stopped: boolean; readonly clusterDirectory: string | undefined }): Promise<never> {
  try {
    await writeFile(join(fixture.destination, "cleanup-failures.json"), JSON.stringify({ complete: false, returnedCustodyReleased: custody.released,
      retainedConsumer: custody.removed ? null : fixture.temporary,
      retainedPostgres: custody.clusterDirectory === undefined ? "see native startup owner diagnostic" : custody.stopped ? null : custody.clusterDirectory,
      failures: failures.map(cause => cause instanceof Error ? cause.stack ?? cause.message : String(cause)) }, null, 2) + "\n");
  } catch (observation) { failures.push(observation); }
  if (failures.length === 1) { throw failures[0]; }
  throw new AggregateError(failures, "native PostgreSQL qualification and/or cleanup failed");
}

async function settleCampaign(fixture: Awaited<ReturnType<typeof preparePostgresFixture>>, cluster: PostgresCluster | undefined,
  campaign: Campaign | undefined, failures: unknown[]): Promise<void> {
  // Every native owner is attempted even after a prior join failure. Preserve
  // the primary error and each cleanup failure; never erase a stable lock inode
  // while any of its real owners or orphan SQL clients may still exist.
  const owners = await Promise.allSettled(campaign?.owners.map(owner => owner.terminate()) ?? []);
  for (const outcome of owners) { if (outcome.status === "rejected") { failures.push(outcome.reason); } }
  let stopped = cluster === undefined;
  try { await cluster?.close(); stopped = true; } catch (cause) { failures.push(cause); }
  const clients = await Promise.allSettled([...(campaign?.orphanClients ?? [])].map(pid =>
    eventually("orphan client exited after actual PostgreSQL stop", () => processState(pid), value => ["gone", "Z", "X"].includes(value))));
  for (const outcome of clients) { if (outcome.status === "rejected") { failures.push(outcome.reason); } }
  const released = stopped && owners.every(outcome => outcome.status === "fulfilled") && clients.every(outcome => outcome.status === "fulfilled");
  let removed = false;
  if (released) { try { await fixture.dispose(); removed = true; } catch (cause) { failures.push(cause); } }
  else { failures.push(new Error("native custody requires recovery; retained consumer " + fixture.temporary + "; PostgreSQL " + (cluster?.directory ?? "see native startup diagnostic"))); }
  if (failures.length > 0) { await reportCampaignFailure(fixture, failures, { released, removed, stopped, clusterDirectory: cluster?.directory }); }

}

await test("installed LMU with actual PostgreSQL authority, native exclusion and crash reconstruction", { timeout: 180_000 }, async context => {
  const fixture = await preparePostgresFixture();
  let cluster: PostgresCluster | undefined;
  let campaign: Campaign | undefined;
  let rows: readonly EvidenceRow[] = [];
  const failures: unknown[] = [];
  try {
    await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: false, rows: [] }) + "\n");
    cluster = await startPostgres();
    const schema = await readFile(join(root, "tests/qualification/postgres-authority/schema.sql"), "utf8");
    await sql(cluster.connection, schema);
    const sources: Record<string, string> = { "schema.sql": digest(schema) };
    for (const path of ["tests/qualification/postgres-authority/scenarios.ts", "tests/qualification/postgres-authority/renewal-scenarios.ts", "tests/qualification/postgres-authority/scenario-support.ts", "tests/module/postgres-authority-e2e.test.ts", "tests/module/postgres-package-fixture.ts"]) {
      sources[path] = digest(await readFile(join(root, path)));
    }
    await writeFile(join(fixture.destination, "native-identities.json"), JSON.stringify({ ...fixture.identities,
      postgres: cluster.versions, flock: execFileSync("flock", ["--version"], { encoding: "utf8" }).trim(), sources,
      profile: "single Linux host, stable flock inode, cooperative pure documents, canonical PostgreSQL sole-writer authority" }, null, 2) + "\n");
    campaign = { connection: cluster.connection, directory: join(fixture.temporary, "owners"), script: fixture.script, owners: [], orphanClients: new Set() };
    rows = await runCampaign(campaign, async progress => {
      context.diagnostic(progress.at(-1)?.name ?? "native campaign");
      await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: false, rows: progress }, null, 2) + "\n");
    });
    assert.equal(rows.filter(row => row.outcome === "passed").length, 17);
    assert.equal(rows.filter(row => row.outcome === "rejected").length, 3);
    assert.equal(campaign.orphanClients.size, 0, "a deliberately orphaned native SQL client is still unsettled");
    await writeFile(join(fixture.destination, "postgres-server.log"), await cluster.log());
  } catch (cause) {
    failures.push(cause);
    const detail = cause instanceof Error ? cause.stack ?? cause.message : String(cause);
    try {
      await writeFile(join(fixture.destination, "failure.txt"), detail + "\n" + (campaign?.owners.map(owner => owner.native.stderr()).join("\n") ?? ""));
      if (cluster) { await writeFile(join(fixture.destination, "postgres-server.log"), await cluster.log()); }
    } catch (observation) { failures.push(observation); }
  }
  await settleCampaign(fixture, cluster, campaign, failures);
  // A passing manifest includes the actual native teardown, not only assertions
  // that ran before a possibly failed close/stop operation.
  await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: true, publicAuthorityLaws: 8, rows }, null, 2) + "\n");
});
