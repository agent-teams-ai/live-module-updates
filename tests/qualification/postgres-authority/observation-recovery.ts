import assert from "node:assert/strict";
import { record } from "./protocol.ts";
import { eventually, type HostClient } from "./scenario-support.ts";

/** These controls extend the existing real process-crash/reconstruction case, never construct a mock Host. */
export async function holdObserverBeforeCrash(owner: HostClient) {
  assert.deepEqual(await owner.call("observe-subscribe", { hold: "observe-crash-A" }), { status: "subscribed", generation: "A" });
  const result = record(await owner.call("invoke", { text: "independent observed A" }));
  assert.equal(result["status"], "returned"); assert.equal(result["generationId"], "A");
  const callback = await owner.event("observe-callback");
  assert.equal(callback["hostPid"], owner.native.pid); assert.equal(record(callback["event"])["sourceGeneration"], "A");
  const observation = record(await owner.call("observe-inspect"));
  assert.equal(observation["active"], 1); assert.equal(observation["disclosures"], 1);
  return { callback, foreground: result };
}

export async function inspectObserverSoleHold(owner: HostClient) {
  const observation = record(await owner.call("observe-inspect"));
  assert.equal(observation["active"], 1); assert.equal(observation["disclosures"], 1);
  assert.ok(typeof observation["queued"] === "number" && observation["queued"] > 0, "observe.real-undelivered-queue-before-crash");
  const runtime = record(record(await owner.call("inspect"))["runtime"]);
  const generations = runtime["generations"]; assert.ok(Array.isArray(generations));
  const a = generations.map(record).find(generation => generation["generationId"] === "A"); assert.ok(a);
  assert.equal(a["pendingWork"], 1, "the observer, not the released original foreground call, must retain A");
  return observation;
}

export async function observeAfterRealReconstruction(owner: HostClient, original: Awaited<ReturnType<typeof holdObserverBeforeCrash>>) {
  const fresh = record(await owner.call("observe-inspect"));
  assert.equal(fresh["active"], 0); assert.equal(fresh["queued"], 0); assert.equal(fresh["subscriptions"], 0);
  assert.equal(fresh["disclosures"], 0); assert.equal(fresh["occurrences"], 0, "observe.restart-must-not-replay-transient-events");
  assert.deepEqual(await owner.call("observe-subscribe"), { status: "subscribed", generation: "B" });
  const result = record(await owner.call("invoke", { text: "fresh B event after real reconstruction" }));
  assert.equal(result["status"], "returned"); assert.equal(result["generationId"], "B");
  const callback = await owner.event("observe-callback");
  assert.equal(callback["hostPid"], owner.native.pid); assert.notEqual(callback["hostPid"], original.callback["hostPid"]);
  assert.notEqual(callback["ownerEpoch"], original.callback["ownerEpoch"]);
  assert.deepEqual(record(callback["event"]), { occurrence: 1, sourceGeneration: "B", operation: "text", status: "returned" });
  const complete = await eventually("fresh observer root really settled", async () => record(await owner.call("observe-inspect")),
    value => value["active"] === 0);
  assert.equal(complete["disclosures"], 1); assert.equal(complete["queued"], 0); assert.equal(complete["suppressed"], 1);
  await owner.call("observe-unsubscribe");
  return { fresh, foreground: result, callback, complete, transientQueueReplayed: false };
}
