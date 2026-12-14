import { createScope, type Scope } from "@get-modular/resources";
import { prepareClosure, type DocumentCommand, type DocumentInvocation } from "@fixture/composed-document";
import { markedFormatProvider, plainFormatProvider } from "@fixture/portable-document-gm";
import { buildParent } from "./component-parent-case.js";
import { createComposedRuntime, type ComposedRuntime } from "./runtime-host.js";
import { requireFact, throwFailures, type ArtifactInputs, type EnvironmentFactory, type NativeEnvironment } from "./environment.js";

type Mode = "static" | "whole-root" | "selected-child";
type Initial = "plain" | "marked" | "live";
const modes: readonly Mode[] = ["static", "whole-root", "selected-child"];
const originalText = "Document r0\nseed";
const targetText = "[Document r0]\n> seed";
const draftText = "Independent edited draft 🌿";
const repetitions = 5;
const reads = 16;

function elapsed(start: number): number {
  const value = performance.now() - start;
  requireFact(Number.isFinite(value) && value >= 0, "c.comparison-clock");
  return value;
}

/** Actual installed static composition, without an LMU operation. Only the measured summary is exposed. */
async function staticSummary(environment: NativeEnvironment, scope: Scope, marked: boolean): Promise<DocumentInvocation> {
  const plan = await prepareClosure(marked ? markedFormatProvider : plainFormatProvider);
  requireFact(plan.status === "prepared", "c.comparison-static-plan");
  const built = await plan.prepared.run({ scope: scope.resources, signal: scope.resources.signal,
    inputs: { state: { "fixture/document/state": environment.document("A") },
      delivery: { "fixture/export/delivery": environment.delivery("A") } } });
  requireFact(built.status === "succeeded", "c.comparison-static-build");
  // Test-only structural adapter for the same outer Invocation slot; no fake
  // publication, grant or runtime is used. The summary and effect are real GM roots.
  return Object.freeze({ invoke: async (command: DocumentCommand) => {
    requireFact(command.kind === "summary", "c.comparison-only-summary");
    return { status: "returned" as const, generationId: "A", value: {
      kind: "summary" as const, result: await built.roots.summary.publishSummary() } };
  } });
}

async function closeScope(scope: Scope): Promise<void> {
  const result = await scope.control.close();
  requireFact(result.complete && result.settled, "c.comparison-scope-close");
}

async function releaseEnvironment(environment: NativeEnvironment): Promise<void> {
  const failures: unknown[] = [];
  try {
    for (const generation of environment.acquired()) {
      requireFact(!await environment.probeAlive(generation) && environment.releases(generation) === 1,
        "c.comparison-exact-native-release");
    }
    requireFact(environment.foreignIntact(), "c.comparison-foreign-owner");
  } catch (cause) { failures.push(cause); }
  try { environment.dispose(); } catch (cause) { failures.push(cause); }
  throwFailures(failures, "comparison native release and disposal failed");
}

async function openGraph(create: EnvironmentFactory, artifacts: ArtifactInputs,
  options: { readonly id: string; readonly initial: Initial; readonly draft: string }) {
  const { id, initial, draft } = options;
  const start = performance.now();
  const outer = createScope({ name: "comparison-outer" });
  const childScope = createScope({ name: "comparison-static-child" });
  let child: NativeEnvironment | undefined; let sibling: NativeEnvironment | undefined;
  let host: ComposedRuntime | undefined;
  let closing: Promise<number> | undefined;
  async function dispose(): Promise<number> {
    const began = performance.now(); const failures: unknown[] = [];
    try { await closeScope(outer); } catch (cause) { failures.push(cause); }
    try { await host?.dispose(); } catch (cause) { failures.push(cause); }
    try { await closeScope(childScope); } catch (cause) { failures.push(cause); }
    for (const environment of [child, sibling]) {
      if (environment !== undefined) {
        try { await releaseEnvironment(environment); } catch (cause) { failures.push(cause); }
      }
    }
    throwFailures(failures, "comparison graph disposal failed"); return elapsed(began);
  }
  const close = () => { closing ??= dispose(); return closing; };
  try {
    child = create({ domain: id + "/document" }); sibling = create({ domain: id + "/draft" });
    let invocation: DocumentInvocation;
    if (initial === "live") {
      host = createComposedRuntime(child, { artifacts }); await host.construct(); invocation = host.document;
    } else { invocation = await staticSummary(child, childScope, initial === "marked"); }
    const parent = await buildParent(invocation, sibling, outer);
    const saved = parent.roots.draft.commit(0, draft);
    requireFact(saved.status === "saved" && saved.snapshot.revision === 1 && saved.snapshot.text === draft, "c.comparison-draft");
    return { parent, child, sibling, host, close, constructionMs: elapsed(start) };
  } catch (cause) {
    try { await close(); } catch (cleanup) {
      throw new AggregateError([cause, cleanup], "comparison construction and cleanup failed", { cause: cleanup });
    }
    throw cause;
  }
}
type Graph = Awaited<ReturnType<typeof openGraph>>;

async function readSummary(graph: Graph, generation: string, content: string): Promise<number> {
  const start = performance.now();
  const reply = await graph.parent.roots.parent.invoke({ kind: "summary" });
  const duration = elapsed(start);
  const delivery = graph.child.deliveries().at(-1);
  requireFact(reply.status === "returned" && reply.generationId === generation && reply.value.kind === "summary"
    && reply.value.result.status === "published" && reply.value.result.contentLength === content.length
    && delivery?.content === content && delivery.generation === generation && delivery.revision === 0,
  "c.comparison-useful-summary");
  requireFact(graph.parent.roots.draft.read().text === draftText
    && graph.parent.roots.draft.read().revision === 1, "c.comparison-retained-draft");
  return duration;
}

async function selectedTransition(graph: Graph) {
  const host = graph.host;
  requireFact(host !== undefined, "c.comparison-live-host");
  const oldParent = graph.parent.roots.parent; const oldDraft = graph.parent.roots.draft;
  const began = performance.now();
  const preview = await host.preview("B");
  const reviewMs = elapsed(began);
  requireFact(preview.status === "ready" && preview.domains.length === 1
    && host.generations.evaluations("B") === 0 && !graph.child.alive("B"), "c.comparison-preview");
  const apply = performance.now();
  const update = host.applyPreview(preview);
  requireFact(update.status === "started", "c.comparison-selected-apply");
  requireFact((await update.handle.firstPublication).status === "committed", "c.comparison-selected-publication");
  const publicationMs = elapsed(apply);
  const usefulAt = performance.now();
  await readSummary(graph, "B", targetText);
  const publicationToUsefulMs = elapsed(usefulAt);
  const transitionToUsefulMs = elapsed(began);
  const drainAt = performance.now();
  requireFact((await update.handle.completion).publication.status === "committed"
    && !await graph.child.probeAlive("A") && graph.child.releases("A") === 1, "c.comparison-selected-drain");
  const postUsefulDrainWaitMs = elapsed(drainAt);
  requireFact(graph.parent.roots.parent === oldParent && graph.parent.roots.draft === oldDraft
    && graph.parent.counts.parent === 1 && graph.parent.counts.draft === 1
    && await graph.sibling.probeAlive("A") && graph.sibling.releases("A") === 0, "c.comparison-selected-owner");
  return { reviewMs, publicationMs, publicationToUsefulMs, transitionToUsefulMs, postUsefulDrainWaitMs };
}

async function measure(create: EnvironmentFactory, artifacts: ArtifactInputs, mode: Mode, id: string) {
  const initial = mode === "static" ? "marked" : mode === "whole-root" ? "plain" : "live";
  let graph = await openGraph(create, artifacts, { id: id + "/initial", initial, draft: draftText });
  const failures: unknown[] = [];
  const constructionMs = graph.constructionMs;
  let whole: { readonly transitionToUsefulMs: number; readonly oldCleanupMs: number; readonly rebuildMs: number } | null = null;
  let selected: Awaited<ReturnType<typeof selectedTransition>> | null = null;
  let generation = "A";
  let result: { readonly steadyReadMs: readonly number[]; readonly parentConstructions: number; readonly draftConstructions: number;
    readonly generationAcquisitions: number; readonly siblingAcquisitions: number } | undefined;
  try {
    await readSummary(graph, "A", mode === "static" ? targetText : originalText);
    if (mode === "whole-root") {
      const old = graph; const start = performance.now();
      const snapshot = old.parent.roots.draft.read();
      const oldCleanupMs = await old.close();
      graph = await openGraph(create, artifacts, { id: id + "/rebuilt", initial: "marked", draft: snapshot.text });
      requireFact(graph.parent.roots.parent !== old.parent.roots.parent && graph.parent.roots.draft !== old.parent.roots.draft
        && JSON.stringify(graph.parent.roots.draft.read()) === JSON.stringify(snapshot), "c.comparison-whole-root-reconstruction");
      await readSummary(graph, "A", targetText);
      whole = { transitionToUsefulMs: elapsed(start), oldCleanupMs, rebuildMs: graph.constructionMs };
    } else if (mode === "selected-child") {
      selected = await selectedTransition(graph); generation = "B";
    }
    const steadyReadMs: number[] = [];
    for (let read = 0; read < reads; read += 1) { steadyReadMs.push(await readSummary(graph, generation, targetText)); }
    const rebuilt = mode === "whole-root" ? 1 : 0;
    result = { steadyReadMs, parentConstructions: graph.parent.counts.parent + rebuilt,
      draftConstructions: graph.parent.counts.draft + rebuilt, generationAcquisitions: graph.child.acquired().length + rebuilt,
      siblingAcquisitions: graph.sibling.acquired().length + rebuilt };
    requireFact(result.parentConstructions === (rebuilt === 1 ? 2 : 1) && result.draftConstructions === result.parentConstructions
      && result.siblingAcquisitions === result.parentConstructions
      && result.generationAcquisitions === (mode === "static" ? 1 : 2), "c.comparison-owner-census");
  } catch (cause) { failures.push(cause); }
  let cleanupMs: number | undefined;
  try { cleanupMs = await graph.close(); } catch (cause) { failures.push(cause); }
  throwFailures(failures, "comparison measured workload and cleanup failed");
  requireFact(result !== undefined && cleanupMs !== undefined, "c.comparison-observation");
  return { mode, constructionMs, whole, selected, ...result, cleanupMs };
}

function quantiles(values: readonly number[]) {
  const sorted = values.toSorted((a, b) => a - b);
  requireFact(sorted.length > 0, "c.comparison-nonempty");
  const at = (q: number): number => {
    const value = sorted[Math.ceil(sorted.length * q) - 1];
    requireFact(value !== undefined && Number.isFinite(value), "c.comparison-quantile"); return value;
  };
  return { count: sorted.length, p50: at(0.5), p95: at(0.95) };
}

function phaseQuantiles(values: readonly number[]) {
  return values.length === 0 ? null : quantiles(values);
}

/** Finite comparison on one real installed graph; no hardware-independent latency SLA. */
export async function qualifyComponentComparison(create: EnvironmentFactory, artifacts: ArtifactInputs) {
  const samples: Awaited<ReturnType<typeof measure>>[] = [];
  for (let repeat = 0; repeat < repetitions; repeat += 1) {
    for (let offset = 0; offset < modes.length; offset += 1) {
      const mode = modes[(repeat + offset) % modes.length];
      requireFact(mode !== undefined, "c.comparison-profile");
      samples.push(await measure(create, artifacts, mode, "composed/comparison/" + String(repeat) + "/" + mode));
    }
  }
  const profiles = modes.map(mode => {
    const rows = samples.filter(sample => sample.mode === mode);
    requireFact(rows.length === repetitions, "c.comparison-repeat-count");
    const selected = rows.flatMap(row => row.selected === null ? [] : [row.selected]);
    const whole = rows.flatMap(row => row.whole === null ? [] : [row.whole]);
    requireFact(selected.length === (mode === "selected-child" ? repetitions : 0)
      && whole.length === (mode === "whole-root" ? repetitions : 0), "c.comparison-phase-census");
    return { mode, constructionMs: quantiles(rows.map(row => row.constructionMs)),
      reviewMs: phaseQuantiles(selected.map(row => row.reviewMs)),
      publicationMs: phaseQuantiles(selected.map(row => row.publicationMs)),
      publicationToUsefulMs: phaseQuantiles(selected.map(row => row.publicationToUsefulMs)),
      postUsefulDrainWaitMs: phaseQuantiles(selected.map(row => row.postUsefulDrainWaitMs)),
      oldCleanupMs: phaseQuantiles(whole.map(row => row.oldCleanupMs)),
      rebuildMs: phaseQuantiles(whole.map(row => row.rebuildMs)),
      steadyReadMs: quantiles(rows.flatMap(row => row.steadyReadMs)), cleanupMs: quantiles(rows.map(row => row.cleanupMs)),
      transitionToUsefulMs: mode === "static" ? null : quantiles(rows.map(row => {
        const transition = row.selected ?? row.whole;
        requireFact(transition !== null, "c.comparison-transition-measured"); return transition.transitionToUsefulMs;
      })), parentConstructions: rows.map(row => row.parentConstructions), draftConstructions: rows.map(row => row.draftConstructions),
      generationAcquisitions: rows.map(row => row.generationAcquisitions), siblingAcquisitions: rows.map(row => row.siblingAcquisitions) };
  });
  return { repetitions, readsPerSample: reads, samples, profiles, comparison: "quiescent same-graph summary with native owners",
    staticUsesLmu: false, wholeRootIsProcessRestart: false, explicitDraftRestore: true, noUniversalLatencySla: true };
}
