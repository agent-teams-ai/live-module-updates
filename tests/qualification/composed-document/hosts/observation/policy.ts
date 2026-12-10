export interface ObservedInvocation {
  readonly occurrence: number;
  readonly sourceGeneration: string;
  readonly status: "returned" | "failed";
  readonly operation?: string;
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

/** Read-only projection of the actual LMU outcome; this queue creates no invocation outcome. */
export type ObservationOutcome = { readonly status: "returned" | "failed"; readonly generationId: string } | { readonly status: "refused" };
export interface ObservationPorts {
  readonly currentGeneration: () => string;
  readonly permitted: (scope: string) => boolean;
  readonly dispatch: (command: { readonly activation: object; readonly occurrence: number }) => Promise<{ readonly status: "returned" | "failed" | "refused" }>;
  readonly maxActiveWork: number;
}
function requireFact(condition: unknown, code: string): asserts condition {
  if (condition !== true) { throw new Error(code); }
}

/** Shared private TEST workload policy; these slots never own native cleanup or LMU work accounting. */
export function createObservationPolicy(ports: ObservationPorts) {
  const { maxActiveWork } = ports;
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
  function invalid(registration: Registration, generation: string): Drop | undefined {
    if (closed || registrations.get(registration.name) !== registration) { return "activation"; }
    if (registration.generation !== generation) { return "generation"; }
    if (!ports.permitted(registration.scope)) { return "authority"; }
    return undefined;
  }
  function drop(registration: Registration, reason: Drop): "dropped" {
    count(reason); closeRegistration(registration, reason); return "dropped";
  }
  async function deliver(generation: string, command: { readonly activation: object; readonly occurrence: number },
    prepareNative?: () => Promise<void>): Promise<"delivered" | "dropped"> {
    const selected = slots.find(slot => slot?.registration.activation === command.activation && slot.event.occurrence === command.occurrence);
    requireFact(selected !== undefined && selected !== null, "c.observe-delivery-not-owned");
    const { registration, event } = selected;
    const before = invalid(registration, generation);
    if (before !== undefined) { return drop(registration, before); }
    // The Host may prepare its captured native resource only after validating this delivery.
    // This closure is never passed to the observer; final authorization still follows every await.
    if (prepareNative !== undefined) { await prepareNative(); }
    const prepare = registration.prepare;
    const receive = registration.receive;
    if (prepare !== undefined) { await prepare(); }
    const payload: ObservedInvocation = Object.freeze({ occurrence: event.occurrence, sourceGeneration: event.sourceGeneration,
      status: event.status, ...(revealOperation && event.operation !== undefined ? { operation: event.operation } : {}) });
    // Repeat after preparation. No await or plugin callback separates this check from disclosure.
    const final = invalid(registration, generation);
    if (final !== undefined) { return drop(registration, final); }
    disclosures += 1;
    await receive(payload);
    return "delivered";
  }
  async function run(slot: DeliverySlot, index: number): Promise<void> {
    try {
      // A fresh root, never a retained BoundInvocation descendant of the protected operation.
      const result = await ports.dispatch({ activation: slot.registration.activation, occurrence: slot.event.occurrence });
      suppressed += 1; // Delivery outcomes and diagnostics never enter the source event producer.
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
  function publish(operation: string, outcome: ObservationOutcome): void {
    if (closed || outcome.status === "refused") { return; }
    requireFact(operation.length > 0 && operation.length <= 32, "c.observe-source-operation-bound");
    const event: ObservedInvocation = Object.freeze({ occurrence: ++occurrences,
      sourceGeneration: outcome.generationId, operation, status: outcome.status });
    for (const registration of registrations.values()) {
      if (registration.queue.length === 2) { count("overflow"); }
      else { registration.queue.push(event); }
    }
    pump();
  }
  return {
    deliver,
    publish,
    subscribe: (definition: ObserverDefinition) => {
      requireFact(!closed && slots.length > 0 && definition.name.length > 0 && definition.name.length <= 64
        && definition.scope.length <= 128 && !registrations.has(definition.name) && registrations.size < 2,
      "c.observe-subscription-refused");
      const registration: Registration = { name: definition.name, scope: definition.scope, receive: definition.receive,
        ...(definition.prepare === undefined ? {} : { prepare: definition.prepare }),
        generation: ports.currentGeneration(), activation: Object.freeze({}), queue: [], busy: false };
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
