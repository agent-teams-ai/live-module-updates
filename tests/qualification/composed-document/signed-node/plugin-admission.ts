import { ArtifactError, type VerifiedNodeArtifact } from "@extension-foundation/node-artifact";
import type { LockEntry, PlanResult } from "@private/c6a-resolver-spike";
import type { DocumentReply } from "@fixture/composed-document";
import type { SignedFormatInput } from "../../../module/ef-contract.ts";
import type { createFiniteArtifactLoader } from "../../postgres-authority/artifact-loader.ts";
import { requireFact, type NativeEnvironment } from "../hosts/environment.js";
import type { EntryDecorator } from "../hosts/decorated-entry.js";
import type { ComposedRuntime } from "../hosts/runtime-host.js";
import type { PluginCommand, PluginHooks } from "../../plugin-contract/plugin-contract.ts";
import { createPluginPlanner, type AdmittedPlugin } from "../../plugin-contract/plugin-planning.ts";

type Admitted = AdmittedPlugin;
interface Bound extends Admitted { readonly hooks: PluginHooks<DocumentReply> }
type Loader = ReturnType<typeof createFiniteArtifactLoader>;

function denied(reason: string): never { throw new ArtifactError("artifact.binding", "c6a.plan:" + reason); }

/** Finite TEST management planning; actual publication and data remain at NativeAuthority. */
export async function createPluginAdmission(input: SignedFormatInput, environment: NativeEnvironment) {
  if (input.pluginCatalog === undefined) { return; }
  const catalog = Object.freeze({ snapshot: input.pluginCatalog.snapshot,
    entries: Object.freeze(input.pluginCatalog.entries.map(entry => Object.freeze({ ...entry }))) });
  requireFact(catalog.snapshot.length > 0 && catalog.entries.length === 2
    && new Set(catalog.entries.map(entry => entry.digest)).size === 2, "c.signed-plugin-complete-pair");
  const planner = await createPluginPlanner(catalog);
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
    const prior = bindings.get(environment.authority.read().head.generationId)?.plan.entries;
    const { settings, result } = planner.admit(verified.facts, path => loader.readAsset(verified, path), {
      scope: environment.authority.read().domainId, revision: String(environment.authority.document().revision),
      ...(prior === undefined ? {} : { prior }),
    });
    proposals.push({ generation, digest, result });
    if (result.status !== "planned") { return denied(result.reason); }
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
    bind: (generation: string, admitted: Admitted, hooks: PluginHooks<DocumentReply>) => { bindings.set(generation, Object.freeze({ ...admitted, hooks })); },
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
      calls: planner.calls(), proposals: [...proposals], activeLock: bindings.get(environment.authority.read().head.generationId)?.plan.entries ?? [],
    }),
  };
}
