import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import type { BrowserContext, Page } from "playwright";
import { javascriptInventory } from "./operation-fixture.ts";
import { compiler, compilerVersion, digest, evidence, object, pack, root, run } from "./pack-operation.ts";

export const browserHostOrigin = "https://durable-browser-host.fixture.invalid";
const workers = ["browser-host-worker.ts", "browser-host-faults.ts"] as const;
const sorted = (map: ReadonlyMap<string, string>) => [...map].toSorted((left, right) => left[0].localeCompare(right[0]));

/** The browser consumes the actual archive, with no ORM peers or checkout source links. */
export async function prepareBrowserHostFixture(destinationName: "browser-host" | "browser-host-electron" | "browser-host-portable" | "browser-host-projection" = "browser-host") {
  const directory = await realpath(await mkdtemp(join(tmpdir(), "lmu-installed-browser-host-")));
  const destination = join(evidence, destinationName);
  const projection = destinationName === "browser-host-projection";
  await mkdir(destination, { recursive: true });
  try {
    const selectedCompiler = compilerVersion();
    const artifact = await pack(root, directory);
    assert.ok(artifact.files.includes("dist/browser.js"));
    const consumer = join(directory, "consumer"); await mkdir(consumer);
    await writeFile(join(consumer, "package.json"), JSON.stringify({ name: "installed-browser-host", private: true, type: "module",
      dependencies: { "live-module-updates": "file:" + artifact.path.replaceAll("\\", "/"),
        ...(projection ? { "@statesync/core": "1.1.0" } : {}) } }));
    run("npm", ["install", ...(projection ? [] : ["--offline"]), "--engine-strict", "--ignore-scripts", "--no-audit", "--no-fund"], consumer);
    const lock = await readFile(join(consumer, "package-lock.json"));
    const packages = object(object(JSON.parse(lock.toString("utf8")))["packages"]);
    assert.deepEqual(Object.keys(packages).toSorted(), ["", "node_modules/live-module-updates", ...(projection ? ["node_modules/@statesync/core"] : [])].toSorted());
    if (projection) {
      const entry = object(packages["node_modules/@statesync/core"]);
      assert.equal(entry["version"], "1.1.0"); assert.match(String(entry["resolved"]), /^https:\/\/registry\.npmjs\.org\//u);
      assert.match(String(entry["integrity"]), /^sha512-/u);
    }
    assert.equal(object(packages["node_modules/live-module-updates"])["integrity"], artifact.integrity);
    for (const path of artifact.files) {
      assert.deepEqual(await readFile(join(consumer, "node_modules/live-module-updates", path)), await readFile(join(root, path)), "packed byte mismatch: " + path);
    }
    for (const name of workers) {
      const original = await readFile(join(root, "tests/module", name), "utf8");
      const source = original.replaceAll("../../src/index.ts", "live-module-updates").replaceAll("../../src/browser.ts", "live-module-updates/browser");
      assert.equal(source.includes("../../src/"), false);
      await writeFile(join(consumer, name), source);
    }
    const sources: string[] = [...workers];
    if (projection) {
      const usage = await readFile(join(root, "docs/architecture/cooperative-operation-usage.md"), "utf8");
      const match = /<!-- lmu-state-sync-example:start -->\n```ts\n([\s\S]+?)\n```\n<!-- lmu-state-sync-example:end -->/u.exec(usage);
      assert.ok(match?.[1]);
      await writeFile(join(consumer, "domain-observer.ts"), match[1] + "\n");
      await cp(join(root, "tests/module/fixtures/state-sync/projection-worker.ts.txt"), join(consumer, "projection-worker.ts"));
      sources.push("domain-observer.ts", "projection-worker.ts");
    }
    await writeFile(join(consumer, "tsconfig.json"), JSON.stringify({ compilerOptions: {
      target: "ES2024", module: "NodeNext", moduleResolution: "NodeNext", strict: true,
      noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true, verbatimModuleSyntax: true, erasableSyntaxOnly: true,
      rewriteRelativeImportExtensions: true, skipLibCheck: false, declaration: true,
      lib: ["ES2024", "ESNext.Disposable", "DOM", "DOM.Iterable"], types: [], outDir: "out",
    }, include: sources }));
    const files = run(compiler, ["-p", "tsconfig.json", "--listFiles"], consumer);
    for (const forbidden of [join(root, "src"), "@types/node", "@mikro-orm", "/adapters/postgres/"]) {
      assert.equal(files.replaceAll("\\", "/").includes(forbidden.replaceAll("\\", "/")), false, "browser declaration closure leaked " + forbidden);
    }
    await cp(artifact.path, join(destination, basename(artifact.path)));
    await cp(join(consumer, "package-lock.json"), join(destination, "consumer-lock.json"));
    await cp(join(consumer, "out"), join(destination, "consumer"), { recursive: true });
    const identities = { source: process.env["QUALIFICATION_SOURCE_SHA"] ?? "local-unpublished", node: process.version,
      compiler: selectedCompiler, archive: artifact.sha256, integrity: artifact.integrity,
      rootLockSha256: digest(await readFile(join(root, "pnpm-lock.yaml"))), consumerLockSha256: digest(lock),
      emitted: Object.fromEntries(await javascriptInventory(join(consumer, "out"))) };
    await writeFile(join(destination, "identities.json"), JSON.stringify(identities, null, 2) + "\n");
    return { directory, consumer, destination, identities, projection, close: () => rm(directory, { recursive: true, force: true }) };
  } catch (cause) { await rm(directory, { recursive: true, force: true }); throw cause; }
}

export type BrowserHostFixture = Awaited<ReturnType<typeof prepareBrowserHostFixture>>;

/** One exact installed inventory and entry document for Playwright and native Electron. */
export async function browserHostInputs(fixture: BrowserHostFixture) {
  const assets = new Map<string, { readonly file: string; readonly sha256: string }>();
  for (const [directory, prefix] of [[join(fixture.consumer, "out"), "/out"],
    [join(fixture.consumer, "node_modules/live-module-updates/dist"), "/packages/live-module-updates"],
    ...(fixture.projection ? [[join(fixture.consumer, "node_modules/@statesync/core/dist"), "/packages/@statesync/core"]] : [])]) {
    assert.ok(directory !== undefined && prefix !== undefined);
    for (const [name, sha256] of await javascriptInventory(directory)) {
      assets.set(prefix + "/" + name.replaceAll("\\", "/"), { file: join(directory, name), sha256 });
    }
  }
  const imports = { "live-module-updates": "/packages/live-module-updates/index.js",
    "live-module-updates/browser": "/packages/live-module-updates/browser.js",
    ...(fixture.projection ? { "@statesync/core": "/packages/@statesync/core/index.js" } : {}) };
  const html = '<!doctype html><meta charset="utf-8"><title>Durable Browser Host</title><script type="importmap">'
    + JSON.stringify({ imports }) + '</script><script type="module">import { command } from "/out/browser-host-worker.js"; '
    + (fixture.projection ? 'import { projectionCommand } from "/out/projection-worker.js"; globalThis.lmuProjectionCommand=projectionCommand; ' : '')
    + 'globalThis.lmuBrowserHostCommand=command; document.documentElement.dataset.ready="yes";</script>';
  return { assets, html };
}

/** Same secure origin and native storage partition survive page and browser replacement. */
export async function connectBrowserHost(context: BrowserContext, fixture: BrowserHostFixture,
  createPage: () => Promise<Page> = () => context.newPage()) {
  const { assets, html } = await browserHostInputs(fixture);
  const received = new Map<string, string>(); const served = new Map<string, string>();
  const flights: Promise<void>[] = []; const errors: unknown[] = [];
  context.on("response", response => {
    const url = new URL(response.url()); const asset = assets.get(url.pathname);
    if (url.origin !== browserHostOrigin || asset === undefined) { return; }
    flights.push((async () => {
      try {
        assert.equal(response.status(), 200);
        const sha256 = digest(await response.body()); assert.equal(sha256, asset.sha256);
        received.set(url.pathname, sha256);
      } catch (cause) { errors.push(cause); }
    })());
  });
  await context.route(browserHostOrigin + "/**", async route => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/") {
      await route.fulfill({ contentType: "text/html", body: html });
      return;
    }
    const asset = assets.get(path);
    if (asset === undefined) { await route.fulfill({ status: 404, body: "outside installed browser inventory" }); return; }
    const bytes = await readFile(asset.file); assert.equal(digest(bytes), asset.sha256); served.set(path, asset.sha256);
    await route.fulfill({ contentType: "text/javascript", body: bytes });
  });
  async function flush(): Promise<void> {
    await Promise.all(flights); assert.deepEqual(errors, [], "native browser did not receive the installed modules");
  }
  return {
    context,
    async page(): Promise<Page> {
      const page = await createPage();
      page.on("pageerror", cause => { errors.push(cause); });
      await page.goto(browserHostOrigin);
      await page.waitForFunction(() => document.documentElement.dataset["ready"] === "yes");
      await flush(); return page;
    },
    async closePage(page: Page): Promise<void> { await flush(); await page.close(); },
    async report() {
      await flush();
      assert.deepEqual(sorted(received), sorted(served));
      assert.ok(received.has("/packages/live-module-updates/index.js"));
      assert.ok(received.has("/packages/live-module-updates/browser.js"));
      if (fixture.projection) { assert.ok(received.has("/packages/@statesync/core/index.js")); }
      assert.equal([...received.keys()].some(path => path.includes("/adapters/postgres/")), false);
      return { received: Object.fromEntries(received), served: Object.fromEntries(served) };
    },
    async close(): Promise<void> { try { await flush(); } finally { await context.close(); } },
  };
}

export type BrowserHostEnvironment = Awaited<ReturnType<typeof connectBrowserHost>>;
