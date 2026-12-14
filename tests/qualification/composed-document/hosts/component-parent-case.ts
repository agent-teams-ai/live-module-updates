import { assemblyFor, declareModule, defineContract, group, implement, input, type CapabilitiesOf } from "@get-modular/assembly";
import { required, type CompositionPlan, type PlanDigest } from "@get-modular/core";
import { createScope, scoped, type Scope } from "@get-modular/resources";
import { Invocation, type DocumentCommand, type DocumentInvocation } from "@fixture/composed-document";
import type { DocumentPort } from "@fixture/portable-document";
import { requireFact, throwFailures, type ArtifactInputs, type EnvironmentFactory, type NativeEnvironment } from "./environment.js";
import { createComposedRuntime, type ComposedRuntime } from "./runtime-host.js";
import { previewCohort, scopedModule, type PlanOccurrence } from "./cohort-preview.js";
import type { ConfigurePreview } from "./configure-authoring.js";

const Draft = defineContract<DocumentPort>()({ id: "reference/component-parent/draft", revision: 1 });
interface ParentCapabilities extends CapabilitiesOf<typeof Invocation | typeof Draft> {}

const childDeclaration = declareModule({
  moduleId: "reference/component-parent/document", implementationId: "reference/component-parent/document/host",
  owner: { authority: "reference", path: ["component-parent"] }, provides: [Invocation.provide()], slots: [],
});
const draftDeclaration = declareModule({
  moduleId: "reference/component-parent/draft", implementationId: "reference/component-parent/draft/default",
  owner: { authority: "reference", path: ["component-parent"] }, provides: [Draft.provide()], slots: [],
});
const parentDeclaration = declareModule({
  moduleId: "reference/component-parent/shell", implementationId: "reference/component-parent/shell/default",
  owner: { authority: "reference", path: ["component-parent"] }, provides: [],
  slots: [Invocation.slot("document", required()), Draft.slot("draft", required())],
});

interface Parent {
  readonly roots: { readonly parent: { readonly child: DocumentInvocation; readonly draft: DocumentPort;
    readonly invoke: DocumentInvocation["invoke"] }; readonly draft: DocumentPort };
  readonly counts: { readonly parent: number; readonly draft: number };
  readonly plan: CompositionPlan;
  readonly digest: PlanDigest;
}

/** The child is borrowed through its existing stable public facade, not a captured generation. */
export async function buildParent(child: DocumentInvocation, sibling: NativeEnvironment, scope: Scope): Promise<Parent> {
  const counts = { parent: 0, draft: 0 };
  const draft = implement<ParentCapabilities>()(draftDeclaration, async (_dependencies, { resources }) => {
    counts.draft += 1;
    await resources.setup(sibling.delivery("A"));
    const owner = sibling.document("A");
    const instance: DocumentPort = Object.freeze({
      read: () => { sibling.use("A"); return owner.read(); },
      commit: (expected: number, text: string) => { sibling.use("A"); return owner.commit(expected, text); },
    });
    return { instance, capabilities: { "reference/component-parent/draft": instance } };
  }, scoped);
  const parent = implement<ParentCapabilities>()(parentDeclaration, dependencies => {
    counts.parent += 1;
    const instance = Object.freeze({ child: dependencies.document, draft: dependencies.draft,
      invoke: (command: DocumentCommand) => dependencies.document.invoke(command) });
    return Promise.resolve({ instance, capabilities: {} });
  });
  const selected = await assemblyFor<ParentCapabilities>().prepare({
    profileId: "reference/component-parent", modules: [group("component-parent", [draft, parent])] as const,
    roots: { parent, draft }, inputs: { document: input<ParentCapabilities>()(childDeclaration) },
  });
  requireFact(selected.status === "prepared", "c.component-parent-plan");
  const plan = selected.composition.plan;
  requireFact(plan.selections.length === 3 && plan.bindings.length === 2, "c.component-parent-exact-graph");
  const built = await selected.prepared.run({ scope: scope.resources, signal: scope.resources.signal,
    inputs: { document: { "reference/document-runtime/invocation": child } } });
  requireFact(built.status === "succeeded", "c.component-parent-build");
  return { roots: built.roots, counts, plan, digest: selected.composition.digest };
}

async function reviewed(host: ComposedRuntime, titlePrefix: string, bodyPrefix: string) {
  const edit = host.configure.edit({ source: JSON.stringify({ version: 1, titlePrefix, bodyPrefix }),
    intent: "Change only the child formatting" });
  requireFact(!("status" in edit), "c.component-draft-edited");
  const checked = host.configure.check();
  requireFact(checked.status === "checked", "c.component-draft-checked");
  const preview = await host.configure.preview(checked);
  requireFact(preview.status === "ready", "c.component-draft-preview");
  return preview;
}

async function useful(parent: Parent["roots"]["parent"], host: ComposedRuntime, generation: string, content: string): Promise<void> {
  const reply = await parent.invoke({ kind: "summary" });
  requireFact(reply.status === "returned" && reply.generationId === generation && reply.value.kind === "summary"
    && reply.value.result.status === "published" && reply.value.result.contentLength === content.length, "c.component-parent-useful");
  const actual = host.environment.deliveries().findLast(value => value.generation === generation);
  requireFact(actual?.content === content && actual.revision === 0, "c.component-parent-native-output");
}

function equalKeys(actual: readonly string[], expected: readonly string[]): boolean {
  return JSON.stringify(actual.toSorted()) === JSON.stringify(expected.toSorted());
}

/** The outer input borrows a stable invocation port, never an inner factory or generation. */
function parentOccurrence(built: Parent, artifacts: ArtifactInputs): PlanOccurrence {
  const occurrence = "composed/component-parent/outer";
  return { occurrence, domain: occurrence, role: "active", plan: built.plan, digest: built.digest,
    facts: built.plan.selections.map(selection => ({ moduleId: selection.moduleId,
      artifactRevision: artifacts.hostSource, stateCompatibility: "component-parent/1",
      ownerUnit: scopedModule(occurrence, selection.moduleId),
      borrowed: selection.moduleId === "reference/component-parent/document" })) };
}

async function combinedImpact(built: Parent, host: ComposedRuntime, artifacts: ArtifactInputs, selected: ConfigurePreview) {
  const domain = host.environment.authority.read().domainId;
  const occurrence = domain + "/active";
  const current = host.generations.admitted("A", occurrence, "active");
  const next = await host.generations.describe(selected.checked.candidate.generationId, occurrence);
  const outer = parentOccurrence(built, artifacts);
  const state = current.facts.find(fact => fact.moduleId === "fixture/document/state");
  const facade = outer.facts.find(fact => fact.moduleId === "reference/component-parent/document");
  requireFact(state?.borrowed === true && facade?.borrowed === true && state.ownerUnit !== facade.ownerUnit,
    "c.component-cohort-distinct-borrowed-owners");
  const census = [
    { ownerUnit: state.ownerUnit, borrowers: [scopedModule(occurrence, state.moduleId)] },
    { ownerUnit: facade.ownerUnit, borrowers: [scopedModule(outer.occurrence, facade.moduleId)] },
  ];
  const before = [current, outer];
  const after = [next, outer];
  const incomplete = previewCohort({ old: before, next: after, borrowedCensus: census.slice(0, 1) });
  requireFact(incomplete.status === "refused" && incomplete.reason === "incomplete-borrowed-census",
    "c.component-cohort-external-census-required");
  const combined = previewCohort({ old: before, next: after, borrowedCensus: census });
  requireFact(combined.status === "ready", "c.component-cohort-actual-combined-plan");
  const keys = (ids: readonly string[]) => ids.map(id => scopedModule(occurrence, id));
  const dependencies = keys(["fixture/format", "fixture/export", "author/export-summary"]);
  const affected = [...dependencies, ...keys(["fixture/document", "fixture/export/delivery"])];
  requireFact(equalKeys(combined.changed, keys(["fixture/format"]))
    && equalKeys(combined.dependencyAffected, dependencies) && equalKeys(combined.affected, affected),
  "c.component-cohort-exact-dependent-and-owner-closure");
  requireFact(equalKeys(combined.domains, [domain]) && combined.borrowed.length === 0
    && equalKeys(selected.impact.affected, combined.affected)
    && selected.impact.plannedRetirement.pendingWork === 2 && selected.impact.plannedRetirement.nativeAlive
    && host.generations.evaluations(selected.checked.candidate.generationId) === 0, "c.component-cohort-exact-admission-scope");
  return { combined, census, incomplete };
}

async function applyChild(host: ComposedRuntime, built: Parent, artifacts: ArtifactInputs) {
  const oldPreview = await reviewed(host, "Old r", "old ");
  const selected = await reviewed(host, "Memo r", "→ ");
  const previous = host.environment.acquired().join();
  const calls = host.environment.authority.publicationCalls();
  const denied = host.configure.apply(oldPreview);
  requireFact(denied.status === "refused" && denied.reason === "stale-configure-preview"
    && host.environment.acquired().join() === previous && host.environment.authority.publicationCalls() === calls,
  "c.component-stale-review-inert");
  requireFact(selected.impact.domains.length === 1 && selected.impact.domains[0] === host.environment.authority.read().domainId,
    "c.component-only-child-domain");
  const cohort = await combinedImpact(built, host, artifacts, selected);
  const update = host.configure.apply(selected);
  requireFact(update.status === "started", "c.component-child-update");
  requireFact((await update.handle.firstPublication).status === "committed", "c.component-child-published");
  return { update: update.handle, generation: selected.checked.candidate.generationId, staleReview: denied.reason, cohort };
}

async function verifyRetainedOwners(built: Parent, host: ComposedRuntime, sibling: NativeEnvironment,
  originalRuntime: ComposedRuntime["runtime"], before: ReturnType<DocumentPort["read"]>) {
  const { parent, draft } = built.roots;
  requireFact(await host.environment.probeAlive("A") && host.environment.releases("A") === 0, "c.component-retained-child");
  requireFact(draft === parent.draft && parent.child === host.document
    && host.runtime === originalRuntime && built.counts.parent === 1 && built.counts.draft === 1
    && sibling.acquired().join() === "A" && sibling.releases("A") === 0 && await sibling.probeAlive("A"),
  "c.component-unaffected-owner");
  const during = draft.read();
  requireFact(during.revision === before.revision && during.text === before.text
    && during.text === "unsaved user draft", "c.component-retained-draft");
  return during;
}

const viewBarrier = "component-parent-held";
const summaryBarrier = "component-parent-held-summary";

async function heldBeforeCompletion(environment: NativeEnvironment, barrier: string, pending: Promise<unknown>): Promise<void> {
  await Promise.race([environment.entered(barrier), pending.then(result => {
    throw new Error("c.component-old-work-not-held", { cause: result });
  })]);
}

function resumeOriginals(environment: NativeEnvironment): void {
  environment.resume(viewBarrier);
  environment.resume(summaryBarrier);
}

function verifyDependentOriginal(host: ComposedRuntime, original: Awaited<ReturnType<DocumentInvocation["invoke"]>>, successor: string) {
  requireFact(original.status === "returned" && original.generationId === "A" && original.value.kind === "summary"
    && original.value.result.status === "rejected" && original.value.result.reason === "closed", "c.component-cohort-original-effect-fence");
  const traces = host.generations.traces();
  const originalTrace = traces.filter(value => value.generation === "A");
  const successorTrace = traces.filter(value => value.generation === successor);
  requireFact(originalTrace.map(value => value.output).join("\n") === "Document r0\nseed\nDocument r0\nseed"
    && successorTrace.map(value => value.output).join("\n") === "Memo r0\n→ seed"
    && host.environment.deliveries().length === 2 && host.generations.evaluations("A") === 1
    && host.generations.evaluations(successor) === 1, "c.component-cohort-original-captured-dependencies");
  return { originalTrace, successorTrace };
}

async function joinOriginalFailures(environment: NativeEnvironment, pending: readonly Promise<unknown>[], cause: unknown): Promise<never> {
  resumeOriginals(environment);
  const failures: unknown[] = [];
  for (const result of await Promise.allSettled(pending)) {
    if (result.status === "rejected") {
      const reason: unknown = result.reason;
      if (reason !== cause) { failures.push(reason); }
    }
  }
  if (failures.length > 0) {
    throw new AggregateError([cause, ...failures], "component scenario and original invocations failed", { cause });
  }
  throw cause;
}

async function exerciseParent(built: Parent, host: ComposedRuntime, sibling: NativeEnvironment, artifacts: ArtifactInputs) {
  const parent = built.roots.parent;
  const draft = built.roots.draft;
  const originalChild = host.document;
  const originalRuntime = host.runtime;
  requireFact(parent.child === originalChild && parent.draft === draft, "c.component-parent-bound-identities");
  const saved = draft.commit(0, "unsaved user draft");
  requireFact(saved.status === "saved" && saved.snapshot.revision === 1, "c.component-parent-draft-saved");
  const before = draft.read();
  await useful(parent, host, "A", "Document r0\nseed");
  const held = parent.invoke({ kind: "held-view", barrier: viewBarrier });
  const dependent = parent.invoke({ kind: "nested-summary", barrier: summaryBarrier });
  try {
    await Promise.all([heldBeforeCompletion(host.environment, viewBarrier, held),
      heldBeforeCompletion(host.environment, summaryBarrier, dependent)]);
    const { update, generation, staleReview, cohort } = await applyChild(host, built, artifacts);
    await useful(parent, host, generation, "Memo r0\n→ seed");
    requireFact(parent === built.roots.parent && draft === built.roots.draft && originalChild === host.document,
      "c.component-parent-original-identities");
    const during = await verifyRetainedOwners(built, host, sibling, originalRuntime, before);
    resumeOriginals(host.environment);
    const [original, originalDependent] = await Promise.all([held, dependent]);
    const trace = verifyDependentOriginal(host, originalDependent, generation);
    requireFact(original.status === "returned" && original.generationId === "A" && original.value.kind === "document"
      && original.value.snapshot.text === "seed", "c.component-original-child-result");
    requireFact((await update.completion).publication.status === "committed"
      && !await host.environment.probeAlive("A") && host.environment.releases("A") === 1,
    "c.component-original-child-retired");
    requireFact((await host.closeParent()).complete && await sibling.probeAlive("A"), "c.component-child-close-preserves-sibling");
    requireFact((await parent.invoke({ kind: "view" })).status === "refused", "c.component-closed-child-refuses");
    const after = draft.commit(before.revision, "still editable");
    requireFact(after.status === "saved" && after.snapshot.revision === 2 && after.snapshot.text === "still editable",
      "c.component-sibling-useful-after-child-close");
    return { parentPlan: built.plan, parentDigest: built.digest, counts: { ...built.counts }, originalGeneration: "A",
      successor: generation, original, originalDependent, trace, cohort, staleReview, before, during, after: after.snapshot,
      update: update.attemptId, siblingAcquisitions: sibling.acquired(), childReleases: host.environment.releases("A") };
  } catch (cause) {
    return await joinOriginalFailures(host.environment, [held, dependent], cause);
  }
}

/** Existing installed Node and Chromium campaign, with a distinct stable parent owner. */
export async function qualifyComponentParent(create: EnvironmentFactory, artifacts: ArtifactInputs) {
  const scope = createScope({ name: "stable-component-parent" });
  const environment = create({ domain: "composed/component-parent/child" });
  let sibling: NativeEnvironment | undefined;
  let host: ComposedRuntime | undefined;
  const failures: unknown[] = [];
  let observation: Awaited<ReturnType<typeof exerciseParent>> | undefined;
  try {
    sibling = create({ domain: "composed/component-parent/draft" });
    host = createComposedRuntime(environment, { artifacts });
    await host.construct();
    const built = await buildParent(host.document, sibling, scope);
    observation = await exerciseParent(built, host, sibling, artifacts);
  } catch (cause) { failures.push(cause); }
  try {
    const closed = await scope.control.close();
    requireFact(closed.complete && closed.settled, "c.component-parent-close");
    if (observation !== undefined && sibling !== undefined) {
      requireFact(!await sibling.probeAlive("A") && sibling.releases("A") === 1 && sibling.foreignIntact()
        && sibling.authority.document().text === "still editable", "c.component-original-sibling-close");
    }
  } catch (cause) { failures.push(cause); }
  try { await host?.dispose(); } catch (cause) { failures.push(cause); }
  for (const native of [environment, sibling]) {
    try { native?.dispose(); } catch (cause) { failures.push(cause); }
  }
  throwFailures(failures, "component boundary and native disposal failed");
  requireFact(observation !== undefined, "c.component-parent-observation");
  return { ...observation, siblingReleasedOnce: true };
}
