import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { chromium, type Page } from "playwright";
import { connectBrowserHost, prepareBrowserHostFixture } from "./browser-host-fixture.ts";
import { attach, call, closed, committed, domain, eventually, host, open, refused, update } from "./browser-host-commands.ts";
import { object } from "./pack-operation.ts";

async function project(page: Page, command: string, fields: Readonly<Record<string, unknown>> = {}) {
  return await page.evaluate(async input => {
    const exposed: unknown = Reflect.get(globalThis, "lmuProjectionCommand");
    if (typeof exposed !== "function") { throw new Error("Installed state-sync observer is absent"); }
    return await (exposed as (input: Readonly<Record<string, unknown>>) => Promise<unknown>)(input);
  }, { command, ...fields });
}

async function assertReadRecovery(page: Page, initial: Record<string, unknown>) {
  await project(page, "fail-next-read");
  await assert.rejects(project(page, "refresh"), /injected projection read failure/u);
  const failed = object(await project(page, "status"));
  assert.equal(failed["unavailable"], true);
  assert.equal(failed["applied"], initial["applied"]);
  assert.deepEqual(failed["status"], initial["status"]);
  const recovered = object(await project(page, "refresh"));
  assert.equal(recovered["unavailable"], false);
  assert.equal(recovered["applied"], initial["applied"]);
  assert.deepEqual(recovered["status"], initial["status"]);
  return { failed, recovered };
}

async function assertApplyRecovery(page: Page, previous: Record<string, unknown>, expected: Record<string, unknown>) {
  await project(page, "fail-next-apply");
  await assert.rejects(project(page, "refresh"), /injected projection apply failure/u);
  const failed = object(await project(page, "status"));
  assert.equal(failed["unavailable"], true);
  assert.equal(failed["applied"], previous["applied"]);
  assert.deepEqual(failed["status"], previous["status"]);
  const recovered = object(await project(page, "refresh"));
  assert.equal(recovered["unavailable"], false);
  assert.equal(recovered["applied"], Number(previous["applied"]) + 1);
  assert.equal(object(recovered["status"])["revision"], expected["revision"]);
  assert.equal(object(recovered["status"])["enabled"], true);
  return { failed, recovered };
}

async function assertStopDrain(owner: Page, observer: Page, topic: string, phase: "read" | "apply") {
  const previous = object(await project(observer, "status"));
  await call(owner, { command: "disable" });
  await project(observer, "hold-next", { phase });
  const refreshing = project(observer, "refresh").then(
    value => ({ status: "returned", value }), (cause: unknown) => ({ status: "failed", cause: String(cause) }));
  let stopping: Promise<unknown> | undefined;
  try {
    await eventually(() => project(observer, "lifecycle"), value => object(value)["entered"] === true);
    stopping = project(observer, "stop");
    void stopping.catch(() => undefined);
    const closing = object(await eventually(() => project(observer, "lifecycle"), value => object(value)["stopping"] === true));
    assert.equal(closing["stopped"], false, "stop acknowledged while old callback still owns its work");
    await call(owner, { command: "enable" });
    const latest = await host(owner);
    if (phase === "read") { await project(observer, "fail-next-read"); }
    await project(observer, "release");
    const outcome = await refreshing;
    assert.equal(outcome.status, phase === "read" ? "failed" : "returned");
    await stopping;
    assert.equal(object(await project(observer, "lifecycle"))["stopped"], true);
    const settled = object(await project(observer, "status"));
    assert.equal(settled["applied"], Number(previous["applied"]) + (phase === "apply" ? 1 : 0));
    assert.equal(settled["unavailable"], false, "stopped read errors must not change projection health");
    const replacement = object(await project(observer, "start", { database: "projection", domain: "document", incarnation: "incarnation/1", topic }));
    assert.equal(object(replacement["status"])["revision"], latest["revision"]);
    assert.equal(object(replacement["status"])["enabled"], true);
    assert.deepEqual(await project(observer, "refresh"), replacement);
    return { phase, closing, settled, replacement };
  } finally {
    await project(observer, "release");
    await refreshing;
    await stopping;
  }
}

await test("installed state-sync observes native LMU state in another tab without acquiring a runtime", { timeout: 180_000 }, async () => {
  const fixture = await prepareBrowserHostFixture("browser-host-projection");
  try {
    const browser = await chromium.launch({ headless: true, channel: "chromium" });
    try {
      const environment = await connectBrowserHost(await browser.newContext(), fixture);
      const topic = "lmu/projection/incarnation/1/document";
      const owner = await environment.page(); const observer = await environment.page();
      try {
        await open(owner, "projection", "document"); await attach(owner);
        const initial = object(await project(observer, "start", { database: "projection", domain: "document", incarnation: "incarnation/1", topic }));
        assert.equal(object(object(initial["status"])["head"])["generationId"], "A");
        assert.equal(initial["applied"], 1);
        assert.equal(initial["unavailable"], false);
        const readRecovery = await assertReadRecovery(observer, initial);
        await call(observer, { command: "store", database: "projection", persistence: "best-effort" });
        await refused(observer, { command: "existing", ...domain("document") }, "domain-busy");
        await call(observer, { command: "close-store" });
        const updated = await update(owner, "to-B", "B"); committed(updated);
        await call(owner, { command: "completion", attempt: "to-B" });
        const committedStatus = await host(owner);
        await project(owner, "broadcast", { topic, revision: committedStatus["revision"], data: { bogus: true } });
        const current = object(await eventually(() => project(observer, "status"), value =>
          object(object(object(value)["status"])["head"])["generationId"] === "B"));
        assert.equal(object(current["status"])["revision"], committedStatus["revision"]);
        assert.equal(current["applied"], 2);
        await project(owner, "broadcast", { topic, revision: committedStatus["revision"] });
        await call(owner, { command: "disable" });
        const disabledStatus = await host(owner);
        await project(owner, "broadcast", { topic, revision: disabledStatus["revision"] });
        const disabled = object(await eventually(() => project(observer, "status"), value => object(object(value)["status"])["enabled"] === false));
        assert.equal(object(disabled["status"])["revision"], disabledStatus["revision"]);
        assert.equal(disabled["applied"], 3);
        await call(owner, { command: "enable" });
        // A missed notification is repaired by refresh, even if asynchronous application first rejects.
        const applyRecovery = await assertApplyRecovery(observer, disabled, await host(owner));
        const refreshed = applyRecovery.recovered;
        const applyDrain = await assertStopDrain(owner, observer, topic, "apply");
        const readDrain = await assertStopDrain(owner, observer, topic, "read");
        await project(observer, "stop");
        const modules = await environment.report();
        await closed(owner);
        await writeFile(join(fixture.destination, "native-results.json"), JSON.stringify({ ...fixture.identities, complete: true,
          initial, readRecovery, current, disabled, applyRecovery, refreshed, applyDrain, readDrain, modules, stateSyncVersion: "1.1.0" }, null, 2) + "\n");
      } finally { await environment.close(); }
    } finally { await browser.close(); }
  } finally { await fixture.close(); }
});
