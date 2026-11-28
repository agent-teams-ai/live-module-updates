import type { BoundInvocation } from "live-module-updates";
import type { DocumentCommand, DocumentReply, DocumentStreamPort } from "@fixture/composed-document";
import { requireFact, type NativeEnvironment } from "./environment.js";

export interface StreamSourcePlan {
  readonly chunks?: readonly string[];
  readonly holdPull?: { readonly index: number; readonly barrier: string };
  readonly holdFinalizer?: string;
  readonly ignoreCancel?: boolean;
  readonly failPull?: number;
  readonly failFinalizer?: boolean;
  readonly onOpen?: () => void;
}

interface Observation {
  readonly generation: string;
  pulls: number;
  activePulls: number;
  maximumPulls: number;
  returns: number;
  cancellations: number;
  finalizers: number;
  finalizerFinished: boolean;
  nested: string[];
}

interface Source {
  readonly environment: NativeEnvironment;
  readonly plan: StreamSourcePlan;
  readonly observation: Observation;
  readonly context: BoundInvocation<readonly [DocumentCommand], DocumentReply>;
  readonly finalization: ReturnType<typeof Promise.withResolvers<void>>;
  started: boolean;
  cancelled: boolean;
}

async function readDocument(source: Source): Promise<string> {
  const result = await source.context.invoke({ kind: "view" });
  if (result.status !== "returned") { throw new Error("stream nested invocation refused", { cause: result }); }
  requireFact(result.value.kind === "document", "d.actual-document-result");
  source.observation.nested.push(result.generationId);
  return result.value.snapshot.text;
}

function* documentParts(text: string): Generator<string, void, void> {
  let part = ""; let points = 0;
  for (const point of text) {
    part += point; points += 1;
    if (points === 3) { yield part; part = ""; points = 0; }
  }
  if (part !== "") { yield part; }
}

async function finishSource(source: Source, original: { readonly cause: unknown } | undefined): Promise<void> {
  const { environment, plan, observation } = source;
  observation.finalizers += 1;
  try {
    if (plan.holdFinalizer !== undefined) { await environment.wait(plan.holdFinalizer); }
    environment.use(observation.generation);
    if (plan.failFinalizer === true) { throw new Error("deliberate stream finalizer failure"); }
    observation.finalizerFinished = true; source.finalization.resolve();
  } catch (cause) {
    source.finalization.reject(cause);
    if (original !== undefined) { throw new AggregateError([original.cause, cause], "document producer and finalizer failed", { cause }); }
    throw cause;
  }
}

/** Real generator execution, with native use on both sides of actual suspension. */
async function* documentChunks(source: Source): AsyncGenerator<Uint8Array, void, void> {
  const { environment, plan, observation } = source;
  source.started = true;
  let failure: { readonly cause: unknown } | undefined;
  try {
    const text = await readDocument(source);
    if (!text.isWellFormed()) { throw new Error("document is not valid Unicode text"); }
    const chunks = plan.chunks ?? documentParts(text);
    let index = 0;
    for (const chunk of chunks) {
      environment.use(observation.generation);
      if (plan.holdPull?.index === index) { await environment.wait(plan.holdPull.barrier); }
      environment.use(observation.generation);
      if (source.cancelled) { return; }
      if (plan.failPull === index) { throw new Error("deliberate document producer failure"); }
      await readDocument(source);
      yield new TextEncoder().encode(chunk);
      index += 1;
    }
  } catch (cause) { failure = { cause }; throw cause; }
  finally { await finishSource(source, failure); }
}

function openSource(environment: NativeEnvironment, generation: string, plan: StreamSourcePlan,
  context: BoundInvocation<readonly [DocumentCommand], DocumentReply>) {
  environment.use(generation);
  const observation: Observation = { generation, pulls: 0, activePulls: 0, maximumPulls: 0,
    returns: 0, cancellations: 0, finalizers: 0, finalizerFinished: false, nested: [] };
  const source: Source = { environment, plan, observation, context, finalization: Promise.withResolvers<void>(), started: false, cancelled: false };
  const stream = documentChunks(source);
  const originalNext = stream.next.bind(stream);
  const originalReturn = stream.return.bind(stream);
  stream.next = async () => {
    observation.pulls += 1; observation.activePulls += 1;
    observation.maximumPulls = Math.max(observation.maximumPulls, observation.activePulls);
    try { return await originalNext(); }
    finally { observation.activePulls -= 1; }
  };
  stream.return = async () => {
    observation.returns += 1;
    requireFact(observation.activePulls === 0, "d.no-concurrent-return");
    const result = await originalReturn();
    if (!source.started && result.done === true) { source.finalization.resolve(); }
    return result;
  };
  return { observation, producer: { stream, finalized: source.finalization.promise, cancel: () => {
    observation.cancellations += 1; source.cancelled = true;
    if (plan.ignoreCancel !== true && plan.holdPull !== undefined) { environment.resume(plan.holdPull.barrier); }
  } } };
}

/** The native Host supplies test barriers; the packed application owns consumption. */
export function createDocumentStreams(environment: NativeEnvironment) {
  const plans = new Map<string, StreamSourcePlan>();
  const observations: Observation[] = [];
  return {
    configure: (generation: string, plan: StreamSourcePlan) => { plans.set(generation, plan); },
    inspect: () => observations.map(value => ({ ...value, nested: [...value.nested] })),
    port: (generation: string): DocumentStreamPort => ({
      limits: { chunkBytes: 32, bytes: 64, items: 4 },
      open: context => {
        const plan = plans.get(generation) ?? {};
        const source = openSource(environment, generation, plan, context);
        observations.push(source.observation);
        plan.onOpen?.();
        return source.producer;
      },
    }),
  };
}
