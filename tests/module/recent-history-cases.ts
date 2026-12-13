import assert from "node:assert/strict";
import { object } from "./pack-operation.ts";

type Fields = Readonly<Record<string, unknown>>;
type Command = (command: string, fields?: Fields) => Promise<unknown>;
export const recentLimits = { maxAttempts: 3, maxBytes: 32_768, retention: "recent" as const };
function string(value: unknown): string { assert.ok(typeof value === "string"); return value; }

export async function issue(command: Command, closure: string) {
  const intent = object(await command("create-intent", { closure })); const candidate = object(intent["candidate"]);
  return { attempt: string(intent["attemptId"]), generation: string(candidate["generationId"]), closure: string(candidate["closureId"]) };
}
async function useful(command: Command, generation: string, prefix: string) {
  assert.deepEqual(await command("invoke", { text: "useful" }), { status: "returned", generationId: generation, value: generation + ":" + prefix + "useful" });
}
async function assertBounded(command: Command, readNative: () => Promise<unknown>) {
  const witness = object(await command("inspect"));
  const history = object(object(witness["host"])["history"]);
  assert.ok(Number(history["attempts"]) <= recentLimits.maxAttempts);
  assert.ok(Number(history["reservedBytes"]) <= recentLimits.maxBytes);
  const runtime = object(witness["runtime"]);
  assert.ok(Array.isArray(runtime["attempts"]) && runtime["attempts"].length <= 2);
  assert.ok(Array.isArray(runtime["generations"]) && runtime["generations"].length === 1);
  const stored = object(await readNative());
  assert.equal(stored["schemaVersion"], 2);
  assert.ok(Array.isArray(stored["originals"]) && stored["originals"].length <= recentLimits.maxAttempts);
  assert.equal(stored["revision"], object(witness["host"])["revision"]);
  assert.deepEqual(stored["head"], object(witness["host"])["head"]);
}

export async function exerciseRecentHistory(command: Command, readNative: () => Promise<unknown>, prefix: string) {
  const first = await issue(command, "first");
  const applied = object(await command("update", first));
  assert.equal(object(applied["first"])["status"], "committed");
  const firstCompletion = await command("completion", { attempt: first.attempt });
  const firstOriginal = await command("original", { attempt: first.attempt });
  assert.equal(object(await command("update", first))["status"], "replayed");
  assert.deepEqual(await command("update", { ...first, closure: "different" }), { status: "refused", reason: "attempt-payload-mismatch" });
  let last = first;
  for (let index = 1; index <= 100; index++) {
    const next = await issue(command, "revision/" + String(index));
    if (index === 3) {
      await command("compatible", { value: false });
      const result = object(await command("update", next));
      assert.equal(object(result["first"])["status"], "not-requested");
      await command("completion", { attempt: next.attempt });
      const reserved = object(await command("original", { attempt: next.attempt }));
      assert.equal(reserved["disposition"], "reserved");
      const denied = await issue(command, "cannot-bypass-reservation");
      assert.deepEqual(await command("update", denied), { status: "refused", reason: "update-in-progress" });
      await command("reconcile");
      assert.equal(object(await command("original", { attempt: next.attempt }))["disposition"], "interrupted");
      await command("compatible", { value: true });
    } else {
      const result = object(await command("update", next));
      assert.equal(object(result["first"])["status"], "committed", JSON.stringify(result));
      await command("completion", { attempt: next.attempt });
      await useful(command, next.generation, prefix); last = next;
    }
    if (index === 2) {
      assert.equal(object(firstOriginal)["status"], "known");
      assert.equal(object(firstOriginal)["disposition"], "completed");
      assert.deepEqual(await command("original", { attempt: first.attempt }), firstOriginal);
      assert.deepEqual(await command("update", first), { status: "refused", reason: "stale-intent" });
      await useful(command, next.generation, prefix);
    }
    await assertBounded(command, readNative);
    await command("forget-handle", { attempt: next.attempt });
  }
  assert.deepEqual(await command("original", { attempt: first.attempt }), { status: "unknown" });
  assert.deepEqual(await command("update", first), { status: "refused", reason: "stale-intent" });
  assert.deepEqual(await command("completion", { attempt: first.attempt }), firstCompletion);
  const recent = await command("original", { attempt: last.attempt });
  assert.equal(object(recent)["disposition"], "completed");
  return { first, firstOriginal, last, recent };
}

export async function exerciseRecentReopen(command: Command, checkpoint: Awaited<ReturnType<typeof exerciseRecentHistory>>, prefix: string) {
  await useful(command, checkpoint.last.generation, prefix);
  assert.deepEqual(await command("original", { attempt: checkpoint.last.attempt }), checkpoint.recent);
  assert.deepEqual(await command("update", checkpoint.last), { status: "refused", reason: "stale-intent" });
  await useful(command, checkpoint.last.generation, prefix);
  assert.deepEqual(await command("original", { attempt: checkpoint.first.attempt }), { status: "unknown" });
  assert.deepEqual(await command("update", checkpoint.first), { status: "refused", reason: "stale-intent" });
  const next = await issue(command, "after-reopen");
  assert.equal(object(object(await command("update", next))["first"])["status"], "committed");
  await command("completion", { attempt: next.attempt }); await useful(command, next.generation, prefix);
  return next;
}
