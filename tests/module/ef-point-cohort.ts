import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { lstat, mkdir, readFile, realpath, rename, writeFile } from "node:fs/promises";
import { basename, dirname, isAbsolute, join } from "node:path";
import { stageRegistryPackage, type readEfRetainedInputs } from "./ef-package-fixture.ts";
import { digest, object, run } from "./pack-operation.ts";

type Archive = Awaited<ReturnType<typeof readEfRetainedInputs>>["archives"][number];
const versions: Readonly<Record<string, string>> = { "@extension-foundation/core": "0.1.0", "@extension-foundation/node-artifact": "0.1.0",
  "@ef-qualification/candidate-admission": "0.0.0", "@ef-qualification/document-review-contract": "0.0.0" };
const exact = (value: Record<string, unknown>, keys: readonly string[]) => { assert.deepEqual(Object.keys(value).toSorted(), [...keys].toSorted()); };
const text = (value: unknown): string => { assert.equal(typeof value, "string"); return String(value); };

/** Explicit unqualified TEST inputs, never a substitute for authenticated release/admission proof. */
export async function readEfPointTestCohort(path: string) {
  assert.ok(isAbsolute(path)); assert.equal(await realpath(path), path);
  assert.ok((await lstat(path)).isFile());
  const bytes = await readFile(path); assert.ok(bytes.length <= 65_536);
  const record = object(JSON.parse(bytes.toString("utf8")));
  exact(record, ["schemaVersion", "profile", "source", "archives"]);
  assert.equal(record["schemaVersion"], 1); assert.equal(record["profile"], "unqualified-ef-point-test-cohort-v1");
  const source = object(record["source"]); exact(source, ["head", "snapshot", "patch", "untracked"]);
  assert.match(text(source["head"]), /^[a-f0-9]{40}$/u);
  const directory = dirname(path);
  const captures: { file: string; bytes: Buffer }[] = [];
  async function captured(value: unknown): Promise<Buffer> {
    const descriptor = object(value); exact(descriptor, ["file", "sha256"]);
    const file = text(descriptor["file"]); assert.equal(file, basename(file));
    const target = join(directory, file); assert.equal(await realpath(target), target); assert.ok((await lstat(target)).isFile());
    const content = await readFile(target); assert.equal(digest(content), descriptor["sha256"]); captures.push({ file, bytes: content }); return content;
  }
  const snapshot = object(JSON.parse((await captured(source["snapshot"])).toString("utf8")));
  assert.equal(snapshot["head"], source["head"]);
  for (const name of ["patch", "untracked"]) {
    const descriptor = object(source[name]); await captured(descriptor);
    assert.equal(object(snapshot[text(descriptor["file"])] )["sha256"], descriptor["sha256"]);
  }
  assert.ok(Array.isArray(record["archives"])); assert.equal(record["archives"].length, 4);
  const archives: Archive[] = [];
  for (const entry of record["archives"]) {
    const descriptor = object(entry); exact(descriptor, ["name", "version", "file", "sha256", "integrity"]);
    const name = text(descriptor["name"]); const version = text(descriptor["version"]);
    assert.equal(version, versions[name]); assert.equal(archives.some(value => value.name === name), false);
    const file = text(descriptor["file"]); assert.equal(file, basename(file)); assert.ok(file.endsWith(".tgz"));
    const archivePath = join(directory, file); assert.equal(await realpath(archivePath), archivePath); assert.ok((await lstat(archivePath)).isFile());
    const content = await readFile(archivePath); assert.equal(digest(content), descriptor["sha256"]);
    const integrity = "sha512-" + createHash("sha512").update(content).digest("base64"); assert.equal(integrity, descriptor["integrity"]);
    const manifest = object(JSON.parse(run("tar", ["-xOzf", archivePath, "package/package.json"], directory)));
    assert.equal(manifest["name"], name); assert.equal(manifest["version"], version);
    assert.deepEqual(manifest["dependencies"] ?? {}, name === "@extension-foundation/node-artifact" ? { "es-module-lexer": "3.0.5" } : {});
    assert.deepEqual(manifest["optionalDependencies"] ?? {}, {});
    if (name.startsWith("@ef-qualification/")) { assert.equal(manifest["private"], true); }
    assert.deepEqual(manifest["peerDependencies"] ?? {}, name === "@ef-qualification/candidate-admission"
      ? { "@extension-foundation/core": "0.1.0", "@ef-qualification/document-review-contract": "0.0.0" } : {});
    archives.push({ name, version, path: archivePath, sha256: digest(content), integrity });
  }
  assert.deepEqual(archives.map(value => value.name).toSorted(), Object.keys(versions).toSorted());
  return { record, bytes, archives, captures };
}

/** Two bounded input choices: published point Core, or the complete explicit four-archive TEST tuple. */
export async function selectEfPointInputs(temporary: string, historical: readonly Archive[]) {
  const path = process.env["LMU_EF_TEST_COHORT"];
  if (path !== undefined) {
    const candidate = await readEfPointTestCohort(path);
    return { profile: "unqualified-ef-point-test-cohort-v1", archives: [...historical.filter(value => !(value.name in versions)), ...candidate.archives], candidate };
  }
  const core = await stageRegistryPackage("@extension-foundation/core", "0.1.0", temporary);
  return { profile: "published-point-core-current-test-v1", archives: [...historical.filter(value => value.name !== core.name && value.name !== "@ef-qualification/candidate-admission" && value.name !== "@ef-qualification/document-review-contract"), core], candidate: undefined };
}

/** Keep each current evidence tree free of prior candidate bytes; preserve every earlier run verbatim. */
export async function isolateEfPointEvidence(root: string, name: "postgres-authority" | "signed-composed-document") {
  await mkdir(root, { recursive: true });
  const directory = join(root, name);
  try { await rename(directory, join(root, name + "-previous-" + randomUUID())); }
  catch (cause) {
    if (!(cause instanceof Error && "code" in cause && cause.code === "ENOENT")) { throw cause; }
  }
  await mkdir(directory);
  return directory;
}

/** Retain a self-contained verified tuple without allowing its filenames to overwrite Host evidence. */
export async function retainEfPointTestCohort(destination: string, candidate: Awaited<ReturnType<typeof readEfPointTestCohort>>) {
  const directory = join(destination, "ef-point-test-cohort"); await mkdir(directory);
  const files = [...candidate.captures];
  for (const archive of candidate.archives) {
    const bytes = await readFile(archive.path); assert.equal(digest(bytes), archive.sha256);
    files.push({ file: basename(archive.path), bytes });
  }
  assert.equal(new Set(files.map(value => value.file)).size, files.length);
  assert.equal(files.some(value => value.file === "inputs.json"), false);
  for (const file of files) { await writeFile(join(directory, file.file), file.bytes, { flag: "wx" }); }
  await writeFile(join(directory, "inputs.json"), candidate.bytes, { flag: "wx" });
  return join(directory, "inputs.json");
}
