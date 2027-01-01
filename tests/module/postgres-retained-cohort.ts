import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Public archives and SHA-512 values are pinned by the afcb2273 root pnpm-lock.yaml.
const retained = [
  { name: "@get-modular/resources", version: "0.2.2",
    file: "tests/module/fixtures/lmu/resources-0.2.2/get-modular-resources-0.2.2.tgz",
    integrity: "sha512-gqBT2h3hz33hpKxuP21kqoP+JgMpAp735nWFqnNgCkkCxwtTE3rZdGzS2a5Oxlj0loo9t3R+2J0cODQ4ZX7D7w==" },
  { name: "@get-modular/core", version: "0.8.0",
    file: "tests/module/fixtures/lmu/postgres-retained-gm/get-modular-core-0.8.0.tgz",
    integrity: "sha512-c2zLxvmvSAZPtHXbURkT4LNydqVY2YGRbcoF58hc2tvNe/JzH/6cVZbpO3XEQZXJ2z4W3eBPK9vpN8U9wmXMMQ==" },
  { name: "@get-modular/assembly", version: "0.8.0",
    file: "tests/module/fixtures/lmu/postgres-retained-gm/get-modular-assembly-0.8.0.tgz",
    integrity: "sha512-UJjGxv+sXY6BzKXm+ffGAFC9gBK1CehDKQwz24LeLthUdhKT6WkZCjRPj8/Gr8XbFVx83pxdhxNtAXAdN/G5DQ==" },
] as const;

/** The installed PostgreSQL TEST keeps its original, version-coherent public GM cohort. */
export async function postgresRetainedArchives(fixtureRoot: string) {
  return Promise.all(retained.map(async ({ name, version, file, integrity }) => {
    const path = join(fixtureRoot, file);
    const bytes = await readFile(path);
    const actualIntegrity = "sha512-" + createHash("sha512").update(bytes).digest("base64");
    assert.equal(actualIntegrity, integrity, "postgres.fixture.archive-integrity: " + name);
    return { name, version, path, integrity, sha256: createHash("sha256").update(bytes).digest("hex") };
  }));
}
