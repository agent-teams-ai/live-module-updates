import assert from "node:assert/strict";
import fs, { closeSync, fstatSync, mkdtempSync, openSync, rmSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { observeNativeFile } from "./adoption-workload.ts";
import { fileOwner, FileAcquisitionCleanupError, type OwnedFile } from "./adoption-workload-host.ts";

await test("the workload's independent native witness detects retained files, release, and another file identity", () => {
  const directory = mkdtempSync(join(tmpdir(), "lmu-adoption-witness-"));
  const descriptor = openSync(join(directory, "owned"), "wx+");
  let owned = true;
  try {
    const actual = fstatSync(descriptor);
    const identity = { descriptor, device: String(actual.dev), inode: String(actual.ino) };
    assert.equal(observeNativeFile(identity), true, "retained native descriptor cannot be reported released");
    closeSync(descriptor); owned = false;
    assert.equal(observeNativeFile(identity), false, "actual release is visible without owner counters");
    const other = openSync(join(directory, "other"), "wx+");
    try {
      assert.equal(observeNativeFile({ ...identity, descriptor: other }), false, "another inode cannot satisfy the old ownership witness");
    } finally { closeSync(other); }
  } finally { if (owned) { closeSync(descriptor); } rmSync(directory, { recursive: true, force: true }); }
});

for (const stage of ["stat", "identity", "registration", "write-and-close"] as const) {
  await test(`partial native file acquisition preserves ownership and original errors at ${stage}`, context => {
    const directory = mkdtempSync(join(tmpdir(), "lmu-file-acquisition-"));
    const path = join(directory, "candidate");
    const primary = new Error("injected acquisition failure: " + stage);
    const cleanup = new Error("injected original descriptor close failure");
    const nativeStat = fs.fstatSync;
    const nativeClose = fs.closeSync;
    const identities: OwnedFile[] = [];
    const failures: unknown[] = [];
    let acquired: OwnedFile | undefined;
    const remember = (descriptor: number) => {
      const actual = nativeStat(descriptor);
      acquired = { descriptor, device: String(actual.dev), inode: String(actual.ino), path };
      return actual;
    };
    try {
      if (stage === "stat" || stage === "identity") {
        context.mock.method(fs, "fstatSync", (descriptor: number) => {
          const actual = remember(descriptor);
          if (stage === "stat") { throw primary; }
          Object.defineProperty(actual, "dev", { get: () => { throw primary; } });
          return actual;
        });
      } else if (stage === "registration") {
        identities.push = (...values: OwnedFile[]) => { acquired = values[0]; throw primary; };
      } else {
        context.mock.method(fs, "writeFileSync", (input: unknown) => {
          assert.ok(typeof input === "number"); remember(input); throw primary;
        });
        context.mock.method(fs, "closeSync", (descriptor: number) => {
          assert.equal(descriptor, acquired?.descriptor); throw cleanup;
        });
      }
      syncBuiltinESMExports();
      assert.throws(() => { fileOwner(directory, "candidate", identities, new Set()); }, cause => {
        if (stage === "write-and-close") {
          assert.ok(cause instanceof FileAcquisitionCleanupError);
          assert.deepEqual(cause.errors, [primary, cleanup]);
          assert.deepEqual(cause.cause, { descriptor: acquired?.descriptor, path });
          assert.equal(cause.descriptor, acquired?.descriptor); assert.equal(cause.path, path);
        } else { assert.equal(cause, primary); }
        return true;
      });
      context.mock.restoreAll(); syncBuiltinESMExports();
      assert.ok(acquired, "the rejecting control must observe an actually acquired native file");
      assert.equal(observeNativeFile(acquired), stage === "write-and-close",
        "post-open failure must close the original FD, unless that actual close failed");
    } catch (cause) { failures.push(cause); }
    finally {
      context.mock.restoreAll(); syncBuiltinESMExports();
      try {
        // The test retains its exact failed-close owner and explicitly recovers it.
        if (acquired && observeNativeFile(acquired)) { nativeClose(acquired.descriptor); }
        if (acquired) { assert.equal(observeNativeFile(acquired), false); }
        rmSync(directory, { recursive: true, force: true });
      } catch (cause) { failures.push(cause); }
    }
    if (failures.length > 0) { throw new AggregateError(failures, "native acquisition control or its cleanup failed", { cause: { directory, acquired } }); }
  });
}
