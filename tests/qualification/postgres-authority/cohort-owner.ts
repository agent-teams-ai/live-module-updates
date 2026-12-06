import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { lstat, mkdir, open, rmdir, unlink } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { isDeepStrictEqual } from "node:util";
import { nativeDispositionComplete, type AcquisitionSelection, type NativeAcquisitionKey,
  type NativeDisposition } from "./installed-contract.ts";
import { cohortLane, cohortOperationDigest, parseCohortResult } from "./cohort-wire.ts";
import { NativeProcessClosedError, nativeChildren, nativeDescriptors, startOwner, type OwnedProcess } from "./process-fixture.ts";
import type { CohortIdentity, CohortOperation, CohortOutcome, CohortPhase, CohortReadiness, CohortRequest,
  CohortFailedOutcome, CohortRefusedOutcome, CohortReserveOutcome, CohortLaunchOutcome, CohortStopOutcome } from "./protocol.ts";

interface OriginalCall { readonly digest: string; readonly promise: Promise<CohortOutcome> }
interface OriginalLaunch { readonly digest: string; readonly promise: Promise<CohortLaunchOutcome>; readonly acquired: Promise<void> }
interface PendingCall { readonly operation: CohortOperation; readonly original: PromiseWithResolvers<CohortOutcome> }
interface Invocation {
  readonly digest: string;
  readonly invoke: Promise<CohortOutcome>;
  readonly next: Map<number, OriginalCall>;
  cancel?: Promise<CohortOutcome>;
  finalized?: Promise<CohortOutcome>;
  settled: boolean;
  reading: boolean;
  outstanding: boolean;
}
interface Entry extends CohortIdentity {
  readonly selection: AcquisitionSelection;
  readonly reserveDigest: string;
  readonly sender: object;
  readonly pending: Map<string, PendingCall>;
  readonly invocations: Map<string, Invocation>;
  phase: CohortPhase;
  charged: boolean;
  sequence: number;
  dataPending: number;
  cancelPending: number;
  outstandingChunks: number;
  retainedChunkBytes: number;
  launch?: OriginalLaunch;
  stop?: Promise<NativeDisposition>;
  native?: OwnedProcess;
  pump?: Promise<void>;
  transportFailure?: unknown;
  readiness: CohortReadiness | null;
  disposition: NativeDisposition | null;
  launchOutcome: CohortLaunchOutcome | null;
  stopOutcome: CohortStopOutcome | null;
  lock?: { readonly device: number; readonly inode: number };
  asset?: { readonly device: number; readonly inode: number };
  directory?: { readonly device: number; readonly inode: number };
  unexpectedDescendants: boolean;
}
interface Connection { readonly sender: object; readonly epoch: string; readonly alive: () => boolean; active: boolean }
interface Reservation {
  readonly key: NativeAcquisitionKey;
  readonly sender: object;
  readonly digest: string;
  readonly outcome: CohortReserveOutcome;
}
interface Owner {
  readonly campaignId: string;
  readonly directory: string;
  readonly script: string;
  readonly entries: Map<string, Entry>;
  readonly reservations: Map<string, Reservation>;
  readonly connections: Map<string, Connection>;
  closed: boolean;
}
function index(key: NativeAcquisitionKey): string { return key.domainId + "\0" + key.acquisitionId; }
function identity(entry: Entry): CohortIdentity { return { key: entry.key, binding: entry.binding }; }
function refused(key: NativeAcquisitionKey, reason: Extract<CohortOutcome, { status: "refused" }>["reason"]): CohortRefusedOutcome {
  return { status: "refused", key, reason };
}
function failed(key: NativeAcquisitionKey, cause: unknown): CohortFailedOutcome {
  return { status: "failed", key, error: cause instanceof Error ? cause.message.slice(0, 120) : "cohort.original-operation-failed" };
}
function isCurrent(owner: Owner, sender: object, key: NativeAcquisitionKey): boolean {
  const current = owner.connections.get(key.domainId);
  return !owner.closed && current?.sender === sender && current.epoch === key.ownerEpoch && current.active && current.alive();
}
function observes(owner: Owner, sender: object, entry: Pick<Entry, "key" | "sender">): boolean {
  const current = owner.connections.get(entry.key.domainId);
  return entry.sender === sender || (current?.sender === sender && current.active && current.alive());
}
function same(entry: Entry, operation: CohortOperation): boolean {
  return isDeepStrictEqual(entry.key, operation.key)
    && (!("binding" in operation) || isDeepStrictEqual(entry.binding, operation.binding));
}
function lockPath(entry: Entry): string { return join(dirname(entry.selection.path), "cohort.lock"); }
function stopping(entry: Entry): boolean { return entry.phase === "stopping" || entry.phase === "settled"; }
async function absent(path: string): Promise<boolean> {
  try { await lstat(path); return false; }
  catch (cause) { if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") { return true; } throw cause; }
}
async function ownLock(entry: Entry): Promise<void> {
  await mkdir(dirname(entry.selection.path), { recursive: true, mode: 0o700 });
  const directory = await lstat(dirname(entry.selection.path));
  assert.ok(directory.isDirectory() && !directory.isSymbolicLink());
  entry.directory = { device: directory.dev, inode: directory.ino };
  const file = await open(lockPath(entry), "wx", 0o600);
  try {
    const actual = await file.stat(); entry.lock = { device: actual.dev, inode: actual.ino };
    assert.ok(Number.isSafeInteger(actual.dev) && Number.isSafeInteger(actual.ino));
  } finally { await file.close(); }
}

async function verifyReadiness(entry: Entry, native: CohortReadiness): Promise<void> {
  assert.ok(entry.native !== undefined && entry.lock !== undefined);
  assert.deepEqual(native.observed, { pid: entry.native.pid, lockDevice: entry.lock.device, lockInode: entry.lock.inode });
  assert.equal(native.asset.path, entry.selection.path); assert.equal(native.evaluations, 1);
  const asset = await lstat(entry.selection.path);
  assert.ok(asset.isFile() && !asset.isSymbolicLink());
  assert.equal(native.asset.device, asset.dev); assert.equal(native.asset.inode, asset.ino);
  assert.ok((await nativeDescriptors(entry.native.pid, entry.selection.path)).includes(native.asset.descriptor), "cohort.actual-asset-fd");
  assert.equal((await nativeDescriptors(entry.native.pid, lockPath(entry))).length, 1, "cohort.actual-lock-fd");
  entry.asset = { device: asset.dev, inode: asset.ino };
  entry.unexpectedDescendants ||= (await nativeChildren(entry.native.pid)).length !== 0;
  assert.equal(entry.unexpectedDescendants, false, "cohort.closed-descendant-profile");
}
function acceptReply(entry: Entry, raw: unknown): void {
  const result = parseCohortResult(raw);
  const pending = entry.pending.get(result.id); assert.ok(pending, "cohort.unowned-reply");
  assert.deepEqual(result.outcome.key, entry.key, "cohort.original-reply-key");
  if ("binding" in result.outcome) { assert.deepEqual(result.outcome.binding, entry.binding, "cohort.original-reply-binding"); }
  if ("invocationId" in pending.operation && "invocationId" in result.outcome) {
    assert.equal(result.outcome.invocationId, pending.operation.invocationId, "cohort.original-reply-invocation");
  }
  if (pending.operation.action === "next" && result.outcome.status === "chunk") {
    assert.equal(result.outcome.sequence, pending.operation.sequence, "cohort.original-reply-sequence");
    const bytes = Buffer.from(result.outcome.base64, "base64").byteLength;
    assert.ok(bytes <= 8192 && (!result.outcome.done || bytes === 0), "cohort.original-chunk-bounds");
    if (pending.operation.sequence === 2) { assert.ok(result.outcome.done && bytes === 0, "cohort.original-terminal-demand"); }
  }
  entry.pending.delete(result.id); pending.original.resolve(result.outcome);
}
async function pump(entry: Entry, native: OwnedProcess): Promise<void> {
  try {
    for (;;) { acceptReply(entry, await native.nextMessage()); }
  } catch (cause) {
    entry.transportFailure ??= cause;
    for (const pending of entry.pending.values()) { pending.original.reject(cause); } entry.pending.clear();
    if (!(cause instanceof NativeProcessClosedError) || (entry.phase !== "stopping" && entry.phase !== "settled")) { throw cause; }
  }
}
function exchange(entry: Entry, operation: CohortOperation): Promise<CohortOutcome> {
  const native = entry.native; assert.ok(native !== undefined);
  if (entry.transportFailure !== undefined) { return Promise.reject(entry.transportFailure); }
  const lane = cohortLane(operation);
  if (lane === "data" && entry.dataPending >= 4) { return Promise.resolve(refused(entry.key, "capacity")); }
  if (lane === "cancel" && entry.cancelPending >= 1) { return Promise.resolve(refused(entry.key, "capacity")); }
  if (lane === "data") { entry.dataPending += 1; }
  if (lane === "cancel") { entry.cancelPending += 1; }
  const id = "cohort/" + ++entry.sequence; assert.ok(entry.sequence <= 8192);
  const original = Promise.withResolvers<CohortOutcome>(); entry.pending.set(id, { operation, original });
  const request: CohortRequest = { type: "native-request", id, operation };
  void native.send(request, lane).catch((cause: unknown) => { entry.pending.delete(id); original.reject(cause); });
  return original.promise.finally(() => {
    if (lane === "data") { entry.dataPending -= 1; }
    if (lane === "cancel") { entry.cancelPending -= 1; }
  });
}
async function acquireNative(owner: Owner, entry: Entry): Promise<void> {
  await ownLock(entry);
  if (!isCurrent(owner, entry.sender, entry.key) || stopping(entry)) { return; }
  const native = await startOwner({ lockFile: lockPath(entry), script: owner.script,
    args: [lockPath(entry), entry.selection.path], maximumLineBytes: 32_768 });
  entry.native = native; entry.pump = pump(entry, native); void entry.pump.catch(() => null);
}
async function launchOnce(owner: Owner, entry: Entry, acquired: Promise<void>,
  operation: Extract<CohortOperation, { action: "launch" }>): Promise<CohortLaunchOutcome> {
  await acquired;
  if (!isCurrent(owner, entry.sender, entry.key) || stopping(entry)) { return refused(entry.key, "stale-connection"); }
  const result = await exchange(entry, operation);
  assert.ok(result.status === "ready" || result.status === "refused" || result.status === "failed", "cohort.original-launch-result");
  if (result.status === "ready") {
    await verifyReadiness(entry, result.native);
    if (operation.expected.scope === "lmu/installed-document") {
      assert.equal(result.native.composition?.artifactDigest, operation.expected.digest, "cohort.signed-composition-artifact");
      assert.ok(result.native.composition?.planDigest, "cohort.signed-composition-plan");
    }
    entry.readiness = result.native;
    if (!stopping(entry)) { entry.phase = "ready"; }
  }
  return result;
}
function launch(owner: Owner, entry: Entry, operation: Extract<CohortOperation, { action: "launch" }>): Promise<CohortOutcome> {
  const fingerprint = cohortOperationDigest(operation);
  if (entry.launch !== undefined) {
    return entry.launch.digest === fingerprint ? entry.launch.promise : Promise.resolve(refused(entry.key, "conflicting-identity"));
  }
  if (entry.phase !== "reserved") {
    const outcome = refused(entry.key, "invalid-state");
    entry.launch = { digest: fingerprint, promise: Promise.resolve(outcome), acquired: Promise.resolve() };
    entry.launchOutcome = outcome; return entry.launch.promise;
  }
  const original = Promise.withResolvers<CohortLaunchOutcome>(); entry.phase = "starting";
  const acquired = acquireNative(owner, entry);
  entry.launch = { digest: fingerprint, promise: original.promise, acquired };
  void launchOnce(owner, entry, acquired, operation).then(result => {
    entry.launchOutcome = result; original.resolve(result); return null;
  }, (cause: unknown) => {
    const result = failed(entry.key, cause); entry.launchOutcome = result; original.resolve(result); return null;
  });
  return original.promise;
}

async function witnessAsset(entry: Entry): Promise<void> {
  if (entry.native === undefined || entry.asset !== undefined || await absent(entry.selection.path)) { return; }
  const value = await lstat(entry.selection.path);
  assert.ok(value.isFile() && !value.isSymbolicLink());
  assert.ok((await nativeDescriptors(entry.native.pid, entry.selection.path)).length > 0, "cohort.partial-asset-owner");
  entry.asset = { device: value.dev, inode: value.ino };
}
async function unlinkOwned(path: string, owner: { readonly device: number; readonly inode: number } | undefined): Promise<boolean> {
  if (await absent(path)) { return true; }
  if (owner === undefined) { return false; }
  const current = await lstat(path);
  if (!current.isFile() || current.isSymbolicLink() || current.dev !== owner.device || current.ino !== owner.inode) { return false; }
  await unlink(path); return true;
}
async function removeOwnedDirectory(entry: Entry): Promise<boolean> {
  const path = dirname(entry.selection.path); if (await absent(path)) { return true; }
  const owned = entry.directory; if (owned === undefined) { return false; }
  const current = await lstat(path);
  if (!current.isDirectory() || current.isSymbolicLink() || current.dev !== owned.device || current.ino !== owned.inode) { return false; }
  try { await rmdir(path); return true; }
  catch (cause) { if (cause instanceof Error && "code" in cause && cause.code === "ENOTEMPTY") { return false; } throw cause; }
}
async function terminateChild(entry: Entry, failures: unknown[]): Promise<void> {
  const native = entry.native; if (native === undefined) { return; }
  try {
    if (native.running()) { entry.unexpectedDescendants ||= (await nativeChildren(native.pid)).length !== 0; }
    await witnessAsset(entry);
  }
  catch (cause) { failures.push(cause); }
  // A closed reader cannot own a new reply, and graceful disposal must not
  // wait behind the original launch/readiness reply it is meant to stop.
  const original = native.running() && entry.transportFailure === undefined
    ? exchange(entry, { action: "stop", ...identity(entry) }) : undefined;
  void original?.catch(() => null);
  const settled = await Promise.race([native.exited.then(() => true), delay(3000, false, { ref: false })]);
  if (!settled) { await native.close(); }
  await native.exited;
  const results = await Promise.allSettled([original, native.captured, entry.pump]);
  for (const result of results) {
    if (result.status === "rejected" && !(result.reason instanceof NativeProcessClosedError)) { failures.push(result.reason); }
  }
}
async function stopOnce(entry: Entry): Promise<NativeDisposition> {
  const failures: unknown[] = [];
  // Join the original lock/spawn acquisition, including a late ChildProcess.
  // Its readiness may need this same stop/escalation in order to settle.
  if (entry.launch !== undefined) { await entry.launch.acquired.catch((cause: unknown) => { failures.push(cause); }); }
  await terminateChild(entry, failures);
  if (entry.launch !== undefined) { await entry.launch.promise.catch(() => null); }
  let assetReleased = false; let stagingCleared = false;
  try { assetReleased = await unlinkOwned(entry.selection.path, entry.asset); } catch (cause) { failures.push(cause); }
  try {
    stagingCleared = await unlinkOwned(lockPath(entry), entry.lock);
    if (assetReleased && stagingCleared) { stagingCleared = await removeOwnedDirectory(entry); }
  } catch (cause) { failures.push(cause); }
  const observed = entry.native !== undefined && entry.lock !== undefined
    ? { pid: entry.native.pid, lockDevice: entry.lock.device, lockInode: entry.lock.inode } : undefined;
  const result: NativeDisposition = { ...identity(entry), neverLaunched: entry.native === undefined,
    processExited: entry.native !== undefined, captureSettled: failures.length === 0, assetReleased,
    stagingCleared: stagingCleared && !entry.unexpectedDescendants,
    ...(observed === undefined ? {} : { observed }) };
  entry.disposition = result; entry.phase = "settled";
  if (nativeDispositionComplete(result)) {
    entry.charged = false;
    for (const invocation of entry.invocations.values()) { releaseChunk(entry, invocation); }
  }
  if (failures.length > 0) { throw new AggregateError(failures, "cohort original stop/capture failed"); }
  return result;
}
function stop(entry: Entry): Promise<NativeDisposition> {
  if (entry.stop !== undefined) { return entry.stop; }
  const original = Promise.withResolvers<NativeDisposition>(); entry.stop = original.promise; entry.phase = "stopping";
  void stopOnce(entry).then(disposition => {
    entry.stopOutcome = { status: "disposed", ...identity(entry), disposition }; original.resolve(disposition); return null;
  }, (cause: unknown) => {
    entry.stopOutcome = failed(entry.key, cause); original.reject(cause); return null;
  });
  return original.promise;
}

function reservationCandidate(owner: Owner, sender: object, operation: Extract<CohortOperation, { action: "reserve" }>, fingerprint: string): Entry | CohortRefusedOutcome {
  if (!isCurrent(owner, sender, operation.key)) { return refused(operation.key, "stale-connection"); }
  const charged = [...owner.entries.values()].filter(entry => entry.charged);
  if (charged.length >= 4 || charged.filter(entry => entry.key.domainId === operation.key.domainId).length >= 2) {
    return refused(operation.key, "capacity");
  }
  assert.equal(operation.selection.acquisitionId, operation.key.acquisitionId);
  assert.equal(operation.selection.generation, operation.key.generation);
  assert.notEqual(operation.selection.purpose, "install");
  const expected = join(owner.directory, operation.key.domainId, operation.key.acquisitionId, "note.txt");
  assert.equal(resolve(operation.selection.path), expected);
  assert.ok(expected.startsWith(resolve(owner.directory) + "/"));
  return { key: structuredClone(operation.key), selection: structuredClone(operation.selection), reserveDigest: fingerprint, sender,
    binding: { campaignId: owner.campaignId, launchId: "launch-" + randomUUID(), stopId: "stop-" + randomUUID() },
    phase: "reserved", charged: true, sequence: 0, dataPending: 0, cancelPending: 0, outstandingChunks: 0, retainedChunkBytes: 0,
    pending: new Map(), invocations: new Map(), readiness: null, disposition: null, launchOutcome: null, stopOutcome: null, unexpectedDescendants: false };
}
function reserve(owner: Owner, sender: object, operation: Extract<CohortOperation, { action: "reserve" }>): CohortReserveOutcome {
  const fingerprint = cohortOperationDigest(operation); const previous = owner.reservations.get(index(operation.key));
  if (previous !== undefined) {
    if (!observes(owner, sender, previous)) { return refused(operation.key, "stale-connection"); }
    return isDeepStrictEqual(previous.key, operation.key) && previous.digest === fingerprint
      ? previous.outcome : refused(operation.key, "conflicting-identity");
  }
  // A full immutable history seals fresh admission. Unknown identities remain
  // unknown; an exhaustion reply is never fabricated from a later observation.
  if (owner.reservations.size >= 64) { return refused(operation.key, "capacity"); }
  let candidate: Entry | CohortRefusedOutcome | CohortFailedOutcome;
  try { candidate = reservationCandidate(owner, sender, operation, fingerprint); }
  catch (cause) { candidate = failed(operation.key, cause); }
  const outcome: CohortReserveOutcome = "status" in candidate ? candidate : { status: "reserved", ...identity(candidate) };
  owner.reservations.set(index(operation.key), { key: structuredClone(operation.key), sender, digest: fingerprint, outcome });
  if (!("status" in candidate)) { owner.entries.set(index(candidate.key), candidate); }
  return outcome;
}
function invoke(entry: Entry, operation: Extract<CohortOperation, { action: "invoke" }>): Promise<CohortOutcome> {
  const fingerprint = cohortOperationDigest(operation); const previous = entry.invocations.get(operation.invocationId);
  if (previous !== undefined) {
    return previous.digest === fingerprint ? previous.invoke : Promise.resolve(refused(entry.key, "conflicting-identity"));
  }
  if (entry.phase !== "ready") { return Promise.resolve(refused(entry.key, "invalid-state")); }
  if (entry.invocations.size >= 64 || [...entry.invocations.values()].filter(value => !value.settled).length >= 4) {
    return Promise.resolve(refused(entry.key, "capacity"));
  }
  const original = Promise.withResolvers<CohortOutcome>();
  entry.invocations.set(operation.invocationId, { digest: fingerprint, invoke: original.promise, next: new Map(),
    settled: false, reading: false, outstanding: false });
  void exchange(entry, operation).then(original.resolve, original.reject); return original.promise;
}
function releaseChunk(entry: Entry, invocation: Invocation): void {
  if (invocation.outstanding) { invocation.outstanding = false; entry.outstandingChunks -= 1; }
}
function nextChunk(entry: Entry, selected: Invocation, operation: Extract<CohortOperation, { action: "next" }>): Promise<CohortOutcome> {
  const previous = selected.next.get(operation.sequence); const fingerprint = cohortOperationDigest(operation);
  if (previous !== undefined) { return previous.digest === fingerprint ? previous.promise : Promise.resolve(refused(entry.key, "conflicting-identity")); }
  if (selected.settled || selected.reading || operation.sequence > 2 || operation.sequence !== selected.next.size) {
    return Promise.resolve(refused(entry.key, "invalid-state"));
  }
  const maximumBytes = operation.sequence === 2 ? 0 : 8192;
  if (entry.dataPending >= 4 || entry.retainedChunkBytes + maximumBytes > 1_048_576
    || (!selected.outstanding && entry.outstandingChunks >= 2)) { return Promise.resolve(refused(entry.key, "capacity")); }
  // The next accepted demand acknowledges its predecessor. Reserve both the
  // response slot and its maximum replay bytes before sending another frame.
  releaseChunk(entry, selected); selected.outstanding = true; entry.outstandingChunks += 1;
  selected.reading = true; entry.retainedChunkBytes += maximumBytes;
  const original = exchange(entry, operation).then(result => {
    if (result.status === "chunk") {
      const bytes = Buffer.from(result.base64, "base64").byteLength; assert.ok(bytes <= 8192);
      entry.retainedChunkBytes -= maximumBytes - bytes;
      if (result.done) { releaseChunk(entry, selected); }
    } else if (result.status === "refused") { entry.retainedChunkBytes -= maximumBytes; releaseChunk(entry, selected); }
    return result;
  }).finally(() => { selected.reading = false; });
  selected.next.set(operation.sequence, { digest: fingerprint, promise: original }); return original;
}
function invocationControl(entry: Entry, operation: Extract<CohortOperation, { action: "next" | "cancel" | "finalized" }>): Promise<CohortOutcome> {
  const selected = entry.invocations.get(operation.invocationId);
  if (selected === undefined) { return Promise.resolve(refused(entry.key, "invalid-state")); }
  if (operation.action === "next") { return nextChunk(entry, selected, operation); }
  if (operation.action === "cancel") { selected.cancel ??= exchange(entry, operation); return selected.cancel; }
  selected.finalized ??= exchange(entry, operation).then(async result => {
    if (result.status === "finalized") {
      await Promise.all([...selected.next.values()].map(original => original.promise));
      selected.settled = true; releaseChunk(entry, selected);
    }
    return result;
  });
  return selected.finalized;
}
function observeReservation(owner: Owner, sender: object, operation: CohortOperation): CohortOutcome {
  const reservation = owner.reservations.get(index(operation.key));
  if (reservation === undefined || operation.action !== "lookup") { return { status: "unknown", key: operation.key }; }
  if (!isDeepStrictEqual(reservation.key, operation.key) || "binding" in operation) { return refused(operation.key, "conflicting-identity"); }
  if (!observes(owner, sender, reservation)) { return refused(operation.key, "stale-connection"); }
  return { status: "reservation-observed", key: reservation.key, reserveDigest: reservation.digest, reserveOutcome: reservation.outcome };
}
async function dispatch(owner: Owner, sender: object, operation: CohortOperation): Promise<CohortOutcome> {
  if (operation.action === "reserve") { return reserve(owner, sender, operation); }
  const entry = owner.entries.get(index(operation.key));
  if (entry === undefined) { return observeReservation(owner, sender, operation); }
  if (!same(entry, operation)) { return refused(operation.key, "conflicting-identity"); }
  if (!observes(owner, sender, entry)) { return refused(operation.key, "stale-connection"); }
  if (operation.action === "lookup") {
    const reservation = owner.reservations.get(index(operation.key));
    assert.ok(reservation !== undefined);
    return { status: "observed", ...identity(entry), phase: entry.phase, ready: entry.readiness, disposition: entry.disposition,
      reserveDigest: entry.reserveDigest, reserveOutcome: reservation.outcome, launchDigest: entry.launch?.digest ?? null,
      launchOutcome: entry.launchOutcome, stopOutcome: entry.stopOutcome };
  }
  if (operation.action === "stop") {
    await stop(entry).catch(() => null); assert.ok(entry.stopOutcome !== null); return entry.stopOutcome;
  }
  if (operation.action === "launch" || operation.action === "invoke") {
    if (!isCurrent(owner, sender, entry.key) || sender !== entry.sender) { return refused(entry.key, "stale-connection"); }
    return operation.action === "launch" ? launch(owner, entry, operation) : invoke(entry, operation);
  }
  if (sender !== entry.sender || entry.phase === "settled") { return refused(entry.key, "stale-connection"); }
  return invocationControl(entry, operation);
}

/** A closed adapter inside Campaign custody; it never adopts by PID or replaces an original native owner. */
export function createCohortOwner(directory: string, script: string) {
  const owner: Owner = { directory: resolve(directory), script, campaignId: "campaign-" + randomUUID(),
    entries: new Map(), reservations: new Map(), connections: new Map(), closed: false };
  let closing: Promise<readonly NativeDisposition[]> | undefined;
  return {
    campaignId: owner.campaignId,
    attach: (sender: object, domainId: string, epoch: string, alive: () => boolean): void => {
      assert.equal(alive(), true, "cohort.closed-host-connection");
      const previous = owner.connections.get(domainId);
      if (previous !== undefined && previous.sender === sender) { assert.equal(previous.epoch, epoch); return; }
      if (previous !== undefined) { assert.ok(BigInt(epoch) > BigInt(previous.epoch), "cohort.stale-host-epoch"); }
      else { assert.ok(owner.connections.size < 64, "cohort.connection-history-bound"); }
      assert.equal(owner.closed, false); owner.connections.set(domainId, { sender, epoch, alive, active: true });
    },
    detach: (sender: object): void => {
      for (const current of owner.connections.values()) { if (current.sender === sender) { current.active = false; } }
    },
    dispatch: async (sender: object, request: CohortRequest): Promise<CohortOutcome> => {
      try { return await dispatch(owner, sender, request.operation); } catch (cause) { return failed(request.operation.key, cause); }
    },
    inspect: () => [...owner.entries.values()].map(entry => ({ ...identity(entry), phase: entry.phase, charged: entry.charged,
      ready: entry.readiness, disposition: entry.disposition, pid: entry.native?.pid, pending: entry.pending.size,
      dataPending: entry.dataPending, cancelPending: entry.cancelPending, invocations: entry.invocations.size,
      outstandingChunks: entry.outstandingChunks, retainedChunkBytes: entry.retainedChunkBytes })),
    signal: (key: NativeAcquisitionKey, signal: "SIGSTOP" | "SIGCONT"): void => {
      const entry = owner.entries.get(index(key)); assert.ok(entry !== undefined && isDeepStrictEqual(entry.key, key));
      assert.ok(entry.native !== undefined); entry.native.signal(signal);
    },
    close: (): Promise<readonly NativeDisposition[]> => {
      if (closing !== undefined) { return closing; }
      owner.closed = true;
      closing = (async () => {
        const results = await Promise.allSettled([...owner.entries.values()].map(stop));
        const failures: unknown[] = []; const dispositions: NativeDisposition[] = [];
        for (const result of results) {
          if (result.status === "rejected") { failures.push(result.reason); }
          else { dispositions.push(result.value); if (!nativeDispositionComplete(result.value)) { failures.push(new Error("cohort.original-native-debt")); } }
        }
        if (failures.length > 0) { throw new AggregateError(failures, "Campaign retained native cohort debt"); }
        return dispositions;
      })();
      return closing;
    },
  };
}
export type CohortOwner = ReturnType<typeof createCohortOwner>;
