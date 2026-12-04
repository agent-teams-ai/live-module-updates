import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { closeSync, fstatSync, lstatSync, openSync, readSync, unlinkSync, writeFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { matchContributions } from "@extension-foundation/core";
import { createScope } from "@get-modular/resources";
import type { CohortLaunchContent } from "./cohort-content.ts";

type Launch = CohortLaunchContent;
interface Document { readonly revision: number; readonly text: string }
interface Factory { readonly createDocumentView: (port: { readonly read: () => Document }, note: string) => unknown }
interface View { readonly render: () => unknown }
interface Asset { descriptor: number | undefined; readonly device: number; readonly inode: number }
const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isFactory = (value: unknown): value is Factory => record(value) && typeof value["createDocumentView"] === "function";
const isView = (value: unknown): value is View => record(value) && typeof value["render"] === "function";
const sha256 = (bytes: Uint8Array): string => "sha256:" + createHash("sha256").update(bytes).digest("hex");

/** Compare captured bytes with separately trusted facts before the first evaluation or asset effect. */
function checkedContent(operation: Launch): { readonly entry: Uint8Array; readonly note: Uint8Array } {
  const { expected, content } = operation;
  assert.ok(isDeepStrictEqual(content.facts, expected), "cohort.transfer-facts");
  assert.equal(expected.target, "node/linux/x64"); assert.equal(expected.scope, "lmu/installed-document");
  assert.equal(expected.contract, "lmu/document-view"); assert.equal(expected.revision, 1);
  assert.equal(expected.loader, "lmu-document-view-v1");
  assert.equal(expected.executableProfile, "self-contained-esm-v1");
  assert.equal(content.files.length, expected.files.length, "cohort.transfer-closure");
  const files = new Map<string, Uint8Array>();
  for (const [index, descriptor] of expected.files.entries()) {
    const file = content.files[index]; assert.ok(file);
    assert.equal(file.path, descriptor.path, "cohort.transfer-order");
    assert.equal(files.has(file.path), false, "cohort.transfer-duplicate");
    const bytes = Uint8Array.from(Buffer.from(file.base64, "base64"));
    assert.equal(bytes.byteLength, descriptor.size, "cohort.transfer-size");
    assert.equal(sha256(bytes), descriptor.digest, "cohort.transfer-digest"); files.set(file.path, bytes);
  }
  const modules = expected.files.filter(file => file.kind === "module");
  assert.equal(modules.length, 1, "cohort.self-contained-module"); assert.equal(modules[0]?.path, expected.entry);
  const metadataBytes = files.get("contributions.json"); const entry = files.get(expected.entry); const note = files.get("note.txt");
  assert.ok(entry && metadataBytes && note, "cohort.transfer-required-files");
  assert.ok(expected.files.some(file => file.kind === "asset" && file.path === "contributions.json"));
  assert.ok(expected.files.some(file => file.kind === "asset" && file.path === "note.txt"));
  const metadata: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(metadataBytes));
  const matches = matchContributions(metadata, [{ id: expected.contract, revision: expected.revision,
    validate: (value: unknown): value is { readonly capability: "read-document"; readonly asset: "note.txt" } =>
      record(value) && Object.keys(value).toSorted().join(",") === "asset,capability"
        && value["capability"] === "read-document" && value["asset"] === "note.txt" }]);
  assert.ok(matches.ok && matches.selected.length === 1 && matches.selected[0]?.required === true, "cohort.document-contribution");
  return { entry, note };
}

/** One fixed trusted document child owns its Resources scope, never SQL, grants or another process. */
export function openCohortGeneration(assetPath: string, accepting: () => boolean) {
  const scope = createScope({ name: "cohort-document" });
  let original: Promise<void> | undefined;
  let asset: Asset | undefined;
  let noteDigest: string | undefined;
  let noteSize = 0;
  let factory: Factory | undefined;
  let released = false;
  let evaluations = 0;
  function requireCurrent(): void {
    assert.ok(accepting() && !scope.resources.signal.aborted, "cohort.generation-sealed");
  }
  function release(value: Asset): void {
    if (value.descriptor !== undefined) {
      const actual = fstatSync(value.descriptor);
      assert.equal(actual.dev, value.device); assert.equal(actual.ino, value.inode);
      closeSync(value.descriptor); value.descriptor = undefined;
    }
    const actual = lstatSync(assetPath);
    assert.ok(!actual.isSymbolicLink() && actual.dev === value.device && actual.ino === value.inode, "cohort.asset-identity");
    unlinkSync(assetPath); released = true;
  }
  async function prepareOnce(operation: Launch): Promise<void> {
    const content = checkedContent(operation); requireCurrent();
    noteDigest = sha256(content.note); noteSize = content.note.byteLength;
    asset = await scope.resources.setup({ name: "companion-asset", setup: () => {
      requireCurrent(); const descriptor = openSync(assetPath, "wx+", 0o600);
      const actual = fstatSync(descriptor);
      const acquired: Asset = { descriptor, device: actual.dev, inode: actual.ino }; asset = acquired; return acquired;
    }, cleanup: release });
    assert.ok(asset.descriptor !== undefined); writeFileSync(asset.descriptor, content.note); requireCurrent();
    const captured = await scope.resources.setup({ name: "document-factory", setup: async () => {
      requireCurrent(); evaluations += 1;
      // The independent receiver imports the exact checked snapshot. This fixed
      // cooperating child is not a hostile-code containment boundary.
      const loaded: unknown = await import("data:text/javascript;base64," + Buffer.from(content.entry).toString("base64"));
      assert.ok(isFactory(loaded), "cohort.document-factory"); requireCurrent(); return loaded;
    }, cleanup: () => { factory = undefined; } });
    requireCurrent(); factory = captured;
  }
  return {
    prepare: (operation: Launch): Promise<void> => { original ??= prepareOnce(operation); return original; },
    render: (document: Document): string => {
      requireCurrent(); assert.ok(asset?.descriptor !== undefined && factory !== undefined);
      const actual = fstatSync(asset.descriptor);
      assert.ok(actual.dev === asset.device && actual.ino === asset.inode && actual.size === noteSize, "cohort.asset-identity");
      const note = Buffer.alloc(noteSize); assert.equal(readSync(asset.descriptor, note, 0, note.length, 0), note.length);
      assert.equal(sha256(note), noteDigest, "cohort.asset-content");
      const view = factory.createDocumentView({ read: () => structuredClone(document) }, note.toString("utf8"));
      assert.ok(isView(view), "cohort.document-view");
      const value: unknown = view.render(); assert.equal(typeof value, "string"); assert.ok(typeof value === "string"); return value;
    },
    inspect: () => ({ assetPath, descriptor: asset?.descriptor, device: asset?.device, inode: asset?.inode, evaluations, released }),
    close: () => scope.control.close(),
  };
}
