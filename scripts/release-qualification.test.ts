import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { selectQualifiedRun, verifyQualifiedJobs, verifyClientArchives } from "./release-qualification.ts";
import { electronBrowserHostExpectedCases, portableBrowserHostExpectedCases } from "./client-qualification-census.ts";

const source = "a".repeat(40);
const older = { id: 1, run_attempt: 1, path: ".github/workflows/ci.yml", head_sha: source,
  event: "push", head_branch: "main", status: "completed", conclusion: "success" };
const run = { id: 2, attempt: 3 };
const selected = { ...older, id: run.id, run_attempt: run.attempt };
const runPages = (...workflow_runs: unknown[]) => [{ workflow_runs }];
const jobPages = (...jobs: unknown[]) => [{ jobs }];
const job = (name: string) => ({ name, run_id: run.id, run_attempt: run.attempt, head_sha: source, status: "completed", conclusion: "success" });
const nativeJobs = ["native-library", "native-library-node26", "native-qualification-gate"].map(job);
const profileInputs = [
  ["client-firefox-linux-x64", "browser-host-portable", "firefox", "linux", "x64"],
  ["client-webkit-macos-arm64", "browser-host-portable", "webkit", "darwin", "arm64"],
  ["client-electron-windows-x64", "browser-host-electron", "electron", "win32", "x64"],
  ["client-electron-macos-arm64", "browser-host-electron", "electron", "darwin", "arm64"],
  ["client-electron-macos-x64", "browser-host-electron", "electron", "darwin", "x64"],
] as const;

await test("release selects the latest exact-main successful run across pages", () => {
  assert.deepEqual(selectQualifiedRun([...runPages(older), ...runPages(selected)], source, "native"), run);
  for (const foreign of [{ event: "pull_request" }, { head_branch: "other" }, { head_sha: "b".repeat(40) }]) {
    assert.throws(() => selectQualifiedRun(runPages({ ...selected, ...foreign }), source, "native"), /missing exact-main/u);
  }
});
await test("a newer failed, pending or skipped run cannot be replaced with historical success", () => {
  for (const result of [{ status: "in_progress", conclusion: null }, { conclusion: "failure" }, { conclusion: "skipped" }]) {
    assert.throws(() => selectQualifiedRun(runPages(older, { ...selected, ...result }), source, "native"), /latest native run/u);
  }
});
await test("all selected native jobs must pass in the same run attempt and source", () => {
  verifyQualifiedJobs(jobPages(...nativeJobs), source, "native", run);
  assert.throws(() => verifyQualifiedJobs(jobPages(...nativeJobs.slice(1)), source, "native", run), /missing or duplicate/u);
  assert.throws(() => verifyQualifiedJobs(jobPages(...nativeJobs, job("native-library")), source, "native", run), /missing or duplicate/u);
  for (const change of [{ run_id: 1 }, { run_attempt: 2 }, { head_sha: "b".repeat(40) }, { status: "queued" }, { conclusion: "skipped" }]) {
    assert.throws(() => verifyQualifiedJobs(jobPages({ ...job("native-library"), ...change }, ...nativeJobs.slice(1)), source, "native", run), /native-library/u);
  }
});
await test("release requires all five native clients, archive identity and repository admission", () => {
  const jobs = profileInputs.map(([name]) => job(name));
  assert.throws(() => verifyQualifiedJobs(jobPages(...jobs), source, "clients", run), /client-archive-identity/u);
  verifyQualifiedJobs(jobPages(...jobs, job("client-archive-identity")), source, "clients", run);
  verifyQualifiedJobs(jobPages(job("admission / repository-admission")), source, "admission", run);
  assert.throws(() => verifyQualifiedJobs(jobPages(), source, "admission", run), /repository-admission/u);
});

function archiveFixture(exercise: (input: { root: string; archive: string; lock: string; windows: string; identity: Record<string, unknown>; result: Record<string, unknown> }) => void): void {
  const root = mkdtempSync(join(tmpdir(), "lmu-release-evidence-"));
  try {
    const filename = "live-module-updates-0.5.0.tgz";
    const archive = join(root, filename);
    const bytes = Buffer.from("exact-archive-test-input");
    const lock = "c".repeat(64);
    const identity = { source, node: "v24.22.3", compiler: "7.0.2", archive: createHash("sha256").update(bytes).digest("hex"),
      integrity: "sha512-" + createHash("sha512").update(bytes).digest("base64"), rootLockSha256: lock };
    const common = { ...identity, complete: true };
    const rows = (names: readonly string[]) => names.map(name => ({ name, outcome: "passed" }));
    const result = { ...common, rows: rows(electronBrowserHostExpectedCases), native: { platform: "win32", architecture: "x64" } };
    writeFileSync(archive, bytes);
    for (const [name, folder, engine, platform, architecture] of profileInputs) {
      const directory = join(root, name + "-attempt-" + run.attempt, folder); mkdirSync(directory, { recursive: true });
      writeFileSync(join(directory, filename), bytes);
      writeFileSync(join(directory, "identities.json"), JSON.stringify(identity));
      writeFileSync(join(directory, "native-results.json"), JSON.stringify(engine === "electron"
        ? { ...common, rows: rows(electronBrowserHostExpectedCases), native: { platform, architecture } }
        : { ...common, rows: rows(portableBrowserHostExpectedCases), engine, platform, architecture }));
    }
    exercise({ root, archive, lock, windows: join(root, "client-electron-windows-x64-attempt-" + run.attempt, "browser-host-electron"), identity, result });
  } finally { rmSync(root, { recursive: true, force: true }); }
}
await test("all platform evidence must match the real candidate bytes and source", () => {
  archiveFixture(({ root, archive, lock, windows, identity, result }) => {
    verifyClientArchives(root, source, archive, lock, run.attempt);
    assert.throws(() => verifyClientArchives(root, source, archive, lock, run.attempt + 1), /ENOENT/u);
    assert.throws(() => verifyClientArchives(root, source, archive, lock, 0));
    const identityPath = join(windows, "identities.json");
    const resultPath = join(windows, "native-results.json");
    for (const change of [{ source: "b".repeat(40) }, { rootLockSha256: "d".repeat(64) }, { archive: "e".repeat(64) }]) {
      writeFileSync(identityPath, JSON.stringify({ ...identity, ...change }));
      assert.throws(() => verifyClientArchives(root, source, archive, lock, run.attempt), /windows-x64 identity/u);
    }
    writeFileSync(identityPath, JSON.stringify(identity));
    for (const change of [{ complete: false }, { rows: [] }, { rows: [{ outcome: "failed" }] }, { native: { platform: "darwin", architecture: "x64" } }]) {
      writeFileSync(resultPath, JSON.stringify({ ...result, ...change }));
      assert.throws(() => verifyClientArchives(root, source, archive, lock, run.attempt), /windows-x64/u);
    }
    writeFileSync(resultPath, JSON.stringify(result));
    writeFileSync(join(windows, "live-module-updates-0.5.0.tgz"), "different-bytes");
    assert.throws(() => verifyClientArchives(root, source, archive, lock, run.attempt), /archive bytes/u);
    rmSync(join(windows, "live-module-updates-0.5.0.tgz"));
    assert.throws(() => verifyClientArchives(root, source, archive, lock, run.attempt), /ENOENT/u);
  });
});

await test("native case evidence refuses truncated, duplicate and foreign scenarios even with complete true", () => {
  assert.equal(portableBrowserHostExpectedCases.length, 24);
  assert.equal(electronBrowserHostExpectedCases.length, 8);
  assert.equal(new Set(portableBrowserHostExpectedCases).size, 24);
  assert.equal(new Set(electronBrowserHostExpectedCases).size, 8);
  archiveFixture(({ root, archive, lock, windows, result }) => {
    const path = join(windows, "native-results.json");
    const rows = electronBrowserHostExpectedCases.map(name => ({ name, outcome: "passed" }));
    const [first, second, ...rest] = rows;
    assert.ok(first && second);
    for (const invalid of [
      [first], [second, ...rest], [second, second, ...rest],
      [second, ...rest, { name: "unrecognized-case", outcome: "passed" }],
      [...rows, first], portableBrowserHostExpectedCases.map(name => ({ name, outcome: "passed" })),
    ]) {
      writeFileSync(path, JSON.stringify({ ...result, rows: invalid }));
      assert.throws(() => verifyClientArchives(root, source, archive, lock, run.attempt), /windows-x64 native case census/u);
    }
    writeFileSync(path, JSON.stringify({ ...result, rows: rows.toReversed() }));
    verifyClientArchives(root, source, archive, lock, run.attempt);
  });
});
