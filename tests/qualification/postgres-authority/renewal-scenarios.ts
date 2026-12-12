import assert from "node:assert/strict";
import { lstat, mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { createConnection, createServer, type Server, type Socket } from "node:net";
import { dirname, join } from "node:path";
import { openSqlSession, sql } from "./infrastructure.ts";
import { historyGeneration, historyId, type HistoryPolicy } from "./history.ts";
import { nativeDescriptors } from "./process-fixture.ts";
import { record, string } from "./protocol.ts";
import { backend, eventually, launch, number, originalIntent, processState, state, update, useful,
  type Campaign, type HostClient } from "./scenario-support.ts";

const documentBytes = Buffer.from("  user-owned document survives coordinator renewal  \n", "utf8");

async function paths(campaign: Campaign, domain: string) {
  const directory = join(campaign.directory, domain); await mkdir(directory, { recursive: true, mode: 0o700 });
  const ingress = { path: join(directory, "document.sock"), document: join(directory, "user-document.txt") };
  assert.ok(Buffer.byteLength(ingress.path) <= 100);
  await writeFile(ingress.document, documentBytes, { flag: "wx", mode: 0o600 });
  return ingress;
}

/** One bounded native request; resolving waits for this actual socket's close. */
function exchange(path: string, hold?: string): Promise<unknown> {
  const socket = createConnection(path); let response = Buffer.alloc(0); let failure: unknown;
  const original = new Promise<unknown>((resolve, reject) => {
    socket.once("connect", () => { socket.write(JSON.stringify({ operation: "format", ...(hold === undefined ? {} : { hold }) }) + "\n"); });
    socket.on("data", (chunk: Buffer) => {
      if (response.length + chunk.length > 8192) { failure = new Error("bounded native response exceeded"); socket.destroy(); return; }
      response = Buffer.concat([response, chunk]);
    });
    socket.once("error", (cause: Error) => { failure = cause; });
    // A deadline is a failing observation, never evidence of work/resource release.
    socket.setTimeout(15_000, () => { failure = new Error("native document response observation timed out"); socket.destroy(); });
    socket.once("close", () => {
      if (failure !== undefined) { reject(failure); return; }
      try { resolve(JSON.parse(response.toString("utf8"))); } catch (cause) { reject(cause); }
    });
  });
  void original.catch(() => null); return original;
}

async function document(path: string, generation: string): Promise<void> {
  assert.deepEqual(await exchange(path), { status: "returned", generationId: generation, value: generation + ":" + documentBytes.toString("utf8").trim() });
}

async function listen(server: Server, path: string): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const failed = (cause: Error) => { server.removeListener("listening", ready); reject(cause); };
    const ready = () => { server.removeListener("error", failed); resolve(); };
    server.once("error", failed); server.once("listening", ready); server.listen(path);
  });
}
function closeServer(server: Server): Promise<void> {
  return new Promise<void>((resolve, reject) => { server.close(cause => { if (cause) { reject(cause); } else { resolve(); } }); });
}

/** Independent native bind, not a Host state flag or simulated exclusion. */
async function exclusive(path: string): Promise<void> {
  const contender = createServer();
  try { await listen(contender, path); }
  catch (cause) { assert.ok(cause instanceof Error && "code" in cause && cause.code === "EADDRINUSE"); return; }
  await closeServer(contender);
  assert.fail("exclusive endpoint released before original work settled");
}

async function receipt(owner: HostClient, request: unknown): Promise<unknown> {
  const found = record(await owner.call("lookup", { request })); assert.equal(found["status"], "known");
  assert.deepEqual(record(found["receipt"])["request"], request); return found["receipt"];
}

async function retained(owner: HostClient, generation: string): Promise<Record<string, unknown>> {
  const view = record(await owner.call("inspect")); assert.equal(view["phase"], "draining");
  assert.equal(record(view["runtime"])["closed"], true); assert.equal(record(view["runtime"])["ownershipReleased"], false);
  assert.equal(record(view["ingress"])["owned"], true);
  const descriptors = view["descriptors"]; assert.ok(Array.isArray(descriptors));
  const descriptor = descriptors.map(record).find(item => item["generation"] === generation); assert.ok(descriptor);
  assert.equal(descriptor["closed"], 0); assert.ok((await nativeDescriptors(owner.native.pid, string(descriptor["path"]))).length > 0);
  return view;
}

function releasedDescriptors(result: Record<string, unknown>): void {
  const descriptors = result["descriptors"]; assert.ok(Array.isArray(descriptors));
  for (const value of descriptors) { const item = record(value); assert.equal(item["opened"], 1); assert.equal(item["closed"], 1); }
  assert.equal(record(result["ingress"])["phase"], "closed");
}

export async function historyRenewal(campaign: Campaign): Promise<unknown> {
  const domain = "renewal-history"; const ingress = await paths(campaign, domain); const options = { ingress, maxAttempts: 2 };
  const owner = await launch(campaign, domain, options); const initial = await owner.ready(); await document(ingress.path, "A");
  const sibling = await launch(campaign, "renewal-sibling"); await sibling.ready();
  const first = await update(owner, "first", "B"); const second = await update(owner, "second", "C"); await document(ingress.path, "C");
  const canonical = await state(campaign.connection, domain);
  const history = [await receipt(owner, first["request"]), await receipt(owner, second["request"])];
  assert.deepEqual(await owner.call("start", { attempt: "overflow", generation: "D" }), { status: "refused", reason: "attempt-capacity" });
  const overflow = await originalIntent(campaign.connection, domain, "overflow"); assert.equal(overflow?.["phase"], "interrupted"); assert.equal(overflow["receipt"], null);
  const full = record(await owner.call("inspect")); const attempts = record(full["runtime"])["attempts"]; assert.ok(Array.isArray(attempts)); assert.equal(attempts.length, 2);
  const before = full["descriptors"]; assert.ok(Array.isArray(before)); assert.deepEqual(before.map(value => record(value)["generation"]), ["A", "B", "C"]);
  const held = exchange(ingress.path, "retained-document"); await owner.event("invoke-held", { name: "retained-document" });
  const closing = owner.call("close"); await owner.event("close-draining");
  await retained(owner, "C"); await exclusive(ingress.path);
  assert.equal(record(await exchange(ingress.path))["status"], "refused");
  await assert.rejects(owner.call("start", { attempt: "during-close", generation: "E" }), /host-draining/u);
  await useful(sibling, "A"); await owner.call("release", { name: "retained-document" });
  assert.deepEqual(await held, { status: "returned", generationId: "C", value: "C:" + documentBytes.toString("utf8").trim() });
  releasedDescriptors(await owner.finish(closing));
  const successor = await launch(campaign, domain, options); const boot = await successor.ready();
  assert.notEqual(successor.native.pid, owner.native.pid); assert.deepEqual(boot.head, canonical.head);
  assert.equal(BigInt(boot.ownerEpoch), BigInt(initial.ownerEpoch) + 1n); await document(ingress.path, "C");
  assert.deepEqual(record(record(await successor.call("inspect"))["runtime"])["attempts"], []);
  assert.deepEqual([await receipt(successor, first["request"]), await receipt(successor, second["request"])], history);
  assert.equal(record(await successor.call("start", { attempt: "first", generation: "B" }))["status"], "replayed");
  await update(successor, "renewed", "E"); await document(ingress.path, "E"); await useful(sibling, "A");
  assert.deepEqual(await originalIntent(campaign.connection, domain, "overflow"), overflow);
  assert.equal(await sql(campaign.connection, "SELECT count(*) FROM test_lmu_authority.intents WHERE domain_id=:'domain';", { domain }), "4");
  releasedDescriptors(await successor.finish()); await sibling.finish(); assert.deepEqual(await readFile(ingress.document), documentBytes);
  return { oldPid: owner.native.pid, newPid: successor.native.pid, originalClose: "normal", maxAttemptsPerIncarnation: 2,
    canonicalHeadAtRenewal: canonical.head, epochs: [initial.ownerEpoch, boot.ownerEpoch], originalReceipts: history, durableIntentsAfterRenewal: 4, userBytesPreserved: true };
}

export async function pendingPublicationRenewal(campaign: Campaign): Promise<unknown> {
  const domain = "renewal-sql"; const ingress = await paths(campaign, domain); const owner = await launch(campaign, domain, { ingress }); await owner.ready();
  const blocker = await openSqlSession(campaign.connection); campaign.orphanClients.add(blocker.pid);
  const failures: unknown[] = []; let result: unknown;
  try {
    await blocker.sendSql("SELECT pg_advisory_lock(62001);\n\\echo locked"); assert.equal(await blocker.nextLine(), ""); assert.equal(await blocker.nextLine(), "locked");
    await owner.call("native-barrier", { phase: "after-row", key: "62001" });
    const start = record(await owner.call("start", { attempt: "pending", generation: "B" })); assert.equal(start["status"], "started");
    const native = await owner.event("sql-started", { kind: "publication" }); const application = string(native["applicationName"]); const clientPid = number(native["pid"]);
    const waiting = await eventually("renewal retains actual publication backend", () => backend(campaign.connection, application), value => value?.["waitType"] === "Lock" && value["waitEvent"] === "advisory");
    const closing = owner.call("close"); await owner.event("close-draining"); await retained(owner, "B"); await exclusive(ingress.path);
    assert.deepEqual(await owner.call("lookup", { request: start["request"] }), { status: "unknown" });
    assert.ok(!["gone", "Z", "X"].includes(await processState(clientPid))); assert.equal((await state(campaign.connection, domain)).head.generationId, "A");
    await blocker.sendSql("SELECT pg_advisory_unlock(62001);"); assert.equal(await blocker.nextLine(), "t");
    releasedDescriptors(await owner.finish(closing));
    await eventually("normal close joined publication's real psql client", () => processState(clientPid), value => ["gone", "Z", "X"].includes(value));
    assert.equal(await backend(campaign.connection, application), undefined);
    const successor = await launch(campaign, domain, { ingress }); const boot = await successor.ready(); assert.equal(boot.head.generationId, "B");
    await document(ingress.path, "B"); const original = await receipt(successor, start["request"]); releasedDescriptors(await successor.finish());
    assert.deepEqual(await readFile(ingress.document), documentBytes); result = { waiting, originalReceipt: original, reconstructed: boot.head, originalSqlClient: clientPid, normalExitBeforeRenewal: true };
  } catch (cause) { failures.push(cause); }
  try { await blocker.close(); campaign.orphanClients.delete(blocker.pid); } catch (cause) { failures.push(cause); }
  if (failures.length === 1) { throw failures[0]; }
  if (failures.length > 1) { throw new AggregateError(failures, "publication renewal and/or native barrier cleanup failed"); }
  return result;
}

export async function incompleteCloseRecovery(campaign: Campaign): Promise<unknown> {
  const domain = "renewal-incomplete"; const ingress = await paths(campaign, domain);
  const seed = await launch(campaign, domain); await seed.ready(); const start = await update(seed, "before-debt", "B"); await seed.finish();
  const owner = await launch(campaign, domain, { ingress, incompleteInitialRelease: true }); await owner.ready(); await document(ingress.path, "B");
  const originalClose = record(await owner.call("close")); assert.equal(originalClose["complete"], false); assert.equal(record(originalClose["runtime"])["complete"], false);
  assert.equal((await owner.event("descriptor-retained", { generation: "B" }))["closed"], 0);
  await retained(owner, "B"); await exclusive(ingress.path); assert.deepEqual(await owner.call("close"), originalClose);
  const historical = await receipt(owner, start["request"]); assert.equal(record(await exchange(ingress.path))["status"], "refused");
  await owner.call("retry-cleanup");
  assert.equal(record(record(await owner.call("inspect"))["runtime"])["ownershipReleased"], true);
  const blocker = await openSqlSession(campaign.connection); campaign.orphanClients.add(blocker.pid);
  const failures: unknown[] = []; let result: unknown;
  try {
    await blocker.sendSql("BEGIN;\nLOCK TABLE test_lmu_authority.intents IN ACCESS EXCLUSIVE MODE;\nSELECT pg_backend_pid();");
    const blockerPid = Number(await blocker.nextLine()); assert.ok(Number.isSafeInteger(blockerPid) && blockerPid > 0);
    const historyRead = owner.call("lookup", { request: start["request"] });
    await eventually("original recovery lookup really waits on native table lock", async () => await sql(campaign.connection,
      "SELECT count(*) FROM pg_stat_activity WHERE wait_event_type='Lock' AND position(:'domain' in query)>0 AND :'blocker'::integer=ANY(pg_blocking_pids(pid));",
      { domain, blocker: String(blockerPid) }), value => value === "1");
    const finalization = owner.call("finalize-close"); await owner.event("close-finalizing");
    assert.equal(record(await owner.call("inspect"))["phase"], "finalizing"); await exclusive(ingress.path);
    await assert.rejects(owner.call("lookup", { request: start["request"] }), /host-finalizing/u);
    await assert.rejects(owner.call("reconcile"), /host-finalizing/u);
    await blocker.sendSql("COMMIT;\n\\echo released"); assert.equal(await blocker.nextLine(), "released");
    assert.deepEqual(record(await historyRead)["receipt"], historical);
    const final = record(await finalization); assert.equal(final["complete"], true); assert.equal(record(final["runtime"])["complete"], false);
    assert.equal(record(final["currentRuntime"])["ownershipReleased"], true); assert.equal(record(final["native"])["complete"], true); releasedDescriptors(final);
    assert.deepEqual(await owner.native.exited, { code: 0, signal: null }, owner.native.stderr());
    const successor = await launch(campaign, domain, { ingress }); const boot = await successor.ready(); assert.equal(boot.head.generationId, "B");
    await document(ingress.path, "B"); assert.deepEqual(await receipt(successor, start["request"]), historical); releasedDescriptors(await successor.finish());
    assert.deepEqual(await readFile(ingress.document), documentBytes); result = { originalClose: originalClose["runtime"], originalReceipt: historical, finalCurrentOwnershipReleased: true, recoveryAdmissionSealedBeforeFinalJoin: true };
  } catch (cause) { failures.push(cause); }
  try { await blocker.close(); campaign.orphanClients.delete(blocker.pid); } catch (cause) { failures.push(cause); }
  if (failures.length === 1) { throw failures[0]; }
  if (failures.length > 1) { throw new AggregateError(failures, "incomplete close recovery and/or native barrier cleanup failed"); }
  return result;
}

export async function foreignEndpoint(campaign: Campaign, history?: HistoryPolicy): Promise<unknown> {
  const domain = history === undefined ? "renewal-foreign" : "hist-reconstruction"; const ingress = await paths(campaign, domain);
  const options: { readonly history?: HistoryPolicy } = history === undefined ? {} : { history };
  const seed = await launch(campaign, domain, options); const initial = await seed.ready();
  const generation = historyGeneration(initial, "B");
  const start = await update(seed, historyId(initial, "before-collision"), generation);
  const original = await receipt(seed, start["request"]); await seed.finish();
  const checkpoint = await state(campaign.connection, domain);
  const sockets = new Set<Socket>();
  const foreign = createServer(socket => { sockets.add(socket); socket.on("error", () => null); socket.once("close", () => { sockets.delete(socket); }); socket.once("data", () => { socket.end('{"status":"foreign"}\n'); }); });
  await listen(foreign, ingress.path); let closing: Promise<void> | undefined;
  const close = () => { for (const socket of sockets) { socket.destroy(); } closing ??= closeServer(foreign); return closing; };
  const failures: unknown[] = []; const failedReconstructions: unknown[] = []; let result: unknown;
  try {
    const originalNode = await lstat(ingress.path);
    for (let index = 0; index < (history === undefined ? 1 : 2); index++) {
      const failed = await launch(campaign, domain, { ...options, ingress });
      assert.deepEqual(await failed.native.exited, { code: 1, signal: null }); assert.match(failed.native.stderr(), /ingress-existing-path-unowned/u);
      assert.equal((await failed.event("descriptor-open", { generation }))["opened"], 1);
      assert.equal((await failed.event("descriptor-closed", { generation }))["closed"], 1);
      const retainedNode = await lstat(ingress.path); assert.equal(retainedNode.ino, originalNode.ino); assert.equal(retainedNode.dev, originalNode.dev);
      assert.deepEqual(await exchange(ingress.path), { status: "foreign" });
      const unchanged = await state(campaign.connection, domain); assert.deepEqual(unchanged.head, checkpoint.head);
      assert.deepEqual(unchanged.history, checkpoint.history, "failed reconstruction advanced or reset the durable era");
      failedReconstructions.push({ pid: failed.native.pid, head: unchanged.head, history: unchanged.history });
    }
    await close();
    const successor = await launch(campaign, domain, { ...options, ingress }); const boot = await successor.ready();
    assert.deepEqual(boot.head, checkpoint.head); assert.deepEqual(boot.history, checkpoint.history);
    await document(ingress.path, generation); assert.deepEqual(await receipt(successor, start["request"]), original);
    releasedDescriptors(await successor.finish()); assert.deepEqual(await readFile(ingress.document), documentBytes);
    if (history !== undefined) { assert.equal((await state(campaign.connection, domain)).history?.era, "2"); }
    result = { failedExit: 1, failedReconstructions, refusal: "ingress-existing-path-unowned", foreignEndpointPreserved: true,
      canonicalReconstruction: boot.head, historyAtReconstruction: boot.history, originalReceipt: original };
  } catch (cause) { failures.push(cause); }
  try { await close(); } catch (cause) { failures.push(cause); }
  if (failures.length === 1) { throw failures[0]; }
  if (failures.length > 1) { throw new AggregateError(failures, "foreign endpoint scenario and/or actual listener close failed"); }
  return result;
}

export async function disabledIngressRestart(campaign: Campaign): Promise<unknown> {
  const domain = "renewal-disabled"; const ingress = await paths(campaign, domain); const owner = await launch(campaign, domain, { ingress }); await owner.ready();
  const start = await update(owner, "disable-history", "B"); const original = await receipt(owner, start["request"]); await owner.call("disable");
  assert.equal(record(await exchange(ingress.path))["status"], "refused"); releasedDescriptors(await owner.finish());
  const successor = await launch(campaign, domain, { ingress }); const boot = await successor.ready(); assert.equal(boot.enabled, false);
  const inspected = record(await successor.call("inspect")); assert.equal(inspected["runtime"], null); assert.equal(inspected["ingress"], null); assert.deepEqual(inspected["descriptors"], []);
  await assert.rejects(exchange(ingress.path), cause => cause instanceof Error && "code" in cause && cause.code === "ENOENT");
  assert.deepEqual(await receipt(successor, start["request"]), original); await successor.finish(); assert.deepEqual(await readFile(ingress.document), documentBytes);
  return { boot, ingressAcquisitionsAfterDisabledRestart: 0, originalReceipt: original, userBytesPreserved: true };
}

interface SocketIdentity { readonly dev: number; readonly ino: number }
/** Called only after the original process and any successor have actually stopped. */
async function clearStoppedIngress(path: string, original: SocketIdentity, successor?: SocketIdentity): Promise<void> {
  try {
    const remaining = await lstat(path);
    assert.ok(remaining.isSocket(), "stale-ingress-cleanup-path-is-socket");
    const originalSocket = remaining.dev === original.dev && remaining.ino === original.ino;
    const successorSocket = successor !== undefined && remaining.dev === successor.dev && remaining.ino === successor.ino;
    assert.ok(originalSocket || successorSocket, "stale-ingress-cleanup-refuses-unowned-path");
    await unlink(path);
  } catch (cause) {
    if (!(cause instanceof Error && "code" in cause && cause.code === "ENOENT")) { throw cause; }
  }
}

/** SIGKILL leaves the owned pathname behind even though the kernel listener is gone. */
export async function staleIngressRecovery(campaign: Campaign, history?: HistoryPolicy): Promise<unknown> {
  const domain = history === undefined ? "renewal-crash-ingress" : "hist-open-crash"; const ingress = await paths(campaign, domain);
  const options = { ingress, ...(history === undefined ? {} : { history }) };
  const owner = await launch(campaign, domain, options); const initial = await owner.ready();
  const lockIdentity = await lstat(owner.lockFile);
  const ownerMarker = record(JSON.parse(await readFile(owner.lockFile, "utf8")));
  assert.equal(ownerMarker["phase"], "bound"); assert.equal(ownerMarker["path"], ingress.path);
  assert.equal(ownerMarker["ownerEpoch"], initial.ownerEpoch);
  assert.equal(ownerMarker["lockDevice"], String(lockIdentity.dev)); assert.equal(ownerMarker["lockInode"], String(lockIdentity.ino));
  await document(ingress.path, "A");
  const generation = historyGeneration(initial, "B");
  const updateResult = await update(owner, historyId(initial, "before-crash"), generation);
  const canonical = await state(campaign.connection, domain); const original = await receipt(owner, updateResult["request"]);
  const held = exchange(ingress.path, "crash-held"); await owner.event("invoke-held", { name: "crash-held" });
  await owner.kill(); await assert.rejects(held);
  const stale = await lstat(ingress.path); assert.ok(stale.isSocket(), "SIGKILL must leave the original filesystem socket pathname");
  assert.equal(ownerMarker["socketDevice"], String(stale.dev)); assert.equal(ownerMarker["socketInode"], String(stale.ino));
  assert.deepEqual(record(JSON.parse(await readFile(owner.lockFile, "utf8"))), ownerMarker, "the stable lock inode retains the exact crashed owner marker");
  let successor: HostClient | undefined; let result: unknown; let primary: unknown;
  let successorSocketIdentity: SocketIdentity | undefined;
  try {
    successor = await launch(campaign, domain, options);
    const boot = await successor.ready();
    assert.deepEqual(boot.head, canonical.head); assert.ok(BigInt(boot.ownerEpoch) > BigInt(initial.ownerEpoch));
    assert.deepEqual(boot.history, canonical.history, "crash before seal changed the current era");
    const successorMarker = record(JSON.parse(await readFile(successor.lockFile, "utf8")));
    assert.notEqual(successorMarker["nonce"], ownerMarker["nonce"]); assert.equal(successorMarker["ownerEpoch"], boot.ownerEpoch);
    const successorSocket = await lstat(ingress.path);
    successorSocketIdentity = { dev: successorSocket.dev, ino: successorSocket.ino };
    assert.equal(successorMarker["socketDevice"], String(successorSocket.dev)); assert.equal(successorMarker["socketInode"], String(successorSocket.ino));
    assert.equal(successorMarker["lockDevice"], String(lockIdentity.dev)); assert.equal(successorMarker["lockInode"], String(lockIdentity.ino));
    await document(ingress.path, generation); assert.deepEqual(await receipt(successor, updateResult["request"]), original);
    const nextGeneration = historyGeneration(boot, "C");
    const next = await update(successor, historyId(boot, "after-crash"), nextGeneration); await document(ingress.path, nextGeneration);
    releasedDescriptors(await successor.finish()); successor = undefined;
    assert.equal(await readFile(owner.lockFile, "utf8"), "", "normal close clears only the ingress owner record");
    if (history !== undefined) { assert.equal((await state(campaign.connection, domain)).history?.era, "1"); }
    assert.deepEqual(await readFile(ingress.document), documentBytes);
    result = { killedPid: owner.native.pid, staleSocket: { device: stale.dev, inode: stale.ino },
      canonicalHead: canonical.head, recoveredHead: boot.head, historyBeforeAndAfterCrash: boot.history, originalReceipt: original,
      nextPublication: next["request"], oldHeldInvocationRejected: true, userBytesPreserved: true };
  } catch (cause) { primary = cause; }
  const cleanupFailures: unknown[] = [];
  let successorStopped = successor === undefined;
  try { await successor?.terminate(); successorStopped = true; } catch (cause) { cleanupFailures.push(cause); }
  // Harness-only cleanup is limited to the exact original or successor socket
  // inode, and only after every owner process has exited. Never unlink a foreign
  // replacement just because it occupies this fixture pathname.
  if (successorStopped) {
    try { await clearStoppedIngress(ingress.path, stale, successorSocketIdentity); }
    catch (cause) { cleanupFailures.push(cause); }
  }
  if (primary !== undefined) {
    const failure = primary instanceof Error ? primary : new Error("stale ingress recovery failed", { cause: primary });
    if (cleanupFailures.length > 0) { throw new AggregateError([failure, ...cleanupFailures], "stale ingress recovery and cleanup failed", { cause: failure }); }
    throw failure;
  }
  if (cleanupFailures.length > 0) { throw new AggregateError(cleanupFailures, "stale ingress recovery cleanup failed"); }
  assert.ok(result !== undefined);
  return result;
}

/** A different listener replacing the old pathname must never be unlinked. */
export async function staleIngressForeignReplacement(campaign: Campaign): Promise<unknown> {
  const domain = "renewal-crash-foreign"; const ingress = await paths(campaign, domain);
  const owner = await launch(campaign, domain, { ingress }); const initial = await owner.ready();
  const lockIdentity = await lstat(owner.lockFile); const originalMarker = record(JSON.parse(await readFile(owner.lockFile, "utf8")));
  await document(ingress.path, "A");
  await owner.kill();
  const original = await lstat(ingress.path);
  assert.ok(original.isSocket());
  assert.equal(originalMarker["phase"], "bound");
  assert.equal(originalMarker["socketDevice"], String(original.dev));
  assert.equal(originalMarker["socketInode"], String(original.ino));

  // Keep the old inode allocated while the foreign listener binds. Linux may
  // immediately recycle an unlinked socket inode, which would invalidate this
  // test's distinct-identity premise rather than test the recovery guard.
  const displacedPath = join(dirname(ingress.path), "previous-owner.sock");
  await rename(ingress.path, displacedPath);
  const displaced = await lstat(displacedPath);
  assert.equal(displaced.dev, original.dev);
  assert.equal(displaced.ino, original.ino);

  const sockets = new Set<Socket>();
  const foreign = createServer(socket => {
    sockets.add(socket); socket.on("error", () => null); socket.once("close", () => { sockets.delete(socket); });
    socket.once("data", () => { socket.end('{"status":"foreign"}\n'); });
  });
  let foreignListening = false;
  let rejected: HostClient | undefined;
  let foreignIdentity: { readonly dev: number; readonly ino: number } | undefined;
  let primary: unknown;
  const closeForeign = async (): Promise<void> => {
    for (const socket of sockets) { socket.destroy(); }
    if (foreignListening) { await closeServer(foreign); foreignListening = false; }
  };
  try {
    await listen(foreign, ingress.path);
    foreignListening = true;
    const replacement = await lstat(ingress.path);
    assert.ok(replacement.isSocket());
    assert.ok(
      replacement.dev !== original.dev || replacement.ino !== original.ino,
      "foreign replacement must have a distinct native filesystem identity",
    );
    foreignIdentity = { dev: replacement.dev, ino: replacement.ino };
    await unlink(displacedPath);

    rejected = await launch(campaign, domain, { ingress });
    await assert.rejects(rejected.ready(), /EADDRINUSE|ingress.*owner/iu);
    assert.deepEqual(await rejected.native.exited, { code: 1, signal: null });
    const preserved = await lstat(ingress.path);
    assert.equal(preserved.dev, replacement.dev);
    assert.equal(preserved.ino, replacement.ino);
    assert.equal(
      record(JSON.parse(await readFile(owner.lockFile, "utf8")))["nonce"],
      originalMarker["nonce"],
      "foreign mismatch must not clear the previous owner record",
    );
    assert.deepEqual(await exchange(ingress.path), { status: "foreign" });
  } catch (cause) {
    primary = cause;
  }
  const cleanupFailures: unknown[] = [];
  try { await closeForeign(); } catch (cause) { cleanupFailures.push(cause); }
  try { await rejected?.terminate(); } catch (cause) { cleanupFailures.push(cause); }
  try {
    const remaining = await lstat(displacedPath);
    assert.equal(remaining.dev, original.dev, "test cleanup must retain displaced socket identity");
    assert.equal(remaining.ino, original.ino, "test cleanup must retain displaced socket identity");
    await unlink(displacedPath);
  } catch (cause) {
    if (!(cause instanceof Error && "code" in cause && cause.code === "ENOENT")) { cleanupFailures.push(cause); }
  }
  if (primary !== undefined) {
    const failure = primary instanceof Error ? primary : new Error("foreign ingress replacement failed", { cause: primary });
    if (cleanupFailures.length > 0) {
      throw new AggregateError([failure, ...cleanupFailures], "foreign ingress replacement and cleanup failed", { cause: failure });
    }
    throw failure;
  }
  if (cleanupFailures.length > 0) { throw new AggregateError(cleanupFailures, "foreign ingress replacement cleanup failed"); }

  const successor = await launch(campaign, domain, { ingress }); const boot = await successor.ready();
  const successorMarker = record(JSON.parse(await readFile(successor.lockFile, "utf8")));
  assert.notEqual(successorMarker["nonce"], originalMarker["nonce"]);
  assert.equal(successorMarker["ownerEpoch"], boot.ownerEpoch);
  assert.equal(successorMarker["lockDevice"], String(lockIdentity.dev));
  assert.equal(successorMarker["lockInode"], String(lockIdentity.ino));
  assert.deepEqual(boot.head, initial.head);
  await document(ingress.path, "A");
  releasedDescriptors(await successor.finish());
  assert.equal(await readFile(successor.lockFile, "utf8"), "");
  assert.deepEqual(await readFile(ingress.document), documentBytes);
  return {
    original: { device: original.dev, inode: original.ino },
    foreign: foreignIdentity,
    foreignEndpointPreserved: true,
    successorHead: boot.head,
    userBytesPreserved: true,
  };
}

export async function prematureIngressRelease(campaign: Campaign): Promise<unknown> {
  const domain = "renewal-mutant"; const ingress = await paths(campaign, domain);
  const owner = await launch(campaign, domain, { ingress, unsafeEarlyIngressRelease: true }); await owner.ready();
  const held = exchange(ingress.path, "original-work"); await owner.event("invoke-held", { name: "original-work" });
  const closing = owner.call("close"); await owner.event("close-draining"); await retained(owner, "A");
  await assert.rejects(exclusive(ingress.path), /exclusive endpoint released before original work settled/u);
  // The independent contender has really closed before releasing the original
  // work; the original server never cleans up a live replacement's path.
  await owner.call("release", { name: "original-work" }); assert.equal(record(await held)["generationId"], "A");
  releasedDescriptors(await owner.finish(closing)); assert.deepEqual(await readFile(ingress.document), documentBytes);
  return { defect: "unlink-only-before-original-work-drained", independentNativeBind: "unexpectedly-acquired", witness: "rejected", normalOriginalSettlement: true };
}

/** Existing native E2 oracles shared with the opt-in history profile. */
export const renewalCaseSupport = { paths, exchange, document, retained, exclusive, releasedDescriptors, foreignEndpoint, staleIngressRecovery };
