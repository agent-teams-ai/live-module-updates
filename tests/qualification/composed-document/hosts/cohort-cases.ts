import { compileComposition, many, required, type ModuleDeclaration } from "@get-modular/core";
import { defineContract } from "@get-modular/assembly";
import { previewCohort, scopedModule, type CohortImpact, type ImpactResult, type PlanOccurrence } from "./cohort-preview.js";
import { baseline, published, summary, invoke, type LiveCase } from "./live-cases.js";
import { requireFact } from "./environment.js";
import type { HostImpact, HostImpactResult } from "./runtime-host.js";

function ready(result: ImpactResult): CohortImpact {
  requireFact(result.status === "ready", "c.preview-admitted-facts"); return result;
}
function readyHost(result: HostImpactResult): HostImpact {
  requireFact(result.status === "ready", "c.preview-admitted-facts"); return result;
}
function refused(result: ImpactResult, reason: string): void {
  requireFact(result.status === "refused" && result.reason === reason, "c.preview-incomplete-refusal");
}
const item = defineContract<readonly string[]>()({ id: "preview/item", revision: 1 }).provide();
const collection = defineContract<readonly string[]>()({ id: "preview/collection", revision: 1 }).provide();
const identity = (name: string) => "preview/" + name;
const declaration = (name: string, slots: ModuleDeclaration["slots"], provides: ModuleDeclaration["provides"]): ModuleDeclaration => ({
  kind: "get-modular.module-declaration", schemaVersion: 1, moduleId: identity(name), implementationId: identity(name) + "/default",
  owner: { authority: "preview", path: [name] }, provides, slots,
});
const shared = (value: PlanOccurrence) => ({ ...value, facts: value.facts.map(fact => fact.moduleId === "preview/first"
  ? { ...fact, borrowed: true, ownerUnit: "shared/host-input" } : fact) });

/** These small graphs are compiled by the installed GM; no hand-authored plan/digest. */
async function graph(providers: readonly ("first" | "second")[], occurrence = "preview/left", domain = "left"): Promise<PlanOccurrence> {
  const declarations = [declaration("first", [], [item]), declaration("second", [], [item]),
    declaration("collector", [{ ...item, slotId: "items", cardinality: many({ min: 1, max: 2 }) }], [collection]),
    declaration("root", [{ ...collection, slotId: "collection", cardinality: required() }], [])];
  const names = [...providers, "collector", "root"];
  const compiled = await compileComposition({ declarations, profile: {
    kind: "get-modular.composition-profile", schemaVersion: 1, profileId: "preview/ordered",
    roots: ["preview/root"], selections: names.map(name => ({ moduleId: identity(name), implementationId: identity(name) + "/default" })),
    bindings: [{ consumerImplementationId: "preview/collector/default", slotId: "items",
      providerImplementationIds: providers.map(name => identity(name) + "/default") },
      { consumerImplementationId: "preview/root/default", slotId: "collection", providerImplementationIds: ["preview/collector/default"] }],
  } });
  if (!compiled.ok) { throw new Error("c.preview-real-gm-compilation", { cause: compiled }); }
  return { occurrence, domain, role: "active", plan: compiled.plan, digest: compiled.digest,
    facts: compiled.plan.selections.map(selection => ({ moduleId: selection.moduleId, artifactRevision: "archive/1",
      stateCompatibility: "state/1", ownerUnit: scopedModule(occurrence, selection.moduleId), borrowed: false })) };
}

function changedArtifact(value: PlanOccurrence, moduleId: string): PlanOccurrence {
  return { ...value, facts: value.facts.map(fact => fact.moduleId === moduleId ? { ...fact, artifactRevision: "archive/2" } : fact) };
}

function retainedOwners(before: HostImpact, after: HostImpact, domain: string): void {
  requireFact(after.currentRetained.includes(domain + "/retained/A"), "c.preview-retained-census");
  requireFact(after.currentOwners.find(value => value.generation === "A")?.ownerId === before.plannedRetirement.ownerId
    && after.plannedRetirement.generation === "B", "c.preview-original-owner-identity");
  const activeDelivery = after.plans.find(value => value.side === "old" && value.occurrence.endsWith("/active"))
    ?.facts.find(value => value.moduleId === "fixture/export/delivery");
  const oldDelivery = after.plans.find(value => value.side === "old" && value.occurrence.endsWith("/retained/A"))
    ?.facts.find(value => value.moduleId === "fixture/export/delivery");
  requireFact(activeDelivery?.borrowed === false && oldDelivery?.borrowed === false
    && activeDelivery.ownerUnit !== oldDelivery.ownerUnit, "c.preview-distinct-native-owners");
}

const graphFacts: LiveCase = { name: "preview-plan-facts", run: async host => {
  await baseline(host);
  const before = host.environment.acquired().join();
  const old = await graph(["first", "second"]);
  const key = (name: string) => scopedModule(old.occurrence, "preview/" + name);
  const reordered = await graph(["second", "first"]);
  const order = ready(previewCohort({ old: [old], next: [reordered], borrowedCensus: [] }));
  requireFact(order.changed.includes(key("collector")) && order.dependencyAffected.includes(key("root"))
    && !order.affected.includes(key("first")), "c.preview-ordered-many");
  const removed = ready(previewCohort({ old: [old], next: [await graph(["second"])], borrowedCensus: [] }));
  requireFact(removed.changed.includes(key("first")) && removed.dependencyAffected.includes(key("root")), "c.preview-removed-provider");
  const freshBytes = changedArtifact(old, "preview/first");
  const artifact = ready(previewCohort({ old: [old], next: [freshBytes], borrowedCensus: [] }));
  requireFact(freshBytes.digest === old.digest && artifact.changed.length === 1
    && artifact.dependencyAffected.includes(key("root")), "c.preview-equal-plan-different-bytes");
  const other = await graph(["first", "second"], "preview/right", "right");
  const scoped = ready(previewCohort({ old: [old, other], next: [freshBytes, other], borrowedCensus: [] }));
  requireFact(scoped.domains.length === 1 && scoped.domains[0] === "left"
    && !scoped.affected.includes(scopedModule(other.occurrence, "preview/first")), "c.preview-scoped-identities");
  const borrowers = [key("first"), scopedModule(other.occurrence, "preview/first")];
  const census = [{ ownerUnit: "shared/host-input", borrowers }];
  refused(previewCohort({ old: [shared(old)], next: [shared(freshBytes)], borrowedCensus: census }), "incomplete-borrowed-census");
  refused(previewCohort({ old: [shared(old), shared(other)], next: [shared(freshBytes), shared(changedArtifact(other, "preview/first"))],
    borrowedCensus: census }), "cross-domain-atomic-change");
  refused(previewCohort({ old: [{ ...old, facts: old.facts.filter(fact => fact.moduleId !== "preview/root") }],
    next: [freshBytes], borrowedCensus: [] }), "incomplete-or-over-limit-plan-facts");
  const changedOwner = { ...old, facts: old.facts.map(fact => fact.moduleId === "preview/first"
    ? { ...fact, stateCompatibility: "state/2", ownerUnit: key("second") } : fact) };
  const owned = ready(previewCohort({ old: [old], next: [changedOwner], borrowedCensus: [] }));
  requireFact(owned.affected.includes(key("second")) && owned.dependencyAffected.includes(key("root")), "c.preview-owner-unit");
  refused(previewCohort({ old: Array.from({ length: 17 }, () => old), next: [freshBytes], borrowedCensus: [] }),
    "incomplete-or-over-limit-plan-facts");
  requireFact(host.environment.acquired().join() === before && host.generations.evaluations("B") === 0,
    "c.preview-inert-facts");
  return { orderedMany: order, removedProvider: removed, artifact, scoped, ownerUnit: owned,
    missingBorrowerRefused: true, atomicCrossDomainRefused: true, missingSelectedFactRefused: true, boundedInput: true };
} };

const samePlan: LiveCase = { name: "preview-same-plan", options: { samePlan: true }, run: async host => {
  await baseline(host);
  const unchanged = await host.preview("R0");
  requireFact(unchanged.status === "refused" && unchanged.reason === "no-material-change"
    && host.generations.evaluations("R0") === 0 && !host.environment.alive("R0"), "c.preview-no-material-change");
  const impact = ready(await host.preview("B"));
  const occurrence = host.environment.authority.read().domainId + "/active";
  const expected = ["fixture/format", "fixture/export", "author/export-summary"].map(name => scopedModule(occurrence, name));
  requireFact(impact.changed.length === 1 && impact.changed[0] === expected[0]
    && impact.dependencyAffected.length === 3 && expected.every(key => impact.dependencyAffected.includes(key)),
    "c.preview-dependent-closure");
  requireFact(impact.affected.includes(scopedModule(occurrence, "fixture/document"))
    && impact.affected.includes(scopedModule(occurrence, "fixture/export/delivery")) && impact.borrowed.length === 0
    && host.generations.evaluations("B") === 0 && !host.environment.alive("B"), "c.preview-inert-whole-owner");
  const applied = host.applyPreview(impact);
  requireFact(applied.status === "started", "c.preview-one-original-operation");
  requireFact((await applied.handle.completion).publication.status === "committed", "c.preview-actual-publication");
  requireFact(host.generations.plans()["A"] === host.generations.plans()["B"], "c.preview-actual-equal-plan");
  await summary(host, "B", "[Document r0]\n> seed");
  const forged = host.applyPreview({ ...impact });
  requireFact(forged.status === "refused" && forged.reason === "unknown-preview", "c.preview-no-forged-permit");
  return { impact, actualEqualPlan: true, usefulDifferentFactory: true, completeAssembly: true };
} };

const stale: LiveCase = { name: "preview-current-census", run: async host => {
  await baseline(host);
  const grant = ready(await host.preview("B")); host.environment.authority.grant(false);
  const denied = host.applyPreview(grant);
  requireFact(denied.status === "refused" && denied.reason === "stale-preview", "c.preview-current-grant");
  host.environment.authority.grant(true);
  const schema = ready(await host.preview("B")); host.environment.authority.schema("schema/2");
  const incompatible = host.applyPreview(schema);
  requireFact(incompatible.status === "refused" && incompatible.reason === "stale-preview", "c.preview-current-schema");
  host.environment.authority.schema("schema/1");
  const first = ready(await host.preview("B"));
  const held = invoke(host, { kind: "held-view", barrier: "preview-late-work" });
  await host.environment.entered("preview-late-work");
  const changed = host.applyPreview(first);
  requireFact(changed.status === "refused" && changed.reason === "stale-preview"
    && host.generations.evaluations("B") === 0 && !host.environment.alive("B"), "c.preview-late-admission");
  const actual = readyHost(await host.preview("B"));
  requireFact(actual.currentRetained.length === 0 && actual.plannedRetirement.generation === "A"
    && actual.plannedRetirement.pendingWork === 1 && actual.plannedRetirement.nativeAlive, "c.preview-proposed-retirement");
  const observed = Promise.withResolvers<void>(); host.environment.authority.beforeMutation(() => { observed.resolve(); });
  const update = host.applyPreview(actual);
  requireFact(update.status === "started", "c.preview-current-apply");
  await observed.promise; await summary(host, "B", "[Document r0]\n> seed");
  requireFact(host.environment.alive("A") && host.environment.releases("A") === 0, "c.preview-retained-original");
  const retained = readyHost(await host.preview("C"));
  retainedOwners(actual, retained, host.environment.authority.read().domainId);
  host.environment.resume("preview-late-work"); await held; await update.handle.completion;
  const retired = host.applyPreview(retained);
  requireFact(retired.status === "refused" && retired.reason === "stale-preview", "c.preview-settlement-revalidation");
  const head = ready(await host.preview("C")); await (await published(host, "R0")).completion;
  const advanced = host.applyPreview(head);
  requireFact(advanced.status === "refused" && advanced.reason === "stale-preview" && host.generations.evaluations("C") === 0,
    "c.preview-current-head");
  requireFact(host.environment.releases("A") === 1 && host.environment.foreignIntact(), "c.preview-native-owners");
  return { currentGrant: true, currentSchema: true, lateAdmissionRefused: true, retained: retained.currentRetained,
    originalSettlementObserved: true, currentHead: true, candidateEvaluations: host.generations.evaluations("B") };
} };

export const cohortCases: readonly LiveCase[] = [graphFacts, samePlan, stale];
