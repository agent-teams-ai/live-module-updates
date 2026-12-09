import { ArtifactError } from "@extension-foundation/node-artifact";
import { requireFact } from "../hosts/environment.js";
import { published, summary } from "../hosts/live-cases.js";
import type { ComposedRuntime } from "../hosts/runtime-host.js";
import type { createArtifactFormats } from "./format-source.js";
import type { createPluginAdmission } from "./plugin-admission.js";
import type { PluginWitness } from "../../plugin-contract/plugin-contract.ts";

type Plugins = NonNullable<Awaited<ReturnType<typeof createPluginAdmission>>>;
type Formats = ReturnType<typeof createArtifactFormats>;
export const pluginCases = ["plugin-four-modes-held-update", "plugin-current-disclosure-grant", "plugin-metadata-refused",
  "plugin-catalog-refused", "plugin-host-pruned", "plugin-operation-refused", "plugin-cardinality-refused",
  "plugin-request-mutation-refused", "plugin-output-refused", "plugin-failed-provider-no-fallback"] as const;

async function finiteProfile(host: ComposedRuntime, witness: PluginWitness): Promise<void> {
  let streamCalls = 0;
  const unsupported = await host.document.invoke({ kind: "stream",
    cancellation: { requested: () => { streamCalls += 1; return false; }, subscribe: () => { streamCalls += 1; return () => {}; } },
    receive: () => { streamCalls += 1; return Promise.resolve("continue" as const); } });
  requireFact(unsupported.status === "failed" && unsupported.cause instanceof ArtifactError
    && unsupported.cause.message === "c6a.unsupported-operation-profile" && streamCalls === 0
    && witness.decorated.length === 0 && witness.observed.length === 0, "c.signed-plugin-explicit-finite-profile");
}

function assertFourModes(witness: PluginWitness): void {
  requireFact(witness.modules.join() === "A,B" && witness.decorated.includes("A:after:held-view")
    && witness.decorated.includes("B:after:summary") && witness.validated.includes("held-view")
    && witness.observed.some(value => value.tag === "A" && value.event.sourceGeneration === "A")
    && witness.observed.some(value => value.tag === "B" && value.event.sourceGeneration === "B")
    && witness.observerCompleted.some(value => value.startsWith("A:"))
    && witness.observerCompleted.some(value => value.startsWith("B:")), "c.signed-four-real-exports");
}

async function closeSelectedScope(host: ComposedRuntime, plugins: Plugins, witness: PluginWitness, sibling: ComposedRuntime): Promise<void> {
  const solves = plugins.inspect().calls; const observed = witness.observed.length;
  const decorated = witness.decorated.length; const validated = witness.validated.length;
  plugins.deactivate(); await host.document.invoke({ kind: "view" }); await host.observers.drain();
  requireFact(witness.observed.length === observed && plugins.inspect().calls === solves
    && witness.decorated.length === decorated + 2 && witness.validated.length === validated + 1
    && host.observers.inspect().subscriptions === 0, "c.signed-observer-deactivation-and-offline-invocation");
  const beforeClose = JSON.stringify(witness);
  await host.closeParent();
  requireFact((await host.document.invoke({ kind: "view" })).status === "refused"
    && host.runtime.inspect().ownershipReleased && host.environment.foreignIntact()
    && host.environment.authority.document().text === "seed" && JSON.stringify(witness) === beforeClose,
  "c.signed-scope-close-preserves-owner-data-and-stops-all-hooks");
  await summary(sibling, "A", "Document r0\nseed");
  requireFact(await sibling.environment.probeAlive("A") && sibling.environment.authority.document().text === "seed",
    "c.signed-independent-sibling-remains-useful");
}

async function heldUpdate(host: ComposedRuntime, plugins: Plugins, witness: PluginWitness, sibling: ComposedRuntime): Promise<object> {
  await summary(sibling, "A", "Document r0\nseed");
  await finiteProfile(host, witness);
  plugins.activate(host);
  await summary(host, "A", "Document r0\nseed");
  await host.environment.entered("signed-observer-A");
  requireFact(witness.observerCompleted.length === 0, "c.signed-actual-authored-observer-still-pending");
  host.configure.edit({ source: '{"version":2,"titlePrefix":"wrong","bodyPrefix":"wrong"}', intent: "invalid candidate must retain A" });
  requireFact(host.configure.check().status !== "checked" && witness.modules.join() === "A", "c.signed-plugin-invalid-keeps-A");
  const held = host.document.invoke({ kind: "held-view", barrier: "signed-foreground-A" });
  await host.environment.entered("signed-foreground-A");
  const update = await published(host, "B"); plugins.activate(host);
  await summary(host, "B", "Document r0\nseed");
  requireFact(await host.environment.probeAlive("A") && host.environment.releases("A") === 0
    && host.runtime.inspect().generations.find(value => value.generationId === "A")?.pendingWork === 2,
  "c.signed-plugin-keeps-original-callback-and-invocation");
  host.environment.resume("signed-foreground-A"); host.environment.resume("signed-observer-A");
  const original = await held; await update.completion; await host.observers.drain();
  requireFact(original.status === "returned" && original.generationId === "A" && original.value.kind === "document"
    && original.value.snapshot.text === "seed", "c.signed-plugin-original-result");
  assertFourModes(witness);
  requireFact(!await host.environment.probeAlive("A") && host.environment.releases("A") === 1
    && await host.environment.probeAlive("B"), "c.signed-plugin-original-native-retirement");
  await closeSelectedScope(host, plugins, witness, sibling);
  return { witness, planning: plugins.inspect(), observation: host.observers.inspect(), deliveries: host.environment.deliveries(),
    siblingDeliveries: sibling.environment.deliveries(), original };
}

async function currentGrant(host: ComposedRuntime, plugins: Plugins, witness: PluginWitness): Promise<object> {
  plugins.activate(host);
  const held = host.document.invoke({ kind: "held-view", barrier: "signed-disclosure" });
  await host.environment.entered("signed-disclosure"); host.environment.authority.grant(false);
  host.environment.resume("signed-disclosure"); const result = await held; await host.observers.drain();
  requireFact(result.status === "failed" && result.cause instanceof ArtifactError && result.cause.code === "artifact.denied"
    && witness.observed.length === 0 && !witness.decorated.includes("A:after:held-view"), "c.signed-plugin-current-disclosure");
  plugins.deactivate(); host.environment.authority.grant(true); plugins.activate(host);
  const current = await host.document.invoke({ kind: "view" }); await host.observers.drain();
  const currentObservations = witness.observed.slice();
  requireFact(current.status === "returned" && currentObservations.length === 1 && currentObservations[0]?.event.operation === "view",
    "c.signed-plugin-new-authorized-observation");
  return { protectedStatus: result.status, witness, planning: plugins.inspect(), observation: host.observers.inspect() };
}

async function refused(host: ComposedRuntime, formats: Formats, plugins: Plugins, witness: PluginWitness, name: string): Promise<object> {
  await summary(host, "A", "Document r0\nseed"); const initial = plugins.inspect().activeLock;
  const result = await host.start("B").completion;
  const expected = name === "plugin-catalog-refused" ? "c6a.plan:artifact-metadata-mismatch"
    : name === "plugin-host-pruned" ? "c6a.plan:selected-current-artifact"
    : name === "plugin-operation-refused" ? "c6a.metadata:unsupported-point-operation"
    : name === "plugin-cardinality-refused" ? "c6a.metadata:point-cardinality" : "c6a.metadata:invalid-contribution-payload";
  requireFact(result.preparation.status === "failed" && result.preparation.cause instanceof ArtifactError
    && result.preparation.cause.code === "artifact.binding" && result.preparation.cause.message === expected
    && result.publication.status === "not-requested", "c.signed-plugin-exact-metadata-refusal");
  requireFact(witness.modules.join() === "A" && formats.inspect().evaluations.length === 1
    && formats.inspect().calls.length === 1 && host.generations.evaluations("B") === 0
    && host.environment.acquired().join() === "A" && JSON.stringify(plugins.inspect().activeLock) === JSON.stringify(initial),
  "c.signed-plugin-refused-before-evaluation-and-effect");
  await summary(host, "A", "Document r0\nseed");
  return { refusal: expected, witness, planning: plugins.inspect(), activeGeneration: host.environment.authority.read().head.generationId };
}

async function failedBehavior(host: ComposedRuntime, plugins: Plugins, witness: PluginWitness, name: string): Promise<object> {
  await (await published(host, "B")).completion; plugins.activate(host);
  const command = name === "plugin-failed-provider-no-fallback" ? { kind: "summary" as const } : { kind: "view" as const };
  const result = await host.document.invoke(command); await host.observers.drain();
  requireFact(result.status === "failed" && result.generationId === "B" && witness.modules.join() === "A,B"
    && witness.observed.length === 1 && witness.observed[0]?.event.status === "failed", "c.signed-plugin-no-runtime-fallback");
  if (name === "plugin-request-mutation-refused") {
    requireFact(result.cause instanceof ArtifactError && result.cause.code === "artifact.denied"
      && host.environment.authority.document().text === "seed" && host.environment.deliveries().length === 0,
    "c.signed-plugin-original-request-not-expanded");
  } else if (name === "plugin-output-refused") {
    requireFact(result.cause instanceof Error && result.cause.message === "c.signed-plugin-output-refused"
      && host.environment.authority.document().text === "seed" && host.environment.deliveries().length === 0,
    "c.signed-plugin-add-validator-rejects-real-output");
  } else {
    requireFact(result.cause instanceof Error && result.cause.message === "deliberate signed outer failure"
      && host.environment.deliveries().length === 1 && host.environment.deliveries()[0]?.generation === "B",
    "c.signed-plugin-failed-outcome-keeps-real-effect");
  }
  return { status: result.status, witness, planning: plugins.inspect(), deliveries: host.environment.deliveries() };
}

export async function runPluginCase(context: { readonly host: ComposedRuntime; readonly formats: Formats;
  readonly plugins: Plugins | undefined; readonly witness: PluginWitness; readonly sibling: ComposedRuntime | undefined },
  name: string): Promise<object> {
  const { host, formats, plugins, witness, sibling } = context;
  requireFact(plugins !== undefined, "c.signed-plugin-installed-planner-required");
  if (name === "plugin-four-modes-held-update") {
    requireFact(sibling !== undefined, "c.signed-independent-sibling-required"); return heldUpdate(host, plugins, witness, sibling);
  }
  if (name === "plugin-current-disclosure-grant") { return currentGrant(host, plugins, witness); }
  if (name === "plugin-request-mutation-refused" || name === "plugin-output-refused" || name === "plugin-failed-provider-no-fallback") {
    return failedBehavior(host, plugins, witness, name);
  }
  return refused(host, formats, plugins, witness, name);
}
