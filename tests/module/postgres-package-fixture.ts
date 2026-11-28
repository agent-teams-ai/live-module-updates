import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { javascriptInventory } from "./operation-fixture.ts";
import { compiler, compilerVersion, digest, evidence, object, root, run } from "./pack-operation.ts";

const retained = "25679d10ddc6d24f5ba31aefc93fe61875f72060";
const sources = ["authority.ts", "protocol.ts", "infrastructure.ts", "process-fixture.ts", "host.ts", "laws.ts", "exclusive-ingress.ts"] as const;

/** Foundation's production census deliberately leaves development fixtures to their owner. */
async function checkPostgresSource() {
  const directory = join(root, "tests/qualification/postgres-authority");
  const qualified = (await readdir(directory, { recursive: true, withFileTypes: true }))
    .filter(entry => entry.isFile() && entry.name.endsWith(".ts")).map(entry => join(entry.parentPath, entry.name));
  const modules = (await readdir(join(root, "tests/module"), { withFileTypes: true }))
    .filter(entry => entry.isFile() && /^postgres-.*\.ts$/.test(entry.name)).map(entry => join(entry.parentPath, entry.name));
  assert.ok(qualified.length > 0 && modules.length >= 3, "native quality source census is incomplete");
  const files = [...qualified, ...modules].toSorted();
  const args = ["--type-aware", "--no-ignore", "--disable-nested-config", "--format=json",
    "--config", join(root, ".oxlintrc.json"), ...files];
  const report = object(JSON.parse(execFileSync(join(root, "node_modules/.bin/oxlint"), args, {
    cwd: root, encoding: "utf8", timeout: 60_000, maxBuffer: 8 * 1024 * 1024,
    env: { ...process.env, OXLINT_TSGOLINT_PATH: join(root, "node_modules/.bin/tsgolint") },
  })));
  assert.equal(report["number_of_files"], files.length, "native typed lint did not inspect the complete fixture inventory");
  assert.deepEqual(report["diagnostics"], [], "complete native fixture source must pass unchanged stock typed lint");
  const inputs = Object.fromEntries(await Promise.all(files.map(async file => [relative(root, file), digest(await readFile(file))] as const)));
  return { inputs, report, configSha256: digest(await readFile(join(root, ".oxlintrc.json"))) };
}

/** Exact retained TEST artifact, public exports, strict emitted consumer. */
export async function preparePostgresFixture() {
  const quality = await checkPostgresSource();
  const temporary = await mkdtemp(join(tmpdir(), "lmu-pg-consumer-"));
  try {
    assert.equal(process.version, "v24.22.3"); const actualCompiler = compilerVersion();
    const origin = join(root, "tests/module/fixtures/lmu", retained);
    const provenance = object(JSON.parse(await readFile(join(origin, "provenance.json"), "utf8")));
    assert.equal(provenance["sourceCommit"], retained);
    const filename = "live-module-updates-0.1.0.tgz"; const archive = join(origin, filename);
    const archiveSha256 = digest(await readFile(archive));
    assert.equal(archiveSha256, "334cb34a4ed477b2187441cb379508aa80ececbfe803eba8ae9a1672906b6db0");
    assert.equal(archiveSha256, provenance["archiveSha256"]);
    const consumer = join(temporary, "consumer"); await mkdir(consumer);
    await writeFile(join(consumer, "package.json"), JSON.stringify({ name: "postgres-authority-reference", private: true, type: "module",
      dependencies: { "live-module-updates": "file:" + archive } }));
    run("npm", ["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund"], consumer);
    const lock = await readFile(join(consumer, "package-lock.json")); const packages = object(object(JSON.parse(lock.toString("utf8")))["packages"]);
    assert.deepEqual(Object.keys(packages).toSorted(), ["", "node_modules/live-module-updates"]);
    assert.equal(object(packages["node_modules/live-module-updates"])["integrity"], provenance["archiveIntegrity"]);
    const installed = join(consumer, "node_modules/live-module-updates");
    const packed = object(provenance["packedSha256"]);
    const inventory: Record<string, string> = {};
    for (const entry of await readdir(installed, { recursive: true, withFileTypes: true })) {
      assert.equal(entry.isSymbolicLink(), false, "installed archive contains source links");
      if (entry.isFile()) { const path = join(entry.parentPath, entry.name); inventory["package/" + path.slice(installed.length + 1)] = digest(await readFile(path)); }
    }
    assert.deepEqual(inventory, packed, "installed archive bytes differ from retained evidence");
    for (const sourceName of sources) {
      const original = await readFile(join(root, "tests/qualification/postgres-authority", sourceName), "utf8");
      const source = original.replaceAll("../../../src/index.ts", "live-module-updates").replaceAll("../../../src/testing.ts", "live-module-updates/testing");
      assert.equal(source.includes("../../../src/"), false); await writeFile(join(consumer, sourceName), source);
    }
    await writeFile(join(consumer, "tsconfig.json"), JSON.stringify({ compilerOptions: {
      target: "ES2024", module: "NodeNext", moduleResolution: "NodeNext", lib: ["ES2024", "ESNext.Disposable"],
      types: ["node"], typeRoots: [join(root, "node_modules/@types")], strict: true, noUncheckedIndexedAccess: true,
      exactOptionalPropertyTypes: true, verbatimModuleSyntax: true, erasableSyntaxOnly: true,
      rewriteRelativeImportExtensions: true, skipLibCheck: false, outDir: "out", declaration: true,
    }, include: ["*.ts"] }));
    run(compiler, ["-p", "tsconfig.json"], consumer);
    const destination = join(evidence, "postgres-authority"); await mkdir(destination, { recursive: true });
    await writeFile(join(destination, "source-quality.json"), JSON.stringify(quality, null, 2) + "\n");
    await cp(archive, join(destination, filename)); await cp(join(origin, "provenance.json"), join(destination, "archive-provenance.json"));
    await cp(join(consumer, "package-lock.json"), join(destination, "consumer-lock.json"));
    const identities = { source: process.env["QUALIFICATION_SOURCE_SHA"] ?? "local-unpublished", installedSource: retained,
      archiveSha256, archiveIntegrity: provenance["archiveIntegrity"], node: process.version, compiler: actualCompiler,
      lockSha256: digest(lock), rootLockSha256: digest(await readFile(join(root, "pnpm-lock.yaml"))),
      library: Object.fromEntries(await javascriptInventory(installed)), consumer: Object.fromEntries(await javascriptInventory(join(consumer, "out"))) };
    await writeFile(join(destination, "identities.json"), JSON.stringify(identities, null, 2) + "\n");
    return { temporary, consumer, script: join(consumer, "out/host.js"), destination, identities,
      dispose: () => rm(temporary, { recursive: true, force: true }) };
  } catch (cause) { await rm(temporary, { recursive: true, force: true }); throw cause; }
}
