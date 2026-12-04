import type { UpdateHandle } from "live-module-updates";
import type { ConfigureChecked, ConfigureDraft, ConfigurePreview } from "./configure-authoring.js";
import { requireFact } from "./environment.js";
import { baseline, invoke, summary, type LiveCase } from "./live-cases.js";
import type { ComposedRuntime } from "./runtime-host.js";

const source = (titlePrefix: string, bodyPrefix: string): string => JSON.stringify({ version: 1, titlePrefix, bodyPrefix });
function edit(host: ComposedRuntime, text: string, intent = "Keep my authored formatting"): ConfigureDraft {
  const result = host.configure.edit({ source: text, intent });
  requireFact(!("status" in result), "c.configure-bounded-edit"); return result;
}
function checked(host: ComposedRuntime): ConfigureChecked {
  const result = host.configure.check(); requireFact(result.status === "checked", "c.configure-check"); return result;
}
async function reviewed(host: ComposedRuntime, value: ConfigureChecked): Promise<ConfigurePreview> {
  const result = await host.configure.preview(value); requireFact(result.status === "ready", "c.configure-preview"); return result;
}
function start(host: ComposedRuntime, value: ConfigurePreview): UpdateHandle {
  const result = host.configure.apply(value); requireFact(result.status === "started", "c.configure-start"); return result.handle;
}
async function activate(host: ComposedRuntime, value: ConfigureChecked): Promise<UpdateHandle> {
  const handle = start(host, await reviewed(host, value));
  requireFact((await handle.completion).publication.status === "committed", "c.configure-committed"); return handle;
}
function refusal(result: object, reason: string, field?: string): void {
  requireFact("status" in result && result.status === "refused" && "reason" in result && result.reason === reason,
    "c.configure-exact-refusal/" + reason);
  if (field !== undefined) {
    requireFact("field" in result && result.field === field && "remediation" in result
      && typeof result.remediation === "string" && result.remediation.length > 0, "c.configure-actionable-diagnostic");
  }
}
function inert(host: ComposedRuntime, value: ConfigureChecked): void {
  requireFact(host.generations.evaluations(value.candidate.generationId) === 0
    && !host.environment.alive(value.candidate.generationId), "c.configure-no-evaluation-or-acquisition");
}

const repair: LiveCase = { name: "configure-invalid-repair-useful", run: async host => {
  await baseline(host); const acquired = host.environment.acquired().join();
  for (const [text, reason, field] of [
    ["{", "invalid-configure-json", "source"],
    ['{"version":1,"titlePrefix":"x","bodyPrefix":"","extra":true}', "invalid-configure-shape", "source"],
    ['{"titlePrefix":"x","bodyPrefix":""}', "invalid-configure-shape", "source"],
    ['{"version":2,"titlePrefix":"x","bodyPrefix":""}', "invalid-configure-shape", "version"],
    ['{"version":1,"titlePrefix":3,"bodyPrefix":""}', "invalid-configure-shape", "titlePrefix"],
    [source("é".repeat(65), ""), "configure-prefix-over-limit", "titlePrefix"],
    [source("", "x".repeat(129)), "configure-prefix-over-limit", "bodyPrefix"],
  ] as const) {
    const draft = edit(host, text); refusal(host.configure.check(), reason, field);
    requireFact(host.configure.inspect().draft === draft && draft.source === text, "c.configure-retained-invalid-source");
  }
  requireFact(host.generations.configuredBindings() === 0 && host.environment.acquired().join() === acquired
    && host.environment.authority.publicationCalls() === 0, "c.configure-invalid-inert");
  const raw = ' { "bodyPrefix": "→ ", "version": 1, "titlePrefix": "Memo r" }\n';
  const draft = edit(host, raw, "Make my document easier to read 🌿"); const value = checked(host);
  const preview = await reviewed(host, value); inert(host, value);
  requireFact(value.draft === draft && draft.source === raw && draft.intent === "Make my document easier to read 🌿"
    && draft.origin.implementation.length > 0, "c.configure-source-intent-provenance");
  requireFact(preview.sample.title === "Memo r0" && preview.sample.body === "→ Preview text", "c.configure-same-formatter-sample");
  const handle = start(host, preview); requireFact((await handle.completion).publication.status === "committed", "c.configure-committed");
  await summary(host, value.candidate.generationId, "Memo r0\n→ seed");
  requireFact(host.configure.inspect().draft === draft, "c.configure-draft-survives-update");
  return { draft, canonical: value.config, sample: preview.sample, delivered: host.environment.deliveries() };
} };

const immutable: LiveCase = { name: "configure-immutable-config-equal-plan", run: async host => {
  await baseline(host);
  const input = { source: source("First r", "+ "), intent: "Original intent" };
  const original = input.source; const draft = host.configure.edit(input);
  input.source = source("Changed r", "wrong "); input.intent = "Changed intent";
  const first = checked(host);
  requireFact(first.draft === draft && first.draft.source === original && first.draft.intent === "Original intent",
    "c.configure-detached-input");
  requireFact(!Reflect.set(first.config, "bodyPrefix", "wrong ")
    && !Reflect.set(first.candidate, "closureId", "wrong"), "c.configure-immutable-binding");
  await activate(host, first); await summary(host, first.candidate.generationId, "First r0\n+ seed");
  edit(host, source("Second r", "= ")); const second = checked(host); await activate(host, second);
  await summary(host, second.candidate.generationId, "Second r0\n= seed");
  requireFact(first.candidate.closureId !== second.candidate.closureId
    && host.generations.plans()[first.candidate.generationId] === host.generations.plans()[second.candidate.generationId],
    "c.configure-equal-plan-distinct-config");
  return { original: first, successor: second, plans: host.generations.plans(), deliveries: host.environment.deliveries() };
} };

const edits: LiveCase = { name: "configure-monotonic-edit-and-owner-preview", run: async host => {
  await baseline(host); const raw = source("Edited r", "* "); edit(host, raw);
  const old = checked(host); const oldPreview = await reviewed(host, old);
  edit(host, source("Temporary r", "other ")); const restored = edit(host, raw);
  requireFact(restored.revision === old.draft.revision + 2 && restored.source === old.draft.source, "c.configure-edit-aba");
  refusal(await host.configure.preview(old), "stale-configure-check");
  refusal(host.configure.apply(oldPreview), "stale-configure-preview"); inert(host, old);
  const fresh = checked(host); requireFact(fresh.candidate.generationId !== old.candidate.generationId, "c.configure-fresh-generation");
  const preview = await reviewed(host, fresh); host.environment.authority.grant(false);
  refusal(host.configure.apply(preview), "stale-preview"); inert(host, fresh);
  host.environment.authority.grant(true);
  requireFact(host.configure.check() === fresh, "c.configure-authority-does-not-copy-check-ledger");
  const current = await reviewed(host, fresh);
  refusal(host.configure.apply({ ...current }), "stale-configure-preview");
  const calls = host.environment.authority.publicationCalls(); const handle = start(host, current);
  refusal(host.configure.apply(current), "stale-configure-preview");
  requireFact((await handle.completion).publication.status === "committed"
    && host.environment.authority.publicationCalls() === calls + 1, "c.configure-one-original-operation");
  await summary(host, fresh.candidate.generationId, "Edited r0\n* seed");
  return { oldRevision: old.draft.revision, currentRevision: restored.revision, originalAttempt: handle.attemptId,
    originalGeneration: old.candidate.generationId, freshGeneration: fresh.candidate.generationId };
} };

const late: LiveCase = { name: "configure-late-preview-cannot-revive", run: async host => {
  await baseline(host); edit(host, source("Old r", "old ")); const old = checked(host);
  const pending = host.configure.preview(old);
  edit(host, source("New r", "new ")); const fresh = checked(host);
  const selected = await reviewed(host, fresh);
  refusal(await pending, "stale-configure-preview");
  requireFact(host.configure.inspect().checked === fresh && host.configure.inspect().preview === selected,
    "c.configure-late-result-keeps-new-state");
  const first = host.configure.preview(fresh); const latest = await reviewed(host, fresh);
  refusal(await first, "stale-configure-preview");
  requireFact(host.configure.inspect().preview === latest, "c.configure-latest-review-identity");
  inert(host, old); inert(host, fresh);
  const handle = start(host, latest); requireFact((await handle.completion).publication.status === "committed", "c.configure-committed");
  await summary(host, fresh.candidate.generationId, "New r0\nnew seed");
  return { rejectedOldRevision: old.draft.revision, acceptedRevision: fresh.draft.revision, originalAttempt: handle.attemptId };
} };

const used: LiveCase = { name: "configure-used-generation-needs-fresh-edit", run: async host => {
  await baseline(host); refusal(await host.preview("A"), "no-material-change");
  const draft = edit(host, source("Original r", "mine "), "Keep the same formatting after another update");
  const first = checked(host); const original = await activate(host, first);
  const completion = await original.completion; const originalCompletion = JSON.stringify(completion);
  await summary(host, first.candidate.generationId, "Original r0\nmine seed");
  refusal(await host.configure.preview(first), "no-material-change");
  requireFact((await host.start("B").completion).publication.status === "committed", "c.configure-intervening-update");
  await summary(host, "B", "[Document r0]\n> seed");
  const acquired = host.environment.acquired().join(); const publications = host.environment.authority.publicationCalls();
  requireFact(host.configure.check() === first, "c.configure-recheck-keeps-original-candidate");
  const reused = await host.configure.preview(first);
  requireFact(reused.status === "refused", "c.configure-used-preview-refused/observed-" + reused.status);
  refusal(reused, "generation-reused", "source");
  refusal(await host.preview("A"), "generation-reused");
  requireFact(host.environment.acquired().join() === acquired && host.environment.authority.publicationCalls() === publications
    && host.configure.inspect().draft === draft && host.configure.inspect().checked === first
    && host.generations.configuredBindings() === 1, "c.configure-used-refusal-inert-retains-draft");
  const replay = host.runtime.startUpdate({ attemptId: original.attemptId, candidate: first.candidate });
  requireFact(replay.status === "replayed" && replay.handle === original, "c.configure-original-core-replay");
  await replay.handle.reconcile();
  requireFact(host.environment.authority.publicationCalls() === publications, "c.configure-replay-is-not-new-publication");
  await summary(host, "B", "[Document r0]\n> seed");

  const restored = edit(host, draft.source, draft.intent); const fresh = checked(host);
  requireFact(restored.revision === draft.revision + 1 && restored.source === draft.source && restored.intent === draft.intent
    && fresh.candidate.generationId !== first.candidate.generationId, "c.configure-explicit-same-source-fresh-generation");
  const replacement = await activate(host, fresh);
  await summary(host, fresh.candidate.generationId, "Original r0\nmine seed");
  requireFact(replacement !== original && host.environment.authority.publicationCalls() === publications + 1,
    "c.configure-explicit-edit-actually-published");

  edit(host, source("Racing r", "next "), draft.intent); const racing = checked(host);
  const preview = await reviewed(host, racing); const beforeRace = host.environment.authority.publicationCalls();
  host.generations.holdPreparation(racing.candidate.generationId, "configure-consumed-preview");
  const competing = host.start(racing.candidate.generationId); await host.environment.entered("configure-consumed-preview");
  refusal(await host.preview(first.candidate.generationId), "unsettled-current-owner");
  const stale = host.configure.apply(preview); refusal(stale, "stale-preview");
  requireFact(host.runtime.inspect().attempts.filter(value => value.candidate.generationId === racing.candidate.generationId).length === 1
    && host.environment.authority.publicationCalls() === beforeRace, "c.configure-consumed-preview-no-second-operation");
  host.environment.resume("configure-consumed-preview");
  requireFact((await competing.completion).publication.status === "committed", "c.configure-competing-original-completes");
  await summary(host, racing.candidate.generationId, "Racing r0\nnext seed");
  requireFact(await original.completion === completion && JSON.stringify(completion) === originalCompletion,
    "c.configure-original-completion-not-rewritten");
  return { originalAttempt: original.attemptId, originalCompletion: completion, reused, replay: replay.status,
    freshGeneration: fresh.candidate.generationId, stale, deliveries: host.environment.deliveries() };
} };

const failed: LiveCase = { name: "configure-original-failure-and-manual-repair", run: async host => {
  await baseline(host); const draft = edit(host, source("Failed r", "failed "), "Keep intent after preparation failure");
  const broken = checked(host); host.generations.failPreparation(broken.candidate.generationId);
  const original = start(host, await reviewed(host, broken)); const failure = await original.completion;
  requireFact(failure.preparation.status === "failed" && failure.publication.status === "not-requested"
    && host.configure.inspect().draft === draft, "c.configure-original-failure-preserved");
  const originalFailure = JSON.stringify(failure);
  await summary(host, "A", "Document r0\nseed");
  requireFact(!await host.environment.probeAlive(broken.candidate.generationId), "c.configure-failed-native-release");
  const acquired = host.environment.acquired().join(); const publications = host.environment.authority.publicationCalls();
  refusal(await host.configure.preview(broken), "generation-reused", "source");
  requireFact(host.environment.acquired().join() === acquired && host.environment.authority.publicationCalls() === publications
    && host.configure.inspect().draft === draft && host.configure.inspect().checked === broken,
    "c.configure-failed-generation-stays-used-after-cleanup");
  edit(host, source("Repaired r", "fixed "), draft.intent); const repaired = checked(host); await activate(host, repaired);
  await summary(host, repaired.candidate.generationId, "Repaired r0\nfixed seed");
  requireFact(await original.completion === failure && JSON.stringify(failure) === originalFailure
    && original.attemptId !== "replace/" + repaired.candidate.generationId
    && host.configure.inspect().draft?.intent === draft.intent, "c.configure-repair-not-original-rewrite");
  return { originalAttempt: original.attemptId, originalFailure: failure, repaired: repaired.candidate, intent: draft.intent };
} };

const held: LiveCase = { name: "configure-held-original-config", run: async host => {
  await baseline(host); edit(host, source("Held r", "before ")); const first = checked(host); await activate(host, first);
  const old = first.candidate.generationId; host.environment.holdDelivery(old, "configured-held");
  const work = invoke(host, { kind: "summary" }); await host.environment.entered("configured-held");
  edit(host, source("Current r", "after ")); const second = checked(host);
  const observed = Promise.withResolvers<void>(); host.environment.authority.beforeMutation(() => { observed.resolve(); });
  const update = start(host, await reviewed(host, second)); await observed.promise;
  await summary(host, second.candidate.generationId, "Current r0\nafter seed");
  requireFact(await host.environment.probeAlive(old) && host.environment.releases(old) === 0, "c.configure-held-native-retention");
  host.environment.resume("configured-held"); const original = await work;
  requireFact(original.kind === "summary" && original.result.status === "rejected" && original.result.reason === "closed",
    "c.configure-original-effect-policy");
  requireFact(host.generations.traces().filter(value => value.generation === old).map(value => value.output).join("\n")
    === "Held r0\nbefore seed", "c.configure-original-config-affinity");
  await update.completion;
  requireFact(!await host.environment.probeAlive(old) && host.environment.releases(old) === 1, "c.configure-original-native-release");
  return { original, traces: host.generations.traces(), deliveries: host.environment.deliveries() };
} };

const limits: LiveCase = { name: "configure-finite-bindings-current-schema", run: async host => {
  await baseline(host); edit(host, source("Limit r", "")); const first = checked(host);
  requireFact(host.configure.check() === first && host.generations.configuredBindings() === 1, "c.configure-recheck-no-slot");
  const old = await reviewed(host, first); host.environment.authority.schema("schema/2");
  refusal(host.configure.check(), "schema-incompatible");
  refusal(host.configure.apply(old), "stale-configure-preview");
  requireFact(host.configure.inspect().draft === first.draft, "c.configure-incompatible-draft-retained");
  host.environment.authority.schema("schema/1"); const restored = checked(host);
  requireFact(restored !== first && restored.draft === first.draft && host.generations.configuredBindings() === 2,
    "c.configure-observed-base-needs-fresh-check");
  edit(host, source("Third r", "")); checked(host);
  const boundarySource = source("é".repeat(64), "");
  const boundary = edit(host, boundarySource + " ".repeat(4096 - new TextEncoder().encode(boundarySource).byteLength), "é".repeat(512));
  const fourth = checked(host);
  requireFact(new TextEncoder().encode(boundary.source).byteLength === 4096
    && new TextEncoder().encode(boundary.intent).byteLength === 1024
    && new TextEncoder().encode(fourth.config.titlePrefix).byteLength === 128, "c.configure-exact-byte-boundaries");
  host.environment.authority.schema("schema/2"); host.environment.authority.schema("schema/1");
  requireFact(host.configure.check() === fourth && host.generations.configuredBindings() === 4,
    "c.configure-current-schema-not-history-epoch");
  const current = edit(host, source("Fifth r", "")); refusal(host.configure.check(), "configure-binding-capacity");
  refusal(host.configure.edit({ source: "é".repeat(2049), intent: "" }), "configure-draft-over-limit", "source");
  refusal(host.configure.edit({ source: "{}", intent: "é".repeat(513) }), "configure-draft-over-limit", "intent");
  requireFact(host.configure.inspect().draft === current && host.environment.acquired().join() === "A"
    && host.environment.authority.publicationCalls() === 0, "c.configure-capacity-retains-bounded-work");
  await summary(host, "A", "Document r0\nseed");
  return { bindings: host.generations.configuredBindings(), currentDraft: current, sourceBytes: 4096, intentBytes: 1024, prefixBytes: 128 };
} };

export const configureCases: readonly LiveCase[] = [repair, immutable, edits, late, used, failed, held, limits];
