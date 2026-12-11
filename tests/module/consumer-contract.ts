import { createUpdateRuntime, type CleanupReport, type InvocationOutcome, type ModuleEntry, type UpdateAuthority } from "../../src/index.ts";
import { consumerCandidate, createConsumerAuthority } from "./consumer-authority.ts";

function equal(actual: unknown, expected: unknown, message: string): void {
  if (actual !== expected) { throw new Error(message); }
}
function returned(outcome: InvocationOutcome<number>, generation: string, expected: number): number {
  if (outcome.status !== "returned") { throw new Error("useful invocation did not return"); }
  equal(outcome.generationId, generation, "invocation used the wrong generation");
  equal(outcome.value, expected, "useful multiplication result differs");
  return outcome.value;
}
function resource() {
  let alive = true;
  let releases = 0;
  let original: Promise<CleanupReport> | undefined;
  return {
    alive: () => alive, releases: () => releases,
    release: () => {
      original ??= Promise.resolve().then(() => { alive = false; releases += 1; return { complete: true, settled: true, debts: [] }; });
      return original;
    },
  };
}

/** Construction transfers nothing on failure; the caller still owns its original resource. */
async function constructionFailure(): Promise<number> {
  const native = createConsumerAuthority("construction-failure");
  const initial = resource();
  let rejected = false;
  try {
    const unexpected = createUpdateRuntime<readonly [number], number>({
      domainId: "construction-failure", authority: native.authority,
      initial: { candidate: consumerCandidate("different-head"), invoke: (_context, value) => value * 2, release: initial.release },
      compatibility: { check: () => ({ status: "compatible" }) },
      preparation: { open: () => { throw new Error("construction cannot prepare a candidate"); } },
      limits: { maxAttempts: 2, maxCandidates: 1, maxRetainedPredecessors: 1, maxActiveWork: 4 },
    });
    await unexpected.close();
  } catch (cause) { if (!(cause instanceof TypeError)) { throw cause; } rejected = true; }
  finally { native.dispose(); }
  equal(rejected, true, "mismatched initial generation was accepted");
  equal(initial.alive(), true, "failed construction transferred or closed initial ownership");
  equal(initial.releases(), 0, "failed construction released the caller's resource");
  await initial.release();
  equal(initial.alive(), false, "caller could not release its retained initial owner");
  return initial.releases();
}

/** A definite policy refusal retires only that candidate; a distinct request can still succeed. */
async function publicationRefusal(): Promise<boolean> {
  const native = createConsumerAuthority("publication-refusal");
  const initial = resource();
  const owners = new Map<string, ReturnType<typeof resource>>();
  const authority: UpdateAuthority = { ...native.authority, publish: request => request.attemptId === "policy-refused"
    ? { status: "refused", request, reason: "consumer-policy" } : native.authority.publish(request) };
  const runtime = createUpdateRuntime<readonly [number], number>({
    domainId: "publication-refusal", authority,
    initial: { candidate: consumerCandidate("A"), invoke: (_context, value) => value * 2, release: initial.release },
    compatibility: { check: () => ({ status: "compatible" }) },
    preparation: { open: context => {
      let acquired: ReturnType<typeof resource> | undefined;
      return {
        prepare: () => { acquired = resource(); owners.set(context.request.candidate.generationId, acquired);
          return { invoke: (_context, value) => value * 3 }; },
        close: () => acquired?.release() ?? Promise.resolve({ complete: true, settled: true, debts: [] }),
      };
    } },
    limits: { maxAttempts: 3, maxCandidates: 1, maxRetainedPredecessors: 1, maxActiveWork: 4 },
  });
  try {
    const request = { attemptId: "policy-refused", candidate: consumerCandidate("refused-generation") };
    const refusal = runtime.startUpdate(request);
    if (refusal.status === "refused") { throw new Error("policy request was not prepared"); }
    const original = await refusal.handle.completion;
    equal(original.preparation.status, "ready", "policy refusal did not exercise prepared custody");
    equal(original.publication.status, "refused", "definite refusal was changed into a receipt or unknown");
    equal(owners.get("refused-generation")?.alive(), false, "refused candidate was not retired");
    equal(initial.alive(), true, "refusal disposed the current generation");
    returned(await runtime.invoke(21), "A", 42);
    const next = runtime.startUpdate({ attemptId: "new-authorized-attempt", candidate: consumerCandidate("B") });
    if (next.status === "refused") { throw new Error("distinct authorized attempt was refused"); }
    equal((await next.handle.completion).publication.status, "committed", "authorized replacement did not commit");
    returned(await runtime.invoke(21), "B", 63);
    const replay = runtime.startUpdate(request);
    if (replay.status !== "replayed") { throw new Error("original refusal history was lost"); }
    equal(replay.handle, refusal.handle, "refusal replay returned another operation");
    equal(await replay.handle.completion, original, "later success rewrote the original refusal");
    equal(refusal.handle.inspect().publication.status, "refused", "current inspect forgot the definite refusal");
    return true;
  } finally { await runtime.close(); native.dispose(); }
}

/** This same consumer runs outside the producer using its installed public declarations. */
export async function runOrdinaryConsumer() {
  const native = createConsumerAuthority("ordinary-consumer");
  const entered = Promise.withResolvers<void>();
  const resume = Promise.withResolvers<void>();
  const published = Promise.withResolvers<void>();
  const initial = resource();
  let replacement: ReturnType<typeof resource> | undefined;
  let acquisitions = 0;
  let nestedGeneration = "";
  const entry = (generation: "A" | "B"): ModuleEntry<readonly [number, boolean?], number> => async (context, value, hold = false) => {
    const owner = generation === "A" ? initial : replacement;
    if (owner === undefined) { throw new Error("provider used a resource before acquisition"); }
    equal(owner.alive(), true, "provider used its released owner");
    if (hold) {
      entered.resolve(); await resume.promise;
      const child = await context.invoke(value);
      if (child.status !== "returned") { throw new Error("retained nested work did not return"); }
      nestedGeneration = child.generationId;
      return returned(child, "A", value * 2);
    }
    return value * (generation === "A" ? 2 : 3);
  };
  const authority: UpdateAuthority = { ...native.authority, publish: async request => {
    const result = await native.authority.publish(request);
    if (result.status === "committed") { published.resolve(); }
    return result;
  } };
  const runtime = createUpdateRuntime<readonly [number, boolean?], number>({
    domainId: "ordinary-consumer", authority,
    initial: { candidate: consumerCandidate("A"), invoke: entry("A"), release: initial.release },
    compatibility: { check: ({ candidate }) => candidate.contract.id === "multiply" && candidate.contract.revision === "1"
      ? { status: "compatible" } : { status: "refused", reason: "unsupported-contract" } },
    preparation: { open: () => ({
      prepare: () => { replacement = resource(); acquisitions += 1; return { invoke: entry("B") }; },
      close: () => replacement?.release() ?? Promise.resolve({ complete: true, settled: true, debts: [] }),
    }) },
    limits: { maxAttempts: 3, maxCandidates: 1, maxRetainedPredecessors: 1, maxActiveWork: 4 },
  });
  try {
    const value = returned(await runtime.invoke(21), "A", 42);
    const incompatible = runtime.startUpdate({ attemptId: "incompatible", candidate: consumerCandidate("unsupported", "2") });
    if (incompatible.status === "refused") { throw new Error("compatibility must be observed on the accepted handle"); }
    const rejected = await incompatible.handle.completion;
    equal(rejected.planning.status, "refused", "unsupported contract was not refused");
    equal(rejected.preparation.status, "not-started", "incompatible candidate reached preparation");
    equal(acquisitions, 0, "incompatible candidate acquired a resource");
    equal(replacement, undefined, "candidate owner was acquired before compatibility passed");
    const held = runtime.invoke(21, true);
    await entered.promise;
    const update = runtime.startUpdate({ attemptId: "replace-with-b", candidate: consumerCandidate("B") });
    if (update.status === "refused") { throw new Error("compatible replacement was not admitted"); }
    // Publication and useful B are observed before releasing A; completion waits for A retirement.
    await published.promise;
    const replacementOwner = replacement;
    if (replacementOwner === undefined) { throw new Error("published B has no actual owner"); }
    equal(native.observeHead().generationId, "B", "publication did not change canonical routing");
    const next = returned(await runtime.invoke(21), "B", 63);
    equal(initial.alive(), true, "A resource was retired while its invocation was held");
    equal(initial.releases(), 0, "A resource released before actual work settlement");
    resume.resolve();
    const retained = returned(await held, "A", 42);
    const completed = await update.handle.completion;
    equal(completed.publication.status, "committed", "original publication was not committed");
    equal(nestedGeneration, "A", "nested work changed generation across await");
    equal(initial.alive(), false, "retired A resource remains alive");
    equal(initial.releases(), 1, "A original cleanup did not run exactly once");
    equal(replacementOwner.alive(), true, "retirement of A disposed B");
    returned(await runtime.invoke(7), "B", 21);
    const closing = runtime.close();
    const refused = await runtime.invoke(7);
    if (refused.status !== "refused" || refused.reason !== "boundary-closed") { throw new Error("closed runtime admitted new work"); }
    equal(runtime.close(), closing, "close replaced its original promise");
    const closed = await closing;
    equal(closed.complete, true, "close was incomplete");
    equal(runtime.inspect().ownershipReleased, true, "closed runtime retains ownership");
    equal(replacementOwner.alive(), false, "B resource survived its actual close");
    equal(replacementOwner.releases(), 1, "B original cleanup did not run exactly once");
    return { value, next, retained, nestedGeneration, incompatibleBeforeEvaluation: acquisitions === 1,
      refusedAfterClose: true, releases: initial.releases() + replacementOwner.releases(),
      initialFailureReleases: await constructionFailure(), publicationRefusalRecovered: await publicationRefusal() };
  } finally {
    resume.resolve();
    await runtime.close();
    native.dispose();
  }
}
