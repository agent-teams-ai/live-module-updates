import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { Page } from "playwright";
import type { ManagementRequest } from "../qualification/postgres-authority/installed-contract.ts";
import type { InstalledCaseInputs } from "../qualification/postgres-authority/installed-lifecycle-cases.ts";
import { parseUpdatePreview } from "../qualification/postgres-authority/management.ts";
import { record, string } from "../qualification/postgres-authority/protocol.ts";
import { eventually, originalIntent, state, type Campaign, type HostClient } from "../qualification/postgres-authority/scenario-support.ts";
import { digest } from "./pack-operation.ts";
import { bootDesktopHost, closeDesktop, formatted, originalManagement, personalDraft, readUseful, reviewed,
  seedDesktop, startDesktop, unchangedData, type DesktopCampaign, type DesktopSession, type DesktopSetup } from "./desktop-support.ts";

/** Fixed synthetic documents only; no arbitrary script/asset delivery or network capability. */
async function guestDocuments(forbidden: ManagementRequest) {
  const script = 'const result=document.querySelector("#result");const observation=document.querySelector("#isolation");'
    + 'function probe(f){try{f();return "allowed"}catch(e){return e.name}}'
    + 'observation.textContent=JSON.stringify({bridge:typeof window.documentManagement,require:typeof window.require,process:typeof window.process,'
    + 'parentDom:probe(()=>parent.document.body),parentBridge:probe(()=>parent.documentManagement)});'
    + 'const channel=new MessageChannel();channel.port1.onmessage=e=>{result.textContent=JSON.stringify(e.data);result.dataset.state=e.data.status};'
    + 'function send(value){result.dataset.state="pending";channel.port1.postMessage(value)}'
    + 'document.querySelector("#read").onclick=()=>send({v:1,kind:"read"});'
    + 'document.querySelector("#forbidden").onclick=()=>send(' + JSON.stringify({ action: "manage", request: forbidden }).replaceAll("<", "\\u003c") + ');'
    + 'document.querySelector("#navigate").onclick=()=>location.assign("/replacement");'
    // file: targets require "*"; only the inert hello and a reply channel travel
    // this way. No privileged payload or authority is ever posted to "*".
    + 'parent.postMessage({v:1,kind:"connect"},"*",[channel.port2]);';
  const documents = new Map(["selected", "replacement"].map(name => ["/" + name,
    '<!doctype html><meta charset="utf-8"><body data-document="' + name + '">'
    + '<button id="read">Read</button><button id="forbidden">Unsupported</button><button id="navigate">Navigate</button>'
    + '<output id="isolation"></output><output id="result" data-state="pending"></output><script>' + script + '</script></body>']));
  const policy = "sandbox allow-scripts; default-src 'none'; script-src 'sha256-"
    + Buffer.from(digest(script), "hex").toString("base64") + "'; connect-src 'none'; form-action 'none'; base-uri 'none'";
  const served: string[] = [];
  const server = createServer((request, response) => {
    const path = request.url ?? ""; const body = request.method === "GET" ? documents.get(path) : undefined;
    if (body === undefined) { response.writeHead(404); response.end(); return; }
    served.push(path);
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": policy, "Cache-Control": "no-store" });
    response.end(body);
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => { server.removeListener("error", reject); resolve(); });
  });
  const address = server.address(); assert.ok(address !== null && typeof address !== "string");
  const origin = "http://127.0.0.1:" + address.port;
  return { selected: origin + "/selected", replacement: origin + "/replacement", policy,
    identities: Object.fromEntries([...documents].map(([path, body]) => [path, digest(body)])), served,
    close: () => new Promise<void>((resolve, reject) => {
      server.close(error => { if (error) { reject(error); } else { resolve(); } }); server.closeAllConnections();
    }) };
}

/** TEST-only trusted parent. The unchanged main/preload and Host remain the actual read receiver. */
async function mountGuest(page: Page, guestUrl: string) {
  return page.evaluateHandle(({ url }) => {
    const frame = document.createElement("iframe"); frame.id = "j2-desktop-guest"; frame.title = "Fixed synthetic custom view";
    frame.sandbox.add("allow-scripts");
    let channel: MessagePort | undefined; let bound = false; let disposed = false; let flight: Promise<null> | undefined;
    let reads = 0; let unsupported = 0; let rebindRefused = 0; let ownerRefused = 0; const failures: string[] = [];
    const kind = (value: unknown, expected: string): boolean => !disposed && typeof value === "object" && value !== null
      && !Array.isArray(value) && Object.keys(value).length === 2 && "v" in value && value.v === 1 && "kind" in value && value.kind === expected;
    const reply = (port: MessagePort, value: unknown) => { if (!disposed) { port.postMessage(value); } };
    function receive(message: MessageEvent<unknown>): void {
      const port = channel;
      if (disposed || port === undefined || message.currentTarget !== port) { return; }
      if (!kind(message.data, "read")) {
        unsupported += 1; reply(port, { status: "refused", reason: "unsupported" }); return;
      }
      if (flight !== undefined) { reply(port, { status: "refused", reason: "busy" }); return; }
      reads += 1;
      flight = window.documentManagement.request({ action: "invoke" }).then(value => {
        if (typeof value === "object" && value !== null && "status" in value && value.status === "returned"
          && "value" in value && typeof value.value === "string" && value.value.length <= 16384) {
          reply(port, { status: "read", value: value.value }); return null;
        }
        if (typeof value !== "object" || value === null || !("status" in value) || value.status !== "refused") {
          throw new Error("Unexpected actual Host result");
        }
        ownerRefused += 1; reply(port, { status: "refused", reason: "owner-refused" }); return null;
      }).catch((cause: unknown) => { failures.push(String(cause)); reply(port, { status: "failed" }); return null; })
        .finally(() => { flight = undefined; });
    }
    function connect(event: MessageEvent<unknown>): void {
      const port = event.ports[0];
      if (port === undefined || event.ports.length !== 1 || event.source !== frame.contentWindow || event.origin !== "null" || !kind(event.data, "connect")) {
        for (const candidate of event.ports) { candidate.close(); } return;
      }
      if (bound) {
        rebindRefused += 1; reply(port, { status: "refused", reason: "unbound-document" }); port.close(); return;
      }
      bound = true; channel = port;
      port.addEventListener("message", receive); port.start();
      reply(port, { status: "ready" });
    }
    window.addEventListener("message", connect);
    frame.src = url; document.body.append(frame);
    const inspect = async () => { await flight; return { reads, unsupported, rebindRefused, ownerRefused, failures: [...failures] }; };
    return { inspect, async close() {
      disposed = true; window.removeEventListener("message", connect);
      const originalPort = channel;
      if (originalPort !== undefined) { originalPort.removeEventListener("message", receive); originalPort.close(); }
      channel = undefined; frame.remove(); await flight;
      return { connected: frame.isConnected, channelReleased: originalPort !== undefined || !bound, pending: flight !== undefined, failures };
    } };
  }, { url: guestUrl });
}

async function withGuest<T>(page: Page, url: string, run: (view: ReturnType<Page["frameLocator"]>,
  inspect: () => Promise<{ reads: number; unsupported: number; rebindRefused: number; ownerRefused: number; failures: string[] }>) => Promise<T>): Promise<T> {
  const handle = await mountGuest(page, url); const failures: unknown[] = []; let outcome: { value: T } | undefined;
  try {
    const view = page.frameLocator("#j2-desktop-guest");
    await view.locator('body[data-document="selected"]').waitFor();
    await view.locator('#result[data-state="ready"]').waitFor();
    assert.deepEqual(JSON.parse(string(await view.locator("#isolation").textContent())), {
      bridge: "undefined", require: "undefined", process: "undefined", parentDom: "SecurityError", parentBridge: "SecurityError",
    }, "guest must have no native or trusted parent bridge");
    outcome = { value: await run(view, () => handle.evaluate(value => value.inspect())) };
  } catch (cause) { failures.push(cause); }
  try {
    assert.deepEqual(await handle.evaluate(value => value.close()), {
      connected: false, channelReleased: true, pending: false, failures: [],
    });
  } catch (cause) { failures.push(cause); }
  try { await handle.dispose(); } catch (cause) { failures.push(cause); }
  if (failures.length > 0) { throw new AggregateError(failures, "guest scenario and original cleanup failed"); }
  assert.ok(outcome !== undefined); return outcome.value;
}
type GuestView = ReturnType<Page["frameLocator"]>;
async function result(view: GuestView, status: string) {
  return record(JSON.parse(string(await view.locator('#result[data-state="' + status + '"]').textContent())));
}
async function readGuest(view: GuestView, expected: string): Promise<void> {
  await view.locator("#read").click(); assert.deepEqual(await result(view, "read"), { status: "read", value: expected });
}

async function exerciseGuest(options: {
  readonly campaign: Campaign; readonly setup: DesktopSetup; readonly owner: HostClient; readonly page: Page;
  readonly input: InstalledCaseInputs; readonly documents: Awaited<ReturnType<typeof guestDocuments>>; readonly forbidden: ManagementRequest;
}) {
  const { campaign, setup, owner, page, input, documents, forbidden } = options;
  await readUseful(page, formatted(input, "plain")); await page.getByLabel("Draft notes", { exact: true }).fill(personalDraft);
  const first = await withGuest(page, documents.selected, async (view, inspect) => {
    await readGuest(view, formatted(input, "plain"));
    const before = await owner.call("installed");
    await view.locator("#forbidden").click();
    assert.deepEqual(await result(view, "refused"), { status: "refused", reason: "unsupported" });
    assert.equal((await state(campaign.connection, setup.domain)).enabled, true);
    assert.equal(await originalIntent(campaign.connection, setup.domain, forbidden.attemptId), null);
    assert.deepEqual(await owner.call("installed"), before);
    const preview = parseUpdatePreview((await reviewed(page, "B"))["preview"]);
    await page.getByRole("button", { name: "Apply reviewed update", exact: true }).click();
    await eventually("custom view sees actual B publication", () => owner.call("management-view"), value =>
      record(record(record(value)["canonical"])["head"])["generationId"] === "B" && record(record(value)["visibility"])["current"] === true);
    await readGuest(view, formatted(input, "marked")); await unchangedData(setup, page);
    const original = await originalIntent(campaign.connection, setup.domain, preview.request.attemptId); assert.ok(original);
    await view.locator("#navigate").click(); await view.locator('body[data-document="replacement"]').waitFor();
    assert.deepEqual(await result(view, "refused"), { status: "refused", reason: "unbound-document" });
    assert.equal((await state(campaign.connection, setup.domain)).enabled, true, "navigation refusal must not be a disabled-owner false positive");
    const counters = await inspect(); assert.deepEqual(counters, { reads: 2, unsupported: 1, rebindRefused: 1, ownerRefused: 0, failures: [] });
    return { preview, originalReceiptSha256: digest(JSON.stringify(original["receipt"])), counters };
  });
  const second = await withGuest(page, documents.selected, async (view, inspect) => {
    await readGuest(view, formatted(input, "marked"));
    const disable = await originalManagement(owner, "guest-owner-disable", { action: "disable" });
    assert.equal(record(await owner.call("manage", { request: disable }))["status"], "applied");
    assert.equal((await state(campaign.connection, setup.domain)).enabled, false);
    await view.locator("#read").click();
    assert.deepEqual(await result(view, "refused"), { status: "refused", reason: "owner-refused" });
    const counters = await inspect(); assert.deepEqual(counters, { reads: 2, unsupported: 0, rebindRefused: 0, ownerRefused: 1, failures: [] });
    return { disable, counters };
  });
  await unchangedData(setup, page);
  const preserved = await originalIntent(campaign.connection, setup.domain, first.preview.request.attemptId); assert.ok(preserved);
  assert.equal(digest(JSON.stringify(preserved["receipt"])), first.originalReceiptSha256);
  assert.equal(await originalIntent(campaign.connection, setup.domain, forbidden.attemptId), null);
  return { first, second, originalReceiptPreserved: true, userDataUnchanged: true, viewCleanupObserved: true };
}

/** Separate staged TEST shell; tracked J0 HTML and the original native IPC policy are unchanged. */
export async function desktopCustomView(campaign: Campaign, native: DesktopCampaign, input: InstalledCaseInputs): Promise<unknown> {
  const original = await readFile(native.fixture.index);
  const setup = await seedDesktop(campaign, native, input, "desktop-custom-view");
  const owner = await bootDesktopHost(campaign, setup);
  let documents: Awaited<ReturnType<typeof guestDocuments>> | undefined; let session: DesktopSession | undefined;
  let evidence: unknown; const failures: unknown[] = [];
  try {
    const forbidden = await originalManagement(owner, "guest-forbidden-disable", { action: "disable" });
    documents = await guestDocuments(forbidden);
    const source = original.toString("utf8"); const anchor = "frame-src 'none'";
    assert.equal(source.split(anchor).length, 2, "one explicit J0 frame policy");
    const staged = source.replace(anchor, "frame-src " + documents.selected + " " + documents.replacement);
    await writeFile(native.fixture.index, staged);
    const started = await startDesktop(native, setup); session = started.session;
    const observed = await exerciseGuest({ campaign, setup, owner, page: started.page, input, documents, forbidden });
    assert.ok(documents.served.includes("/selected") && documents.served.includes("/replacement"), "actual fixed document loads");
    evidence = { ...observed, originalIndexSha256: digest(original), stagedIndexSha256: digest(staged),
      childPolicy: documents.policy, documents: documents.identities, served: [...documents.served], forbidden };
  } catch (cause) { failures.push(cause); }
  for (const cleanup of [
    async () => { if (session) { await closeDesktop(session); } },
    async () => { await owner.finish(); },
    async () => { await documents?.close(); },
    async () => { await writeFile(native.fixture.index, original); assert.deepEqual(await readFile(native.fixture.index), original); },
  ]) { try { await cleanup(); } catch (cause) { failures.push(cause); } }
  if (failures.length > 0) { throw new AggregateError(failures, "native custom view and original cleanup"); }
  return { evidence, exactJ0IndexRestored: true };
}
