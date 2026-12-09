import { readFile } from "node:fs/promises";
import { ArtifactError, type VerifiedArtifactFacts } from "@extension-foundation/node-artifact";
import { createEngine, plan, policy, readReleaseManifest, releaseManifest, type LockEntry, type PlanResult, type Release } from "@private/c6a-resolver-spike";
import { admitPluginPoints, pluginPoints } from "./plugin-points.js";

export interface PluginCatalog {
  readonly snapshot: string;
  readonly entries: readonly { readonly digest: string; readonly metadata: string }[];
}
export interface PluginPlanReceipt { readonly canonical: string }
export interface PluginPlanBasis { readonly scope: string; readonly revision: string; readonly prior?: readonly LockEntry[] }
type Planned = Extract<PlanResult, { readonly status: "planned" }>;
type ReadAsset = (path: string) => Uint8Array;
type Settings = ReturnType<typeof admitPluginPoints>;
export interface PluginPlanner {
  readonly admit: (facts: VerifiedArtifactFacts, read: ReadAsset, basis: PluginPlanBasis, manifestPath?: string) =>
    { readonly settings: Settings; readonly result: PlanResult };
  readonly restore: (facts: VerifiedArtifactFacts, read: ReadAsset, scope: string, receipt: PluginPlanReceipt, manifestPath: string) =>
    { readonly settings: Settings; readonly receipt: PluginPlanReceipt };
  readonly calls: () => number;
}
const denied = (reason: string): never => { throw new ArtifactError("artifact.binding", "c6a.plan:" + reason); };
const record = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const exact = (value: unknown, keys: readonly string[]): value is Record<string, unknown> =>
  record(value) && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
const text = (value: unknown): value is string => typeof value === "string" && value.length > 0 && value.length <= 256;

function readSelection(selected: unknown, root: unknown, target: unknown): LockEntry {
  if (!exact(selected, ["publisher", "id", "version", "target", "digest"])
    || !text(selected["publisher"]) || !text(selected["id"]) || !text(selected["version"])
    || !text(selected["target"]) || typeof selected["digest"] !== "string" || !/^sha256:[a-f0-9]{64}$/u.test(selected["digest"])
    || !exact(root, ["id", "range"]) || root["id"] !== selected["id"] || root["range"] !== "^1.0.0"
    || selected["target"] !== target) { return denied("invalid-retained-selection"); }
  return { publisher: selected["publisher"], id: selected["id"], version: selected["version"],
    target: selected["target"], digest: selected["digest"] };
}

/** Original planner bytes are persisted by the existing installation owner; this parser never solves. */
export function readPluginPlan(value: unknown) {
  if (!exact(value, ["canonical"]) || typeof value["canonical"] !== "string"
    || new TextEncoder().encode(value["canonical"]).byteLength > 4096) { return denied("invalid-retained-plan"); }
  const canonical = value["canonical"];
  let body: unknown;
  try { body = JSON.parse(canonical); } catch { return denied("invalid-retained-plan"); }
  if (!exact(body, ["policy", "snapshot", "window", "scope", "target", "expectedRevision", "roots", "peerBindings", "entries", "optional"])
    || JSON.stringify(body) !== canonical || JSON.stringify(body["policy"]) !== JSON.stringify(policy)
    || !text(body["snapshot"]) || !text(body["window"]) || !text(body["scope"]) || !text(body["target"]) || !text(body["expectedRevision"])
    || !Array.isArray(body["entries"]) || body["entries"].length !== 1
    || !Array.isArray(body["roots"]) || body["roots"].length !== 1
    || !exact(body["peerBindings"], []) || !Array.isArray(body["optional"]) || body["optional"].length !== 0) {
    return denied("unsupported-retained-plan");
  }
  const entry = readSelection(body["entries"][0], body["roots"][0], body["target"]);
  return Object.freeze({ canonical, scope: body["scope"], target: body["target"], revision: body["expectedRevision"],
    entries: Object.freeze([Object.freeze(entry)]) });
}

/** Shared verified-data preflight; both Hosts retain their own publication, grants and lifetime. */
export async function createPluginPlanner(input: PluginCatalog): Promise<PluginPlanner> {
  const catalog = Object.freeze({ snapshot: input.snapshot, entries: Object.freeze(input.entries.map(entry => Object.freeze({ ...entry }))) });
  if (!text(catalog.snapshot) || catalog.entries.length < 1 || catalog.entries.length > 4
    || new Set(catalog.entries.map(entry => entry.digest)).size !== catalog.entries.length) { return denied("invalid-captured-universe"); }
  const engine = await createEngine(new Uint8Array(await readFile(new URL(import.meta.resolve("@private/c6a-resolver-spike/solver.wasm")))));
  const captured = new Map<string, { readonly release: Release; readonly manifest: string }>();
  function metadata(facts: VerifiedArtifactFacts, read: ReadAsset, manifestPath: string, advertised?: string) {
    const manifest = new TextDecoder("utf-8", { fatal: true }).decode(read(manifestPath));
    const release = readReleaseManifest(advertised ?? manifest, facts.digest);
    if (release.publisher !== facts.publisher || release.target !== facts.target) { return denied("verified-coordinate-mismatch"); }
    const settings = admitPluginPoints(new TextDecoder("utf-8", { fatal: true }).decode(read("contributions.json")));
    if (JSON.stringify(release.extensions.toSorted((a, b) => a.point.localeCompare(b.point)))
      !== JSON.stringify(settings.extensions.toSorted((a, b) => a.point.localeCompare(b.point)))) { return denied("operation-manifest-mismatch"); }
    return { manifest, release, settings };
  }
  function remember(release: Release, manifest: string): void {
    captured.set(release.digest, { release, manifest: releaseManifest(readReleaseManifest(manifest, release.digest)) });
  }
  return {
    admit: (facts: VerifiedArtifactFacts, read: ReadAsset, basis: PluginPlanBasis, manifestPath = "note.txt") => {
      const advertised = catalog.entries.find(entry => entry.digest === facts.digest);
      if (advertised === undefined) { return denied("outside-captured-universe"); }
      const { release, manifest, settings } = metadata(facts, read, manifestPath, advertised.metadata);
      const previous = (basis.prior ?? []).filter(entry => entry.digest !== facts.digest).map(entry => {
        const value = captured.get(entry.digest);
        if (value === undefined) { return denied("prior-verified-facts-missing"); }
        return value;
      });
      const universe = previous.concat({ release, manifest });
      const result = plan({ snapshot: catalog.snapshot, window: basis.prior === undefined ? "install-A" : "update-A-B", complete: true,
        scope: basis.scope, target: facts.target, expectedRevision: basis.revision, hostRevision: basis.revision,
        plugins: [release.id], releases: universe.map(value => value.release),
        manifests: Object.fromEntries(universe.map(value => [value.release.digest, value.manifest])),
        roots: [{ id: release.id, range: "^1.0.0" }], bundles: [], capabilities: [{ id: "document-host", version: "1.5.0" }],
        peerBindings: {}, points: pluginPoints, denied: [], ...(basis.prior === undefined ? {} : {
          prior: { entries: basis.prior, target: facts.target, scope: basis.scope } }),
        changes: { add: basis.prior === undefined ? [release.id] : [], remove: [], replace: basis.prior === undefined ? [] : [release.id] },
        limits: { bytes: 65_536, candidates: 2, packages: 1, edges: 8, depth: 8, turns: 100, diagnostics: 20 },
      }, engine);
      if (result.status !== "planned") { return { settings, result }; }
      if (result.entries.length !== 1 || result.entries[0]?.digest !== facts.digest) { return denied("selected-current-artifact"); }
      remember(release, manifest);
      return { settings, result };
    },
    restore: (facts: VerifiedArtifactFacts, read: ReadAsset, scope: string, receipt: PluginPlanReceipt, manifestPath: string) => {
      const original = readPluginPlan(receipt); const { release, manifest, settings } = metadata(facts, read, manifestPath);
      const entry = original.entries[0];
      if (original.scope !== scope || entry === undefined
        || JSON.stringify(entry) !== JSON.stringify({ publisher: release.publisher, id: release.id, version: release.version,
          target: release.target, digest: release.digest })) { return denied("retained-plan-binding"); }
      remember(release, manifest);
      return { settings, receipt: Object.freeze({ canonical: original.canonical }) };
    },
    calls: () => engine.calls(),
  };
}

export type AdmittedPlugin = { readonly settings: ReturnType<typeof admitPluginPoints>; readonly plan: Planned; readonly digest: string };
