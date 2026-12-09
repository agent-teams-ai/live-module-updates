import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { installedDocumentContract, type ArtifactReference } from "../qualification/postgres-authority/artifact-generation.ts";
import type { InstalledCaseInputs } from "../qualification/postgres-authority/installed-lifecycle-cases.ts";
import type { SignedArtifact } from "./ef-contract.ts";
import { runNative, type createEfRegistry } from "./ef-registry.ts";
import { digest, object } from "./pack-operation.ts";
import type { preparePostgresFixture } from "./postgres-package-fixture.ts";

type Fixture = Awaited<ReturnType<typeof preparePostgresFixture>>;
type Registry = Awaited<ReturnType<typeof createEfRegistry>>;

export function installedArtifactReference(artifact: SignedArtifact): ArtifactReference {
  assert.equal(artifact.transport, "loopback-http");
  assert.deepEqual(artifact.expected, installedDocumentContract);
  return { repository: artifact.repository, digest: artifact.digest, transport: "loopback-http", signatureBytes: artifact.signatureBytes,
    publisherId: artifact.trustedPublisher.id, publisherKeyDigest: artifact.trustedPublisher.keyDigest, expected: artifact.expected };
}

async function declarations(fixture: Fixture, tag: "A" | "B"): Promise<readonly unknown[]> {
  const program = 'import { pluginDeclarations } from "./out/plugin-author.js";\n'
    + 'console.log(JSON.stringify(pluginDeclarations(' + JSON.stringify(tag) + ')));\n';
  const result = await runNative(process.execPath, ["--input-type=module", "--eval", program],
    { cwd: fixture.consumer, timeout: 30_000, maxBuffer: 65_536 });
  const values: unknown = JSON.parse(result.stdout); assert.ok(Array.isArray(values));
  return values as readonly unknown[];
}

function release(version: string, values: readonly unknown[]): string {
  const extensions = values.map(value => {
    const contribution = object(value); const point = object(contribution["extensionPoint"]);
    return { point: point["id"], revision: point["revision"], operation: contribution["operation"] };
  });
  return JSON.stringify({ publisher: "publisher/lmu-joint-fixture", id: "format-plugin", version, target: "node/linux/x64",
    requires: [], host: [{ id: "document-host", range: "^1" }], peers: [], optional: [], provides: [], extensions, permissions: ["document/read"] });
}

/** The direct installed journey signs the real compiled author and the same four-point metadata as the composed Host. */
export async function installedPluginInputs(fixture: Fixture, registry: Registry, base: InstalledCaseInputs): Promise<InstalledCaseInputs> {
  const authoredA = await declarations(fixture, "A"); const authoredB = await declarations(fixture, "B");
  const metadataA = release("1.0.0", authoredA); const metadataB = release("1.1.0", authoredB);
  const source = (tag: "A" | "B", hooks = fixture.compiledPlugin): string => fixture.authorSource + "\n" + hooks
    + '\nconst selectedPluginWitness = globalThis["__lmuSignedFormatEvaluation"];\n'
    + 'if (selectedPluginWitness !== undefined) { selectedPluginWitness.modules.push(' + JSON.stringify(tag) + '); }\n';
  const plain = await registry.publishDocument("installed-plugin-a", source("A"),
    { variant: "plain", note: base.notes.plain, contributions: authoredA, release: metadataA });
  const marked = await registry.publishDocument("installed-plugin-b", source("B"),
    { variant: "marked", note: base.notes.marked, contributions: authoredB, release: metadataB });
  const wrongRevision = authoredB.map(value => {
    const contribution = object(value);
    return contribution["id"] === "document.format"
      ? { ...contribution, contract: { ...object(contribution["contract"]), revision: 2 } } : contribution;
  });
  const revisionMismatch = await registry.publishDocument("installed-plugin-revision", source("B"),
    { variant: "marked", note: base.notes.marked, contributions: wrongRevision, release: metadataB });
  const returnSite = "return reply;";
  assert.equal(fixture.compiledPlugin.split(returnSite).length, 2, "one actual authored decorator result boundary");
  const invalid = fixture.compiledPlugin.replace(returnSite,
    'if (reply.kind === "document") { return { ...reply, snapshot: { ...reply.snapshot, text: "x".repeat(257) } }; } return reply;');
  const invalidOutput = await registry.publishDocument("installed-plugin-output", source("B", invalid),
    { variant: "marked", note: base.notes.marked, contributions: authoredB, release: metadataB });
  const signed = { plain, marked, revisionMismatch, invalidOutput };
  const identities: Record<string, unknown> = {};
  for (const [name, artifact] of Object.entries(signed)) {
    assert.deepEqual(artifact.trustedPublisher, base.config.trustedPublisher);
    assert.equal(artifact.registryConfig, base.config.registryConfig);
    const executable = await readFile(await registry.moduleBlob(artifact), "utf8");
    assert.equal(executable.slice(0, fixture.authorSource.length), fixture.authorSource);
    identities[name] = { digest: artifact.digest, reference: installedArtifactReference(artifact), executableSha256: digest(executable),
      semanticPrefixSha256: digest(fixture.authorSource), signatureSha256: digest(Buffer.from(artifact.signatureBytes)) };
  }
  const pluginCatalog = { snapshot: "installed-private-c6a/1", entries: [
    { digest: plain.digest, metadata: metadataA }, { digest: marked.digest, metadata: metadataB },
    { digest: revisionMismatch.digest, metadata: metadataB }, { digest: invalidOutput.digest, metadata: metadataB },
  ] };
  await writeFile(join(fixture.destination, "installed-plugin-fixtures.json"), JSON.stringify({
    archives: fixture.identities.archives, author: fixture.identities.author, pluginSourceSha256: digest(fixture.compiledPlugin),
    catalog: pluginCatalog, artifacts: identities,
  }, null, 2) + "\n");
  return { ...base, config: { ...base.config, pluginCatalog }, artifacts: { ...base.artifacts,
    plain: installedArtifactReference(plain), marked: installedArtifactReference(marked),
    revisionMismatch: installedArtifactReference(revisionMismatch), invalidOutput: installedArtifactReference(invalidOutput) } };
}
