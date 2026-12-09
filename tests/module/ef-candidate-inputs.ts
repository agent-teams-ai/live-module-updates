import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { lstat, readFile, realpath } from "node:fs/promises";
import { basename, join } from "node:path";
import { digest, object, root, run } from "./pack-operation.ts";

const names = ["@ef-qualification/document-review-contract", "@ef-qualification/candidate-admission",
  "@private/c6a-resolver-spike"] as const;

/** Retained private TEST artifacts; this verifies bytes and provenance fields, not public admission. */
export async function readCandidateInputs() {
  const directory = await realpath(join(root, "tests/module/fixtures/c6a"));
  const bytes = await readFile(join(directory, "package-inputs.json"));
  const record = object(JSON.parse(bytes.toString("utf8")));
  assert.equal(record["schemaVersion"], 1); assert.equal(record["profile"], "private-c6a-candidate");
  const producer = object(record["producer"]);
  assert.equal(producer["repository"], "agent-teams-ai/extension-foundation");
  assert.ok(typeof producer["sourceRevision"] === "string");
  assert.match(producer["sourceRevision"], /^[a-f0-9]{40}$/u);
  assert.ok(typeof producer["sourceInputsSha256"] === "string");
  assert.match(producer["sourceInputsSha256"], /^[a-f0-9]{64}$/u);
  const sourceInputs = producer["sourceInputs"];
  assert.ok(Array.isArray(sourceInputs) && sourceInputs.length > 0);
  const sourcePaths = sourceInputs.map((value: unknown) => {
    const entry = object(value);
    assert.ok(typeof entry["path"] === "string");
    assert.ok(typeof entry["sha256"] === "string");
    assert.match(entry["sha256"], /^[a-f0-9]{64}$/u);
    return entry["path"];
  });
  assert.deepEqual(sourcePaths, [...new Set(sourcePaths)].toSorted());
  assert.equal(digest(JSON.stringify(sourceInputs)), producer["sourceInputsSha256"]);
  assert.ok(Array.isArray(record["archives"]));
  assert.equal(record["archives"].length, names.length);
  const archives = await Promise.all(record["archives"].map(async (value: unknown) => {
    const entry = object(value);
    const name = entry["name"]; const file = entry["file"];
    assert.ok(typeof name === "string" && names.some(expected => expected === name));
    assert.ok(typeof file === "string" && file === basename(file) && file.endsWith(".tgz"));
    const path = join(directory, file); assert.equal(await realpath(path), path); assert.ok((await lstat(path)).isFile());
    const content = await readFile(path);
    const sha256 = digest(content); const integrity = "sha512-" + createHash("sha512").update(content).digest("base64");
    assert.equal(entry["sha256"], sha256); assert.equal(entry["integrity"], integrity);
    const manifest = object(JSON.parse(run("tar", ["-xOzf", path, "package/package.json"], directory)));
    assert.equal(manifest["name"], name); assert.equal(manifest["version"], "0.0.0"); assert.equal(manifest["private"], true);
    assert.deepEqual(manifest["dependencies"] ?? {}, {}); assert.deepEqual(manifest["optionalDependencies"] ?? {}, {});
    assert.deepEqual(manifest["peerDependencies"] ?? {}, name === "@ef-qualification/candidate-admission" ? {
      "@extension-foundation/core": "0.0.0", "@ef-qualification/document-review-contract": "0.0.0",
    } : {});
    return { name, version: "0.0.0", path, sha256, integrity };
  }));
  assert.deepEqual(archives.map(value => value.name).toSorted(), [...names].toSorted());
  return { record, bytes, archives };
}
