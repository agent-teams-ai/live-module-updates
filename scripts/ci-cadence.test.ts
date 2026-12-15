import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parse } from "yaml";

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
const nativeJobs = record(native["jobs"]);
const clientJobs = record(clients["jobs"]);
const job = (jobs: Row, name: string) => record(jobs[name]);
const steps = (value: Row) => rows(value["steps"]);
function step(value: Row, name: string): Row {
  const found = steps(value).filter(item => item["name"] === name);
  assert.equal(found.length, 1, name); return record(found[0]);
}
// Independent protected-name contract; hosted qualification owns expression evaluation.
const predicate = (owner: string) => `needs.${owner}.result != 'skipped' && (needs.${owner}.result != 'success' || needs.${owner}.outputs.requested != 'false')`;
const eligibility = (owner: string) => "${{ always() && (" + predicate(owner) + ") }}";
const named = (owner: string, selected: string, deferred: string) => "${{ (" + predicate(owner) + ") && " + selected + " || " + deferred + " }}";
const requested = "${{ github.event_name != 'pull_request' || github.event.action == 'labeled' || github.event.action == 'edited' || github.event.pull_request.draft == false }}";
const relevant = "${{ !(github.event_name == 'pull_request' && ((github.event.action == 'labeled' && !(github.event.label.name == 'ci:full' || startsWith(github.event.label.name, 'ci:full:'))) || (github.event.action == 'edited' && github.event.changes.base == null && (github.event.changes.title != null || github.event.changes.body != null)))) }}";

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
function admitsOnlyLiteralEvidence(payload: string, valid: Fixture, node26 = false): void {
  assert.equal(execute(payload, valid), 0);
  if (node26) { assert.equal(execute(payload, { ...valid, NODE26_SELECTED: "false" }), 0); }
  for (const key of Object.keys(valid)) {
    for (const invalid of [undefined, "", "failure", "cancelled", "skipped", "abandoned", "unknown", "TRUE", "1", "success\n", "true", "false", "success"]) {
      if (invalid === valid[key] || (node26 && key === "NODE26_SELECTED" && invalid === "false")) { continue; }
      assert.notEqual(execute(payload, { ...valid, [key]: invalid }), 0, `${key}=${String(invalid)}`);
    }
  }
}

await test("deferred client jobs cannot publish canonical qualification names", () => {
  for (const [value, owner, expectedName, needs] of [
    [job(clientJobs, "client"), "cadence", named("cadence", "format('client-{0}', matrix.profile)", "format('deferred-client-{0}', matrix.profile)"), "cadence"],
    [job(clientJobs, "client-archive-identity"), "cadence", named("cadence", "'client-archive-identity'", "'deferred-client-archive-identity'"), ["cadence", "client"]],
  ] as const) {
    assert.equal(value["name"], expectedName);
    assert.equal(value["if"], eligibility(owner));
    assert.deepEqual(value["needs"], needs);
  }
  for (const [value, owner] of [[clients, "cadence"]] as const) {
    const jobs = record(value["jobs"]), request = job(jobs, owner);
    assert.equal(request["if"], relevant);
    assert.equal(record(request["outputs"])["requested"], requested);
    assert.deepEqual(record(record(value["on"])["pull_request"])["types"], ["opened", "synchronize", "reopened", "labeled", "edited"]);
    assert.deepEqual(record(record(value["on"])["push"])["branches"], ["main"]);
    assert.ok(Object.hasOwn(record(value["on"]), "workflow_dispatch"));
  }
});

await test("admitted native workflow remains unconditional with contract feedback required", () => {
  assert.equal(record(native["on"])["pull_request"], null);
  assert.deepEqual(record(record(native["on"])["push"])["branches"], ["main"]);
  assert.ok(Object.hasOwn(record(native["on"]), "workflow_dispatch"));
  assert.equal(job(nativeJobs, "selection")["if"], undefined);
  assert.equal(record(job(nativeJobs, "selection")["outputs"])["requested"], undefined);
  const check = job(nativeJobs, "check"), feedback = job(nativeJobs, "cadence-tests");
  assert.equal(check["name"], "${{ matrix.name }}");
  assert.equal(check["if"], undefined);
  assert.deepEqual(check["needs"], ["selection", "cadence-tests"]);
  assert.equal(feedback["if"], undefined);
  const feedbackPayload = text(step(feedback, "Check existing fast gates and cadence contracts before native preparation")["run"]);
  assert.ok(feedbackPayload.includes("pnpm check:fast"));
  assert.ok(feedbackPayload.includes("node --test scripts/select-node26.test.ts scripts/ci-cadence.test.ts"));
  const aggregate = job(nativeJobs, "qualification");
  assert.equal(aggregate["name"], "native-qualification-gate");
  assert.equal(aggregate["if"], "always()");
  assert.deepEqual(aggregate["needs"], ["selection", "cadence-tests", "check"]);
  const common = {
    SELECTION_RESULT: "${{ needs.selection.result }}",
    CONTRACT_RESULT: "${{ needs.cadence-tests.result }}",
  };
  assert.equal(aggregate["runs-on"], "ubuntu-24.04");
  assert.equal(steps(aggregate).length, 1);
  admitsOnlyLiteralEvidence(guard(record(steps(aggregate)[0]), {
    ...common, NATIVE_RESULT: "${{ needs.check.result }}", NODE26_SELECTED: "${{ needs.selection.outputs.node26 }}",
  }), { SELECTION_RESULT: "success", CONTRACT_RESULT: "success", NATIVE_RESULT: "success", NODE26_SELECTED: "true" }, true);
});

await test("actual client and archive guards reject deferred requests and incomplete native clients", () => {
  const common = { CADENCE_RESULT: "${{ needs.cadence.result }}", QUALIFICATION_REQUESTED: "${{ needs.cadence.outputs.requested }}" };
  admitsOnlyLiteralEvidence(guard(record(steps(job(clientJobs, "client"))[0]), common), {
    CADENCE_RESULT: "success", QUALIFICATION_REQUESTED: "true",
  });
  admitsOnlyLiteralEvidence(guard(record(steps(job(clientJobs, "client-archive-identity"))[0]), {
    ...common, CLIENT_RESULT: "${{ needs.client.result }}",
  }), { CADENCE_RESULT: "success", QUALIFICATION_REQUESTED: "true", CLIENT_RESULT: "success" });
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
