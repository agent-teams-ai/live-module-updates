import { assemblyFor, declareModule, group, implement } from "@get-modular/assembly";
import { createScope, scoped, type Resources } from "@get-modular/resources";
import { documentComposition, markedFormatProvider, plainFormatProvider,
  type PortableDocumentCapabilities } from "@fixture/portable-document-gm";
import type { FormatPort } from "@fixture/portable-document";
import { createUpdateRuntime, type CandidateDescription, type ModuleEntry, type UpdateRequest,
  type UpdateRuntime, type UpdateSnapshot } from "live-module-updates";
import { createResourcesPreparation } from "live-module-updates/resources";
import { requireFact, throwFailures, type EnvironmentFactory, type NativeEnvironment } from "./environment.js";

type DocumentInput = Readonly<{ revision: number; text: string }>;
type Call = Readonly<{ kind: "render" | "title" | "body"; document: DocumentInput; barrier?: string }>;
type Reply = Readonly<{ kind: "render"; title: string; body: string }>
  | Readonly<{ kind: "title"; title: string }> | Readonly<{ kind: "body"; body: string }>;
type InvokeContext = Parameters<ModuleEntry<readonly [Call], Reply>>[0];
type Counters = { A: number; B: number };
type Preparation = ReturnType<typeof createResourcesPreparation<readonly [Call], Reply>>;
type Custody = ReturnType<Preparation["open"]>;
type Requests = Readonly<Record<"A" | "B" | "C", UpdateRequest>>;

interface Session {
  readonly environment: NativeEnvironment;
  readonly document: DocumentInput;
  readonly requests: Requests;
  readonly factoryCalls: Counters;
  readonly invalidPreparations: { count: number };
  readonly builds: { neighbor: number };
  neighbor: { read: () => DocumentInput };
  runtime?: UpdateRuntime<readonly [Call], Reply> | undefined;
  owner?: Custody | undefined;
  client?: ReturnType<typeof formatClient> | undefined;
  held?: Promise<unknown> | undefined;
  split?: Promise<unknown> | undefined;
  runtimeClosed: boolean;
  neighborClosed: boolean;
  completion?: UpdateSnapshot | undefined;
}

function request(generationId: string, revision = "1"): UpdateRequest {
  return { attemptId: "format-only/" + generationId, candidate: { generationId, closureId: "format-only/" + generationId,
    contract: { id: "test/format-render", revision }, profile: "cooperative-operation-v1" } };
}

function same(candidate: CandidateDescription, expected: CandidateDescription): boolean {
  return candidate.generationId === expected.generationId && candidate.closureId === expected.closureId
    && candidate.contract.id === expected.contract.id && candidate.contract.revision === expected.contract.revision;
}

function checkPair(actual: { readonly title: string; readonly body: string }): void {
  const plain = actual.title === "Document r7" && actual.body === "seed";
  const marked = actual.title === "[Document r7]" && actual.body === "> seed";
  requireFact(plain || marked, "format-only.mixed-generation");
}

function neighborEntry(environment: NativeEnvironment, document: DocumentInput, builds: { neighbor: number }) {
  const declaration = declareModule({ moduleId: "test/format-only/neighbor",
    implementationId: "test/format-only/neighbor/default", owner: { authority: "test", path: ["format-only"] },
    provides: [], slots: [] });
  return implement<PortableDocumentCapabilities>()(declaration, async (_inputs, context) => {
    builds.neighbor++;
    await context.resources.setup(environment.delivery("neighbor"));
    return { instance: Object.freeze({ read: () => { environment.use("neighbor"); return document; } }), capabilities: {} };
  }, scoped);
}

async function buildNeighbor(environment: NativeEnvironment, scope: ReturnType<typeof createScope>, document: DocumentInput,
  builds: { neighbor: number }) {
  const entry = neighborEntry(environment, document, builds);
  const plan = await assemblyFor<PortableDocumentCapabilities>().prepare({ profileId: "test/format-only/neighbor",
    modules: [group("neighbor", [entry])], roots: { neighbor: entry }, inputs: {} });
  requireFact(plan.status === "prepared", "format-only.neighbor-plan");
  const run = await plan.prepared.run({ scope: scope.resources, signal: scope.resources.signal, inputs: {} });
  requireFact(run.status === "succeeded", "format-only.neighbor-build");
  return run.roots.neighbor;
}

async function prepareFormatGroup(id: "A" | "B", factoryCalls: Counters) {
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
  return plan;
}

function formatInvoke(environment: NativeEnvironment, document: DocumentInput, id: string, format: FormatPort) {
  return async (_invocation: InvokeContext, call: Call): Promise<Reply> => {
    requireFact(call.document === document, "format-only.borrowed-input-identity");
    environment.use(id);
    if (call.kind === "title") { return { kind: "title", title: format.title(call.document.revision) }; }
    if (call.kind === "body") { return { kind: "body", body: format.body(call.document.text) }; }
    // Capture both results inside one admitted generation before any await.
    const title = format.title(call.document.revision);
    const body = format.body(call.document.text);
    if (call.barrier !== undefined) { await environment.wait(call.barrier); }
    environment.use(id);
    return { kind: "render", title, body };
  };
}

function createPreparation(environment: NativeEnvironment, document: DocumentInput, factoryCalls: Counters,
  invalidPreparations: { count: number }) {
  return createResourcesPreparation<readonly [Call], Reply>(async (context, resources: Resources) => {
    const id = context.request.candidate.generationId;
    if (id !== "A" && id !== "B") { invalidPreparations.count++; }
    requireFact(id === "A" || id === "B", "format-only.selected-provider");
    const plan = await prepareFormatGroup(id, factoryCalls);
    await resources.setup(environment.delivery(id));
    const built = await plan.prepared.run({ scope: resources, signal: resources.signal, inputs: {} });
    requireFact(built.status === "succeeded", "format-only.format-build");
    return { invoke: formatInvoke(environment, document, id, built.roots.format) };
  });
}

function formatClient(active: UpdateRuntime<readonly [Call], Reply>) {
  return Object.freeze({ async render(value: DocumentInput, barrier?: string) {
    const call: Call = barrier === undefined ? { kind: "render", document: value } : { kind: "render", document: value, barrier };
    const reply = await active.invoke(call);
    requireFact(reply.status === "returned" && reply.value.kind === "render", "format-only.client-return");
    return reply.value;
  } });
}

async function startRuntime(session: Session): Promise<UpdateRuntime<readonly [Call], Reply>> {
  const preparation = createPreparation(session.environment, session.document, session.factoryCalls,
    session.invalidPreparations);
  const owner = preparation.open({ domainId: session.environment.authority.read().domainId,
    request: session.requests.A, baseline: session.environment.authority.read() });
  session.owner = owner;
  const initial = await owner.prepare();
  const runtime = createUpdateRuntime({ domainId: session.environment.authority.read().domainId,
    authority: session.environment.authority,
    compatibility: { check: ({ candidate }) => same(candidate, session.requests.A.candidate)
      || same(candidate, session.requests.B.candidate)
      ? { status: "compatible" } : { status: "refused", reason: "format-contract" } },
    initial: { candidate: session.requests.A.candidate, invoke: initial.invoke, release: owner.close }, preparation,
    limits: { maxAttempts: 8, maxCandidates: 2, maxRetainedPredecessors: 2, maxActiveWork: 8 } });
  session.owner = undefined;
  session.runtime = runtime;
  session.client = formatClient(runtime);
  return runtime;
}

async function refuseInvalidCandidate(session: Session, active: UpdateRuntime<readonly [Call], Reply>): Promise<void> {
  const invalid = active.startUpdate(session.requests.C);
  requireFact(invalid.status === "started", "format-only.invalid-admitted-for-check");
  const denied = await invalid.handle.completion;
  requireFact(denied.planning.status === "refused", "format-only.invalid-planning");
  requireFact(denied.preparation.status === "not-started", "format-only.invalid-not-started");
  requireFact(session.invalidPreparations.count === 0, "format-only.invalid-not-prepared");
  requireFact(!session.environment.acquired().includes("C"), "format-only.invalid-no-acquisition");
  requireFact(session.environment.authority.publicationCalls() === 0, "format-only.invalid-no-publication");
}

async function awaitEnteredBarriers(session: Session): Promise<void> {
  const held = session.held;
  const split = session.split;
  if (held === undefined || split === undefined) { throw new Error("format-only.barriers-missing"); }
  await Promise.race([
    Promise.all([session.environment.entered("format-held"), session.environment.entered("format-split")]),
    held.then(() => { throw new Error("format-only.held-settled-before-barrier"); }),
    split.then(() => { throw new Error("format-only.split-settled-before-barrier"); }),
  ]);
}

function startSplitCall(session: Session, active: UpdateRuntime<readonly [Call], Reply>): Promise<unknown> {
  return (async () => {
    const title = await active.invoke({ kind: "title", document: session.neighbor.read() });
    requireFact(title.status === "returned" && title.value.kind === "title", "format-only.mutant-title");
    await session.environment.wait("format-split");
    const body = await active.invoke({ kind: "body", document: session.neighbor.read() });
    requireFact(body.status === "returned" && body.value.kind === "body", "format-only.mutant-body");
    return { title: title.value.title, body: body.value.body };
  })();
}

async function publishB(session: Session, active: UpdateRuntime<readonly [Call], Reply>) {
  const update = active.startUpdate(session.requests.B);
  requireFact(update.status === "started", "format-only.update-started");
  const publication = await update.handle.firstPublication;
  if (publication.status !== "committed") {
    throw new Error("format-only.published", { cause: { publication, completion: await update.handle.completion } });
  }
  return update;
}

function assertUsefulB(current: { readonly title: string; readonly body: string }, session: Session): void {
  checkPair(current);
  requireFact(current.title === "[Document r7]", "format-only.useful-B-title");
  requireFact(current.body === "> seed", "format-only.useful-B-body");
  requireFact(session.environment.alive("A"), "format-only.held-A-alive");
  requireFact(session.environment.releases("A") === 0, "format-only.held-A-not-released");
}

function assertNeighborStable(session: Session): void {
  requireFact(session.neighbor.read() === session.document, "format-only.neighbor-document");
  requireFact(session.builds.neighbor === 1, "format-only.neighbor-single-build");
  requireFact(session.environment.alive("neighbor"), "format-only.neighbor-alive");
  requireFact(session.environment.releases("neighbor") === 0, "format-only.neighbor-not-released");
}

function requireCommittedPair(old: unknown, mixed: unknown): void {
  requireFact(typeof old === "object" && old !== null && "title" in old && old.title === "Document r7"
    && "body" in old && old.body === "seed", "format-only.original-A-pair");
  requireFact(typeof mixed === "object" && mixed !== null && "title" in mixed && mixed.title === "Document r7"
    && "body" in mixed && mixed.body === "> seed", "format-only.actual-mixed-control");
  let rejected = false;
  try { checkPair({ title: mixed.title, body: mixed.body }); } catch (error) {
    rejected = error instanceof Error && error.message === "format-only.mixed-generation";
  }
  requireFact(rejected, "format-only.mixed-control-rejected");
}

function requireCompletionSnapshot(completion: UpdateSnapshot): void {
  requireFact(completion.settled && completion.publication.status === "committed"
    && completion.predecessorLifetime?.generationId === "A"
    && completion.predecessorLifetime.pendingWork === 0
    && completion.predecessorLifetime.cleanup.original.status === "settled"
    && completion.predecessorLifetime.cleanup.original.report.complete, "format-only.completion-snapshot");
}

async function requireExactRetirement(session: Session): Promise<void> {
  requireFact(!await session.environment.probeAlive("A"), "format-only.retired-A");
  requireFact(session.environment.releases("A") === 1, "format-only.released-A");
  requireFact(await session.environment.probeAlive("B"), "format-only.alive-B");
  requireFact(session.factoryCalls.A === 1, "format-only.factory-A");
  requireFact(session.factoryCalls.B === 1, "format-only.factory-B");
}

async function closeRuntime(session: Session, active: UpdateRuntime<readonly [Call], Reply>): Promise<void> {
  const close = await active.close();
  requireFact(close.complete, "format-only.runtime-close-complete");
  requireFact(close.snapshot.ownershipReleased, "format-only.runtime-ownership");
  requireFact(!await session.environment.probeAlive("B"), "format-only.retired-B");
  requireFact(session.environment.releases("B") === 1, "format-only.released-B");
  requireFact(await session.environment.probeAlive("neighbor"), "format-only.neighbor-alive-close");
  session.runtimeClosed = true;
}

async function closeNeighbor(session: Session, scope: ReturnType<typeof createScope>): Promise<void> {
  const neighborClose = await scope.control.close();
  requireFact(neighborClose.complete, "format-only.neighbor-close-complete");
  requireFact(neighborClose.settled, "format-only.neighbor-close-settled");
  requireFact(!await session.environment.probeAlive("neighbor"), "format-only.neighbor-retired");
  requireFact(session.environment.releases("neighbor") === 1, "format-only.neighbor-released");
  requireFact(session.environment.foreignIntact(), "format-only.foreign-intact");
  session.neighborClosed = true;
}

async function runReplacement(session: Session, active: UpdateRuntime<readonly [Call], Reply>) {
  await refuseInvalidCandidate(session, active);
  const client = session.client;
  if (client === undefined) { throw new Error("format-only.client-missing"); }
  session.held = client.render(session.neighbor.read(), "format-held");
  void session.held.catch(() => {});
  session.split = startSplitCall(session, active);
  void session.split.catch(() => {});
  await awaitEnteredBarriers(session);
  const update = await publishB(session, active);
  assertUsefulB(await client.render(session.neighbor.read()), session);
  assertNeighborStable(session);
  session.environment.resume("format-held");
  session.environment.resume("format-split");
  requireCommittedPair(await session.held, await session.split);
  session.completion = await update.handle.completion;
  requireCompletionSnapshot(session.completion);
  await requireExactRetirement(session);
}

/** A single Host owns one LMU operation around Format, not the Document closure. */
export async function qualifyFormatOnly(create: EnvironmentFactory) {
  const environment = create({ domain: "composed/format-only" });
  const neighborScope = createScope({ name: "format-only-neighbor" });
  const document: DocumentInput = Object.freeze({ revision: 7, text: "seed" });
  const requests: Requests = { A: request("A"), B: request("B"), C: request("C", "2") };
  const session: Session = { environment, document, requests, factoryCalls: { A: 0, B: 0 },
    invalidPreparations: { count: 0 },
    builds: { neighbor: 0 }, neighbor: { read: () => document }, runtimeClosed: false, neighborClosed: false };
  const failures: unknown[] = [];

  try {
    session.neighbor = await buildNeighbor(environment, neighborScope, document, session.builds);
    requireFact(session.neighbor.read() === document, "format-only.initial-neighbor");
    requireFact(session.builds.neighbor === 1, "format-only.initial-neighbor-build");
    const active = await startRuntime(session);
    await runReplacement(session, active);
    await closeRuntime(session, active);
    await closeNeighbor(session, neighborScope);
  } catch (error) { failures.push(error); }
  finally {
    // Resolve even a barrier whose producer has not reached wait() yet.
    environment.resume("format-held");
    environment.resume("format-split");
    environment.releaseBarriers();
    await Promise.allSettled([...(session.held ? [session.held] : []), ...(session.split ? [session.split] : [])]);
    try {
      if (session.runtime && !session.runtimeClosed) {
        requireFact((await session.runtime.close()).complete, "format-only.final-runtime-close");
      }
      if (session.owner) { requireFact((await session.owner.close()).complete, "format-only.local-owner-close"); }
    } catch (error) { failures.push(error); }
    try {
      if (!session.neighborClosed) {
        requireFact((await neighborScope.control.close()).complete, "format-only.final-neighbor-close");
      }
    } catch (error) { failures.push(error); }
    try { environment.dispose(); } catch (error) { failures.push(error); }
  }
  throwFailures(failures, "format-only qualification or cleanup failed");
  requireFact(session.completion !== undefined, "format-only.completion-retained");
  return { formatOnly: true, originalA: "Document r7\nseed", currentB: "[Document r7]\n> seed",
    mixedControl: "rejected", neighborConstructions: session.builds.neighbor, owner: "one LMU runtime",
    completion: session.completion };
}
