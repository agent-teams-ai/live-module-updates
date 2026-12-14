import { assemblyFor, declareModule, defineContract, group, implement, input, type CapabilitiesOf } from "@get-modular/assembly";
import { required } from "@get-modular/core";
import { createScope, scoped, type Scope } from "@get-modular/resources";
import { Invocation, type DocumentCommand, type DocumentInvocation } from "@fixture/composed-document";
import type { DocumentPort } from "@fixture/portable-document";
import { requireFact, throwFailures, type ArtifactInputs, type EnvironmentFactory, type NativeEnvironment } from "./environment.js";
import { createComposedRuntime, type ComposedRuntime } from "./runtime-host.js";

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

/** The child is borrowed through its existing stable public facade, not a captured generation. */
async function buildParent(child: DocumentInvocation, sibling: NativeEnvironment, scope: Scope) {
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
type Parent = Awaited<ReturnType<typeof buildParent>>;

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

async function applyChild(host: ComposedRuntime) {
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
  const update = host.configure.apply(selected);
  requireFact(update.status === "started", "c.component-child-update");
  requireFact((await update.handle.firstPublication).status === "committed", "c.component-child-published");
  return { update: update.handle, generation: selected.checked.candidate.generationId, staleReview: denied.reason };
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

async function exerciseParent(built: Parent, host: ComposedRuntime, sibling: NativeEnvironment) {
  const parent = built.roots.parent;
  const draft = built.roots.draft;
  const originalChild = host.document;
  const originalRuntime = host.runtime;
  requireFact(parent.child === originalChild && parent.draft === draft, "c.component-parent-bound-identities");
  const saved = draft.commit(0, "unsaved user draft");
  requireFact(saved.status === "saved" && saved.snapshot.revision === 1, "c.component-parent-draft-saved");
  const before = draft.read();
  await useful(parent, host, "A", "Document r0\nseed");
  const held = parent.invoke({ kind: "held-view", barrier: "component-parent-held" });
  try {
    await Promise.race([host.environment.entered("component-parent-held"), held.then(result => {
      throw new Error("c.component-old-work-not-held", { cause: result });
    })]);
    const { update, generation, staleReview } = await applyChild(host);
    await useful(parent, host, generation, "Memo r0\n→ seed");
    requireFact(parent === built.roots.parent && draft === built.roots.draft && originalChild === host.document,
      "c.component-parent-original-identities");
    const during = await verifyRetainedOwners(built, host, sibling, originalRuntime, before);
    host.environment.resume("component-parent-held");
    const original = await held;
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
      successor: generation, original, staleReview, before, during, after: after.snapshot,
      update: update.attemptId, siblingAcquisitions: sibling.acquired(), childReleases: host.environment.releases("A") };
  } catch (cause) {
    host.environment.resume("component-parent-held");
    const [original] = await Promise.allSettled([held]);
    if (original.status === "rejected" && original.reason !== cause) {
      throw new AggregateError([cause, original.reason], "component scenario and original invocation failed", { cause });
    }
    throw cause;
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
    observation = await exerciseParent(built, host, sibling);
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
