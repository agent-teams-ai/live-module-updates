import { baseline, invoke, published, summary, type LiveCase } from "./live-cases.js";
import { requireFact } from "./environment.js";
import { createStreamRequest, runStream, streamBarrier, streamObservation, streamWork } from "./stream-fixture.js";
import { streamFailureCases } from "./stream-failure-cases.js";

const useful: LiveCase = { name: "stream-document", run: async host => {
  await baseline(host);
  const input = createStreamRequest(); const result = await runStream(host, input); const source = streamObservation(host);
  requireFact(result.status === "completed" && result.items === 2 && result.bytes === 4
    && input.chunks.join("|") === "see|d", "d.useful-document-stream");
  requireFact(source.pulls === 3 && source.maximumPulls === 1 && source.returns === 1
    && source.finalizers === 1 && source.finalizerFinished && source.nested.every(value => value === "A"), "d.original-finalization");
  return { result, chunks: input.chunks, source };
} };

const unicode: LiveCase = { name: "stream-unicode-document", run: async host => {
  const edited = await invoke(host, { kind: "edit", expected: 0, text: "ab🌱cdé" });
  requireFact(edited.kind === "edit" && edited.result.status === "saved", "d.actual-unicode-document");
  const input = createStreamRequest(); const result = await runStream(host, input);
  requireFact(result.status === "completed" && result.bytes === 10 && result.items === 2
    && input.chunks.join("|") === "ab🌱|cdé" && input.chunks.join("") === host.environment.authority.document().text,
  "d.unicode-round-trip");
  const malformed = await invoke(host, { kind: "edit", expected: 1, text: String.fromCharCode(0xd83d) });
  requireFact(malformed.kind === "edit" && malformed.result.status === "saved", "d.actual-malformed-text");
  const invalidInput = createStreamRequest(); const refused = await runStream(host, invalidInput);
  requireFact(refused.status === "failed" && refused.failure?.phase === "producer" && invalidInput.chunks.length === 0,
    "d.invalid-unicode-refused");
  return { result, chunks: input.chunks, malformedTextRefused: true };
} };

const backpressure: LiveCase = { name: "stream-backpressure-update", run: async host => {
  await baseline(host);
  const input = createStreamRequest(async (_chunk, index) => {
    if (index === 0) { await host.environment.wait("stream-ack"); }
    return "continue";
  });
  const work = runStream(host, input); await streamBarrier(host, work, "stream-ack");
  const update = await published(host, "B"); await summary(host, "B", "[Document r0]\n> seed");
  requireFact(await host.environment.probeAlive("A"), "d.stream-retains-native");
  requireFact(streamObservation(host).pulls === 1 && streamWork(host) === 1, "d.ack-before-next-pull");
  host.environment.resume("stream-ack"); const result = await work; const original = streamObservation(host);
  requireFact(result.status === "completed" && input.chunks.join("") === "seed"
    && original.nested.length === 3 && original.nested.every(value => value === "A"), "d.bound-generation-after-update");
  await update.completion;
  requireFact(!await host.environment.probeAlive("A") && host.environment.releases("A") === 1, "d.stream-original-retirement");
  const fresh = createStreamRequest(); await runStream(host, fresh);
  requireFact(streamObservation(host).nested.every(value => value === "B") && fresh.chunks.join("") === "seed", "d.fresh-successor-stream");
  return { result, original, fresh: streamObservation(host), oldNativeReleased: true };
} };

const cancelOpen: LiveCase = { name: "stream-cancel-before-producer", run: async host => {
  const already = createStreamRequest(); already.cancel();
  const initial = await runStream(host, already);
  requireFact(initial.status === "cancelled" && initial.finalization.status === "not-opened"
    && host.generations.streams.inspect().length === 0 && already.chunks.length === 0, "d.cancel-before-open");
  const reentrant = createStreamRequest();
  host.generations.streams.configure("A", { onOpen: reentrant.cancel });
  const result = await runStream(host, reentrant); const source = streamObservation(host);
  requireFact(result.status === "cancelled" && source.pulls === 0 && source.nested.length === 0
    && source.cancellations === 1 && source.returns === 1 && reentrant.chunks.length === 0, "d.cancel-before-producer-callback");
  return { initial, reentrant: result, source };
} };

const cancelPull: LiveCase = { name: "stream-ignored-cancel-held-pull", run: async host => {
  host.generations.streams.configure("A", { holdPull: { index: 0, barrier: "ignored-pull" }, ignoreCancel: true });
  const input = createStreamRequest(); const work = runStream(host, input); await streamBarrier(host, work, "ignored-pull");
  input.cancel(); input.cancel();
  const update = await published(host, "B"); await summary(host, "B", "[Document r0]\n> seed");
  requireFact(await host.environment.probeAlive("A") && streamWork(host) === 1, "d.ignored-cancel-retains-native");
  const pending = streamObservation(host);
  requireFact(pending.activePulls === 1 && pending.cancellations === 1 && pending.returns === 0
    && input.chunks.length === 0, "d.cancel-not-concurrent-return");
  host.environment.resume("ignored-pull"); const result = await work; await update.completion;
  requireFact(result.status === "cancelled" && result.items === 0 && streamObservation(host).returns === 1
    && !await host.environment.probeAlive("A"), "d.cancel-original-settlement");
  return { pending, result, settled: streamObservation(host) };
} };

const cancelDelivery: LiveCase = { name: "stream-cancel-held-delivery", run: async host => {
  const input = createStreamRequest(async () => { await host.environment.wait("cancel-ack"); return "continue"; });
  const work = runStream(host, input); await streamBarrier(host, work, "cancel-ack");
  input.cancel();
  requireFact(await host.environment.probeAlive("A") && streamWork(host) === 1
    && streamObservation(host).pulls === 1 && streamObservation(host).returns === 0, "d.cancel-retains-delivery");
  host.environment.resume("cancel-ack"); const result = await work;
  requireFact(result.status === "cancelled" && result.items === 1 && streamObservation(host).pulls === 1
    && streamObservation(host).cancellations === 1, "d.no-delivery-after-cancel");
  return { result, source: streamObservation(host), chunks: input.chunks };
} };

const cancelQueued: LiveCase = { name: "stream-cancel-before-next-pull", run: async host => {
  const input = createStreamRequest(async () => { queueMicrotask(input.cancel); return "continue"; });
  const result = await runStream(host, input); const source = streamObservation(host);
  requireFact(result.status === "cancelled" && result.items === 1 && source.pulls === 1
    && source.cancellations === 1 && source.returns === 1, "d.cancel-before-queued-next");
  return { result, source, chunks: input.chunks };
} };

const finalizer: LiveCase = { name: "stream-held-finalizer", run: async host => {
  host.generations.streams.configure("A", { holdFinalizer: "stream-finalizer" });
  const input = createStreamRequest(async () => "stop"); const work = runStream(host, input);
  await streamBarrier(host, work, "stream-finalizer");
  const update = await published(host, "B"); await summary(host, "B", "[Document r0]\n> seed");
  requireFact(await host.environment.probeAlive("A"), "d.finalizer-retains-native");
  requireFact(streamWork(host) === 1 && streamObservation(host).returns === 1
    && !streamObservation(host).finalizerFinished, "d.original-finalizer-pending");
  host.environment.resume("stream-finalizer"); const result = await work; await update.completion;
  requireFact(result.status === "stopped" && result.items === 1 && result.finalization.status === "completed"
    && !await host.environment.probeAlive("A"), "d.finalizer-before-retirement");
  return { result, source: streamObservation(host), oldNativeReleased: true };
} };

const shutdown: LiveCase = { name: "stream-held-shutdown", run: async host => {
  host.generations.streams.configure("A", { holdPull: { index: 0, barrier: "shutdown-pull" }, ignoreCancel: true });
  const input = createStreamRequest(); const work = runStream(host, input); await streamBarrier(host, work, "shutdown-pull");
  const closing = host.closeParent(); const fresh = await host.abortInvocation;
  requireFact(fresh?.status === "refused" && fresh.reason === "boundary-closed", "d.shutdown-admission-cutoff");
  input.cancel();
  requireFact(await host.environment.probeAlive("A") && streamWork(host) === 1
    && !host.runtime.inspect().ownershipReleased, "d.shutdown-retains-stream");
  host.environment.resume("shutdown-pull"); const result = await work; const closed = await closing;
  requireFact(result.status === "cancelled" && closed.complete && closed.settled
    && host.runtime.inspect().ownershipReleased && !await host.environment.probeAlive("A"), "d.shutdown-original-settlement");
  return { result, parentComplete: closed.complete, source: streamObservation(host) };
} };

const capacity: LiveCase = { name: "stream-capacity-control", options: {
  limits: { maxActiveWork: 2, maxAttempts: 8, maxCandidates: 2, maxRetainedPredecessors: 2 },
}, run: async host => {
  host.generations.streams.configure("A", { holdPull: { index: 0, barrier: "capacity-pull" } });
  const input = createStreamRequest(); const work = runStream(host, input); await streamBarrier(host, work, "capacity-pull");
  const held = invoke(host, { kind: "held-view", barrier: "capacity-other" }); await host.environment.entered("capacity-other");
  const refused = await host.document.invoke({ kind: "view" });
  requireFact(refused.status === "refused" && refused.reason === "work-capacity" && streamWork(host) === 2, "d.actual-work-capacity");
  input.cancel(); const result = await work;
  requireFact(result.status === "cancelled" && streamWork(host) === 1, "d.cancel-progress-at-capacity");
  const update = await published(host, "B"); await summary(host, "B", "[Document r0]\n> seed");
  host.environment.resume("capacity-other"); await held; await update.completion;
  requireFact(!await host.environment.probeAlive("A"), "d.capacity-retirement");
  return { result, refused: refused.reason, source: streamObservation(host) };
} };

export const streamCases: readonly LiveCase[] = [useful, unicode, backpressure, cancelOpen, cancelPull,
  cancelDelivery, cancelQueued, finalizer, shutdown, capacity, ...streamFailureCases];
