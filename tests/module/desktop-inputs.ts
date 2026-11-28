import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lstat, mkdir, readFile, readdir, realpath } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

interface NativeFile { readonly path: string; readonly bytes: number; readonly sha256: string }
const digest = (bytes: Uint8Array): string => createHash("sha256").update(bytes).digest("hex");
function object(value: unknown): Record<string, unknown> {
  assert.ok(typeof value === "object" && value !== null && !Array.isArray(value)); return value as Record<string, unknown>;
}
function text(value: unknown): string { assert.equal(typeof value, "string"); assert.ok(typeof value === "string"); return value; }
function file(value: unknown): NativeFile {
  const row = object(value); const path = text(row["path"]); const bytes = row["bytes"]; const sha256 = text(row["sha256"]);
  assert.match(path, /^[A-Za-z0-9][A-Za-z0-9._/-]*$/u); assert.ok(!path.split("/").some(part => part === ".." || part === "." || part === ""));
  assert.ok(typeof bytes === "number" && Number.isSafeInteger(bytes) && bytes >= 0 && bytes <= 300 * 1024 * 1024);
  assert.match(sha256, /^[a-f0-9]{64}$/u); return { path, bytes, sha256 };
}
async function inventory(directory: string, prefix = "", entries: string[] = []): Promise<readonly string[]> {
  for (const entry of await readdir(join(directory, prefix), { withFileTypes: true })) {
    assert.ok(entries.length <= 128, "unexpected Electron distribution inventory");
    const path = prefix + entry.name; assert.equal(entry.isSymbolicLink(), false, "native distribution contains a symlink");
    if (entry.isDirectory()) { assert.ok(path.split("/").length <= 4); await inventory(directory, path + "/", entries); }
    else { assert.ok(entry.isFile(), "native distribution contains a special file"); entries.push(path); }
  }
  return entries;
}

async function readInput() {
  const manifestPath = fileURLToPath(new URL("./fixtures/electron/input.json", import.meta.url));
  const bytes = await readFile(manifestPath); const input = object(JSON.parse(bytes.toString("utf8")));
  assert.equal(input["schema"], 1); assert.equal(process.platform, input["platform"]); assert.equal(process.arch, input["architecture"]);
  const rows = input["files"]; assert.ok(Array.isArray(rows) && rows.length > 0 && rows.length <= 128);
  const files = rows.map(file); const paths = files.map(row => row.path).toSorted();
  assert.equal(new Set(paths).size, paths.length); assert.ok(paths.includes("electron") && paths.includes("chrome-sandbox"));
  return { input, bytes, files, paths };
}

async function install(directory: string): Promise<string> {
  const { input, paths } = await readInput(); const archive = object(input["archive"]);
  const url = text(archive["url"]); assert.match(url, /^https:\/\/github\.com\/electron\/electron\/releases\/download\/v[0-9.]+\/electron-v[0-9.]+-linux-x64\.zip$/u);
  await mkdir(directory); const archivePath = join(directory, "electron.zip");
  execFileSync("curl", ["--fail", "--silent", "--show-error", "--location", "--output", archivePath, url], { timeout: 120_000, maxBuffer: 1024 * 1024 });
  const bytes = await readFile(archivePath); assert.equal(bytes.length, archive["bytes"]); assert.equal(digest(bytes), archive["sha256"]);
  const archived = execFileSync("unzip", ["-Z", "-1", archivePath], { encoding: "utf8", timeout: 60_000, maxBuffer: 1024 * 1024 }).trim().split("\n");
  const directories = new Set(paths.flatMap(path => path.split("/").slice(0, -1).map((_part, index) => path.split("/").slice(0, index + 1).join("/") + "/")));
  assert.ok(archived.filter(path => path.endsWith("/")).every(path => directories.has(path)));
  assert.deepEqual(archived.filter(path => !path.endsWith("/")).toSorted(), paths);
  const distribution = join(directory, "distribution"); await mkdir(distribution);
  execFileSync("unzip", ["-q", archivePath, "-d", distribution], { timeout: 60_000, maxBuffer: 1024 * 1024 });
  return distribution;
}

/** Qualify the selected official distribution; this does not launch or qualify the application. */
export async function selectedElectron(directory: string) {
  const { input, bytes: manifestBytes, files, paths } = await readInput();
  const version = text(input["version"]); const archive = object(input["archive"]); const declarations = object(input["declarations"]);
  const absolute = resolve(directory); assert.equal(await realpath(absolute), absolute, "select the actual distribution directory");
  assert.deepEqual((await inventory(absolute)).toSorted(), paths, "Electron distribution differs from the verified official archive census");
  for (const expected of files) {
    const path = join(absolute, expected.path); const metadata = await lstat(path);
    assert.ok(metadata.isFile()); assert.equal(metadata.size, expected.bytes, expected.path);
    assert.equal(digest(await readFile(path)), expected.sha256, expected.path);
  }
  assert.equal((await readFile(join(absolute, "version"), "utf8")).trim(), version);
  const packagePath = createRequire(import.meta.url).resolve("electron/package.json");
  assert.equal(object(JSON.parse(await readFile(packagePath, "utf8")))["version"], version);
  const declarationBytes = await readFile(join(dirname(packagePath), "electron.d.ts"));
  assert.equal(declarationBytes.length, declarations["bytes"]); assert.equal(digest(declarationBytes), declarations["sha256"]);
  const executable = files.find(row => row.path === "electron"); assert.ok(executable);
  const helper = await lstat(join(absolute, "chrome-sandbox"));
  return { executablePath: join(absolute, "electron"), evidence: { version, archiveSha256: text(archive["sha256"]),
    declarationsSha256: digest(declarationBytes), executableSha256: executable.sha256,
    inputManifestSha256: digest(manifestBytes), files: files.length, distributionBytes: files.reduce((sum, row) => sum + row.bytes, 0),
    expectedNode: text(input["node"]), expectedChromium: text(input["chromium"]), sandboxOwnerUid: helper.uid, sandboxMode: helper.mode & 0o7777 } };
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const mode = process.argv[2]; const directory = process.argv[3]; assert.ok(directory !== undefined && directory.length > 0 && (mode === "install" || mode === "verify"));
  process.stdout.write(JSON.stringify(await selectedElectron(mode === "install" ? await install(directory) : directory), null, 2) + "\n");
}
