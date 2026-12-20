import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { isolateEfPointEvidence, readEfPointTestCohort, retainEfPointTestCohort, selectEfPointInputs } from "./ef-point-cohort.ts";

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
async function validCohort(directory: string) {
  const head = "a".repeat(40); const patch = "synthetic patch"; const untracked = "synthetic source archive";
  const snapshot = JSON.stringify({ head, "working.patch": { sha256: sha256(patch) }, "untracked.tgz": { sha256: sha256(untracked) } });
  for (const [file, bytes] of [["working.patch", patch], ["untracked.tgz", untracked], ["snapshot.json", snapshot]] as const) {
    await writeFile(join(directory, file), bytes);
  }
  const source = { head, snapshot: { file: "snapshot.json", sha256: sha256(snapshot) },
    patch: { file: "working.patch", sha256: sha256(patch) }, untracked: { file: "untracked.tgz", sha256: sha256(untracked) } };
  const names = ["@extension-foundation/core", "@extension-foundation/node-artifact",
    "@ef-qualification/document-review-contract", "@ef-qualification/candidate-admission"];
  const archives: { name: string; version: string; file: string; sha256: string; integrity: string }[] = [];
  for (const [index, name] of names.entries()) {
    const packageRoot = join(directory, "fixture-" + index); await mkdir(join(packageRoot, "package"), { recursive: true });
    const version = name.startsWith("@ef-") ? "0.0.0" : "0.1.0";
    const manifest = { name, version, ...(name.startsWith("@ef-") ? { private: true } : {}),
      dependencies: name.endsWith("/node-artifact") ? { "es-module-lexer": "3.0.5" } : {},
      peerDependencies: name.endsWith("/candidate-admission") ? { "@extension-foundation/core": "0.1.0", "@ef-qualification/document-review-contract": "0.0.0" } : {} };
    await writeFile(join(packageRoot, "package/package.json"), JSON.stringify(manifest));
    const file = "fixture-" + index + ".tgz";
    execFileSync("tar", ["-czf", join(directory, file), "-C", packageRoot, "package"]);
    const bytes = await readFile(join(directory, file));
    archives.push({ name, version, file, sha256: createHash("sha256").update(bytes).digest("hex"),
      integrity: "sha512-" + createHash("sha512").update(bytes).digest("base64") });
  }
  const path = join(directory, "cohort.json");
  const record = { schemaVersion: 1, profile: "unqualified-ef-point-test-cohort-v1", source, archives };
  await writeFile(path, JSON.stringify(record));
  return { record, path, archives };
}

void test("explicit unqualified cohort cannot mix partial tuples, changed source captures or fall back", async () => {
  const directory = await mkdtemp(join(tmpdir(), "lmu-point-cohort-control-"));
  const previous = process.env["LMU_EF_TEST_COHORT"];
  try {
    const { record, path } = await validCohort(directory);
    assert.equal((await readEfPointTestCohort(path)).archives.length, 4);
    process.env["LMU_EF_TEST_COHORT"] = path;
    for (const invalid of [
      { ...record, archives: [] },
      { ...record, source: { ...record.source, head: "b".repeat(40) } },
    ]) {
      await writeFile(path, JSON.stringify(invalid));
      await assert.rejects(selectEfPointInputs(directory, []), { name: "AssertionError" });
    }
    await writeFile(path, JSON.stringify(record));
    const patchPath = join(directory, record.source.patch.file); const patch = await readFile(patchPath);
    await writeFile(patchPath, "changed source bytes");
    await assert.rejects(selectEfPointInputs(directory, []), { name: "AssertionError" });
    await writeFile(patchPath, patch);
    assert.equal((await readEfPointTestCohort(path)).archives.length, 4);
    const link = join(directory, "alias.json"); await symlink(path, link);
    await assert.rejects(readEfPointTestCohort(link), { name: "AssertionError" });
  } finally {
    if (previous === undefined) { delete process.env["LMU_EF_TEST_COHORT"]; }
    else { process.env["LMU_EF_TEST_COHORT"] = previous; }
    await rm(directory, { recursive: true, force: true });
  }
});

void test("TEST cohort binds every archive and rejects rehashed incompatible adapter peers", async () => {
  const directory = await mkdtemp(join(tmpdir(), "lmu-point-archive-control-"));
  try {
    const { record, path, archives } = await validCohort(directory);
    await writeFile(path, JSON.stringify(record)); assert.equal((await readEfPointTestCohort(path)).archives.length, 4);
    const first = archives[0]; assert.ok(first); const original = first.sha256; first.sha256 = "0".repeat(64);
    await writeFile(path, JSON.stringify(record)); await assert.rejects(readEfPointTestCohort(path), { name: "AssertionError" }); first.sha256 = original;
    const adapter = archives[3]; assert.ok(adapter);
    const packageRoot = join(directory, "fixture-3");
    await writeFile(join(packageRoot, "package/package.json"), JSON.stringify({ name: adapter.name, version: adapter.version, private: true,
      peerDependencies: { "@extension-foundation/core": "0.0.0", "@ef-qualification/document-review-contract": "0.0.0" } }));
    execFileSync("tar", ["-czf", join(directory, adapter.file), "-C", packageRoot, "package"]);
    const changed = await readFile(join(directory, adapter.file));
    adapter.sha256 = createHash("sha256").update(changed).digest("hex"); adapter.integrity = "sha512-" + createHash("sha512").update(changed).digest("base64");
    await writeFile(path, JSON.stringify(record)); await assert.rejects(readEfPointTestCohort(path), { name: "AssertionError" });
  } finally { await rm(directory, { recursive: true, force: true }); }
});

void test("candidate then default evidence uses a fresh current tree and preserves the prior run", async () => {
  const root = await mkdtemp(join(tmpdir(), "lmu-point-evidence-"));
  try {
    for (const name of ["postgres-authority", "signed-composed-document"] as const) {
      const candidate = await isolateEfPointEvidence(root, name);
      await writeFile(join(candidate, "ef-point-test-cohort.json"), "candidate evidence");
      await writeFile(join(candidate, "candidate-only.tgz"), "candidate archive");
      const current = await isolateEfPointEvidence(root, name);
      assert.deepEqual(await readdir(current), []);
      const prior = (await readdir(root)).filter(file => file.startsWith(name + "-previous-"));
      assert.equal(prior.length, 1); const previous = prior[0]; assert.ok(previous !== undefined);
      assert.equal(await readFile(join(root, previous, "ef-point-test-cohort.json"), "utf8"), "candidate evidence");
      assert.equal(await readFile(join(root, previous, "candidate-only.tgz"), "utf8"), "candidate archive");
    }
  } finally { await rm(root, { recursive: true, force: true }); }
});

void test("retained TEST tuple revalidates independently after its original source disappears", async () => {
  const root = await mkdtemp(join(tmpdir(), "lmu-point-retained-"));
  try {
    const source = join(root, "source"); const evidence = join(root, "evidence");
    await mkdir(source); await mkdir(evidence);
    const { path } = await validCohort(source); const candidate = await readEfPointTestCohort(path);
    const retained = await retainEfPointTestCohort(evidence, candidate);
    await rm(source, { recursive: true });
    assert.deepEqual((await readEfPointTestCohort(retained)).record, candidate.record);
    assert.equal((await readdir(join(evidence, "ef-point-test-cohort"))).length, 8);
  } finally { await rm(root, { recursive: true, force: true }); }
});
