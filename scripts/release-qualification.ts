import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { electronBrowserHostExpectedCases, portableBrowserHostExpectedCases } from "./client-qualification-census.ts";

const clients = [
  { name: "client-firefox-linux-x64", engine: "firefox", platform: "linux", architecture: "x64" },
  { name: "client-webkit-macos-arm64", engine: "webkit", platform: "darwin", architecture: "arm64" },
  { name: "client-electron-windows-x64", engine: "electron", platform: "win32", architecture: "x64" },
  { name: "client-electron-macos-arm64", engine: "electron", platform: "darwin", architecture: "arm64" },
  { name: "client-electron-macos-x64", engine: "electron", platform: "darwin", architecture: "x64" },
] as const;
const gates = {
  native: { path: ".github/workflows/ci.yml", jobs: ["native-library", "native-library-node26", "native-qualification-gate"] },
  admission: { path: ".github/workflows/repository-admission.yml", jobs: ["admission / repository-admission"] },
  clients: { path: ".github/workflows/client-platform-qualification.yml", jobs: [...clients.map(client => client.name), "client-archive-identity"] },
} as const;
type Gate = keyof typeof gates;
interface Run { readonly id: number; readonly attempt: number }

function record(value: unknown): Record<string, unknown> {
  assert.ok(typeof value === "object" && value !== null && !Array.isArray(value));
  return value as Record<string, unknown>;
}
function records(value: unknown): Record<string, unknown>[] {
  assert.ok(Array.isArray(value));
  return value.map(record);
}
function integer(value: unknown): number {
  assert.ok(typeof value === "number" && Number.isSafeInteger(value) && value > 0);
  return value;
}
function validateSource(source: string): void {
  assert.match(source, /^[a-f0-9]{40}$/u, "require an exact source SHA");
}
function successful(value: Record<string, unknown>, label: string): void {
  assert.equal(value["status"], "completed", label + " is not completed");
  assert.equal(value["conclusion"], "success", label + " did not succeed");
}

export function selectQualifiedRun(pages: unknown, source: string, gate: Gate): Run {
  validateSource(source);
  const matches = records(pages).flatMap(page => records(page["workflow_runs"])).filter(run =>
    run["path"] === gates[gate].path && run["head_sha"] === source && run["event"] === "push" && run["head_branch"] === "main");
  const newest = matches.toSorted((a, b) => integer(b["id"]) - integer(a["id"]))[0];
  assert.ok(newest, "missing exact-main push run: " + gate);
  successful(newest, "latest " + gate + " run");
  return { id: integer(newest["id"]), attempt: integer(newest["run_attempt"]) };
}

export function verifyQualifiedJobs(pages: unknown, source: string, gate: Gate, run: Run): void {
  validateSource(source);
  const jobs = records(pages).flatMap(page => records(page["jobs"]));
  for (const name of gates[gate].jobs) {
    const matches = jobs.filter(job => job["name"] === name);
    assert.equal(matches.length, 1, "missing or duplicate required job: " + name);
    const job = record(matches[0]);
    assert.equal(job["run_id"], run.id, name + " run");
    assert.equal(job["run_attempt"], run.attempt, name + " attempt");
    assert.equal(job["head_sha"], source, name + " source");
    successful(job, name);
  }
}

function json(path: string): Record<string, unknown> {
  return record(JSON.parse(readFileSync(path, "utf8")));
}
export function verifyClientArchives(directory: string, source: string, archivePath: string, lock: string, attempt: number): void {
  integer(attempt);
  validateSource(source);
  assert.match(lock, /^[a-f0-9]{64}$/u);
  const filename = basename(archivePath);
  assert.match(filename, /^live-module-updates-[0-9]+\.[0-9]+\.[0-9]+\.tgz$/u);
  const bytes = readFileSync(archivePath);
  assert.ok(bytes.length > 0);
  const expected = { source, node: "v24.22.3", compiler: "7.0.2",
    archive: createHash("sha256").update(bytes).digest("hex"),
    integrity: "sha512-" + createHash("sha512").update(bytes).digest("base64"), rootLockSha256: lock };
  for (const client of clients) {
    const folder = join(directory, client.name + "-attempt-" + attempt, client.engine === "electron" ? "browser-host-electron" : "browser-host-portable");
    const identity = json(join(folder, "identities.json"));
    const result = json(join(folder, "native-results.json"));
    for (const [key, value] of Object.entries(expected)) {
      assert.equal(identity[key], value, client.name + " identity " + key);
      assert.equal(result[key], value, client.name + " result " + key);
    }
    assert.ok(readFileSync(join(folder, filename)).equals(bytes), client.name + " archive bytes");
    assert.equal(result["complete"], true, client.name + " incomplete");
    const rows = records(result["rows"]);
    assert.ok(rows.every(row => typeof row["name"] === "string" && row["outcome"] === "passed"), client.name + " invalid or failed native cases");
    const expectedCases = client.engine === "electron" ? electronBrowserHostExpectedCases : portableBrowserHostExpectedCases;
    assert.deepEqual(rows.map(row => row["name"]).toSorted(), expectedCases.toSorted(), client.name + " native case census");
    const native = client.engine === "electron" ? record(result["native"]) : result;
    assert.equal(native["platform"], client.platform, client.name + " platform");
    assert.equal(native["architecture"], client.architecture, client.name + " architecture");
    if (client.engine !== "electron") { assert.equal(result["engine"], client.engine); }
  }
}

if (import.meta.main) {
  const [mode, source, subject, first, second] = process.argv.slice(2);
  assert.ok(source && subject);
  if (mode === "archives") {
    assert.ok(first && second);
    verifyClientArchives(subject, source, first, createHash("sha256").update(readFileSync("pnpm-lock.yaml")).digest("hex"), integer(Number(second)));
    console.log("All five native clients qualified the same archive and root lock");
  } else {
    assert.ok(subject === "native" || subject === "admission" || subject === "clients");
    const pages: unknown = JSON.parse(readFileSync(0, "utf8"));
    if (mode === "select") {
      assert.ok(first === undefined && second === undefined);
      console.log(JSON.stringify(selectQualifiedRun(pages, source, subject)));
    } else {
      assert.equal(mode, "jobs");
      verifyQualifiedJobs(pages, source, subject, { id: integer(Number(first)), attempt: integer(Number(second)) });
    }
  }
}
