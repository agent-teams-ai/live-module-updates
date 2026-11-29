import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { EvidenceRow } from "../qualification/postgres-authority/scenarios.ts";
import { digest, object } from "./pack-operation.ts";

export const cohortOwnerNames = [
  "cohort-original-stop-before-ready-and-protocol-debt",
  "cohort-original-native-debit-through-stop",
  "cohort-reserved-control-with-four-data-flights",
  "cohort-bounded-replay-history-terminal-demand",
  "cohort-original-outcomes-after-lost-replies",
  "cohort-bounded-original-reservation-receipts",
] as const;
export const cohortOwnerControls = [
  "cohort-release-native-debit-before-exit-rejected",
  "cohort-data-consumes-cancellation-reserve-rejected",
] as const;

function execute(consumer: string, scenario: "lifecycle" | "debit" | "controls" | "history" | "observations" | "reservation-history", oracle?: string) {
  const result = spawnSync(process.execPath, [join(consumer, "out/cohort-owner-check.js"), scenario,
    join(consumer, "out/cohort-owner-probe.js")], { cwd: consumer, encoding: "utf8", timeout: 20_000, maxBuffer: 2_097_152 });
  assert.equal(result.error, undefined, result.stderr); assert.equal(result.signal, null, result.stderr);
  assert.equal(result.status, oracle === undefined ? 0 : 1, result.stdout + result.stderr);
  const report = object(JSON.parse(result.stdout.trim()));
  assert.equal(report["scenario"], scenario); assert.equal(report["cleanupComplete"], true, result.stdout + result.stderr);
  assert.equal(report["passed"], oracle === undefined); assert.equal(report["failureCount"], oracle === undefined ? 0 : 1, result.stderr);
  if (oracle !== undefined) {
    assert.ok(typeof report["firstFailure"] === "string" && report["firstFailure"].includes(oracle), result.stdout + result.stderr);
    assert.ok(result.stderr.includes(oracle), "defect failed outside its selected native oracle");
  }
  return { report, stdoutSha256: digest(result.stdout), stderrSha256: digest(result.stderr) };
}

export async function runCohortOwnerCases(consumer: string): Promise<readonly EvidenceRow[]> {
  const owner = join(consumer, "out/cohort-owner.js"); const original = await readFile(owner, "utf8");
  const originalSha256 = digest(original);
  const rows: EvidenceRow[] = [];
  const scenarios = ["lifecycle", "debit", "controls", "history", "observations", "reservation-history"] as const;
  for (const [index, scenario] of scenarios.entries()) {
    const name = cohortOwnerNames[index]; assert.ok(name !== undefined);
    rows.push({ name, outcome: "passed", evidence: { ...execute(consumer, scenario), originalSha256 } });
  }
  const defects = [
    { name: cohortOwnerControls[0], scenario: "debit", before: 'entry.phase = "stopping";',
      after: 'entry.charged = false; entry.phase = "stopping";', oracle: "cohort.original-native-debit-retained" },
    { name: cohortOwnerControls[1], scenario: "controls", before: 'lane === "cancel" && entry.cancelPending >= 1',
      after: 'lane === "cancel" && (entry.cancelPending >= 1 || entry.dataPending >= 4)', oracle: "cohort.reserved-cancellation-under-data-pressure" },
  ] as const;
  for (const defect of defects) {
    assert.equal(original.split(defect.before).length, 2, "one exact emitted cohort owner defect site");
    const mutated = original.replace(defect.before, defect.after);
    try {
      await writeFile(owner, mutated);
      const evidence = execute(consumer, defect.scenario, defect.oracle);
      rows.push({ name: defect.name, outcome: "rejected", evidence: { ...evidence, originalSha256,
        mutatedSha256: digest(mutated), oracle: defect.oracle, restored: true } });
    } finally { await writeFile(owner, original); }
    assert.equal(digest(await readFile(owner)), originalSha256, "original emitted native owner must be restored");
  }
  return rows;
}
