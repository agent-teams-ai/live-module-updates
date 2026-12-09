import type { DocumentCommand, DocumentInvocation, DocumentOperationPorts, DocumentReply } from "@fixture/composed-document";
import type { InvocationOutcome } from "live-module-updates";
import { requireFact, type NativeEnvironment } from "./environment.js";

type SourceCommand = Exclude<DocumentCommand, { readonly kind: "observe-delivery" }>;
export interface ObservedInvocation {
  readonly occurrence: number;
  readonly sourceGeneration: string;
  readonly status: "returned" | "failed";
  readonly operation?: SourceCommand["kind"];
}
export interface ObserverDefinition {
  readonly name: string;
  readonly scope: string;
  readonly prepare?: () => Promise<void>;
  readonly receive: (event: ObservedInvocation) => void | Promise<void>;
}
interface Registration extends ObserverDefinition {
  readonly generation: string;
  readonly activation: object;
  readonly queue: ObservedInvocation[];
  busy: boolean;
}
interface DeliverySlot {
  readonly registration: Registration;
  readonly event: ObservedInvocation;
  work: Promise<void> | undefined;
}
type Drop = "overflow" | "activation" | "generation" | "authority" | "admission";

/** Private Host workload policy. These two slots never own cleanup or replace LMU work accounting. */
export function createDocumentObservers(environment: NativeEnvironment, native: DocumentInvocation["invoke"], maxActiveWork: number) {
  const registrations = new Map<string, Registration>();
  const slots: (DeliverySlot | null)[] = Array.from({ length: Math.max(0, Math.min(2, maxActiveWork - 1)) }, () => null);
  const drops: Record<Drop, number> = { overflow: 0, activation: 0, generation: 0, authority: 0, admission: 0 };
  let closed = false;
  let revealOperation = true;
  let occurrences = 0;
  let disclosures = 0;
  let callbackFailures = 0;
  let suppressed = 0;
  const count = (reason: Drop, amount = 1) => { drops[reason] += amount; };
  function closeRegistration(registration: Registration, reason: Drop = "activation"): void {
    if (registrations.get(registration.name) === registration) { registrations.delete(registration.name); }
    count(reason, registration.queue.length); registration.queue.length = 0;
  }
  function permitted(registration: Registration): boolean {
    const current = environment.authority.read();
    // Read-only disclosure uses the current Host grant/schema, not the mutation fence of an old head.
    return current.domainId === registration.scope
      && environment.authority.checkEffect(current.head.generationId, environment.authority.document().revision).status === "allowed";
  }
  function invalid(registration: Registration, generation: string): Drop | undefined {
    if (closed || registrations.get(registration.name) !== registration) { return "activation"; }
    if (registration.generation !== generation) { return "generation"; }
    if (!permitted(registration)) { return "authority"; }
    return undefined;
  }
  function drop(registration: Registration, reason: Drop): "dropped" {
    count(reason); closeRegistration(registration, reason); return "dropped";
  }
  const deliver: DocumentOperationPorts["observe"] = async (generation, command) => {
    const selected = slots.find(slot => slot?.registration.activation === command.activation && slot.event.occurrence === command.occurrence);
    requireFact(selected !== undefined && selected !== null, "c.observe-delivery-not-owned");
    const { registration, event } = selected;
    const before = invalid(registration, generation);
    if (before !== undefined) { return drop(registration, before); }
    const prepare = registration.prepare;
    const receive = registration.receive;
    if (prepare !== undefined) { await prepare(); }
    environment.use(generation);
    const payload: ObservedInvocation = Object.freeze({ occurrence: event.occurrence, sourceGeneration: event.sourceGeneration,
      status: event.status, ...(revealOperation && event.operation !== undefined ? { operation: event.operation } : {}) });
    // Repeat after preparation. No await or plugin callback separates this check from disclosure.
    const final = invalid(registration, generation);
    if (final !== undefined) { return drop(registration, final); }
    disclosures += 1;
    await receive(payload);
    environment.use(generation);
    return "delivered";
  };
  async function run(slot: DeliverySlot, index: number): Promise<void> {
    try {
      // A fresh root, never a retained BoundInvocation descendant of the protected operation.
      const result = await invoke({ kind: "observe-delivery", activation: slot.registration.activation,
        occurrence: slot.event.occurrence }, "observer");
      if (result.status === "failed") { callbackFailures += 1; }
      if (result.status === "refused") { count("admission"); }
    } catch { callbackFailures += 1; }
    finally {
      // Release the workload slot only after the actual LMU root outcome, including retained work.
      slots[index] = null; slot.registration.busy = false; pump();
    }
  }
  function pump(): void {
    if (closed) { return; }
    for (const registration of registrations.values()) {
      if (registration.busy || registration.queue.length === 0) { continue; }
      const index = slots.indexOf(null);
      if (index < 0) { return; }
      const event = registration.queue.shift();
      requireFact(event !== undefined, "c.observe-queued-event");
      const slot: DeliverySlot = { registration, event, work: undefined };
      slots[index] = slot; registration.busy = true;
      slot.work = run(slot, index);
    }
  }
  function publish(operation: SourceCommand["kind"], outcome: Exclude<InvocationOutcome<DocumentReply>, { readonly status: "refused" }>): void {
    if (closed) { return; }
    const event: ObservedInvocation = Object.freeze({ occurrence: ++occurrences,
      sourceGeneration: outcome.generationId, operation, status: outcome.status });
    for (const registration of registrations.values()) {
      if (registration.queue.length === 2) { count("overflow"); }
      else { registration.queue.push(event); }
    }
    pump();
  }
  async function invoke(command: DocumentCommand, origin: "foreground" | "observer"): Promise<InvocationOutcome<DocumentReply>> {
    const operation = command.kind;
    const outcome = await native(command);
    // Origin is Host-owned; observers receive no invocation port. Diagnostics never enter this source.
    if (origin === "observer" || operation === "observe-delivery") { suppressed += 1; }
    else if (outcome.status !== "refused") { publish(operation, outcome); }
    return outcome;
  }
  return {
    deliver,
    invoke: (command: DocumentCommand) => invoke(command, "foreground"),
    subscribe: (definition: ObserverDefinition) => {
      requireFact(!closed && slots.length > 0 && definition.name.length > 0 && definition.name.length <= 64
        && definition.scope.length <= 128 && !registrations.has(definition.name) && registrations.size < 2,
      "c.observe-subscription-refused");
      const registration: Registration = { name: definition.name, scope: definition.scope, receive: definition.receive,
        ...(definition.prepare === undefined ? {} : { prepare: definition.prepare }),
        generation: environment.authority.read().head.generationId, activation: Object.freeze({}), queue: [], busy: false };
      registrations.set(registration.name, registration);
      return Object.freeze({ close: () => { closeRegistration(registration); } });
    },
    redactOperation: (redacted: boolean) => { revealOperation = !redacted; },
    close: () => { closed = true; for (const registration of registrations.values()) { closeRegistration(registration); } },
    drain: async () => {
      while (slots.some(slot => slot !== null)) { await Promise.all(slots.flatMap(slot => slot?.work === undefined ? [] : [slot.work])); }
    },
    inspect: () => ({ occurrences, disclosures, callbackFailures, suppressed, drops: { ...drops },
      active: slots.filter(slot => slot !== null).length,
      queued: [...registrations.values()].reduce((sum, registration) => sum + registration.queue.length, 0),
      subscriptions: registrations.size, observerBudget: slots.length, foregroundReserve: maxActiveWork - slots.length }),
  };
}
