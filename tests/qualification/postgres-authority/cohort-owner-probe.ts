import assert from "node:assert/strict";
import { open, stat, type FileHandle } from "node:fs/promises";
import { createBoundedWriter, parseCohortRequest, readBoundedLines } from "./cohort-wire.ts";
import type { CohortIdentity, CohortOutcome, CohortReadiness, CohortRequest } from "./protocol.ts";

// A narrow native-owner discriminator. The installed signed document child
// supplies module/EF evidence separately; this probe only exercises custody.
const [lockFile, assetPath] = process.argv.slice(2);
assert.ok(lockFile !== undefined && assetPath !== undefined);
const output = createBoundedWriter(process.stdout);
const calls = new Map<string, { readonly text: string; done: boolean }>();
const held: CohortRequest[] = [];
let selected: CohortIdentity | undefined;
let asset: FileHandle | undefined;
let acquired: Promise<CohortReadiness> | undefined;
let stopping = false;
const isStopping = (): boolean => stopping;
const flights = new Set<Promise<void>>();

async function reply(request: CohortRequest, outcome: CohortOutcome): Promise<void> {
  await output.write({ type: "native-result", id: request.id, outcome }, request.operation.action === "stop" ? "stop"
    : request.operation.action === "cancel" ? "cancel" : "data");
}
async function acquire(identity: CohortIdentity): Promise<CohortReadiness> {
  assert.ok(assetPath !== undefined && lockFile !== undefined);
  asset = await open(assetPath, "wx", 0o600);
  await asset.writeFile("original cohort-owned asset\n");
  const [lock, file] = await Promise.all([stat(lockFile), asset.stat()]);
  selected = identity;
  return { observed: { pid: process.pid, lockDevice: lock.dev, lockInode: lock.ino },
    asset: { path: assetPath, descriptor: asset.fd, device: file.dev, inode: file.ino }, evaluations: 1, composition: null };
}
async function dispose(request: CohortRequest, identity: CohortIdentity): Promise<void> {
  stopping = true;
  const ready = acquired === undefined ? undefined : await acquired;
  if (asset !== undefined) { await asset.close(); }
  for (const pending of held.splice(0)) {
    const operation = pending.operation; assert.ok(operation.action === "next" || operation.action === "finalized");
    const call = calls.get(operation.invocationId); assert.ok(call !== undefined); call.done = true;
    if (operation.action === "next") {
      await reply(pending, { status: "chunk", ...identity, invocationId: operation.invocationId,
        sequence: operation.sequence, done: true, base64: "" });
    } else { await reply(pending, { status: "finalized", ...identity, invocationId: operation.invocationId }); }
  }
  await reply(request, { status: "disposed", ...identity, disposition: { ...identity,
    neverLaunched: false, processExited: false, captureSettled: false, assetReleased: false, stagingCleared: false,
    ...(ready === undefined ? {} : { observed: ready.observed }) } });
  process.stdin.destroy();
}
async function dispatch(request: CohortRequest): Promise<void> {
  const operation = request.operation;
  assert.ok("binding" in operation);
  const identity: CohortIdentity = { key: operation.key, binding: operation.binding };
  if (operation.action === "stop") { await dispose(request, identity); return; }
  assert.equal(stopping, false);
  if (operation.action === "launch") {
    if (operation.expected.repository === "owner-probe/refused-launch") {
      await reply(request, { status: "refused", key: identity.key, reason: "invalid-content" }); return;
    }
    assert.equal(acquired, undefined); acquired = acquire(identity);
    const native = await acquired;
    if (operation.expected.repository === "owner-probe/held-ready") { return; }
    const reported = operation.expected.repository === "owner-probe/wrong-readiness"
      ? { ...native, observed: { ...native.observed, pid: process.pid + 1 } } : native;
    await reply(request, { status: "ready", ...identity, native: reported }); return;
  }
  assert.deepEqual(identity, selected);
  if (operation.action === "invoke") {
    if (operation.document.text === "wrong-native-identity") {
      await reply(request, { status: "invoked", ...identity,
        key: { ...identity.key, acquisitionId: "foreign-acquisition" }, invocationId: operation.invocationId }); return;
    }
    assert.ok(calls.size < 64); calls.set(operation.invocationId, { text: operation.document.text, done: false });
    await reply(request, { status: "invoked", ...identity, invocationId: operation.invocationId }); return;
  }
  assert.ok("invocationId" in operation);
  const call = calls.get(operation.invocationId); assert.ok(call !== undefined);
  if (operation.action === "next") {
    if (call.text.startsWith("hold:")) { assert.ok(held.length < 4); held.push(request); return; }
    const bytes = Buffer.from(call.text, "utf8"); const start = operation.sequence * 8192;
    call.done = start >= bytes.byteLength;
    await reply(request, { status: "chunk", ...identity, invocationId: operation.invocationId,
      sequence: operation.sequence, done: call.done,
      base64: call.done ? "" : bytes.subarray(start, start + 8192).toString("base64") }); return;
  }
  if (operation.action === "cancel") {
    // Request acknowledgement deliberately precedes held operation finalization.
    await reply(request, { status: "cancelled", ...identity, invocationId: operation.invocationId }); return;
  }
  assert.equal(operation.action, "finalized");
  if (call.text.startsWith("hold:") && !call.done) { assert.ok(held.length < 4); held.push(request); return; }
  assert.equal(call.done, true);
  await reply(request, { status: "finalized", ...identity, invocationId: operation.invocationId });
}

try {
  await readBoundedLines(process.stdin, 262_144, line => {
    const value: unknown = JSON.parse(line); const request = parseCohortRequest(value);
    const original = dispatch(request); flights.add(original);
    void original.then(() => flights.delete(original), (cause: unknown) => {
      flights.delete(original); process.stderr.write(String(cause) + "\n"); process.exitCode = 1; process.stdin.destroy();
    });
  });
} catch (cause) { if (!isStopping()) { throw cause; } }
await Promise.allSettled(flights);
await output.idle();
