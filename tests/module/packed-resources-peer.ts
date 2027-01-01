import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export interface PackedResourcesPeer {
  readonly path: string;
  readonly version: string;
  readonly sha256: string;
  readonly integrity: string;
}

/** Keep the retained 0.1 consumer on its pinned public peer; current uses the selected development peer. */
export async function selectPackedResourcesPeer(kind: "current" | "retained" | "retained-current",
  current: PackedResourcesPeer, fixtureRoot: string): Promise<PackedResourcesPeer> {
  if (kind !== "retained") { return current; }
  const path = join(fixtureRoot, "tests/module/fixtures/lmu/resources-0.2.2/get-modular-resources-0.2.2.tgz");
  const bytes = await readFile(path);
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const integrity = "sha512-" + createHash("sha512").update(bytes).digest("base64");
  assert.equal(sha256, "1851b36614f4a7f7ff896dba25754e6b5b053db725bb58f6f68c1173c6041707");
  assert.equal(integrity, "sha512-gqBT2h3hz33hpKxuP21kqoP+JgMpAp735nWFqnNgCkkCxwtTE3rZdGzS2a5Oxlj0loo9t3R+2J0cODQ4ZX7D7w==");
  return { path, version: "0.2.2", sha256, integrity };
}
