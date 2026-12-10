import { assemblyFor, declareModule, entriesOf, group, implement } from "@get-modular/assembly";
import { required } from "@get-modular/core";
import { checkNamespaces, checkWiring } from "@get-modular/conformance";
import { createScope } from "@get-modular/resources";
import type { CleanupReport, CloseSnapshot, InvocationOutcome, ModuleEntry, PreparationCustody, PreparationPort,
  PreparedGeneration, UpdateHandle, UpdateLimits, UpdateRuntime } from "live-module-updates";
import { Invocation, prepareRuntime, runtimeComposition, type DocumentCommand, type DocumentInvocation,
  type DocumentReply, type DocumentRuntimeRecovery, type RuntimeCapabilities } from "@fixture/composed-document";
import { createGenerationOwner, type GenerationOptions } from "./generation-owner.js";
import { requireFact, type ArtifactInputs, type NativeEnvironment } from "./environment.js";
import { previewCohort, scopedModule, type BorrowedCensus, type CohortImpact, type ImpactResult, type PlanOccurrence } from "./cohort-preview.js";
import { createConfigureAuthoring } from "./configure-authoring.js";
import { createDocumentObservers } from "./observation-host.js";

export interface RuntimeOptions extends GenerationOptions {
  readonly artifacts: ArtifactInputs;
  readonly limits?: UpdateLimits;
  readonly unsafeParentFirst?: boolean;
  readonly receiverCustody?: boolean;
  readonly failDependent?: boolean;
}

interface NativeOwnerFact {
  readonly ownerId: string;
  readonly generation: string;
  readonly pendingWork: number;
  readonly nativeAlive: boolean;
}
export interface HostImpact extends CohortImpact {
  readonly currentOwners: readonly NativeOwnerFact[];
  /** Proposed predecessor disposition, not a prediction that its work will stay pending. */
  readonly plannedRetirement: NativeOwnerFact;
}
export type HostImpactResult = HostImpact | Extract<ImpactResult, { readonly status: "refused" }>;

/** A TEST owner whose original callable needs its receiver and changes during evaluation. */
function receiverSensitive(original: PreparationPort<readonly [DocumentCommand], DocumentReply>): PreparationPort<readonly [DocumentCommand], DocumentReply> {
  interface Prepared {
    readonly original: PreparedGeneration<readonly [DocumentCommand], DocumentReply>;
    readonly invoke: ModuleEntry<readonly [DocumentCommand], DocumentReply>;
  }
  interface Custody {
    readonly native: PreparationCustody<readonly [DocumentCommand], DocumentReply>;
    readonly prepare: () => Promise<Prepared>;
    close: () => Promise<CleanupReport>;
  }
  return { open: context => {
    const owner: Custody = { native: original.open(context),
      async prepare() {
        const prepared = await this.native.prepare();
        this.close = () => Promise.reject(new Error("c.replacement-close-selected"));
        const value: Prepared = { original: prepared, invoke(invocation, command) { return this.original.invoke(invocation, command); } };
        return value;
      },
      close() { return this.native.close(); },
    };
    return owner;
  } };
}

function composition(failDependent: boolean) {
  if (!failDependent) { return { definition: runtimeComposition, prepare: prepareRuntime }; }
  const declaration = declareModule({ moduleId: "reference/failing-client", implementationId: "reference/failing-client/default",
    owner: { authority: "reference", path: ["failing-client"] }, provides: [], slots: [Invocation.slot("document", required())] });
  const failing = implement<RuntimeCapabilities>()(declaration, async dependencies => {
    const proof = await dependencies.document.invoke({ kind: "view" });
    requireFact(proof.status === "returned" && proof.value.kind === "document", "c.failed-root-used-actual-owner");
    throw new Error("deliberate dependent failure after actual A invocation");
  });
  const definition = { ...runtimeComposition, modules: [...runtimeComposition.modules, group("failing-client", [failing])] as const,
    roots: { ...runtimeComposition.roots, failing } };
  return { definition, prepare: () => assemblyFor<RuntimeCapabilities>().prepare(definition) };
}

function impactBasis(runtime: UpdateRuntime<readonly [DocumentCommand], DocumentReply> | undefined,
  environment: NativeEnvironment, generations: ReturnType<typeof createGenerationOwner>): string {
  requireFact(runtime !== undefined, "c.runtime-root-not-published");
  const snapshot = runtime.inspect();
  return JSON.stringify({ authority: environment.authority.read(), plans: generations.plans(), closed: snapshot.closed,
    candidates: snapshot.candidates, retainedPredecessors: snapshot.retainedPredecessors,
    reservations: snapshot.reservedPredecessors, registered: environment.registered(),
    generations: snapshot.generations.map(value => ({ generation: value.generationId, installed: value.installed,
      sealed: value.sealed, retained: value.retained, work: value.pendingWork,
      nativeAlive: environment.alive(value.generationId), cleanup: [value.cleanup.requested,
        value.cleanup.original.status, value.cleanup.latest.status, value.cleanup.retryCount] })),
    attempts: snapshot.attempts.map(value => [value.attemptId, value.candidate.closureId, value.planning.status,
      value.preparation.status, value.publication.status, value.adoption.status, value.holds]),
  });
}

/** An inert Host owns its parent before any construction or acquisition can fail. */
export function createComposedRuntime(environment: NativeEnvironment, options: RuntimeOptions) {
  const parent = createScope({ name: "composed-document-host" });
  const artifacts = Object.freeze({ ...options.artifacts });
  const limits = options.limits ?? { maxActiveWork: 16, maxAttempts: 32, maxCandidates: 2, maxRetainedPredecessors: 2 };
  let nativeDocument: DocumentInvocation | undefined;
  const observers = createDocumentObservers(environment, command => {
    requireFact(nativeDocument !== undefined, "c.invocation-root-not-published"); return nativeDocument.invoke(command);
  }, limits.maxActiveWork);
  const generations = createGenerationOwner(environment, artifacts, observers.deliver, options);
  let document: DocumentInvocation | undefined;
  let runtime: UpdateRuntime<readonly [DocumentCommand], DocumentReply> | undefined;
  let recovery: DocumentRuntimeRecovery | undefined;
  let originalClose: Promise<CloseSnapshot> | undefined;
  const attempts: UpdateHandle[] = [];
  const previews = new WeakMap<CohortImpact, { readonly generation: string; readonly stamp: string; readonly candidate: string }>();
  const abortInvocation = Promise.withResolvers<InvocationOutcome<DocumentReply> | undefined>();
  parent.resources.signal.addEventListener("abort", () => { abortInvocation.resolve(document?.invoke({ kind: "view" })); }, { once: true });
  async function construct(): Promise<void> {
    const selected = composition(options.failDependent === true);
    const declarations = [...entriesOf(selected.definition.modules).map(entry => entry.declaration),
      ...Object.values(selected.definition.inputs).map(entry => entry.declaration)];
    checkNamespaces({ namespace: "reference", declarations });
    const prepared = await selected.prepare();
    requireFact(prepared.status === "prepared", "c.runtime-prepare");
    checkWiring(prepared.composition, [{ providers: {
      "reference/document-runtime/invocation": "reference/document-runtime/default",
      "reference/document-runtime/authority": "reference/document-runtime/authority/host",
      "reference/document-runtime/compatibility": "reference/document-runtime/compatibility/host",
      "reference/document-runtime/preparation": "reference/document-runtime/preparation/host",
      "reference/document-runtime/settings": "reference/document-runtime/settings/host",
    }, roots: ["reference/document-runtime/default", "reference/document-runtime/client/default",
      ...(options.failDependent === true ? ["reference/failing-client/default"] : [])] }], { declarations });
    const built = await prepared.prepared.run({ signal: parent.resources.signal, scope: parent.resources, inputs: {
      authority: { "reference/document-runtime/authority": environment.authority },
      compatibility: { "reference/document-runtime/compatibility": generations.compatibility },
      preparation: { "reference/document-runtime/preparation": options.receiverCustody === true ? receiverSensitive(generations.preparation) : generations.preparation },
      settings: { "reference/document-runtime/settings": { domainId: environment.authority.read().domainId, initialCandidate: generations.candidate("A"),
        limits,
        captureOwner: owner => { requireFact(recovery === undefined, "c.one-runtime-owner"); recovery = owner; } } },
    } });
    if (built.status !== "succeeded") { throw new Error("actual GM runtime construction failed", { cause: built }); }
    runtime = built.roots.owner; nativeDocument = built.roots.document;
    document = Object.freeze({ invoke: observers.invoke });
    requireFact(recovery !== undefined && recovery.close === runtime.close, "c.original-runtime-owner-captured");
  }
  let construction: Promise<void> | undefined;
  function closeParent() {
    observers.close();
    if (options.unsafeParentFirst !== true && recovery !== undefined) { originalClose ??= recovery.close(); }
    const closing = parent.control.close();
    if (options.unsafeParentFirst === true && recovery !== undefined) { originalClose ??= recovery.close(); }
    return closing;
  }
  async function preview(generation: string): Promise<HostImpactResult> {
    requireFact(runtime !== undefined, "c.runtime-root-not-published");
    const stamp = impactBasis(runtime, environment, generations);
    const authority = environment.authority.read();
    const snapshot = runtime.inspect();
    if (snapshot.closed || snapshot.candidates > 0
      || snapshot.attempts.some(value => value.holds.includes("authority") || value.holds.includes("publication"))) {
      return { status: "refused", reason: "unsettled-current-owner" };
    }
    if (generation !== authority.head.generationId
      && (generation === "A" || snapshot.attempts.some(value => value.candidate.generationId === generation))) {
      return { status: "refused", reason: "generation-reused" };
    }
    const occurrence = authority.domainId + "/active";
    const current = generations.admitted(authority.head.generationId, occurrence, "active");
    const retained = snapshot.generations.filter(value => value.retained && value.generationId !== authority.head.generationId)
      .map(value => generations.admitted(value.generationId, authority.domainId + "/retained/" + value.generationId, "retained"));
    const next = await generations.describe(generation, occurrence);
    const old: readonly PlanOccurrence[] = [current, ...retained];
    // This selected Host has no borrowers outside its admitted active/retained owners.
    const borrowed = new Map<string, string[]>();
    for (const owner of old) {
      for (const fact of owner.facts) {
        if (!fact.borrowed) { continue; }
        const borrowers = borrowed.get(fact.ownerUnit) ?? [];
        borrowers.push(scopedModule(owner.occurrence, fact.moduleId)); borrowed.set(fact.ownerUnit, borrowers);
      }
    }
    const census: readonly BorrowedCensus[] = [...borrowed].map(([ownerUnit, borrowers]) => ({ ownerUnit, borrowers }));
    const impact = previewCohort({ old, next: [next, ...retained], borrowedCensus: census });
    if (impactBasis(runtime, environment, generations) !== stamp) { return { status: "refused", reason: "stale-preview" }; }
    if (impact.status === "refused") { return impact; }
    if (impact.domains.length === 0) { return { status: "refused", reason: "no-material-change" }; }
    const currentOwners = snapshot.generations.filter(value => value.retained).map(value => Object.freeze({
      ownerId: JSON.stringify([authority.domainId, "generation", value.generationId]), generation: value.generationId,
      pendingWork: value.pendingWork, nativeAlive: environment.alive(value.generationId),
    }));
    const predecessor = currentOwners.find(value => value.generation === authority.head.generationId);
    requireFact(predecessor !== undefined, "c.preview-original-native-owner");
    const result: HostImpact = Object.freeze({ ...impact, currentOwners: Object.freeze(currentOwners), plannedRetirement: predecessor });
    previews.set(result, { generation, stamp, candidate: JSON.stringify(generations.candidate(generation)) });
    return result;
  }
  function applyPreview(impact: CohortImpact) {
    requireFact(runtime !== undefined, "c.runtime-root-not-published");
    const original = previews.get(impact);
    if (original === undefined) { return { status: "refused", reason: "unknown-preview" } as const; }
    if (original.stamp !== impactBasis(runtime, environment, generations) || original.candidate !== JSON.stringify(generations.candidate(original.generation))) {
      return { status: "refused", reason: "stale-preview" } as const;
    }
    // Same synchronous turn: no new admission can race between revalidation and LMU reservation.
    previews.delete(impact);
    const started = runtime.startUpdate({ attemptId: "replace/" + original.generation, candidate: generations.candidate(original.generation) });
    if (started.status !== "refused") { attempts.push(started.handle); }
    return started;
  }
  const configure = createConfigureAuthoring({
    origin: { implementation: generations.formatOrigin, contract: "fixture/format", revision: 1 },
    schema: () => environment.authority.schemaVersion(),
    compatible: candidate => runtime === undefined || runtime.inspect().closed ? { status: "refused", reason: "configure-host-not-open" }
      : generations.compatibility.check({ candidate: candidate ?? generations.candidate("A"), current: environment.authority.read() }),
    register: generations.registerConfigure, preview, apply: applyPreview,
  });
  return {
    environment, generations, configure, observers, abortInvocation: abortInvocation.promise, preview, applyPreview,
    construct: () => { construction ??= construct(); return construction; },
    get runtime() { requireFact(runtime !== undefined, "c.runtime-root-not-published"); return runtime; },
    get document() { requireFact(document !== undefined, "c.invocation-root-not-published"); return document; },
    recovery: () => { requireFact(recovery !== undefined, "c.no-owner-transferred"); return recovery; },
    hasRoot: () => document !== undefined,
    closeParent, originalClose: () => originalClose,
    start: (generation: string) => {
      requireFact(runtime !== undefined, "c.runtime-root-not-published");
      const started = runtime.startUpdate({ attemptId: "replace/" + generation, candidate: generations.candidate(generation) });
      requireFact(started.status !== "refused", "c.update-admission"); attempts.push(started.handle); return started.handle;
    },
    dispose: async () => {
      observers.close();
      environment.releaseBarriers();
      for (const generation of environment.acquired()) { environment.failCleanup(generation, false); }
      environment.authority.finishPending();
      await construction?.catch(() => {});
      for (const attempt of attempts) { await attempt.reconcile(); await attempt.retryCleanup(); }
      await closeParent(); await recovery?.retryCleanup();
      await observers.drain();
      const native = await parent.control.close();
      requireFact(native.complete && native.settled && (recovery === undefined || recovery.inspect().ownershipReleased), "c.external-owner-final-cleanup");
      requireFact(environment.foreignIntact(), "c.foreign-survival");
    },
  };
}

export type ComposedRuntime = ReturnType<typeof createComposedRuntime>;
