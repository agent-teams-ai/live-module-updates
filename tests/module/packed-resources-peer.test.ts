import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { root } from "./pack-operation.ts";
import { selectPackedResourcesPeer } from "./packed-resources-peer.ts";

const current = { path: "/selected/current.tgz", version: "0.3.0", sha256: "selected-sha", integrity: "selected-integrity" } as const;

test("retained 0.1 uses the pinned old peer; current keeps the selected peer", async () => {
  assert.equal(await selectPackedResourcesPeer("current", current, root), current);
  assert.equal(await selectPackedResourcesPeer("retained-current", current, root), current);
  const legacy = await selectPackedResourcesPeer("retained", current, root);
  assert.equal(legacy.version, "0.2.2");
  assert.equal(legacy.sha256, "1851b36614f4a7f7ff896dba25754e6b5b053db725bb58f6f68c1173c6041707");
});

test("retained peer refuses missing or changed bytes rather than falling back", async () => {
  const directory = await mkdtemp(join(tmpdir(), "lmu-retained-peer-"));
  try {
    await assert.rejects(() => selectPackedResourcesPeer("retained", current, directory), { code: "ENOENT" });
    const relative = "tests/module/fixtures/lmu/resources-0.2.2/get-modular-resources-0.2.2.tgz";
    const target = join(directory, relative);
    await mkdir(dirname(target), { recursive: true });
    await cp(join(root, relative), target);
    const bytes = await readFile(target);
    assert.ok(bytes.length > 0);
    bytes[0] = (bytes[0] ?? 0) ^ 1;
    await writeFile(target, bytes);
    await assert.rejects(() => selectPackedResourcesPeer("retained", current, directory), { code: "ERR_ASSERTION" });
  } finally { await rm(directory, { recursive: true, force: true }); }
});
