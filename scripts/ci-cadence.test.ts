import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parse } from "yaml";
import { parseCiWorkflowPolicy, validateCiWorkflow } from "@agent-teams/engineering-foundation/ci-workflow";

type Row = Record<string, unknown>;
function record(value: unknown): Row {
  assert.ok(typeof value === "object" && value !== null && !Array.isArray(value));
  return value as Row;
}
function rows(value: unknown): Row[] { assert.ok(Array.isArray(value)); return value.map(record); }
function text(value: unknown): string { assert.equal(typeof value, "string"); return value as string; }
async function workflow(path: string): Promise<Row> {
  const parsed: unknown = parse(await readFile(new URL("../.github/workflows/" + path, import.meta.url), "utf8"));
  return record(parsed);
}
const native = await workflow("ci.yml");
const clients = await workflow("client-platform-qualification.yml");
const feedbackPolicy: unknown = parse(await readFile(new URL("../architecture/foundation/quality-gates.yaml", import.meta.url), "utf8"));
const packageData: unknown = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
const nativeJobs = record(native["jobs"]);
const clientJobs = record(clients["jobs"]);
const job = (jobs: Row, name: string) => record(jobs[name]);
const steps = (value: Row) => rows(value["steps"]);
function step(value: Row, name: string): Row {
  const found = steps(value).filter(item => item["name"] === name);
  assert.equal(found.length, 1, name); return record(found[0]);
}
function guard(value: Row, expectedEnv: Row): string {
  assert.deepEqual(value["env"], expectedEnv);
  assert.equal(value["if"], undefined);
  assert.equal(value["continue-on-error"], undefined);
  assert.ok(value["shell"] === undefined || value["shell"] === "bash");
  return text(value["run"]);
}
type Fixture = Record<string, string | undefined>;
function execute(payload: string, fixture: Fixture): number {
  const env: Record<string, string> = { PATH: process.env["PATH"] ?? "/usr/bin:/bin" };
  for (const [key, value] of Object.entries(fixture)) { if (value !== undefined) { env[key] = value; } }
  // Only the selected workflow's built-in test/printf guards run here.
  const result = spawnSync("/bin/bash", ["-c", payload], { env, encoding: "utf8", timeout: 5_000, maxBuffer: 65_536 });
  assert.equal(result.error, undefined);
  assert.equal(result.signal, null);
  assert.notEqual(result.status, null);
  return result.status as number;
}
function admitsOnlyLiteralEvidence(payload: string, valid: Fixture): void {
  assert.equal(execute(payload, valid), 0);
  for (const key of Object.keys(valid)) {
    for (const invalid of [undefined, "", "failure", "cancelled", "skipped", "abandoned", "unknown", "TRUE", "1", "success\n", "true", "false", "success"]) {
      if (invalid === valid[key]) { continue; }
      assert.notEqual(execute(payload, { ...valid, [key]: invalid }), 0, `${key}=${String(invalid)}`);
    }
  }
}

const policyInput: unknown = parse(await readFile(new URL("../architecture/foundation/ci-workflows.yaml", import.meta.url), "utf8"));
const policy = parseCiWorkflowPolicy(policyInput);
function declared(id: string) {
  const result = policy.workflows.find(item => item.id === id);
  assert.ok(result, id);
  return result;
}

await test("installed Foundation owns cadence and rejects qualification drift", () => {
  assert.deepEqual(validateCiWorkflow(declared("native"), native), []);
  assert.deepEqual(validateCiWorkflow(declared("clients"), clients), []);
  const forgedClient = structuredClone(clients);
  job(record(forgedClient["jobs"]), "client")["name"] = "client-webkit-macos-arm64";
  assert.ok(validateCiWorkflow(declared("clients"), forgedClient).length > 0, "deferred jobs cannot publish an unconditional canonical name");
  const omittedGuard = structuredClone(clients);
  steps(job(record(omittedGuard["jobs"]), "client"))[0]!["if"] = "false";
  assert.ok(validateCiWorkflow(declared("clients"), omittedGuard).length > 0, "shared guard cannot be skipped");
  const conditionalNative = structuredClone(native);
  job(record(conditionalNative["jobs"]), "selection")["if"] = "false";
  assert.ok(validateCiWorkflow(declared("native"), conditionalNative).length > 0, "admission's native ancestor closure stays unconditional");
});

await test("native execution stays unconditional and shared guards reject incomplete evidence", () => {
  assert.deepEqual(feedbackPolicy, {
    schemaVersion: 1,
    packageManager: "pnpm",
    profiles: [{ id: "ci-feedback", concurrency: 2, tasks: [{ id: "check:fast" }, { id: "test:ci-contracts" }] }],
  }, "feedback retains both existing pre-native checks");
  const scripts = record(record(packageData)["scripts"]);
  assert.equal(scripts["ci:feedback"], "agent-teams-foundation gate run ci-feedback");
  assert.equal(scripts["test:ci-contracts"], "node --test scripts/select-node26.test.ts scripts/ci-cadence.test.ts");
  assert.equal(record(native["on"])["pull_request"], null);
  for (const id of ["selection", "cadence-tests", "check", "root-runtime"]) {
    assert.equal(job(nativeJobs, id)["if"], undefined);
  }
  const check = job(nativeJobs, "check"), feedback = job(nativeJobs, "cadence-tests");
  assert.equal(check["name"], "${{ matrix.name }}");
  assert.deepEqual(check["needs"], ["selection", "cadence-tests"]);
  assert.equal(step(feedback, "Check existing fast gates and cadence contracts before native preparation")["run"], "pnpm ci:feedback");
  const aggregate = job(nativeJobs, "qualification");
  assert.equal(aggregate["name"], "native-qualification-gate");
  assert.ok(aggregate["if"] === "always()" || aggregate["if"] === "${{ always() }}");
  admitsOnlyLiteralEvidence(guard(step(aggregate, "Validate CI qualification request"), {
    FOUNDATION_RESULT_0: "${{ needs.selection.result }}",
    FOUNDATION_RESULT_1: "${{ needs.cadence-tests.result }}",
    FOUNDATION_RESULT_2: "${{ needs.check.result }}",
    FOUNDATION_RESULT_3: "${{ needs.root-runtime.result }}",
  }), { FOUNDATION_RESULT_0: "success", FOUNDATION_RESULT_1: "success", FOUNDATION_RESULT_2: "success", FOUNDATION_RESULT_3: "success" });
  const selected = guard(step(aggregate, "Require classification and every selected runtime"), {
    NODE26_SELECTED: "${{ needs.selection.outputs.node26 }}",
  });
  for (const value of ["true", "false"]) assert.equal(execute(selected, { NODE26_SELECTED: value }), 0);
  for (const value of [undefined, "", "unknown", "TRUE", "success"]) assert.notEqual(execute(selected, { NODE26_SELECTED: value }), 0);
});

await test("client execution and archive identity reject deferred or incomplete qualification", () => {
  const common = {
    FOUNDATION_REQUEST_RESULT: "${{ needs.cadence.result }}",
    FOUNDATION_REQUESTED: "${{ needs.cadence.outputs.requested }}",
  };
  admitsOnlyLiteralEvidence(guard(step(job(clientJobs, "client"), "Validate CI qualification request"), common), {
    FOUNDATION_REQUEST_RESULT: "success", FOUNDATION_REQUESTED: "true",
  });
  admitsOnlyLiteralEvidence(guard(step(job(clientJobs, "client-archive-identity"), "Validate CI qualification request"), {
    ...common, FOUNDATION_RESULT_0: "${{ needs.client.result }}",
  }), { FOUNDATION_REQUEST_RESULT: "success", FOUNDATION_REQUESTED: "true", FOUNDATION_RESULT_0: "success" });
});

await test("cadence preserves exact native profiles, original execution and attempt-bound archive joins", () => {
  const check = job(nativeJobs, "check"), client = job(clientJobs, "client");
  const runtimeFallback = '[{"node":"24.22.3","name":"native-library","artifact":"native-library-evidence"},{"node":"26.12.1","name":"native-library-node26","artifact":"native-library-evidence-node26"}]';
  assert.equal(record(record(check["strategy"])["matrix"])["include"], "${{ fromJSON(needs.selection.outputs.runtimes || '" + runtimeFallback + "') }}");
  assert.deepEqual(record(record(client["strategy"])["matrix"])["include"], [
    { profile: "firefox-linux-x64", runner: "ubuntu-24.04", engine: "firefox" },
    { profile: "webkit-macos-arm64", runner: "macos-15", engine: "webkit" },
    { profile: "electron-windows-x64", runner: "windows-2025", engine: "electron" },
    { profile: "electron-macos-arm64", runner: "macos-15", engine: "electron" },
    { profile: "electron-macos-x64", runner: "macos-15-intel", engine: "electron" },
  ]);
  assert.equal(check["runs-on"], "ubuntu-24.04");
  assert.equal(client["runs-on"], "${{ matrix.runner }}");
  assert.equal(record(check["strategy"])["fail-fast"], false);
  assert.equal(record(client["strategy"])["fail-fast"], false);
  assert.equal(step(check, "Execute every native library gate")["run"], "pnpm check");
  assert.equal(step(client, "Exercise installed browser package")["run"], "node --test tests/module/browser-host-engine-check.ts");
  assert.equal(step(client, "Exercise installed renderer and app restart")["run"], "node --test tests/module/browser-host-electron.test.ts");
  for (const value of [step(check, "Execute every native library gate"), step(job(clientJobs, "client-archive-identity"), "Require identical installed archives from every native client")]) {
    assert.equal(value["if"], undefined, "qualification payload cannot be conditionally omitted");
  }
  assert.equal(record(step(check, "Retain actual qualification evidence")["with"])["name"], "${{ matrix.artifact }}-attempt-${{ github.run_attempt }}");
  assert.equal(record(step(client, "Retain exact native observations")["with"])["name"], "client-${{ matrix.profile }}-attempt-${{ github.run_attempt }}");
  const archive = job(clientJobs, "client-archive-identity");
  const download = steps(archive).filter(item => text(item["uses"] ?? "").startsWith("actions/download-artifact@"));
  assert.equal(download.length, 1);
  assert.equal(record(record(download[0])["with"])["pattern"], "client-*-attempt-${{ github.run_attempt }}");
  assert.equal(record(record(download[0])["with"])["merge-multiple"], false);
  const archiveCommand = text(step(archive, "Require identical installed archives from every native client")["run"]);
  assert.ok(archiveCommand.includes('node scripts/release-qualification.ts archives "$QUALIFICATION_SOURCE_SHA" "$directory"'));
  assert.ok(archiveCommand.includes('"$directory/client-firefox-linux-x64-attempt-$GITHUB_RUN_ATTEMPT/browser-host-portable/live-module-updates-$version.tgz" "$GITHUB_RUN_ATTEMPT"'));
  for (const jobs of [nativeJobs, clientJobs]) {
    for (const value of Object.values(jobs).map(record)) {
      assert.equal(value["continue-on-error"], undefined);
      for (const item of steps(value)) { assert.equal(item["continue-on-error"], undefined); }
    }
  }
});
