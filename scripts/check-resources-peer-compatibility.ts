import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { dirname, delimiter, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gmPreparationSource } from "./resources-peer-gm-fixture.ts";

const source = fileURLToPath(new URL("../", import.meta.url));
const argumentsForGate = process.argv.slice(2);
assert.ok(argumentsForGate.length <= 1, "Usage: check-resources-peer-compatibility.ts [OUTPUT_DIRECTORY]");
const output = resolve(argumentsForGate[0] ?? join(source, ".qualification/evidence/resources-peers"));
await mkdir(output, { recursive: true });
const runDirectory = await mkdtemp(join(output, "run-"));
const node = process.execPath;
const compiler = join(source, "node_modules/typescript/bin/tsc");
const hash = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
function object(value: unknown): Record<string, unknown> {
  assert.ok(value !== null && typeof value === "object" && !Array.isArray(value));
  return value as Record<string, unknown>;
}
// npm 11 reports an array; npm 12 reports a map keyed by package name.
function readPackResult(stdout: string, expected: { readonly name: string; readonly version: string; readonly filename: string }): Record<string, unknown> {
  const inventory: unknown = JSON.parse(stdout);
  let packed: unknown;
  if (Array.isArray(inventory)) {
    assert.equal(inventory.length, 1, "npm pack must report exactly one artifact");
    packed = inventory[0];
  } else {
    const packages = object(inventory);
    assert.deepEqual(Object.keys(packages), [expected.name], "npm pack must report only the expected package");
    packed = packages[expected.name];
  }
  const artifact = object(packed);
  assert.equal(artifact["name"], expected.name);
  assert.equal(artifact["version"], expected.version);
  assert.equal(artifact["id"], expected.name + "@" + expected.version);
  assert.equal(artifact["filename"], expected.filename);
  assert.ok(Array.isArray(artifact["files"]) && artifact["files"].length > 0);
  return artifact;
}
async function run(command: string, args: readonly string[], cwd: string, log: string, expected = 0): Promise<{ readonly stdout: string; readonly text: string }> {
  const isWindowsNpm = process.platform === "win32" && command === "npm";
  const executable = isWindowsNpm ? node : command;
  const actualArgs = isWindowsNpm ? [join(dirname(node), "node_modules/npm/bin/npm-cli.js"), ...args] : args;
  const value = spawnSync(executable, actualArgs, { cwd, encoding: "utf8", timeout: 180000, maxBuffer: 8 * 1024 * 1024,
    env: { ...process.env, PATH: dirname(node) + delimiter + process.env["PATH"] } });
  const text = value.stdout + value.stderr;
  await writeFile(join(runDirectory, log), text);
  assert.equal(value.error, undefined); assert.equal(value.signal, null); assert.equal(value.status, expected, text);
  return { stdout: value.stdout, text };
}
const manifestBytes = await readFile(join(source, "package.json"));
const manifest = object(JSON.parse(manifestBytes.toString("utf8")));
const name = manifest["name"];
assert.ok(typeof name === "string");
assert.equal(name, "live-module-updates");
const version = manifest["version"];
assert.ok(typeof version === "string");
assert.match(version, /^\d+\.\d+\.\d+$/u);
const archiveFilename = name + "-" + version + ".tgz";
assert.equal(object(manifest["peerDependencies"])["@get-modular/resources"], "^0.2.2 || ^0.3.0");
const resourcesDevelopmentPin = "0.3.0";
assert.equal(object(manifest["devDependencies"])["@get-modular/resources"], resourcesDevelopmentPin);
const archives = join(runDirectory, "archives"); await mkdir(archives);
const packResult = await run("npm", ["pack", "--ignore-scripts", "--json", "--pack-destination", archives], source, "producer-pack.log");
const packedFile = readPackResult(packResult.stdout, { name, version, filename: archiveFilename });
const archive = join(archives, archiveFilename);
const archiveBytes = await readFile(archive);
const archiveIntegrity = "sha512-" + createHash("sha512").update(archiveBytes).digest("base64");
assert.equal(packedFile["integrity"], archiveIntegrity);
const files = ["resources.test.ts", "shutdown.test.ts", "recovery.test.ts", "ownership.test.ts", "operation.test.ts", "budget.test.ts", "prepared-entry.test.ts", "first-publication.test.ts", "recovery-fixture.ts", "operation-authority.ts"];
const matrix = [
  { id: "published-052-new-peer-refused", baseline: true, resources: "0.3.0", gm: false },
  { id: "candidate-060-old-peer", baseline: false, resources: "0.2.2", gm: false },
  { id: "candidate-060-new-peer", baseline: false, resources: "0.3.0", gm: true },
];
const results: unknown[] = [];
for (const row of matrix) {
  const host = join(runDirectory, row.id); await mkdir(host);
  const dependencies: Record<string, string> = { "live-module-updates": row.baseline ? "0.5.2" : "file:" + archive, "@get-modular/resources": row.resources };
  if (row.gm) { dependencies["@get-modular/core"] = "0.9.0"; dependencies["@get-modular/assembly"] = "0.9.0"; }
  await writeFile(join(host, "package.json"), JSON.stringify({ name: row.id, private: true, type: "module", dependencies }));
  const install = (await run("npm", ["install", "--registry=https://registry.npmjs.org", "--strict-peer-deps", "--engine-strict", "--ignore-scripts", "--no-audit", "--no-fund", "--cache", join(runDirectory, "npm-cache")], host, row.id + "-install.log", row.baseline ? 1 : 0)).text;
  if (row.baseline) {
    assert.match(install, /ERESOLVE/u); assert.match(install, /\^0\.2\.2/u);
    results.push({ id: row.id, status: "passed", expectedRefusal: "ERESOLVE" }); continue;
  }
  const packages = object(object(JSON.parse(await readFile(join(host, "package-lock.json"), "utf8")))["packages"]);
  const nativeScopes = Object.entries(packages).filter(([path]) => path.endsWith("/@get-modular/resources"));
  assert.equal(nativeScopes.length, 1, "one physical Resources installation per Host");
  const resources = object(nativeScopes[0]?.[1]); assert.equal(resources["version"], row.resources);
  assert.match(String(resources["resolved"]), /^https:\/\/registry\.npmjs\.org\//u);
  assert.match(String(resources["integrity"]), /^sha512-/u);
  assert.equal(object(packages["node_modules/live-module-updates"])["integrity"], archiveIntegrity);
  if (row.gm) for (const name of ["core", "assembly"]) {
    const gm = object(packages["node_modules/@get-modular/" + name]); assert.equal(gm["version"], "0.9.0");
    assert.match(String(gm["resolved"]), /^https:\/\/registry\.npmjs\.org\//u); assert.match(String(gm["integrity"]), /^sha512-/u);
  }
  for (const file of files) {
    const original = await readFile(join(source, "tests/features/update-operation", file), "utf8");
    const text = original.replaceAll('"../../../src/features/update-operation/adapters/resources.ts"', '"live-module-updates/resources"')
      .replace(/"\.\.\/\.\.\/\.\.\/src\/[^"\n]+"/gu, '"live-module-updates"');
    assert.equal(text.includes("../../../src/"), false); await writeFile(join(host, file), text);
  }
  if (row.gm) await writeFile(join(host, "gm-preparation.test.ts"), gmPreparationSource);
  await writeFile(join(host, "tsconfig.json"), JSON.stringify({ compilerOptions: { target: "ES2024", module: "NodeNext", moduleResolution: "NodeNext", lib: ["ES2024", "ESNext.Disposable", "DOM"], types: ["node"], typeRoots: [join(source, "node_modules/@types")], strict: true, noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true, verbatimModuleSyntax: true, erasableSyntaxOnly: true, noEmit: true, allowImportingTsExtensions: true, skipLibCheck: false }, include: ["*.ts"] }));
  await run(node, [compiler, "-p", join(host, "tsconfig.json")], host, row.id + "-types.log");
  const runtime = (await run(node, ["--test", "--test-reporter=tap", ...files.filter(file => file.endsWith(".test.ts")), ...(row.gm ? ["gm-preparation.test.ts"] : [])], host, row.id + "-runtime.log")).text;
  const tests = Number(/^# tests (\d+)$/mu.exec(runtime)?.[1]);
  assert.ok(tests >= (row.gm ? 43 : 42));
  for (const field of ["fail", "cancelled", "skipped", "todo"]) assert.match(runtime, new RegExp("^# " + field + " 0$", "mu"));
  results.push({ id: row.id, status: "passed", tests, resources: { version: row.resources, registry: resources["resolved"], integrity: resources["integrity"] }, lockSha256: hash(await readFile(join(host, "package-lock.json"))), gm: row.gm ? "0.9.0" : undefined });
  await writeFile(join(runDirectory, "results-progress.json"), JSON.stringify(results, null, 2) + "\n");
}
await writeFile(join(runDirectory, "results.json"), JSON.stringify({ status: "passed", classification: "installed Node/Resources compatibility TEST; no durable, native Effect or product adoption qualification", node: process.version, manifestSha256: hash(manifestBytes), producerLockSha256: hash(await readFile(join(source, "pnpm-lock.yaml"))), archiveSha256: hash(archiveBytes), archiveIntegrity, resourcesDevelopmentPin, results }, null, 2) + "\n");
console.log("Resources peer compatibility passed: " + runDirectory);
