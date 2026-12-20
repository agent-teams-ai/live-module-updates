import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { installedDocumentContract, installedDocumentPoint } from "../qualification/postgres-authority/artifact-generation.ts";
import { startPostgres, sql, type PostgresCluster } from "../qualification/postgres-authority/infrastructure.ts";
import { installedCaseSupport, runInstalledCases, runPluginCases, type InstalledCaseInputs } from "../qualification/postgres-authority/installed-lifecycle-cases.ts";
import { cohortControls, cohortNames, runCohortCases } from "../qualification/postgres-authority/cohort-scenarios.ts";
import { runManagementCases } from "../qualification/postgres-authority/management-cases.ts";
import { runCampaign, type EvidenceRow } from "../qualification/postgres-authority/scenarios.ts";
import { eventually, processState, type Campaign } from "../qualification/postgres-authority/scenario-support.ts";
import type { RegistryTools } from "./ef-contract.ts";
import { desktopCases, runDesktopCases } from "./desktop-cases.ts";
import { buildDesktopAuthorCandidate } from "./desktop-author-edit.ts";
import { prepareDesktopFixture } from "./desktop-package-fixture.ts";
import { joinDesktop, type DesktopCampaign } from "./desktop-support.ts";
import { createEfRegistry, nativeReleases, selectedRegistryTools } from "./ef-registry.ts";
import { digest, root } from "./pack-operation.ts";
import { cohortOwnerControls, cohortOwnerNames, runCohortOwnerCases } from "./postgres-cohort-owner-cases.ts";
import { capacityNames, runCapacityCases } from "./postgres-capacity-cases.ts";
import { historyNames, runHistoryCases } from "./postgres-history-cases.ts";
import { historyNativeNames, runHistoryNativeCases } from "./postgres-history-native-cases.ts";
import { preparePostgresFixture } from "./postgres-package-fixture.ts";
import { runPublicHostDocument } from "./postgres-public-host-document.ts";
import { runInstalledRollback } from "./postgres-installed-rollback.ts";
import { installedArtifactReference as reference, installedPluginInputs } from "./postgres-plugin-inputs.ts";

type NativeRegistry = Awaited<ReturnType<typeof createEfRegistry>>;
type Fixture = Awaited<ReturnType<typeof preparePostgresFixture>>;
interface NativeOwners {
  readonly cluster: PostgresCluster | undefined;
  readonly campaign: Campaign | undefined;
  readonly registry: NativeRegistry | undefined;
  readonly registryConstructionStarted: boolean;
  readonly desktop: DesktopCampaign | undefined;
}
const installedNames = [
  "installed-document-whole-journey-and-independent-domain",
  "installed-cold-required-revision-grant-and-optional-boundaries",
  "installed-management-original-receipt-after-lost-ack",
  "installed-failed-candidate-releases-real-asset",
  "installed-same-head-reconstruction-has-new-physical-owner",
  "installed-original-incomplete-cleanup-and-current-recovery",
  "installed-process-loss-refuses-fabricated-cleanup-and-fallback",
  "installed-close-joins-pending-physical-acquisition",
  "installed-rollback-reuses-verified-bytes-with-fresh-current-authority",
] as const;
const installedControls = ["installed-drop-required-cold-contribution-rejected", "installed-premature-held-native-asset-release-rejected"] as const;

async function verifyOmissionRevisionRange(connection: PostgresCluster["connection"]) {
  const digestValue = "sha256:" + "a".repeat(64);
  const facts = { repository: "registry.example/document", digest: digestValue, publisher: "publisher/test", publisherKeyDigest: digestValue,
    ...installedDocumentContract, entry: "entry.mjs", files: [{ path: "entry.mjs", digest: digestValue, size: 1, kind: "module" },
      { path: "note.txt", digest: digestValue, size: 1, kind: "asset" }], signatureProfile: "cosign-direct-key", executableProfile: "self-contained-esm-v1" };
  const expectedReference = { repository: facts.repository, digest: digestValue, publisherId: facts.publisher, publisherKeyDigest: digestValue,
    transport: "https", signatureBytes: [], expected: installedDocumentContract };
  let positive = 0; let negative = 0;
  for (const coordinate of ["extensionPoint", "contract"]) {
    for (const revision of [2147483648, Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER + 1]) {
      const omitted = { id: "document.optional-high", extensionPoint: installedDocumentPoint,
        contract: { id: "author/optional-theme", revision: 1 }, operation: "add", reason: "unsupported-revision",
        [coordinate]: { id: coordinate === "extensionPoint" ? installedDocumentPoint.id : "author/optional-theme", revision } };
      const description = { facts, contributionId: "document.view", capability: "read-document",
        asset: { path: "note.txt", digest: digestValue, size: 1 }, omitted: [omitted] };
      const accepted = revision <= Number.MAX_SAFE_INTEGER;
      assert.equal(await sql(connection, "SELECT test_lmu_authority.valid_description(:'description'::jsonb, :'reference'::jsonb);",
        { description: JSON.stringify(description), reference: JSON.stringify(expectedReference) }), accepted ? "t" : "f");
      if (accepted) { positive += 1; } else { negative += 1; }
    }
  }
  return { maximum: Number.MAX_SAFE_INTEGER, positive, negative };
}

async function installedInputs(fixture: Fixture, registry: NativeRegistry, tools: RegistryTools, external = false): Promise<InstalledCaseInputs> {
  const prefix = external ? "external-author-" : "installed-";
  const author = external ? fixture.externalAuthor : { source: fixture.authorSource, consumer: fixture.consumer, identity: fixture.identities.author };
  const ordinaryArchives = external ? { "@fixture/author-document": fixture.externalAuthor.archive } : fixture.identities.archives;
  const notes = { plain: "Plain author note — α🌿", marked: "Marked author note — β🌿" };
  const required = { schemaVersion: 2, id: "document.view", extensionPoint: installedDocumentPoint,
    contract: { id: installedDocumentContract.contract, revision: 1 }, operation: "add", required: true,
    payload: { capability: "read-document", asset: "note.txt" } };
  const optional = { schemaVersion: 2, id: "document.optional-theme", extensionPoint: installedDocumentPoint,
    contract: { id: "author/optional-theme", revision: 1 }, operation: "add", required: false, payload: { theme: "quiet" } };
  const source = author.source;
  const plain = await registry.publishDocument(prefix + "plain", source, { variant: "plain", note: notes.plain });
  const marked = await registry.publishDocument(prefix + "marked", source, { variant: "marked", note: notes.marked });
  const requiredUnknown = await registry.publishDocument(prefix + "required-unknown", source, { variant: "plain", note: notes.plain,
    contributions: [required, optional, { schemaVersion: 2, id: "document.required-extra", extensionPoint: installedDocumentPoint,
      contract: { id: "author/required-extra", revision: 1 }, operation: "add", required: true, payload: {} }] });
  const revisionMismatch = await registry.publishDocument(prefix + "revision-mismatch", source, { variant: "plain", note: notes.plain,
    contributions: [{ ...required, contract: { ...required.contract, revision: 2 } }, optional] });
  const grantExpansion = await registry.publishDocument(prefix + "grant-expansion", source, { variant: "plain", note: notes.plain,
    contributions: [{ ...required, payload: { capability: "write-document", asset: "note.txt" } }, optional] });
  const signed = { plain, marked, requiredUnknown, revisionMismatch, grantExpansion };
  const artifacts = { plain: reference(plain), marked: reference(marked), requiredUnknown: reference(requiredUnknown),
    revisionMismatch: reference(revisionMismatch), grantExpansion: reference(grantExpansion) };
  const identities: Record<string, unknown> = {};
  for (const [name, artifact] of Object.entries(signed)) {
    assert.deepEqual(artifact.trustedPublisher, plain.trustedPublisher, "every selected artifact must use the same actual trusted publisher");
    assert.equal(artifact.registryConfig, plain.registryConfig);
    const executable = await readFile(await registry.moduleBlob(artifact), "utf8");
    assert.equal(executable.slice(0, source.length), source, "the signed executable must preserve the exact ordinary semantic bytes");
    assert.ok(executable.length > source.length, "the signed fixture must select its real author factory after the shared implementation");
    const canonical = reference(artifact);
    identities[name] = { repository: artifact.repository, digest: artifact.digest, expected: artifact.expected,
      executableSha256: digest(executable), semanticPrefixSha256: digest(source), signatureSha256: digest(Buffer.from(artifact.signatureBytes)),
      signatureBytes: artifact.signatureBytes.length, referenceJsonBytes: Buffer.byteLength(JSON.stringify(canonical), "utf8"),
      publisherId: canonical.publisherId, publisherKeyDigest: canonical.publisherKeyDigest };
  }
  await writeFile(join(fixture.destination, external ? "external-author/installed-fixtures.json" : "installed-fixtures.json"), JSON.stringify({ author: author.identity,
    archives: fixture.identities.archives, ...(external ? { ordinaryConsumerArchives: ordinaryArchives } : {}),
    tools: nativeReleases, artifacts: identities }, null, 2) + "\n");
  assert.ok(plain.registryConfig !== undefined);
  return { config: { tools: { oras: tools.oras, cosign: tools.cosign }, trustedPublisher: plain.trustedPublisher, registryConfig: plain.registryConfig },
    artifacts, notes, consumer: author.consumer, authorSource: source };
}

async function reportCampaignFailure(fixture: Fixture, failures: unknown[],
  custody: { readonly released: boolean; readonly removed: boolean; readonly stopped: boolean; readonly registryStopped: boolean; readonly desktopStopped: boolean; readonly cohortsStopped: boolean; readonly clusterDirectory: string | undefined }): Promise<never> {
  try {
    await writeFile(join(fixture.destination, "cleanup-failures.json"), JSON.stringify({ complete: false, returnedCustodyReleased: custody.released,
      retainedConsumer: custody.removed ? null : fixture.temporary, registryStopped: custody.registryStopped, desktopStopped: custody.desktopStopped, cohortsStopped: custody.cohortsStopped,
      retainedPostgres: custody.clusterDirectory === undefined ? "see native startup owner diagnostic" : custody.stopped ? null : custody.clusterDirectory,
      failures: failures.map(cause => cause instanceof Error ? cause.stack ?? cause.message : String(cause)) }, null, 2) + "\n");
  } catch (observation) { failures.push(observation); }
  if (failures.length === 1) { throw failures[0]; }
  throw new AggregateError(failures, "native PostgreSQL qualification and/or cleanup failed");
}

async function joinCohorts(campaign: Campaign | undefined, failures: unknown[]): Promise<boolean> {
  let stopped = campaign?.cohorts === undefined;
  try { await campaign?.cohorts?.close(); stopped = true; } catch (cause) { failures.push(cause); }
  const bridges = await Promise.allSettled(campaign?.owners.map(owner => owner.settleCohortBridge()) ?? []);
  for (const outcome of bridges) { if (outcome.status === "rejected") { failures.push(outcome.reason); } }
  return stopped && bridges.every(outcome => outcome.status === "fulfilled");
}

async function joinCampaignOwners(native: NativeOwners, failures: unknown[]) {
  const { cluster, campaign, registry } = native;
  let desktopStopped = false;
  try { desktopStopped = await joinDesktop(native.desktop); } catch (cause) { failures.push(cause); }
  // Every native owner is attempted even after a prior join failure. Preserve
  // the primary error and each cleanup failure; never erase a stable lock inode
  // while any of its real owners or orphan SQL clients may still exist.
  const owners = await Promise.allSettled(campaign?.owners.map(owner => owner.terminate()) ?? []);
  for (const outcome of owners) { if (outcome.status === "rejected") { failures.push(outcome.reason); } }
  const cohortsStopped = await joinCohorts(campaign, failures);
  let stopped = cluster === undefined;
  try { await cluster?.close(); stopped = true; } catch (cause) { failures.push(cause); }
  const clients = await Promise.allSettled([...(campaign?.orphanClients ?? [])].map(pid =>
    eventually("orphan client exited after actual PostgreSQL stop", () => processState(pid), value => ["gone", "Z", "X"].includes(value))));
  for (const outcome of clients) { if (outcome.status === "rejected") { failures.push(outcome.reason); } }
  // Constructor failure may retain native cleanup debt without returning its
  // handle. Preserve its files until that unreturned custody is resolved.
  let registryStopped = !native.registryConstructionStarted;
  try { if (registry !== undefined) { await registry.close(); registryStopped = true; } }
  catch (cause) { failures.push(cause); }
  const released = [stopped, registryStopped, desktopStopped, cohortsStopped, owners.every(outcome => outcome.status === "fulfilled"), clients.every(outcome => outcome.status === "fulfilled")].every(Boolean);
  return { released, stopped, registryStopped, desktopStopped, cohortsStopped, clusterDirectory: cluster?.directory };
}

async function settleCampaign(fixture: Fixture, native: NativeOwners, failures: unknown[]): Promise<void> {
  const custody = await joinCampaignOwners(native, failures);
  let removed = false;
  if (custody.released) { try { await fixture.dispose(); removed = true; } catch (cause) { failures.push(cause); } }
  else { failures.push(new Error("native custody requires recovery; retained consumer " + fixture.temporary + "; PostgreSQL " + (custody.clusterDirectory ?? "see native startup diagnostic"))); }
  if (failures.length > 0) { await reportCampaignFailure(fixture, failures, { ...custody, removed }); }
}

async function nativeSourceHashes(schema: string): Promise<Record<string, string>> {
  const sources: Record<string, string> = { "schema.sql": digest(schema) };
  for (const path of ["tests/qualification/postgres-authority/scenarios.ts", "tests/qualification/postgres-authority/renewal-scenarios.ts",
    "tests/qualification/postgres-authority/history.ts", "tests/module/postgres-history-cases.ts",
    "tests/qualification/postgres-authority/host-close.ts",
    "tests/module/postgres-history-native-cases.ts",
    "tests/qualification/postgres-authority/scenario-support.ts", "tests/qualification/postgres-authority/installed-lifecycle-cases.ts",
    "tests/qualification/postgres-authority/installed-plugin-assertions.ts",
    "tests/qualification/postgres-authority/cohort-scenarios.ts", "tests/qualification/postgres-authority/cohort-owner.ts",
    "tests/qualification/postgres-authority/cohort-owner-check.ts", "tests/qualification/postgres-authority/cohort-owner-probe.ts",
    "tests/qualification/postgres-authority/cohort-proxy.ts", "tests/qualification/postgres-authority/cohort-wire.ts",
    "tests/qualification/postgres-authority/cohort-child.ts", "tests/qualification/postgres-authority/cohort-generation.ts",
    "tests/qualification/composed-document/src/features/document-runtime/application/use-cases/consume-document-stream.ts",
    "tests/qualification/composed-document/src/features/document-runtime/application/ports/document-stream/contract.ts",
    "tests/qualification/composed-document/hosts/observation/policy.ts", "tests/qualification/composed-document/hosts/decoration/policy.ts",
    "tests/qualification/plugin-contract/plugin-contract.ts", "tests/qualification/plugin-contract/plugin-points.ts",
    "tests/qualification/plugin-contract/plugin-planning.ts", "tests/qualification/plugin-contract/plugin-author.ts",
    "tests/qualification/postgres-authority/observation-bridge.ts", "tests/module/postgres-plugin-inputs.ts",
    "tests/module/postgres-cohort-owner-cases.ts",
    "tests/qualification/postgres-authority/installed-owner.ts", "tests/qualification/postgres-authority/installed-contract.ts",
    "tests/qualification/postgres-authority/management.ts", "tests/qualification/postgres-authority/management-cases.ts",
    "tests/qualification/postgres-authority/management-wire.ts", "tests/qualification/postgres-authority/management-ingress.ts",
    "tests/qualification/desktop-document/main.ts", "tests/qualification/desktop-document/preload.ts",
    "tests/qualification/desktop-document/renderer.ts", "tests/qualification/desktop-document/management-client.ts",
    "tests/module/desktop-cases.ts", "tests/module/desktop-author-edit.ts", "tests/module/desktop-independent-consumers.ts",
    "tests/module/desktop-lifecycle-cases.ts", "tests/module/desktop-receiver-cases.ts",
    "tests/module/desktop-support.ts", "tests/module/desktop-package-fixture.ts", "tests/module/desktop-inputs.ts",
    "tests/module/desktop-custom-view-case.ts", "tests/qualification/desktop-guest/delivery.ts",
    "tests/qualification/postgres-authority/artifact-generation.ts", "tests/qualification/postgres-authority/artifact-loader.ts",
    "tests/qualification/postgres-authority/signed-document-composition.ts",
    "tests/module/postgres-authority-e2e.test.ts", "tests/module/postgres-installed-rollback.ts", "tests/module/postgres-capacity-cases.ts", "tests/module/postgres-package-fixture.ts", "tests/module/ef-registry.ts",
    "tests/module/ef-package-fixture.ts", "tests/qualification/portable-document/consumer/author-document.ts",
    "tests/module/fixtures/author/document-view.ts.txt"]) {
    sources[path] = digest(await readFile(join(root, path)));
  }
  return sources;
}

await test("installed LMU with PostgreSQL authority, signed lifecycle and native Desktop management", { timeout: 600_000 }, async context => {
  assert.equal(process.platform, "linux"); assert.equal(process.arch, "x64");
  const directory = process.env["EF_ARTIFACT_TOOLS_DIR"];
  assert.ok(directory !== undefined && directory.length > 0, "the selected real native artifact tools must be installed; no skip or substitute");
  const tools = await selectedRegistryTools(directory);
  const fixture = await preparePostgresFixture();
  let cluster: PostgresCluster | undefined;
  let campaign: Campaign | undefined;
  let registry: NativeRegistry | undefined;
  let registryConstructionStarted = false;
  let desktop: DesktopCampaign | undefined;
  let rows: readonly EvidenceRow[] = [];
  const failures: unknown[] = [];
  try {
    await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: false, rows: [] }) + "\n");
    const desktopFixture = await prepareDesktopFixture(fixture);
    const desktopDirectory = join(fixture.temporary, "desktop-native"); await mkdir(desktopDirectory, { mode: 0o700 });
    desktop = { fixture: desktopFixture, directory: desktopDirectory, destination: fixture.destination, sessions: [], unresolvedLaunches: 0 };
    cluster = await startPostgres();
    const schema = await readFile(join(root, "tests/qualification/postgres-authority/schema.sql"), "utf8");
    await sql(cluster.connection, schema);
    await writeFile(join(fixture.destination, "omission-revision-controls.json"),
      JSON.stringify(await verifyOmissionRevisionRange(cluster.connection), null, 2) + "\n");
    const sources = await nativeSourceHashes(schema);
    await writeFile(join(fixture.destination, "native-identities.json"), JSON.stringify({ ...fixture.identities,
      postgres: cluster.versions, flock: execFileSync("flock", ["--version"], { encoding: "utf8" }).trim(), sources,
      tools: nativeReleases, desktop: desktopFixture.evidence,
      profile: "single Linux host, stable flock inode, pure and verified signed documents, canonical PostgreSQL sole-writer authority" }, null, 2) + "\n");
    campaign = { connection: cluster.connection, directory: join(fixture.temporary, "owners"), script: fixture.script, owners: [], orphanClients: new Set() };
    rows = await runCampaign(campaign, async progress => {
      context.diagnostic(progress.at(-1)?.name ?? "native campaign");
      await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: false, rows: progress }, null, 2) + "\n");
    });
    assert.equal(rows.filter(row => row.outcome === "passed").length, 18);
    assert.equal(rows.filter(row => row.outcome === "rejected").length, 4);
    const authorityRows = rows;
    const managementRows = await runManagementCases(campaign, async progress => {
      context.diagnostic(progress.at(-1)?.name ?? "management reference campaign");
      await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: false, rows: [...authorityRows, ...progress] }, null, 2) + "\n");
    });
    assert.equal(managementRows.filter(row => row.outcome === "passed").length, 3);
    assert.equal(managementRows.filter(row => row.outcome === "rejected").length, 1);
    rows = [...authorityRows, ...managementRows];
    const ordinaryRows = rows;
    const publisher = join(fixture.temporary, "publisher"); await mkdir(publisher);
    registryConstructionStarted = true;
    registry = await createEfRegistry(publisher, tools);
    const input = await installedInputs(fixture, registry, tools);
    await runPublicHostDocument(fixture, cluster, input);
    context.diagnostic("Installed public PostgreSQL Host + EF + GM + Resources journey and restart passed");
    const installedBaseline = await runInstalledCases(campaign, input, async progress => {
      context.diagnostic(progress.at(-1)?.name ?? "installed lifecycle campaign");
      await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: false, rows: [...ordinaryRows, ...progress] }, null, 2) + "\n");
    });
    rows = [...ordinaryRows, ...installedBaseline];
    const rollback = await runInstalledRollback(campaign, input, desktop);
    const installedRows = [...installedBaseline, rollback];
    context.diagnostic(rollback.name);
    await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: false, rows: [...ordinaryRows, ...installedRows] }, null, 2) + "\n");
    assert.deepEqual(installedRows.filter(row => row.outcome === "passed").map(row => row.name).toSorted(), installedNames.toSorted());
    assert.deepEqual(installedRows.filter(row => row.outcome === "rejected").map(row => row.name).toSorted(), installedControls.toSorted());
    rows = [...ordinaryRows, ...installedRows];
    const beforePlugins = rows;
    const pluginInput = await installedPluginInputs(fixture, registry, input);
    const pluginRows = await runPluginCases(campaign, pluginInput, async progress => {
      context.diagnostic(progress.at(-1)?.name ?? "installed four-mode lifecycle campaign");
      await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: false, rows: [...beforePlugins, ...progress] }, null, 2) + "\n");
    });
    assert.deepEqual(pluginRows.map(row => row.name), ["installed-four-mode-exact-lock-whole-journey", "installed-four-mode-output-validator-no-fallback"]);
    assert.ok(pluginRows.every(row => row.outcome === "passed"));
    rows = [...beforePlugins, ...pluginRows];
    const beforeExternal = rows;
    const externalInput = await installedInputs(fixture, registry, tools, true);
    const authorStarted = performance.now();
    const journey = await installedCaseSupport.fullJourney(campaign, externalInput, "external-author-journey", "external-author-sibling");
    rows = [...beforeExternal, { name: "external-signed-author-whole-journey", outcome: "passed", evidence: { journey, machineMs: performance.now() - authorStarted } }];
    await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: false, rows }, null, 2) + "\n");
    context.diagnostic("external-signed-author-whole-journey");
    const coldStarted = performance.now();
    const cold = await installedCaseSupport.coldBoundaries(campaign, externalInput, "external-author-cold");
    rows = [...rows, { name: "external-signed-author-cold-negotiation", outcome: "passed", evidence: { cold, machineMs: performance.now() - coldStarted } }];
    await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: false, rows }, null, 2) + "\n");
    context.diagnostic("external-signed-author-cold-negotiation");
    const installedHistory = rows;
    const capacityRows = await runCapacityCases(campaign, input, async progress => {
      context.diagnostic(progress.at(-1)?.name ?? "finite durable history campaign");
      await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: false, rows: [...installedHistory, ...progress] }, null, 2) + "\n");
    });
    assert.deepEqual(capacityRows.map(row => row.name), capacityNames); assert.ok(capacityRows.every(row => row.outcome === "passed"));
    rows = [...installedHistory, ...capacityRows];
    const beforeHistory = rows;
    const historyRows = await runHistoryCases(campaign, async progress => {
      context.diagnostic(progress.at(-1)?.name ?? "quiescent history eras campaign");
      await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: false, rows: [...beforeHistory, ...progress] }, null, 2) + "\n");
    });
    assert.deepEqual(historyRows.map(row => row.name), historyNames); assert.ok(historyRows.every(row => row.outcome === "passed"));
    rows = [...beforeHistory, ...historyRows];
    const beforeHistoryNative = rows;
    const historyNativeRows = await runHistoryNativeCases(campaign, input, async progress => {
      context.diagnostic(progress.at(-1)?.name ?? "native history era lifecycle campaign");
      await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: false, rows: [...beforeHistoryNative, ...progress] }, null, 2) + "\n");
    });
    assert.deepEqual(historyNativeRows.map(row => row.name), historyNativeNames); assert.ok(historyNativeRows.every(row => row.outcome === "passed"));
    rows = [...beforeHistoryNative, ...historyNativeRows];
    const lifecycleRows = rows;
    const desktopRegistry = registry;
    const desktopRows = await runDesktopCases(campaign, desktop, input, {
      prepareAuthor: () => buildDesktopAuthorCandidate(fixture, desktopRegistry, input),
      report: async progress => {
        context.diagnostic(progress.at(-1)?.name ?? "native Desktop campaign");
        await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: false, rows: [...lifecycleRows, ...progress] }, null, 2) + "\n");
      },
    });
    assert.deepEqual(desktopRows.filter(row => row.outcome === "passed").map(row => row.name), desktopCases.map(([name]) => name));
    assert.deepEqual(desktopRows.filter(row => row.outcome === "rejected").map(row => row.name), ["desktop-unapproved-native-sender-defect-rejected"]);
    rows = [...lifecycleRows, ...desktopRows];
    const qualifiedBaseline = rows;
    const cohortRows = await runCohortCases(campaign, input, async progress => {
      context.diagnostic(progress.at(-1)?.name ?? "native process cohort campaign");
      await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: false, rows: [...qualifiedBaseline, ...progress] }, null, 2) + "\n");
    });
    assert.deepEqual(cohortRows.filter(row => row.outcome === "passed").map(row => row.name), [...cohortNames]);
    assert.deepEqual(cohortRows.filter(row => row.outcome === "rejected").map(row => row.name), [...cohortControls]);
    rows = [...qualifiedBaseline, ...cohortRows];
    const ownerRows = await runCohortOwnerCases(fixture.consumer);
    assert.deepEqual(ownerRows.filter(row => row.outcome === "passed").map(row => row.name), [...cohortOwnerNames]);
    assert.deepEqual(ownerRows.filter(row => row.outcome === "rejected").map(row => row.name), [...cohortOwnerControls]);
    rows = [...rows, ...ownerRows];
    await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: false, rows }, null, 2) + "\n");
    assert.equal(new Set(rows.map(row => row.name)).size, rows.length, "native evidence rows must name distinct executed cases");
    assert.equal(rows.filter(row => row.outcome === "passed").length, 42 + cohortNames.length + cohortOwnerNames.length + historyNames.length + historyNativeNames.length);
    assert.equal(rows.filter(row => row.outcome === "rejected").length, 8 + cohortControls.length + cohortOwnerControls.length);
    assert.equal(campaign.orphanClients.size, 0, "a deliberately orphaned native SQL client is still unsettled");
    await writeFile(join(fixture.destination, "postgres-server.log"), await cluster.log());
  } catch (cause) {
    failures.push(cause);
    const detail = cause instanceof Error ? cause.stack ?? cause.message : String(cause);
    try {
      await writeFile(join(fixture.destination, "failure.txt"), detail + "\n" + (campaign?.owners.map(owner => owner.native.stderr()).join("\n") ?? ""));
      if (cluster) { await writeFile(join(fixture.destination, "postgres-server.log"), await cluster.log()); }
    } catch (observation) { failures.push(observation); }
  }
  await settleCampaign(fixture, { cluster, campaign, registry, registryConstructionStarted, desktop }, failures);
  // A passing manifest includes the actual native teardown, not only assertions
  // that ran before a possibly failed close/stop operation.
  await writeFile(join(fixture.destination, "results.json"), JSON.stringify({ complete: true, publicAuthorityLaws: 8, rows }, null, 2) + "\n");
});
