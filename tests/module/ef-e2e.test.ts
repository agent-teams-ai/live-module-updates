import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import type { EfCaseName, EfFixtureInput, EfLoaderCase, SignedArtifact } from "./ef-contract.ts";
import { defaultLoaderLimits } from "../qualification/postgres-authority/artifact-loader.ts";
import { prepareEfPackageFixture, readEfRetainedInputs } from "./ef-package-fixture.ts";
import { changeSignature, createEfRegistry, nativeReleases, runNative, selectedRegistryTools, sha256 } from "./ef-registry.ts";
import { object } from "./pack-operation.ts";

await test("retained EF receipt binds both producer proofs to installed archives", async () => {
  const baseline = await readEfRetainedInputs();
  const producer = object(baseline.record["producer"]);
  const originalAttempt = producer["runAttempt"];
  const coreReference = object(baseline.record["coreConformance"])["evidence_reference"];
  const artifactReference = object(producer["collectedEvidence"])["evidence_reference"];
  assert.ok(typeof coreReference === "string" && typeof artifactReference === "string");
  const controls = [
    ["collected", "source_revision", "0".repeat(40), "ef.receipt.collected-source"],
    ["artifact", "packageId", "extension.core", "ef.receipt.artifact-package"],
    ["artifact", "implementationId", "extension.core.contributions", "ef.receipt.artifact-implementation"],
    ["artifact", "repositoryId", 1, "ef.receipt.artifact-repository"],
    ["core", "repositoryId", 1, "ef.receipt.core-repository"],
    ["artifact", "sourceRevision", "0".repeat(40), "ef.receipt.artifact-source"],
    ["artifact", "runId", 1, "ef.receipt.artifact-run"],
    ["artifact", "runAttempt", originalAttempt === 1 ? 2 : 1, "ef.receipt.artifact-attempt"],
    ["artifact", "artifactName", "extension-foundation-core-0.0.0.tgz", "ef.receipt.artifact-name"],
    ["artifact", "artifactSha256", "sha256:" + "0".repeat(64), "ef.receipt.artifact-digest"],
    ["core", "sourceInputsSha256", "sha256:invalid", "ef.receipt.core-source-inputs"],
    ["artifact", "sourceInputsSha256", "sha256:" + "0".repeat(64), "ef.receipt.artifact-source-inputs"],
    ["collected", "evidence_reference", "https://api.github.com/repos/agent-teams-ai/extension-foundation/actions/jobs/1/steps/18/logs#sha256=" + "0".repeat(64), "ef.receipt.artifact-reference"],
    ["coreEvidence", "evidence_reference", artifactReference, "ef.receipt.core-reference"],
    ["coreEvidence", "evidence_reference", coreReference.slice(0, -64) + "invalid", "ef.receipt.core-reference"],
  ] as const;
  for (const [kind, field, value, oracle] of controls) {
    const record = object(JSON.parse(baseline.bytes.toString("utf8")));
    const collected = object(object(record["producer"])["collectedEvidence"]);
    const coreEvidence = object(record["coreConformance"]);
    const targets = { core: object(coreEvidence["proof"]), artifact: object(collected["proof"]), collected, coreEvidence };
    const target = targets[kind];
    assert.notEqual(target[field], value);
    target[field] = value;
    await assert.rejects(readEfRetainedInputs(Buffer.from(JSON.stringify(record))),
      (error: unknown) => error instanceof Error && error.name === "AssertionError" && error.message.split("\n")[0] === oracle);
  }
  assert.deepEqual(await readEfRetainedInputs(), baseline);
});

const consumerFiles = ["ef-contract.ts", "ef-document.ts", "ef-host.ts", "ef-consumer.ts", "artifact-loader.ts", "ef-loader-cases.ts",
  "host-contract.ts", "native-node-authority.ts", "generation-composition.ts"];
type CaseName = EfCaseName | EfLoaderCase;
const loaderNames: readonly EfLoaderCase[] = ["evaluation-budget", "source-byte-budget", "encoded-byte-budget", "failed-import-budget",
  "failed-exports-budget", "asset-byte-budget", "asset-copy-budget", "asset-count-budget", "revoked-after-import"];

type CaseEvidence = Record<string, unknown> & { readonly name: CaseName };
async function runCase(consumer: string, input: EfFixtureInput, name: CaseName): Promise<CaseEvidence> {
  // Each case has its own native process/module cache. The signed source is never imported by this runner.
  const entry = loaderNames.some(value => value === name) ? { module: "ef-loader-cases", run: "runEfLoaderConsumer" } : { module: "ef-consumer", run: "runEfConsumer" };
  const program = 'import { ' + entry.run + ' } from "./out/' + entry.module + '.js";\n'
    + 'import { reportEfFailure } from "./out/ef-loader-cases.js";\n'
    + "try { console.log(JSON.stringify(await " + entry.run + "(" + JSON.stringify(input) + ", " + JSON.stringify(name) + "))); }\n"
    + "catch (cause) { console.log(JSON.stringify(reportEfFailure(" + JSON.stringify(name) + ", cause))); process.exitCode = 1; }\n";
  await writeFile(join(consumer, "ef-entry.mjs"), program);
  const execution = await runNative(process.execPath, ["ef-entry.mjs"], { cwd: consumer, timeout: 60_000, maxBuffer: 2 * 1024 * 1024 });
  const result = object(JSON.parse(execution.stdout));
  assert.equal(result["name"], name); assert.equal(result["outcome"], "passed");
  return { ...result, name };
}

interface LoaderControl {
  readonly name: string; readonly before: string; readonly after: string; readonly caseName: EfLoaderCase; readonly oracle: string;
}
const loaderControls: readonly LoaderControl[] = [
  { name: "omitted-evaluation-debit", before: "evaluations: 1, ...cost(facts)", after: "evaluations: 0, ...cost(facts)",
    caseName: "evaluation-budget", oracle: "e.no-evaluation-at-capacity" },
  { name: "omitted-source-byte-debit", before: "return { sourceBytes, encodedSourceBytes:", after: "return { sourceBytes: 0, encodedSourceBytes:",
    caseName: "source-byte-budget", oracle: "e.no-evaluation-at-byte-bound" },
];

async function rejectLoaderControl(consumer: string, input: EfFixtureInput, control: LoaderControl) {
  const file = join(consumer, "out/artifact-loader.js"); const original = await readFile(file, "utf8");
  assert.equal(original.split(control.before).length, 2, "one exact emitted Host defect site");
  const changed = original.replace(control.before, control.after); assert.notEqual(changed, original);
  try {
    await writeFile(file, changed);
    await runCase(consumer, { tools: input.tools, artifact: input.artifact }, "signed-overlap");
    try { await runCase(consumer, input, control.caseName); }
    catch (cause) {
      assert.ok(cause instanceof Error && "code" in cause && cause.code === 1 && "signal" in cause && cause.signal === null
        && "stdout" in cause && typeof cause.stdout === "string", "the control must reach a structured native failure");
      const failure = object(JSON.parse(cause.stdout));
      assert.equal(failure["name"], control.caseName); assert.equal(failure["outcome"], "failed");
      const primary = object(failure["primary"]);
      assert.equal(primary["name"], "AssertionError"); assert.equal(primary["code"], "ERR_ASSERTION");
      assert.equal(primary["message"], control.oracle, "only the first original failure can witness this defect");
      assert.deepEqual(failure["cleanup"], [], "unexpected cleanup failures must not qualify as a control pass");
      return { name: control.name, caseName: control.caseName, oracle: control.oracle, file: "out/artifact-loader.js",
        originalSha256: sha256(original), changedSha256: sha256(changed), baseline: "signed-overlap passed", exitCode: cause.code, failure };
    }
    throw new Error("native loader defect was not rejected: " + control.name);
  } finally { await writeFile(file, original); }
}

async function loaderInputs(registry: Awaited<ReturnType<typeof createEfRegistry>>, source: string, good: SignedArtifact, tools: EfFixtureInput["tools"]) {
  const failedImport = await registry.publish("import-failure", source + '\nthrow new Error("e.signed-import-failure");\n');
  assert.equal(source.split("export function format(").length, 2, "actual compiled formatter export is the selected defect");
  const failedExports = await registry.publish("invalid-exports", source.replace("export function format(", "export function otherFormat("));
  const withAsset = await registry.publish("asset-document", source, "asset β🌿");
  const size = Buffer.byteLength(source, "utf8");
  const input = (artifact: SignedArtifact, limits = defaultLoaderLimits): EfFixtureInput => ({ tools, artifact, limits });
  const cases: Readonly<Record<EfLoaderCase, EfFixtureInput>> = {
    "evaluation-budget": input(good, { ...defaultLoaderLimits, evaluations: 2 }),
    "source-byte-budget": input(good, { ...defaultLoaderLimits, sourceBytes: size - 1 }),
    "encoded-byte-budget": input(good, { ...defaultLoaderLimits, encodedSourceBytes: 4 * Math.ceil(size / 3) - 1 }),
    "failed-import-budget": input(failedImport, { ...defaultLoaderLimits, evaluations: 1 }),
    "failed-exports-budget": input(failedExports, { ...defaultLoaderLimits, evaluations: 1 }),
    "asset-byte-budget": input(withAsset, { ...defaultLoaderLimits, assetBytes: 11 }),
    "asset-copy-budget": input(withAsset, { ...defaultLoaderLimits, evaluations: 1, assetCopyBytes: 12 }),
    "asset-count-budget": input(withAsset, { ...defaultLoaderLimits, assetCopies: 1 }),
    "revoked-after-import": { ...input(good, { ...defaultLoaderLimits, evaluations: 1 }), revokeDuringValidation: true },
  };
  return cases;
}

await test("qualified EF bytes become one useful installed LMU generation in a native Node Host", { timeout: 240_000 }, async context => {
  assert.equal(process.platform, "linux", "the declared joint profile is native Linux x64");
  assert.equal(process.arch, "x64");
  const directory = process.env["EF_ARTIFACT_TOOLS_DIR"];
  assert.ok(directory !== undefined && directory.length > 0, "the producer's pinned real native tools must be installed; no skip or substitute");
  const tools = await selectedRegistryTools(directory);
  const fixture = await prepareEfPackageFixture({ consumerFiles });
  let registry: Awaited<ReturnType<typeof createEfRegistry>> | undefined;
  context.after(async () => {
    // Never remove the publisher's files while its actual native process may still run.
    if (registry !== undefined) { await registry.close(); }
    await fixture.dispose();
  });
  const publisher = join(fixture.temporary, "publisher"); await mkdir(publisher);
  const ownedRegistry = await createEfRegistry(publisher, tools);
  registry = ownedRegistry;
  const source = await readFile(join(fixture.consumer, "out/ef-document.js"), "utf8");
  const good = await ownedRegistry.publish("signed-document", source);
  const nativeTools = { oras: tools.oras, cosign: tools.cosign };
  const rows: CaseEvidence[] = [];
  for (const name of ["signed-overlap", "signed-close-drain", "tampered-signature", "revoked-evaluation", "closed-before-evaluation"] as const) {
    await context.test(name, async () => {
      rows.push(await runCase(fixture.consumer, { tools: nativeTools, artifact: name === "tampered-signature" ? changeSignature(good) : good }, name));
    });
  }
  await context.test("tampered-bytes", async () => {
    const path = await ownedRegistry.moduleBlob(good);
    const original = await readFile(path);
    const changed = Buffer.from(original);
    assert.ok(changed.length > 0); changed[0] = (changed[0] ?? 0) ^ 1;
    assert.notEqual(sha256(changed), sha256(original)); assert.equal(changed.length, original.length);
    try {
      await writeFile(path, changed);
      rows.push(await runCase(fixture.consumer, { tools: nativeTools, artifact: good }, "tampered-bytes"));
    } finally { await writeFile(path, original); }
  });
  const inputs = await loaderInputs(ownedRegistry, source, good, nativeTools);
  for (const name of loaderNames) {
    await context.test(name, async () => { rows.push(await runCase(fixture.consumer, inputs[name], name)); });
  }
  assert.deepEqual(rows.map(row => row["name"]).toSorted(), ["signed-overlap", "signed-close-drain", "tampered-signature", "revoked-evaluation",
    "closed-before-evaluation", "tampered-bytes", ...loaderNames].toSorted(), "exact signed native positive/refusal census");
  const controls: Awaited<ReturnType<typeof rejectLoaderControl>>[] = [];
  for (const control of loaderControls) {
    await context.test(control.name, async () => { controls.push(await rejectLoaderControl(fixture.consumer, inputs[control.caseName], control)); });
  }
  assert.equal(controls.length, 2, "both installed Host defects must reach their native execution oracle");
  await ownedRegistry.close();
  await writeFile(join(fixture.destination, "node.json"), JSON.stringify({ ...fixture.identities,
    profile: "trusted-self-contained-esm/cooperative-operation-v1/linux-x64", tools: nativeReleases,
    artifact: { repository: good.repository, digest: good.digest, executableSha256: sha256(source),
      signatureSha256: sha256(Buffer.from(good.signatureBytes)), publisher: good.trustedPublisher.id,
      publisherKeyDigest: good.trustedPublisher.keyDigest, expected: good.expected }, rows, controls,
    lifetime: "Fresh process per case; Node ESM cache remains process-owned until exit; no module unload claim",
  }, null, 2) + "\n");
  context.diagnostic("Actual signed EF archive join: 15 native cases and two intended loader rejections passed on " + process.version + "; no producer admission claim issued by this fixture");
});
