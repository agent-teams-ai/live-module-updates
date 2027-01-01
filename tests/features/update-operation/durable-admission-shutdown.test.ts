import assert from "node:assert/strict";
import { setImmediate as turn } from "node:timers/promises";
import test from "node:test";

import { AuthoritySession } from "../../../src/features/update-operation/application/durable/session.ts";
import type { AuthorityPersistence } from "../../../src/features/update-operation/application/durable/contract.ts";
import type { DomainState } from "../../../src/features/update-operation/application/durable/state.ts";
import { HostSession } from "../../../src/features/update-operation/composition/create-durable-host.ts";

for (const target of ["host", "runtime"] as const) {
test(`closing the durable ${target} during its original reservation skips later admission reads`, async () => {
  const initial = { generationId: "A", closureId: "owned:A", contract: { id: "document", revision: "1" }, profile: "cooperative-operation-v1" as const };
  const state: DomainState = {
    schemaVersion: 2, intentNamespace: "00000000-0000-0000-0000-000000000000", domainId: "document", incarnation: "installation",
    initial, history: { retention: "recent", maxAttempts: 8, maxBytes: 1_000_000 }, epoch: "1", owner: "host", released: false,
    revision: "0", basisRevision: "0", candidate: initial, head: { generationId: "A", revision: "0" }, enabled: true, originals: [],
  };
  const entered = Promise.withResolvers<void>();
  const release = Promise.withResolvers<void>();
  let closed = false;
  let admissionReadsAfterClose = 0;
  let claimReleased = false;
  const unexpected = async (): Promise<never> => { throw new Error("unexpected durable mutation"); };
  const persistence: AuthorityPersistence = {
    read: async () => state,
    reserve: async () => { entered.resolve(); await release.promise; },
    publish: unexpected, control: unexpected,
    original: async () => ({ status: "unknown" }),
    fence: async () => { state.epoch = String(Number(state.epoch) + 1); },
    release: async () => { state.released = true; },
  };
  const authority = new AuthoritySession(persistence, state, {
    check() { assert.equal(claimReleased, false); }, release() { claimReleased = true; },
  });
  const originalRead = authority.read;
  Object.defineProperty(authority, "read", { value: () => {
    if (closed) { admissionReadsAfterClose++; }
    return originalRead();
  } });
  const host = new HostSession(authority, () => {});
  let compatibilityCalls = 0;
  const attached = await host.attach({
    limits: { maxAttempts: 8, maxCandidates: 2, maxRetainedPredecessors: 2, maxActiveWork: 2 },
    compatibility: { check() { compatibilityCalls++; return { status: "compatible" }; } },
    preparation: { open: () => ({ prepare: () => ({ invoke: () => "A" }), close: async () => ({ complete: true, settled: true, debts: [] }) }) },
  });
  assert.equal(attached.status, "attached");
  if (attached.status !== "attached") { return; }
  const candidate = host.createIntent({ closureId: "owned:B", contract: initial.contract, profile: initial.profile });
  const started = attached.runtime.startUpdate(candidate);
  assert.equal(started.status, "started");
  await entered.promise;
  const checksBeforeClose = compatibilityCalls;
  closed = true;
  const closing = target === "host" ? host.close() : attached.runtime.close();
  try {
    const replayed = attached.runtime.startUpdate(candidate);
    assert.equal(replayed.status, "replayed");
    if (replayed.status === "replayed" && started.status === "started") { assert.equal(replayed.handle, started.handle); }
    await turn();
    release.resolve();
    assert.equal((await closing).complete, true);
    assert.equal(admissionReadsAfterClose, 0);
    assert.equal(compatibilityCalls, checksBeforeClose);
    assert.equal((await host.close()).complete, true);
    assert.equal(claimReleased, true);
  } finally { release.resolve(); await host.close(); }
});
}

for (const target of ["host", "runtime"] as const) {
test(`new durable admission after ${target} close is refused without reading authority`, async () => {
  const initial = { generationId: "A", closureId: "owned:A", contract: { id: "document", revision: "1" }, profile: "cooperative-operation-v1" as const };
  const state: DomainState = {
    schemaVersion: 2, intentNamespace: "00000000-0000-0000-0000-000000000000", domainId: "document", incarnation: "installation",
    initial, history: { retention: "recent", maxAttempts: 8, maxBytes: 1_000_000 }, epoch: "1", owner: "host", released: false,
    revision: "0", basisRevision: "0", candidate: initial, head: { generationId: "A", revision: "0" }, enabled: true, originals: [],
  };
  const unexpected = async (): Promise<never> => { throw new Error("unexpected durable mutation"); };
  const persistence: AuthorityPersistence = {
    read: async () => state, reserve: unexpected, publish: unexpected, control: unexpected,
    original: async () => ({ status: "unknown" }),
    fence: async () => { state.epoch = String(Number(state.epoch) + 1); },
    release: async () => { state.released = true; },
  };
  let reads = 0;
  const authority = new AuthoritySession(persistence, state, { check() {}, release() {} });
  const originalRead = authority.read;
  Object.defineProperty(authority, "read", { value: () => { reads++; return originalRead(); } });
  const host = new HostSession(authority, () => {});
  const attached = await host.attach({
    limits: { maxAttempts: 8, maxCandidates: 2, maxRetainedPredecessors: 2, maxActiveWork: 2 },
    compatibility: { check: () => ({ status: "compatible" }) },
    preparation: { open: () => ({ prepare: () => ({ invoke: () => "A" }), close: async () => ({ complete: true, settled: true, debts: [] }) }) },
  });
  assert.equal(attached.status, "attached");
  if (attached.status !== "attached") { return; }
  const candidate = host.createIntent({ closureId: "owned:B", contract: initial.contract, profile: initial.profile });
  try {
    const closing = target === "host" ? host.close() : attached.runtime.close();
    // Admission must close synchronously, even while its original close is still pending.
    const priorReads = reads;
    assert.deepEqual(attached.runtime.startUpdate(candidate), { status: "refused", reason: "closed" });
    assert.equal(reads, priorReads);
    assert.equal((await closing).complete, true);
  } finally { await host.close(); }
});
}
