import type { DocumentStreamCommand, DocumentStreamResult } from "@fixture/composed-document";
import { requireFact } from "./environment.js";
import { invoke } from "./live-cases.js";
import type { ComposedRuntime } from "./runtime-host.js";

export function createStreamRequest(receive?: (chunk: Uint8Array, index: number) => Promise<"continue" | "stop">) {
  const controller = new AbortController();
  const chunks: string[] = []; const sizes: number[] = [];
  let listeners = 0;
  const command: DocumentStreamCommand = {
    kind: "stream",
    cancellation: {
      requested: () => controller.signal.aborted,
      subscribe: listener => {
        controller.signal.addEventListener("abort", listener, { once: true }); listeners += 1;
        let removed = false;
        return () => {
          if (!removed) { removed = true; listeners -= 1; controller.signal.removeEventListener("abort", listener); }
        };
      },
    },
    receive: async chunk => {
      const index = chunks.length;
      chunks.push(new TextDecoder("utf-8", { fatal: true }).decode(chunk)); sizes.push(chunk.byteLength);
      return receive === undefined ? "continue" : await receive(chunk, index);
    },
  };
  return { command, chunks, sizes, cancel: () => { controller.abort(); }, listeners: () => listeners };
}

export type StreamRequest = ReturnType<typeof createStreamRequest>;

export async function runStream(host: ComposedRuntime, input: StreamRequest): Promise<DocumentStreamResult> {
  const reply = await invoke(host, input.command, "d.stream-invocation");
  requireFact(reply.kind === "stream", "d.stream-result");
  requireFact(input.listeners() === 0, "d.cancel-listener-release");
  return reply.result;
}

export async function streamBarrier(host: ComposedRuntime, work: Promise<DocumentStreamResult>, name: string): Promise<void> {
  await Promise.race([host.environment.entered(name), work.then(() => {
    throw new Error("stream settled before its declared native barrier: " + name);
  })]);
}

export function streamObservation(host: ComposedRuntime) {
  const value = host.generations.streams.inspect().at(-1);
  requireFact(value !== undefined, "d.actual-producer-opened");
  return value;
}

export function streamWork(host: ComposedRuntime, generation = "A"): number {
  return host.runtime.inspect().generations.find(value => value.generationId === generation)?.pendingWork ?? 0;
}
