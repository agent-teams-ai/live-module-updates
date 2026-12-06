import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import type { Readable, Writable } from "node:stream";
import type { ArtifactFile, Sha256, VerifiedArtifactFacts } from "@extension-foundation/node-artifact";
import { parseAcquisition, parseNativeBinding, parseNativeDisposition, parseNativeKey } from "./installed-contract.ts";
import { identifier, record, string, type CohortContent, type CohortOperation, type CohortOutcome,
  type CohortReadiness, type CohortRequest, type CohortResult, type CohortReserveOutcome, type CohortLaunchOutcome, type CohortStopOutcome } from "./protocol.ts";

export type CohortLane = "data" | "initialization" | "cancel" | "stop";
const laneLimits = Object.freeze({
  ordinary: { bytes: 1_048_576, pending: 4 },
  data: { bytes: 32_768, pending: 4 },
  initialization: { bytes: 262_144, pending: 1 },
  cancel: { bytes: 32_768, pending: 1 },
  stop: { bytes: 32_768, pending: 1 },
});

function fields(value: unknown, keys: readonly string[]): Record<string, unknown> {
  const selected = record(value); assert.deepEqual(Object.keys(selected).toSorted(), [...keys].toSorted()); return selected;
}
function bounded(value: unknown, maximum: number): string {
  const selected = string(value); assert.ok(Buffer.byteLength(selected, "utf8") <= maximum); return selected;
}
function count(value: unknown, maximum = Number.MAX_SAFE_INTEGER): number {
  assert.ok(typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= maximum); return value;
}
function flag(value: unknown): boolean { assert.ok(typeof value === "boolean"); return value; }
function digest(value: unknown): Sha256 {
  const selected = string(value); assert.match(selected, /^sha256:[a-f0-9]{64}$/u); return `sha256:${selected.slice(7)}`;
}
function path(value: unknown): string {
  const selected = bounded(value, 512);
  assert.ok(selected.length > 0 && !selected.includes("\\") && !selected.includes("\0"));
  assert.ok(selected.split("/").every(part => part !== "" && part !== "." && part !== "..")); return selected;
}
function list(value: unknown): readonly unknown[] { assert.ok(Array.isArray(value) && value.length <= 64); return value; }
function artifactFile(value: unknown): ArtifactFile {
  const row = fields(value, ["path", "digest", "size", "kind"]); const kind = row["kind"];
  assert.ok(kind === "module" || kind === "asset");
  return { path: path(row["path"]), digest: digest(row["digest"]), size: count(row["size"], 262_144), kind };
}
function facts(value: unknown): VerifiedArtifactFacts {
  const row = fields(value, ["repository", "digest", "publisher", "publisherKeyDigest", "target", "scope", "contract",
    "revision", "loader", "entry", "files", "signatureProfile", "executableProfile"]);
  assert.equal(row["signatureProfile"], "cosign-direct-key"); assert.equal(row["executableProfile"], "self-contained-esm-v1");
  return { repository: bounded(row["repository"], 1024), digest: digest(row["digest"]), publisher: identifier(row["publisher"]),
    publisherKeyDigest: digest(row["publisherKeyDigest"]), target: identifier(row["target"]), scope: identifier(row["scope"]),
    contract: identifier(row["contract"]), revision: count(row["revision"], 2_147_483_647), loader: identifier(row["loader"]),
    entry: path(row["entry"]), files: list(row["files"]).map(artifactFile), signatureProfile: "cosign-direct-key", executableProfile: "self-contained-esm-v1" };
}
function base64(value: unknown, maximum: number): string {
  const encoded = bounded(value, maximum);
  assert.match(encoded, /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/u);
  return encoded;
}
function content(value: unknown): CohortContent {
  const row = fields(value, ["facts", "files"]);
  return { facts: facts(row["facts"]), files: list(row["files"]).map(item => {
    const file = fields(item, ["path", "base64"]); return { path: path(file["path"]), base64: base64(file["base64"], 262_144) };
  }) };
}

export function cohortLane(operation: CohortOperation): CohortLane {
  if (operation.action === "launch") { return "initialization"; }
  if (operation.action === "stop") { return "stop"; }
  return operation.action === "cancel" ? "cancel" : "data";
}

function parseOperation(value: unknown): CohortOperation {
  const row = record(value); const action = row["action"]; const key = parseNativeKey(row["key"]);
  if (action === "reserve") {
    fields(row, ["action", "key", "selection"]); return { action, key, selection: parseAcquisition(row["selection"]) };
  }
  if (action === "lookup") {
    fields(row, row["binding"] === undefined ? ["action", "key"] : ["action", "key", "binding"]);
    return { action, key, ...(row["binding"] === undefined ? {} : { binding: parseNativeBinding(row["binding"]) }) };
  }
  const binding = parseNativeBinding(row["binding"]);
  if (action === "launch") {
    fields(row, ["action", "key", "binding", "expected", "content"]);
    return { action, key, binding, expected: facts(row["expected"]), content: content(row["content"]) };
  }
  if (action === "stop") { fields(row, ["action", "key", "binding"]); return { action, key, binding }; }
  return parseInvocationOperation(row, key, binding);
}
function parseInvocationOperation(row: Record<string, unknown>, key: CohortOperation["key"],
  binding: ReturnType<typeof parseNativeBinding>): CohortOperation {
  const action = row["action"]; const invocationId = identifier(row["invocationId"]);
  if (action === "invoke") {
    fields(row, ["action", "key", "binding", "invocationId", "document"]); const document = fields(row["document"], ["revision", "text"]);
    return { action, key, binding, invocationId, document: { revision: count(document["revision"]), text: bounded(document["text"], 24_576) } };
  }
  if (action === "next") {
    fields(row, ["action", "key", "binding", "invocationId", "sequence"]);
    return { action, key, binding, invocationId, sequence: count(row["sequence"], 64) };
  }
  assert.ok(action === "cancel" || action === "finalized"); fields(row, ["action", "key", "binding", "invocationId"]);
  return { action, key, binding, invocationId };
}

/** One canonical parsed operation defines payload identity at both ends of the bridge. */
export function cohortOperationDigest(operation: CohortOperation): string {
  return createHash("sha256").update(JSON.stringify(parseOperation(operation))).digest("hex");
}
function operationDigest(value: unknown): string {
  const selected = string(value); assert.match(selected, /^[a-f0-9]{64}$/u); return selected;
}
function originalReserveOutcome(value: unknown): CohortReserveOutcome {
  const status = record(value)["status"];
  assert.ok(status === "reserved" || status === "refused" || status === "failed", "cohort.original-reserve-outcome");
  const selected = outcome(value);
  assert.ok(selected.status === "reserved" || selected.status === "refused" || selected.status === "failed"); return selected;
}
function originalLaunchOutcome(value: unknown): CohortLaunchOutcome | null {
  if (value === null) { return null; }
  const status = record(value)["status"];
  assert.ok(status === "ready" || status === "refused" || status === "failed", "cohort.original-launch-outcome");
  const selected = outcome(value);
  assert.ok(selected.status === "ready" || selected.status === "refused" || selected.status === "failed");
  return selected;
}
function originalStopOutcome(value: unknown): CohortStopOutcome | null {
  if (value === null) { return null; }
  const status = record(value)["status"];
  assert.ok(status === "disposed" || status === "failed", "cohort.original-stop-outcome");
  const selected = outcome(value); assert.ok(selected.status === "disposed" || selected.status === "failed"); return selected;
}

function readiness(value: unknown): CohortReadiness {
  const row = fields(value, ["observed", "asset", "evaluations", "composition"]);
  const observed = fields(row["observed"], ["pid", "lockDevice", "lockInode"]);
  const asset = fields(row["asset"], ["path", "descriptor", "device", "inode"]);
  const pid = count(observed["pid"]); assert.ok(pid > 0);
  const composition = row["composition"] === null ? null : fields(row["composition"], ["artifactDigest", "planDigest"]);
  const planDigest = composition === null ? null : string(composition["planDigest"]);
  if (planDigest !== null) { assert.match(planDigest, /^gm-plan:v1:sha-256:[a-f0-9]{64}$/u); }
  return { observed: { pid, lockDevice: count(observed["lockDevice"]), lockInode: count(observed["lockInode"]) },
    asset: { path: bounded(asset["path"], 512), descriptor: count(asset["descriptor"]), device: count(asset["device"]), inode: count(asset["inode"]) },
    evaluations: count(row["evaluations"], 1), composition: composition === null || planDigest === null ? null : {
      artifactDigest: digest(composition["artifactDigest"]), planDigest } };
}
function knownOutcome(row: Record<string, unknown>, key: CohortOperation["key"]): CohortOutcome {
  const binding = parseNativeBinding(row["binding"]); const status = row["status"];
  if (status === "reserved") { fields(row, ["status", "key", "binding"]); return { status, key, binding }; }
  if (status === "ready") {
    fields(row, ["status", "key", "binding", "native"]); return { status, key, binding, native: readiness(row["native"]) };
  }
  if (status === "disposed") {
    fields(row, ["status", "key", "binding", "disposition"]);
    return { status, key, binding, disposition: parseNativeDisposition(row["disposition"]) };
  }
  if (status === "observed") {
    fields(row, ["status", "key", "binding", "phase", "ready", "disposition", "reserveDigest", "reserveOutcome", "launchDigest", "launchOutcome", "stopOutcome"]); const phase = row["phase"];
    assert.ok(phase === "reserved" || phase === "starting" || phase === "ready" || phase === "stopping" || phase === "settled");
    return { status, key, binding, phase, ready: row["ready"] === null ? null : readiness(row["ready"]),
      disposition: row["disposition"] === null ? null : parseNativeDisposition(row["disposition"]),
      reserveDigest: operationDigest(row["reserveDigest"]), launchDigest: row["launchDigest"] === null ? null : operationDigest(row["launchDigest"]),
      reserveOutcome: originalReserveOutcome(row["reserveOutcome"]), launchOutcome: originalLaunchOutcome(row["launchOutcome"]), stopOutcome: originalStopOutcome(row["stopOutcome"]) };
  }
  const invocationId = identifier(row["invocationId"]);
  if (status === "chunk") {
    fields(row, ["status", "key", "binding", "invocationId", "sequence", "done", "base64"]);
    return { status, key, binding, invocationId, sequence: count(row["sequence"], 64),
      done: flag(row["done"]), base64: base64(row["base64"], 10_924) };
  }
  assert.ok(status === "invoked" || status === "cancelled" || status === "finalized");
  fields(row, ["status", "key", "binding", "invocationId"]); return { status, key, binding, invocationId };
}
function outcome(value: unknown): CohortOutcome {
  const row = record(value); const key = parseNativeKey(row["key"]); const status = row["status"];
  if (status === "unknown") { fields(row, ["status", "key"]); return { status, key }; }
  if (status === "reservation-observed") {
    fields(row, ["status", "key", "reserveDigest", "reserveOutcome"]);
    const reserveOutcome = originalReserveOutcome(row["reserveOutcome"]);
    assert.notEqual(reserveOutcome.status, "reserved", "cohort.reservation-without-native-binding");
    return { status, key, reserveDigest: operationDigest(row["reserveDigest"]), reserveOutcome };
  }
  if (status === "failed") { fields(row, ["status", "key", "error"]); return { status, key, error: bounded(row["error"], 512) }; }
  if (status === "refused") {
    fields(row, ["status", "key", "reason"]); const reason = row["reason"];
    assert.ok(reason === "capacity" || reason === "conflicting-identity" || reason === "stale-connection" || reason === "invalid-content" || reason === "invalid-state");
    return { status, key, reason };
  }
  return knownOutcome(row, key);
}

export function encodeBoundedFrame(value: unknown, maximumBytes: number): string {
  const encoded: unknown = JSON.stringify(value); const selected = string(encoded);
  assert.ok(Buffer.byteLength(selected, "utf8") + 1 <= maximumBytes, "cohort.frame-byte-bound");
  return selected + "\n";
}
export function parseCohortRequest(value: unknown): CohortRequest {
  encodeBoundedFrame(value, 262_144); const row = fields(value, ["type", "id", "operation"]); assert.equal(row["type"], "native-request");
  const operation = parseOperation(row["operation"]); encodeBoundedFrame(value, laneLimits[cohortLane(operation)].bytes);
  return { type: "native-request", id: identifier(row["id"]), operation };
}
export function parseCohortResult(value: unknown): CohortResult {
  encodeBoundedFrame(value, 32_768); const row = fields(value, ["type", "id", "outcome"]); assert.equal(row["type"], "native-result");
  return { type: "native-result", id: identifier(row["id"]), outcome: outcome(row["outcome"]) };
}

/** One bounded line is decoded at a time. receive dispatches; it never awaits data work. */
export async function readBoundedLines(input: Readable, maximumBytes: number, receive: (line: string) => void): Promise<void> {
  let pending = Buffer.alloc(0);
  for await (const raw of input) {
    const value: unknown = raw; assert.ok(value instanceof Uint8Array);
    const chunk = Buffer.from(value.buffer, value.byteOffset, value.byteLength);
    let offset = 0;
    while (offset < chunk.length) {
      const end = chunk.indexOf(10, offset); const limit = end < 0 ? chunk.length : end;
      const part = chunk.subarray(offset, limit);
      assert.ok(pending.length + part.length + 1 <= maximumBytes, "cohort.input-byte-bound");
      pending = Buffer.concat([pending, part], pending.length + part.length);
      if (end < 0) { break; }
      const line = new TextDecoder("utf-8", { fatal: true }).decode(pending);
      pending = Buffer.alloc(0); receive(line); offset = end + 1;
    }
  }
  assert.equal(pending.length, 0, "cohort.partial-frame-at-eof");
}

/** Bounded writes retain their original callback Promise; data cannot borrow control capacity. */
export function createBoundedWriter(output: Writable) {
  const counts = { ordinary: 0, data: 0, initialization: 0, cancel: 0, stop: 0 };
  const pending = new Set<Promise<void>>(); let failure: unknown;
  function writeLine(text: string, lane: CohortLane | "ordinary"): Promise<void> {
    if (failure !== undefined) { return Promise.reject(failure); }
    const limit = laneLimits[lane];
    if (counts[lane] >= limit.pending) { return Promise.reject(new Error("cohort.transport-capacity")); }
    if (Buffer.byteLength(text, "utf8") > limit.bytes) { return Promise.reject(new Error("cohort.frame-byte-bound")); }
    counts[lane] += 1;
    const original = new Promise<void>((resolve, reject) => {
      output.write(text, cause => { if (cause !== null && cause !== undefined) { reject(cause); } else { resolve(); } });
    });
    pending.add(original);
    void original.then(() => { counts[lane] -= 1; pending.delete(original); return null; },
      (cause: unknown) => { counts[lane] -= 1; pending.delete(original); failure ??= cause; return null; });
    return original;
  }
  return { writeLine, write: (value: unknown, lane: CohortLane | "ordinary"): Promise<void> => {
    try { return writeLine(encodeBoundedFrame(value, laneLimits[lane].bytes), lane); }
    catch (cause) { return Promise.reject(cause); }
  }, idle: async (): Promise<void> => {
    await Promise.allSettled(pending);
    if (failure !== undefined) { throw new Error("cohort.transport-failed", { cause: failure }); }
  } };
}
