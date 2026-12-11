import assert from "node:assert/strict";
import test from "node:test";
import type { PublicationResult } from "../../../src/features/update-operation/application/models.ts";
import { recoveryHost, updateRequest } from "./recovery-fixture.ts";

async function pending(promise: Promise<unknown>): Promise<void> {
  const unobserved = Symbol("no observation while the actual gate is held");
  assert.equal(await Promise.race([promise, Promise.resolve(unobserved)]), unobserved);
}

/** A failed close must not replace the assertion that caused teardown. */
async function withCleanup(body: () => Promise<void>, cleanup: () => Promise<void>): Promise<void> {
  const failures: unknown[] = [];
  try { await body(); } catch (cause) { failures.push(cause); }
  try { await cleanup(); } catch (cause) { failures.push(cause); }
  if (failures.length === 1) { throw failures[0]; }
  if (failures.length > 1) { throw new AggregateError(failures, "Scenario and cleanup both failed"); }
}

await test("first publication waits for actual preparation; pre-publication reconcile and abandoned observers are passive", async () => {
  const entered = Promise.withResolvers<void>();
  const release = Promise.withResolvers<void>();
  let publishes = 0;
  let lookups = 0;
  const host = await recoveryHost({
    prepare: async (_context, _resources, normal) => {
      const prepared = await normal(); entered.resolve(); await release.promise; return prepared;
    },
    publish: (_request, commit) => { publishes += 1; return commit(); },
    lookup: (_request, original) => { lookups += 1; return original(); },
  });
  await withCleanup(async () => {
    const update = host.start("B");
    await entered.promise;
    assert.equal((await host.runtime.invoke()).status, "returned");
    assert.equal((await update.reconcile()).publication.status, "not-requested");
    await pending(update.firstPublication);
    assert.equal(publishes, 0); assert.equal(lookups, 0);
    assert.deepEqual(host.present, new Set(["A", "B"]));
    const replay = host.runtime.startUpdate(updateRequest("B"));
    assert.equal(replay.status, "replayed");
    assert.equal(replay.handle.firstPublication, update.firstPublication);
    release.resolve();
    const first = await update.firstPublication;
    assert.equal(first.status, "committed");
    assert.ok(Object.isFrozen(first)); assert.ok(Object.isFrozen(first.receipt));
    assert.ok(Object.isFrozen(first.receipt.request.candidate.contract));
    assert.throws(() => Object.assign(first, { status: "unknown" }), TypeError);
    assert.throws(() => Object.assign(first.receipt.head, { generationId: "other" }), TypeError);
    const observerFailure = new Error("observer continuation failed");
    await assert.rejects(update.firstPublication.then(() => { throw observerFailure; }), cause => cause === observerFailure);
    assert.equal(await replay.handle.firstPublication, first);
    assert.equal((await update.completion).publication, first);
    assert.equal(publishes, 1); assert.equal(lookups, 0);
    assert.deepEqual(host.evaluations, ["B"]);
    assert.deepEqual(host.present, new Set(["B"]));
  }, async () => { release.resolve(); assert.equal((await host.runtime.close()).complete, true); });
});

await test("first publication does not expose the send-state or invent a close refusal while publish is held", async () => {
  const entered = Promise.withResolvers<void>();
  const release = Promise.withResolvers<void>();
  let lookups = 0;
  const host = await recoveryHost({
    publish: async (_request, commit) => { entered.resolve(); await release.promise; return commit(); },
    lookup: (_request, original) => { lookups += 1; return original(); },
  });
  await withCleanup(async () => {
    const update = host.start("B");
    await entered.promise;
    assert.equal((await host.runtime.invoke()).status, "returned");
    assert.equal(update.inspect().publication.status, "unknown");
    await pending(update.firstPublication);
    const closing = host.runtime.close();
    await pending(closing);
    await pending(update.firstPublication);
    assert.ok(host.present.has("B"));
    assert.ok(update.inspect().holds.includes("authority"));
    assert.equal(lookups, 0);
    release.resolve();
    const first = await update.firstPublication;
    assert.equal(first.status, "committed");
    assert.equal(first.receipt.head.generationId, "B");
    assert.equal((await closing).complete, true);
    assert.equal(host.present.size, 0);
    assert.equal(lookups, 0);
  }, async () => { release.resolve(); await host.runtime.close(); });
});

await test("explicit unknown is an actual first observation before the original request commits", async () => {
  let commit: (() => PublicationResult) | undefined;
  const host = await recoveryHost({ publish: (_request, original) => { commit = original; return { status: "unknown" }; } });
  const update = host.start("B");
  await withCleanup(async () => {
    const first = await update.firstPublication;
    assert.deepEqual(first, { status: "unknown" });
    assert.equal(host.state.read().head.generationId, "A");
    assert.deepEqual(host.present, new Set(["A", "B"]));
    assert.ok(update.inspect().holds.includes("publication"));
    assert.equal(update.inspect().settled, false);
    assert.ok(commit); assert.equal(commit().status, "committed");
    assert.equal((await update.reconcile()).publication.status, "committed");
    await update.completion;
    assert.equal(await update.firstPublication, first);
    assert.deepEqual(host.present, new Set(["B"]));
  }, async () => { commit?.(); await update.reconcile(); await host.runtime.close(); });
});

for (const source of ["planning", "baseline"] as const) {
  await test(`final no-publication preserves a ${source} failure without acquiring a candidate`, async () => {
    const failure = new Error(source + " failed");
    let constructed = false;
    const host = await recoveryHost(source === "planning"
      ? { compatibility: { check: () => { throw failure; } } }
      : { read: normal => { if (constructed) { throw failure; } return normal(); } });
    constructed = true;
    await withCleanup(async () => {
      const update = host.start("B");
      assert.deepEqual(await update.firstPublication, { status: "not-requested" });
      assert.deepEqual(update.inspect().planning, { status: "failed", cause: failure });
      assert.equal(update.inspect().preparation.status, "not-started");
      assert.deepEqual(host.evaluations, []);
      assert.deepEqual(host.present, new Set(["A"]));
    }, async () => { assert.equal((await host.runtime.close()).complete, true); });
  });
}

await test("an asynchronously rejected acknowledgement preserves the first unknown after original receipt recovery", async () => {
  const failure = new Error("reply lost after commit");
  const host = await recoveryHost({ publish: async (_request, commit) => { commit(); throw failure; } });
  const update = host.start("B");
  await withCleanup(async () => {
    const first = await update.firstPublication;
    assert.deepEqual(first, { status: "unknown", cause: failure });
    assert.deepEqual(await host.runtime.invoke(), { status: "returned", generationId: "B", value: "B" });
    assert.equal((await update.reconcile()).publication.status, "committed");
    await update.completion;
    assert.equal(await update.firstPublication, first);
  }, async () => { await update.reconcile(); await host.runtime.close(); });
});

for (const source of ["publish", "lookup"] as const) {
  await test(`an unbound ${source} receipt is unknown until the exact original receipt is recovered`, async () => {
    let unbound = true;
    const entered = Promise.withResolvers<void>();
    const release = Promise.withResolvers<void>();
    const host = await recoveryHost({
      publish: async (_request, commit) => {
        const result = commit(); assert.equal(result.status, "committed");
        if (source === "publish") { return { ...result, request: { ...result.request, attemptId: "different-attempt" } }; }
        entered.resolve(); await release.promise; return result;
      },
      lookup: async (_request, original) => {
        const result = await original();
        if (source !== "lookup" || !unbound) { return result; }
        assert.equal(result.status, "known");
        return { status: "known", receipt: { ...result.receipt, request: { ...result.receipt.request, attemptId: "different-attempt" } } };
      },
    });
    const update = host.start("B");
    await withCleanup(async () => {
      if (source === "lookup") { await entered.promise; await update.reconcile(); }
      const first = await update.firstPublication;
      assert.equal(first.status, "unknown"); assert.ok(first.cause instanceof Error);
      assert.equal(update.inspect().settled, false);
      assert.deepEqual(host.present, new Set(["A", "B"]));
      unbound = false;
      const recovered = await update.reconcile();
      assert.equal(recovered.publication.status, "committed");
      assert.equal(recovered.publication.receipt.request.attemptId, "update:B");
      release.resolve(); await update.completion;
      assert.equal(await update.firstPublication, first);
    }, async () => { unbound = false; release.resolve(); await update.reconcile(); await host.runtime.close(); });
  });
}

for (const status of ["rejected", "refused"] as const) {
  await test(`first ${status} publication precedes the candidate's actual delayed cleanup`, async () => {
    const release = Promise.withResolvers<void>();
    const host = await recoveryHost({
      cleanupGates: new Map([["B", release.promise]]),
      publish: request => status === "refused" ? { status, request, reason: "policy-refused" }
        : { status, request, previousHead: request.expectedHead, reason: "condition-refused" },
    });
    await withCleanup(async () => {
      const update = host.start("B");
      const first = await update.firstPublication;
      assert.equal(first.status, status);
      await pending(update.completion);
      assert.equal(update.inspect().candidateLifetime?.retained, true);
      assert.equal(host.runtime.inspect().candidates, 1);
      assert.deepEqual(host.present, new Set(["A", "B"]));
      assert.deepEqual(await host.runtime.invoke(), { status: "returned", generationId: "A", value: "A" });
      release.resolve(); await update.completion;
      assert.equal(await update.firstPublication, first);
      assert.equal(host.cleanupCalls.get("B"), 1);
      assert.equal(host.runtime.inspect().candidates, 0);
    }, async () => { release.resolve(); assert.equal((await host.runtime.close()).complete, true); });
  });
}

await test("first committed observation precedes held useful adoption and stays committed when adoption fails", async () => {
  const entered = Promise.withResolvers<void>();
  const release = Promise.withResolvers<void>();
  const failure = new Error("provider adoption failed");
  const host = await recoveryHost({ prepare: async (_context, _resources, normal) => {
    await normal();
    return { invoke: async () => { entered.resolve(); await release.promise; throw failure; } };
  } });
  await withCleanup(async () => {
    const update = host.start("B");
    await entered.promise;
    const first = await update.firstPublication;
    assert.equal(first.status, "committed");
    assert.equal(update.inspect().adoption.status, "pending");
    await pending(update.completion);
    release.resolve();
    assert.equal((await update.completion).adoption.status, "failed");
    assert.equal(await update.firstPublication, first);
    assert.equal(host.state.read().head.generationId, "B");
    assert.deepEqual(host.present, new Set(["B"]));
  }, async () => { release.resolve(); assert.equal((await host.runtime.close()).complete, true); });
});
