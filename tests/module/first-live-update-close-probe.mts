import assert from "node:assert/strict";
import type { CloseSnapshot, RuntimeSnapshot, UpdateAuthority } from "../../src/index.ts";

type RuntimeOwner = { inspect: () => RuntimeSnapshot; close: () => Promise<CloseSnapshot>; retryCleanup: () => Promise<RuntimeSnapshot> };
type AuthorityOwner = { dispose: () => void; observeHead: () => { generationId: string }; authority: UpdateAuthority };
type CloseOutcome = { status: "failed"; error: unknown } | { status: "incomplete"; result: CloseSnapshot }
  | { status: "inspection-failed"; result: CloseSnapshot; error: unknown };
type RecoveryError = Error & { runtimeOwner: RuntimeOwner; authorityOwner: AuthorityOwner; closeOutcome: CloseOutcome };
type CloseMode = "incomplete" | "reject" | "throw" | "inspect";
type Loader = () => Promise<unknown>;
type CloseCase = { readonly mode: CloseMode; readonly withOperation: boolean; readonly load: Loader };
type CloseLoaders = { readonly cases: readonly CloseCase[]; readonly mutant: Loader; readonly combinedMutant: Loader };

declare global {
  var __disposeCount: number;
  var __runtime: RuntimeOwner | undefined;
  var __authority: AuthorityOwner | undefined;
  var __closeResult: CloseSnapshot;
  var __closeFailure: Error;
  var __inspectionFailure: Error;
  var __operationFailure: Error;
  var __failCleanup: boolean;
  var __releaseA: number;
  var __closeB: number;
}

function currentRuntime(): RuntimeOwner | undefined { return globalThis.__runtime; }
function currentAuthority(): AuthorityOwner | undefined { return globalThis.__authority; }

async function check(load: Loader, mode: CloseMode, withOperation: boolean, teardownFault?: Error): Promise<void> {
  globalThis.__disposeCount = 0;
  globalThis.__runtime = undefined;
  globalThis.__authority = undefined;
  globalThis.__failCleanup = mode === "incomplete";
  globalThis.__releaseA = 0;
  globalThis.__closeB = 0;
  globalThis.__closeFailure = new Error("close failure");
  globalThis.__inspectionFailure = new Error("inspection failure");
  globalThis.__operationFailure = new Error("operation failure");
  let primaryError: unknown;
  let primaryFailed = false;
  try {
    let caught: unknown;
    try { await load(); } catch (error) { caught = error; }
    assert.ok(caught instanceof Error);
    assert.match(caught.message, /runtime close incomplete/u);
    const error = caught as RecoveryError;
    assert.strictEqual(error.runtimeOwner, currentRuntime());
    assert.strictEqual(error.authorityOwner, currentAuthority());
    assert.equal(globalThis.__disposeCount, 0, "authority disposed prematurely");
    assert.strictEqual(error.cause, withOperation ? globalThis.__operationFailure : undefined);
    if (mode === "incomplete" || mode === "inspect") {
      assert.equal(error.closeOutcome.status, mode === "inspect" ? "inspection-failed" : "incomplete");
      assert.notEqual(error.closeOutcome.status, "failed");
      assert.strictEqual(error.closeOutcome.result, globalThis.__closeResult);
      assert.equal(error.closeOutcome.result.complete, mode === "inspect");
      if (mode === "inspect") {
        assert.equal(error.closeOutcome.status, "inspection-failed");
        assert.strictEqual(error.closeOutcome.error, globalThis.__inspectionFailure);
      }
    } else {
      assert.equal(error.closeOutcome.status, "failed");
      assert.strictEqual(error.closeOutcome.error, globalThis.__closeFailure);
    }
    assert.equal(error.authorityOwner.observeHead().generationId, "B");
    const attempt = error.runtimeOwner.inspect().attempts.find(value => value.attemptId === "to-B");
    assert.ok(attempt);
    assert.equal(attempt.publication.status, "committed");
    assert.equal((await error.authorityOwner.authority.lookup(attempt.publication.receipt.request)).status, "known");
  } catch (error) {
    primaryFailed = true;
    primaryError = error;
  }
  let teardownError: unknown;
  let teardownFailed = false;
  try {
    const runtime = currentRuntime();
    const authority = currentAuthority();
    if (runtime && authority) {
      globalThis.__failCleanup = false;
      await runtime.close();
      if (!runtime.inspect().ownershipReleased) await runtime.retryCleanup();
      assert.equal(runtime.inspect().ownershipReleased, true, "runtime ownership remains");
      assert.equal(globalThis.__releaseA, 1, "initial owner release count");
      assert.equal(globalThis.__closeB, mode === "incomplete" ? 2 : 1, "candidate owner close count");
      if (globalThis.__disposeCount === 0) authority.dispose();
      assert.equal(globalThis.__disposeCount, 1, "authority must be disposed exactly once");
    }
    if (teardownFault) throw teardownFault;
  } catch (error) {
    teardownFailed = true;
    teardownError = error;
  }
  if (primaryFailed && teardownFailed) throw new AggregateError([primaryError, teardownError], "custody assertion and teardown failed");
  if (primaryFailed) throw primaryError;
  if (teardownFailed) throw teardownError;
}

export async function runCloseCustodyCases(loaders: CloseLoaders): Promise<void> {
  const modes: readonly CloseMode[] = ["incomplete", "reject", "throw", "inspect"];
  assert.deepEqual(loaders.cases.map(({ mode, withOperation }) => [mode, withOperation]),
    modes.flatMap(mode => [[mode, false], [mode, true]]), "close custody requires the complete case matrix");
  for (const { mode, withOperation, load } of loaders.cases) { await check(load, mode, withOperation); }
  await assert.rejects(() => check(loaders.mutant, "inspect", false), /authority disposed prematurely/u);
  assert.equal(globalThis.__disposeCount, 1, "mutant must not trigger a second disposal");
  const teardownFault = new Error("injected teardown failure after cleanup");
  await assert.rejects(() => check(loaders.combinedMutant, "inspect", false, teardownFault), error => {
    assert.ok(error instanceof AggregateError);
    assert.equal(error.errors.length, 2);
    assert.match(String(error.errors[0]), /authority disposed prematurely/u);
    assert.strictEqual(error.errors[1], teardownFault);
    return true;
  });
  assert.equal(globalThis.__disposeCount, 1, "combined failure must not trigger a second disposal");
  console.log("close custody: eight cases and disposal mutant passed; combined errors retained");
}
