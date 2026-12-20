import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join, relative } from "node:path";
import { javascriptInventory } from "./operation-fixture.ts";
import { prepareDocumentAuthorPackage, readEfRetainedInputs, stageRegistryPackage } from "./ef-package-fixture.ts";
import { isolateEfPointEvidence, selectEfPointInputs } from "./ef-point-cohort.ts";
import { readCandidateInputs } from "./ef-candidate-inputs.ts";
import { compiler, compilerVersion, digest, evidence, object, pack, root, run } from "./pack-operation.ts";

const sources = ["authority.ts", "protocol.ts", "history.ts", "infrastructure.ts", "process-fixture.ts", "host.ts", "host-close.ts", "laws.ts", "exclusive-ingress.ts",
  "installed-contract.ts", "installed-owner.ts", "artifact-generation.ts", "artifact-loader.ts", "signed-document-composition.ts", "management.ts", "management-wire.ts", "management-ingress.ts", "cohort-owner.ts", "cohort-wire.ts", "cohort-proxy.ts",
  "cohort-child.ts", "cohort-generation.ts", "cohort-content.ts", "cohort-owner-check.ts", "cohort-owner-probe.ts", "observation-bridge.ts"] as const;
const sharedSources = {
  "consume-document-stream.ts": "tests/qualification/composed-document/src/features/document-runtime/application/use-cases/consume-document-stream.ts",
  "document-stream.ts": "tests/qualification/composed-document/src/features/document-runtime/application/ports/document-stream/contract.ts",
  "observation-policy.ts": "tests/qualification/composed-document/hosts/observation/policy.ts",
  "decoration-policy.ts": "tests/qualification/composed-document/hosts/decoration/policy.ts",
  "plugin-contract.ts": "tests/qualification/plugin-contract/plugin-contract.ts",
  "plugin-points.ts": "tests/qualification/plugin-contract/plugin-points.ts",
  "plugin-planning.ts": "tests/qualification/plugin-contract/plugin-planning.ts",
  "plugin-author.ts": "tests/qualification/plugin-contract/plugin-author.ts",
} as const;

/** Foundation's production census deliberately leaves development fixtures to their owner. */
async function checkPostgresSource() {
  const qualified: string[] = [];
  for (const name of ["postgres-authority", "desktop-document", "desktop-guest"]) {
    const entries = await readdir(join(root, "tests/qualification", name), { recursive: true, withFileTypes: true });
    qualified.push(...entries.filter(entry => entry.isFile() && entry.name.endsWith(".ts")).map(entry => join(entry.parentPath, entry.name)));
  }
  const modules = (await readdir(join(root, "tests/module"), { withFileTypes: true }))
    .filter(entry => entry.isFile() && (/^(?:postgres|desktop)-.*\.ts$/.test(entry.name)
      || entry.name === "recent-history-recovery-cases.ts" || entry.name === "ef-point-cohort.ts"
      || entry.name === "ef-point-cohort.test.ts" || entry.name === "ef-point-metadata.test.ts")).map(entry => join(entry.parentPath, entry.name));
  assert.ok(qualified.length > 0 && modules.length >= 3, "native quality source census is incomplete");
  const files = [...qualified, ...modules, ...Object.values(sharedSources).map(path => join(root, path))].toSorted();
  const args = ["--type-aware", "--no-ignore", "--disable-nested-config", "--format=json", "--threads", "1",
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

/** Reproduce the same author task outside the maintained reference checkout.
 * Only the author file is authored; the existing packer and ordinary probe remain TEST tooling.
 */
async function reproduceExternalAuthor(temporary: string, baselineConsumer: string, destination: string) {
  const workspace = join(temporary, "external-author"); await mkdir(workspace);
  const sourceFile = join(root, "tests/module/fixtures/author/document-view.ts.txt");
  const started = performance.now();
  const author = await prepareDocumentAuthorPackage(workspace, sourceFile);
  const authorSetupCompilePackMs = performance.now() - started;
  const consumer = join(workspace, "consumer"); await mkdir(consumer);
  const { name, version, path, sha256, integrity } = author.archive;
  await writeFile(join(consumer, "package.json"), JSON.stringify({ name: "external-document-consumer", private: true, type: "module",
    dependencies: { [name]: "file:" + path } }));
  const installing = performance.now();
  run("npm", ["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund"], consumer);
  const installMs = performance.now() - installing;
  const lock = await readFile(join(consumer, "package-lock.json"));
  const packages = object(object(JSON.parse(lock.toString("utf8")))["packages"]);
  assert.deepEqual(Object.keys(packages).toSorted(), ["", "node_modules/" + name].toSorted());
  assert.equal(object(packages["node_modules/" + name])["integrity"], integrity);
  assert.equal(digest(await readFile(join(consumer, "node_modules", name, "dist/index.js"))), author.implementationSha256);
  await cp(join(baselineConsumer, "ordinary-author-probe.ts"), join(consumer, "ordinary-author-probe.ts"));
  await cp(join(baselineConsumer, "tsconfig.json"), join(consumer, "tsconfig.json"));
  const compiling = performance.now();
  const inputs = run(compiler, ["-p", "tsconfig.json", "--listFiles"], consumer).trim().split(/\r?\n/u);
  const compileMs = performance.now() - compiling;
  assert.ok(inputs.includes(join(consumer, "node_modules", name, "dist/index.d.ts")));
  assert.ok(inputs.every(input => /\.d\.[cm]?ts$/u.test(input) || input === join(consumer, "ordinary-author-probe.ts")),
    "external author probe must import only its installed public root");
  const output = join(destination, "external-author"); await mkdir(output);
  const project = join(workspace, "document-author");
  for (const file of ["index.ts", "package.json", "tsconfig.json"]) { await cp(join(project, file), join(output, file)); }
  await cp(path, join(output, "author-document.tgz")); await cp(join(consumer, "package-lock.json"), join(output, "consumer-lock.json"));
  const consumerOutput = join(output, "ordinary-consumer"); await mkdir(consumerOutput);
  for (const file of ["package.json", "tsconfig.json", "ordinary-author-probe.ts"]) { await cp(join(consumer, file), join(consumerOutput, file)); }
  const generated = ["package.json", "tsconfig.json", "dist/index.js", "dist/index.d.ts"];
  const authored = await readFile(join(project, "index.ts"), "utf8");
  const identity = { sourceSha256: author.sourceSha256, implementationSha256: author.implementationSha256 };
  const archive = { version, sha256, integrity };
  await writeFile(join(output, "author-reproduction.json"), JSON.stringify({ kind: "agent-authored-reproduction-of-existing-document-contract",
    priorExampleExposure: true, humanTrial: false, handsOnTimeMeasured: false,
    authoredFiles: ["index.ts"], authoredNonblankLines: authored.split(/\r?\n/u).filter(line => line.trim().length > 0).length,
    generatedAuthorFiles: generated, separateTestProbe: "ordinary-author-probe.ts", authorRuntimeDependencies: [],
    identity, archive, sourcePath: "tests/module/fixtures/author/document-view.ts.txt", source: process.env["QUALIFICATION_SOURCE_SHA"] ?? "local-unpublished",
    tools: { node: process.version, compiler: compilerVersion(), npm: run("npm", ["--version"], consumer).trim() },
    commands: [
      { cwd: project, executable: compiler, args: ["-p", "tsconfig.json", "--listFiles"] },
      { cwd: project, executable: "npm", args: ["pack", "--ignore-scripts", "--json", "--pack-destination", workspace] },
      { cwd: consumer, executable: "npm", args: ["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund"] },
      { cwd: consumer, executable: compiler, args: ["-p", "tsconfig.json", "--listFiles"] }],
    machineMs: { authorSetupCompilePack: authorSetupCompilePackMs, install: installMs, compileConsumer: compileMs },
    consumerLockSha256: digest(lock) }, null, 2) + "\n");
  return { consumer, source: author.source, identity, archive };
}

/** Current built TEST artifact, public exports, strict emitted consumer. */
export async function preparePostgresFixture() {
  const quality = await checkPostgresSource();
  const temporary = await mkdtemp(join(tmpdir(), "lmu-pg-consumer-"));
  try {
    const actualCompiler = compilerVersion();
    const currentSource = process.env["QUALIFICATION_SOURCE_SHA"] ?? "local-unpublished";
    const library = await pack(root, temporary);
    const archive = library.path; const filename = basename(archive); const archiveSha256 = library.sha256;
    const packed = Object.fromEntries(await Promise.all(library.files.map(async path =>
      ["package/" + path, digest(await readFile(join(root, path)))] as const)));
    const provenance = { schemaVersion: 1, kind: "current-source-packed-test", sourceCommit: currentSource,
      archive: filename, archiveSha256, archiveIntegrity: library.integrity,
      node: process.version, compiler: actualCompiler, packedSha256: packed };
    const ef = await readEfRetainedInputs();
    const candidate = await readCandidateInputs();
    const author = await prepareDocumentAuthorPackage(temporary);
    const resources = await stageRegistryPackage("@get-modular/resources", "0.2.2", temporary);
    const core = await stageRegistryPackage("@get-modular/core", "0.8.0", temporary);
    const assembly = await stageRegistryPackage("@get-modular/assembly", "0.8.0", temporary);
    const pointInputs = await selectEfPointInputs(temporary, [...ef.archives, ...candidate.archives]);
    const inputs = [...pointInputs.archives, author.archive, resources, core, assembly];
    const consumer = join(temporary, "consumer"); await mkdir(consumer);
    await writeFile(join(consumer, "package.json"), JSON.stringify({ name: "postgres-authority-reference", private: true, type: "module",
      dependencies: { "live-module-updates": "file:" + archive,
        ...Object.fromEntries(inputs.map(input => [input.name, "file:" + input.path])) } }));
    run("npm", ["install", "--offline", "--ignore-scripts", "--engine-strict", "--no-audit", "--no-fund"], consumer);
    const lock = await readFile(join(consumer, "package-lock.json")); const packages = object(object(JSON.parse(lock.toString("utf8")))["packages"]);
    assert.deepEqual(Object.keys(packages).toSorted(), ["", "node_modules/live-module-updates",
      ...inputs.map(input => "node_modules/" + input.name)].toSorted());
    assert.equal(object(packages["node_modules/live-module-updates"])["integrity"], library.integrity);
    for (const input of inputs) {
      const installedInput = object(packages["node_modules/" + input.name]);
      assert.equal(installedInput["integrity"], input.integrity);
      assert.equal(installedInput["version"], input.version);
    }
    const installed = join(consumer, "node_modules/live-module-updates");
    const inventory: Record<string, string> = {};
    for (const entry of await readdir(installed, { recursive: true, withFileTypes: true })) {
      assert.equal(entry.isSymbolicLink(), false, "installed archive contains source links");
      if (entry.isFile()) { const path = join(entry.parentPath, entry.name); inventory["package/" + path.slice(installed.length + 1)] = digest(await readFile(path)); }
    }
    assert.deepEqual(inventory, packed, "installed archive bytes differ from the current producer build");
    for (const sourceName of sources) {
      const original = await readFile(join(root, "tests/qualification/postgres-authority", sourceName), "utf8");
      const source = original.replaceAll("../../../src/index.ts", "live-module-updates").replaceAll("../../../src/testing.ts", "live-module-updates/testing")
        .replaceAll("../composed-document/src/features/document-runtime/application/use-cases/consume-document-stream.ts", "./consume-document-stream.ts")
        .replaceAll("../composed-document/src/features/document-runtime/application/ports/document-stream/contract.ts", "./document-stream.ts")
        .replaceAll("../composed-document/hosts/observation/policy.ts", "./observation-policy.ts")
        .replaceAll("../composed-document/hosts/decoration/policy.ts", "./decoration-policy.ts")
        .replaceAll("../plugin-contract/", "./");
      assert.equal(source.includes("../../../src/"), false); await writeFile(join(consumer, sourceName), source);
    }
    for (const [streamFilename, path] of Object.entries(sharedSources)) {
      const original = await readFile(join(root, path), "utf8");
      await writeFile(join(consumer, streamFilename), original.replaceAll("../ports/document-stream/contract.js", "./document-stream.js"));
    }
    await writeFile(join(consumer, "ordinary-author-probe.ts"),
      'import { createPlainDocumentView, createMarkedDocumentView } from "@fixture/author-document";\n'
      + 'import { readFileSync } from "node:fs";\n'
      + 'const input: unknown = JSON.parse(process.argv[2] ?? "null");\n'
      + 'if (typeof input !== "object" || input === null || !("documentPath" in input) || !("plainNote" in input) || !("markedNote" in input)'
      + ' || typeof input.documentPath !== "string" || typeof input.plainNote !== "string" || typeof input.markedNote !== "string") throw new Error("invalid probe input");\n'
      + 'const { documentPath, plainNote, markedNote } = input; const port = { read: () => { const bytes = readFileSync(documentPath); if (bytes.length > 4096) throw new Error("document byte budget"); const value: unknown = JSON.parse(bytes.toString("utf8"));'
      + ' if (typeof value !== "object" || value === null || Object.keys(value).toSorted().join(",") !== "revision,text" || !("revision" in value) || !("text" in value)'
      + ' || typeof value.revision !== "number" || !Number.isSafeInteger(value.revision) || value.revision < 0 || typeof value.text !== "string" || Buffer.byteLength(value.text) > 2048) throw new Error("invalid document");'
      + ' return { revision: value.revision, text: value.text }; } };\n'
      + 'console.log(JSON.stringify({ plain: createPlainDocumentView(port, plainNote).render(), marked: createMarkedDocumentView(port, markedNote).render() }));\n');
    await writeFile(join(consumer, "tsconfig.json"), JSON.stringify({ compilerOptions: {
      target: "ES2024", module: "NodeNext", moduleResolution: "NodeNext", lib: ["ES2024", "ESNext.Disposable"],
      types: ["node"], typeRoots: [join(root, "node_modules/@types")], strict: true, noUncheckedIndexedAccess: true,
      exactOptionalPropertyTypes: true, verbatimModuleSyntax: true, erasableSyntaxOnly: true,
      rewriteRelativeImportExtensions: true, skipLibCheck: false, outDir: "out", declaration: true,
    }, include: ["*.ts"] }));
    if (pointInputs.candidate) { await writeFile(join(consumer, "ef-point-candidate-probe.ts"), `
import assert from "node:assert/strict";
import { qualifyCandidate } from "@ef-qualification/candidate-admission";
import { matchPointContributions } from "@extension-foundation/core";
interface Payload { readonly asset: string }
const point = { id: "lmu/document-views", revision: 1, contracts: [{ id: "lmu/document-view", revision: 1,
  operation: "add" as const, validate: (value: unknown): value is Payload => typeof value === "object" && value !== null && "asset" in value && value.asset === "note.txt" }] };
const entry = { schemaVersion: 2, id: "document.view", extensionPoint: { id: point.id, revision: 1 },
  contract: { id: "lmu/document-view", revision: 1 }, operation: "add", required: true, payload: { asset: "note.txt" } };
for (const metadata of [[entry], [{ ...entry, contract: { ...entry.contract, revision: 2 } }],
  [{ id: entry.id, contract: entry.contract.id, revision: 1, required: true, payload: entry.payload }]]) {
  const encoded = JSON.stringify(metadata);
  assert.deepEqual(qualifyCandidate(encoded, [point]), matchPointContributions(JSON.parse(encoded), [point]));
}
console.log(JSON.stringify({ profile: "unqualified-ef-point-installed-tuple", decisions: 3, admitted: false }));
`); }
    const compilerInputs = run(compiler, ["-p", "tsconfig.json", "--listFiles"], consumer).trim().split(/\r?\n/u);
    const staged = new Set([...sources, ...Object.keys(sharedSources), "ordinary-author-probe.ts",
      ...(pointInputs.candidate ? ["ef-point-candidate-probe.ts"] : [])].map(source => join(consumer, source)));
    assert.ok(compilerInputs.every(path => /\.d\.[cm]?ts$/u.test(path) || staged.has(path)),
      "PG compiler implementation inputs escaped the deliberately staged consumer");
    for (const name of ["live-module-updates", "@extension-foundation/core", "@extension-foundation/node-artifact", "@get-modular/resources", "@get-modular/core", "@get-modular/assembly", "@fixture/author-document"]) {
      assert.ok(compilerInputs.some(path => path.startsWith(join(consumer, "node_modules", name)) && path.endsWith(".d.ts")),
        "actual installed public declarations missing: " + name);
    }
    if (pointInputs.candidate) { run(process.execPath, [join(consumer, "out/ef-point-candidate-probe.js")], consumer); }
    const destination = await isolateEfPointEvidence(evidence, "postgres-authority");
    await writeFile(join(destination, "source-quality.json"), JSON.stringify(quality, null, 2) + "\n");
    await cp(archive, join(destination, filename));
    await writeFile(join(destination, "archive-provenance.json"), JSON.stringify(provenance, null, 2) + "\n");
    await cp(join(consumer, "package-lock.json"), join(destination, "consumer-lock.json"));
    await writeFile(join(destination, "ef-producer-inputs.json"), ef.bytes);
    await writeFile(join(destination, "candidate-inputs.json"), candidate.bytes);
    if (pointInputs.candidate) { await writeFile(join(destination, "ef-point-test-cohort.json"), pointInputs.candidate.bytes); }
    for (const input of inputs) {
      assert.equal(digest(await readFile(input.path)), input.sha256, "qualified package input changed during staging");
      await cp(input.path, join(destination, input.name.replaceAll("/", "-") + ".tgz"));
    }
    assert.equal(digest(await readFile(join(consumer, "node_modules/@fixture/author-document/dist/index.js"))), author.implementationSha256,
      "ordinary public package must use exactly the signed semantic source prefix");
    const identities = { source: currentSource, installedSource: currentSource,
      archiveSha256, archiveIntegrity: library.integrity, node: process.version, compiler: actualCompiler,
      lockSha256: digest(lock), rootLockSha256: digest(await readFile(join(root, "pnpm-lock.yaml"))),
      library: Object.fromEntries(await javascriptInventory(installed)), consumer: Object.fromEntries(await javascriptInventory(join(consumer, "out"))),
      archives: Object.fromEntries(inputs.map(input => [input.name, { version: input.version, sha256: input.sha256, integrity: input.integrity }])),
      efPointCohort: { profile: pointInputs.profile, historicalProducerProofDoesNotQualifyCurrentCore: true },
      efPointTestCohort: pointInputs.candidate === undefined ? null : { sha256: digest(pointInputs.candidate.bytes), source: pointInputs.candidate.record["source"] },
      efProducerInputsSha256: digest(ef.bytes), candidateInputsSha256: digest(candidate.bytes), author: { sourceSha256: author.sourceSha256, implementationSha256: author.implementationSha256 } };
    await writeFile(join(destination, "identities.json"), JSON.stringify(identities, null, 2) + "\n");
    const externalAuthor = await reproduceExternalAuthor(temporary, consumer, destination);
    assert.notEqual(externalAuthor.identity.sourceSha256, author.sourceSha256, "external source must not be a copy of the maintained author");
    assert.notEqual(externalAuthor.identity.implementationSha256, author.implementationSha256, "external source must produce its own implementation");
    const compiledPlugin = await readFile(join(consumer, "out/plugin-author.js"), "utf8");
    return { externalAuthor, compiledPlugin, temporary, consumer, script: join(consumer, "out/host.js"), destination, identities, authorSource: author.source,
      dispose: () => rm(temporary, { recursive: true, force: true }) };
  } catch (cause) { await rm(temporary, { recursive: true, force: true }); throw cause; }
}
