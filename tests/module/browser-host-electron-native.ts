import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { app, BrowserWindow } from "electron";
import { configureBrowserHostProfile } from "./browser-host-electron-profile.ts";
import { afterBrowserRestart, afterRecentCrashRestart, beforeRecentCrashRestart, contentionAndDebt, realmLoss, usefulOverlap } from "./browser-host-lifecycle-cases.ts";
import { eventually, type DirectCasePage } from "./browser-host-commands.ts";
import { digest, object } from "./pack-operation.ts";

interface Checkpoint {
  readonly lifetime: Awaited<ReturnType<typeof realmLoss>>;
  readonly recent: Awaited<ReturnType<typeof beforeRecentCrashRestart>>;
}
interface DirectInput {
  readonly profile: string;
  readonly partition: string;
  readonly origin: string;
  readonly preload: string;
  readonly assets: readonly (readonly [string, { readonly file: string; readonly sha256: string }])[];
  readonly html: string;
  readonly phase: "first" | "second";
  readonly checkpoint?: Checkpoint;
  readonly output: string;
}
interface NativePage extends DirectCasePage {
  readonly destroy: () => Promise<void>;
}

function createPageOwner(window: BrowserWindow) {
  const contents = window.webContents;
  const destroyed = Promise.withResolvers<void>();
  contents.once("destroyed", () => { destroyed.resolve(); });
  const lost = destroyed.promise.then(() => { throw new Error("Original renderer was destroyed"); });
  void lost.catch(() => null);
  const evaluate = async (script: string): Promise<unknown> => {
    const result: unknown = await Promise.race([contents.executeJavaScript(script), lost]);
    return result;
  };
  const page: NativePage = {
    nativeCommand: message => evaluate("globalThis.lmuBrowserHostCommand(" + JSON.stringify(message) + ")"),
    nativePersisted: async () => {
      const value = await evaluate("navigator.storage.persisted()");
      assert.equal(typeof value, "boolean"); assert.ok(typeof value === "boolean"); return value;
    },
    destroy: async () => {
      if (!window.isDestroyed()) { window.destroy(); }
      await destroyed.promise;
      assert.equal(window.isDestroyed(), true);
    },
  };
  return { page, evaluate };
}

/** Native test-only driver: exact shared cases, no inspector/RPC or remote debug listener. */
async function qualify(input: DirectInput): Promise<void> {
  const selected = await configureBrowserHostProfile(input.profile, input.partition, input.origin);
  const assets = new Map(input.assets); const served = new Map<string, string>();
  const live = new Set<NativePage>(); const renderers: unknown[] = [];
  const runtime = { pid: process.pid, platform: process.platform, architecture: process.arch, userData: app.getPath("userData"),
    electron: process.versions.electron, node: process.versions.node, chromium: process.versions.chrome,
    persistent: selected.isPersistent(), storagePath: selected.storagePath };
  selected.protocol.handle("https", async request => {
    const url = new URL(request.url);
    if (url.origin !== input.origin) { return new Response("outside the test origin", { status: 404 }); }
    if (url.pathname === "/") { return new Response(input.html, { headers: { "content-type": "text/html; charset=utf-8" } }); }
    const asset = assets.get(url.pathname);
    if (!asset) { return new Response("outside installed inventory", { status: 404 }); }
    const bytes = await readFile(asset.file); assert.equal(digest(bytes), asset.sha256);
    served.set(url.pathname, asset.sha256);
    return new Response(new Uint8Array(bytes), { headers: { "content-type": "text/javascript" } });
  });
  const environment = {
    async page(): Promise<NativePage> {
      const window = new BrowserWindow({ show: false, webPreferences: { partition: input.partition, preload: input.preload,
        sandbox: true, contextIsolation: true, nodeIntegration: false, nodeIntegrationInSubFrames: false, webSecurity: true, webviewTag: false } });
      window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
      const { page, evaluate } = createPageOwner(window); live.add(page);
      await window.loadURL(input.origin);
      await eventually(() => evaluate("document.documentElement.dataset.ready"), value => value === "yes");
      const witness = object(await evaluate("({ native: globalThis.lmuElectron, origin: location.origin, secure: isSecureContext, nodeExposed: 'process' in globalThis || 'require' in globalThis })"));
      const native = object(witness["native"]); assert.equal(witness["origin"], input.origin); assert.equal(witness["secure"], true);
      assert.equal(witness["nodeExposed"], false); assert.equal(native["sandboxed"], true); assert.equal(native["contextIsolated"], true);
      assert.equal(native["electron"], runtime.electron); assert.equal(native["chromium"], runtime.chromium);
      renderers.push(witness);
      if (input.phase === "first") { assert.equal(await evaluate("navigator.storage.persist()"), true); }
      assert.equal(await page.nativePersisted(), true);
      return page;
    },
    async closePage(page: NativePage): Promise<void> {
      await page.destroy(); live.delete(page);
    },
  };
  let checkpoint: Checkpoint | undefined;
  let rows: unknown[];
  try {
    if (input.phase === "first") {
      rows = [...await usefulOverlap(environment), ...await contentionAndDebt(environment)];
      const lifetime = await realmLoss(environment); rows.push(...lifetime.rows);
      checkpoint = { lifetime, recent: await beforeRecentCrashRestart(environment) };
    } else {
      assert.equal(input.phase, "second"); assert.ok(input.checkpoint);
      rows = [await afterBrowserRestart(environment, input.checkpoint.lifetime), await afterRecentCrashRestart(environment, input.checkpoint.recent)];
    }
  } finally {
    for (const page of [...live]) { await environment.closePage(page); }
    selected.protocol.unhandle("https");
  }
  assert.equal(BrowserWindow.getAllWindows().length, 0);
  assert.ok(served.has("/out/browser-host-worker.js") && served.has("/packages/live-module-updates/index.js")
    && served.has("/packages/live-module-updates/browser.js"));
  assert.equal([...served.keys()].some(key => key.includes("/adapters/postgres/")), false);
  await writeFile(input.output, JSON.stringify({ phase: input.phase, complete: true, runtime, renderer: renderers,
    modules: { served: Object.fromEntries(served), transport: "native-session-protocol" }, rows, checkpoint }, null, 2) + "\n");
}

try {
  const path = process.argv.at(-1); assert.ok(path !== undefined);
  // The ESM main entry must finish evaluating before Electron emits ready.
  const input = JSON.parse(readFileSync(path, "utf8")) as DirectInput;
  void qualify(input).then(() => { app.quit(); }, (cause: unknown) => { console.error(cause); app.exit(1); });
} catch (cause) { console.error(cause); app.exit(1); }
