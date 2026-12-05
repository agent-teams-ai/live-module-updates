import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { consumeDocumentStream } from "../composed-document/src/features/document-runtime/application/use-cases/consume-document-stream.ts";
import type { DocumentStreamPort } from "../composed-document/src/features/document-runtime/application/ports/document-stream/contract.ts";
import { cohortLane, cohortOperationDigest, parseCohortRequest, parseCohortResult, type CohortLane } from "./cohort-wire.ts";
import type { NativeAcquisitionKey, NativeDisposition } from "./installed-contract.ts";
import type { CohortIdentity, CohortOperation, CohortOutcome, CohortRequest, Emit } from "./protocol.ts";

interface Flight {
  readonly operation: CohortOperation;
  readonly result: PromiseWithResolvers<CohortOutcome>;
  writeFailed: boolean;
}

/** Reuse the qualified local stream owner over the one original native invocation. */
export async function invokeCohortDocument(input: {
  readonly proxy: CohortProxy; readonly identity: CohortIdentity;
  readonly document: { readonly revision: number; readonly text: string };
  readonly receive: (invocationId: string) => Promise<void>;
}): Promise<string> {
  const { proxy, identity, document } = input;
  const invocationId = "invocation/" + randomUUID();
  const selected = { ...identity, invocationId };
  const chunks: Uint8Array[] = [];
  const port: DocumentStreamPort<null> = {
    limits: { chunkBytes: 8192, bytes: 16384, items: 2 },
    open: () => {
      const started = proxy.request({ action: "invoke", ...selected, document }).then(value => {
        assert.equal(value.status, "invoked", "cohort.invocation-not-admitted");
        return null;
      });
      const finalization = Promise.withResolvers<void>(); void finalization.promise.catch(() => null);
      let cancellation: Promise<null> | undefined; let finish: Promise<void> | undefined; let done = false;
      function cancel(): void {
        if (done || cancellation !== undefined) { return; }
        cancellation = started.then(async () => {
          const outcome = await proxy.request({ action: "cancel", ...selected });
          assert.equal(outcome.status, "cancelled", "cohort.cancellation-not-admitted");
          return null;
        });
        void cancellation.catch(() => null);
      }
      function finalized(): Promise<void> {
        finish ??= (async () => {
          await started;
          // Cancellation acceptance never substitutes for this original join.
          const cancelOutcome = await Promise.allSettled(cancellation === undefined ? [] : [cancellation]);
          const outcome = await proxy.request({ action: "finalized", ...selected });
          assert.equal(outcome.status, "finalized", "cohort.original-finalization-incomplete");
          const failure = cancelOutcome[0]; if (failure?.status === "rejected") { throw failure.reason; }
        })();
        void finish.then(finalization.resolve, finalization.reject); return finish;
      }
      const stream = (async function* (): AsyncGenerator<Uint8Array, void, void> {
        await started;
        for (let sequence = 0; sequence <= 2; sequence += 1) {
          const outcome = await proxy.request({ action: "next", ...selected, sequence });
          assert.ok(outcome.status === "chunk", "cohort.original-chunk-missing");
          if (outcome.done) { done = true; return; }
          yield Uint8Array.from(Buffer.from(outcome.base64, "base64"));
        }
        throw new Error("cohort.document-result-bound");
      })();
      const originalReturn = stream.return.bind(stream);
      // return() on a never-started generator does not execute its body. The
      // original native finalization still has to be joined in that case.
      stream.return = async () => {
        cancel();
        try { return await originalReturn(); }
        finally { await finalized(); }
      };
      return { stream, cancel, finalized: finalization.promise };
    },
  };
  let received = false;
  const result = await consumeDocumentStream(port, { kind: "stream",
    cancellation: { requested: () => false, subscribe: () => () => {} },
    receive: async chunk => {
      chunks.push(chunk);
      if (!received) { received = true; await input.receive(invocationId); }
      return "continue";
    } }, null);
  assert.equal(result.status, "completed", "cohort.stream-failed");
  assert.equal(result.finalization.status, "completed", "cohort.stream-finalization-failed");
  return new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks));
}
interface Stop {
  readonly identity: CohortIdentity;
  readonly result: PromiseWithResolvers<NativeDisposition>;
  settled: boolean;
}
type Write = (request: CohortRequest, lane: CohortLane) => Promise<void>;

function sameKey(left: NativeAcquisitionKey, right: NativeAcquisitionKey): boolean {
  return isDeepStrictEqual(left, right);
}
function matches(operation: CohortOperation, outcome: CohortOutcome): boolean {
  if (!sameKey(operation.key, outcome.key)) { return false; }
  if ("binding" in operation && "binding" in outcome
    && !isDeepStrictEqual(operation.binding, outcome.binding)) { return false; }
  if ("invocationId" in operation && "invocationId" in outcome && operation.invocationId !== outcome.invocationId) { return false; }
  if (operation.action === "next" && outcome.status === "chunk" && operation.sequence !== outcome.sequence) { return false; }
  if (outcome.status === "unknown" || outcome.status === "refused" || outcome.status === "failed") { return true; }
  if (operation.action === "lookup") { return outcome.status === "observed" || outcome.status === "reservation-observed"; }
  const expected = { reserve: "reserved", launch: "ready", lookup: "observed", invoke: "invoked", next: "chunk",
    cancel: "cancelled", finalized: "finalized", stop: "disposed" } as const;
  return outcome.status === expected[operation.action];
}

/** The serving Host claims existing Campaign operations; it owns no ChildProcess. */
export class CohortProxy {
  readonly #write: Write;
  readonly #emit: Emit;
  readonly #pending = new Map<string, Flight>();
  readonly #observedReplies = new Map<string, CohortOperation>();
  readonly #stops = new Map<string, Stop>();
  readonly #writes: Record<CohortLane, Promise<unknown>> = {
    data: Promise.resolve(), initialization: Promise.resolve(), cancel: Promise.resolve(), stop: Promise.resolve(),
  };

  constructor(write: Write, emit: Emit) { this.#write = write; this.#emit = emit; }

  request(operation: CohortOperation): Promise<CohortOutcome> {
    const lane = cohortLane(operation);
    const pending = [...this.#pending.values()];
    const active = pending.filter(item => sameKey(item.operation.key, operation.key));
    const sameLane = active.filter(item => item.operation.action !== "lookup" && cohortLane(item.operation) === lane).length;
    const totalLane = pending.filter(item => item.operation.action !== "lookup" && cohortLane(item.operation) === lane).length;
    const limits = { data: 8, initialization: 1, cancel: 2, stop: 2 } as const;
    // Lookup observes an original control operation; it does not consume that
    // operation's reserved slot. Both query and effect flight counts are finite.
    const query = operation.action === "lookup";
    const limited = query ? active.some(item => item.operation.action === "lookup") || pending.filter(item => item.operation.action === "lookup").length >= 4
      : sameLane >= (lane === "data" ? 4 : 1) || totalLane >= limits[lane];
    if (this.#pending.size >= 64 || limited) { return Promise.reject(new Error("cohort.proxy-capacity")); }
    const id = "native/" + randomUUID();
    const request = parseCohortRequest({ type: "native-request", id, operation });
    const result = Promise.withResolvers<CohortOutcome>();
    assert.equal(this.#pending.has(id), false);
    const flight: Flight = { operation: request.operation, result, writeFailed: false };
    this.#pending.set(id, flight);
    void result.promise.catch(() => null);
    // The bounded admitted flights retain these writes. A second child can
    // enqueue its reserved control without racing the first write callback.
    const write = this.#writes[lane].then(() => this.#write(request, lane));
    // Serialize actual writer callbacks, including failed callbacks. The
    // writer itself owns a broken transport; a settled callback must not
    // prevent a still-healthy observation from reaching the original owner.
    this.#writes[lane] = write.catch(() => null);
    void write.catch((cause: unknown) => {
      // A failed write is not proof that a native operation did not start.
      // Retain its original Promise and capacity until an original reply or
      // authenticated observation settles it. A read-only lookup has no effect.
      if (this.#pending.get(id) !== flight) { return null; }
      if (query) { this.#pending.delete(id); result.reject(cause); }
      else {
        flight.writeFailed = true;
        this.#emit({ type: "cohort-write-uncertain", id, action: operation.action });
      }
      return null;
    });
    return result.promise;
  }

  accept(value: unknown): void {
    const reply = parseCohortResult(value); const flight = this.#pending.get(reply.id);
    if (flight === undefined) {
      const original = this.#observedReplies.get(reply.id);
      if (original !== undefined && matches(original, reply.outcome)) { return; }
      this.#emit({ type: "cohort-reply-rejected", id: reply.id, reason: "unowned-original" }); return;
    }
    // The actual pipe captures the connection. Every other original identity
    // is checked before settling even one pending request, including late A.
    if (!matches(flight.operation, reply.outcome)) {
      this.#emit({ type: "cohort-reply-rejected", id: reply.id, reason: "original-binding" }); return;
    }
    this.#pending.delete(reply.id); flight.result.resolve(reply.outcome);
    if (reply.outcome.status === "observed" || reply.outcome.status === "reservation-observed") { this.#joinObservation(reply.outcome); }
  }

  #joinObservation(observed: Extract<CohortOutcome, { readonly status: "observed" | "reservation-observed" }>): void {
    for (const [id, flight] of this.#pending) {
      const operation = flight.operation;
      if (!sameKey(operation.key, observed.key)) { continue; }
      if ("binding" in operation && (!("binding" in observed) || !isDeepStrictEqual(operation.binding, observed.binding))) { continue; }
      let result: CohortOutcome | undefined;
      const fingerprint = operation.action === "reserve" ? observed.reserveDigest
        : operation.action === "launch" && observed.status === "observed" ? observed.launchDigest : null;
      if (fingerprint !== null && cohortOperationDigest(operation) !== fingerprint) {
        // A matching acquisition can contain a different original selection or
        // launch. Its observation cannot acknowledge the pending payload.
        this.#pending.delete(id); flight.result.reject(new Error("cohort.original-payload-conflict")); continue;
      }
      if (operation.action === "reserve") {
        result = observed.reserveOutcome;
      } else if (operation.action === "launch" && observed.status === "observed" && observed.launchOutcome !== null) {
        result = observed.launchOutcome;
      } else if (operation.action === "stop" && observed.status === "observed" && observed.stopOutcome !== null) {
        result = observed.stopOutcome;
      }
      if (result !== undefined) {
        if (!matches(operation, result)) {
          this.#emit({ type: "cohort-reply-rejected", id, reason: "original-observation" }); continue;
        }
        // At most reserve/launch/stop for the 64 retained native identities.
        // Late delivery of that same reply remains recognizable, never reused.
        assert.ok(this.#observedReplies.size < 192, "cohort.observed-original-capacity");
        this.#observedReplies.set(id, operation); this.#pending.delete(id); flight.result.resolve(result);
      }
    }
  }

  stop(identity: CohortIdentity): Promise<NativeDisposition> {
    const prior = this.#stops.get(identity.key.acquisitionId);
    if (prior !== undefined) {
      assert.deepEqual(prior.identity, identity, "cohort.stop-identity-conflict"); return prior.result.promise;
    }
    assert.ok(this.#stops.size < 64, "cohort.retained-stop-capacity");
    const result = Promise.withResolvers<NativeDisposition>();
    const original: Stop = { identity: structuredClone(identity), result, settled: false };
    this.#stops.set(identity.key.acquisitionId, original);
    void result.promise.catch(() => null);
    void this.request({ action: "stop", ...identity }).then(outcome => {
      original.settled = true;
      try {
        if (outcome.status !== "disposed") { throw new Error("cohort.stop-" + outcome.status); }
        assert.deepEqual(outcome.disposition.key, identity.key);
        assert.deepEqual(outcome.disposition.binding, identity.binding);
        result.resolve(outcome.disposition);
      } catch (cause) { result.reject(cause); }
      return null;
    }, (cause: unknown) => { original.settled = true; result.reject(cause); return null; });
    return result.promise;
  }

  /** Observation of the same native keys can recover a lost reply; no new stop. */
  async reconcile(): Promise<void> {
    const keys = new Map<string, Extract<CohortOperation, { readonly action: "lookup" }>>();
    for (const { operation } of this.#pending.values()) {
      if (operation.action === "reserve" || operation.action === "launch" || operation.action === "stop") {
        keys.set(operation.key.acquisitionId, { action: "lookup", key: operation.key,
          ...("binding" in operation ? { binding: operation.binding } : {}) });
      }
    }
    for (const query of keys.values()) { await this.request(query); }
  }

  inspect() { return { pending: this.#pending.size, retainedStops: this.#stops.size,
    unresolvedStops: [...this.#stops.values()].filter(value => !value.settled).length, observedReplies: this.#observedReplies.size,
    uncertainWrites: [...this.#pending.values()].filter(value => value.writeFailed).length }; }
}
