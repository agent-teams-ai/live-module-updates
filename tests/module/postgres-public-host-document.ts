import assert from "node:assert/strict";
import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { PostgresCluster } from "../qualification/postgres-authority/infrastructure.ts";
import type { InstalledCaseInputs } from "../qualification/postgres-authority/installed-lifecycle-cases.ts";
import { startOwner } from "../qualification/postgres-authority/process-fixture.ts";
import type { preparePostgresFixture } from "./postgres-package-fixture.ts";
import { compiler, digest, object, root, run } from "./pack-operation.ts";

type Fixture = Awaited<ReturnType<typeof preparePostgresFixture>>;

function committedOriginal(value: unknown): Record<string, unknown> {
  const lookup = object(value);
  assert.equal(lookup["status"], "known");
  assert.equal(lookup["disposition"], "completed");
  assert.equal(object(lookup["request"])["attemptId"], "publish-B");
  const receipt = object(lookup["receipt"]);
  assert.equal(receipt["status"], "committed");
  assert.equal(object(receipt["request"])["attemptId"], "publish-B");
  assert.equal(object(receipt["head"])["generationId"], "B");
  return lookup;
}

/** Borrow the existing verified author, artifact loader and GM composition. Only the public Host binding is new. */
export async function runPublicHostDocument(fixture: Fixture, cluster: PostgresCluster, input: InstalledCaseInputs): Promise<void> {
  const directory = join(fixture.temporary, "public-host-document"); await mkdir(directory);
  const consumer = join(directory, "consumer"); await mkdir(consumer);
  const manifest = object(JSON.parse(await readFile(join(fixture.consumer, "package.json"), "utf8")));
  await writeFile(join(consumer, "package.json"), JSON.stringify({ ...manifest, name: "public-host-document",
    dependencies: { ...object(manifest["dependencies"]), "@mikro-orm/core": "7.2.14", "@mikro-orm/postgresql": "7.2.14" } }));
  run("npm", ["install", "--ignore-scripts", "--engine-strict", "--no-audit", "--no-fund"], consumer);
  const lock = await readFile(join(consumer, "package-lock.json"));
  const packages = object(object(JSON.parse(lock.toString("utf8")))["packages"]);
  assert.equal(object(packages["node_modules/live-module-updates"])["integrity"], fixture.identities.archiveIntegrity);
  for (const [name, artifact] of Object.entries(fixture.identities.archives)) {
    const installed = object(packages["node_modules/" + name]);
    assert.equal(installed["integrity"], artifact.integrity); assert.equal(installed["version"], artifact.version);
  }
  for (const peer of ["core", "postgresql"]) {
    assert.equal(object(packages["node_modules/@mikro-orm/" + peer])["version"], "7.2.14");
  }
  for (const entry of await readdir(fixture.consumer, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith(".ts")) {
      await cp(join(fixture.consumer, entry.name), join(consumer, entry.name));
    }
  }
  await cp(join(root, "tests/module/fixtures/author/public-host-document.ts.txt"), join(consumer, "public-host-document.ts"));
  const config = object(JSON.parse(await readFile(join(fixture.consumer, "tsconfig.json"), "utf8")));
  await writeFile(join(consumer, "tsconfig.json"), JSON.stringify({ compilerOptions: config["compilerOptions"], files: ["public-host-document.ts"] }));
  run(compiler, ["-p", "tsconfig.json"], consumer);
  const connection = { host: cluster.connection.socket, database: cluster.connection.database, user: cluster.connection.user };
  const lockFile = join(directory, "host.lock");
  const stagingRoot = join(directory, "staging"); await mkdir(stagingRoot);
  const report: unknown[] = [];
  for (const mode of ["create", "existing"] as const) {
    const native = await startOwner({ lockFile, script: join(consumer, "out/public-host-document.js"),
      args: [JSON.stringify({ mode, connection, lockFile, directory, stagingRoot, config: input.config,
        artifacts: input.artifacts, notes: input.notes })] });
    try {
      const exit = await native.exited;
      assert.deepEqual(exit, { code: 0, signal: null }, native.stderr());
      report.push(await native.nextMessage());
    } finally { await native.close(); }
  }
  const first = object(report[0]); const reopened = object(report[1]);
  assert.equal(first["outcome"], "passed"); assert.equal(reopened["outcome"], "passed");
  assert.notEqual(first["pid"], reopened["pid"]);
  assert.deepEqual(committedOriginal(first["receipt"]), committedOriginal(reopened["receipt"]),
    "exact committed receipt must survive process restart");
  assert.deepEqual(await readdir(stagingRoot), [], "artifact staging must release native custody");
  const destination = join(fixture.destination, "public-host-document"); await mkdir(destination);
  await cp(join(consumer, "package-lock.json"), join(destination, "consumer-lock.json"));
  await writeFile(join(destination, "results.json"), JSON.stringify({ source: fixture.identities.source, archive: fixture.identities.archiveSha256,
    lockSha256: digest(lock), postgres: cluster.versions, complete: true, report }, null, 2) + "\n");
}
