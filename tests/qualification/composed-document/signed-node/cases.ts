import { ArtifactError } from "@extension-foundation/node-artifact";
import { configureCases } from "../hosts/configure-cases.js";
import { liveCases, summary } from "../hosts/live-cases.js";
import { requireFact } from "../hosts/environment.js";
import type { ComposedRuntime } from "../hosts/runtime-host.js";
import type { createArtifactFormats } from "./format-source.js";
import { pluginCases } from "./plugin-cases.js";

type Formats = ReturnType<typeof createArtifactFormats>;
export const inheritedCases = [
  "configure-invalid-repair-useful", "configure-immutable-config-equal-plan", "configure-monotonic-edit-and-owner-preview",
  "configure-late-preview-cannot-revive", "configure-original-failure-and-manual-repair",
  "configure-held-original-config", "configure-finite-bindings-current-schema", "receiver-grant",
] as const;
export const signedCases = ["signed-initial-useful", "signed-artifact-identity", "signed-signature-refusal", "signed-bytes-refusal",
  "signed-contract-refusal", "signed-current-evaluation-denial", "signed-authored-source-update", ...inheritedCases, ...pluginCases] as const;

async function artifactIdentity(host: ComposedRuntime, formats: Formats, modules: readonly string[]): Promise<object> {
  await summary(host, "A", "Document r0\nseed");
  const current = host.generations.candidate("A"); const next = host.generations.candidate("B");
  requireFact(formats.formats.initial.identity !== formats.formats.candidate.identity
    && current.closureId !== next.closureId, "c.signed-distinct-artifact-closure");
  const before = JSON.stringify(formats.inspect());
  const preview = await host.preview("B");
  requireFact(preview.status === "ready", "c.signed-artifact-impact");
  requireFact(JSON.stringify(formats.inspect()) === before && modules.join() === "A"
    && host.environment.acquired().join() === "A", "c.signed-preview-is-inert");
  const started = host.applyPreview(preview);
  requireFact(started.status === "started", "c.signed-preview-started");
  const completed = await started.handle.completion;
  requireFact(completed.publication.status === "committed", "c.signed-artifact-published");
  await summary(host, "B", "Document r0\nseed");
  requireFact(host.generations.plans()["A"] === host.generations.plans()["B"], "c.signed-same-gm-plan");
  const observed = formats.inspect();
  requireFact(observed.evaluations.length === 2 && observed.calls.length === 2 && modules.join() === "A,B",
    "c.signed-both-original-factories");
  const first = observed.evaluations[0]; const second = observed.evaluations[1];
  requireFact(first !== undefined && second !== undefined && first.facts.digest !== second.facts.digest
    && first.evaluationId !== second.evaluationId && second.evaluationId !== next.generationId,
    "c.signed-separate-artifact-evaluation-generation");
  requireFact(!await host.environment.probeAlive("A") && host.environment.releases("A") === 1
    && await host.environment.probeAlive("B"), "c.signed-original-native-retirement");
  return { current, next, preview, completed, formats: observed, deliveries: host.environment.deliveries() };
}

async function reviewedAuthoredArtifact(host: ComposedRuntime, formats: Formats, modules: readonly string[]) {
  const before = JSON.stringify(formats.inspect());
  const candidate = host.generations.candidate("B");
  const preview = await host.preview("B");
  requireFact(preview.status === "ready" && preview.domains.length === 1
    && preview.domains[0] === host.environment.authority.read().domainId, "c.author-reviewed-domain");
  const format = preview.plans.find(plan => plan.side === "next" && plan.occurrence.endsWith("/active"))
    ?.facts.find(fact => fact.moduleId === "fixture/format");
  const closureFacts: unknown = JSON.parse(candidate.closureId);
  requireFact(format?.artifactRevision === candidate.closureId && Array.isArray(closureFacts)
    && closureFacts.includes(formats.formats.candidate.identity), "c.author-review-exact-artifact");
  requireFact(JSON.stringify(formats.inspect()) === before && modules.join() === "A"
    && host.environment.acquired().join() === "A" && host.environment.authority.publicationCalls() === 0,
  "c.author-preview-inert");
  return preview;
}

async function authoredSourceUpdate(host: ComposedRuntime, formats: Formats, modules: readonly string[]): Promise<object> {
  await summary(host, "A", "Document r0\nseed");
  const oldReview = await reviewedAuthoredArtifact(host, formats, modules);
  const barrier = "signed-authored-original";
  const held = host.document.invoke({ kind: "nested-summary", barrier });
  await Promise.race([host.environment.entered(barrier), held.then(result => {
    throw new Error("c.author-original-not-held", { cause: result });
  })]);
  const stale = host.applyPreview(oldReview);
  requireFact(stale.status === "refused" && stale.reason === "stale-preview"
    && host.generations.evaluations("B") === 0, "c.author-stale-review-inert");
  const review = await reviewedAuthoredArtifact(host, formats, modules);
  const started = host.applyPreview(review);
  requireFact(started.status === "started", "c.author-reviewed-apply");
  const replay = host.applyPreview(review);
  requireFact(replay.status === "refused" && replay.reason === "unknown-preview", "c.author-preview-single-use");
  requireFact((await started.handle.firstPublication).status === "committed", "c.author-published");
  await summary(host, "B", "Document r0\nSEED");
  requireFact(await host.environment.probeAlive("A") && host.environment.releases("A") === 0
    && host.environment.authority.document().text === "seed", "c.author-retained-original-and-state");
  host.environment.resume(barrier);
  const original = await held;
  requireFact(original.status === "returned" && original.generationId === "A" && original.value.kind === "summary"
    && original.value.result.status === "rejected" && original.value.result.reason === "closed", "c.author-original-effect-fence");
  const trace = host.generations.traces().filter(value => value.generation === "A").slice(-2);
  requireFact(trace.map(value => value.output).join("\n") === "Document r0\nseed", "c.author-original-factory");
  const completed = await started.handle.completion;
  requireFact(completed.publication.status === "committed" && modules.join() === "A,B"
    && !await host.environment.probeAlive("A") && host.environment.releases("A") === 1
    && await host.environment.probeAlive("B"), "c.author-exact-retirement");
  return { stale, review, replay, original, completed, trace, deliveries: host.environment.deliveries(), formats: formats.inspect(),
    originalReleases: host.environment.releases("A") };
}

async function refused(host: ComposedRuntime, formats: Formats, modules: readonly string[], name: string): Promise<object> {
  await summary(host, "A", "Document r0\nseed");
  const draft = host.configure.edit({ source: '{"version":1,"titlePrefix":"My r","bodyPrefix":"→ "}', intent: "Keep my safe configuration" });
  requireFact(!("status" in draft), "c.signed-draft");
  const checked = host.configure.check(); requireFact(checked.status === "checked", "c.signed-checked");
  const preview = await host.configure.preview(checked); requireFact(preview.status === "ready", "c.signed-configure-preview");
  const denied = name === "signed-current-evaluation-denial";
  let result;
  if (denied) {
    host.environment.authority.grant(false);
    try { result = await host.start(checked.candidate.generationId).completion; }
    finally { host.environment.authority.grant(true); }
  } else {
    const started = host.configure.apply(preview); requireFact(started.status === "started", "c.signed-refusal-started");
    result = await started.handle.completion;
  }
  const code = name === "signed-signature-refusal" ? "artifact.signature" : name === "signed-bytes-refusal" ? "artifact.transport"
    : denied ? "artifact.denied" : "artifact.identity";
  requireFact(result.preparation.status === "failed" && result.preparation.cause instanceof ArtifactError
    && result.preparation.cause.code === code && result.publication.status === "not-requested", "c.signed-exact-ef-refusal");
  requireFact(modules.join() === "A" && formats.inspect().calls.length === 1 && formats.inspect().evaluations.length === 1
    && host.generations.evaluations(checked.candidate.generationId) === 0 && host.environment.acquired().join() === "A",
    "c.signed-refused-before-gm-and-native-acquisition");
  requireFact(host.configure.inspect().draft === draft && host.configure.inspect().checked === checked
    && host.environment.authority.read().head.generationId === "A" && host.environment.authority.publicationCalls() === 0,
    "c.signed-refusal-retains-draft-and-owner");
  await summary(host, "A", "Document r0\nseed");
  return { code, draft, checked, originalAttempt: result.attemptId, evaluations: modules, native: host.environment.acquired() };
}

export async function runSignedCase(host: ComposedRuntime, formats: Formats, modules: readonly string[], name: string): Promise<object> {
  if (name === "signed-initial-useful") {
    await summary(host, "A", "Document r0\nseed"); return { deliveries: host.environment.deliveries(), modules };
  }
  if (name === "signed-artifact-identity") { return artifactIdentity(host, formats, modules); }
  if (name === "signed-authored-source-update") { return authoredSourceUpdate(host, formats, modules); }
  if (name.startsWith("signed-")) { return refused(host, formats, modules, name); }
  const scenario = [...configureCases, ...liveCases].find(value => value.name === name && inheritedCases.some(item => item === name));
  requireFact(scenario !== undefined, "c.signed-existing-scenario");
  return scenario.run(host);
}
