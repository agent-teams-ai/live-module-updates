import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { statSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { openCohortGeneration } from "./cohort-generation.ts";
import { cohortLane, createBoundedWriter, parseCohortRequest, readBoundedLines, type CohortLane } from "./cohort-wire.ts";
import { nativeDescriptors } from "./process-fixture.ts";
import type { CohortIdentity, CohortOperation, CohortOutcome, CohortReadiness, CohortRequest } from "./protocol.ts";

type InvocationOperation = Extract<CohortOperation, { readonly action: "invoke" }>;
interface Invocation {
  readonly digest: string;
  readonly generator: AsyncGenerator<Uint8Array, void, void>;
  readonly finalized: PromiseWithResolvers<void>;
  readonly chunks: Map<number, Promise<CohortOutcome>>;
  requested: number;
  cancelled: boolean;
  settled: boolean;
  reading: boolean;
  outstanding: boolean;
  cancellation?: Promise<void>;
}
const [suppliedLockPath, suppliedAssetPath] = process.argv.slice(2);
assert.ok(suppliedLockPath !== undefined && suppliedLockPath.length > 0
  && suppliedAssetPath !== undefined && suppliedAssetPath.length > 0 && process.argv.length === 4, "cohort.fixed-child-arguments");
const lockPath: string = suppliedLockPath; const assetPath: string = suppliedAssetPath;
const originalLock = statSync(lockPath);
assert.equal((await nativeDescriptors(process.pid, lockPath)).length, 1, "cohort.inherited-lock");
const output = createBoundedWriter(process.stdout);
let identity: CohortIdentity | undefined;
let sealed = false;
let ready = false;
let launch: { readonly digest: string; readonly result: Promise<CohortOutcome> } | undefined;
let stop: Promise<CohortOutcome> | undefined;
let inputClosedNormally = false;
let retainedChunkBytes = 0;
const generation = openCohortGeneration(assetPath, () => !sealed);
const invocations = new Map<string, Invocation>();
const active = new Set<Promise<unknown>>();
const normallyClosed = (): boolean => inputClosedNormally;
const admitted: Record<CohortLane, number> = { data: 0, initialization: 0, cancel: 0, stop: 0 };
const laneWrites: Record<CohortLane, Promise<void>> = {
  data: Promise.resolve(), initialization: Promise.resolve(), cancel: Promise.resolve(), stop: Promise.resolve(),
};
const digest = (value: unknown): string => createHash("sha256").update(JSON.stringify(value)).digest("hex");
function bound(): CohortIdentity { assert.ok(identity); return identity; }
function refused(operation: CohortOperation, reason: "capacity" | "conflicting-identity" | "invalid-state"): CohortOutcome {
  return { status: "refused", key: operation.key, reason };
}
function fail(operation: CohortOperation, cause: unknown): CohortOutcome {
  return { status: "failed", key: operation.key,
    error: cause instanceof Error ? cause.message.slice(0, 120) : "cohort.child-failed" };
}
async function prepare(operation: Extract<CohortOperation, { readonly action: "launch" }>): Promise<CohortOutcome> {
  if (launch !== undefined) {
    return launch.digest === digest(operation) ? launch.result : refused(operation, "conflicting-identity");
  }
  if (sealed) { return refused(operation, "invalid-state"); }
  const result = (async (): Promise<CohortOutcome> => {
    await generation.prepare(operation); assert.equal(sealed, false, "cohort.launch-sealed");
    const asset = generation.inspect();
    assert.ok(asset.descriptor !== undefined && asset.device !== undefined && asset.inode !== undefined && asset.composition !== undefined);
    const native: CohortReadiness = { observed: { pid: process.pid, lockDevice: originalLock.dev, lockInode: originalLock.ino },
      asset: { path: assetPath, descriptor: asset.descriptor, device: asset.device, inode: asset.inode }, evaluations: asset.evaluations, composition: asset.composition };
    ready = true; return { status: "ready", ...bound(), native };
  })();
  launch = { digest: digest(operation), result }; return result;
}
function invocation(operation: InvocationOperation): CohortOutcome {
  const previous = invocations.get(operation.invocationId);
  if (previous !== undefined) {
    return previous.digest === digest(operation) ? { status: "invoked", ...bound(), invocationId: operation.invocationId }
      : refused(operation, "conflicting-identity");
  }
  if (sealed || !ready) { return refused(operation, "invalid-state"); }
  if (invocations.size >= 64 || [...invocations.values()].filter(value => !value.settled).length >= 4) {
    return refused(operation, "capacity");
  }
  const finalized = Promise.withResolvers<void>(); void finalized.promise.catch(() => null);
  // The canonical snapshot was bounded before this operation was admitted.
  // Render only on actual demand; no parent callback or current-head lookup escapes.
  async function* produce(): AsyncGenerator<Uint8Array, void, void> {
    try {
      if (cancelled()) { return; }
      const result = new TextEncoder().encode(generation.render(operation.document));
      assert.ok(result.byteLength <= 16_384, "cohort.document-result-bound");
      for (let offset = 0; offset < result.byteLength; offset += 8192) {
        if (cancelled()) { return; }
        yield result.slice(offset, offset + 8192);
      }
    } finally { original.settled = true; finalized.resolve(); }
  }
  const original: Invocation = { digest: digest(operation), finalized, chunks: new Map(), requested: 0,
    cancelled: false, settled: false, reading: false, outstanding: false, generator: produce() };
  function cancelled(): boolean { return original.cancelled; }
  invocations.set(operation.invocationId, original);
  return { status: "invoked", ...bound(), invocationId: operation.invocationId };
}
function cancelInvocation(original: Invocation): Promise<void> {
  if (original.cancellation !== undefined) { return original.cancellation; }
  original.cancelled = true;
  original.cancellation = (async () => {
    try {
      await original.generator.return();
      // return() before the first demand skips generator finally; there was no
      // producer work to join, and this exact original still settles explicitly.
      original.settled = true; original.outstanding = false; original.finalized.resolve();
    } catch (cause) { original.finalized.reject(cause); throw cause; }
  })();
  return original.cancellation;
}
async function invocationControl(operation: Extract<CohortOperation, { readonly action: "next" | "cancel" | "finalized" }>): Promise<CohortOutcome> {
  const original = invocations.get(operation.invocationId);
  if (original === undefined) { return refused(operation, "invalid-state"); }
  if (operation.action === "cancel") {
    await cancelInvocation(original); return { status: "cancelled", ...bound(), invocationId: operation.invocationId };
  }
  if (operation.action === "finalized") {
    await original.finalized.promise; return { status: "finalized", ...bound(), invocationId: operation.invocationId };
  }
  const previous = original.chunks.get(operation.sequence); if (previous !== undefined) { return previous; }
  if (original.reading || operation.sequence !== original.requested || operation.sequence > 2) { return refused(operation, "invalid-state"); }
  if (!original.outstanding && [...invocations.values()].filter(value => value.outstanding).length >= 2) {
    return refused(operation, "capacity");
  }
  // A subsequent demand acknowledges the previous chunk. Reserve this new
  // outstanding slot before advancing the generator, independently of replay history.
  original.requested += 1; original.reading = true; original.outstanding = true;
  const result = (async (): Promise<CohortOutcome> => {
    try {
      const chunk = await original.generator.next();
      if (chunk.done === true) { original.settled = true; original.outstanding = false; original.finalized.resolve(); }
      else {
        assert.ok(chunk.value.byteLength <= 8192 && retainedChunkBytes + chunk.value.byteLength <= 1_048_576,
          "cohort.retained-stream-byte-bound");
        retainedChunkBytes += chunk.value.byteLength;
      }
      return { status: "chunk", ...bound(), invocationId: operation.invocationId, sequence: operation.sequence,
        done: chunk.done === true, base64: chunk.done === true ? "" : Buffer.from(chunk.value).toString("base64") };
    } finally { original.reading = false; }
  })();
  original.chunks.set(operation.sequence, result); return result;
}
function stopOriginal(): Promise<CohortOutcome> {
  if (stop !== undefined) { return stop; }
  sealed = true;
  stop = (async (): Promise<CohortOutcome> => {
    const originalCalls = await Promise.allSettled([...invocations.values()].map(cancelInvocation));
    const cleanup = await generation.close();
    if (launch !== undefined) { await launch.result.catch(() => null); }
    const failures = originalCalls.filter((value): value is PromiseRejectedResult => value.status === "rejected");
    assert.ok(cleanup.complete && cleanup.settled && failures.length === 0, "cohort.child-cleanup-incomplete");
    return { status: "disposed", ...bound(), disposition: { ...bound(), neverLaunched: false,
      processExited: false, captureSettled: false, assetReleased: generation.inspect().released || launch === undefined,
      stagingCleared: false, observed: { pid: process.pid, lockDevice: originalLock.dev, lockInode: originalLock.ino } } };
  })();
  return stop;
}
async function handle(operation: CohortOperation): Promise<CohortOutcome> {
  if (!("binding" in operation)) { return refused(operation, "invalid-state"); }
  if (identity === undefined) {
    if (operation.action !== "launch" && operation.action !== "stop") { return refused(operation, "invalid-state"); }
    identity = structuredClone({ key: operation.key, binding: operation.binding });
  }
  if (!isDeepStrictEqual(operation.key, identity.key) || !isDeepStrictEqual(operation.binding, identity.binding)) {
    return refused(operation, "conflicting-identity");
  }
  if (operation.action === "launch") { return prepare(operation); }
  if (operation.action === "stop") { return stopOriginal(); }
  if (operation.action === "invoke") { return invocation(operation); }
  if (operation.action === "next" || operation.action === "cancel" || operation.action === "finalized") { return invocationControl(operation); }
  return refused(operation, "invalid-state");
}
function reply(request: CohortRequest, outcome: CohortOutcome, lane: CohortLane): Promise<void> {
  const result = laneWrites[lane].then(() => output.write({ type: "native-result", id: request.id, outcome }, lane === "initialization" ? "data" : lane));
  laneWrites[lane] = result; return result;
}
function dispatch(line: string): void {
  const request = parseCohortRequest(JSON.parse(line)); const lane = cohortLane(request.operation);
  const limit = lane === "data" ? 4 : 1;
  assert.ok(admitted[lane] < limit, "cohort.child-pending-bound"); admitted[lane] += 1;
  // Do not await held data handlers in the reader: reserved cancel/stop must enter.
  const original = handle(request.operation).catch((cause: unknown) => fail(request.operation, cause)).then(async outcome => {
    await reply(request, outcome, lane);
    if (request.operation.action === "stop" && outcome.status === "disposed") { inputClosedNormally = true; process.stdin.destroy(); }
    return null;
  });
  active.add(original);
  void original.then(() => { admitted[lane] -= 1; active.delete(original); return null; },
    () => { process.exitCode = 1; process.stdin.destroy(); return null; });
}
try {
  try { await readBoundedLines(process.stdin, 262_144, dispatch); }
  catch (cause) { if (!normallyClosed()) { throw cause; } }
  await Promise.all(active); await output.idle();
  if (stop === undefined) { await stopOriginal(); }
} catch (cause) {
  process.stderr.write((cause instanceof Error ? cause.stack : "cohort child failed") + "\n");
  process.exitCode = 1; process.stdin.destroy();
  await generation.close();
}
