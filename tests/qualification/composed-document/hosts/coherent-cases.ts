import type { ExportDeliveryPort } from "@fixture/portable-document";
import { prepareCoherentClosure, type DocumentAnalysisReport, type NormalizationPort } from "@fixture/composed-document";
import type { SetupSpec } from "@get-modular/resources";
import { createUpdateRuntime, type CandidateDescription, type InvocationOutcome, type PreparationCustody,
  type UpdateHandle, type UpdateRuntime } from "live-module-updates";
import { createResourcesPreparation } from "live-module-updates/resources";
import { createNodeEnvironment } from "./node-environment.js";
import { requireFact, throwFailures, type ArtifactInputs, type NativeEnvironment } from "./environment.js";

interface AnalysisCommand { readonly sections: readonly string[]; readonly barrier?: string }
type Runtime = UpdateRuntime<readonly [AnalysisCommand], DocumentAnalysisReport>;
interface Row { readonly name: string; readonly outcome: "passed"; readonly result: object }
const document = Array.from({ length: 256 }, (_, index) => ({
  source: "  section " + String(index + 1) + ": café " + String(index % 7) + "  ",
  A: "section " + String(index + 1) + ": café " + String(index % 7),
  B: "SECTION " + String(index + 1) + ": CAFÉ " + String(index % 7),
}));
const source = () => document.map(section => section.source);

/** Independent expected values; never infer expected generation or text from the actual graph. */
function assertReport(report: DocumentAnalysisReport, generation: "A" | "B"): void {
  requireFact(report.sections.length === 256, "coherent.section-count");
  for (const [index, section] of report.sections.entries()) {
    const expected = document[index];
    requireFact(expected !== undefined && section.index === index && section.text === expected[generation], "coherent.section-output");
  }
  const rendered = document.map((section, index) => String(index + 1) + ". " + section[generation]).join("\n");
  requireFact(report.rendered === rendered, "coherent.aggregate-output");
}

function reportOf(outcome: InvocationOutcome<DocumentAnalysisReport>, generation: "A" | "B"): DocumentAnalysisReport {
  requireFact(outcome.status === "returned" && outcome.generationId === generation, "coherent.selected-generation");
  assertReport(outcome.value, generation);
  return outcome.value;
}

function rejectedByOracle(report: DocumentAnalysisReport, expected: string): string {
  try { assertReport(report, "A"); }
  catch (cause) {
    requireFact(cause instanceof Error && cause.message === expected, "coherent.unrelated-oracle-failure");
    return cause.message;
  }
  throw new Error("coherent.faulty-report-survived");
}

function normalization(environment: NativeEnvironment, generation: string, calls: Map<string, number>): SetupSpec<NormalizationPort> {
  const native = environment.delivery(generation);
  const setup = native.setup.bind(native); const cleanup = native.cleanup.bind(native);
  let acquired: ExportDeliveryPort | undefined;
  const port: NormalizationPort = { normalize: text => {
    environment.use(generation);
    calls.set(generation, (calls.get(generation) ?? 0) + 1);
    return generation === "A" ? text.trim() : text.trim().toUpperCase();
  } };
  return { name: "coherent-normalization/" + generation,
    setup: async context => { acquired = await setup(context); return port; },
    cleanup: (value, context) => {
      requireFact(value === port && acquired !== undefined, "coherent.exact-native-normalizer");
      return cleanup(acquired, context);
    } };
}

function graphOwner(environment: NativeEnvironment, artifacts: ArtifactInputs) {
  const calls = new Map<string, number>();
  const plans: { generation: string; digest: string; entries: number; edges: number; plan: object }[] = [];
  const candidate = (generation: string, revision = "1"): CandidateDescription => ({ generationId: generation,
    closureId: JSON.stringify([artifacts.referenceArchive, artifacts.hostSource, "coherent-document", generation]),
    contract: { id: "reference/document-analysis", revision }, profile: "cooperative-operation-v1" });
  const preparation = createResourcesPreparation<readonly [AnalysisCommand], DocumentAnalysisReport>(async (context, resources) => {
    const generation = context.request.candidate.generationId;
    const prepared = await prepareCoherentClosure("reference/coherent-document/" + generation.toLowerCase());
    requireFact(prepared.status === "prepared", "coherent.actual-gm-preparation");
    const plan = prepared.composition.plan;
    const edges = plan.bindings.reduce((sum, binding) => sum + binding.providerImplementationIds.length, 0);
    requireFact(plan.selections.length === 259 && edges === 513, "coherent.actual-graph-census");
    plans.push({ generation, digest: prepared.composition.digest, entries: plan.selections.length, edges, plan });
    const built = await prepared.prepared.run({ scope: resources, signal: resources.signal,
      inputs: { native: { "reference/document-analysis/native": normalization(environment, generation, calls) } } });
    requireFact(built.status === "succeeded", "coherent.actual-gm-construction");
    requireFact(environment.acquired().filter(value => value === generation).length === 1, "coherent.shared-owner-constructed-once");
    if (generation === "B") { await environment.wait("coherent-B-readiness"); }
    if (generation === "C") { throw new Error("coherent.deliberate-failure-after-native-acquisition"); }
    return { invoke: (_invocation, command) => {
      const barrier = command.barrier;
      return built.roots.analysis.analyze(command.sections, barrier === undefined ? undefined : () => environment.wait(barrier));
    } };
  });
  return { candidate, preparation, plans, calls,
    compatibility: { check: ({ candidate: value }: { readonly candidate: CandidateDescription }) =>
      value.contract.id === "reference/document-analysis" && value.contract.revision === "1"
        && ["A", "B", "C", "D"].includes(value.generationId) && value.closureId === candidate(value.generationId).closureId
        ? { status: "compatible" as const } : { status: "refused" as const, reason: "unsupported-analysis-closure" } },
  };
}

type GraphOwner = ReturnType<typeof graphOwner>;

async function createRuntime(environment: NativeEnvironment, owner: GraphOwner): Promise<Runtime> {
  const initial: PreparationCustody<readonly [AnalysisCommand], DocumentAnalysisReport> = owner.preparation.open({
    domainId: environment.authority.read().domainId, request: { attemptId: "initial-A", candidate: owner.candidate("A") },
    baseline: environment.authority.read(),
  });
  const close = initial.close.bind(initial);
  try {
    const prepared = await initial.prepare();
    return createUpdateRuntime({ domainId: environment.authority.read().domainId, authority: environment.authority,
      compatibility: owner.compatibility, preparation: owner.preparation,
      limits: { maxAttempts: 4, maxCandidates: 1, maxRetainedPredecessors: 1, maxActiveWork: 4 },
      initial: { candidate: owner.candidate("A"), invoke: prepared.invoke.bind(prepared), release: close } });
  } catch (cause) {
    const failures = [cause];
    try { requireFact((await close()).complete, "coherent.failed-initial-owner-release"); } catch (cleanup) { failures.push(cleanup); }
    throwFailures(failures, "coherent initial preparation and cleanup failed"); throw cause;
  }
}

function start(runtime: Runtime, owner: GraphOwner, generation: string, revision = "1"): UpdateHandle {
  const result = runtime.startUpdate({ attemptId: "coherent-update/" + generation, candidate: owner.candidate(generation, revision) });
  requireFact(result.status === "started", "coherent.original-update-started");
  return result.handle;
}

async function enteredBeforeCompletion(entered: Promise<void>, completion: Promise<unknown>, failure: string): Promise<void> {
  await Promise.race([entered, completion.then(result => { throw new Error(failure, { cause: result }); })]);
}

async function transition(runtime: Runtime, environment: NativeEnvironment, owner: GraphOwner, rows: Row[]) {
  const originalInput = source();
  const beforeHeld = owner.calls.get("A") ?? 0;
  const held = runtime.invoke({ sections: originalInput, barrier: "coherent-A-half" });
  await enteredBeforeCompletion(environment.entered("coherent-A-half"), held, "coherent.A-completed-before-checkpoint");
  requireFact((owner.calls.get("A") ?? 0) - beforeHeld === 128, "coherent.half-real-work-before-hold");
  originalInput[200] = "caller edited input after admission";
  const update = start(runtime, owner, "B");
  await enteredBeforeCompletion(environment.entered("coherent-B-readiness"), update.completion, "coherent.B-completed-before-readiness");
  const stillA = reportOf(await runtime.invoke({ sections: source() }), "A");
  requireFact(environment.authority.observeHead().generationId === "A"
    && update.inspect().publication.status === "not-requested", "coherent.readiness-before-publication");
  requireFact(await environment.probeAlive("A") && await environment.probeAlive("B"), "coherent.prepared-and-current-native-owners");
  rows.push({ name: "coherent-readiness-before-publication", outcome: "passed", result: { usefulA: stillA, actualHalfSections: 128 } });
  environment.resume("coherent-B-readiness");
  requireFact((await update.firstPublication).status === "committed", "coherent.original-B-publication");
  const usefulB = reportOf(await runtime.invoke({ sections: source() }), "B");
  requireFact(!update.inspect().settled && await environment.probeAlive("A") && await environment.probeAlive("B")
    && environment.releases("A") === 0, "coherent.A-retained-while-B-useful");
  rows.push({ name: "coherent-A-B-overlap", outcome: "passed", result: { usefulB, originalAStillOwned: true } });
  environment.resume("coherent-A-half");
  const originalA = reportOf(await held, "A");
  const original = await update.completion;
  requireFact(original.publication.status === "committed" && original.predecessorLifetime?.cleanup.original.status === "settled"
    && !await environment.probeAlive("A") && environment.releases("A") === 1 && await environment.probeAlive("B"), "coherent.original-A-native-drain");
  rows.push({ name: "coherent-original-A-drain", outcome: "passed", result: { originalA, nativeAReleased: true, originalPublication: original.publication } });
  return { originalA, usefulB };
}

async function refusals(runtime: Runtime, environment: NativeEnvironment, owner: GraphOwner, rows: Row[]): Promise<void> {
  const failed = await start(runtime, owner, "C").completion;
  requireFact(failed.preparation.status === "failed" && failed.publication.status === "not-requested"
    && environment.releases("C") === 1 && !await environment.probeAlive("C"), "coherent.failed-readiness-cleans-C");
  const usefulB = reportOf(await runtime.invoke({ sections: source() }), "B");
  requireFact(await environment.probeAlive("B") && environment.releases("B") === 0, "coherent.failed-C-preserves-B");
  rows.push({ name: "coherent-failed-candidate", outcome: "passed", result: { candidate: "C", publication: failed.publication, usefulB } });
  const acquired = environment.acquired();
  const incompatible = await start(runtime, owner, "D", "2").completion;
  requireFact(incompatible.planning.status === "refused" && incompatible.publication.status === "not-requested"
    && JSON.stringify(environment.acquired()) === JSON.stringify(acquired), "coherent.incompatible-before-acquisition");
  reportOf(await runtime.invoke({ sections: source() }), "B");
  rows.push({ name: "coherent-contract-before-acquisition", outcome: "passed", result: { planning: incompatible.planning, acquired } });
}

/** A finite installed native qualification; neither a new Host SDK nor a product deployment. */
export async function runCoherentGraphCases(artifacts: ArtifactInputs): Promise<readonly Row[]> {
  const environment = createNodeEnvironment({ domain: "coherent-document/259" });
  const owner = graphOwner(environment, artifacts);
  const rows: Row[] = [];
  const failures: unknown[] = [];
  let runtime: Runtime | undefined;
  try {
    runtime = await createRuntime(environment, owner);
    const baseline = reportOf(await runtime.invoke({ sections: source() }), "A");
    requireFact(owner.calls.get("A") === 256 && environment.acquired().length === 1, "coherent.all-components-use-one-shared-owner");
    rows.push({ name: "coherent-complete-graph", outcome: "passed", result: { processors: 256, baseline, actualPlan: owner.plans[0] } });
    const { originalA, usefulB } = await transition(runtime, environment, owner, rows);
    await refusals(runtime, environment, owner, rows);
    const foreignSection = usefulB.sections[128];
    requireFact(foreignSection !== undefined, "coherent.mixed-control-real-B-section");
    const mixed = { ...originalA, sections: originalA.sections.map((section, index) => index === 128 ? foreignSection : section) };
    const missing = { ...originalA, sections: originalA.sections.slice(1) };
    rows.push({ name: "coherent-oracle-rejects-mixed", outcome: "passed", result: {
      mixed: rejectedByOracle(mixed, "coherent.section-output"), missing: rejectedByOracle(missing, "coherent.section-count") } });
    requireFact((await runtime.close()).complete && runtime.inspect().ownershipReleased, "coherent.original-runtime-close");
    requireFact(environment.acquired().every(generation => !environment.alive(generation) && environment.releases(generation) === 1)
      && environment.foreignIntact(), "coherent.original-resources-and-foreign-sentinel");
    rows.push({ name: "coherent-owned-shutdown", outcome: "passed", result: { plans: owner.plans,
      acquired: environment.acquired(), released: environment.acquired().map(generation => ({ generation, count: environment.releases(generation) })),
      normalizationCalls: Object.fromEntries(owner.calls), foreignSentinel: true } });
  } catch (cause) { failures.push(cause); }
  finally {
    environment.releaseBarriers();
    if (runtime !== undefined) {
      try {
        await runtime.close(); await runtime.retryCleanup();
        requireFact(runtime.inspect().ownershipReleased, "coherent.teardown-runtime-ownership");
      } catch (cause) { failures.push(cause); }
    }
    try { environment.dispose(); } catch (cause) { failures.push(cause); }
  }
  throwFailures(failures, "coherent graph or original native cleanup failed");
  return rows;
}
