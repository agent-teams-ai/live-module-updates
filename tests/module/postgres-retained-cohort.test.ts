import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import test from "node:test";
import { object, pack, root, run } from "./pack-operation.ts";
import { postgresRetainedArchives } from "./postgres-retained-cohort.ts";

void test("PostgreSQL retained GM cohort installs offline with one compatible Core", async () => {
  const archives = await postgresRetainedArchives(root);
  assert.deepEqual(await postgresRetainedArchives(root), archives, "repeated staging must preserve exact inputs");
  assert.deepEqual(archives.map(({ name, version }) => [name, version]), [
    ["@get-modular/resources", "0.2.2"], ["@get-modular/core", "0.8.0"], ["@get-modular/assembly", "0.8.0"],
  ]);
  const directory = await mkdtemp(join(tmpdir(), "lmu-postgres-retained-"));
  try {
    const lmu = join(root, "tests/module/fixtures/lmu/public-0.6.0/live-module-updates-0.6.0.tgz");
    await writeFile(join(directory, "package.json"), JSON.stringify({ private: true, type: "module", dependencies: {
      "live-module-updates": "file:" + lmu,
      ...Object.fromEntries(archives.map(archive => [archive.name, "file:" + archive.path])),
    } }));
    run("npm", ["install", "--offline", "--strict-peer-deps", "--engine-strict", "--ignore-scripts", "--no-audit", "--no-fund"], directory);
    const lock = object(object(JSON.parse(await readFile(join(directory, "package-lock.json"), "utf8")))["packages"]);
    assert.deepEqual(Object.keys(lock).toSorted(), ["", "node_modules/live-module-updates",
      ...archives.map(archive => "node_modules/" + archive.name)].toSorted());
    for (const archive of archives) {
      const installed = object(lock["node_modules/" + archive.name]);
      assert.equal(installed["version"], archive.version);
      assert.equal(installed["integrity"], archive.integrity);
    }
    const program = 'import assert from "node:assert/strict"; import { defineModule } from "@get-modular/core"; '
      + 'import { assemblyFor } from "@get-modular/assembly"; import { createScope } from "@get-modular/resources"; '
      + 'assert.equal(typeof defineModule, "function"); assert.equal(typeof assemblyFor, "function"); '
      + 'const scope = createScope({name:"retained-postgres-test"}); '
      + 'assert.equal((await scope.control.close()).complete, true);';
    run(process.execPath, ["--input-type=module", "--eval", program], directory);
  } finally { await rm(directory, { recursive: true, force: true }); }
});

void test("PostgreSQL retained GM cohort rejects absent or wrong-version archives", async () => {
  const directory = await mkdtemp(join(tmpdir(), "lmu-postgres-retained-controls-"));
  try {
    await assert.rejects(() => postgresRetainedArchives(directory), { code: "ENOENT" });
    const archives = await postgresRetainedArchives(root);
    for (const archive of archives) {
      const target = join(directory, relative(root, archive.path));
      await mkdir(dirname(target), { recursive: true });
      await cp(archive.path, target);
    }
    const currentCore = join(root, "node_modules/@get-modular/core");
    const manifest = object(JSON.parse(await readFile(join(currentCore, "package.json"), "utf8")));
    assert.equal(manifest["version"], "0.9.0");
    const wrong = await pack(currentCore, directory);
    const core = archives.find(archive => archive.name === "@get-modular/core"); assert.ok(core);
    await cp(wrong.path, join(directory, relative(root, core.path)));
    await assert.rejects(() => postgresRetainedArchives(directory), {
      code: "ERR_ASSERTION", message: /postgres\.fixture\.archive-integrity: @get-modular\/core/u,
    });
  } finally { await rm(directory, { recursive: true, force: true }); }
});
