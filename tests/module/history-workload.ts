import {
  createUpdateRuntime, type CleanupReport, type ModuleEntry, type PublicationRequest, type PublicationState,
  type UpdateHandle, type UpdateRequest, type UpdateRuntime, type UpdateSnapshot,
} from "../../src/index.ts";
import { consumerCandidate, createConsumerAuthority } from "./consumer-authority.ts";

function equal(actual: unknown, expected: unknown, message: string): void {
  if (actual !== expected) { throw new Error(message); }
}

function requestFacts(value: PublicationRequest): string {
  return JSON.stringify([value.domainId, value.attemptId, value.candidate.generationId, value.candidate.closureId,
    value.candidate.contract.id, value.candidate.contract.revision, value.candidate.profile,
    value.expectedHead.generationId, value.expectedHead.revision, value.basis]);
}

export interface HistoryWorkloadEvidence {
  readonly limit: number;
  readonly attempts: number;
  readonly receipts: number;
  readonly acquisitions: number;
  readonly releases: number;
  readonly usefulValue: number;
  readonly replayedBeforeClose: number;
  readonly replayedAfterClose: number;
  readonly capacityBeforeAcquire: true;
}

/** Finite in-process TEST owners; this makes no native-resource or timing claim. */
export async function runHistoryWorkload(limit: number): Promise<HistoryWorkloadEvidence> {
  if (![64, 128, 256, 512].includes(limit)) { throw new RangeError("Use a selected bounded history size"); }
  const domainId = "history/" + String(limit);
  const native = createConsumerAuthority(domainId, "A", limit);
  const live = new Set<string>();
  const cleanup = new Map<string, number>();
  const complete: CleanupReport = Object.freeze({ complete: true, settled: true, debts: [] });
  let acquisitions = 0;
  function acquire(generation: string, ordinal: number) {
    equal(live.has(generation), false, "generation identity acquired twice");
    live.add(generation); acquisitions += 1;
    const invoke: ModuleEntry<readonly [number], number> = (context, input) => {
      equal(context.generationId, generation, "invocation used a different owner");
      equal(live.has(generation), true, "invocation lost its exact resource");
      return input * 2 + ordinal;
    };
    return { invoke, release: async (): Promise<CleanupReport> => {
      equal(live.delete(generation), true, "exact owner released twice");
      cleanup.set(generation, (cleanup.get(generation) ?? 0) + 1);
      return complete;
    } };
  }
  const initial = acquire("A", 0);
  let runtime: UpdateRuntime<readonly [number], number> | undefined;
  let result: HistoryWorkloadEvidence | undefined;
  const failures: unknown[] = [];
  try {
    runtime = createUpdateRuntime<readonly [number], number>({
      domainId, authority: native.authority,
      initial: { candidate: consumerCandidate("A"), ...initial },
      compatibility: { check: () => ({ status: "compatible" }) },
      preparation: { open: context => {
        let owner: ReturnType<typeof acquire> | undefined;
        return {
          prepare: () => {
            const generation = context.request.candidate.generationId;
            owner = acquire(generation, Number(generation.slice(2)));
            return { invoke: owner.invoke };
          },
          close: () => owner?.release() ?? Promise.resolve(complete),
        };
      } },
      limits: { maxAttempts: limit, maxCandidates: 2, maxRetainedPredecessors: 2, maxActiveWork: 4 },
    });
    const history: { readonly request: UpdateRequest; readonly handle: UpdateHandle;
      readonly firstPromise: Promise<PublicationState>; readonly completionPromise: Promise<UpdateSnapshot>;
      readonly first: PublicationState & { readonly status: "committed" }; readonly original: UpdateSnapshot }[] = [];
    for (let ordinal = 1; ordinal <= limit; ordinal += 1) {
      const request = { attemptId: "attempt/" + String(ordinal), candidate: consumerCandidate("g/" + String(ordinal)) };
      const started = runtime.startUpdate(request);
      if (started.status !== "started") { throw new Error("bounded history update refused before its configured limit"); }
      const handle = started.handle;
      const first = await handle.firstPublication;
      if (first.status !== "committed") { throw new Error("history update did not commit"); }
      equal(first.receipt.head.generationId, "g/" + String(ordinal), "original receipt names a different generation");
      const original = await handle.completion;
      equal(original.publication, first, "completion rewrote the known publication");
      equal(original.settled, true, "completed history remained unsettled");
      history.push({ request, handle, firstPromise: handle.firstPublication, completionPromise: handle.completion, first, original });
    }
    async function replayAll(current: UpdateRuntime<readonly [number], number>): Promise<number> {
      const view = current.inspect();
      equal(view.attempts.length, limit, "historical snapshots were discarded");
      for (const [index, row] of history.entries()) {
        equal(view.attempts[index]?.candidate.generationId, row.request.candidate.generationId, "history identity/order changed");
        const replay = current.startUpdate(row.request);
        if (replay.status !== "replayed") { throw new Error("an original history request was not replayable"); }
        equal(replay.handle, row.handle, "replay replaced the original handle");
        equal(replay.handle.firstPublication, row.firstPromise, "replay replaced first observation Promise");
        equal(replay.handle.completion, row.completionPromise, "replay replaced original completion Promise");
        equal(await replay.handle.firstPublication, row.first, "later knowledge rewrote the first observation");
        equal(await replay.handle.completion, row.original, "later cleanup rewrote the original result");
        equal(row.handle.inspect().publication, row.first, "original publication state was discarded");
        const lookup = await native.authority.lookup(row.first.receipt.request);
        if (lookup.status !== "known") { throw new Error("finite authority lost an original receipt"); }
        if (lookup.receipt.status !== "committed") { throw new Error("original committed receipt changed outcome"); }
        equal(requestFacts(lookup.receipt.request), requestFacts(row.first.receipt.request), "original receipt binding changed");
        equal(lookup.receipt.previousHead.generationId, row.first.receipt.previousHead.generationId, "original predecessor changed");
        equal(lookup.receipt.previousHead.revision, row.first.receipt.previousHead.revision, "original predecessor revision changed");
        equal(lookup.receipt.head.generationId, row.first.receipt.head.generationId, "original committed generation changed");
        equal(lookup.receipt.head.revision, row.first.receipt.head.revision, "original committed revision changed");
      }
      return history.length;
    }
    const replayedBeforeClose = await replayAll(runtime);
    const acquiredAtCapacity = acquisitions;
    const overflow = runtime.startUpdate({ attemptId: "overflow", candidate: consumerCandidate("never-acquired") });
    if (overflow.status !== "refused" || overflow.reason !== "attempt-capacity") { throw new Error("history limit did not refuse a fresh attempt"); }
    equal(acquisitions, acquiredAtCapacity, "capacity refusal acquired a candidate");
    const changed = runtime.startUpdate({ attemptId: "attempt/1", candidate: consumerCandidate("changed") });
    if (changed.status !== "refused" || changed.reason !== "attempt-payload-mismatch") { throw new Error("history accepted a changed original payload"); }
    for (let repeat = 0; repeat < 3; repeat += 1) {
      const recovered = await runtime.retryCleanup();
      equal(recovered.attempts.length, limit, "recovery removed original history");
      equal(recovered.generations.length, 1, "recovery removed or duplicated the current owner");
      equal(recovered.candidates, 0, "already-forgotten candidate retained a capacity charge");
      equal(recovered.retainedPredecessors, 0, "already-forgotten predecessor retained a capacity charge");
    }
    equal(cleanup.size, limit, "each predecessor must release exactly once");
    equal(live.size, 1, "current owner was not uniquely retained");
    const useful = await runtime.invoke(21);
    if (useful.status !== "returned") { throw new Error("history capacity blocked current useful invocation"); }
    equal(useful.generationId, "g/" + String(limit), "useful invocation did not select the current generation");
    equal(useful.value, 42 + limit, "useful invocation changed independently expected arithmetic");
    const closing = runtime.close();
    equal(runtime.close(), closing, "repeat close replaced original close Promise");
    equal((await closing).complete, true, "history owner close left actual custody");
    equal(runtime.inspect().ownershipReleased, true, "closed history retained ownership");
    equal(live.size, 0, "an in-process owner was leaked");
    equal(cleanup.size, limit + 1, "initial/current/historical owner release count differs");
    for (const count of cleanup.values()) { equal(count, 1, "an exact owner was released more than once"); }
    const replayedAfterClose = await replayAll(runtime);
    result = { limit, attempts: history.length, receipts: history.length, acquisitions, releases: cleanup.size,
      usefulValue: useful.value, replayedBeforeClose, replayedAfterClose, capacityBeforeAcquire: true };
  } catch (cause) { failures.push(cause); }
  finally {
    try {
      if (runtime) { equal((await runtime.close()).complete, true, "history teardown retained custody"); }
      else { await initial.release(); }
    } catch (cause) { failures.push(cause); }
    const released = runtime ? runtime.inspect().ownershipReleased : live.size === 0;
    if (released) {
      try { native.dispose(); } catch (cause) { failures.push(cause); }
    } else {
      failures.push(new Error("history teardown retained authority behind remaining runtime ownership", {
        cause: { snapshot: runtime?.inspect(), liveGenerations: [...live] },
      }));
    }
  }
  if (failures.length > 0) { throw new AggregateError(failures, "bounded history workload or teardown failed"); }
  if (!result) { throw new Error("bounded history evidence was not produced"); }
  return result;
}
