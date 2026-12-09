import assert from "node:assert/strict";
import type { ModuleEntry, UpdateRuntime } from "../../../src/index.ts";
import { createObservationPolicy } from "../composed-document/hosts/observation-policy.ts";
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
  function wrap(native: ModuleEntry<readonly [DocumentCall], string>): ModuleEntry<readonly [HostCall], string> {
    return async (context, call) => {
      if (call.kind !== "observe-delivery") { return native(context, call); }
      // The selected TEST callback proves actual use of its original read-only child on both sides of suspension.
      // These reads are not source events. LMU retains the same native generation throughout this one root.
      const result = await policy.deliver(context.generationId, call, async () => { await native(context, { kind: "document" }); });
      if (result === "delivered" && permitted(owner.domain)) { await native(context, { kind: "document" }); }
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
      assert.ok(owner.processCohort && owner.runtime() !== undefined, "observe.requires-running-signed-cohort");
      const hold = message["hold"] === undefined ? undefined : identifier(message["hold"]);
      const registration = policy.subscribe({ name: "document-audit", scope: owner.domain, receive: async event => {
        owner.emit({ type: "observe-callback", hostPid: process.pid, ownerEpoch: owner.authority.inspect().ownerEpoch, event });
        if (hold !== undefined) {
          assert.equal(owner.gates.has(hold), false);
          const gate = Promise.withResolvers<void>(); owner.gates.set(hold, gate);
          try { await gate.promise; } finally { owner.gates.delete(hold); }
        }
      } });
      unregister = registration.close;
      return { status: "subscribed", generation: owner.authority.read().head.generationId };
    },
    unsubscribe: () => { unregister?.(); unregister = undefined; return policy.inspect(); },
  };
}
