import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { readEfPointTestCohort, selectEfPointInputs } from "./ef-point-cohort.ts";

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
void test("explicit unqualified cohort cannot mix partial tuples, changed source captures or fall back", async () => {
  const directory = await mkdtemp(join(tmpdir(), "lmu-point-cohort-control-"));
  const previous = process.env["LMU_EF_TEST_COHORT"];
  try {
    const patch = "synthetic TEST patch"; const untracked = "synthetic TEST archive";
    const snapshot = JSON.stringify({ head: "a".repeat(40), "working.patch": { sha256: sha256(patch) }, "untracked.tgz": { sha256: sha256(untracked) } });
    for (const [file, bytes] of [["working.patch", patch], ["untracked.tgz", untracked], ["snapshot.json", snapshot]] as const) { await writeFile(join(directory, file), bytes); }
    const source = { head: "a".repeat(40), snapshot: { file: "snapshot.json", sha256: sha256(snapshot) },
      patch: { file: "working.patch", sha256: sha256(patch) }, untracked: { file: "untracked.tgz", sha256: sha256(untracked) } };
    const path = join(directory, "cohort.json");
    process.env["LMU_EF_TEST_COHORT"] = path;
    for (const record of [
      { schemaVersion: 1, profile: "unqualified-ef-point-test-cohort-v1", source, archives: [] },
      { schemaVersion: 1, profile: "unqualified-ef-point-test-cohort-v1", source: { ...source, head: "b".repeat(40) }, archives: [] },
      { schemaVersion: 1, profile: "unqualified-ef-point-test-cohort-v1", source: { ...source, patch: { ...source.patch, sha256: "0".repeat(64) } }, archives: [] },
    ]) {
      await writeFile(path, JSON.stringify(record));
      await assert.rejects(selectEfPointInputs(directory, []), { name: "AssertionError" });
    }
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
