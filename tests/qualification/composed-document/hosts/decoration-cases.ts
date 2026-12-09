import type { DocumentReply } from "@fixture/composed-document";
import type { DecorationFactory, DecorationNext } from "./decorated-entry.js";
import { requireFact } from "./environment.js";
import { published, summary, type LiveCase } from "./live-cases.js";

const equal = (actual: unknown, expected: unknown, oracle: string) => {
  requireFact(JSON.stringify(actual) === JSON.stringify(expected), oracle);
};

function ordered(): LiveCase {
  const trace: string[] = [];
  const decorators: DecorationFactory = generation => ["outer", "inner"].map(id => ({ id,
    invoke: async (command, next) => {
      trace.push(generation + ":" + id + ":" + command.kind + ":enter");
      const value = await next(command);
      trace.push(generation + ":" + id + ":" + command.kind + ":exit");
      return value;
    },
  }));
  return { name: "decoration-bound-chain-replacement", options: { decorators }, run: async host => {
    const old = host.document.invoke({ kind: "held-view", barrier: "decorated-A" });
    await host.environment.entered("decorated-A");
    requireFact(host.runtime.inspect().generations.find(value => value.generationId === "A")?.pendingWork === 1,
      "c.decoration-one-root-work");
    const update = await published(host, "B");
    await summary(host, "B", "[Document r0]\n> seed");
    requireFact(await host.environment.probeAlive("A"), "c.decoration-native-A-retained");
    host.environment.resume("decorated-A");
    const result = await old;
    requireFact(result.status === "returned" && result.generationId === "A" && result.value.kind === "document"
      && result.value.snapshot.text === "seed", "c.decoration-original-A-result");
    await update.completion;
    requireFact(!await host.environment.probeAlive("A") && await host.environment.probeAlive("B")
      && host.environment.releases("A") === 1, "c.decoration-native-retirement");
    equal(trace, ["A:outer:held-view:enter", "A:inner:held-view:enter", "B:outer:summary:enter",
      "B:inner:summary:enter", "B:inner:summary:exit", "B:outer:summary:exit",
      "A:inner:held-view:exit", "A:outer:held-view:exit"], "c.decoration-suffix-order");
    return { trace, oldGeneration: result.generationId, successorDelivery: host.environment.deliveries() };
  } };
}

const twice: LiveCase = { name: "decoration-double-next", options: { decorators: () => [{ id: "twice",
  invoke: (command, next) => { void next(command); return next(command); },
}] }, run: async host => {
  const result = await host.document.invoke({ kind: "summary" });
  requireFact(result.status === "failed" && result.cause instanceof Error
    && result.cause.message === "c.decorate-next-twice", "c.decoration-double-next-refusal");
  requireFact(host.environment.deliveries().length === 1, "c.decoration-no-duplicate-effect");
  return { cause: result.cause.message, nativeDeliveries: host.environment.deliveries().length };
} };

const missing: LiveCase = { name: "decoration-missing-next", options: { decorators: () => [{ id: "missing",
  invoke: (command, next) => command.kind === "summary" ? { kind: "document", snapshot: { revision: 0, text: "unearned" } } : next(command),
}] }, run: async host => {
  const result = await host.document.invoke({ kind: "summary" });
  requireFact(result.status === "failed" && result.cause instanceof Error
    && result.cause.message === "c.decorate-next-missing" && host.environment.deliveries().length === 0,
  "c.decoration-no-success-without-next");
  const useful = await host.document.invoke({ kind: "view" });
  requireFact(useful.status === "returned" && useful.value.kind === "document" && useful.value.snapshot.text === "seed",
    "c.decoration-unaffected-operation-useful");
  return { cause: result.cause.message, nativeDeliveries: 0, unaffectedOperation: "view" };
} };

function retained(): LiveCase {
  let late: DecorationNext | undefined;
  const decorators: DecorationFactory = generation => [{ id: "retained", invoke: (command, next) => {
    if (generation === "A") { late = next; }
    return next(command);
  } }];
  return { name: "decoration-late-next", options: { decorators }, run: async host => {
    await summary(host, "A", "Document r0\nseed");
    await (await published(host, "B")).completion;
    requireFact(!await host.environment.probeAlive("A") && late !== undefined, "c.decoration-late-original-retired");
    let cause: unknown;
    try { await late({ kind: "summary" }); } catch (error) { cause = error; }
    requireFact(cause instanceof Error && cause.message === "c.decorate-next-closed", "c.decoration-late-closed");
    requireFact(host.environment.deliveries().length === 1, "c.decoration-late-no-delivery");
    await summary(host, "B", "[Document r0]\n> seed");
    return { cause: cause.message, deliveries: host.environment.deliveries() };
  } };
}

function early(kind: "return" | "throw"): LiveCase {
  const originalError = new Error("declared decorator failure after starting downstream");
  const decorators: DecorationFactory = generation => [{ id: "early", invoke: (command, next) => {
    if (generation !== "A" || command.kind !== "held-view") { return next(command); }
    void next(command);
    if (kind === "throw") { throw originalError; }
    return { kind: "document", snapshot: { revision: 0, text: "premature" } };
  } }];
  return { name: "decoration-early-" + kind, options: { decorators }, run: async host => {
    const observed = { settled: false };
    const old = host.document.invoke({ kind: "held-view", barrier: "early-A" }).then(value => { observed.settled = true; return value; });
    await host.environment.entered("early-A");
    const update = await published(host, "B");
    await summary(host, "B", "[Document r0]\n> seed");
    requireFact(await host.environment.probeAlive("A") && !observed.settled && host.environment.releases("A") === 0,
      "c.decoration-started-next-retains-native-owner");
    host.environment.resume("early-A");
    const result = await old;
    requireFact(result.status === "failed" && result.generationId === "A", "c.decoration-early-fails-after-drain");
    if (kind === "throw") { requireFact(result.cause === originalError, "c.decoration-original-error-identity"); }
    else { requireFact(result.cause instanceof Error && result.cause.message === "c.decorate-next-detached", "c.decoration-early-return-refusal"); }
    await update.completion;
    requireFact(!await host.environment.probeAlive("A") && await host.environment.probeAlive("B"), "c.decoration-early-native-release");
    return { kind, nativeReleaseAfterOriginalSettlement: true, originalErrorPreserved: kind === "throw" };
  } };
}

function declared(): LiveCase {
  const originalError = new Error("declared output validation failure");
  return { name: "decoration-declared-output-error", options: { decorators: () => [{ id: "output-validation",
    invoke: async (command, next): Promise<DocumentReply> => { await next(command); throw originalError; },
  }] }, run: async host => {
    const result = await host.document.invoke({ kind: "summary" });
    requireFact(result.status === "failed" && result.cause === originalError, "c.decoration-declared-error-preserved");
    requireFact(host.environment.deliveries().length === 1, "c.decoration-declared-original-effect");
    return { originalErrorPreserved: true, nativeDeliveries: 1 };
  } };
}

function selectedFailure(): LiveCase {
  const originalError = new Error("selected B failed");
  return { name: "decoration-selected-provider-no-fallback", options: { decorators: generation => [{ id: "selected-failure",
    invoke: (command, next) => { if (generation === "B" && command.kind === "summary") { throw originalError; } return next(command); },
  }] }, run: async host => {
    await summary(host, "A", "Document r0\nseed");
    await (await published(host, "B")).completion;
    const result = await host.document.invoke({ kind: "summary" });
    requireFact(result.status === "failed" && result.generationId === "B" && result.cause === originalError,
      "c.decoration-selected-original-failure");
    requireFact(host.environment.authority.observeHead().generationId === "B" && host.environment.deliveries().length === 1
      && !await host.environment.probeAlive("A") && await host.environment.probeAlive("B"), "c.decoration-no-provider-fallback");
    const useful = await host.document.invoke({ kind: "view" });
    requireFact(useful.status === "returned" && useful.generationId === "B", "c.decoration-selected-B-still-useful");
    return { failedGeneration: result.generationId, nativeDeliveries: 1, currentGeneration: useful.generationId };
  } };
}

export const decorationCases: readonly LiveCase[] = [ordered(), twice, missing, retained(), early("return"), early("throw"), declared(), selectedFailure()];
