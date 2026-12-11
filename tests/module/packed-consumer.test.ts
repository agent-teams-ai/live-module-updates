import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cp, mkdir, mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import test from "node:test";
import { contractVarianceRejections } from "./contract-variance-cases.ts";
import { compiler, compilerVersion, digest, evidence, object, pack, root, run } from "./pack-operation.ts";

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
  const diagnostics = [...output.matchAll(/^([^\r\n]+\.ts)\((\d+),\d+\): error (TS\d+):/gmu)]
    .map(match => ({ filename: match[1], line: Number(match[2]), code: match[3] }));
  assert.equal([...output.matchAll(/error TS\d+:/gu)].length, diagnostics.length, "unmatched compiler diagnostic: " + output);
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

const retentionCommit = "e525b13352b2f17c3e04750797ec4fe899eacd5b";
const retainedPath = "tests/module/fixtures/lmu/31e19fb825d8652bd709a30ec292fe281bf1edb9";
const retainedUrl = "https://raw.githubusercontent.com/agent-teams-ai/live-module-updates/" + retentionCommit
  + "/" + retainedPath + "/live-module-updates-0.1.0.tgz";
type Artifact = Awaited<ReturnType<typeof pack>> & { readonly kind: "current" | "retained"; readonly hashes: ReadonlyMap<string, string> };

async function retainedArtifact(): Promise<Artifact> {
  const directory = join(root, retainedPath);
  const manifest = object(JSON.parse(await readFile(join(directory, "provenance.json"), "utf8")));
  const path = join(directory, "live-module-updates-0.1.0.tgz");
  const bytes = await readFile(path);
  const sha256 = digest(bytes);
  const integrity = "sha512-" + createHash("sha512").update(bytes).digest("base64");
  assert.equal(sha256, "031ce6ed83d25c95807117948642dc38aace357f96faeed42950d4fbcbe1a8c8");
  assert.equal(integrity, "sha512-c9q17K3gO4DZH3hbX1qDUXMcBEoXe5izhnhe/qNLHYOb/EHK/yGRye7gK+4URBfVmbJolq1IjqQYszXMbIhGng==");
  assert.equal(manifest["archiveSha256"], sha256); assert.equal(manifest["archiveIntegrity"], integrity);
  assert.equal(manifest["sourceCommit"], "31e19fb825d8652bd709a30ec292fe281bf1edb9");
  assert.equal(manifest["archiveBytes"], bytes.length);
  const hashes = new Map<string, string>();
  for (const [member, hash] of Object.entries(object(manifest["packedSha256"]))) {
    assert.ok(member.startsWith("package/") && !member.includes("..") && typeof hash === "string");
    hashes.set(member.slice("package/".length), hash);
  }
  return { kind: "retained", path, files: [...hashes.keys()].toSorted(), hashes, sha256, integrity };
}

function install(consumer: string): void {
  run("npm", ["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund"], consumer);
}
async function verifyInstalled(consumer: string, artifact: Artifact): Promise<void> {
  const lock = object(JSON.parse(await readFile(join(consumer, "package-lock.json"), "utf8")));
  const packages = object(lock["packages"]);
  assert.equal(object(packages["node_modules/live-module-updates"])["integrity"], artifact.integrity);
  for (const [path, hash] of artifact.hashes) {
    assert.equal(digest(await readFile(join(consumer, "node_modules/live-module-updates", path))), hash,
      artifact.kind + " installed bytes differ from their owning inventory: " + path);
  }
}
async function copyConsumerSource(consumer: string, filename: string, imported: string, specifier: string): Promise<void> {
  const source = await readFile(join(root, "tests/module", filename), "utf8");
  assert.equal(source.split(imported).length, 2, filename + " needs exactly one deliberate public entry relink");
  await writeFile(join(consumer, filename), source.replace(imported, specifier));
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

async function installedWorkload(consumer: string, destination: string, artifact: Artifact, actualCompiler: string): Promise<void> {
  const sources = ["adoption-workload.ts", "native-node-authority.ts", "host-contract.ts"];
  for (const filename of sources) {
    await copyConsumerSource(consumer, filename, "../../src/index.ts", "live-module-updates");
  }
  // Keep the ordinary ES-only proof above separate from this explicitly native workload.
  await writeFile(join(consumer, "tsconfig.workload.json"), JSON.stringify({
    extends: "./tsconfig.json", compilerOptions: { types: ["node"], typeRoots: [join(root, "node_modules/@types")],
      outDir: "workload-out" }, include: sources,
  }));
  const listed = run(compiler, ["-p", "tsconfig.workload.json", "--listFiles"], consumer).split(/\r?\n/u).filter(path => path.endsWith(".ts"));
  assert.ok(listed.includes(join(consumer, "node_modules/live-module-updates/dist/index.d.ts")));
  assert.deepEqual(listed.filter(path => !path.endsWith(".d.ts")).toSorted(), sources.map(path => join(consumer, path)).toSorted(),
    "workload compilation consumed implementation outside the isolated installed consumer");
  await writeFile(join(consumer, "run-workload.mjs"),
    'import { runAdoptionWorkload } from "./workload-out/adoption-workload.js";\nconsole.log(JSON.stringify(await runAdoptionWorkload()));\n');
  const observations: unknown = JSON.parse(run(process.execPath, ["run-workload.mjs"], consumer));
  const receipt = { source: process.env["QUALIFICATION_SOURCE_SHA"] ?? "local-unpublished", node: process.version,
    compiler: actualCompiler, artifact: { kind: artifact.kind, sha256: artifact.sha256, integrity: artifact.integrity },
    consumerLockSha256: digest(await readFile(join(consumer, "package-lock.json"))),
    rootLockSha256: digest(await readFile(join(root, "pnpm-lock.yaml"))), observations };
  // Save partial observations before asserting success, so failed sessions remain diagnosable.
  await writeFile(join(destination, "adoption-workload.json"), JSON.stringify(receipt, null, 2) + "\n");
  assert.equal(object(observations)["outcome"], "passed", "installed workload failed; read its retained raw session report");
}

await test("packed ordinary root and optional Resources entry work in separate artifact-only installations", async () => {
  const actualCompiler = compilerVersion();
  await mkdir(evidence, { recursive: true });
  const temporary = await mkdtemp(join(tmpdir(), "lmu-installed-consumers-"));
  try {
    const current = await pack(root, temporary);
    const currentHashes = new Map<string, string>();
    for (const path of current.files) { currentHashes.set(path, digest(await readFile(join(root, path)))); }
    const fresh: Artifact = { ...current, kind: "current", hashes: currentHashes };
    const retained = await retainedArtifact();
    const peerRoot = await realpath(join(root, "node_modules/@get-modular/resources"));
    const peerStage = join(temporary, "registry-peer");
    // pnpm deduplicates identical bytes as hardlinks; stage ordinary files for npm pack/install.
    await cp(peerRoot, peerStage, { recursive: true });
    const peer = await pack(peerStage, temporary);
    for (const artifact of [fresh, retained]) {
      const destination = artifact.kind === "current" ? evidence : join(evidence, "retained-consumer");
      await mkdir(destination, { recursive: true });
      assert.ok(artifact.files.includes("dist/index.js") && artifact.files.includes("dist/index.d.ts"));
      assert.ok(artifact.files.includes("dist/resources.js") && artifact.files.includes("dist/resources.d.ts"));
      assert.ok(artifact.files.includes("dist/testing.js") && artifact.files.includes("dist/testing.d.ts"));
      assert.ok(artifact.files.includes("dist/features/update-operation/application/invocation.js"), "deep-import refusal must address a real private implementation");
      assert.ok(artifact.files.every(path => path.startsWith("dist/") || ["LICENSE", "README.md", "package.json"].includes(path)));
      const observations: Record<string, unknown> = {};
      for (const kind of ["ordinary", "resources", "testing"] as const) {
        const consumer = join(temporary, artifact.kind, kind);
        await mkdir(consumer, { recursive: true });
        const dependencies: Record<string, string> = { "live-module-updates": "file:" + artifact.path };
        if (kind === "resources") { dependencies["@get-modular/resources"] = "file:" + peer.path; }
        await writeFile(join(consumer, "package.json"), JSON.stringify({ name: "lmu-installed-" + kind, private: true, type: "module", dependencies }));
        install(consumer);
        const lock = object(JSON.parse(await readFile(join(consumer, "package-lock.json"), "utf8")));
        const packages = object(lock["packages"]);
        assert.deepEqual(Object.keys(packages).toSorted(), ["", ...(kind === "resources" ? ["node_modules/@get-modular/resources"] : []), "node_modules/live-module-updates"]);
        const installed = join(consumer, "node_modules/live-module-updates");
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
        if (kind === "ordinary") {
          const contracts = await readFile(join(root, "tests/module/contract-variance-cases.ts"), "utf8");
          assert.equal(contracts.split(imported).length, 2, "contract cases need exactly one public entry relink");
          await writeFile(join(consumer, "contract-variance-cases.ts"), contracts.replace(imported, specifier));
          sources.push("contract-variance-cases.ts");
        }
        await writeFile(join(consumer, "tsconfig.json"), JSON.stringify({
          compilerOptions: { target: "ES2024", module: "NodeNext", moduleResolution: "NodeNext",
            lib: kind === "resources" ? ["ES2024", "ESNext.Disposable", "DOM"] : ["ES2024"], types: [],
            strict: true, noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true, verbatimModuleSyntax: true,
            erasableSyntaxOnly: true, rewriteRelativeImportExtensions: true, skipLibCheck: false, declaration: true, outDir: "out" },
          include: sources,
        }));
        const listed = run(compiler, ["-p", "tsconfig.json", "--listFiles"], consumer).split(/\r?\n/u).filter(path => path.endsWith(".ts"));
        assert.ok(listed.includes(join(installed, "dist", kind === "ordinary" ? "index.d.ts" : kind + ".d.ts")), "compiler did not consume the installed public declarations");
        assert.deepEqual(listed.filter(path => !path.endsWith(".d.ts")).toSorted(), sources.map(path => join(consumer, path)).toSorted(), "compiler consumed implementation source outside the isolated consumer");
        const functionName = kind === "ordinary" ? "runOrdinaryConsumer" : kind === "resources" ? "runResourcesConsumer" : "runTestingConsumer";
        await writeFile(join(consumer, "run.mjs"), 'import { ' + functionName + ' } from "./out/' + filename.replace(".ts", ".js") + '";\nconsole.log(JSON.stringify(await ' + functionName + '()));\n');
        observations[kind] = JSON.parse(run(process.execPath, ["run.mjs"], consumer));
        if (kind === "ordinary") {
          // The documented native-TypeScript route must equal the compiled consumer result.
          const native = run(process.execPath, ["--input-type=module", "-e",
            'import { runOrdinaryConsumer } from "./consumer-contract.ts"; console.log(JSON.stringify(await runOrdinaryConsumer()));'], consumer);
          assert.deepEqual(JSON.parse(native), observations[kind]);
          observations["contracts"] = await qualifyContractVariance(consumer, destination);
          await writeFile(join(consumer, "invalid.ts"), 'import type { UpdateRuntime } from "live-module-updates";\ndeclare const runtime: UpdateRuntime<readonly [number], number>;\nruntime.invoke("wrong");\n');
          await writeFile(join(consumer, "tsconfig.invalid.json"), JSON.stringify({ extends: "./tsconfig.json", compilerOptions: { noEmit: true }, include: ["invalid.ts"] }));
          const negative = run(compiler, ["-p", "tsconfig.invalid.json"], consumer, 1);
          assert.match(negative, /TS2345/u);
          const deep = run(process.execPath, ["--input-type=module", "-e", 'try { await import("live-module-updates/dist/features/update-operation/application/invocation.js"); process.exitCode = 1; } catch (error) { if (error.code !== "ERR_PACKAGE_PATH_NOT_EXPORTED") throw error; }'], consumer);
          assert.equal(deep, "");
          await installedWorkload(consumer, destination, artifact, actualCompiler);
        }
        await cp(join(consumer, "package-lock.json"), join(destination, kind + "-consumer-lock.json"));
      }
    assert.deepEqual(observations["ordinary"], { value: 42, next: 63, retained: 42, nestedGeneration: "A", successor: 84, exactOwnerBinding: true,
      incompatibleBeforeEvaluation: true, refusedAfterClose: true, releases: 3, initialFailureReleases: 1, publicationRefusalRecovered: true });
      assert.deepEqual(observations["resources"], { value: 7, closed: true });
      assert.deepEqual(observations["testing"], {
        names: ["detached-read", "canonical-publication", "original-payload", "stale-head", "stale-basis", "pending-original", "lost-acknowledgement", "immutable-receipt"],
        frozen: true, passed: 8, disposed: 8, acquisitionFailurePreserved: true, diagnostic: "lmu.testing.authority.detached-read",
      });
      await cp(artifact.path, join(destination, basename(artifact.path)));
      await cp(peer.path, join(destination, basename(peer.path)));
      await writeFile(join(destination, "packed-consumers.json"), JSON.stringify({
        source: process.env["QUALIFICATION_SOURCE_SHA"] ?? "local-unpublished", node: process.version, compiler: actualCompiler,
        input: artifact.kind === "current" ? { kind: "freshly-packed-producer" }
          : { kind: "retained-archive", retentionCommit, publishedUrl: retainedUrl, transport: "verified-committed-fixture" },
        artifact: { filename: basename(artifact.path), sha256: artifact.sha256, integrity: artifact.integrity, files: artifact.files },
        peer: { package: "@get-modular/resources", version: "0.2.2", filename: basename(peer.path), sha256: peer.sha256 },
        rootLockSha256: digest(await readFile(join(root, "pnpm-lock.yaml"))), observations,
      }, null, 2) + "\n");
    }
    await independentPins(temporary, fresh, retained);
  } finally { await rm(temporary, { recursive: true, force: true }); }
});
