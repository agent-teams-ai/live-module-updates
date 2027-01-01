import assert from "node:assert/strict";
import test from "node:test";

import { createRuntimeParts, createUpdateRuntime, type UpdateRuntime } from "../../../src/features/update-operation/composition/create-update-runtime.ts";
import type { CandidateDescription, StartUpdateResult, UpdateRequest } from "../../../src/features/update-operation/application/models.ts";
import { createOperationAuthority } from "./operation-authority.ts";

const description = (generationId: string): CandidateDescription => ({
  generationId, closureId: `owned:${generationId}`,
  contract: { id: "document", revision: "1" }, profile: "cooperative-operation-v1",
});
const request = (generationId: string): UpdateRequest => ({ attemptId: `update:${generationId}`, candidate: description(generationId) });
const released = async () => ({ complete: true, settled: true, debts: [] });

test("an authority read that reenters the same attempt preserves one handle and owner", async () => {
  const state = createOperationAuthority();
  const prepare = Promise.withResolvers<{ invoke: () => string }>();
  let runtime!: UpdateRuntime<readonly [], string>;
  let armed = false;
  let nested: StartUpdateResult | undefined;
  let opens = 0;
  let closes = 0;
  runtime = createUpdateRuntime({
    domainId: "document", initial: { candidate: description("A"), invoke: () => "A", release: released },
    authority: { ...state.authority, read() { if (armed) { armed = false; nested = runtime.startUpdate(request("B")); } return state.read(); } },
    compatibility: { check: () => ({ status: "compatible" }) },
    preparation: { open() { opens++; return { prepare: () => prepare.promise, close: async () => { closes++; return released(); } }; } },
    limits: { maxAttempts: 2, maxCandidates: 2, maxRetainedPredecessors: 2, maxActiveWork: 2 },
  });
  try {
    armed = true;
    const outer = runtime.startUpdate(request("B"));
    assert.equal(nested?.status, "started");
    assert.equal(outer.status, "replayed");
    if (nested?.status !== "started" || outer.status !== "replayed") { return; }
    assert.equal(outer.handle, nested.handle);
    assert.equal(opens, 1);
    const closing = runtime.close();
    prepare.resolve({ invoke: () => "B" });
    assert.equal((await closing).complete, true);
    assert.equal(closes, 1);
  } finally { prepare.resolve({ invoke: () => "B" }); await runtime.close(); }
});

test("a reentrant authority read cannot bypass the attempt limit", async () => {
  const state = createOperationAuthority();
  const prepare = Promise.withResolvers<{ invoke: () => string }>();
  let runtime!: UpdateRuntime<readonly [], string>;
  let armed = false;
  let nested: StartUpdateResult | undefined;
  let opens = 0;
  runtime = createUpdateRuntime({
    domainId: "document", initial: { candidate: description("A"), invoke: () => "A", release: released },
    authority: { ...state.authority, read() { if (armed) { armed = false; nested = runtime.startUpdate(request("C")); } return state.read(); } },
    compatibility: { check: () => ({ status: "compatible" }) },
    preparation: { open() { opens++; return { prepare: () => prepare.promise, close: released }; } },
    limits: { maxAttempts: 1, maxCandidates: 2, maxRetainedPredecessors: 2, maxActiveWork: 2 },
  });
  try {
    armed = true;
    const outer = runtime.startUpdate(request("B"));
    assert.equal(nested?.status, "started");
    assert.deepEqual(outer, { status: "refused", reason: "attempt-capacity" });
    assert.equal(opens, 1);
    assert.equal(runtime.inspect().attempts.length, 1);
  } finally { prepare.resolve({ invoke: () => "C" }); await runtime.close(); }
});

test("closing reentrantly in authority.read refuses before compatibility or preparation", async () => {
  const state = createOperationAuthority();
  let runtime!: UpdateRuntime<readonly [], string>;
  let armed = false;
  let checks = 0;
  let opens = 0;
  runtime = createUpdateRuntime({
    domainId: "document", initial: { candidate: description("A"), invoke: () => "A", release: released },
    authority: { ...state.authority, read() { if (armed) { armed = false; void runtime.close(); } return state.read(); } },
    compatibility: { check: () => { checks++; return { status: "compatible" }; } },
    preparation: { open() { opens++; return { prepare: () => ({ invoke: () => "B" }), close: released }; } },
    limits: { maxAttempts: 2, maxCandidates: 2, maxRetainedPredecessors: 2, maxActiveWork: 2 },
  });
  armed = true;
  assert.deepEqual(runtime.startUpdate(request("B")), { status: "refused", reason: "closed" });
  assert.equal(checks, 0);
  assert.equal(opens, 0);
  assert.equal(runtime.inspect().attempts.length, 0);
  assert.equal((await runtime.close()).complete, true);
});

test("closing during an asynchronous beforePlan skips the later compatibility callback", async () => {
  const state = createOperationAuthority();
  const entered = Promise.withResolvers<void>();
  const pending = Promise.withResolvers<void>();
  let checks = 0;
  const { runtime } = createRuntimeParts({
    domainId: "document", initial: { candidate: description("A"), invoke: () => "A", release: released },
    authority: state.authority,
    compatibility: { check: () => { checks++; return { status: "compatible" }; } },
    preparation: { open() { throw new Error("must not open"); } },
    limits: { maxAttempts: 2, maxCandidates: 2, maxRetainedPredecessors: 2, maxActiveWork: 2 },
  }, async () => { entered.resolve(); await pending.promise; });
  try {
    const started = runtime.startUpdate(request("B"));
    assert.equal(started.status, "started");
    await entered.promise;
    const closing = runtime.close();
    pending.resolve();
    assert.equal((await closing).complete, true);
    assert.equal(checks, 0);
  } finally { pending.resolve(); await runtime.close(); }
});
