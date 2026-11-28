import type { CompositionPlan, PlanDigest } from "@get-modular/core";

/** These are inert facts from one admitted GM plan and its existing Host owner. */
export interface ModuleFact {
  readonly moduleId: string;
  readonly artifactRevision: string;
  readonly stateCompatibility: string;
  readonly ownerUnit: string;
  readonly borrowed: boolean;
}
export interface PlanOccurrence {
  readonly occurrence: string;
  readonly domain: string;
  readonly role: "active" | "retained";
  readonly plan: CompositionPlan;
  readonly digest: PlanDigest;
  readonly facts: readonly ModuleFact[];
}
export interface BorrowedCensus {
  readonly ownerUnit: string;
  /** Actual admitted borrowers, including retained generations and other domains. */
  readonly borrowers: readonly string[];
}
export interface CohortImpact {
  readonly status: "ready";
  readonly plans: readonly { readonly side: "old" | "next"; readonly occurrence: string;
    readonly digest: PlanDigest; readonly roots: readonly string[]; readonly facts: readonly ModuleFact[] }[];
  readonly changed: readonly string[];
  readonly dependencyAffected: readonly string[];
  readonly affected: readonly string[];
  readonly domains: readonly string[];
  readonly currentRetained: readonly string[];
  readonly borrowed: readonly string[];
}
export type ImpactResult = CohortImpact | { readonly status: "refused"; readonly reason: string };

export const scopedModule = (occurrence: string, moduleId: string): string => JSON.stringify([occurrence, moduleId]);

interface Node {
  readonly key: string;
  readonly occurrence: PlanOccurrence;
  readonly fact: ModuleFact;
  readonly implementation: string;
  readonly bindings: Map<string, string>;
}
interface Index {
  readonly nodes: Map<string, Node>;
  readonly consumers: Map<string, Set<string>>;
  readonly units: Map<string, Set<string>>;
  readonly roots: Map<string, readonly string[]>;
  readonly counts: { bindings: number; edges: number };
}
const bounds = Object.freeze({ occurrences: 16, nodes: 128, edges: 512, text: 2048 });

function add(index: Map<string, Set<string>>, key: string, value: string): void {
  let values = index.get(key);
  if (values === undefined) { values = new Set(); index.set(key, values); }
  values.add(value);
}

function indexBindings(index: Index, occurrence: PlanOccurrence, implementations: ReadonlyMap<string, string>): boolean {
  for (const binding of occurrence.plan.bindings) {
    index.counts.bindings += 1;
    if (index.counts.bindings > bounds.edges || binding.providerImplementationIds.length + index.counts.edges > bounds.edges) { return false; }
    const consumer = implementations.get(binding.consumerImplementationId);
    const node = consumer === undefined ? undefined : index.nodes.get(consumer);
    if (node === undefined || node.bindings.has(binding.slotId)) { return false; }
    const providers: string[] = [];
    for (const implementation of binding.providerImplementationIds) {
      const provider = implementations.get(implementation);
      if (provider === undefined) { return false; }
      providers.push(provider); add(index.consumers, provider, node.key); index.counts.edges += 1;
    }
    node.bindings.set(binding.slotId, JSON.stringify([binding.capabilityId, binding.compatibility, providers]));
  }
  return true;
}

function consistentBorrowedOwners(index: Index): boolean {
  const borrowedOwners = new Map<string, string>();
  for (const node of index.nodes.values()) {
    if (!node.fact.borrowed) { continue; }
    const revision = JSON.stringify([node.fact.artifactRevision, node.fact.stateCompatibility]);
    const prior = borrowedOwners.get(node.fact.ownerUnit);
    if (prior !== undefined && prior !== revision) { return false; }
    borrowedOwners.set(node.fact.ownerUnit, revision);
  }
  return true;
}

/** GM validates graph semantics; this only resolves the selected, scoped owner facts. */
function indexPlans(occurrences: readonly PlanOccurrence[]): Index | undefined {
  if (occurrences.length > bounds.occurrences) { return undefined; }
  const index: Index = { nodes: new Map(), consumers: new Map(), units: new Map(), roots: new Map(), counts: { bindings: 0, edges: 0 } };
  const seen = new Set<string>();
  for (const occurrence of occurrences) {
    if (seen.has(occurrence.occurrence)
      || [occurrence.occurrence, occurrence.domain, occurrence.digest].some(value => value.length === 0 || value.length > bounds.text)
      || occurrence.facts.length !== occurrence.plan.selections.length
      || occurrence.facts.length + index.nodes.size > bounds.nodes) { return undefined; }
    seen.add(occurrence.occurrence);
    const facts = new Map(occurrence.facts.map(fact => [fact.moduleId, fact]));
    if (facts.size !== occurrence.facts.length) { return undefined; }
    const implementations = new Map<string, string>();
    for (const selection of occurrence.plan.selections) {
      const fact = facts.get(selection.moduleId);
      if (fact === undefined || implementations.has(selection.implementationId)
        || [fact.moduleId, fact.artifactRevision, fact.stateCompatibility, fact.ownerUnit,
          selection.implementationId].some(value => value.length === 0 || value.length > bounds.text)) { return undefined; }
      const key = scopedModule(occurrence.occurrence, selection.moduleId);
      if (index.nodes.has(key)) { return undefined; }
      implementations.set(selection.implementationId, key);
      index.nodes.set(key, { key, occurrence, fact, implementation: selection.implementationId, bindings: new Map() });
      add(index.units, fact.ownerUnit, key);
    }
    const roots: string[] = [];
    if (occurrence.plan.roots.length > bounds.nodes) { return undefined; }
    for (const root of occurrence.plan.roots) {
      const resolved = scopedModule(occurrence.occurrence, root);
      if (!index.nodes.has(resolved)) { return undefined; }
      roots.push(resolved);
    }
    index.roots.set(occurrence.occurrence, roots);
    if (!indexBindings(index, occurrence, implementations)) { return undefined; }
  }
  return consistentBorrowedOwners(index) ? index : undefined;
}

function changedNode(left: Node, right: Node): boolean {
  if (left.implementation !== right.implementation || left.occurrence.domain !== right.occurrence.domain
    || left.occurrence.role !== right.occurrence.role || left.fact.artifactRevision !== right.fact.artifactRevision
    || left.fact.stateCompatibility !== right.fact.stateCompatibility || left.fact.ownerUnit !== right.fact.ownerUnit
    || left.fact.borrowed !== right.fact.borrowed || left.bindings.size !== right.bindings.size) { return true; }
  for (const [slot, binding] of left.bindings) { if (right.bindings.get(slot) !== binding) { return true; } }
  return false;
}

function closure(seeds: ReadonlySet<string>, indexes: readonly Index[], includeOwners: boolean): Set<string> {
  const visited = new Set(seeds);
  const queue = [...seeds];
  const units = new Set<string>();
  const visit = (key: string) => { if (!visited.has(key)) { visited.add(key); queue.push(key); } };
  for (let position = 0; position < queue.length; position += 1) {
    const key = queue[position];
    if (key === undefined) { continue; }
    for (const index of indexes) {
      for (const consumer of index.consumers.get(key) ?? []) { visit(consumer); }
      const node = index.nodes.get(key);
      if (!includeOwners || node === undefined || units.has(node.fact.ownerUnit)) { continue; }
      units.add(node.fact.ownerUnit);
      for (const ownerIndex of indexes) {
        for (const member of ownerIndex.units.get(node.fact.ownerUnit) ?? []) { visit(member); }
      }
    }
  }
  return visited;
}

function completeBorrowers(index: Index, census: readonly BorrowedCensus[]): boolean {
  if (census.length > bounds.nodes) { return false; }
  const expected = new Map<string, Set<string>>();
  for (const [key, node] of index.nodes) { if (node.fact.borrowed) { add(expected, node.fact.ownerUnit, key); } }
  const seen = new Set<string>();
  let count = 0;
  for (const record of census) {
    count += record.borrowers.length;
    const borrowers = expected.get(record.ownerUnit);
    if (count > bounds.nodes || seen.has(record.ownerUnit) || borrowers === undefined
      || borrowers.size !== record.borrowers.length || new Set(record.borrowers).size !== record.borrowers.length
      || record.borrowers.some(key => !borrowers.has(key))) { return false; }
    seen.add(record.ownerUnit);
  }
  return seen.size === expected.size;
}

/** Bounded reverse impact, followed by actual unsplittable owners; never a disposal plan. */
export function previewCohort(input: {
  readonly old: readonly PlanOccurrence[];
  readonly next: readonly PlanOccurrence[];
  readonly borrowedCensus: readonly BorrowedCensus[];
}): ImpactResult {
  const old = indexPlans(input.old); const next = indexPlans(input.next);
  if (old === undefined || next === undefined) { return { status: "refused", reason: "incomplete-or-over-limit-plan-facts" }; }
  if (!completeBorrowers(old, input.borrowedCensus)) { return { status: "refused", reason: "incomplete-borrowed-census" }; }
  const admittedBorrowed = new Set(input.borrowedCensus.map(record => record.ownerUnit));
  if ([...next.nodes.values()].some(node => node.fact.borrowed && !admittedBorrowed.has(node.fact.ownerUnit))) {
    return { status: "refused", reason: "unadmitted-borrowed-owner" };
  }
  const changed = new Set<string>();
  for (const key of new Set([...old.nodes.keys(), ...next.nodes.keys()])) {
    const left = old.nodes.get(key); const right = next.nodes.get(key);
    if (left === undefined || right === undefined || changedNode(left, right)) { changed.add(key); }
  }
  for (const occurrence of new Set([...old.roots.keys(), ...next.roots.keys()])) {
    const left = old.roots.get(occurrence) ?? []; const right = next.roots.get(occurrence) ?? [];
    if (JSON.stringify(left) !== JSON.stringify(right)) { for (const key of [...left, ...right]) { changed.add(key); } }
  }
  const dependencyAffected = closure(changed, [old, next], false);
  const affected = closure(dependencyAffected, [old, next], true);
  const domains = new Set<string>();
  const retained = new Set(input.old.filter(value => value.role === "retained").map(value => value.occurrence));
  const borrowed = new Set<string>();
  for (const key of affected) {
    for (const index of [old, next]) {
      const node = index.nodes.get(key);
      if (node === undefined) { continue; }
      domains.add(node.occurrence.domain);
      if (node.fact.borrowed) { borrowed.add(node.fact.ownerUnit); }
    }
  }
  if (domains.size > 1) { return { status: "refused", reason: "cross-domain-atomic-change" }; }
  const plans: CohortImpact["plans"] = [
    ...input.old.map(value => ({ side: "old" as const, value })),
    ...input.next.map(value => ({ side: "next" as const, value })),
  ].map(({ side, value }) => Object.freeze({ side, occurrence: value.occurrence, digest: value.digest,
    roots: Object.freeze([...value.plan.roots]), facts: Object.freeze(value.facts.map(fact => Object.freeze({ ...fact }))) }));
  return Object.freeze({ status: "ready", plans: Object.freeze(plans), changed: Object.freeze([...changed]),
    dependencyAffected: Object.freeze([...dependencyAffected]), affected: Object.freeze([...affected]),
    domains: Object.freeze([...domains]), currentRetained: Object.freeze([...retained]), borrowed: Object.freeze([...borrowed]) });
}
