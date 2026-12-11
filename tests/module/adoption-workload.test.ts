import assert from "node:assert/strict";
import { closeSync, fstatSync, mkdtempSync, openSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { observeNativeFile } from "./adoption-workload.ts";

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
