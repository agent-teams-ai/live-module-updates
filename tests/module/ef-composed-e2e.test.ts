import assert from "node:assert/strict";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import type { SignedFormatInput } from "./ef-contract.ts";
import { composedReportProgram } from "./composed-browser.ts";
import { prepareSignedComposedFixture } from "./ef-composed-fixture.ts";
import { changeSignature, createEfRegistry, nativeReleases, runNative, selectedRegistryTools } from "./ef-registry.ts";
import { javascriptInventory } from "./operation-fixture.ts";
import { digest, object } from "./pack-operation.ts";
import { pluginCases, runPluginCampaign } from "./ef-plugin-campaign.ts";
import { buildAuthorEdit } from "./ef-author-edit.ts";

type Fixture = Awaited<ReturnType<typeof prepareSignedComposedFixture>>;
const inherited = ["configure-invalid-repair-useful", "configure-immutable-config-equal-plan",
  "configure-monotonic-edit-and-owner-preview", "configure-late-preview-cannot-revive",
  "configure-original-failure-and-manual-repair", "configure-held-original-config",
  "configure-finite-bindings-current-schema", "receiver-grant"] as const;
const expectedCases = ["signed-initial-useful", "signed-artifact-identity", "signed-signature-refusal", "signed-bytes-refusal",
  "signed-contract-refusal", "signed-current-evaluation-denial", "signed-authored-source-update", ...inherited, ...pluginCases] as const;

async function execute(fixture: Fixture, input: SignedFormatInput, name: string): Promise<Record<string, unknown>> {
  const program = 'import { runSignedFormatCase } from "./out/joined/signed-node/runner.js";\n'
    + 'const finish = value => console.log(JSON.stringify(value));\n'
    + composedReportProgram("await runSignedFormatCase(" + JSON.stringify(fixture.artifactInputs) + ", "
      + JSON.stringify(input) + ", " + JSON.stringify(name) + ")");
  await writeFile(join(fixture.consumer, "signed-format-entry.mjs"), program);
  const result = await runNative(process.execPath, ["signed-format-entry.mjs"], {
    cwd: fixture.consumer, timeout: 60_000, maxBuffer: 4 * 1024 * 1024,
  });
  return { ...object(JSON.parse(result.stdout)), driverSha256: digest(program),
    emittedInventory: Object.fromEntries(await javascriptInventory(join(fixture.consumer, "out/joined"))) };
}
function passed(report: Record<string, unknown>, name: string): void {
  assert.equal(report["entered"], true); assert.equal(report["status"], "passed", JSON.stringify(report));
  const rows = report["rows"]; assert.ok(Array.isArray(rows)); assert.equal(rows.length, 1);
  const row = object(rows[0]); assert.equal(row["name"], name); assert.equal(row["outcome"], "passed");
}
function rejected(report: Record<string, unknown>, oracle: string): void {
  assert.equal(report["entered"], true); assert.equal(report["status"], "rejected", JSON.stringify(report));
  assert.equal(object(report["primary"])["message"], oracle);
  assert.equal(object(report["error"])["name"], "Error", "cleanup/import failure cannot qualify a byte control");
}
function signedSource(source: string, label: "A" | "B"): string {
  return source + '\nconst witness = globalThis["__lmuSignedFormatEvaluation"];\n'
    + 'if (witness !== undefined) { witness.modules.push(' + JSON.stringify(label) + '); }\n';
}

async function authoredUpdate(fixture: Fixture, input: SignedFormatInput,
  registry: Awaited<ReturnType<typeof createEfRegistry>>) {
  const authored = await buildAuthorEdit(fixture);
  const executable = signedSource(authored.emitted, "B");
  const candidate = await registry.publishFormat("authored-format-b", executable);
  assert.notEqual(candidate.digest, input.initial.digest);
  const layer = await readFile(await registry.moduleBlob(candidate));
  assert.deepEqual(layer, Buffer.from(executable), "the previewed compile emit is the actual signed executable prefix");
  const report = await execute(fixture, { ...input, candidate }, "signed-authored-source-update");
  await writeFile(join(fixture.destination, "author-edit.json"), JSON.stringify({ ...authored.evidence,
    initialArtifact: input.initial.digest, candidateArtifact: candidate.digest,
    signedExecutableSha256: digest(layer), report }, null, 2) + "\n");
  passed(report, "signed-authored-source-update");
  return { name: "signed-authored-source-update", report };
}

async function negativeControls(fixture: Fixture, input: SignedFormatInput,
  registry: Awaited<ReturnType<typeof createEfRegistry>>): Promise<readonly object[]> {
  const controls: object[] = [];
  // The oracle observes the signed implementation, not the illustrative built-in preview.
  const marker = "config.bodyPrefix + text"; assert.equal(fixture.compiledFactory.split(marker).length, 2);
  const brokenSource = fixture.compiledFactory.replace(marker, '"wrong:" + text');
  const wrong = await registry.publishFormat("wrong-format-body", signedSource(brokenSource, "B"));
  const wrongInput = { ...input, candidate: wrong };
  const useful = await execute(fixture, wrongInput, "signed-initial-useful"); passed(useful, "signed-initial-useful");
  const observed = await execute(fixture, wrongInput, "configure-invalid-repair-useful"); rejected(observed, "c.useful-summary");
  controls.push({ name: "verified-factory-behavior", signedDigest: wrong.digest,
    originalSourceSha256: digest(fixture.compiledFactory), changedSourceSha256: digest(brokenSource), useful, observed });
  const file = join(fixture.consumer, "out/joined/hosts/generation-owner.js"); const emitted = await readFile(file, "utf8");
  const site = '"verified-configured-format", source.identity, config'; assert.equal(emitted.split(site).length, 2);
  const mutated = emitted.replace(site, '"verified-configured-format", "omitted-artifact", config');
  try {
    await writeFile(file, mutated);
    const baseline = await execute(fixture, input, "signed-initial-useful"); passed(baseline, "signed-initial-useful");
    const report = await execute(fixture, input, "signed-artifact-identity"); rejected(report, "c.signed-distinct-artifact-closure");
    assert.equal(object(report["emittedInventory"])["hosts/generation-owner.js"], digest(mutated));
    controls.push({ name: "omitted-artifact-closure-binding", originalSha256: digest(emitted), changedSha256: digest(mutated), baseline, report });
  } finally { await writeFile(file, emitted); }
  assert.equal(await readFile(file, "utf8"), emitted);
  return controls;
}

await test("signed Format joins EF, GM composition, LMU and bounded Configure in the existing Node Host",
  { timeout: 300_000 }, async context => {
    assert.equal(process.platform, "linux"); assert.equal(process.arch, "x64");
    const directory = process.env["EF_ARTIFACT_TOOLS_DIR"];
    assert.ok(directory !== undefined && directory.length > 0, "exact producer native tools are mandatory");
    const tools = await selectedRegistryTools(directory);
    const fixture = await prepareSignedComposedFixture();
    let registry: Awaited<ReturnType<typeof createEfRegistry>> | undefined;
    let stagingRoot: string | undefined;
    context.after(async () => {
      if (registry !== undefined) { await registry.close(); }
      if (stagingRoot !== undefined) {
        assert.deepEqual(await readdir(stagingRoot), [], "unresolved verification custody must retain its actual staging tree");
      }
      await fixture.dispose();
    });
    const publisher = join(fixture.temporary, "publisher"); await mkdir(publisher);
    const nativeRegistry = await createEfRegistry(publisher, tools); registry = nativeRegistry;
    const initial = await nativeRegistry.publishFormat("format-a", signedSource(fixture.compiledFactory, "A"));
    const candidate = await nativeRegistry.publishFormat("format-b", signedSource(fixture.compiledFactory, "B"));
    assert.notEqual(initial.digest, candidate.digest, "same factory semantics with different exact signed source");
    stagingRoot = join(fixture.temporary, "verification"); await mkdir(stagingRoot);
    const input: SignedFormatInput = { tools: { oras: tools.oras, cosign: tools.cosign }, initial, candidate,
      stagingRoot, packageCohort: fixture.packageCohort };
    const rows: { readonly name: string; readonly report: Record<string, unknown> }[] = [];
    const controls: object[] = [];
    let complete = false;
    try {
      for (const name of ["signed-initial-useful", "signed-artifact-identity", "signed-current-evaluation-denial", ...inherited]) {
        const report = await execute(fixture, input, name); passed(report, name); rows.push({ name, report });
      }
      const signature = await execute(fixture, { ...input, candidate: changeSignature(candidate) }, "signed-signature-refusal");
      passed(signature, "signed-signature-refusal"); rows.push({ name: "signed-signature-refusal", report: signature });
      const incompatible = await nativeRegistry.publish("different-contract", signedSource(fixture.compiledFactory, "B"));
      const contract = await execute(fixture, { ...input, candidate: incompatible }, "signed-contract-refusal");
      passed(contract, "signed-contract-refusal"); rows.push({ name: "signed-contract-refusal", report: contract });
      const blob = await nativeRegistry.moduleBlob(candidate); const original = await readFile(blob);
      const changed = Buffer.from(original); assert.ok(changed.length > 0); changed[0] = (changed[0] ?? 0) ^ 1;
      assert.equal(changed.length, original.length); assert.notEqual(digest(changed), digest(original));
      try {
        await writeFile(blob, changed);
        const report = await execute(fixture, input, "signed-bytes-refusal"); passed(report, "signed-bytes-refusal");
        rows.push({ name: "signed-bytes-refusal", report });
      } finally { await writeFile(blob, original); }
      rows.push(await authoredUpdate(fixture, input, nativeRegistry));
      rows.push(...await runPluginCampaign(fixture, input, nativeRegistry, execute, passed));
      assert.deepEqual(rows.map(row => row.name).toSorted(), [...expectedCases].toSorted());
      controls.push(...await negativeControls(fixture, input, nativeRegistry));
      for (const archive of fixture.archives) { assert.equal(digest(await readFile(archive.path)), archive.sha256); }
      complete = true;
    } finally {
      await writeFile(join(fixture.destination, "native.json"), JSON.stringify({ status: complete ? "passed" : "incomplete",
        profile: "private Linux x64 Node fixture only", productionHostGatesSatisfied: 0, expectedCases, rows, controls,
        artifactInputs: fixture.artifactInputs, packageCohort: fixture.packageCohort, artifacts: { initial, candidate }, nativeTools: nativeReleases,
      }, null, 2) + "\n");
    }
  });
