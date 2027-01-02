import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cp, lstat, mkdir, mkdtemp, readFile, readdir, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { basename, dirname, join, relative, sep } from "node:path";
import test from "node:test";
import { contractVarianceRejections } from "./contract-variance-cases.ts";
import { replayEmittedConsumer } from "./emitted-consumer-baseline.ts";
import { loadFrozenConsumerInput, type FrozenConsumerInput } from "./frozen-consumer-input.ts";
import { qualifyFirstLiveUpdateGuide, qualifyPublicFirstGuide } from "./first-live-update-guide.ts";
import { assertInstalledCompilerPaths, classifyFrozenDeclarations } from "./installed-compiler-paths.ts";
import { compiler, compilerVersion, digest, evidence, nativeNodeVersions, object, pack, root, run } from "./pack-operation.ts";
import { selectPackedResourcesPeer } from "./packed-resources-peer.ts";

function compilerDiagnostics(output: string) {
  const diagnostics = [...output.matchAll(/^([^\r\n]+\.ts)\((\d+),\d+\): error (TS\d+):/gmu)]
    .map(match => ({ filename: match[1], line: Number(match[2]), code: match[3] }));
  assert.equal([...output.matchAll(/error TS\d+:/gu)].length, diagnostics.length, "unmatched compiler diagnostic: " + output);
  return diagnostics;
}

async function qualifyContractVariance(consumer: string, destination: string) {
  const filenames: string[] = [];
  for (const specification of contractVarianceRejections) {
    const filename = specification.name + ".ts";
    filenames.push(filename);
    await writeFile(join(consumer, filename), specification.source);
  }
  await writeFile(join(consumer, "tsconfig.variance.json"), JSON.stringify({
    extends: "./tsconfig.json", compilerOptions: { noEmit: true }, include: filenames,
  }));
  const output = run(compiler, ["-p", "tsconfig.variance.json", "--pretty", "false"], consumer, 1);
  const diagnostics = compilerDiagnostics(output);
  assert.deepEqual(diagnostics.toSorted((a, b) => String(a.filename).localeCompare(String(b.filename))),
    contractVarianceRejections.map(specification => ({ filename: specification.name + ".ts", line: specification.line, code: specification.code }))
      .toSorted((a, b) => a.filename.localeCompare(b.filename)), output);
  const semantic: unknown = JSON.parse(run(process.execPath, ["--input-type=module", "-e", [
    'import { describeOutcome } from "./out/contract-variance-cases.js";',
    'console.log(JSON.stringify([',
    'describeOutcome({ status: "returned", generationId: "a", value: { status: "saved", revision: 7 } }),',
    'describeOutcome({ status: "returned", generationId: "a", value: { status: "denied", reason: "read-only" } }),',
    'describeOutcome({ status: "refused", reason: "boundary-closed" }),',
    'describeOutcome({ status: "failed", generationId: "a", cause: new Error("provider failure") })',
    ']));',
  ].join("\n")], consumer));
  assert.deepEqual(semantic, ["saved:7", "denied:read-only", "admission-refused:boundary-closed", "provider-failed"]);
  await writeFile(join(destination, "contract-variance-diagnostics.txt"), output);
  return { positive: "passed", rejecting: diagnostics, semantic };
}

type RetainedInput = {
  readonly kind: "retained" | "retained-current";
  readonly sourceCommit: string;
  readonly retentionCommit: string;
  readonly archive: string;
  readonly sha256: string;
  readonly integrity: string;
};
const legacyInput: RetainedInput = {
  kind: "retained", sourceCommit: "31e19fb825d8652bd709a30ec292fe281bf1edb9",
  retentionCommit: "e525b13352b2f17c3e04750797ec4fe899eacd5b", archive: "live-module-updates-0.1.0.tgz",
  sha256: "031ce6ed83d25c95807117948642dc38aace357f96faeed42950d4fbcbe1a8c8",
  integrity: "sha512-c9q17K3gO4DZH3hbX1qDUXMcBEoXe5izhnhe/qNLHYOb/EHK/yGRye7gK+4URBfVmbJolq1IjqQYszXMbIhGng==",
};
const retainedCurrentInput: RetainedInput = {
  kind: "retained-current", sourceCommit: "67bea1f3b8a914e9fa10e649191bf61c4f86299a",
  retentionCommit: "2f02751878869634353806d83ce2420bac1ef6a0", archive: "live-module-updates-0.2.0.tgz",
  sha256: "2f1120f039a40f92aff15c9d1857b9772b054a509f17802a93d4bce82ae94e05",
  integrity: "sha512-9yXSaFDnoZkeqrwfh/LsrhDaRAhvTYBE04QpMuKgV2ne6TW88wW2M1VMP3jd4kw7/TjjMGh/nCBA1mE/sbvr4A==",
};
type Artifact = Awaited<ReturnType<typeof pack>> & {
  readonly kind: "current" | RetainedInput["kind"];
  readonly hashes: ReadonlyMap<string, string>;
  readonly input: { readonly kind: "freshly-packed-producer" } | {
    readonly kind: "retained-archive"; readonly sourceCommit: string; readonly retentionCommit: string;
    readonly publishedUrl: string; readonly transport: "verified-committed-fixture";
  };
};

async function retainedArtifact(input: RetainedInput): Promise<Artifact> {
  const retainedPath = "tests/module/fixtures/lmu/" + input.sourceCommit;
  const directory = join(root, retainedPath);
  const manifest = object(JSON.parse(await readFile(join(directory, "provenance.json"), "utf8")));
  const path = join(directory, input.archive);
  const bytes = await readFile(path);
  const sha256 = digest(bytes);
  const integrity = "sha512-" + createHash("sha512").update(bytes).digest("base64");
  assert.equal(sha256, input.sha256);
  assert.equal(integrity, input.integrity);
  assert.equal(manifest["archiveSha256"], sha256); assert.equal(manifest["archiveIntegrity"], integrity);
  assert.equal(manifest["sourceCommit"], input.sourceCommit);
  assert.equal(manifest["archive"], input.archive);
  assert.equal(manifest["archiveBytes"], bytes.length);
  const hashes = new Map<string, string>();
  for (const [member, hash] of Object.entries(object(manifest["packedSha256"]))) {
    assert.ok(member.startsWith("package/") && !member.includes("..") && typeof hash === "string");
    hashes.set(member.slice("package/".length), hash);
  }
  return { kind: input.kind, path, files: [...hashes.keys()].toSorted(), hashes, sha256, integrity,
    input: { kind: "retained-archive", sourceCommit: input.sourceCommit, retentionCommit: input.retentionCommit,
      publishedUrl: "https://raw.githubusercontent.com/agent-teams-ai/live-module-updates/" + input.retentionCommit + "/" + retainedPath + "/" + input.archive,
      transport: "verified-committed-fixture" } };
}

function install(consumer: string): void {
  run("npm", ["install", "--offline", "--strict-peer-deps", "--engine-strict", "--ignore-scripts", "--no-audit", "--no-fund"], consumer);
}
async function verifyInstalled(consumer: string, artifact: Artifact): Promise<void> {
  const lock = object(JSON.parse(await readFile(join(consumer, "package-lock.json"), "utf8")));
  const packages = object(lock["packages"]);
  assert.equal(object(packages["node_modules/live-module-updates"])["integrity"], artifact.integrity);
  const directory = join(consumer, "node_modules/live-module-updates");
  assert.equal((await lstat(directory)).isDirectory(), true, "installed package must be an ordinary directory");
  const inventory = new Map<string, string>();
  for (const entry of await readdir(directory, { recursive: true, withFileTypes: true })) {
    assert.ok(entry.isDirectory() || entry.isFile(), "installed archive contains a link or nonordinary member: " + entry.name);
    if (entry.isFile()) {
      const path = join(entry.parentPath, entry.name);
      inventory.set(relative(directory, path).split(sep).join("/"), digest(await readFile(path)));
    }
  }
  assert.deepEqual(inventory, artifact.hashes, artifact.kind + " installed bytes differ from their complete owning inventory");
  const installed = object(JSON.parse(await readFile(join(directory, "package.json"), "utf8")));
  assert.equal(installed["version"], artifact.kind === "current" ? "0.6.1" : artifact.kind === "retained" ? "0.1.0" : "0.2.0");
}
async function copyConsumerSource(consumer: string, filename: string, imported: string, specifier: string): Promise<void> {
  const source = await readFile(join(root, "tests/module", filename), "utf8");
  assert.equal(source.split(imported).length, 2, filename + " needs exactly one deliberate public entry relink");
  await writeFile(join(consumer, filename), source.replace(imported, specifier));
}

function compileConsumer(consumer: string, configuration: string, sources: readonly string[], entry: string): readonly string[] {
  const listed = run(compiler, ["-p", configuration, "--listFiles"], consumer).split(/\r?\n/u).filter(path => path.length > 0);
  assertInstalledCompilerPaths(listed, consumer, sources, entry);
  return listed;
}

async function qualifyPublication(consumer: string, destination: string, artifact: Artifact, ordinary: unknown) {
  // The baseline installation and compilation already passed. Reject precisely the new property on old declarations.
  await writeFile(join(consumer, "publication-property.ts"), 'import type { UpdateHandle } from "live-module-updates";\ndeclare const handle: UpdateHandle;\nvoid handle.firstPublication;\n');
  await writeFile(join(consumer, "tsconfig.publication-property.json"), JSON.stringify({
    extends: "./tsconfig.json", compilerOptions: { noEmit: true }, include: ["publication-property.ts"],
  }));
  const diagnostic = run(compiler, ["-p", "tsconfig.publication-property.json", "--pretty", "false"], consumer, artifact.kind === "retained" ? 1 : 0);
  if (artifact.kind === "retained") {
    const errors = compilerDiagnostics(diagnostic);
    assert.deepEqual(errors, [{ filename: "publication-property.ts", line: 3, code: "TS2339" }], diagnostic);
    assert.match(diagnostic, /Property 'firstPublication' does not exist on type 'UpdateHandle'/u);
    await writeFile(join(destination, "publication-property-diagnostics.txt"), diagnostic);
    return { providingArtifact: false, rejectedProperty: errors };
  }
  assert.equal(diagnostic, "");
  await copyConsumerSource(consumer, "publication-contract.ts", "../../src/index.ts", "live-module-updates");
  const sources = ["publication-contract.ts", "consumer-contract.ts", "consumer-authority.ts"];
  await writeFile(join(consumer, "tsconfig.publication.json"), JSON.stringify({
    extends: "./tsconfig.json", compilerOptions: { outDir: "publication-out" }, include: sources,
  }));
  compileConsumer(consumer, "tsconfig.publication.json", sources, "index.d.ts");
  const invocation = 'console.log(JSON.stringify(await runPublicationConsumer()));';
  const compiled: unknown = JSON.parse(run(process.execPath, ["--input-type=module", "-e",
    'import { runPublicationConsumer } from "./publication-out/publication-contract.js"; ' + invocation], consumer));
  const native: unknown = JSON.parse(run(process.execPath, ["--input-type=module", "-e",
    'import { runPublicationConsumer } from "./publication-contract.ts"; ' + invocation], consumer));
  assert.deepEqual(compiled, ordinary); assert.deepEqual(native, ordinary);
  return { providingArtifact: true, directAwait: "passed", ordinaryResultUnchanged: true,
    sourceSha256: digest(await readFile(join(consumer, "publication-contract.ts"))) };
}

async function frozenDeclarations(consumer: string, listed: readonly string[]): Promise<readonly string[]> {
  const requireCompiler = createRequire(await realpath(join(root, "node_modules/typescript/package.json")));
  const nativePackage = requireCompiler.resolve("@typescript/typescript-" + process.platform + "-" + process.arch + "/package.json");
  const compilerLib = join(dirname(nativePackage), "lib");
  return classifyFrozenDeclarations(consumer, listed, compilerLib);
}

async function qualifyFrozenConsumer(consumer: string, destination: string, artifact: Artifact,
  actualCompiler: string, baseline: FrozenConsumerInput) {
  const observations: Record<string, unknown> = { status: "running" };
  const receipt = { source: process.env["QUALIFICATION_SOURCE_SHA"] ?? "local-unpublished", node: process.version,
    compiler: actualCompiler, baseline: { packet: baseline.packet, memberHashes: baseline.memberHashes, provenance: baseline.provenance },
    artifact: { kind: artifact.kind, sha256: artifact.sha256, integrity: artifact.integrity },
    consumerLockSha256: digest(await readFile(join(consumer, "package-lock.json"))), observations,
    scope: "Historical root TS and useful behavior; current native/compiled execution, not historical emitted JS or frozen testing API" };
  try {
    if (artifact.kind === "retained-current") {
      assert.ok(artifact.input.kind === "retained-archive");
      const { node: _historicalNode, ...original } = baseline.provenance;
      assert.deepEqual(original, { retention: artifact.input.retentionCommit, examples: artifact.input.sourceCommit,
        archivePath: "tests/module/fixtures/lmu/" + artifact.input.sourceCommit + "/" + basename(artifact.path),
        archiveBytes: (await readFile(artifact.path)).length, sha256: artifact.sha256, integrity: artifact.integrity },
      "frozen reference must reproduce its original package input");
    }
    await mkdir(join(consumer, "frozen-consumer"));
    const sources: string[] = [];
    const hashes: Record<string, string> = {};
    for (const item of baseline.sources) {
      const filename = "frozen-consumer/" + item.filename;
      await writeFile(join(consumer, filename), item.source, { flag: "wx" });
      hashes[filename] = digest(await readFile(join(consumer, filename)));
      assert.equal(hashes[filename], item.sha256, "frozen caller was rewritten during staging");
      sources.push(filename);
    }
    observations["sourceSha256"] = hashes;
    await writeFile(join(consumer, "tsconfig.frozen.json"), JSON.stringify({ extends: "./tsconfig.json",
      compilerOptions: { rootDir: "frozen-consumer", outDir: "frozen-out" }, include: sources }));
    if (artifact.kind === "retained") {
      const diagnostic = run(compiler, ["-p", "tsconfig.frozen.json", "--noEmit", "--pretty", "false"], consumer, 1);
      await writeFile(join(destination, "frozen-consumer-diagnostics.txt"), diagnostic);
      const errors = compilerDiagnostics(diagnostic);
      observations["diagnostics"] = errors;
      assert.deepEqual(errors, [{ filename: "frozen-consumer/publication-contract.ts", line: 8, code: "TS2339" }], diagnostic);
      assert.match(diagnostic, /Property 'firstPublication' does not exist on type 'UpdateHandle'/u);
      observations["status"] = "expected-rejection";
    } else {
      const listed = compileConsumer(consumer, "tsconfig.frozen.json", sources, "index.d.ts");
      observations["declarations"] = await frozenDeclarations(consumer, listed);
      for (const entry of ["frozen-consumer/publication-contract.ts", "frozen-out/publication-contract.js"]) {
        const kind = entry.endsWith(".ts") ? "native" : "compiled";
        const stdout = run(process.execPath, ["--input-type=module", "-e",
          'import { runPublicationConsumer } from "./' + entry + '"; console.log(JSON.stringify(await runPublicationConsumer()));'], consumer);
        observations[kind + "Stdout"] = stdout;
        const result: unknown = JSON.parse(stdout);
        observations[kind] = result;
        assert.deepEqual(result, baseline.expected, "historical caller behavior changed: " + entry);
      }
      observations["status"] = "passed";
    }
  } catch (cause) {
    observations["status"] = "failed";
    observations["cause"] = cause instanceof Error ? cause.stack ?? cause.message : String(cause);
    throw cause;
  } finally { await writeFile(join(destination, "frozen-consumer.json"), JSON.stringify(receipt, null, 2) + "\n"); }
  return { status: observations["status"], receipt: "frozen-consumer.json" };
}

async function independentPins(temporary: string, fresh: Artifact, retained: Artifact): Promise<void> {
  const projectA = join(temporary, "current/ordinary");
  const projectB = join(temporary, "retained/ordinary");
  const siblingLock = await readFile(join(projectB, "package-lock.json"));
  const siblingBefore: unknown = JSON.parse(run(process.execPath, ["run.mjs"], projectB));
  assert.deepEqual(await readFile(join(projectA, "consumer-contract.ts")), await readFile(join(projectB, "consumer-contract.ts")),
    "both consumers must reuse one semantic contract and example implementation");
  async function replacePin(artifact: Artifact): Promise<string> {
    const manifest = object(JSON.parse(await readFile(join(projectA, "package.json"), "utf8")));
    object(manifest["dependencies"])["live-module-updates"] = "file:" + artifact.path;
    await writeFile(join(projectA, "package.json"), JSON.stringify(manifest));
    install(projectA);
    await verifyInstalled(projectA, artifact);
    assert.deepEqual(JSON.parse(run(process.execPath, ["run.mjs"], projectA)), siblingBefore);
    return digest(await readFile(join(projectA, "package-lock.json")));
  }
  // Each example closes its old coordinator before the ordinary dependency update.
  const before = await replacePin(retained);
  const after = await replacePin(fresh);
  assert.notEqual(before, after, "consumer A did not change its installed dependency identity");
  assert.deepEqual(await readFile(join(projectB, "package-lock.json")), siblingLock, "A upgrade changed B's accepted lock");
  await verifyInstalled(projectB, retained);
  assert.deepEqual(JSON.parse(run(process.execPath, ["run.mjs"], projectB)), siblingBefore,
    "B's previous accepted artifact stopped reproducing after A's independent upgrade");
  await writeFile(join(evidence, "adoption-independent-pins.json"), JSON.stringify({
    source: process.env["QUALIFICATION_SOURCE_SHA"] ?? "local-unpublished", node: process.version,
    projectA: { beforeLockSha256: before, afterLockSha256: after, from: retained.integrity, to: fresh.integrity },
    projectB: { lockSha256: digest(siblingLock), integrity: retained.integrity, unchanged: true },
    reusedConsumerSha256: digest(await readFile(join(projectA, "consumer-contract.ts"))),
    scope: "Independent closed-coordinator dependency updates; concurrent authority/state isolation is the installed workload's separate case",
  }, null, 2) + "\n");
}

async function retainWorkload(consumer: string, destination: string, artifact: Artifact, actualCompiler: string,
  name: string, sources: readonly string[], observations: unknown): Promise<void> {
  const consumerSourcesSha256 = Object.fromEntries(await Promise.all(sources.map(async path =>
    [path, digest(await readFile(join(consumer, path)))])));
  const receipt = { source: process.env["QUALIFICATION_SOURCE_SHA"] ?? "local-unpublished", node: process.version,
    compiler: actualCompiler, artifact: { kind: artifact.kind, sha256: artifact.sha256, integrity: artifact.integrity },
    consumerLockSha256: digest(await readFile(join(consumer, "package-lock.json"))), consumerSourcesSha256,
    rootLockSha256: digest(await readFile(join(root, "pnpm-lock.yaml"))), observations };
  // Save partial observations before asserting success, so failed sessions remain diagnosable.
  await writeFile(join(destination, name + ".json"), JSON.stringify(receipt, null, 2) + "\n");
  assert.equal(object(observations)["outcome"], "passed", "installed " + name + " failed; read its retained raw session report");
}

async function installedHistory(consumer: string, destination: string, artifact: Artifact, actualCompiler: string): Promise<void> {
  await copyConsumerSource(consumer, "history-workload.ts", "../../src/index.ts", "live-module-updates");
  const sources = ["history-workload.ts", "consumer-authority.ts"];
  await writeFile(join(consumer, "tsconfig.history.json"), JSON.stringify({
    extends: "./tsconfig.json", compilerOptions: { outDir: "history-out" }, include: sources,
  }));
  compileConsumer(consumer, "tsconfig.history.json", sources, "index.d.ts");
  await writeFile(join(consumer, "run-history.mjs"), [
    'import { runHistoryWorkload } from "./history-out/history-workload.js";',
    'import { inspect } from "node:util";',
    'const history = [];',
    'for (const limit of [64, 128, 256, 512]) {',
    '  try { history.push({ outcome: "passed", ...await runHistoryWorkload(limit) }); }',
    '  catch (cause) { history.push({ limit, outcome: "failed", cause: inspect(cause, { depth: 5, maxArrayLength: 20, maxStringLength: 4000 }) }); }',
    '}',
    'console.log(JSON.stringify({ outcome: history.every(row => row.outcome === "passed") ? "passed" : "failed", history }));',
  ].join("\n") + "\n");
  const observations: unknown = JSON.parse(run(process.execPath, ["run-history.mjs"], consumer));
  await retainWorkload(consumer, destination, artifact, actualCompiler, "history-workload", sources, observations);
}

async function installedWorkload(consumer: string, destination: string, artifact: Artifact, actualCompiler: string): Promise<void> {
  const cases = [
    { source: "adoption-workload", run: "runAdoptionWorkload" },
    ...(artifact.kind === "current" ? [
      { source: "domain-scale-workload", run: "runDomainScaleWorkload" },
      { source: "state-readiness-workload", run: "runStateReadinessWorkload" },
      { source: "authoring-contract-workload", run: "runAuthoringContractWorkload" },
    ] : []),
  ];
  const sources = [...cases.map(value => value.source + ".ts"), "adoption-workload-host.ts", "native-node-authority.ts", "host-contract.ts"];
  for (const filename of sources) {
    await copyConsumerSource(consumer, filename, "../../src/index.ts", "live-module-updates");
  }
  // Keep the ordinary ES-only proof above separate from this explicitly native workload.
  await writeFile(join(consumer, "tsconfig.workload.json"), JSON.stringify({
    extends: "./tsconfig.json", compilerOptions: { types: ["node"], typeRoots: [join(root, "node_modules/@types")],
      outDir: "workload-out" }, include: sources,
  }));
  compileConsumer(consumer, "tsconfig.workload.json", sources, "index.d.ts");
  for (const scenario of cases) {
    await writeFile(join(consumer, "run-workload.mjs"),
      'import { ' + scenario.run + ' } from "./workload-out/' + scenario.source + '.js";\nconsole.log(JSON.stringify(await ' + scenario.run + '()));\n');
    const observations: unknown = JSON.parse(run(process.execPath, ["run-workload.mjs"], consumer));
    await retainWorkload(consumer, destination, artifact, actualCompiler, scenario.source, sources, observations);
  }
}

await test("packed ordinary root and optional Resources entry work in separate artifact-only installations", async () => {
  const actualCompiler = compilerVersion();
  await mkdir(evidence, { recursive: true });
  const temporary = await mkdtemp(join(tmpdir(), "lmu-installed-consumers-"));
  try {
    const current = await pack(root, temporary);
    const currentHashes = new Map<string, string>();
    for (const path of current.files) { currentHashes.set(path, digest(await readFile(join(root, path)))); }
    const fresh: Artifact = { ...current, kind: "current", hashes: currentHashes, input: { kind: "freshly-packed-producer" } };
    const retained = await retainedArtifact(legacyInput);
    const retainedCurrent = await retainedArtifact(retainedCurrentInput);
    const frozen = await loadFrozenConsumerInput();
    const peerRoot = await realpath(join(root, "node_modules/@get-modular/resources"));
    const peerStage = join(temporary, "registry-peer");
    // pnpm deduplicates identical bytes as hardlinks; stage ordinary files for npm pack/install.
    await cp(peerRoot, peerStage, { recursive: true });
    const peer = { ...await pack(peerStage, temporary), version: "0.3.0" };
    const currentPeerManifest = object(JSON.parse(await readFile(join(peerStage, "package.json"), "utf8")));
    assert.equal(currentPeerManifest["version"], peer.version, "current Resources development cohort");
    for (const artifact of [fresh, retained, retainedCurrent]) {
      const selectedPeer = await selectPackedResourcesPeer(artifact.kind, peer, root);
      const destination = artifact.kind === "current" ? evidence : join(evidence, artifact.kind + "-consumer");
      await mkdir(destination, { recursive: true });
      assert.ok(artifact.files.includes("dist/index.js") && artifact.files.includes("dist/index.d.ts"));
      assert.ok(artifact.files.includes("dist/resources.js") && artifact.files.includes("dist/resources.d.ts"));
      assert.ok(artifact.files.includes("dist/testing.js") && artifact.files.includes("dist/testing.d.ts"));
      assert.ok(artifact.files.includes("dist/features/update-operation/application/invocation.js"), "deep-import refusal must address a real private implementation");
      assert.ok(artifact.files.every(path => path.startsWith("dist/") || ["LICENSE", "README.md", "package.json"].includes(path)));
      const observations: Record<string, unknown> = {};
      const consumers = artifact.kind === "retained-current" ? ["ordinary", "testing"] as const : ["ordinary", "resources", "testing"] as const;
      for (const kind of consumers) {
        const consumer = join(temporary, artifact.kind, kind);
        await mkdir(consumer, { recursive: true });
        const dependencies: Record<string, string> = { "live-module-updates": "file:" + artifact.path };
        if (kind === "resources") { dependencies["@get-modular/resources"] = "file:" + selectedPeer.path; }
        await writeFile(join(consumer, "package.json"), JSON.stringify({ name: "lmu-installed-" + kind, private: true, type: "module", dependencies }));
        install(consumer);
        const lock = object(JSON.parse(await readFile(join(consumer, "package-lock.json"), "utf8")));
        const packages = object(lock["packages"]);
        assert.deepEqual(Object.keys(packages).toSorted(), ["", ...(kind === "resources" ? ["node_modules/@get-modular/resources"] : []), "node_modules/live-module-updates"]);
        if (kind === "resources") {
          const installedPeer = object(packages["node_modules/@get-modular/resources"]);
          assert.equal(installedPeer["version"], selectedPeer.version);
          assert.equal(installedPeer["integrity"], selectedPeer.integrity);
        }
        await verifyInstalled(consumer, artifact);
        const filename = kind === "ordinary" ? "consumer-contract.ts" : "consumer-" + kind + ".ts";
        const imported = kind === "ordinary" ? "../../src/index.ts" : "../../src/" + kind + ".ts";
        const specifier = kind === "ordinary" ? "live-module-updates" : "live-module-updates/" + kind;
        await copyConsumerSource(consumer, filename, imported, specifier);
        const sources = [filename];
        if (kind !== "resources") {
          await copyConsumerSource(consumer, "consumer-authority.ts", "../../src/index.ts", "live-module-updates");
          sources.push("consumer-authority.ts");
        }
        if (kind === "ordinary" && artifact.kind !== "retained-current") {
          const contracts = await readFile(join(root, "tests/module/contract-variance-cases.ts"), "utf8");
          assert.equal(contracts.split(imported).length, 2, "contract cases need exactly one public entry relink");
          await writeFile(join(consumer, "contract-variance-cases.ts"), contracts.replace(imported, specifier));
          sources.push("contract-variance-cases.ts");
        }
        if (kind === "ordinary" && artifact.kind === "current") {
          await copyConsumerSource(consumer, "invocation-refusal-contract.ts", imported, specifier);
          sources.push("invocation-refusal-contract.ts");
        }
        await writeFile(join(consumer, "tsconfig.json"), JSON.stringify({
          compilerOptions: { target: "ES2024", module: "NodeNext", moduleResolution: "NodeNext",
            lib: kind === "resources" ? ["ES2024", "ESNext.Disposable", "DOM"] : ["ES2024"], types: [],
            strict: true, noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true, verbatimModuleSyntax: true,
            erasableSyntaxOnly: true, rewriteRelativeImportExtensions: true, skipLibCheck: false, declaration: true, outDir: "out" },
          include: sources,
        }));
        compileConsumer(consumer, "tsconfig.json", sources, kind === "ordinary" ? "index.d.ts" : kind + ".d.ts");
        const functionName = kind === "ordinary" ? "runOrdinaryConsumer" : kind === "resources" ? "runResourcesConsumer" : "runTestingConsumer";
        await writeFile(join(consumer, "run.mjs"), 'import { ' + functionName + ' } from "./out/' + filename.replace(".ts", ".js") + '";\nconsole.log(JSON.stringify(await ' + functionName + '()));\n');
        observations[kind] = JSON.parse(run(process.execPath, ["run.mjs"], consumer));
        if (kind === "ordinary") {
          // The documented native-TypeScript route must equal the compiled consumer result.
          const native = run(process.execPath, ["--input-type=module", "-e",
            'import { runOrdinaryConsumer } from "./consumer-contract.ts"; console.log(JSON.stringify(await runOrdinaryConsumer()));'], consumer);
          assert.deepEqual(JSON.parse(native), observations[kind]);
          if (artifact.kind !== "retained-current") { observations["contracts"] = await qualifyContractVariance(consumer, destination); }
          observations["publication"] = await qualifyPublication(consumer, destination, artifact, observations[kind]);
          observations["frozen"] = await qualifyFrozenConsumer(consumer, destination, artifact, actualCompiler, frozen);
          if (artifact.kind !== "retained") {
            observations["emitted"] = await replayEmittedConsumer({ consumer, destination, artifact, baseline: {
              path: "tests/module/fixtures/lmu/emitted-consumer-20261212.json",
              sha256: "be0a5af416010eeb67c9b90494d3a1abb663314f46b5072595f131ad85a5e55f",
            } });
          }
          if (artifact.kind === "current") { await installedHistory(consumer, destination, artifact, actualCompiler); }
          if (artifact.kind !== "retained-current") {
            await writeFile(join(consumer, "invalid.ts"), 'import type { UpdateRuntime } from "live-module-updates";\ndeclare const runtime: UpdateRuntime<readonly [number], number>;\nruntime.invoke("wrong");\n');
            await writeFile(join(consumer, "tsconfig.invalid.json"), JSON.stringify({ extends: "./tsconfig.json", compilerOptions: { noEmit: true }, include: ["invalid.ts"] }));
            const negative = run(compiler, ["-p", "tsconfig.invalid.json"], consumer, 1);
            assert.match(negative, /TS2345/u);
            const deep = run(process.execPath, ["--input-type=module", "-e", 'try { await import("live-module-updates/dist/features/update-operation/application/invocation.js"); process.exitCode = 1; } catch (error) { if (error.code !== "ERR_PACKAGE_PATH_NOT_EXPORTED") throw error; }'], consumer);
            assert.equal(deep, "");
            await installedWorkload(consumer, destination, artifact, actualCompiler);
          }
        }
        await cp(join(consumer, "package-lock.json"), join(destination, kind + "-consumer-lock.json"));
      }
    assert.deepEqual(observations["ordinary"], { value: 42, next: 63, retained: 42, nestedGeneration: "A", successor: 84, exactOwnerBinding: true,
      incompatibleBeforeEvaluation: true, refusedAfterClose: true, releases: 3, initialFailureReleases: 1, publicationRefusalRecovered: true });
      if (artifact.kind !== "retained-current") { assert.deepEqual(observations["resources"], { value: 7, closed: true }); }
      assert.deepEqual(observations["testing"], {
        names: ["detached-read", "canonical-publication", "original-payload", "stale-head", "stale-basis", "pending-original", "lost-acknowledgement", "immutable-receipt"],
        frozen: true, passed: 8, disposed: 8, acquisitionFailurePreserved: true, diagnostic: "lmu.testing.authority.detached-read",
      });
      if (artifact.kind === "retained-current") {
        assert.ok(artifact.input.kind === "retained-archive");
        const historicGuide = await readFile(join(root, "tests/module/fixtures/lmu/67bea1f3b8a914e9fa10e649191bf61c4f86299a/first-live-update-afcb2273.md"), "utf8");
        assert.equal(digest(historicGuide), "8b96ac5d0b16e8261178c3ec1ded15d73735e267766f8324f631b0cc52aa8db0", "historical guide bytes changed");
        observations["tutorial"] = qualifyFirstLiveUpdateGuide(historicGuide, {
          sha256: artifact.sha256, integrity: artifact.integrity, archiveBytes: (await readFile(artifact.path)).length,
          publishedUrl: artifact.input.publishedUrl, archiveFilename: basename(artifact.path),
          exampleCommit: retainedCurrentInput.sourceCommit, nodeVersions: nativeNodeVersions,
          ordinary: observations["ordinary"], publication: observations["publication"], testing: observations["testing"],
        });
      }
      if (artifact.kind === "current") {
        observations["publicTutorial"] = await qualifyPublicFirstGuide(
          await readFile(join(root, "docs/tutorials/first-live-update.md"), "utf8"));
      }
      await cp(artifact.path, join(destination, basename(artifact.path)));
      if (artifact.kind !== "retained-current") { await cp(selectedPeer.path, join(destination, basename(selectedPeer.path))); }
      await writeFile(join(destination, "packed-consumers.json"), JSON.stringify({
        source: process.env["QUALIFICATION_SOURCE_SHA"] ?? "local-unpublished", node: process.version, compiler: actualCompiler,
        input: artifact.input,
        artifact: { filename: basename(artifact.path), sha256: artifact.sha256, integrity: artifact.integrity, files: artifact.files },
        ...(artifact.kind === "retained-current" ? {} : { peer: { package: "@get-modular/resources", version: selectedPeer.version, filename: basename(selectedPeer.path), sha256: selectedPeer.sha256 } }),
        rootLockSha256: digest(await readFile(join(root, "pnpm-lock.yaml"))), observations,
      }, null, 2) + "\n");
    }
    await independentPins(temporary, fresh, retained);
  } finally { await rm(temporary, { recursive: true, force: true }); }
});
