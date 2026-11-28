import type { BoundInvocation } from "live-module-updates";
import type { DocumentCommand, DocumentReply, DocumentStreamCommand, DocumentStreamPort,
  DocumentStreamResult } from "../ports/document-operation.js";

interface Consumption {
  status: DocumentStreamResult["status"];
  items: number;
  bytes: number;
  failure: DocumentStreamResult["failure"];
  cancelled: boolean;
  closed: boolean;
  notified: boolean;
  cancel: (() => void) | undefined;
}

function cancel(state: Consumption): void {
  if (state.closed) { return; }
  state.cancelled = true;
  if (state.notified || state.cancel === undefined) { return; }
  state.notified = true;
  try { state.cancel(); }
  catch (cause) { state.failure ??= { phase: "cancel", cause }; }
}

function stopped(state: Consumption, requested: () => boolean): boolean {
  if (requested()) { cancel(state); }
  return state.cancelled;
}

async function consume(port: DocumentStreamPort, request: DocumentStreamCommand, state: Consumption,
  next: () => Promise<IteratorResult<Uint8Array, void>>): Promise<void> {
  const receive = request.receive.bind(request);
  const requested = request.cancellation.requested.bind(request.cancellation);
  while (!stopped(state, requested)) {
    let chunk: IteratorResult<Uint8Array, void>;
    try { chunk = await next(); }
    catch (cause) { state.failure ??= { phase: "producer", cause }; return; }
    if (stopped(state, requested)) { break; }
    if (chunk.done === true) { state.status = "completed"; return; }
    const size = chunk.value.byteLength;
    if (!Number.isSafeInteger(size) || size < 0 || size > port.limits.chunkBytes
      || state.items >= port.limits.items || size > port.limits.bytes - state.bytes) {
      state.status = "limit"; return;
    }
    if (stopped(state, requested)) { break; }
    let decision: "continue" | "stop";
    try { decision = await receive(chunk.value); }
    catch (cause) { state.failure ??= { phase: "consumer", cause }; return; }
    state.items += 1; state.bytes += size;
    if (stopped(state, requested)) { break; }
    if (decision === "stop") { state.status = "stopped"; return; }
  }
  state.status = "cancelled";
}

async function finalize(finish: () => Promise<IteratorResult<Uint8Array, void>>,
  settled: Promise<DocumentStreamResult["finalization"]>): Promise<DocumentStreamResult["finalization"]> {
  let failure: { readonly status: "failed"; readonly cause: unknown } | undefined;
  try {
    const result = await finish();
    if (result.done !== true) { failure = { status: "failed", cause: new Error("stream finalizer returned a nonterminal iterator result") }; }
  } catch (cause) { failure = { status: "failed", cause }; }
  const actual = await settled;
  return failure ?? actual;
}

/** One original invocation owns pull, acknowledgement and finalization; no iterator escapes. */
export async function consumeDocumentStream(port: DocumentStreamPort, request: DocumentStreamCommand,
  context: BoundInvocation<readonly [DocumentCommand], DocumentReply>): Promise<DocumentStreamResult> {
  const state: Consumption = { status: "cancelled", items: 0, bytes: 0, failure: undefined,
    cancelled: false, closed: false, notified: false, cancel: undefined };
  const requested = request.cancellation.requested.bind(request.cancellation);
  const subscribe = request.cancellation.subscribe.bind(request.cancellation);
  const captured = { ...request, receive: request.receive.bind(request), cancellation: { requested, subscribe } };
  const selected = { ...port, open: port.open.bind(port), limits: { ...port.limits } };
  let unsubscribe: (() => void) | undefined;
  let finish: (() => Promise<IteratorResult<Uint8Array, void>>) | undefined;
  let settled: Promise<DocumentStreamResult["finalization"]> | undefined;
  let finalization: DocumentStreamResult["finalization"] = { status: "not-opened" };
  let subscriptionFailure: DocumentStreamResult["subscriptionFailure"];
  try {
    if (!stopped(state, requested)) {
      unsubscribe = subscribe(() => { cancel(state); });
      if (!stopped(state, requested)) {
        const producer = selected.open(context);
        settled = producer.finalized.then(() => ({ status: "completed" }), (cause: unknown) => ({ status: "failed", cause }));
        const iterator = producer.stream;
        const next = iterator.next.bind(iterator);
        const close = iterator.return.bind(iterator);
        finish = () => close();
        state.cancel = producer.cancel.bind(producer);
        if (stopped(state, requested)) { cancel(state); }
        await consume(selected, captured, state, next);
      }
    }
  } catch (cause) { state.failure ??= { phase: "open", cause }; }
  finally {
    try {
      if (finish !== undefined && settled !== undefined) { finalization = await finalize(finish, settled); }
    } catch (cause) { finalization = { status: "failed", cause }; }
    finally {
      state.closed = true; state.cancel = undefined;
      try { unsubscribe?.(); }
      catch (cause) { subscriptionFailure = { cause }; }
    }
  }
  return { status: state.failure !== undefined || finalization.status === "failed" || subscriptionFailure !== undefined ? "failed" : state.status,
    items: state.items, bytes: state.bytes, ...(state.failure === undefined ? {} : { failure: state.failure }),
    ...(subscriptionFailure === undefined ? {} : { subscriptionFailure }), finalization };
}
