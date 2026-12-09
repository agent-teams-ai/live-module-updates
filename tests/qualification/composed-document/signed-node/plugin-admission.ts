import { readFile } from "node:fs/promises";
import { ArtifactError, type VerifiedNodeArtifact } from "@extension-foundation/node-artifact";
import { createEngine, plan, readReleaseManifest, releaseManifest, type LockEntry, type PlanResult, type Release } from "@private/c6a-resolver-spike";
import type { SignedFormatInput } from "../../../module/ef-contract.ts";
import type { createFiniteArtifactLoader } from "../../postgres-authority/artifact-loader.ts";
import { requireFact, type NativeEnvironment } from "../hosts/environment.js";
import type { EntryDecorator } from "../hosts/decorated-entry.js";
import type { ComposedRuntime } from "../hosts/runtime-host.js";
import type { PluginCommand, PluginHooks } from "./plugin-contract.js";
import { admitPluginPoints, pluginPoints } from "./plugin-points.js";

type Settings = ReturnType<typeof admitPluginPoints>;
type Planned = Extract<PlanResult, { readonly status: "planned" }>;
interface Admitted { readonly settings: Settings; readonly plan: Planned; readonly digest: string }
interface Bound extends Admitted { readonly hooks: PluginHooks }
type Loader = ReturnType<typeof createFiniteArtifactLoader>;

function denied(reason: string): never { throw new ArtifactError("artifact.binding", "c6a.plan:" + reason); }

/** Finite TEST management planning; actual publication and data remain at NativeAuthority. */
export async function createPluginAdmission(input: SignedFormatInput, environment: NativeEnvironment) {
  if (input.pluginCatalog === undefined) { return; }
  const catalog = Object.freeze({ snapshot: input.pluginCatalog.snapshot,
    entries: Object.freeze(input.pluginCatalog.entries.map(entry => Object.freeze({ ...entry }))) });
  requireFact(catalog.snapshot.length > 0 && catalog.entries.length === 2
    && new Set(catalog.entries.map(entry => entry.digest)).size === 2, "c.signed-plugin-complete-pair");
  const engine = await createEngine(new Uint8Array(await readFile(new URL(import.meta.resolve("@private/c6a-resolver-spike/solver.wasm")))));
  const captured = new Map<string, { readonly release: Release; readonly manifest: string }>();
  const bindings = new Map<string, Bound>();
  const proposals: { readonly generation: string; readonly digest: string; readonly result: PlanResult }[] = [];
  let subscription: { readonly close: () => void } | undefined;
  let observedGeneration: string | undefined;
  const permitted = () => {
    const current = environment.authority.read();
    return environment.authority.checkEffect(current.head.generationId, environment.authority.document().revision).status === "allowed";
  };
  function admit(verified: VerifiedNodeArtifact, generation: string, loader: Loader): Admitted {
    const digest = verified.facts.digest;
    const advertised = catalog.entries.find(entry => entry.digest === digest);
    if (advertised === undefined) { return denied("outside-captured-universe"); }
    const manifest = new TextDecoder("utf-8", { fatal: true }).decode(loader.readAsset(verified, "note.txt"));
    const release = readReleaseManifest(advertised.metadata, digest);
    if (release.publisher !== verified.facts.publisher || release.target !== verified.facts.target) { return denied("verified-coordinate-mismatch"); }
    const settings = admitPluginPoints(new TextDecoder("utf-8", { fatal: true }).decode(loader.readAsset(verified, "contributions.json")));
    if (JSON.stringify(release.extensions.toSorted((a, b) => a.point.localeCompare(b.point)))
      !== JSON.stringify(settings.extensions.toSorted((a, b) => a.point.localeCompare(b.point)))) { return denied("operation-manifest-mismatch"); }
    const prior = bindings.get(environment.authority.read().head.generationId)?.plan.entries;
    // The first window is explicitly A-only; the update window contains actual captured A plus B.
    const universe = [...captured.values()].filter(value => value.release.digest !== digest).concat({ release, manifest });
    const result = plan({ snapshot: catalog.snapshot, window: prior === undefined ? "install-A" : "update-A-B", complete: true,
      scope: environment.authority.read().domainId, target: verified.facts.target,
      expectedRevision: String(environment.authority.document().revision), hostRevision: String(environment.authority.document().revision),
      plugins: [release.id], releases: universe.map(value => value.release),
      manifests: Object.fromEntries(universe.map(value => [value.release.digest, value.manifest])),
      roots: [{ id: release.id, range: "^1.0.0" }], bundles: [], capabilities: [{ id: "document-host", version: "1.5.0" }],
      peerBindings: {}, points: pluginPoints, denied: [], ...(prior === undefined ? {} : {
        prior: { entries: prior, target: verified.facts.target, scope: environment.authority.read().domainId } }),
      changes: { add: prior === undefined ? [release.id] : [], remove: [], replace: prior === undefined ? [] : [release.id] },
      limits: { bytes: 65_536, candidates: 2, packages: 1, edges: 8, depth: 8, turns: 100, diagnostics: 20 },
    }, engine);
    proposals.push({ generation, digest, result });
    if (result.status !== "planned") { return denied(result.reason); }
    if (result.entries.length !== 1 || result.entries[0]?.digest !== digest) { return denied("selected-current-artifact"); }
    // Capture for future management planning only. This is not installation/publication or a grant.
    captured.set(digest, { release, manifest: releaseManifest(readReleaseManifest(manifest, digest)) });
    return Object.freeze({ settings, plan: result, digest });
  }
  function bound(generation: string): Bound {
    const value = bindings.get(generation); requireFact(value !== undefined, "c.signed-plugin-original-binding"); return value;
  }
  function decorators(generation: string): readonly EntryDecorator[] {
    const selected = bound(generation);
    const validate = selected.hooks.createOutputValidator(selected.settings.output);
    const decorate = selected.hooks.createInvocationDecorator(selected.settings.decorator);
    return [{ id: "signed-plugin-validated-invocation", invoke: async (command, next) => {
      if (command.kind !== "view" && command.kind !== "summary" && command.kind !== "held-view") {
        throw new ArtifactError("artifact.binding", "c6a.unsupported-operation-profile");
      }
      if (!permitted()) { throw new ArtifactError("artifact.denied", "c6a.current-input-authority"); }
      const original: PluginCommand = Object.freeze(command.kind === "held-view"
        ? { kind: "held-view", barrier: command.barrier } : { kind: command.kind });
      const result = await decorate(original, async (request: unknown) => {
        // The selected finite profile preserves the original request; current disclosure and output checks still apply.
        const same = request !== null && typeof request === "object" && "kind" in request && request.kind === original.kind
          && (original.kind === "held-view" ? request.kind === "held-view" && "barrier" in request && request.barrier === original.barrier
            && Object.keys(request).length === 2 : Object.keys(request).length === 1);
        if (!same || !permitted()) {
          throw new ArtifactError("artifact.denied", "c6a.original-request-authority");
        }
        const reply = await next(original);
        if (!permitted()) { throw new ArtifactError("artifact.denied", "c6a.current-output-authority"); }
        return reply;
      });
      if (!permitted()) { throw new ArtifactError("artifact.denied", "c6a.current-output-authority"); }
      if (!validate(original, result)) { throw new Error("c.signed-plugin-output-refused"); }
      return result;
    } }];
  }
  return {
    admit, decorators,
    bind: (generation: string, admitted: Admitted, hooks: PluginHooks) => { bindings.set(generation, Object.freeze({ ...admitted, hooks })); },
    activate: (host: ComposedRuntime) => {
      const generation = environment.authority.read().head.generationId;
      requireFact(generation !== observedGeneration, "c.signed-plugin-fresh-activation");
      const selected = bound(generation); const receive = selected.hooks.createObserver(selected.settings.observer);
      subscription?.close();
      subscription = host.observers.subscribe({ name: "signed-audit", scope: environment.authority.read().domainId, receive });
      observedGeneration = generation;
    },
    deactivate: () => { subscription?.close(); subscription = undefined; observedGeneration = undefined; },
    inspect: (): { readonly calls: number; readonly proposals: readonly object[]; readonly activeLock: readonly LockEntry[] } => ({
      calls: engine.calls(), proposals: [...proposals], activeLock: bindings.get(environment.authority.read().head.generationId)?.plan.entries ?? [],
    }),
  };
}
