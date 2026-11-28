import assert from "node:assert/strict";
import { ArtifactError } from "@extension-foundation/node-artifact";
import type { UpdateSnapshot } from "../../src/index.ts";
import type { EfFixtureInput, EfLoaderCase } from "./ef-contract.ts";
import { createEfHost, type EfHost } from "./ef-host.ts";

async function useful(host: EfHost, expected: string): Promise<void> {
  const reply = await host.runtime.invoke({ kind: "view" });
  assert.equal(reply.status, "returned"); assert.equal(reply.value.kind, "view");
  assert.equal(reply.value.text, expected, "e.native-useful-result");
}

function failed(host: EfHost, result: UpdateSnapshot, generation: string, code: string): void {
  assert.equal(result.preparation.status, "failed", "e.failed-preparation");
  const cause = result.preparation.cause;
  if (code === "e.signed-import-failure") {
    assert.ok(cause instanceof Error); assert.equal(cause.message, code, "e.original-import-error");
  } else { assert.ok(cause instanceof ArtifactError); assert.equal(cause.code, code); }
  assert.equal(result.publication.status, "not-requested");
  assert.equal(host.alive(generation), false); assert.equal(host.releases(generation), 1, "e.exact-refused-native-owner");
  assert.ok(host.foreignIntact());
}

async function evaluationCapacity(host: EfHost): Promise<void> {
  const first = await host.start().completion;
  assert.equal(first.publication.status, "committed"); assert.equal(first.adoption.status, "observed");
  await useful(host, "signed:B:SEED");
  assert.equal(host.evaluations(), 1); assert.equal(host.authorizationCalls(), 2, "e.current-authority-rechecked");
  const originalId = host.evaluated()?.evaluationId; assert.ok(originalId !== undefined && originalId.length > 0);
  const replay = await host.start().completion;
  assert.deepEqual(replay.publication, first.publication, "e.original-attempt-receipt");
  assert.equal(host.evaluations(), 1, "e.replay-does-not-evaluate"); assert.equal(host.authorizationCalls(), 2);
  const second = await host.start("C").completion;
  assert.equal(second.publication.status, "committed"); await useful(host, "signed:C:seed!");
  assert.notEqual(host.evaluated()?.evaluationId, originalId, "e.same-bytes-fresh-evaluation");
  assert.equal(host.releases("B"), 1, "e.logical-retirement-does-not-refund");
  const overflow = await host.start("D").completion;
  if (host.evaluations() !== 2) { assert.fail("e.no-evaluation-at-capacity"); }
  failed(host, overflow, "D", "artifact.denied");
  assert.equal(host.loader().refusal, "evaluations"); assert.equal(host.loader().used.evaluations, 2);
  assert.equal(host.authority.publicationCalls(), 2); await useful(host, "signed:C:seed!");
}

async function byteCapacity(host: EfHost, dimension: "sourceBytes" | "encodedSourceBytes" | "assetBytes"): Promise<void> {
  const result = await host.start().completion;
  if (host.evaluations() !== 0) { assert.fail("e.no-evaluation-at-byte-bound"); }
  failed(host, result, "B", "artifact.denied");
  const snapshot = host.loader();
  assert.equal(snapshot.refusal, dimension); assert.equal(snapshot.used.evaluations, 0);
  assert.equal(snapshot.used.sourceBytes, 0); assert.equal(snapshot.used.encodedSourceBytes, 0); assert.equal(snapshot.used.assetBytes, 0);
  const kind = dimension === "assetBytes" ? "asset" : "module";
  const file = host.verified()?.files.find(entry => entry.kind === kind); assert.ok(file);
  const required = dimension === "encodedSourceBytes" ? 4 * Math.ceil(file.size / 3) : file.size;
  assert.equal(required, snapshot.limits[dimension] + 1, "e.verified-byte-boundary");
  if (dimension === "assetBytes") {
    assert.equal(snapshot.used.assetCopyBytes, 12, "e.copies-are-a-separate-account"); assert.equal(host.assetCopies().length, 1);
  }
  assert.equal(host.authority.publicationCalls(), 0); await useful(host, "A:seed");
}

async function failedEvaluation(host: EfHost, invalidExports: boolean): Promise<void> {
  const result = await host.start().completion;
  assert.equal(host.evaluations(), 1, "e.failure-after-actual-evaluation");
  failed(host, result, "B", invalidExports ? "artifact.exports" : "e.signed-import-failure");
  const charged = host.loader().used;
  assert.equal(charged.evaluations, 1); assert.ok(charged.sourceBytes > 0 && charged.encodedSourceBytes > charged.sourceBytes);
  const again = await host.start("C").completion;
  assert.equal(host.evaluations(), 1, "e.failed-evaluation-retains-budget");
  failed(host, again, "C", "artifact.denied");
  assert.deepEqual(host.loader().used, charged, "e.no-failed-evaluation-refund");
  assert.equal(host.loader().refusal, "evaluations"); assert.equal(host.authority.publicationCalls(), 0);
  await useful(host, "A:seed");
}

async function assetCapacity(host: EfHost, dimension: "assetCopyBytes" | "assetCopies"): Promise<void> {
  const result = await host.start().completion;
  assert.equal(result.publication.status, "committed"); await useful(host, "signed:B:SEED");
  assert.deepEqual(host.assetCopies(), [{ generation: "B", path: "note.txt", content: "asset β🌿", bytes: 12 }], "e.actual-verified-asset-copy");
  assert.equal(host.loader().used.assetBytes, 12); assert.equal(host.loader().used.assetCopyBytes, 12);
  assert.equal(host.loader().used.assetCopies, 1); assert.equal(host.loader().used.evaluations, 1);
  const overflow = await host.start("C").completion;
  assert.equal(host.evaluations(), 1, "e.asset-copy-refusal-before-next-import");
  failed(host, overflow, "C", "artifact.denied");
  assert.equal(host.loader().refusal, dimension); assert.equal(host.assetCopies().length, 1);
  assert.equal(host.loader().used.assetCopyBytes, 12); await useful(host, "signed:B:SEED");
}

async function postImportRevocation(host: EfHost): Promise<void> {
  const result = await host.start().completion;
  assert.equal(host.evaluations(), 1, "e.executed-before-post-import-revocation");
  assert.equal(host.authorizationCalls(), 2, "e.current-authority-rechecked");
  failed(host, result, "B", "artifact.denied");
  assert.equal(host.loader().used.evaluations, 1); assert.equal(host.formatCalls(), 0);
  assert.equal(host.authority.publicationCalls(), 0); await useful(host, "A:seed");
}

const scenarios: Readonly<Record<EfLoaderCase, (host: EfHost) => Promise<void>>> = {
  "evaluation-budget": evaluationCapacity,
  "source-byte-budget": host => byteCapacity(host, "sourceBytes"),
  "encoded-byte-budget": host => byteCapacity(host, "encodedSourceBytes"),
  "asset-byte-budget": host => byteCapacity(host, "assetBytes"),
  "failed-import-budget": host => failedEvaluation(host, false),
  "failed-exports-budget": host => failedEvaluation(host, true),
  "asset-copy-budget": host => assetCapacity(host, "assetCopyBytes"),
  "asset-count-budget": host => assetCapacity(host, "assetCopies"),
  "revoked-after-import": postImportRevocation,
};

function errorIdentity(cause: unknown) {
  return cause instanceof Error ? { name: cause.name, message: cause.message,
    code: "code" in cause && typeof cause.code === "string" ? cause.code : undefined } : { name: "NonError", message: typeof cause };
}

/** Only the first original error can be a negative witness; cleanup remains separate. */
export function reportEfFailure(name: string, cause: unknown) {
  let primary = cause;
  const cleanup: ReturnType<typeof errorIdentity>[] = [];
  while (primary instanceof AggregateError && primary.errors.length > 0) {
    cleanup.push(...primary.errors.slice(1).map((failure: unknown) => errorIdentity(failure)));
    primary = primary.errors[0];
  }
  return { name, outcome: "failed", primary: errorIdentity(primary), error: errorIdentity(cause), cleanup };
}

/** All execution witnesses come from the real signed artifact in this native process. */
export async function runEfLoaderConsumer(input: EfFixtureInput, name: EfLoaderCase): Promise<Record<string, unknown>> {
  const before = process.memoryUsage();
  const host = await createEfHost(input, false);
  let evidence: Record<string, unknown>;
  try {
    await useful(host, "A:seed"); await scenarios[name](host);
    evidence = { budget: host.loader(), evaluations: host.evaluations(), authorizationCalls: host.authorizationCalls(),
      verified: host.verified(), assetCopies: host.assetCopies(), canonicalHead: host.authority.observeHead() };
  } catch (cause) {
    const failures = [cause]; try { await host.dispose(); } catch (cleanup) { failures.push(cleanup); }
    if (failures.length > 1) { throw new AggregateError(failures, "e.loader-case-and-cleanup-failed", { cause }); }
    throw cause;
  }
  await host.dispose();
  return { name, outcome: "passed", ...evidence, memory: { before, after: process.memoryUsage(),
    meaning: "Native process observations, no GC or heap-unloading assertion" } };
}
