import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { digest, object, root, run } from "./pack-operation.ts";

export type FrozenConsumerInput = {
  readonly packet: { readonly path: string; readonly sha256: string; readonly bytes: number; readonly manifestSha256: string };
  readonly sources: readonly { readonly filename: string; readonly source: string; readonly sha256: string; readonly bytes: number }[];
  readonly expected: Readonly<Record<string, unknown>>;
  readonly provenance: {
    readonly retention: string; readonly examples: string; readonly archivePath: string; readonly archiveBytes: number;
    readonly sha256: string; readonly integrity: string; readonly node: string;
  };
  readonly memberHashes: Readonly<Record<string, string>>;
};

/** Read the sealed root/publication caller; installation and execution belong to the packed harness. */
export async function loadFrozenConsumerInput(): Promise<FrozenConsumerInput> {
  const path = join(root, "docs/research/evidence/lmu-retained-current-delivery-20261211/published-reader.tar.xz");
  const bytes = await readFile(path);
  const sha256 = digest(bytes);
  assert.equal(bytes.length, 104140, "frozen consumer packet byte count changed");
  assert.equal(sha256, "5d0ab083a92d0d2280a95552739fe99225f56532573dafc6f64ac58a4206ca66", "frozen consumer packet changed");
  const names = run("tar", ["-tJf", path], root).trimEnd().split(/\r?\n/u);
  const memberHashes: Record<string, string> = {};
  function member(name: string) {
    assert.equal(names.filter(candidate => candidate === name).length, 1, "missing or duplicate frozen member: " + name);
    const source = run("tar", ["-xOJf", path, name], root);
    const hash = digest(source);
    memberHashes[name] = hash;
    return { source, sha256: hash, bytes: Buffer.byteLength(source) };
  }
  const manifestName = "regular-files.manifest.json";
  const manifestMember = member(manifestName);
  assert.equal(member("regular-files.manifest.sha256").source, manifestMember.sha256 + "  " + manifestName + "\n",
    "frozen manifest sidecar differs from its bytes");
  const manifest = object(JSON.parse(manifestMember.source));
  assert.equal(manifest["schema"], 1);
  const files = manifest["files"];
  assert.ok(Array.isArray(files));
  const entries = files.map((entry: unknown) => object(entry));
  assert.equal(entries.length, manifest["regular_file_count"]);
  function verifiedMember(name: string) {
    const matches = entries.filter(entry => entry["path"] === name);
    assert.equal(matches.length, 1, "missing or duplicate frozen manifest entry: " + name);
    const entry = object(matches[0]);
    const content = member(name);
    assert.equal(content.bytes, entry["bytes"], "frozen member byte count differs: " + name);
    assert.equal(content.sha256, entry["sha256"], "frozen member digest differs: " + name);
    return content;
  }
  const sources = ["consumer-contract.ts", "consumer-authority.ts", "publication-contract.ts"]
    .map(filename => ({ filename, ...verifiedMember("consumer/" + filename) }));
  const { retention, examples, archivePath, archiveBytes, sha256: archiveSha256, integrity, node } =
    object(JSON.parse(verifiedMember("consumer/inputs.json").source));
  assert.ok(typeof retention === "string" && typeof examples === "string" && typeof archivePath === "string");
  assert.ok(typeof archiveBytes === "number" && Number.isSafeInteger(archiveBytes) && archiveBytes > 0);
  assert.ok(typeof archiveSha256 === "string" && typeof integrity === "string" && typeof node === "string");
  const expected = object(JSON.parse(verifiedMember("evidence/016-useful-publication/stdout.txt").source));
  return {
    packet: { path, sha256, bytes: bytes.length, manifestSha256: manifestMember.sha256 }, sources, expected,
    provenance: { retention, examples, archivePath, archiveBytes, sha256: archiveSha256, integrity, node }, memberHashes,
  };
}
