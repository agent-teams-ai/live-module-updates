import assert from "node:assert/strict";
import { spawnSync, type ChildProcess } from "node:child_process";
import { cp, mkdir, readFile, realpath, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative } from "node:path";
import { _electron, type ElectronApplication } from "playwright";
import { afterBrowserRestart, afterRecentCrashRestart, beforeRecentCrashRestart, contentionAndDebt, realmLoss, usefulOverlap } from "./browser-host-lifecycle-cases.ts";
import { browserHostInputs, browserHostOrigin, connectBrowserHost, type BrowserHostFixture } from "./browser-host-fixture.ts";
import { selectedBrowserElectron } from "./desktop-inputs.ts";
import { javascriptInventory } from "./operation-fixture.ts";
import { compiler, digest, object, root, run } from "./pack-operation.ts";

const partition = "persist:lmu-browser-host";
const names = ["browser-host-electron-main.ts", "browser-host-electron-preload.ts", "browser-host-electron-profile.ts",
  ...(process.platform === "win32" ? ["browser-host-electron-native.ts", "browser-host-lifecycle-cases.ts", "browser-host-commands.ts",
    "recent-history-cases.ts", "recent-history-recovery-cases.ts", "pack-operation.ts"] : [])];
interface Exit { readonly code: number | null; readonly signal: NodeJS.Signals | null }
interface OwnedElectron {
  readonly application: ElectronApplication;
  readonly child: ChildProcess;
  readonly pid: number;
  readonly exited: Promise<Exit>;
  readonly output: () => unknown;
  runtime: unknown;
  renderer: unknown;
  exit: Exit | undefined;
}

async function prepareElectron(fixture: BrowserHostFixture) {
  const selected = process.env["LMU_ELECTRON_DIR"];
  assert.ok(selected !== undefined && selected.length > 0, "the exact real Electron distribution is required");
  const native = await selectedBrowserElectron(selected);
  const maintained: Record<string, string> = {};
  for (const name of names) {
    const bytes = await readFile(join(root, "tests/module", name)); maintained[name] = digest(bytes);
    await writeFile(join(fixture.consumer, name.replace("-preload.ts", "-preload.cts")), bytes);
  }
  const declarations = await realpath(join(root, "node_modules/electron/electron.d.ts"));
  const configuration = { extends: "./tsconfig.json", compilerOptions: {
    lib: ["ES2024", "ESNext.Disposable", "DOM"], types: ["node"], typeRoots: [join(root, "node_modules/@types")],
    paths: { electron: [declarations], playwright: [join(root, "node_modules/playwright/index.d.ts")] }, verbatimModuleSyntax: false, outDir: "electron-out",
  }, include: names.map(name => name.replace("-preload.ts", "-preload.cts")) };
  await writeFile(join(fixture.consumer, "electron-tsconfig.json"), JSON.stringify(configuration));
  const inputs = run(compiler, ["-p", "electron-tsconfig.json", "--listFiles"], fixture.consumer).trim().split(/\r?\n/u);
  const normalizedInputs = inputs.map(path => path.replaceAll("\\", "/"));
  assert.ok(normalizedInputs.includes(declarations.replaceAll("\\", "/")));
  assert.ok(normalizedInputs.every(path => /\.d\.[cm]?ts$/u.test(path) || path.startsWith(fixture.consumer.replaceAll("\\", "/") + "/")));
  const output = join(fixture.consumer, "electron-out");
  const emitted: Record<string, string> = Object.fromEntries(await javascriptInventory(output));
  const preload = join(output, "browser-host-electron-preload.cjs");
  const preloadBytes = await readFile(preload); emitted["browser-host-electron-preload.cjs"] = digest(preloadBytes);
  assert.match(preloadBytes.toString("utf8"), /require\("electron"\)/u);
  await mkdir(join(fixture.destination, "electron"), { recursive: true });
  await cp(output, join(fixture.destination, "electron"), { recursive: true });
  return { native, script: join(output, "browser-host-electron-main.js"), direct: join(output, "browser-host-electron-native.js"), preload,
    evidence: { maintained, emitted, configuration, inputs: inputs.map(path => relative(fixture.consumer, path)) } };
}

/** Direct Windows native launch avoids the Playwright cmd.exe wrapper.
 * The same installed JS worker and shared lifecycle cases execute in real windows.
 */
async function runWindowsNative(fixture: BrowserHostFixture, prepared: Awaited<ReturnType<typeof prepareElectron>>) {
  const { assets, html } = await browserHostInputs(fixture);
  const profile = join(fixture.directory, "electron-profile");
  const config = join(fixture.directory, "native-input.json");
  const output = join(fixture.directory, "native-output.json");
  const reports: Record<string, unknown>[] = [];
  let checkpoint: unknown;
  assert.equal(digest(await readFile(prepared.direct)), prepared.evidence.emitted["browser-host-electron-native.js"]);
  assert.equal(digest(await readFile(prepared.preload)), prepared.evidence.emitted["browser-host-electron-preload.cjs"]);
  for (const phase of ["first", "second"] as const) {
    await writeFile(config, JSON.stringify({ profile, partition, origin: browserHostOrigin,
      preload: prepared.preload, assets: [...assets], html, phase, checkpoint, output }));
    const child = spawnSync(prepared.native.executablePath, [prepared.direct, config], {
      cwd: fixture.consumer, shell: false, timeout: 60_000, encoding: "utf8", maxBuffer: 1_048_576,
      env: Object.fromEntries(Object.entries(process.env).filter(([key, value]) =>
        !["ELECTRON_RUN_AS_NODE", "NODE_OPTIONS"].includes(key.toUpperCase()) && value !== undefined)),
    });
    const diagnostics = { pid: child.pid, code: child.status, signal: child.signal, error: child.error?.message,
      stdout: child.stdout, stderr: child.stderr };
    await writeFile(join(fixture.destination, "windows-" + phase + "-process.json"), JSON.stringify(diagnostics, null, 2) + "\n");
    assert.equal(child.error, undefined, JSON.stringify(diagnostics));
    assert.deepEqual({ code: child.status, signal: child.signal }, { code: 0, signal: null }, JSON.stringify(diagnostics));
    const report = object(JSON.parse(await readFile(output, "utf8")));
    assert.equal(report["phase"], phase); assert.equal(report["complete"], true);
    const actual = object(report["runtime"]);
    assert.equal(actual["pid"], child.pid); assert.equal(actual["platform"], process.platform); assert.equal(actual["architecture"], process.arch);
    assert.equal(actual["electron"], prepared.native.evidence.version); assert.equal(actual["node"], prepared.native.evidence.expectedNode);
    assert.equal(actual["chromium"], prepared.native.evidence.expectedChromium); assert.equal(actual["persistent"], true);
    assert.ok(typeof actual["userData"] === "string" && typeof actual["storagePath"] === "string");
    assert.equal(await realpath(actual["userData"]), await realpath(profile));
    const storage = relative(actual["userData"], actual["storagePath"]);
    assert.ok(storage.length > 0 && storage !== ".." && !storage.startsWith("..\\") && !isAbsolute(storage));
    reports.push({ ...report, exit: { code: child.status, signal: child.signal } }); checkpoint = report["checkpoint"];
  }
  const first = object(reports[0]); const second = object(reports[1]);
  assert.notEqual(object(first["runtime"])["pid"], object(second["runtime"])["pid"]);
  assert.equal(object(first["runtime"])["storagePath"], object(second["runtime"])["storagePath"]);
  assert.ok(Array.isArray(first["rows"]) && Array.isArray(second["rows"]));
  return { complete: true, origin: browserHostOrigin, partition, native: prepared.native.evidence,
    bootstrap: prepared.evidence, modules: [first["modules"], second["modules"]],
    rows: [...first["rows"], ...second["rows"]], processes: reports, driver: "direct-native-electron" };
}

function own(application: ElectronApplication): OwnedElectron {
  const child = application.process(); const pid = child.pid; assert.ok(pid !== undefined);
  const completion = Promise.withResolvers<Exit>();
  if (child.exitCode !== null || child.signalCode !== null) { completion.resolve({ code: child.exitCode, signal: child.signalCode }); }
  else { child.once("close", (code, signal) => { completion.resolve({ code, signal }); }); }
  let output = ""; let truncated = false;
  const capture = (chunk: Buffer) => { const text = chunk.toString("utf8"); truncated ||= output.length + text.length > 65_536; output = (output + text).slice(0, 65_536); };
  child.stdout?.on("data", capture); child.stderr?.on("data", capture);
  return { application, child, pid, exited: completion.promise, output: () => ({ output, truncated }), runtime: null, renderer: null, exit: undefined };
}

async function closeNative(owner: OwnedElectron): Promise<void> {
  const child = owner.child;
  if (child.exitCode === null && child.signalCode === null) { await owner.application.close(); }
  owner.exit = await owner.exited; assert.deepEqual(owner.exit, { code: 0, signal: null }, JSON.stringify(owner.output()));
}

async function launch(fixture: BrowserHostFixture, prepared: Awaited<ReturnType<typeof prepareElectron>>, owners: OwnedElectron[], grantPersistence: boolean) {
  const profile = join(fixture.directory, "electron-profile");
  assert.equal(digest(await readFile(prepared.script)), prepared.evidence.emitted["browser-host-electron-main.js"]);
  assert.equal(digest(await readFile(prepared.preload)), prepared.evidence.emitted["browser-host-electron-preload.cjs"]);
  const application = await _electron.launch({ executablePath: prepared.native.executablePath, chromiumSandbox: true,
    args: [prepared.script, profile, partition, browserHostOrigin], cwd: fixture.consumer, timeout: 30_000,
    env: Object.fromEntries(Object.entries(process.env).filter((entry): entry is [string, string] => entry[0].toUpperCase() !== "ELECTRON_RUN_AS_NODE" && entry[1] !== undefined)) });
  const owner = own(application); owners.push(owner);
  const actual = await application.evaluate(async ({ app, session }, selectedPartition) => {
    await app.whenReady(); const selected = session.fromPartition(selectedPartition);
    return { pid: process.pid, electron: process.versions.electron, node: process.versions.node, chromium: process.versions.chrome,
      platform: process.platform, architecture: process.arch, argv: process.argv, userData: app.getPath("userData"), persistent: selected.isPersistent(), storagePath: selected.storagePath };
  }, partition);
  owner.runtime = actual;
  assert.equal(actual.pid, owner.pid); assert.equal(actual.electron, prepared.native.evidence.version);
  assert.equal(actual.node, prepared.native.evidence.expectedNode); assert.equal(actual.chromium, prepared.native.evidence.expectedChromium);
  assert.equal(actual.argv.some(value => value === "--no-sandbox" || value === "--disable-setuid-sandbox"), false);
  assert.equal(actual.platform, process.platform); assert.equal(actual.architecture, process.arch);
  assert.equal(await realpath(actual.userData), await realpath(profile)); assert.equal(actual.persistent, true);
  assert.ok(actual.storagePath !== null);
  const childPath = relative(actual.userData, actual.storagePath);
  assert.ok(childPath.length > 0 && childPath !== ".." && !childPath.startsWith("../") && !childPath.startsWith("..\\") && !isAbsolute(childPath));
  const environment = await connectBrowserHost(application.context(), fixture, async () => {
    const opened = application.waitForEvent("window", { timeout: 15_000 });
    void opened.catch(() => null);
    await application.evaluate(({ BrowserWindow }, options) => {
      const window = new BrowserWindow({ show: false, webPreferences: { partition: options.partition, preload: options.preload,
        sandbox: true, contextIsolation: true, nodeIntegration: false, nodeIntegrationInSubFrames: false, webSecurity: true, webviewTag: false } });
      window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
      // Native navigation creates the renderer before Playwright can expose its Page.
      return window.loadURL("about:blank");
    }, { partition, preload: prepared.preload });
    return await opened;
  });
  const page = await environment.page();
  const observed = object(await page.evaluate(() => ({ native: Reflect.get(globalThis, "lmuElectron") as unknown,
    origin: location.origin, secure: isSecureContext, nodeExposed: "process" in globalThis || "require" in globalThis })));
  const renderer = object(observed["native"]); owner.renderer = observed;
  assert.equal(observed["origin"], browserHostOrigin); assert.equal(observed["secure"], true); assert.equal(observed["nodeExposed"], false);
  assert.equal(renderer["sandboxed"], true); assert.equal(renderer["contextIsolated"], true);
  assert.equal(renderer["electron"], actual.electron); assert.equal(renderer["chromium"], actual.chromium);
  if (grantPersistence) { assert.equal(await page.evaluate(() => navigator.storage.persist()), true); }
  assert.equal(await page.evaluate(() => navigator.storage.persisted()), true);
  await environment.closePage(page);
  return { owner, environment, storagePath: actual.storagePath };
}

/** Same installed DOM worker and ownership cases, in a real sandboxed selected native renderer. */
export async function runBrowserHostElectronCases(fixture: BrowserHostFixture): Promise<Record<string, unknown>> {
  const prepared = await prepareElectron(fixture); const owners: OwnedElectron[] = []; const failures: unknown[] = [];
  await writeFile(join(fixture.destination, "electron-identities.json"), JSON.stringify({ ...prepared.evidence, native: prepared.native.evidence }, null, 2) + "\n");
  if (process.platform === "win32") { return await runWindowsNative(fixture, prepared); }
  let result: unknown;
  try {
    const first = await launch(fixture, prepared, owners, true);
    const rows = [...await usefulOverlap(first.environment), ...await contentionAndDebt(first.environment)];
    const checkpoint = await realmLoss(first.environment); rows.push(...checkpoint.rows);
    const recentCheckpoint = await beforeRecentCrashRestart(first.environment);
    const before = await first.environment.report(); await closeNative(first.owner);
    const second = await launch(fixture, prepared, owners, false);
    assert.notEqual(second.owner.pid, first.owner.pid); assert.equal(second.storagePath, first.storagePath);
    rows.push(await afterBrowserRestart(second.environment, checkpoint), await afterRecentCrashRestart(second.environment, recentCheckpoint));
    const after = await second.environment.report(); await closeNative(second.owner);
    result = { complete: true, origin: browserHostOrigin, partition, native: prepared.native.evidence,
      bootstrap: prepared.evidence, modules: [before, after], rows };
  } catch (cause) { failures.push(cause); }
  for (const owner of owners) { try { await closeNative(owner); } catch (cause) { failures.push(cause); } }
  const processes = owners.map(owner => ({ pid: owner.pid, runtime: owner.runtime, renderer: owner.renderer, exit: owner.exit, output: owner.output() }));
  try { await writeFile(join(fixture.destination, "electron-processes.json"), JSON.stringify({ complete: failures.length === 0, processes }, null, 2) + "\n"); }
  catch (cause) { failures.push(cause); }
  if (failures.length > 0) { throw new AggregateError(failures, "Native Electron renderer qualification or original process cleanup failed"); }
  return { ...object(result), processes };
}
