import assert from "node:assert/strict";
import { setImmediate as turn } from "node:timers/promises";
import test from "node:test";
import { createScope } from "@get-modular/resources";
import { AuthoritySession } from "../../../src/features/update-operation/application/durable/session.ts";
import type { DomainState } from "../../../src/features/update-operation/application/durable/state.ts";
import type { AuthorityPersistence } from "../../../src/features/update-operation/application/durable/contract.ts";
import { HostSession } from "../../../src/features/update-operation/composition/create-durable-host.ts";
import { description } from "./recovery-fixture.ts";

function authority() {
  const state: DomainState = { schemaVersion: 1, domainId: "document", incarnation: "installation",
    initial: description("A"), history: { maxAttempts: 32, maxBytes: 1_000_000 },
    epoch: "1", owner: "host", released: false, revision: "0", basisRevision: "0",
    candidate: description("A"), head: { generationId: "A", revision: "0" }, enabled: true, originals: [] };
  let released = false;
  const unexpected = async (): Promise<never> => { throw new Error("Bootstrap shutdown must not publish or change control"); };
  const persistence: AuthorityPersistence = {
    read: async () => state, reserve: unexpected, publish: unexpected, control: unexpected,
    original: async () => ({ status: "unknown" }),
    fence: async () => { state.epoch = String(Number(state.epoch) + 1); },
    release: async () => { state.released = true; },
  };
  const session = new AuthoritySession(persistence, state, {
    check() { assert.equal(released, false); }, release() { released = true; },
  });
  return { session, released: () => released };
}

const limits = { maxAttempts: 32, maxCandidates: 2, maxRetainedPredecessors: 2, maxActiveWork: 16 };

await test("bootstrap prepare reentry retains native custody until the original preparation settles", async () => {
  const canonical = authority(); const host = new HostSession(canonical.session, () => {});
  const settle = Promise.withResolvers<void>(); let cleanup = 0;
  const owned = createScope({ name: "reentrant-bootstrap" });
  const attaching = host.attach({ limits,
    compatibility: { check: () => ({ status: "compatible" }) },
    preparation: { open: () => ({
      async prepare() {
        owned.resources.use({ [Symbol.dispose]() { cleanup += 1; } }, "held-resource");
        void host.close(); await settle.promise; return { invoke: () => "A" };
      }, close: () => owned.control.close(),
    }) },
  });
  const rejected = assert.rejects(attaching, /reconstruction or attachment failed/u);
  try {
    await turn();
    assert.equal(owned.resources.signal.aborted, false);
    assert.equal(cleanup, 0); assert.equal(canonical.released(), false);
  } finally { settle.resolve(); await rejected; await host.close(); }
  assert.equal(cleanup, 1); assert.equal(canonical.released(), true);
});

await test("bootstrap open reentry captures its inert owner without evaluating a closed Host candidate", async () => {
  const canonical = authority(); const host = new HostSession(canonical.session, () => {});
  const owned = createScope({ name: "inert-bootstrap" }); let preparations = 0; let closes = 0;
  await assert.rejects(host.attach({ limits,
    compatibility: { check: () => ({ status: "compatible" }) },
    preparation: { open() {
      void host.close();
      return {
        prepare() { preparations += 1; return { invoke: () => "A" }; },
        close() { closes += 1; return owned.control.close(); },
      };
    } },
  }), /reconstruction or attachment failed/u);
  assert.equal((await host.close()).complete, true);
  assert.equal(preparations, 0); assert.equal(closes, 1); assert.equal(canonical.released(), true);
});

for (const phase of ["initial", "current"] as const) {
  await test(`bootstrap ${phase} compatibility reentry cannot attach a closed Host`, async () => {
    const canonical = authority(); const host = new HostSession(canonical.session, () => {});
    const owned = createScope({ name: "compatibility-bootstrap" });
    let checks = 0; let opens = 0; let preparations = 0; let closes = 0;
    await assert.rejects(host.attach({ limits,
      compatibility: { check() {
        checks += 1;
        if (checks === (phase === "initial" ? 1 : 2)) { void host.close(); }
        return { status: "compatible" };
      } },
      preparation: { open() {
        opens += 1;
        return {
          prepare() { preparations += 1; return { invoke: () => "A" }; },
          close() { closes += 1; return owned.control.close(); },
        };
      } },
    }), /reconstruction or attachment failed/u);
    assert.equal((await host.close()).complete, true);
    assert.equal(host.inspect().serving, false);
    assert.equal(opens, phase === "initial" ? 0 : 1);
    assert.equal(preparations, phase === "initial" ? 0 : 1);
    assert.equal(closes, phase === "initial" ? 0 : 1);
    assert.equal(canonical.released(), true);
    await owned.control.close();
  });
}
