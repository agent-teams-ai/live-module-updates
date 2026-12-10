import { requireFact } from "./environment.js";
import { published, type LiveCase } from "./live-cases.js";
import type { ComposedRuntime } from "./runtime-host.js";
import type { ObservedInvocation, ObserverDefinition } from "./observation-host.js";

function subscribe(host: ComposedRuntime, name: string, receive: ObserverDefinition["receive"], prepare?: () => Promise<void>) {
  return host.observers.subscribe({ name, scope: host.environment.authority.read().domainId, receive,
    ...(prepare === undefined ? {} : { prepare }) });
}
function idle(host: ComposedRuntime): void {
  const observed = host.observers.inspect();
  requireFact(observed.active === 0 && observed.queued === 0
    && host.runtime.inspect().generations.every(generation => generation.pendingWork === 0), "c.observe-finite-idle");
}

const independent: LiveCase = { name: "observe-independent-throwing-callback", run: async host => {
  const settled = { foreground: false };
  subscribe(host, "audit", async function(this: unknown, event) {
    requireFact(this === undefined, "c.observe-no-ambient-registration");
    requireFact(event.operation === "summary" && event.status === "returned", "c.observe-original-outer-result");
    await host.environment.wait("observe-callback"); host.environment.use("A");
    throw new Error("deliberate observer failure; the protected result is already complete");
  });
  const foreground = host.document.invoke({ kind: "summary" }).then(result => { settled.foreground = true; return result; });
  await host.environment.entered("observe-callback");
  requireFact(await host.environment.probeAlive("A") && settled.foreground
    && host.runtime.inspect().generations.find(generation => generation.generationId === "A")?.pendingWork === 1,
  "c.observe-independent-root-and-result");
  const result = await foreground;
  requireFact(result.status === "returned" && result.value.kind === "summary"
    && result.value.result.status === "published" && host.environment.deliveries().length === 1, "c.observe-protected-effect");
  host.environment.resume("observe-callback"); await host.observers.drain(); idle(host);
  const report = host.observers.inspect();
  requireFact(report.occurrences === 1 && report.disclosures === 1 && report.callbackFailures === 1 && report.suppressed === 1,
    "c.observe-failure-no-feedback");
  return { ...report, protectedStatus: result.status, nativeDeliveries: host.environment.deliveries() };
} };

const fifo: LiveCase = { name: "observe-fifo-overflow-immutable", run: async host => {
  const received: ObservedInvocation[] = [];
  let concurrent = 0;
  subscribe(host, "audit", async event => {
    requireFact(++concurrent === 1, "c.observe-per-instance-fifo");
    requireFact(Object.isFrozen(event) && !Reflect.set(event, "operation", "changed")
      && Object.keys(event).toSorted().join(",") === "occurrence,operation,sourceGeneration,status", "c.observe-immutable-redacted-data");
    received.push(event);
    if (event.occurrence === 1) { await host.environment.wait("observe-fifo"); }
    host.environment.use("A"); concurrent -= 1;
  });
  const request = { kind: "held-view" as const, barrier: "observe-original-command" };
  const foreground = host.document.invoke(request);
  await host.environment.entered("observe-original-command"); Reflect.set(request, "kind", "summary");
  host.environment.resume("observe-original-command");
  const result = await foreground;
  requireFact(result.status === "returned" && result.value.kind === "document", "c.observe-original-request-result");
  await host.environment.entered("observe-fifo");
  for (let index = 0; index < 3; index += 1) { await host.document.invoke({ kind: "view" }); }
  requireFact(host.observers.inspect().queued === 2 && host.observers.inspect().drops.overflow === 1,
    "c.observe-bounded-drop-newest");
  host.environment.resume("observe-fifo"); await host.observers.drain(); idle(host);
  const report = host.observers.inspect();
  requireFact(received.map(event => event.occurrence).join(",") === "1,2,3" && received[0]?.operation === "held-view" && concurrent === 0
    && report.occurrences === 4 && report.disclosures === 3 && report.suppressed === 3 && report.drops.overflow === 1,
  "c.observe-fifo-finite-no-feedback");
  return { ...report, received };
} };

const authority: LiveCase = { name: "observe-authority-after-preparation", run: async host => {
  const received: number[] = [];
  subscribe(host, "audit", event => { received.push(event.occurrence); }, () => host.environment.wait("observe-authority"));
  await host.document.invoke({ kind: "view" }); await host.environment.entered("observe-authority");
  await host.document.invoke({ kind: "view" });
  host.environment.authority.grant(false);
  host.environment.resume("observe-authority"); await host.observers.drain(); idle(host);
  const refused = host.observers.inspect();
  requireFact(received.length === 0 && refused.drops.authority === 2 && refused.subscriptions === 0,
    "c.observe-current-authority-before-disclosure");
  host.environment.authority.grant(true);
  const active = subscribe(host, "audit", async event => {
    received.push(event.occurrence); await host.environment.wait("observe-revoked-running"); host.environment.use("A");
  });
  await host.document.invoke({ kind: "view" }); await host.environment.entered("observe-revoked-running");
  await host.document.invoke({ kind: "view" });
  // The Host revokes its actual grant and withdraws the exact registration in one synchronous turn.
  host.environment.authority.grant(false); active.close();
  requireFact(host.observers.inspect().queued === 0 && host.observers.inspect().active === 1
    && await host.environment.probeAlive("A"), "c.observe-revocation-retains-disclosed-work-only");
  host.environment.resume("observe-revoked-running"); await host.observers.drain(); idle(host);
  requireFact(received.join(",") === "3", "c.observe-regrant-fresh-activation");
  return { beforeRegrant: refused, received, afterRegrant: host.observers.inspect() };
} };

const wrongScope: LiveCase = { name: "observe-wrong-scope-refused", run: async host => {
  let callbacks = 0;
  host.observers.subscribe({ name: "audit", scope: "another-owner", receive: () => { callbacks += 1; } });
  const result = await host.document.invoke({ kind: "view" }); await host.observers.drain(); idle(host);
  requireFact(result.status === "returned" && callbacks === 0 && host.observers.inspect().drops.authority === 1,
    "c.observe-owner-scope-before-disclosure");
  return { callbacks, ...host.observers.inspect() };
} };

const redaction: LiveCase = { name: "observe-current-redaction", run: async host => {
  const received: ObservedInvocation[] = [];
  subscribe(host, "audit", event => { received.push(event); }, () => host.environment.wait("observe-redaction"));
  await host.document.invoke({ kind: "view" }); await host.environment.entered("observe-redaction");
  host.observers.redactOperation(true);
  host.environment.resume("observe-redaction"); await host.observers.drain(); idle(host);
  const event = received[0];
  requireFact(received.length === 1 && event !== undefined && event.operation === undefined && Object.isFrozen(event)
    && event.status === "returned", "c.observe-current-redaction-after-preparation");
  return { received, ...host.observers.inspect() };
} };

const activation: LiveCase = { name: "observe-disable-reenable-instance", run: async host => {
  const received: number[] = [];
  const replacement = Promise.withResolvers<void>();
  const old = subscribe(host, "audit", event => { received.push(event.occurrence); }, () => host.environment.wait("observe-selected"));
  await host.document.invoke({ kind: "view" }); await host.environment.entered("observe-selected");
  await host.document.invoke({ kind: "view" }); old.close();
  subscribe(host, "audit", event => { received.push(event.occurrence); replacement.resolve(); });
  old.close(); // A saved old disposer must preserve the new instance with the same public name.
  await host.document.invoke({ kind: "view" }); await replacement.promise;
  requireFact(await host.environment.probeAlive("A") && host.observers.inspect().active >= 1,
    "c.observe-selected-original-still-owned");
  host.environment.resume("observe-selected"); await host.observers.drain(); idle(host);
  const report = host.observers.inspect();
  requireFact(received.join(",") === "3" && report.drops.activation === 2 && report.subscriptions === 1,
    "c.observe-exact-activation-after-await");
  return { received, ...report };
} };

const admitted: LiveCase = { name: "observe-admitted-A-after-B", run: async host => {
  const received: ObservedInvocation[] = [];
  subscribe(host, "audit", event => { received.push(event); host.environment.use("A"); }, () => host.environment.wait("observe-admitted-A"));
  await host.document.invoke({ kind: "view" }); await host.environment.entered("observe-admitted-A");
  const update = await published(host, "B");
  const current = await host.runtime.invoke({ kind: "view" });
  requireFact(current.status === "returned" && current.generationId === "B" && await host.environment.probeAlive("A"),
    "c.observe-admitted-generation-retained");
  host.environment.resume("observe-admitted-A"); await host.observers.drain(); await update.completion; idle(host);
  requireFact(received.length === 1 && received[0]?.sourceGeneration === "A" && !await host.environment.probeAlive("A")
    && await host.environment.probeAlive("B") && host.environment.releases("A") === 1,
  "c.observe-admitted-A-not-invalidated-by-head-B");
  return { received, ...host.observers.inspect(), originalNativeReleased: true };
} };

const generation: LiveCase = { name: "observe-queued-A-never-retargeted", run: async host => {
  const received: ObservedInvocation[] = [];
  subscribe(host, "audit", async event => {
    received.push(event); await host.environment.wait("observe-held-A"); host.environment.use("A");
  });
  await host.document.invoke({ kind: "view" }); await host.environment.entered("observe-held-A");
  await host.document.invoke({ kind: "view" });
  const update = await published(host, "B");
  const current = await host.runtime.invoke({ kind: "view" });
  requireFact(current.status === "returned" && current.generationId === "B" && await host.environment.probeAlive("A")
    && host.environment.releases("A") === 0, "c.observe-running-A-native-retention");
  host.environment.resume("observe-held-A"); await host.observers.drain(); await update.completion; idle(host);
  const report = host.observers.inspect();
  requireFact(received.length === 1 && received[0]?.sourceGeneration === "A" && report.drops.generation === 1
    && !await host.environment.probeAlive("A") && await host.environment.probeAlive("B"), "c.observe-queued-generation-no-retarget");
  return { received, ...report, originalNativeReleased: true };
} };

const capacity: LiveCase = { name: "observe-retained-budget-foreground-reserve",
  options: { limits: { maxActiveWork: 3, maxAttempts: 4, maxCandidates: 1, maxRetainedPredecessors: 1 } }, run: async host => {
    const old = ["left", "right"].map(name => subscribe(host, name, async () => {
      await host.environment.wait("observe-budget-" + name); host.environment.use("A");
    }));
    await host.document.invoke({ kind: "view" });
    await Promise.all([host.environment.entered("observe-budget-left"), host.environment.entered("observe-budget-right")]);
    const update = await published(host, "B");
    for (const registration of old) { registration.close(); }
    const received: number[] = [];
    for (const name of ["left", "right"]) { subscribe(host, name, event => { received.push(event.occurrence); }); }
    const foreground = host.document.invoke({ kind: "held-view", barrier: "observe-foreground" });
    await host.environment.entered("observe-foreground");
    const refused = await host.document.invoke({ kind: "view" });
    requireFact(refused.status === "refused" && refused.reason === "work-capacity"
      && host.runtime.inspect().generations.reduce((sum, value) => sum + value.pendingWork, 0) === 3,
    "c.observe-reserved-foreground-uses-actual-shared-capacity");
    host.environment.resume("observe-foreground");
    const result = await foreground;
    requireFact(result.status === "returned" && result.generationId === "B", "c.observe-new-foreground-useful");
    await host.document.invoke({ kind: "summary" }); await host.document.invoke({ kind: "view" });
    const held = host.observers.inspect();
    requireFact(held.active === 2 && held.queued === 4 && held.drops.overflow === 2 && held.foregroundReserve === 1
      && host.environment.deliveries().length === 1 && await host.environment.probeAlive("A"),
    "c.observe-budget-includes-retained-generations");
    host.environment.resume("observe-budget-left"); host.environment.resume("observe-budget-right");
    await host.observers.drain(); await update.completion; idle(host);
    const report = host.observers.inspect();
    requireFact(received.length === 4 && report.disclosures === 6 && report.suppressed === 6
      && !await host.environment.probeAlive("A") && await host.environment.probeAlive("B"), "c.observe-budget-drained-exactly");
    return { held, final: report, received, foregroundGeneration: result.generationId };
  } };

const shutdown: LiveCase = { name: "observe-removal-shutdown-retains-callback", run: async host => {
  subscribe(host, "audit", async () => { await host.environment.wait("observe-shutdown"); host.environment.use("A"); });
  await host.document.invoke({ kind: "view" }); await host.environment.entered("observe-shutdown");
  await host.document.invoke({ kind: "view" });
  const settled = { close: false };
  const closing = host.closeParent().then(value => { settled.close = true; return value; });
  requireFact(await host.environment.probeAlive("A") && !settled.close && host.observers.inspect().queued === 0
    && host.observers.inspect().active === 1, "c.observe-shutdown-does-not-abandon-callback");
  const refused = await host.document.invoke({ kind: "view" });
  requireFact(refused.status === "refused", "c.observe-shutdown-admission-closed");
  let registrationRefused = false;
  try { subscribe(host, "again", () => {}); } catch (cause) {
    registrationRefused = cause instanceof Error && cause.message === "c.observe-subscription-refused";
  }
  requireFact(registrationRefused, "c.observe-no-subscription-after-removal");
  host.environment.resume("observe-shutdown"); await closing; await host.observers.drain(); idle(host);
  requireFact(!await host.environment.probeAlive("A") && host.runtime.inspect().ownershipReleased
    && host.observers.inspect().disclosures === 1 && host.observers.inspect().drops.activation === 1,
  "c.observe-original-native-owner-released");
  return { ...host.observers.inspect(), originalNativeReleased: true };
} };

function failedOuter(): LiveCase {
  const failure = new Error("declared output validation failure after the original effect");
  return { name: "observe-outer-failure-preserves-effect", options: { decorators: () => [{ id: "output-validation", invoke: async (command, next) => {
    const result = await next(command); if (command.kind === "summary") { throw failure; } return result;
  } }] }, run: async host => {
    const received: ObservedInvocation[] = [];
    subscribe(host, "audit", event => { received.push(event); });
    const result = await host.document.invoke({ kind: "summary" }); await host.observers.drain(); idle(host);
    requireFact(result.status === "failed" && result.cause === failure && host.environment.deliveries().length === 1,
      "c.observe-original-error-and-effect");
    requireFact(received.length === 1 && received[0]?.status === "failed" && received[0].operation === "summary"
      && host.observers.inspect().occurrences === 1 && host.observers.inspect().suppressed === 1,
    "c.observe-one-truthful-outer-event");
    return { received, ...host.observers.inspect(), nativeDeliveries: host.environment.deliveries() };
  } };
}

export const observationCases: readonly LiveCase[] = [independent, fifo, authority, wrongScope, redaction, activation,
  admitted, generation, capacity, shutdown, failedOuter()];
