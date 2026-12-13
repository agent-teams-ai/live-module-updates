import assert from "node:assert/strict";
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
