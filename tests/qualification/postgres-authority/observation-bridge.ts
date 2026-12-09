import assert from "node:assert/strict";
import type { ModuleEntry, UpdateRuntime } from "../../../src/index.ts";
import { createObservationPolicy, type ObservedInvocation } from "../composed-document/hosts/observation/policy.ts";
import type { PostgresAuthority } from "./authority.ts";
import { identifier, type DocumentCall, type Emit } from "./protocol.ts";

/** Internal calls never enter the external text/document transport or the child protocol. */
export type HostCall = DocumentCall | { readonly kind: "observe-delivery"; readonly activation: object; readonly occurrence: number };
export type HostRuntime = UpdateRuntime<readonly [HostCall], string>;

interface ObservationHost {
  readonly domain: string;
  readonly processCohort: boolean;
  readonly authority: PostgresAuthority;
  readonly runtime: () => HostRuntime | undefined;
  readonly emit: Emit;
  readonly gates: Map<string, PromiseWithResolvers<void>>;
  readonly maxActiveWork: number;
  readonly authoredObserver?: (generation: string, hold?: string) => ((event: ObservedInvocation) => void | Promise<void>) | undefined;
}

/** One bounded queue policy, reused unchanged across the composed and reconstructed PostgreSQL Hosts. */
export function createHostObservation(owner: ObservationHost) {
  function permitted(scope: string): boolean {
    try { return owner.authority.read().domainId === scope && owner.authority.inspect().enabled; }
    catch { return false; }
  }
  const policy = createObservationPolicy({
    maxActiveWork: owner.maxActiveWork,
    currentGeneration: () => owner.authority.read().head.generationId,
    permitted,
    dispatch: command => {
      const runtime = owner.runtime(); assert.ok(runtime);
      return runtime.invoke({ kind: "observe-delivery", ...command });
    },
  });
  let unregister: (() => void) | undefined;
  function wrap(native: ModuleEntry<readonly [DocumentCall], string>, probe?: () => void | Promise<void>): ModuleEntry<readonly [HostCall], string> {
    return async (context, call) => {
      if (call.kind !== "observe-delivery") { return native(context, call); }
      // The selected TEST callback proves actual use of its original read-only child on both sides of suspension.
      // These reads are not source events. LMU retains the same native generation throughout this one root.
      const touch = async () => { if (probe === undefined) { await native(context, { kind: "document" }); } else { await probe(); } };
      const result = await policy.deliver(context.generationId, call, touch);
      if (result === "delivered" && permitted(owner.domain)) { await touch(); }
      return "observation/" + result;
    };
  }
  return { ...policy, wrap,
    invoke: async (call: DocumentCall) => {
      const runtime = owner.runtime(); assert.ok(runtime);
      const operation = call.kind; const outcome = await runtime.invoke(call);
      policy.publish(operation, outcome); return outcome;
    },
    subscribe: (message: Record<string, unknown>) => {
      assert.ok(owner.runtime() !== undefined && permitted(owner.domain), "observe.requires-running-signed-generation");
      const hold = message["hold"] === undefined ? undefined : identifier(message["hold"]);
      let authored: ((event: ObservedInvocation) => void | Promise<void>) | undefined;
      const registration = policy.subscribe({ name: "document-audit", scope: owner.domain, receive: async event => {
        owner.emit({ type: "observe-callback", hostPid: process.pid, ownerEpoch: owner.authority.inspect().ownerEpoch, event });
        if (authored !== undefined) { await authored(event); }
        else if (hold !== undefined) {
          assert.equal(owner.gates.has(hold), false);
          const gate = Promise.withResolvers<void>(); owner.gates.set(hold, gate);
          try { await gate.promise; } finally { owner.gates.delete(hold); }
        }
      } });
      try {
        // Reserve with the existing closed/duplicate/budget guard before calling any authored factory.
        authored = owner.authoredObserver?.(owner.authority.read().head.generationId, hold);
        assert.ok(owner.processCohort || authored !== undefined, "observe.requires-admitted-observer");
      } catch (cause) { registration.close(); throw cause; }
      unregister = registration.close;
      return { status: "subscribed", generation: owner.authority.read().head.generationId };
    },
    unsubscribe: () => { unregister?.(); unregister = undefined; return policy.inspect(); },
  };
}
