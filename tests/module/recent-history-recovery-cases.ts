import assert from "node:assert/strict";
import { object } from "./pack-operation.ts";
import { issue, recentLimits } from "./recent-history-cases.ts";

type State = Record<string, unknown>;
type Command = (name: string, fields?: Readonly<Record<string, unknown>>) => Promise<unknown>;
type Intent = Awaited<ReturnType<typeof issue>>;

function originals(state: State): State[] {
  const rows = state["originals"];
  assert.ok(Array.isArray(rows));
  const values = rows.map(object);
  assert.ok(values.length <= recentLimits.maxAttempts);
  let bytes = 0;
  for (const row of values) {
    const charge = row["charge"];
    assert.ok(typeof charge === "number" && Number.isSafeInteger(charge) && charge > 0);
    bytes += charge;
  }
  assert.ok(bytes <= recentLimits.maxBytes);
  return values;
}

function assertInstallation(before: State, after: State): void {
  assert.equal(before["schemaVersion"], 2);
  assert.equal(after["schemaVersion"], 2);
  assert.equal(typeof before["intentNamespace"], "string");
  for (const key of ["domainId", "incarnation", "intentNamespace", "initial", "history"]) {
    assert.deepEqual(after[key], before[key], key);
  }
  assert.deepEqual(after["history"], recentLimits);
}

function nextCounter(value: unknown): string {
  assert.ok(typeof value === "string");
  return String(BigInt(value) + 1n);
}

/** Observe the actual row across acquisition, not only the adapter's cached state. */
export function assertRecentCrashReopen(before: State, after: State): void {
  assertInstallation(before, after);
  for (const key of ["head", "candidate", "basisRevision", "enabled"]) {
    assert.deepEqual(after[key], before[key], key);
  }
  assert.equal(before["released"], false);
  assert.equal(after["released"], false);
  assert.notEqual(after["owner"], before["owner"]);
  assert.equal(after["epoch"], nextCounter(before["epoch"]));
  assert.equal(after["revision"], nextCounter(before["revision"]));
  assert.deepEqual(originals(after), originals(before).map(row =>
    row["disposition"] === "reserved" ? { ...row, disposition: "interrupted" } : row));
}

export async function fillRecentRecoveryWindow(command: Command, readNative: () => Promise<State>) {
  const first = await issue(command, "before-compaction/0");
  let current = first;
  for (let index = 0; index < recentLimits.maxAttempts; index += 1) {
    if (index !== 0) { current = await issue(command, "before-compaction/" + String(index)); }
    assert.equal(object(object(await command("update", current))["first"])["status"], "committed");
    await command("completion", { attempt: current.attempt });
    await command("forget-handle", { attempt: current.attempt });
  }
  const native = await readNative();
  const rows = originals(native);
  assert.equal(rows.length, recentLimits.maxAttempts);
  assert.equal(object(rows[0]?.["request"])["attemptId"], first.attempt);
  assert.equal(object(native["head"])["generationId"], current.generation);
  assert.ok(rows.every(row => row["disposition"] === "completed" && object(row["receipt"])["status"] === "committed"));
  return { first, current, native };
}

/** One new reservation must atomically evict the oldest completed original. */
export function assertRecentCompaction(before: State, after: State, intent: Intent, disposition: "reserved" | "completed"): void {
  assertInstallation(before, after);
  assert.equal(after["epoch"], before["epoch"]);
  assert.equal(after["owner"], before["owner"]);
  const rows = originals(after);
  assert.equal(rows.length, recentLimits.maxAttempts);
  assert.deepEqual(rows.slice(0, -1), originals(before).slice(1));
  const last = object(rows.at(-1));
  const request = object(last["request"]);
  assert.equal(last["disposition"], disposition);
  assert.equal(request["attemptId"], intent.attempt);
  assert.equal(object(request["candidate"])["generationId"], intent.generation);
  assert.equal(object(request["candidate"])["closureId"], intent.closure);
  assert.deepEqual(request["expectedHead"], before["head"]);
  if (disposition === "reserved") {
    assert.equal(last["receipt"], undefined);
    assert.deepEqual(after["head"], before["head"]);
    assert.deepEqual(after["candidate"], before["candidate"]);
    assert.equal(after["revision"], nextCounter(before["revision"]));
  } else {
    const receipt = object(last["receipt"]);
    assert.equal(receipt["status"], "committed");
    assert.deepEqual(receipt["request"], request);
    assert.deepEqual(receipt["previousHead"], before["head"]);
    assert.deepEqual(receipt["head"], after["head"]);
    assert.equal(object(after["head"])["generationId"], intent.generation);
    assert.deepEqual(after["candidate"], request["candidate"]);
    assert.equal(after["revision"], nextCounter(nextCounter(before["revision"])));
  }
}

export async function assertRecentRecovered(command: Command, native: State, prefix: string): Promise<void> {
  const generation = object(native["head"])["generationId"];
  assert.ok(typeof generation === "string");
  assert.deepEqual(await command("invoke", { text: "after-crash" }), {
    status: "returned", generationId: generation, value: generation + ":" + prefix + "after-crash",
  });
  const witness = object(await command("inspect"));
  assert.deepEqual(witness["prepared"], { [generation]: 1 });
  for (const row of originals(native)) {
    const request = object(row["request"]);
    assert.ok(typeof request["attemptId"] === "string");
    assert.deepEqual(await command("original", { attempt: request["attemptId"] }), {
      status: "known", request, disposition: row["disposition"],
      ...(row["receipt"] === undefined ? {} : { receipt: row["receipt"] }),
    });
  }
}

export async function assertRecentNoReplay(command: Command, intent: Intent): Promise<void> {
  assert.deepEqual(await command("update", intent), { status: "refused", reason: "stale-intent" });
}

export const recentByteLimits = { maxAttempts: 8, maxBytes: 3800, retention: "recent" as const };

function byteOriginal(native: State) {
  assert.equal(native["schemaVersion"], 2);
  assert.deepEqual(native["history"], recentByteLimits);
  const rows = originals(native);
  assert.equal(rows.length, 1);
  const row = object(rows[0]);
  const charge = row["charge"];
  assert.ok(typeof charge === "number" && charge > 0 && charge <= recentByteLimits.maxBytes);
  assert.equal(row["disposition"], "completed");
  assert.equal(object(row["receipt"])["status"], "committed");
  return { row, charge };
}

async function publishSmallByteIntent(command: Command, readNative: () => Promise<State>, closure: string, prefix: string) {
  const intent = await issue(command, closure);
  assert.equal(object(object(await command("update", intent))["first"])["status"], "committed");
  await command("completion", { attempt: intent.attempt });
  await command("forget-handle", { attempt: intent.attempt });
  assert.deepEqual(await command("invoke", { text: "bytes" }), {
    status: "returned", generationId: intent.generation, value: intent.generation + ":" + prefix + "bytes",
  });
  const native = await readNative(); const { row, charge } = byteOriginal(native);
  assert.equal(object(row["request"])["attemptId"], intent.attempt);
  assert.equal(object(native["head"])["generationId"], intent.generation);
  return { intent, native, charge };
}

/** Count slots remain free; native reserved bytes alone force eviction. */
export async function exerciseRecentBytePressure(command: Command, readNative: () => Promise<State>, prefix: string) {
  const first = await publishSmallByteIntent(command, readNative, "one", prefix);
  const second = await publishSmallByteIntent(command, readNative, "two", prefix);
  const slots = object(second.native["history"])["maxAttempts"];
  assert.ok(typeof slots === "number" && slots > 2);
  assert.ok(first.charge + second.charge > recentByteLimits.maxBytes);
  assert.deepEqual(await command("original", { attempt: first.intent.attempt }), { status: "unknown" });
  const retained = object(await command("original", { attempt: second.intent.attempt }));
  assert.equal(retained["status"], "known");
  assert.deepEqual(retained["receipt"], byteOriginal(second.native).row["receipt"]);
  // Local handle replay is not a new admission even after durable eviction.
  const preparations = object(await command("inspect"))["prepared"];
  assert.equal(object(await command("update", first.intent))["status"], "replayed");
  await command("forget-handle", { attempt: first.intent.attempt });
  assert.deepEqual(object(await command("inspect"))["prepared"], preparations);
  assert.deepEqual(await readNative(), second.native);

  const closure = '"'.repeat(256);
  const rawIntent = object(await command("create-intent", { closure }));
  const candidate = object(rawIntent["candidate"]);
  assert.equal(candidate["closureId"], closure);
  const attempt = rawIntent["attemptId"]; const generation = candidate["generationId"];
  assert.ok(typeof attempt === "string" && typeof generation === "string");
  const oversized = { attempt, generation, closure };
  const host = object(object(await command("inspect"))["host"]);
  const requested = { domainId: second.native["domainId"], attemptId: attempt, candidate,
    expectedHead: second.native["head"], basis: host["basis"] };
  const allocation = Buffer.byteLength(JSON.stringify(requested), "utf8") * 3 + 2048;
  assert.ok(allocation > recentByteLimits.maxBytes, "the individual valid request must exceed the entire byte budget");
  const refused = object(await command("update", oversized));
  assert.equal(object(refused["first"])["status"], "not-requested");
  assert.equal(object(object(refused["snapshot"])["planning"])["status"], "failed");
  await command("completion", { attempt });
  await command("forget-handle", { attempt });
  const witness = object(await command("inspect"));
  assert.equal(object(witness["captures"])[generation], undefined);
  assert.equal(object(witness["prepared"])[generation], undefined);
  assert.equal(object(witness["host"])["uncertainMutations"], 1);
  assert.deepEqual(await readNative(), second.native, "oversized reservation must not evict or mutate any durable original");
  assert.deepEqual(await command("original", { attempt }), { status: "unknown" });
  assert.deepEqual(await command("original", { attempt: second.intent.attempt }), retained);

  await command("reconcile");
  const recovered = await readNative();
  assert.deepEqual(recovered, { ...second.native, epoch: nextCounter(second.native["epoch"]), revision: nextCounter(second.native["revision"]) });
  assert.deepEqual(await command("original", { attempt: second.intent.attempt }), retained);
  assert.deepEqual(await command("invoke", { text: "after-refusal" }), {
    status: "returned", generationId: second.intent.generation, value: second.intent.generation + ":" + prefix + "after-refusal",
  });
  const fresh = await publishSmallByteIntent(command, readNative, "fresh", prefix);
  assert.ok(second.charge + fresh.charge > recentByteLimits.maxBytes);
  assert.deepEqual(await command("original", { attempt: second.intent.attempt }), { status: "unknown" });
  await assertRecentNoReplay(command, first.intent);
  await assertRecentNoReplay(command, oversized);
  assert.deepEqual(await readNative(), fresh.native);
  return { first, second, oversized, allocation, recovered, fresh };
}

export async function exerciseRecentByteReopen(command: Command, readNative: () => Promise<State>,
  checkpoint: Awaited<ReturnType<typeof exerciseRecentBytePressure>>, prefix: string): Promise<State> {
  const native = await readNative();
  byteOriginal(native);
  for (const key of ["domainId", "incarnation", "intentNamespace", "initial", "history", "candidate", "head", "originals"]) {
    assert.deepEqual(native[key], checkpoint.fresh.native[key], key);
  }
  assert.notEqual(native["owner"], checkpoint.fresh.native["owner"]);
  await assertRecentRecovered(command, native, prefix);
  for (const intent of [checkpoint.first.intent, checkpoint.second.intent, checkpoint.oversized, checkpoint.fresh.intent]) {
    await assertRecentNoReplay(command, intent);
  }
  assert.deepEqual(await readNative(), native);
  return native;
}

