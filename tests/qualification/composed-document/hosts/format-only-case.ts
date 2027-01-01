import { assemblyFor, declareModule, group, implement } from "@get-modular/assembly";
import { createScope, scoped } from "@get-modular/resources";
import { documentComposition, markedFormatProvider, plainFormatProvider,
  type PortableDocumentCapabilities } from "@fixture/portable-document-gm";
import { createUpdateRuntime, type CandidateDescription, type UpdateRequest, type UpdateRuntime, type UpdateSnapshot } from "live-module-updates";
import { createResourcesPreparation } from "live-module-updates/resources";
import { requireFact, throwFailures, type EnvironmentFactory } from "./environment.js";

type DocumentInput = Readonly<{ revision: number; text: string }>;
type Call = Readonly<{ kind: "render" | "title" | "body"; document: DocumentInput; barrier?: string }>;
type Reply = Readonly<{ kind: "render"; title: string; body: string }>
  | Readonly<{ kind: "title"; title: string }> | Readonly<{ kind: "body"; body: string }>;

function request(generationId: string, revision = "1"): UpdateRequest {
  return { attemptId: "format-only/" + generationId, candidate: { generationId, closureId: "format-only/" + generationId,
    contract: { id: "test/format-render", revision }, profile: "cooperative-operation-v1" } };
}

function same(candidate: CandidateDescription, expected: CandidateDescription): boolean {
  return candidate.generationId === expected.generationId && candidate.closureId === expected.closureId
    && candidate.profile === expected.profile && candidate.contract.id === expected.contract.id
    && candidate.contract.revision === expected.contract.revision;
}

function checkPair(actual: { readonly title: string; readonly body: string }): void {
  const plain = actual.title === "Document r7" && actual.body === "seed";
  const marked = actual.title === "[Document r7]" && actual.body === "> seed";
  requireFact(plain || marked, "format-only.mixed-generation");
}

/** A single Host owns one LMU operation around Format, not the Document closure. */
export async function qualifyFormatOnly(create: EnvironmentFactory) {
  const environment = create({ domain: "composed/format-only" });
  const neighborScope = createScope({ name: "format-only-neighbor" });
  const document: DocumentInput = Object.freeze({ revision: 7, text: "seed" });
  const requests = { A: request("A"), B: request("B"), C: request("C", "2") };
  const factoryCalls = { A: 0, B: 0, C: 0 };
  const builds = { neighbor: 0 };
  let runtime: UpdateRuntime<readonly [Call], Reply> | undefined;
  let localOwner: ReturnType<ReturnType<typeof createResourcesPreparation<readonly [Call], Reply>>["open"]> | undefined;
  let runtimeClosed = false;
  let neighborClosed = false;
  let held: Promise<unknown> | undefined;
  let split: Promise<unknown> | undefined;
  let completion: UpdateSnapshot | undefined;
  const failures: unknown[] = [];

  try {
    const siblingDeclaration = declareModule({ moduleId: "test/format-only/neighbor",
      implementationId: "test/format-only/neighbor/default", owner: { authority: "test", path: ["format-only"] },
      provides: [], slots: [] });
    const siblingEntry = implement<PortableDocumentCapabilities>()(siblingDeclaration, async (_inputs, context) => {
      builds.neighbor++;
      await context.resources.setup(environment.delivery("neighbor"));
      return { instance: Object.freeze({ read: () => { environment.use("neighbor"); return document; } }), capabilities: {} };
    }, scoped);
    const neighborPlan = await assemblyFor<PortableDocumentCapabilities>().prepare({ profileId: "test/format-only/neighbor",
      modules: [group("neighbor", [siblingEntry])], roots: { neighbor: siblingEntry }, inputs: {} });
    requireFact(neighborPlan.status === "prepared", "format-only.neighbor-plan");
    const neighborRun = await neighborPlan.prepared.run({ scope: neighborScope.resources,
      signal: neighborScope.resources.signal, inputs: {} });
    requireFact(neighborRun.status === "succeeded", "format-only.neighbor-build");
    const neighbor = neighborRun.roots.neighbor;
    requireFact(neighbor.read() === document && builds.neighbor === 1, "format-only.initial-neighbor");

    const preparation = createResourcesPreparation<readonly [Call], Reply>(async (context, resources) => {
      const id = context.request.candidate.generationId;
      if (id === "C") factoryCalls.C++;
      requireFact(id === "A" || id === "B", "format-only.selected-provider");
      const selected = id === "A" ? plainFormatProvider : markedFormatProvider;
      const definition = documentComposition({ implementationId: selected.implementationId, create: () => {
        factoryCalls[id]++;
        return selected.create();
      } });
      // The actual existing GM Format group is the complete replacement boundary.
      const plan = await assemblyFor<PortableDocumentCapabilities>().prepare({ profileId: "test/format-only/" + id.toLowerCase(),
        modules: [definition.modules[1]], roots: { format: definition.roots.format }, inputs: {} });
      requireFact(plan.status === "prepared" && plan.composition.plan.selections.length === 1
        && plan.composition.plan.selections[0]?.moduleId === "fixture/format", "format-only.actual-group");
      await resources.setup(environment.delivery(id));
      const built = await plan.prepared.run({ scope: resources, signal: resources.signal, inputs: {} });
      requireFact(built.status === "succeeded", "format-only.format-build");
      const format = built.roots.format;
      return { invoke: async (_invocation, call) => {
        requireFact(call.document === document, "format-only.borrowed-input-identity");
        environment.use(id);
        if (call.kind === "title") return { kind: "title", title: format.title(call.document.revision) };
        if (call.kind === "body") return { kind: "body", body: format.body(call.document.text) };
        // Capture both results inside one admitted generation before any await.
        const title = format.title(call.document.revision);
        const body = format.body(call.document.text);
        if (call.barrier !== undefined) await environment.wait(call.barrier);
        environment.use(id);
        return { kind: "render", title, body };
      } };
    });
    localOwner = preparation.open({ domainId: environment.authority.read().domainId,
      request: requests.A, baseline: environment.authority.read() });
    const initial = await localOwner.prepare();
    runtime = createUpdateRuntime({ domainId: environment.authority.read().domainId, authority: environment.authority,
      compatibility: { check: ({ candidate }) => same(candidate, requests.A.candidate) || same(candidate, requests.B.candidate)
        ? { status: "compatible" } : { status: "refused", reason: "format-contract" } },
      initial: { candidate: requests.A.candidate, invoke: initial.invoke, release: localOwner.close }, preparation,
      limits: { maxAttempts: 8, maxCandidates: 2, maxRetainedPredecessors: 2, maxActiveWork: 8 } });
    localOwner = undefined;
    const active = runtime;
    const client = Object.freeze({ async render(value: DocumentInput, barrier?: string) {
      const call: Call = barrier === undefined ? { kind: "render", document: value } : { kind: "render", document: value, barrier };
      const reply = await active.invoke(call);
      requireFact(reply.status === "returned" && reply.value.kind === "render", "format-only.client-return");
      return reply.value;
    } });

    const invalid = active.startUpdate(requests.C);
    requireFact(invalid.status === "started", "format-only.invalid-admitted-for-check");
    const denied = await invalid.handle.completion;
    requireFact(denied.planning.status === "refused" && denied.preparation.status === "not-started"
      && factoryCalls.C === 0 && !environment.acquired().includes("C") && environment.authority.publicationCalls() === 0,
    "format-only.invalid-before-factory");

    held = client.render(neighbor.read(), "format-held");
    void held.catch(() => {});
    split = (async () => {
      const title = await active.invoke({ kind: "title", document: neighbor.read() });
      requireFact(title.status === "returned" && title.value.kind === "title", "format-only.mutant-title");
      await environment.wait("format-split");
      const body = await active.invoke({ kind: "body", document: neighbor.read() });
      requireFact(body.status === "returned" && body.value.kind === "body", "format-only.mutant-body");
      return { title: title.value.title, body: body.value.body };
    })();
    void split.catch(() => {});
    await Promise.race([
      Promise.all([environment.entered("format-held"), environment.entered("format-split")]),
      held.then(() => { throw new Error("format-only.held-settled-before-barrier"); }),
      split.then(() => { throw new Error("format-only.split-settled-before-barrier"); }),
    ]);
    const update = active.startUpdate(requests.B);
    requireFact(update.status === "started", "format-only.update-started");
    const publication = await update.handle.firstPublication;
    if (publication.status !== "committed") {
      throw new Error("format-only.published", { cause: { publication, completion: await update.handle.completion } });
    }
    const current = await client.render(neighbor.read());
    checkPair(current);
    requireFact(current.title === "[Document r7]" && current.body === "> seed"
      && environment.alive("A") && environment.releases("A") === 0, "format-only.useful-B-held-A");
    requireFact(neighbor.read() === document && builds.neighbor === 1 && environment.alive("neighbor")
      && environment.releases("neighbor") === 0, "format-only.neighbor-borrowed-stable");
    environment.resume("format-held");
    environment.resume("format-split");
    const old = await held;
    requireFact(typeof old === "object" && old !== null && "title" in old && old.title === "Document r7"
      && "body" in old && old.body === "seed", "format-only.original-A-pair");
    const mixed = await split;
    requireFact(typeof mixed === "object" && mixed !== null && "title" in mixed && mixed.title === "Document r7"
      && "body" in mixed && mixed.body === "> seed", "format-only.actual-mixed-control");
    let rejected = false;
    try { checkPair({ title: mixed.title, body: mixed.body }); } catch (error) {
      rejected = error instanceof Error && error.message === "format-only.mixed-generation";
    }
    requireFact(rejected, "format-only.mixed-control-rejected");
    completion = await update.handle.completion;
    requireFact(completion.settled && completion.publication.status === "committed"
      && completion.predecessorLifetime?.generationId === "A"
      && completion.predecessorLifetime.pendingWork === 0
      && completion.predecessorLifetime.cleanup.original.status === "settled"
      && completion.predecessorLifetime.cleanup.original.report.complete, "format-only.completion-snapshot");
    requireFact(!await environment.probeAlive("A") && environment.releases("A") === 1
      && await environment.probeAlive("B") && factoryCalls.A === 1 && factoryCalls.B === 1,
    "format-only.exact-retirement");
    const close = await active.close();
    requireFact(close.complete && close.snapshot.ownershipReleased && !await environment.probeAlive("B")
      && environment.releases("B") === 1 && await environment.probeAlive("neighbor"), "format-only.runtime-close");
    runtimeClosed = true;
    const neighborClose = await neighborScope.control.close();
    requireFact(neighborClose.complete && neighborClose.settled && !await environment.probeAlive("neighbor")
      && environment.releases("neighbor") === 1 && environment.foreignIntact(), "format-only.neighbor-close");
    neighborClosed = true;
  } catch (error) { failures.push(error); }
  finally {
    // Resolve even a barrier whose producer has not reached wait() yet.
    environment.resume("format-held");
    environment.resume("format-split");
    environment.releaseBarriers();
    await Promise.allSettled([...(held ? [held] : []), ...(split ? [split] : [])]);
    try {
      if (runtime && !runtimeClosed) requireFact((await runtime.close()).complete, "format-only.final-runtime-close");
      if (localOwner) requireFact((await localOwner.close()).complete, "format-only.local-owner-close");
    } catch (error) { failures.push(error); }
    try {
      if (!neighborClosed) requireFact((await neighborScope.control.close()).complete, "format-only.final-neighbor-close");
    } catch (error) { failures.push(error); }
    try { environment.dispose(); } catch (error) { failures.push(error); }
  }
  throwFailures(failures, "format-only qualification or cleanup failed");
  requireFact(completion !== undefined, "format-only.completion-retained");
  return { formatOnly: true, originalA: "Document r7\nseed", currentB: "[Document r7]\n> seed",
    mixedControl: "rejected", neighborConstructions: builds.neighbor, owner: "one LMU runtime", completion };
}
