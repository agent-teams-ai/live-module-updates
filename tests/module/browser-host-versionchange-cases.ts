import assert from "node:assert/strict";
import type { BrowserHostEnvironment } from "./browser-host-fixture.ts";
import { object } from "./pack-operation.ts";
import {
  attach, call, closed, committed, domain, heldLocks, host, keep, observe, open, refused, reply, row, update, useful,
  waitBarrier, waitCounter, type Row,
} from "./browser-host-commands.ts";

export async function lateAcquisitionVersionChange(environment: BrowserHostEnvironment): Promise<Row> {
  const page = await environment.page(); const successor = await environment.page();
  await call(page, { command: "store", database: "late-acquisition", persistence: "best-effort" });
  await call(page, { command: "fault", fault: "hold-write-complete" });
  const opening = keep(reply(page, { command: "create", ...domain("document") }));
  let settled = false;
  void opening.then(() => { settled = true; return; }, () => { settled = true; return; });
  const pending = await waitBarrier(page);
  const native = object(await call(page, { command: "native-record", domain: "document" }));
  assert.equal(object(native["head"])["generationId"], "A"); assert.deepEqual(native["originals"], []);
  const claimed = heldLocks(await call(successor, { command: "native-locks" })); assert.equal(claimed.length, 1);
  assert.equal(settled, false);
  assert.deepEqual(await call(page, { command: "upgrade", abort: true }), { aborted: true });
  await refused(page, { command: "create", ...domain("new") }, "storage-unavailable");
  await refused(page, { command: "close-store" });
  assert.equal(settled, false, "connection loss must retain the original acquisition until its actual completion is delivered");
  assert.deepEqual(heldLocks(await call(successor, { command: "native-locks" })), claimed);
  assert.deepEqual(await call(page, { command: "native-record", domain: "document" }), native);
  await call(page, { command: "release-completion" }); const rejected = await opening;
  assert.equal(rejected["ok"], false); assert.equal(object(rejected["error"])["code"], "storage-unavailable");
  const after = await observe(page);
  assert.equal(after["host"], undefined); assert.equal(after["runtime"], undefined);
  assert.deepEqual(after["captures"], {}); assert.deepEqual(after["prepared"], {});
  assert.equal(object(after["faults"])["captured"], 1);
  assert.deepEqual(heldLocks(await call(successor, { command: "native-locks" })), []);
  await call(page, { command: "close-store" });
  const reopened = await open(successor, "late-acquisition", "document", true);
  assert.notEqual(reopened["ownerEpoch"], native["epoch"]);
  const retained = object(await call(successor, { command: "native-record" }));
  for (const field of ["domainId", "incarnation", "initial", "history", "candidate", "head", "originals"]) {
    assert.deepEqual(retained[field], native[field], "late acquisition changed retained " + field);
  }
  await attach(successor); await useful(successor, "A"); await closed(successor);
  await environment.closePage(page); await environment.closePage(successor);
  return row("versionchange-refuses-late-acquisition-without-losing-created-history", { pending, native, claimed, rejected, after, reopened, retained });
}

export async function lateAttachmentVersionChange(environment: BrowserHostEnvironment): Promise<Row> {
  const page = await environment.page(); const successor = await environment.page();
  await open(page, "late-attachment", "document");
  await call(page, { command: "hold-prepare", generation: "A" });
  await call(page, { command: "cleanup-debt", generation: "A", value: true });
  const attaching = keep(reply(page, { command: "attach" }));
  let settled = false;
  void attaching.then(() => { settled = true; return; }, () => { settled = true; return; });
  await waitCounter(page, "prepared", "A");
  const native = await call(page, { command: "native-record" });
  const claimed = heldLocks(await call(successor, { command: "native-locks" })); assert.equal(claimed.length, 1);
  assert.deepEqual(object(await call(page, { command: "ping" }))["delivered"], ["A"]);
  assert.deepEqual(await call(page, { command: "upgrade", abort: true }), { aborted: true });
  const sealed = await host(page); assert.equal(sealed["sealed"], true); assert.equal(sealed["serving"], false);
  assert.equal(settled, false); await refused(page, { command: "attach" });
  await refused(page, { command: "create", ...domain("new") }, "storage-unavailable");
  await call(page, { command: "release-prepare", generation: "A" }); const rejected = await attaching;
  assert.equal(rejected["ok"], false);
  assert.equal(object(rejected["error"])["message"], "Committed generation reconstruction or attachment failed");
  assert.equal(object(object(rejected["error"])["cause"])["message"], "The Host is not ready for admission");
  const after = await observe(page);
  assert.equal(after["runtime"], undefined); assert.deepEqual(after["captures"], { A: 1 });
  assert.deepEqual(after["prepared"], { A: 1 }); assert.deepEqual(after["released"], {});
  assert.deepEqual(await call(page, { command: "native-record" }), native);
  const debt = object(await call(page, { command: "close" }));
  assert.equal(debt["complete"], false); assert.equal(debt["runtimeReleased"], true); assert.equal(debt["bootstrapReleased"], false);
  assert.deepEqual(heldLocks(await call(successor, { command: "native-locks" })), claimed);
  assert.deepEqual(object(await call(page, { command: "ping" }))["delivered"], ["A"]);
  await call(successor, { command: "store", database: "late-attachment", persistence: "best-effort" });
  await refused(successor, { command: "existing", ...domain("document") }, "domain-busy");
  await refused(page, { command: "close-store" });
  await call(page, { command: "cleanup-debt", generation: "A", value: false });
  const released = object(await call(page, { command: "retry" }));
  assert.equal(released["complete"], true); assert.equal(released["bootstrapReleased"], true);
  assert.deepEqual((await observe(page))["released"], { A: 1 });
  assert.deepEqual(object(await call(page, { command: "ping" }))["delivered"], []);
  assert.deepEqual(heldLocks(await call(successor, { command: "native-locks" })), []);
  const reopened = await call(successor, { command: "existing", ...domain("document") });
  await attach(successor); await useful(successor, "A"); await closed(successor);
  await call(page, { command: "close-store" }); await environment.closePage(page); await environment.closePage(successor);
  return row("versionchange-refuses-late-attachment-and-retains-bootstrap-custody", { native, claimed, sealed, rejected, after, debt, released, reopened });
}

export async function sharedStoreVersionChange(environment: BrowserHostEnvironment): Promise<Row> {
  const page = await environment.page(); const successor = await environment.page();
  await open(page, "shared-store-change", "left"); await attach(page);
  committed(await update(page, "to-B", "B")); await useful(page, "B"); await waitCounter(page, "released", "A");
  const original = await call(page, { command: "remember", attempt: "to-B" });
  assert.equal(object(await call(page, { command: "create-sibling", ...domain("right"), initial: "S" }))["status"], "attached");
  const siblingResult = object(await call(page, { command: "invoke-sibling", text: "useful" }));
  assert.equal(siblingResult["status"], "returned"); assert.equal(siblingResult["value"], "S:useful");
  const native = await call(page, { command: "native-record" });
  const siblingNative = await call(page, { command: "native-record", domain: "right" });
  const claimed = heldLocks(await call(successor, { command: "native-locks" })); assert.equal(claimed.length, 2);
  await call(page, { command: "cleanup-debt", generation: "B", value: true });
  assert.deepEqual(await call(page, { command: "upgrade", abort: true }), { aborted: true });
  const sealed = await observe(page);
  for (const field of ["host", "siblingHost"]) {
    assert.equal(object(sealed[field])["sealed"], true); assert.equal(object(sealed[field])["serving"], false);
  }
  for (const command of ["invoke", "invoke-sibling"]) {
    assert.equal(object(await call(page, { command, text: "sealed" }))["reason"], "authority-unavailable");
  }
  await refused(page, { command: "create", ...domain("new") }, "storage-unavailable");
  assert.deepEqual(await call(page, { command: "native-record" }), native);
  assert.deepEqual(await call(page, { command: "native-record", domain: "right" }), siblingNative);
  assert.deepEqual(await call(page, { command: "original", attempt: "to-B" }), original);
  assert.deepEqual(await call(page, { command: "remembered" }), original);
  assert.deepEqual(heldLocks(await call(successor, { command: "native-locks" })), claimed);
  await call(successor, { command: "store", database: "shared-store-change", persistence: "best-effort" });
  for (const name of ["left", "right"]) { await refused(successor, { command: "existing", ...domain(name) }, "domain-busy"); }
  const debt = object(await call(page, { command: "close" }));
  assert.equal(debt["complete"], false); assert.equal(debt["runtimeReleased"], false);
  const siblingClosed = object(await call(page, { command: "close-sibling" })); assert.equal(siblingClosed["complete"], true);
  const retainedClaim = heldLocks(await call(successor, { command: "native-locks" })); assert.equal(retainedClaim.length, 1);
  assert.ok(retainedClaim.every(name => claimed.includes(name)));
  assert.deepEqual(object(await call(page, { command: "ping" }))["delivered"], ["B"]);
  assert.deepEqual((await observe(page))["released"], { A: 1, S: 1 });
  await refused(successor, { command: "existing", ...domain("left") }, "domain-busy");
  await refused(page, { command: "close-store" });
  await call(successor, { command: "existing", ...domain("right"), initial: "S" }); await attach(successor); await useful(successor, "S");
  await closed(successor);
  await call(page, { command: "cleanup-debt", generation: "B", value: false });
  const released = object(await call(page, { command: "retry" })); assert.equal(released["complete"], true);
  assert.deepEqual((await observe(page))["released"], { A: 1, S: 1, B: 1 });
  assert.deepEqual(object(await call(page, { command: "ping" }))["delivered"], []);
  assert.deepEqual(heldLocks(await call(successor, { command: "native-locks" })), []);
  await call(page, { command: "close-store" }); await environment.closePage(page); await environment.closePage(successor);
  return row("versionchange-seals-all-sessions-sharing-one-store", { claimed, native, siblingNative, original, sealed, debt, siblingClosed, retainedClaim, released });
}

