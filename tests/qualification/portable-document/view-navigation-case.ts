import assert from "node:assert/strict";
import type { Page } from "playwright";

export type NavigationMode = "source-only" | "document-channel";
interface Provider {
  readonly implementationId: string;
  readonly create: () => { readonly title: (revision: number) => string; readonly body: (text: string) => string };
}
const prefix = "/j2b/";

/** Exact fixed TEST assets, served by the existing loopback HTTP owner. */
export function navigationDocument(path: string, origin: string): string | undefined {
  const match = /^\/j2b\/(source-only|document-channel)\/(selected|replacement)$/u.exec(path);
  if (!match) return undefined;
  const mode = match[1]; const replacement = match[2] === "replacement";
  const config = JSON.stringify({ origin, guarded: mode === "document-channel", replacement,
    successor: prefix + mode + "/replacement" });
  return '<!doctype html><meta charset="utf-8">'
    + '<button id="export">Export</button><button id="connect">Connect</button><button id="navigate">Navigate</button>'
    + '<output id="result" data-state="idle">idle</output>'
    + '<script>const cfg=' + config + ';'
    + 'const out=document.getElementById("result");let persistent;'
    + 'function receive(event){out.textContent=JSON.stringify(event.data);out.dataset.state=event.data.status}'
    + 'function open(kind,keep=false){out.dataset.state="pending";const c=new MessageChannel();'
    + 'c.port1.onmessage=event=>{receive(event);if(!keep)c.port1.close()};'
    + 'parent.postMessage({v:1,kind},cfg.origin,[c.port2]);return c.port1}'
    + 'if(cfg.guarded&&!cfg.replacement)persistent=open("connect",true);'
    + 'document.getElementById("export").onclick=()=>{out.dataset.state="pending";'
    + 'if(persistent)persistent.postMessage({v:1,kind:"export"});else open("export")};'
    + 'document.getElementById("connect").onclick=()=>open("connect");'
    + 'document.getElementById("navigate").onclick=()=>location.assign(cfg.successor);'
    + 'document.body.dataset.document=cfg.replacement?"replacement":"selected";</script>';
}

/** Fixed-document navigation witness, not an arbitrary guest bootstrap or sandbox SDK. */
export async function viewNavigationCase(page: Page, paths: { readonly hostPath: string; readonly adapterPath: string },
  mode: NavigationMode): Promise<unknown[]> {
  const control = await page.evaluateHandle(async ({ hostPath, adapterPath, mode }) => {
    const host: { openBrowserModularHost: (provider: Provider) => Promise<{
      current(): { edit(revision: number, text: string): unknown; publish(): Promise<unknown>; pending(): number };
      dispose(): Promise<void>; readonly stateKey: string; readonly exportsKey: string;
    }> } = await import(hostPath);
    const providers: { plainFormatProvider: Provider } = await import(adapterPath);
    const owner = await host.openBrowserModularHost(providers.plainFormatProvider);
    const session = owner.current();
    const edit = session.edit(0, "reviewed draft");
    const frame = document.createElement("iframe");
    frame.id = "navigation-view"; frame.title = "Fixed synthetic navigation view";
    frame.sandbox.add("allow-scripts");
    document.body.append(frame);
    const original = frame.contentWindow;
    let channel: MessagePort | undefined;
    let bound = false;
    let flight: Promise<void> | undefined;
    let active = true;
    let refused = 0;
    const observations: { kind: string; sameSource: boolean; origin: string }[] = [];
    const failures: string[] = [];
    const readKind = (value: unknown): string | undefined => {
      if (typeof value !== "object" || value === null || Array.isArray(value) || Object.keys(value).length !== 2
        || !("v" in value) || value.v !== 1 || !("kind" in value) || typeof value.kind !== "string") return undefined;
      return value.kind;
    };
    const refusal = { status: "rejected", reason: "unbound-document" };
    const reply = (port: MessagePort, result: unknown, oneShot: boolean) => {
      try { port.postMessage(result); } finally { if (oneShot) port.close(); }
    };
    function dispatch(port: MessagePort, oneShot: boolean): void {
      if (!active || session !== owner.current() || flight) {
        reply(port, refusal, oneShot); return;
      }
      flight = session.publish().then(result => {
        if (active) reply(port, result, oneShot);
      }).catch((cause: unknown) => { failures.push(String(cause)); }).finally(() => {
        if (oneShot) port.close();
        flight = undefined;
      });
    }
    const onMessage = (event: MessageEvent<unknown>) => {
      const port = event.ports[0]; const kind = readKind(event.data);
      const sameSource = original !== null && event.source === original && event.source === frame.contentWindow;
      if (!port || event.ports.length !== 1 || !sameSource || event.origin !== "null" || kind === undefined) {
        for (const candidate of event.ports) candidate.close();
        return;
      }
      observations.push({ kind, sameSource, origin: event.origin });
      if (mode === "source-only" && kind === "export") { dispatch(port, true); return; }
      if (mode === "document-channel" && !bound && kind === "connect") {
        // Trust only this fixture's controlled initial bootstrap. Never rebind
        // automatically when the same browsing context loads another document.
        bound = true; channel = port;
        port.onmessage = (message: MessageEvent<unknown>) => {
          if (active && channel === port && readKind(message.data) === "export") dispatch(port, false);
        };
        reply(port, { status: "ready" }, false);
        return;
      }
      refused += 1; reply(port, refusal, true);
    };
    window.addEventListener("message", onMessage);
    frame.src = "/j2b/" + mode + "/selected";
    return {
      edit,
      async inspect() {
        await flight;
        return { state: JSON.parse(localStorage.getItem(owner.stateKey) ?? "null") as unknown,
          receipts: JSON.parse(localStorage.getItem(owner.exportsKey) ?? "null") as unknown,
          pending: session.pending(), observations: [...observations], refused, bound, failures: [...failures] };
      },
      async dispose() {
        active = false; window.removeEventListener("message", onMessage);
        channel?.close(); await flight; frame.remove(); await owner.dispose();
        return { frameRemoved: !frame.isConnected, stateReleased: localStorage.getItem(owner.stateKey) === null,
          receiptsReleased: localStorage.getItem(owner.exportsKey) === null, pending: session.pending(), failures };
      },
    };
  }, { ...paths, mode });
  const values: unknown[] = [];
  const view = page.frameLocator("#navigation-view");
  const result = async (status: string): Promise<unknown> =>
    JSON.parse(await view.locator('#result[data-state="' + status + '"]').innerText()) as unknown;
  try {
    values.push(await control.evaluate(c => c.edit));
    await view.locator('body[data-document="selected"]').waitFor();
    if (mode === "document-channel") await result("ready");
    await view.locator("#export").click();
    values.push(await result("published"), await control.evaluate(c => c.inspect()));
    const successor = "/j2b/" + mode + "/replacement";
    const response = page.waitForResponse(item => new URL(item.url()).pathname === successor && item.status() === 200);
    await view.locator("#navigate").click(); await response;
    await view.locator('body[data-document="replacement"]').waitFor();
    await view.locator("#export").click();
    values.push(await result(mode === "source-only" ? "published" : "rejected"));
    if (mode === "document-channel") {
      await view.locator("#connect").click(); values.push(await result("rejected"));
    }
    values.push(await control.evaluate(c => c.inspect()));
    return values;
  } finally {
    try {
      const cleanup = await control.evaluate(c => c.dispose());
      assert.deepEqual(cleanup, { frameRemoved: true, stateReleased: true, receiptsReleased: true, pending: 0, failures: [] });
      values.push(cleanup);
    } finally { await control.dispose(); }
  }
}

export function assertViewNavigation(values: unknown[], mode: NavigationMode): void {
  const draft = { revision: 1, text: "reviewed draft" };
  const receipt = { revision: 1, content: "Document r1\nreviewed draft" };
  const published = { status: "published", ...receipt };
  const refused = { status: "rejected", reason: "unbound-document" };
  const observed = (kind: string) => ({ kind, sameSource: true, origin: "null" });
  const guarded = mode === "document-channel";
  const initial = observed(guarded ? "connect" : "export");
  const state = (receipts: unknown[], observations: unknown[], rejected: number) =>
    ({ state: draft, receipts, pending: 0, observations, refused: rejected, bound: guarded, failures: [] });
  const cleanup = { frameRemoved: true, stateReleased: true, receiptsReleased: true, pending: 0, failures: [] };
  assert.deepEqual(values, [
    { status: "saved", snapshot: draft }, published, state([receipt], [initial], 0),
    ...(guarded ? [refused, refused, state([receipt], [initial, observed("export"), observed("connect")], 2)]
      : [published, state([receipt, receipt], [initial, observed("export")], 0)]),
    cleanup,
  ], "navigation witness must preserve WindowProxy and discriminate a new document's actual receipt");
}
