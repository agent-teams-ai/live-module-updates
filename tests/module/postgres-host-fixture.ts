import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { compiler, compilerVersion, digest, evidence, object, pack, root, run } from "./pack-operation.ts";

export interface PostgresHostFixture {
  readonly directory: string;
  readonly consumer: string;
  readonly destination: string;
  readonly worker: (name: string) => string;
  readonly close: () => Promise<void>;
}

/** Actual package export, ordinary unpatched optional peers and a strict outside-checkout consumer. */
export async function preparePostgresHostFixture(workers: readonly string[]): Promise<PostgresHostFixture> {
  const directory = await mkdtemp(join(tmpdir(), "lmu-installed-postgres-host-"));
  const destination = join(evidence, "postgres-host");
  await mkdir(destination, { recursive: true });
  try {
    const selectedCompiler = compilerVersion();
    const artifact = await pack(root, directory);
    const consumer = join(directory, "consumer"); await mkdir(consumer);
    await writeFile(join(consumer, "package.json"), JSON.stringify({ name: "installed-postgres-host", private: true, type: "module",
      dependencies: { "live-module-updates": "file:" + artifact.path, "@mikro-orm/core": "7.2.14", "@mikro-orm/postgresql": "7.2.14" } }));
    run("npm", ["install", "--engine-strict", "--ignore-scripts", "--no-audit", "--no-fund"], consumer);
    const lock = await readFile(join(consumer, "package-lock.json"));
    const packages = object(object(JSON.parse(lock.toString("utf8")))["packages"]);
    assert.equal(object(packages["node_modules/live-module-updates"])["integrity"], artifact.integrity);
    for (const peer of ["core", "postgresql"]) {
      const entry = object(packages["node_modules/@mikro-orm/" + peer]);
      assert.equal(entry["version"], "7.2.14");
      assert.match(String(entry["resolved"]), /^https:\/\/registry\.npmjs\.org\//u);
    }
    for (const path of artifact.files) {
      assert.deepEqual(await readFile(join(consumer, "node_modules/live-module-updates", path)), await readFile(join(root, path)), "packed byte mismatch: " + path);
    }
    assert.ok(workers.length > 0 && new Set(workers).size === workers.length);
    for (const name of workers) {
      assert.match(name, /^postgres-host-[a-z-]+\.ts$/u);
      const original = await readFile(join(root, "tests/module", name), "utf8");
      const source = original.replaceAll("../../src/index.ts", "live-module-updates").replaceAll("../../src/postgres.ts", "live-module-updates/postgres");
      assert.equal(source.includes("../../src/"), false, "consumer must use the public optional export");
      await writeFile(join(consumer, name), source);
    }
    await writeFile(join(consumer, "tsconfig.json"), JSON.stringify({ compilerOptions: {
      target: "ES2024", module: "NodeNext", moduleResolution: "NodeNext", strict: true,
      noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true, verbatimModuleSyntax: true, erasableSyntaxOnly: true,
      rewriteRelativeImportExtensions: true, skipLibCheck: false, declaration: true,
      lib: ["ES2024", "ESNext.Disposable"], types: ["node"], typeRoots: [join(root, "node_modules/@types")], outDir: "out",
    }, include: workers }));
    const files = run(compiler, ["-p", "tsconfig.json", "--listFiles"], consumer);
    assert.equal(files.includes(join(root, "src")), false, "installed consumer leaked checkout sources");
    assert.equal(files.includes("@mikro-orm"), false, "optional public declaration closure leaked ORM types");
    await cp(artifact.path, join(destination, basename(artifact.path)));
    await cp(join(consumer, "package-lock.json"), join(destination, "consumer-lock.json"));
    await cp(join(consumer, "out"), join(destination, "consumer"), { recursive: true });
    const emitted: Record<string, string> = {};
    for (const name of workers) { emitted[name] = digest(await readFile(join(consumer, "out", name.replace(/\.ts$/u, ".js")))); }
    await writeFile(join(destination, "identities.json"), JSON.stringify({ source: process.env["QUALIFICATION_SOURCE_SHA"] ?? "local-unpublished",
      node: process.version, compiler: selectedCompiler, orm: "7.2.14", archive: artifact.sha256, integrity: artifact.integrity,
      rootLockSha256: digest(await readFile(join(root, "pnpm-lock.yaml"))), consumerLockSha256: digest(lock), emitted,
    }, null, 2) + "\n");
    return { directory, consumer, destination, worker: name => {
      assert.ok(workers.includes(name)); return join(consumer, "out", name.replace(/\.ts$/u, ".js"));
    }, close: () => rm(directory, { recursive: true, force: true }) };
  } catch (cause) { await rm(directory, { recursive: true, force: true }); throw cause; }
}

async function downloadReleasedInput(url: string): Promise<Buffer> {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  assert.ok(response.ok, "Exact released input unavailable: " + response.status);
  return Buffer.from(await response.arrayBuffer());
}

/** The released 0.4.0 bytes and their original public caller, not a rebuilt old library. */
export async function prepareReleasedPostgresWorker(fixture: PostgresHostFixture): Promise<string> {
  const source = "1bdad4636500efd4adad0270d6f1aa18494dfab2";
  const version = "0.4.0";
  const archiveSha256 = "4c9b29448d1ebeb76c2c48b4a8008c06e8348b8afbe768e42121adb0c49aadb8";
  const integrity = "sha512-n4tviCqFsPwKVGVKY2Zzddo8qwxousIxhbNH2UUyCE3oh4CFht4VgkAZYr5Lgx0nANmbhc7Pr1So7Ihg8s8Vdw==";
  const workerBlob = "d651affe1617055d9b2b0765576b4eec7530c201";
  const worker = "postgres-host-authority-worker.ts";
  const consumer = join(fixture.directory, "released-postgres-consumer");
  const destination = join(fixture.destination, "released-0.4");
  await mkdir(consumer); await mkdir(destination);
  const archive = join(consumer, "live-module-updates-0.4.0.tgz");
  const bytes = await downloadReleasedInput("https://registry.npmjs.org/live-module-updates/-/live-module-updates-0.4.0.tgz");
  assert.equal(digest(bytes), archiveSha256, "previous registry archive differs from its original release receipt");
  assert.equal("sha512-" + createHash("sha512").update(bytes).digest("base64"), integrity);
  await writeFile(archive, bytes);
  await writeFile(join(consumer, "package.json"), JSON.stringify({ name: "released-postgres-host", private: true, type: "module",
    dependencies: { "live-module-updates": "file:" + archive, "@mikro-orm/core": "7.2.13", "@mikro-orm/postgresql": "7.2.13" } }));
  run("npm", ["install", "--engine-strict", "--strict-peer-deps", "--ignore-scripts", "--no-audit", "--no-fund"], consumer);
  const lock = await readFile(join(consumer, "package-lock.json"));
  const packages = object(object(JSON.parse(lock.toString("utf8")))["packages"]);
  const installed = object(packages["node_modules/live-module-updates"]);
  assert.equal(installed["version"], version); assert.equal(installed["integrity"], integrity);
  for (const peer of ["core", "postgresql"]) {
    const entry = object(packages["node_modules/@mikro-orm/" + peer]);
    assert.equal(entry["version"], "7.2.13"); assert.match(String(entry["resolved"]), /^https:\/\/registry\.npmjs\.org\//u);
  }
  const members = run("tar", ["-tzf", archive], consumer).trimEnd().split(/\r?\n/u);
  assert.equal(members.length, 57); assert.equal(new Set(members).size, members.length);
  const unpacked = join(consumer, "verified-archive"); await mkdir(unpacked);
  run("tar", ["-xzf", archive, "-C", unpacked], consumer);
  for (const member of members) {
    assert.ok(member.startsWith("package/") && !member.endsWith("/") && !member.split("/").includes(".."));
    assert.deepEqual(await readFile(join(consumer, "node_modules/live-module-updates", member.slice("package/".length))),
      await readFile(join(unpacked, member)), "previous installed byte mismatch: " + member);
  }
  const original = await downloadReleasedInput("https://raw.githubusercontent.com/agent-teams-ai/live-module-updates/" + source + "/tests/module/" + worker);
  assert.equal(createHash("sha1").update("blob " + original.length + "\0").update(original).digest("hex"), workerBlob);
  const relinked = original.toString("utf8").replaceAll("../../src/index.ts", "live-module-updates")
    .replaceAll("../../src/postgres.ts", "live-module-updates/postgres");
  assert.equal(relinked.includes("../../src/"), false);
  await writeFile(join(consumer, worker), relinked);
  const configuration = object(JSON.parse(await readFile(join(fixture.consumer, "tsconfig.json"), "utf8")));
  await writeFile(join(consumer, "tsconfig.json"), JSON.stringify({ ...configuration, include: [worker] }));
  const inputs = run(compiler, ["-p", "tsconfig.json", "--listFiles"], consumer);
  assert.equal(inputs.includes(join(root, "src")), false);
  assert.equal(inputs.includes("@mikro-orm"), false);
  const emitted = join(consumer, "out", worker.replace(/\.ts$/u, ".js"));
  await cp(archive, join(destination, basename(archive)));
  await writeFile(join(destination, "consumer-lock.json"), lock);
  await writeFile(join(destination, "worker-source.ts"), original);
  await writeFile(join(destination, "worker-relinked.ts"), relinked);
  await cp(emitted, join(destination, basename(emitted)));
  await writeFile(join(destination, "identities.json"), JSON.stringify({
    releaseSource: source, releaseRun: 49031265815, version, node: process.version, compiler: compilerVersion(),
    orm: "7.2.13", archive: archiveSha256, integrity, workerBlob, workerSourceSha256: digest(original),
    emitted: digest(await readFile(emitted)), consumerLockSha256: digest(lock), members,
  }, null, 2) + "\n");
  return emitted;
}

