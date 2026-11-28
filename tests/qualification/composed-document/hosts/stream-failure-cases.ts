import { invoke, published, summary, type LiveCase } from "./live-cases.js";
import { requireFact } from "./environment.js";
import { createStreamRequest, runStream, streamBarrier, streamObservation } from "./stream-fixture.js";
import type { ComposedRuntime } from "./runtime-host.js";

const bounds: LiveCase = { name: "stream-bounded-delivery", run: async host => {
  const cases = [
    { chunks: ["🌱".repeat(9)], items: 0, bytes: 0, oracle: "d.chunk-byte-bound" },
    { chunks: ["a".repeat(32), "b".repeat(32), "c"], items: 2, bytes: 64, oracle: "d.total-byte-bound" },
    { chunks: ["a", "b", "c", "d", "e"], items: 4, bytes: 4, oracle: "d.chunk-count-bound" },
  ] as const;
  const observations: object[] = [];
  for (const expected of cases) {
    host.generations.streams.configure("A", { chunks: expected.chunks });
    const input = createStreamRequest(); const result = await runStream(host, input); const source = streamObservation(host);
    requireFact(input.chunks.length === expected.items && input.sizes.reduce((sum, value) => sum + value, 0) === expected.bytes,
      expected.oracle);
    requireFact(result.status === "limit" && result.items === expected.items && result.bytes === expected.bytes
      && source.pulls === expected.items + 1 && source.returns === 1 && source.finalizers === 1, "d.bounded-original-finalization");
    observations.push({ result, source, actualDeliveredBytes: input.sizes });
  }
  return { observations };
} };

const failure: LiveCase = { name: "stream-producer-consumer-failure", run: async host => {
  host.generations.streams.configure("A", { failPull: 1 });
  const producerInput = createStreamRequest(); const producer = await runStream(host, producerInput);
  requireFact(producer.status === "failed" && producer.failure?.phase === "producer" && producer.items === 1
    && producer.finalization.status === "completed" && streamObservation(host).finalizers === 1, "d.original-producer-failure");
  host.generations.streams.configure("A", { failFinalizer: true });
  const original = new Error("original sink failure"); const unsubscribeFailure = new Error("later subscription cleanup failure");
  const consumerInput = createStreamRequest(async () => { throw original; });
  const subscribe = consumerInput.command.cancellation.subscribe;
  consumerInput.command = { ...consumerInput.command, cancellation: { ...consumerInput.command.cancellation,
    subscribe: listener => { const remove = subscribe(listener); return () => { remove(); throw unsubscribeFailure; }; } } };
  const consumer = await runStream(host, consumerInput); const source = streamObservation(host);
  requireFact(consumer.status === "failed" && consumer.failure?.phase === "consumer" && consumer.failure.cause === original
    && consumer.subscriptionFailure?.cause === unsubscribeFailure && consumer.finalization.status === "failed"
    && source.pulls === 1 && source.finalizers === 1, "d.original-consumer-failure");
  await combinedFailure(host);
  return { producer: { status: producer.status, phase: producer.failure.phase },
    consumer: { status: consumer.status, phase: consumer.failure.phase }, producerAndFinalizerPreserved: true, originalCausePreserved: true };
} };

async function combinedFailure(host: ComposedRuntime): Promise<void> {
  host.generations.streams.configure("A", { failPull: 0, failFinalizer: true });
  const combined = await runStream(host, createStreamRequest());
  const joined = combined.failure?.cause;
  requireFact(combined.status === "failed" && combined.failure?.phase === "producer" && joined instanceof AggregateError
    && joined.errors.length === 2 && joined.errors[0] instanceof Error && joined.errors[0].message === "deliberate document producer failure"
    && combined.finalization.status === "failed" && joined.errors[1] === combined.finalization.cause, "d.producer-and-finalizer-failure");
}

const subscription: LiveCase = { name: "stream-failed-unsubscribe-closes-callback", run: async host => {
  const input = createStreamRequest(); const subscribe = input.command.cancellation.subscribe;
  const removalFailure = new Error("unsubscribe failed before listener removal");
  let remove: (() => void) | undefined;
  input.command = { ...input.command, cancellation: { ...input.command.cancellation,
    subscribe: listener => { remove = subscribe(listener); return () => { throw removalFailure; }; } } };
  try {
    const reply = await invoke(host, input.command);
    requireFact(reply.kind === "stream" && reply.result.status === "failed" && reply.result.subscriptionFailure?.cause === removalFailure
      && input.listeners() === 1, "d.subscription-failure-retained");
    await (await published(host, "B")).completion;
    input.cancel();
    requireFact(streamObservation(host).cancellations === 0 && !await host.environment.probeAlive("A"), "d.closed-cancellation-callback");
    return { status: reply.result.status, lateProducerCalls: 0, oldNativeReleased: true };
  } finally { remove?.(); }
} };

const finalizerDebt: LiveCase = { name: "stream-finalizer-and-native-debt", run: async host => {
  host.generations.streams.configure("A", { holdFinalizer: "failed-stream-finalizer", failFinalizer: true });
  host.environment.failCleanup("A", true);
  const input = createStreamRequest(async () => "stop"); const work = runStream(host, input);
  await streamBarrier(host, work, "failed-stream-finalizer");
  const update = await published(host, "B"); await summary(host, "B", "[Document r0]\n> seed");
  requireFact(await host.environment.probeAlive("A"), "d.finalizer-debt-retains-native");
  host.environment.resume("failed-stream-finalizer"); const result = await work; const original = await update.completion;
  const cleanup = original.predecessorLifetime?.cleanup.original;
  requireFact(result.status === "failed" && result.finalization.status === "failed"
    && cleanup?.status === "settled" && !cleanup.report.complete && await host.environment.probeAlive("A"), "d.failed-finalizer-native-debt");
  const originalEvidence = JSON.stringify([cleanup.report, result.finalization]);
  host.environment.failCleanup("A", false); const recovered = await update.retryCleanup();
  requireFact(!await host.environment.probeAlive("A") && recovered.predecessorLifetime?.retained === false
    && JSON.stringify([cleanup.report, result.finalization]) === originalEvidence, "d.explicit-stream-debt-recovery");
  return { streamStatus: result.status, finalization: result.finalization.status,
    originalNativeComplete: cleanup.report.complete, recovered: true, source: streamObservation(host) };
} };

const childCapacity: LiveCase = { name: "stream-child-capacity-refusal", options: {
  limits: { maxActiveWork: 1, maxAttempts: 8, maxCandidates: 2, maxRetainedPredecessors: 2 },
}, run: async host => {
  const input = createStreamRequest(); const result = await runStream(host, input);
  const cause = result.failure?.cause;
  requireFact(result.status === "failed" && result.failure?.phase === "producer" && cause instanceof Error
    && typeof cause.cause === "object" && cause.cause !== null && "status" in cause.cause && cause.cause.status === "refused"
    && "reason" in cause.cause && cause.cause.reason === "work-capacity" && input.chunks.length === 0, "d.nested-capacity-refusal");
  requireFact(streamObservation(host).finalizerFinished && host.environment.alive("A"), "d.nested-refusal-native-owner");
  return { status: result.status, refusal: cause.cause.reason, source: streamObservation(host) };
} };

export const streamFailureCases: readonly LiveCase[] = [bounds, failure, subscription, finalizerDebt, childCapacity];
