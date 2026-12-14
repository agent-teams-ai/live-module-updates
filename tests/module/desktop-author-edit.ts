import assert from "node:assert/strict";
import { copyFile, mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { InstalledCaseInputs } from "../qualification/postgres-authority/installed-lifecycle-cases.ts";
import { prepareDocumentAuthorPackage } from "./ef-package-fixture.ts";
import { runNative, type createEfRegistry } from "./ef-registry.ts";
import { compilerVersion, digest, object, root } from "./pack-operation.ts";
import { installedArtifactReference } from "./postgres-plugin-inputs.ts";
import { qualifyIndependentAuthorPins } from "./desktop-independent-consumers.ts";
import type { preparePostgresFixture } from "./postgres-package-fixture.ts";

type Fixture = Awaited<ReturnType<typeof preparePostgresFixture>>;
type Registry = Awaited<ReturnType<typeof createEfRegistry>>;

/** Fixed author task using existing packer and publisher; no Host admission authority in the author workspace. */
export async function buildDesktopAuthorCandidate(fixture: Fixture, registry: Registry, input: InstalledCaseInputs) {
  const workspace = await mkdtemp(join(fixture.temporary, "desktop-author-edit-"));
  const original = await readFile(join(root, "tests/qualification/portable-document/consumer/author-document.ts"), "utf8");
  const marker = 'return note + "\\n[Document r" + current.revision + "]\\n> " + current.text;';
  assert.equal(original.split(marker).length, 2, "one concrete author source edit");
  const changed = original.replace(marker, marker.replace("current.text;", "current.text.toUpperCase();"));
  const sourcePath = join(workspace, "candidate.ts"); await writeFile(sourcePath, changed);
  const authored = await prepareDocumentAuthorPackage(workspace, sourcePath);
  assert.equal(authored.sourceSha256, digest(changed));
  assert.notEqual(authored.sourceSha256, fixture.identities.author.sourceSha256);
  assert.notEqual(authored.implementationSha256, fixture.identities.author.implementationSha256);

  const previewProgram = 'import { createMarkedDocumentView } from "./dist/index.js";\n'
    + 'const document = { read: () => ({ revision: 9, text: "  user-owned native document\\n第二行" }) };\n'
    + 'console.log(JSON.stringify({ output: createMarkedDocumentView(document, ' + JSON.stringify(input.notes.marked) + ').render() }));\n';
  const preview = await runNative(process.execPath, ["--input-type=module", "--eval", previewProgram], {
    cwd: join(workspace, "document-author"), env: {}, timeout: 30_000, maxBuffer: 65_536,
  });
  const expected = input.notes.marked + "\n[Document r9]\n>   USER-OWNED NATIVE DOCUMENT\n第二行";
  assert.deepEqual(object(JSON.parse(preview.stdout)), { output: expected });
  assert.equal(await readFile(join(workspace, "document-author/dist/index.js"), "utf8"), authored.source);
  assert.equal(digest(await readFile(authored.archive.path)), authored.archive.sha256);
  const artifact = await registry.publishDocument("desktop-authored-b", authored.source, { variant: "marked", note: input.notes.marked });
  assert.deepEqual(artifact.trustedPublisher, input.config.trustedPublisher);
  const reference = installedArtifactReference(artifact);
  assert.notEqual(reference.digest, input.artifacts.plain.digest);
  assert.notEqual(reference.digest, input.artifacts.marked.digest);
  const executable = await readFile(await registry.moduleBlob(artifact), "utf8");
  assert.equal(executable.slice(0, authored.source.length), authored.source);
  assert.equal(digest(authored.source), authored.implementationSha256);

  const evidence = { compiler: compilerVersion(), baseSourceSha256: digest(original), candidateSourceSha256: authored.sourceSha256,
    candidateEmitSha256: authored.implementationSha256, packageSha256: authored.archive.sha256, packageIntegrity: authored.archive.integrity,
    signedArtifact: reference.digest, signedExecutableSha256: digest(executable), previewDriverSha256: digest(previewProgram), expected };
  const output = join(fixture.destination, "desktop-author-edit"); await mkdir(output);
  await writeFile(join(output, "original.ts"), original);
  await writeFile(join(output, "candidate.ts"), changed);
  await writeFile(join(output, "candidate.js"), authored.source);
  await writeFile(join(output, "signed-entry.mjs"), executable);
  await writeFile(join(output, "preview.mjs"), previewProgram);
  await copyFile(authored.archive.path, join(output, "author-document.tgz"));
  await writeFile(join(output, "identity.json"), JSON.stringify(evidence, null, 2) + "\n");
  const originalPin = fixture.identities.archives["@fixture/author-document"];
  assert.ok(originalPin);
  const independent = await qualifyIndependentAuthorPins(workspace, {
    path: join(fixture.destination, "@fixture-author-document.tgz"),
    sha256: originalPin.sha256, integrity: originalPin.integrity,
  }, authored.archive);
  assert.equal(independent.beforeA.implementationSha256, fixture.identities.author.implementationSha256);
  assert.equal(independent.afterA.implementationSha256, authored.implementationSha256);
  const independentReport = JSON.stringify({ source: fixture.identities.source, node: process.version,
    compiler: compilerVersion(), ...independent }, null, 2) + "\n";
  await writeFile(join(output, "independent-consumers.json"), independentReport);
  return { reference, expected, evidence, independentConsumersSha256: digest(independentReport) };
}

export type DesktopAuthorCandidate = Awaited<ReturnType<typeof buildDesktopAuthorCandidate>>;
