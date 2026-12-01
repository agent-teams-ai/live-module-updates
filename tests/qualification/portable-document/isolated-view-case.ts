import assert from "node:assert/strict";
import type { Page } from "playwright";

interface Session {
  edit(revision: number, text: string): unknown;
  publish(): Promise<unknown>;
  pending(): number;
}
interface Provider {
  readonly implementationId: string;
  readonly create: () => { readonly title: (revision: number) => string; readonly body: (text: string) => string };
}
interface WaitHook { readonly wait: () => Promise<"ready"> }

/** TEST-only opaque-origin view; the installed document Host owns effects and receipts. */
export async function isolatedViewCase(page: Page, paths: { readonly hostPath: string; readonly adapterPath: string },
  omitSourceFence: boolean): Promise<unknown[]> {
  const control = await page.evaluateHandle(async ({ hostPath, adapterPath, omitSourceFence }) => {
    const host: {
      openBrowserModularHost: (provider: Provider, hooks: WaitHook) => Promise<{
        current(): Session; restart(provider: Provider, hooks: WaitHook): Promise<{ readonly status: string }>;
        revoke(): void; dispose(): Promise<void>; readonly stateKey: string; readonly exportsKey: string;
      }>;
    } = await import(hostPath);
    const providers: { plainFormatProvider: Provider; markedFormatProvider: Provider } = await import(adapterPath);
    let held: ReturnType<typeof Promise.withResolvers<void>> | undefined;
    let entered = Promise.withResolvers<void>();
    const hooks: WaitHook = { wait: async () => {
      const original = held;
      if (original) { entered.resolve(); await original.promise; }
      return "ready";
    } };
    const owner = await host.openBrowserModularHost(providers.plainFormatProvider, hooks);
    const edit = owner.current().edit(0, "reviewed draft");
    interface View {
      readonly frame: HTMLIFrameElement;
      readonly session: Session;
      port: MessagePort | undefined;
      flight: Promise<void> | undefined;
    }
    const views: View[] = [];
    let current: View | undefined;
    let granted = true;
    let settled = 0;
    let changed = Promise.withResolvers<void>();
    let rejectedSource = 0;
    let rejectedPayload = 0;
    let refusedGrant = 0;
    let admitted = 0;
    let droppedReplies = 0;
    const failures: string[] = [];
    const finished = () => { settled += 1; changed.resolve(); changed = Promise.withResolvers<void>(); };
    const send = (port: MessagePort, result: unknown) => {
      try { port.postMessage(result); }
      finally { port.close(); }
    };
    const onMessage = (event: MessageEvent<unknown>) => {
      if (event.ports.length === 0) return;
      const view = current;
      if (!view || event.origin !== "null" || (!omitSourceFence && event.source !== view.frame.contentWindow)) {
        for (const port of event.ports) port.close();
        rejectedSource += 1; finished(); return;
      }
      const port = event.ports[0];
      const data = event.data;
      if (!port || event.ports.length !== 1 || typeof data !== "object" || data === null
        || Array.isArray(data) || Object.keys(data).length !== 2 || !("v" in data) || data.v !== 1
        || !("kind" in data) || data.kind !== "export") {
        if (port && event.ports.length === 1) send(port, { status: "rejected", reason: "unsupported" });
        else for (const candidate of event.ports) candidate.close();
        rejectedPayload += 1; finished(); return;
      }
      if (!granted || view.session !== owner.current()) {
        send(port, { status: "rejected", reason: "denied" }); refusedGrant += 1; finished(); return;
      }
      if (view.flight) { send(port, { status: "rejected", reason: "busy" }); finished(); return; }
      view.port = port;
      admitted += 1;
      // Retiring the reply observer neither cancels nor repeats the original work.
      view.flight = view.session.publish().then(result => {
        if (current === view && view.port === port) send(port, result);
        else droppedReplies += 1;
      }).catch((cause: unknown) => { failures.push(String(cause)); }).finally(() => {
        port.close(); view.port = undefined; view.flight = undefined; finished();
      });
    };
    window.addEventListener("message", onMessage);
    function mount(id: string, active: boolean): void {
      if (views.length >= 3 || (active && current)) throw new Error("fixture view capacity");
      const frame = document.createElement("iframe");
      frame.id = id; frame.title = id;
      frame.sandbox.add("allow-scripts");
      // Fixed synthetic content only. Child transfers a reply port to the exact
      // Host origin; Host never posts data to an opaque origin using a wildcard.
      frame.srcdoc = '<!doctype html><meta charset="utf-8">'
        + '<meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; script-src &#39;unsafe-inline&#39;; connect-src &#39;none&#39;; form-action &#39;none&#39;; base-uri &#39;none&#39;">'
        + '<button id="export">Export</button><button id="unsupported">Unsupported</button>'
        + '<output id="isolation"></output><output id="result" data-state="idle">idle</output>'
        + '<script>const hostOrigin=' + JSON.stringify(location.origin) + ';'
        + 'const isolation=[];try{void parent.document.body;isolation.push("allowed")}catch(e){isolation.push(e.name)}'
        + 'try{void localStorage.length;isolation.push("allowed")}catch(e){isolation.push(e.name)}'
        + 'const observed=document.getElementById("isolation");observed.textContent=JSON.stringify(isolation);observed.dataset.ready="yes";'
        + 'const output=document.getElementById("result");'
        + 'function send(kind){output.dataset.state="pending";output.textContent="pending";'
        + 'const channel=new MessageChannel();channel.port1.onmessage=event=>{output.textContent=JSON.stringify(event.data);'
        + 'output.dataset.state="settled";channel.port1.close()};parent.postMessage({v:1,kind},hostOrigin,[channel.port2])}'
        + 'document.getElementById("export").onclick=()=>send("export");'
        + 'document.getElementById("unsupported").onclick=()=>send("other");</script>';
      const view: View = { frame, session: owner.current(), port: undefined, flight: undefined };
      views.push(view); if (active) current = view;
      document.body.append(frame);
    }
    const inspect = () => ({
      state: JSON.parse(localStorage.getItem(owner.stateKey) ?? "null") as unknown,
      receipts: JSON.parse(localStorage.getItem(owner.exportsKey) ?? "null") as unknown,
      pending: owner.current().pending(), rejectedSource, rejectedPayload, refusedGrant, admitted, droppedReplies,
      failures: [...failures],
    });
    return {
      edit, mount, inspect,
      async waitFor(count: number) { while (settled < count) await changed.promise; },
      hold() { held = Promise.withResolvers<void>(); entered = Promise.withResolvers<void>(); },
      waitHeld: () => entered.promise,
      release() { const original = held; held = undefined; original?.resolve(); },
      retire() { current?.port?.close(); current = undefined; },
      restart: () => owner.restart(providers.markedFormatProvider, hooks),
      revoke() { granted = false; owner.revoke(); },
      async dispose() {
        current = undefined;
        window.removeEventListener("message", onMessage);
        held?.resolve();
        for (const view of views) view.port?.close();
        await Promise.all(views.map(view => view.flight));
        for (const view of views) view.frame.remove();
        await owner.dispose();
        return { framesRemoved: views.every(view => !view.frame.isConnected),
          stateReleased: localStorage.getItem(owner.stateKey) === null,
          receiptsReleased: localStorage.getItem(owner.exportsKey) === null,
          pending: owner.current().pending(), failures };
      },
    };
  }, { ...paths, omitSourceFence });
  const evidence: unknown[] = [];
  const click = (id: string, action = "export") => page.frameLocator("#" + id).locator("#" + action).click();
  const result = async (id: string): Promise<unknown> =>
    JSON.parse(await page.frameLocator("#" + id).locator('#result[data-state="settled"]').innerText()) as unknown;
  try {
    await control.evaluate(c => { c.mount("selected-view", true); c.mount("foreign-view", false); });
    evidence.push({ edit: await control.evaluate(c => c.edit),
      isolation: JSON.parse(await page.frameLocator("#selected-view").locator('#isolation[data-ready="yes"]').innerText()) as unknown });
    await click("foreign-view");
    await control.evaluate(c => c.waitFor(1));
    const foreign = await control.evaluate(c => c.inspect());
    evidence.push(foreign);
    // The deliberate faulty receiver must reach a forbidden real receipt.
    if (omitSourceFence || !Array.isArray(foreign.receipts) || foreign.receipts.length !== 0) return evidence;
    await click("selected-view");
    evidence.push(await result("selected-view"));
    await control.evaluate(c => c.waitFor(2));
    await click("selected-view", "unsupported");
    evidence.push(await result("selected-view"));
    await control.evaluate(c => c.waitFor(3));
    await control.evaluate(c => c.hold());
    await click("selected-view");
    await control.evaluate(c => c.waitHeld());
    evidence.push(await control.evaluate(c => c.inspect()));
    await control.evaluate(c => { c.retire(); c.release(); });
    await control.evaluate(c => c.waitFor(4));
    evidence.push(await control.evaluate(c => c.inspect()));
    evidence.push(await control.evaluate(c => c.restart()));
    await control.evaluate(c => c.mount("successor-view", true));
    // Keep the retired physical frame as an independent stale-sender witness.
    await click("selected-view");
    await control.evaluate(c => c.waitFor(5));
    evidence.push(await control.evaluate(c => c.inspect()));
    await click("successor-view");
    evidence.push(await result("successor-view"));
    await control.evaluate(c => c.waitFor(6));
    await control.evaluate(c => c.hold());
    await click("successor-view");
    await control.evaluate(c => c.waitHeld());
    await control.evaluate(c => { c.revoke(); c.release(); });
    evidence.push(await result("successor-view"));
    await control.evaluate(c => c.waitFor(7));
    await click("successor-view");
    evidence.push(await result("successor-view"));
    await control.evaluate(c => c.waitFor(8));
    evidence.push(await control.evaluate(c => c.inspect()));
    return evidence;
  } finally {
    try {
      const cleanup = await control.evaluate(c => c.dispose());
      assert.deepEqual(cleanup, { framesRemoved: true, stateReleased: true, receiptsReleased: true, pending: 0, failures: [] });
      evidence.push(cleanup);
    } finally { await control.dispose(); }
  }
}

const draft = { revision: 1, text: "reviewed draft" };
const plain = { revision: 1, content: "Document r1\nreviewed draft" };
const marked = { revision: 1, content: "[Document r1]\n> reviewed draft" };
function state(receipts: readonly unknown[], pending: number, rejectedSource: number, rejectedPayload: number,
  refusedGrant: number, admitted: number, droppedReplies: number) {
  return { state: draft, receipts, pending, rejectedSource, rejectedPayload, refusedGrant, admitted, droppedReplies, failures: [] };
}
const isolation = { edit: { status: "saved", snapshot: draft }, isolation: ["SecurityError", "SecurityError"] };
const cleanup = { framesRemoved: true, stateReleased: true, receiptsReleased: true, pending: 0, failures: [] };

export function assertIsolatedViewResult(values: unknown[]): void {
  assert.deepEqual(values[0], isolation, "isolated-view.native-opaque-origin");
  assert.deepEqual(values[1], state([], 0, 1, 0, 0, 0, 0), "isolated-view.foreign-source-effect");
  assert.deepEqual(values.slice(2), [
    { status: "published", ...plain }, { status: "rejected", reason: "unsupported" },
    state([plain], 1, 1, 1, 0, 2, 0),
    state([plain, plain], 0, 1, 1, 0, 2, 1),
    { status: "started" }, state([plain, plain], 0, 2, 1, 0, 2, 1),
    { status: "published", ...marked }, { status: "rejected", reason: "denied" },
    { status: "rejected", reason: "denied" }, state([plain, plain, marked], 0, 2, 1, 1, 4, 1), cleanup,
  ], "isolated-view.original-receipt-and-current-grant");
}

export function assertIsolatedViewMutant(values: unknown[]): void {
  assert.deepEqual(values, [isolation, state([plain], 0, 0, 0, 0, 1, 0), cleanup],
    "the source-fence control must reach its real forbidden export and complete teardown");
}
