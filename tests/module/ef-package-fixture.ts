import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cp, lstat, mkdir, mkdtemp, readFile, readdir, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, isAbsolute, join, normalize, relative, sep } from "node:path";
import { cohort, javascriptInventory } from "./operation-fixture.ts";
import { compiler, compilerVersion, digest, evidence, object, pack, root, run } from "./pack-operation.ts";

const retainedVersions: Readonly<Record<string, string>> = {
  "@extension-foundation/core": "0.0.0", "@extension-foundation/node-artifact": "0.0.0", "es-module-lexer": "3.0.5",
};
const lexerIntegrity = "sha512-RNq2lKJw53c7z9QRHeiKeA6Ez0oikOqiBGdmxQhKDxEiOX1g5QJR4IoFVwicn8uCZcRWNrXC3NZaJihgK7aEbg==";
const producerProofSteps: Readonly<Record<string, { readonly core: number; readonly artifact: number }>> = {
  "d8864f5a15e498031cc587eefc8d587422347aaa": { core: 16, artifact: 17 },
  "82ada605aac8d54d6276441b828d915f349c9d6d": { core: 17, artifact: 18 },
  "a9c6465c42652e707c468f3037c7d3ac88d66ad9": { core: 17, artifact: 18 },
};
const inputsDirectory = join(root, "tests/module/fixtures/ef");
const authorSource = join(root, "tests/qualification/portable-document/consumer/author-document.ts");
type Archive = { readonly name: string; readonly version: string; readonly path: string; readonly sha256: string; readonly integrity: string };
type EfPackageIdentities = {
  readonly source: string; readonly node: string; readonly compiler: string;
  readonly producerInputs: Readonly<Record<string, unknown>>; readonly producerInputsSha256: string;
  readonly archives: Readonly<Record<string, { readonly version: string; readonly sha256: string; readonly integrity: string }>>;
  readonly rootLockSha256: string; readonly consumerLockSha256: string; readonly consumers: Readonly<Record<string, string>>;
};
export interface EfPackageFixture {
  readonly temporary: string; readonly consumer: string; readonly destination: string; readonly identities: EfPackageIdentities;
  readonly dispose: () => Promise<void>;
}

function consumerSource(filename: string): string {
  return filename === "artifact-loader.ts" ? join(root, "tests/qualification/postgres-authority", filename)
    : join(root, "tests/module", filename);
}

/** The development Host/runner census is outside Foundation's production scope. */
async function checkEfSource(consumers: readonly string[]) {
  const directory = join(root, "tests/module");
  const maintained = (await readdir(directory, { withFileTypes: true }))
    .filter(entry => entry.isFile() && /^ef-.*\.ts$/u.test(entry.name)).map(entry => join(directory, entry.name));
  assert.ok(maintained.length > 0 && consumers.length > 0, "EF typed quality requires actual maintained and staged inputs");
  const files = [...new Set([...maintained, authorSource, join(root, "tests/qualification/postgres-authority/artifact-generation.ts"),
    ...consumers.map(consumerSource)])].toSorted();
  const args = ["--type-aware", "--threads", "1", "--no-ignore", "--disable-nested-config", "--format=json",
    "--config", join(root, ".oxlintrc.json"), ...files];
  const report = object(JSON.parse(execFileSync(join(root, "node_modules/.bin/oxlint"), args, {
    cwd: root, encoding: "utf8", timeout: 60_000, maxBuffer: 8 * 1024 * 1024,
    env: { ...process.env, OXLINT_TSGOLINT_PATH: join(root, "node_modules/.bin/tsgolint") },
  })));
  assert.equal(report["number_of_files"], files.length, "EF typed lint must inspect every actual fixture input");
  assert.deepEqual(report["diagnostics"], [], "complete EF fixture source must pass unchanged stock typed lint");
  const inputs = Object.fromEntries(await Promise.all(files.map(async file => [relative(root, file), digest(await readFile(file))] as const)));
  return { inputs, report, configSha256: digest(await readFile(join(root, ".oxlintrc.json"))) };
}

function text(record: Record<string, unknown>, key: string): string {
  const value = record[key]; assert.equal(typeof value, "string", "missing string: " + key);
  assert.ok(typeof value === "string"); return value;
}
function inspectProducer(value: unknown): void {
  const producer = object(value);
  assert.equal(producer["repository"], "agent-teams-ai/extension-foundation");
  assert.equal(producer["workflow"], ".github/workflows/package-conformance.yml");
  assert.equal(producer["proofStep"], "Artifact conformance proof");
  for (const field of ["sourceSha", "workflowBlobSha"]) { assert.match(text(producer, field), /^[a-f0-9]{40}$/u); }
  for (const field of ["runId", "jobId", "artifactId"]) { assert.match(text(producer, field), /^[1-9]\d*$/u); }
  assert.ok(typeof producer["runAttempt"] === "number" && Number.isSafeInteger(producer["runAttempt"]) && producer["runAttempt"] > 0);
  assert.match(text(producer, "artifactDigest"), /^sha256:[a-f0-9]{64}$/u);
}
async function retainedArchive(value: unknown, directory: string): Promise<Archive> {
  const input = object(value);
  const name = text(input, "name"); const version = text(input, "version");
  assert.ok(Object.hasOwn(retainedVersions, name)); assert.equal(version, retainedVersions[name]);
  const archivePath = text(input, "file");
  assert.ok(!isAbsolute(archivePath) && archivePath === normalize(archivePath) && !archivePath.split(sep).includes("..") && archivePath.endsWith(".tgz"));
  const path = join(directory, archivePath);
  assert.equal(await realpath(path), path, "retained archive must be an ordinary file inside the receipt directory");
  assert.ok((await lstat(path)).isFile());
  const bytes = await readFile(path);
  const sha256 = text(input, "sha256"); const integrity = text(input, "integrity");
  assert.equal(digest(bytes), sha256, "retained archive SHA256 changed: " + name);
  assert.equal("sha512-" + createHash("sha512").update(bytes).digest("base64"), integrity, "retained archive SRI changed: " + name);
  if (name === "es-module-lexer") { assert.equal(integrity, lexerIntegrity); }
  const manifest = object(JSON.parse(run("tar", ["-xOzf", path, "package/package.json"], directory)));
  assert.equal(manifest["name"], name); assert.equal(manifest["version"], version);
  assert.deepEqual(manifest["dependencies"] ?? {}, name === "@extension-foundation/node-artifact" ? { "es-module-lexer": "3.0.5" } : {});
  assert.deepEqual(manifest["optionalDependencies"] ?? {}, {}); assert.deepEqual(manifest["peerDependencies"] ?? {}, {});
  if (name === "@extension-foundation/core") {
    assert.equal(manifest["private"], true);
    assert.deepEqual(manifest["exports"], { ".": { types: "./dist/index.d.ts", import: "./dist/index.js" } });
  }
  return { name, version, path, sha256, integrity };
}
function inspectProofReference(producer: Record<string, unknown>, proofEnvelope: Record<string, unknown>, step: number, oracle: string): void {
  const prefix = "https://api.github.com/repos/agent-teams-ai/extension-foundation/actions/jobs/" + text(producer, "jobId") + "/steps/" + step + "/logs#sha256=";
  const reference = text(proofEnvelope, "evidence_reference");
  assert.ok(reference.startsWith(prefix) && /^[a-f0-9]{64}$/u.test(reference.slice(prefix.length)), oracle);
}
function inspectArtifactProof(producer: Record<string, unknown>, core: Record<string, unknown>, archive: Archive | undefined, step: number): void {
  const collected = object(producer["collectedEvidence"]); const proof = object(collected["proof"]);
  assert.equal(collected["source_revision"], producer["sourceSha"], "ef.receipt.collected-source");
  assert.equal(proof["packageId"], "extension.node-artifact", "ef.receipt.artifact-package");
  assert.equal(proof["implementationId"], "extension.node-artifact.verified-artifact", "ef.receipt.artifact-implementation");
  assert.equal(proof["repositoryId"], 1333298097, "ef.receipt.artifact-repository");
  assert.equal(core["repositoryId"], proof["repositoryId"], "ef.receipt.core-repository");
  assert.equal(proof["sourceRevision"], producer["sourceSha"], "ef.receipt.artifact-source");
  assert.equal(String(proof["runId"]), producer["runId"], "ef.receipt.artifact-run");
  assert.equal(proof["runAttempt"], producer["runAttempt"], "ef.receipt.artifact-attempt");
  assert.equal(proof["artifactName"], "extension-foundation-node-artifact-0.0.0.tgz", "ef.receipt.artifact-name");
  assert.ok(archive !== undefined);
  assert.equal(proof["artifactSha256"], "sha256:" + archive.sha256, "ef.receipt.artifact-digest");
  assert.match(text(core, "sourceInputsSha256"), /^sha256:[a-f0-9]{64}$/u, "ef.receipt.core-source-inputs");
  assert.equal(proof["sourceInputsSha256"], core["sourceInputsSha256"], "ef.receipt.artifact-source-inputs");
  inspectProofReference(producer, collected, step, "ef.receipt.artifact-reference");
}
export async function readEfRetainedInputs(receipt?: Buffer): Promise<{ readonly record: Record<string, unknown>; readonly bytes: Buffer; readonly archives: readonly Archive[] }> {
  const directory = await realpath(inputsDirectory);
  const bytes = receipt ?? await readFile(join(directory, "package-inputs.json"));
  const record = object(JSON.parse(bytes.toString("utf8")));
  assert.equal(record["schemaVersion"], 1); inspectProducer(record["producer"]);
  const entries = record["archives"]; assert.ok(Array.isArray(entries));
  const archives = await Promise.all(entries.map((entry: unknown) => retainedArchive(entry, directory)));
  assert.deepEqual(archives.map(archive => archive.name).toSorted(), Object.keys(retainedVersions).toSorted());
  const core = object(record["coreConformance"]); const proof = object(core["proof"]); const producer = object(record["producer"]);
  const steps = producerProofSteps[text(producer, "workflowBlobSha")];
  assert.ok(steps !== undefined, "EF producer proof layout must match exact reviewed workflow bytes");
  assert.equal(core["proofStep"], "Core conformance proof"); assert.equal(core["proofStepNumber"], steps.core);
  assert.equal(producer["proofStepNumber"], steps.artifact);
  inspectProofReference(producer, core, steps.core, "ef.receipt.core-reference");
  assert.equal(proof["packageId"], "extension.core"); assert.equal(proof["implementationId"], "extension.core.contributions");
  assert.equal(proof["sourceRevision"], producer["sourceSha"]); assert.equal(String(proof["runId"]), producer["runId"]);
  assert.equal(proof["runAttempt"], producer["runAttempt"]);
  assert.equal(proof["artifactSha256"], "sha256:" + archives.find(archive => archive.name === "@extension-foundation/core")?.sha256);
  assert.equal(proof["artifactName"], "extension-foundation-core-0.0.0.tgz");
  inspectArtifactProof(producer, proof, archives.find(archive => archive.name === "@extension-foundation/node-artifact"), steps.artifact);
  // These checks bind retained receipt fields and bytes; they do not authenticate the provider or issue online admission.
  return { record, bytes, archives };
}
export async function stageRegistryPackage(name: string, version: string, temporary: string): Promise<Archive> {
  const installed = await realpath(join(root, "node_modules", name));
  const manifest = object(JSON.parse(await readFile(join(installed, "package.json"), "utf8")));
  assert.equal(manifest["name"], name); assert.equal(manifest["version"], version);
  const staged = join(temporary, "registry", name);
  await cp(installed, staged, { recursive: true });
  const archive = await pack(staged, temporary); assert.ok(typeof archive.integrity === "string");
  return { name, version, ...archive, integrity: archive.integrity };
}
async function installConsumer(consumer: string, archives: readonly Archive[]): Promise<Buffer> {
  await mkdir(consumer);
  await writeFile(join(consumer, "package.json"), JSON.stringify({ name: "ef-installed-operation", private: true, type: "module",
    dependencies: Object.fromEntries(archives.map(archive => [archive.name, "file:" + archive.path])) }));
  run("npm", ["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund"], consumer);
  const lockBytes = await readFile(join(consumer, "package-lock.json"));
  const packages = object(object(JSON.parse(lockBytes.toString("utf8")))["packages"]);
  assert.deepEqual(Object.keys(packages).toSorted(), ["", ...archives.map(archive => "node_modules/" + archive.name)].toSorted());
  for (const archive of archives) {
    const installed = object(packages["node_modules/" + archive.name]);
    assert.equal(installed["integrity"], archive.integrity); assert.equal(installed["version"], archive.version);
  }
  return lockBytes;
}
async function compileConsumer(consumer: string, filenames: readonly string[]): Promise<void> {
  assert.ok(filenames.length > 0 && new Set(filenames).size === filenames.length);
  for (const filename of filenames) {
    assert.ok(filename === basename(filename) && filename.endsWith(".ts"));
    const original = await readFile(consumerSource(filename), "utf8");
    const source = original.replaceAll("../../src/index.ts", "live-module-updates").replaceAll("../../src/resources.ts", "live-module-updates/resources")
      .replaceAll("../qualification/postgres-authority/artifact-loader.ts", "./artifact-loader.ts");
    assert.equal(source.includes("../../src/"), false);
    await writeFile(join(consumer, filename), source);
  }
  await writeFile(join(consumer, "tsconfig.json"), JSON.stringify({ compilerOptions: {
    target: "ES2024", module: "NodeNext", moduleResolution: "NodeNext", lib: ["ES2024", "ESNext.Disposable"],
    types: ["node"], typeRoots: [join(root, "node_modules/@types")], strict: true,
    noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true, verbatimModuleSyntax: true,
    erasableSyntaxOnly: true, rewriteRelativeImportExtensions: true, skipLibCheck: false, noEmitOnError: true,
    declaration: true, outDir: "out",
  }, files: filenames }));
  const inputs = run(compiler, ["-p", "tsconfig.json", "--listFiles"], consumer).trim().split(/\r?\n/u);
  for (const name of ["live-module-updates", "@extension-foundation/node-artifact"]) {
    assert.ok(inputs.includes(join(consumer, "node_modules", name, "dist/index.d.ts")), "actual installed public declaration missing: " + name);
  }
  const copiedInputs = new Set(filenames.map(filename => join(consumer, filename)));
  assert.ok(inputs.every(path => /\.d\.[cm]?ts$/u.test(path) || copiedInputs.has(path)),
    "compiler implementation input escaped the deliberately copied consumer files");
}

/** Uses the unchanged qualified EF archive; compilation never evaluates the signed fixture payload. */
export async function prepareEfPackageFixture(options: { readonly consumerFiles: readonly string[] }): Promise<EfPackageFixture> {
  const quality = await checkEfSource(options.consumerFiles);
  const inputs = await readEfRetainedInputs();
  assert.equal(process.version, "v24.22.3");
  const actualCompiler = compilerVersion();
  const temporary = await mkdtemp(join(tmpdir(), "lmu-ef-operation-"));
  const destination = join(evidence, "ef-operation");
  try {
    await mkdir(destination, { recursive: true });
    await writeFile(join(destination, "source-quality.json"), JSON.stringify(quality, null, 2) + "\n");
    const library = await pack(root, temporary); assert.ok(typeof library.integrity === "string");
    const manifest = object(JSON.parse(await readFile(join(root, "package.json"), "utf8")));
    const archives: Archive[] = [{ name: "live-module-updates", version: text(manifest, "version"), ...library, integrity: library.integrity }, ...inputs.archives];
    for (const [name, version] of Object.entries(cohort)) { archives.push(await stageRegistryPackage(name, version, temporary)); }
    const consumer = join(temporary, "consumer");
    const lockBytes = await installConsumer(consumer, archives);
    for (const path of library.files) {
      assert.deepEqual(await readFile(join(consumer, "node_modules/live-module-updates", path)), await readFile(join(root, path)), "installed library byte mismatch: " + path);
    }
    await compileConsumer(consumer, options.consumerFiles);
    for (const archive of archives) {
      assert.equal(digest(await readFile(archive.path)), archive.sha256, "input archive changed during qualification setup");
      await cp(archive.path, join(destination, basename(archive.path)));
    }
    await writeFile(join(destination, "producer-inputs.json"), inputs.bytes);
    await writeFile(join(destination, "consumer-lock.json"), lockBytes);
    const identities: EfPackageIdentities = {
      source: process.env["QUALIFICATION_SOURCE_SHA"] ?? "local-unpublished", node: process.version, compiler: actualCompiler,
      producerInputs: inputs.record, producerInputsSha256: digest(inputs.bytes),
      archives: Object.fromEntries(archives.map(({ name, version, sha256, integrity }) => [name, { version, sha256, integrity }])),
      rootLockSha256: digest(await readFile(join(root, "pnpm-lock.yaml"))), consumerLockSha256: digest(lockBytes),
      consumers: Object.fromEntries(await javascriptInventory(join(consumer, "out"))),
    };
    await writeFile(join(destination, "identities.json"), JSON.stringify(identities, null, 2) + "\n");
    return { temporary, consumer, destination, identities, dispose: () => rm(temporary, { recursive: true, force: true }) };
  } catch (cause) { await rm(temporary, { recursive: true, force: true }); throw cause; }
}

/** One exact portable emit becomes both the ordinary public package and the signed source prefix. */
export async function prepareDocumentAuthorPackage(temporary: string, sourceFile = authorSource) {
  await checkEfSource(["artifact-loader.ts"]);
  const directory = join(temporary, "document-author"); await mkdir(directory);
  const original = await readFile(sourceFile); await writeFile(join(directory, "index.ts"), original);
  const name = "@fixture/author-document"; const version = "0.0.0";
  await writeFile(join(directory, "package.json"), JSON.stringify({ name, version, private: true, type: "module", files: ["dist"],
    exports: { ".": { types: "./dist/index.d.ts", import: "./dist/index.js" } } }));
  await writeFile(join(directory, "tsconfig.json"), JSON.stringify({ compilerOptions: {
    target: "ES2024", module: "NodeNext", moduleResolution: "NodeNext", lib: ["ES2024"], types: [], strict: true,
    noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true, verbatimModuleSyntax: true, erasableSyntaxOnly: true,
    declaration: true, outDir: "dist", noEmitOnError: true, skipLibCheck: false,
  }, files: ["index.ts"] }));
  const inputs = run(compiler, ["-p", "tsconfig.json", "--listFiles"], directory).trim().split(/\r?\n/u);
  assert.ok(inputs.every(path => /\.d\.[cm]?ts$/u.test(path) || path === join(directory, "index.ts")), "author behavior must remain portable and self-contained");
  const source = await readFile(join(directory, "dist/index.js"), "utf8");
  const packed = await pack(directory, temporary); assert.ok(typeof packed.integrity === "string");
  const archive: Archive = { name, version, ...packed, integrity: packed.integrity };
  return { archive, source, sourceSha256: digest(original), implementationSha256: digest(source) };
}
