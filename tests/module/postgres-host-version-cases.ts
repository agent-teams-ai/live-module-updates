import assert from "node:assert/strict";
import { processState } from "../qualification/postgres-authority/scenario-support.ts";
import { object } from "./pack-operation.ts";
import { issue, recentLimits } from "./recent-history-cases.ts";
import { assertRecentRecovered } from "./recent-history-recovery-cases.ts";
import type { AuthorityContext, AuthorityWorker } from "./postgres-host-authority-cases.ts";

type ReleasedVersionContext = Pick<AuthorityContext, "launch" | "restart" | "state" | "rows">;
type CloseWorker = (worker: AuthorityWorker) => Promise<void>;

async function releasedHostHandoff({ launch, restart, state, rows }: ReleasedVersionContext, previousScript: string, closeWorker: CloseWorker): Promise<void> {
  const old = await launch("released-host-upgrade", { maxAttempts: 6, maxBytes: 64_000 }, previousScript);
  await old.channel.ask("open"); await old.channel.ask("attach");
  assert.equal((await old.channel.event())["generation"], "A");
  assert.equal(object(object(await old.channel.ask("update", { attempt: "released-B", generation: "B" }))["first"])["status"], "committed");
  assert.equal((await old.channel.event())["generation"], "B");
  assert.deepEqual(await old.channel.ask("invoke", { text: "released" }), { status: "returned", generationId: "B", value: "B:native-text:released" });
  const receipt = await old.channel.ask("original", { attempt: "released-B" });
  assert.equal(object(receipt)["disposition"], "completed"); assert.equal(object(object(receipt)["receipt"])["status"], "committed");
  assert.equal(await old.channel.ask("disable"), "applied");
  await closeWorker(old);
  assert.equal(await processState(old.owner.pid), "gone");
  const before = await state(old.name);
  assert.equal(before["schemaVersion"], 1); assert.equal(before["released"], true); assert.equal(before["enabled"], false);
  assert.equal(object(before["head"])["generationId"], "B");

  const next = await restart(old);
  await next.channel.ask("existing"); const acquired = await state(next.name);
  const epoch = before["epoch"]; const revision = before["revision"];
  assert.ok(typeof epoch === "string" && typeof revision === "string");
  assert.notEqual(acquired["owner"], before["owner"]); assert.notEqual(acquired["processIdentity"], before["processIdentity"]);
  assert.deepEqual(acquired, { ...before, owner: acquired["owner"], processIdentity: acquired["processIdentity"], released: false,
    epoch: String(BigInt(epoch) + 1n), revision: String(BigInt(revision) + 1n) });
  assert.equal(object(await next.channel.ask("attach"))["status"], "disabled");
  assert.deepEqual(object(await next.channel.ask("inspect"))["prepared"], {});
  assert.deepEqual(await next.channel.ask("original", { attempt: "released-B" }), receipt);
  assert.equal(await next.channel.ask("enable"), "applied"); await next.channel.ask("attach");
  assert.equal((await next.channel.event())["generation"], "B");
  assert.deepEqual(await next.channel.ask("invoke", { text: "upgraded" }), { status: "returned", generationId: "B", value: "B:native-text:upgraded" });
  const stable = await state(next.name);
  const refused = object(await next.channel.ask("update", { attempt: "released-B", generation: "refused-reuse" }));
  assert.equal(object(refused["first"])["status"], "not-requested");
  await next.channel.ask("completion", { attempt: "released-B" });
  assert.equal(object(object(await next.channel.ask("inspect"))["prepared"])["refused-reuse"], undefined);
  assert.deepEqual(await state(next.name), stable);
  await next.channel.ask("reconcile");
  assert.equal(object(object(await next.channel.ask("update", { attempt: "candidate-C", generation: "C" }))["first"])["status"], "committed");
  assert.equal((await next.channel.event())["generation"], "C");
  assert.deepEqual(await next.channel.ask("original", { attempt: "released-B" }), receipt);
  assert.deepEqual(await next.channel.ask("invoke", { text: "fresh" }), { status: "returned", generationId: "C", value: "C:native-text:fresh" });
  const after = await state(next.name);
  assert.equal(after["schemaVersion"], 1);
  await closeWorker(next);
  rows.push({ name: "released-0.4-postgres-installation-upgrades-with-original-schema1-history",
    outcome: "passed", evidence: { previousPid: old.owner.pid, currentPid: next.owner.pid, before, acquired, receipt, refused, after } });
}

async function releasedReaderRefusal({ launch, restart, state, rows }: ReleasedVersionContext, previousScript: string, closeWorker: CloseWorker): Promise<void> {
  const current = await launch("released-reader-schema2", recentLimits);
  await current.channel.ask("create"); await current.channel.ask("attach");
  assert.equal((await current.channel.event())["generation"], "A");
  const intent = await issue(current.channel.ask, "schema2-receipt");
  assert.equal(object(object(await current.channel.ask("update", intent))["first"])["status"], "committed");
  assert.equal((await current.channel.event())["generation"], intent.generation);
  await current.channel.ask("completion", { attempt: intent.attempt });
  const receipt = await current.channel.ask("original", { attempt: intent.attempt });
  await closeWorker(current);
  const before = await state(current.name); assert.equal(before["schemaVersion"], 2);
  const old = await restart(current, previousScript);
  await assert.rejects(old.channel.ask("open"), /Unsupported durable authority schema/u);
  const afterRefusal = await state(current.name);
  assert.deepEqual(afterRefusal, before, "old reader must not change the newer installation");
  // The historical reader conservatively retains its claim after an uncertain open.
  // Join the actual rejected test process rather than inferring that its claim is free.
  await old.owner.close(); assert.equal(await processState(old.owner.pid), "gone");

  const next = await restart(current); await next.channel.ask("existing");
  const reopened = await state(next.name);
  for (const key of ["domainId", "incarnation", "intentNamespace", "history", "initial", "head", "candidate", "originals"]) {
    assert.deepEqual(reopened[key], before[key], key);
  }
  await next.channel.ask("attach"); assert.equal((await next.channel.event())["generation"], intent.generation);
  await assertRecentRecovered(next.channel.ask, reopened, "native-text:");
  assert.deepEqual(await next.channel.ask("original", { attempt: intent.attempt }), receipt);
  await closeWorker(next);
  rows.push({ name: "released-0.4-reader-refuses-schema2-without-mutation-and-current-host-recovers",
    outcome: "passed", evidence: { refusedPid: old.owner.pid, recoveredPid: next.owner.pid, before, afterRefusal, receipt, reopened } });
}

export async function runReleasedVersionCases(context: ReleasedVersionContext, previousScript: string, closeWorker: CloseWorker): Promise<void> {
  await releasedHostHandoff(context, previousScript, closeWorker);
  await releasedReaderRefusal(context, previousScript, closeWorker);
}
