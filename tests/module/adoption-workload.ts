import assert from "node:assert/strict";
import { closeSync, fstatSync, mkdtempSync, openSync, rmSync, writeFileSync } from "node:fs";
import { cpus, release, tmpdir, totalmem } from "node:os";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { createUpdateRuntime, type CleanupReport, type InvocationOutcome, type UpdateHandle, type UpdateLimits } from "../../src/index.ts";
import { candidate, createBarriers, type Command, type DocumentState, type Entry, type Reply } from "./host-contract.ts";
import { createNodeAuthority } from "./native-node-authority.ts";

export interface FileIdentity { readonly descriptor: number; readonly device: string; readonly inode: string }
interface OwnedFile extends FileIdentity { readonly path: string }

/** Inspect the kernel descriptor, including identity after descriptor-number reuse. */
export function observeNativeFile(identity: FileIdentity): boolean {
  try {
    const actual = fstatSync(identity.descriptor);
    return String(actual.dev) === identity.device && String(actual.ino) === identity.inode;
  } catch (cause) {
    if (cause instanceof Error && "code" in cause && cause.code === "EBADF") { return false; }
    throw cause;
  }
}

const limits: UpdateLimits = { maxAttempts: 16, maxCandidates: 1, maxRetainedPredecessors: 1, maxActiveWork: 8 };
const complete: CleanupReport = { complete: true, settled: true, debts: [] };
const seed = 1797013302;
interface Phase { readonly name: string; readonly generation: string; readonly milliseconds: number; readonly atMilliseconds: number }
interface Series {
  readonly name: string; readonly concurrency: number; readonly milliseconds: number[];
  attempted: number; errors: number;
}
interface Observation {
  readonly name: string; readonly nativeFiles: number; readonly retained: number; readonly attempts: number;
  readonly candidates: number; readonly pendingWork: number; readonly rss: number; readonly heapUsed: number;
}
interface Session {
  readonly id: string; readonly kind: "pilot" | "measured"; readonly callsPerPhase: number;
  readonly phases: Phase[]; readonly samples: Series[]; readonly observations: Observation[];
  readonly cleanupFailures: string[]; readonly outcomes: Record<string, unknown>;
  elapsedMilliseconds: number; outcome: "running" | "passed" | "failed"; failure?: string;
}

function fileOwner(directory: string, generation: string, identities: OwnedFile[], debt: ReadonlySet<string>) {
  const path = join(directory, generation);
  const descriptor = openSync(path, "wx+");
  try { writeFileSync(descriptor, "owned document capability\n"); }
  catch (cause) { closeSync(descriptor); throw cause; }
  const stat = fstatSync(descriptor);
  const identity = { descriptor, device: String(stat.dev), inode: String(stat.ino), path };
  identities.push(identity);
  let closed = false;
  return {
    use: () => { assert.ok(observeNativeFile(identity), "the exact native file is still owned"); },
    close: (): Promise<CleanupReport> => {
      if (closed) { return Promise.resolve(complete); }
      if (debt.has(generation)) {
        return Promise.resolve({ complete: false, settled: true, debts: [{ generation, reason: "injected-close-debt" }] });
      }
      assert.ok(observeNativeFile(identity), "owner must close its original descriptor identity");
      closeSync(descriptor); closed = true;
      return Promise.resolve(complete);
    },
  };
}

/** Both the static and live paths perform this same useful operation and native check. */
function view(generation: string, document: DocumentState, use: () => void): Reply {
  use();
  return { kind: "view", generation, revision: document.revision,
    text: generation === "A" ? document.text : document.text.toUpperCase() };
}

async function createHost(id: string, directory: string, phases: Phase[], epoch: number) {
  const authority = createNodeAuthority(id);
  const barriers = createBarriers();
  const identities: OwnedFile[] = [];
  const debt = new Set<string>();
  const adopted = new Map<string, PromiseWithResolvers<void>>();
  const started = new Map<string, number>();
  const phase = (name: string, generation: string, began: number) => {
    phases.push({ name, generation, milliseconds: performance.now() - began, atMilliseconds: began - epoch });
  };
  function adoption(generation: string) {
    let result = adopted.get(generation);
    if (!result) { result = Promise.withResolvers<void>(); adopted.set(generation, result); }
    return result;
  }
  function prepare(generation: string) {
    const began = performance.now();
    const owner = fileOwner(directory, generation, identities, debt);
    const invoke: Entry = async (context, command) => {
      if ("barrier" in command) { await barriers.wait(command.barrier); }
      if (command.kind === "nested") {
        const child = await context.invoke({ kind: "view" });
        assert.ok(child.status === "returned");
        return child.value;
      }
      if (command.kind === "edit" || command.kind === "held-edit") {
        owner.use();
        return { kind: "effect", effect: authority.write(generation, command.expected, command.text) };
      }
      return view(generation, authority.document(), owner.use);
    };
    phase("preparation", generation, began);
    return { invoke, close: async () => {
      const cleanup = performance.now();
      try { return await owner.close(); } finally { phase("native-cleanup", generation, cleanup); }
    } };
  }
  const initial = prepare("A");
  try {
    const runtime = createUpdateRuntime<readonly [Command], Reply>({
      domainId: id, limits,
      authority: { read: authority.read, lookup: authority.lookup, publish: async request => {
        const began = performance.now();
        try { return await authority.publish(request); }
        finally { phase("authority-publication", request.candidate.generationId, began); }
      } },
      compatibility: { check: ({ candidate: value }) => value.contract.id === "document-operation" && value.contract.revision === "1"
        ? { status: "compatible" } : { status: "refused", reason: "unsupported-contract" } },
      initial: { candidate: candidate("A"), invoke: initial.invoke, release: initial.close },
      preparation: { open: context => {
        let owner: ReturnType<typeof prepare> | undefined;
        return { prepare: () => { owner = prepare(context.request.candidate.generationId); return owner; },
          close: () => owner?.close() ?? Promise.resolve(complete) };
      } },
      adoption: { args: [{ kind: "view" }], accept: value => {
        assert.ok(value.kind === "view");
        const useful = value.text === authority.document().text.toUpperCase();
        assert.ok(useful);
        phase("start-to-useful-adoption", value.generation, started.get(value.generation) ?? epoch);
        adoption(value.generation).resolve();
        return useful;
      } },
    });
    return { authority, runtime, barriers, identities, debt, adopted: (generation: string) => adoption(generation).promise,
      start: (generation: string, revision = "1"): UpdateHandle => {
        const value = candidate(generation);
        started.set(generation, performance.now());
        const result = runtime.startUpdate({ attemptId: "update/" + generation, candidate: { ...value, contract: { ...value.contract, revision } } });
        assert.ok(result.status === "started");
        return result.handle;
      } };
  } catch (cause) {
    // Construction did not transfer the initial native owner.
    try { await initial.close(); }
    catch (cleanup) { throw new AggregateError([cause, cleanup], "construction and untransferred-owner cleanup failed"); }
    authority.dispose(); throw cause;
  }
}
type Host = Awaited<ReturnType<typeof createHost>>;

function observe(host: Host, session: Session, name: string, expectedFiles: number): void {
  const nativeFiles = host.identities.filter(observeNativeFile).length;
  assert.equal(nativeFiles, expectedFiles, name + ": independently observed exact native owners");
  const current = host.runtime.inspect();
  const memory = process.memoryUsage();
  session.observations.push({ name, nativeFiles, retained: current.retainedPredecessors, attempts: current.attempts.length,
    candidates: current.candidates, pendingWork: current.generations.reduce((sum, value) => sum + value.pendingWork, 0),
    rss: memory.rss, heapUsed: memory.heapUsed });
}
async function invoke(host: Host, expected: string, command: Command = { kind: "view" }): Promise<Reply> {
  const result = await host.runtime.invoke(command);
  assert.ok(result.status === "returned"); assert.equal(result.generationId, expected);
  return result.value;
}
function measuredCall(host: Host, generation: string) {
  return { execute: () => host.runtime.invoke({ kind: "view" }), verify: (result: InvocationOutcome<Reply>) => {
    assert.ok(result.status === "returned"); assert.equal(result.generationId, generation);
    const document = host.authority.document();
    assert.deepEqual(result.value, { kind: "view", generation, revision: document.revision,
      text: generation === "A" ? document.text : document.text.toUpperCase() });
  } };
}
async function sample<Value>(session: Session, name: string, calls: number, concurrency: number,
  operation: { readonly execute: () => Promise<Value>; readonly verify: (value: Value) => void }) {
  const series: Series = { name, concurrency, milliseconds: [], attempted: 0, errors: 0 };
  session.samples.push(series);
  for (let offset = 0; offset < calls; offset += concurrency) {
    await Promise.all(Array.from({ length: Math.min(concurrency, calls - offset) }, async () => {
      series.attempted += 1;
      const began = performance.now();
      let value: Value;
      try { value = await operation.execute(); }
      catch (cause) { series.errors += 1; throw cause; }
      finally { series.milliseconds.push(performance.now() - began); }
      try { operation.verify(value); }
      catch (cause) { series.errors += 1; throw cause; }
    }));
  }
}

async function heldAndDebt(host: Host, session: Session) {
  const held = Array.from({ length: limits.maxActiveWork }, (_, index) => host.runtime.invoke({
    kind: index === 0 ? "nested" : "held-view", barrier: "held-" + index,
  }));
  await Promise.all(held.map((_, index) => host.barriers.entered("held-" + index)));
  assert.deepEqual(await host.runtime.invoke({ kind: "view" }), { status: "refused", reason: "work-capacity" });
  for (let index = 1; index < held.length; index += 1) { host.barriers.resume("held-" + index); }
  await Promise.all(held.slice(1));
  const next = host.start("held-B");
  await host.adopted("held-B");
  assert.equal(next.inspect().publication.status, "committed");
  assert.equal(next.inspect().settled, false);
  observe(host, session, "A-held-B-useful", 2);
  assert.deepEqual(host.runtime.startUpdate({ attemptId: "held-overflow", candidate: candidate("held-overflow") }),
    { status: "refused", reason: "retention-capacity" });
  await sample(session, "B-while-A-held", session.callsPerPhase, 4, measuredCall(host, "held-B"));
  const drain = performance.now();
  host.barriers.resume("held-0");
  const originalCall = await held[0];
  assert.ok(originalCall?.status === "returned" && originalCall.generationId === "A");
  assert.ok(originalCall.value.kind === "view" && originalCall.value.generation === "A");
  await next.completion;
  session.outcomes["heldDrainMilliseconds"] = performance.now() - drain;
  observe(host, session, "held-work-drained", 1);
  host.debt.add("held-B");
  const update = host.start("debt-C");
  const original = await update.completion;
  const cleanup = original.predecessorLifetime?.cleanup.original;
  assert.ok(cleanup?.status === "settled" && !cleanup.report.complete && cleanup.report.debts.length === 1);
  observe(host, session, "settled-cleanup-debt", 2);
  assert.deepEqual(host.runtime.startUpdate({ attemptId: "debt-overflow", candidate: candidate("debt-overflow") }),
    { status: "refused", reason: "retention-capacity" });
  host.debt.clear();
  const retry = performance.now(); await update.retryCleanup();
  session.outcomes["cleanupRetryMilliseconds"] = performance.now() - retry;
  assert.equal(await update.completion, original);
  assert.deepEqual(update.inspect().predecessorLifetime?.cleanup.original, cleanup);
  observe(host, session, "explicit-cleanup-recovery", 1);
  session.outcomes["originalDebtPreserved"] = true;
}

async function failuresAndChurn(host: Host, sibling: Host, session: Session) {
  const unsupported = host.start("unsupported", "2");
  const rejectedContract = await unsupported.completion;
  assert.deepEqual(rejectedContract.planning, { status: "refused", reason: "unsupported-contract" });
  assert.equal(host.identities.length, 1, "unsupported contract acquires no candidate");
  host.authority.beforeMutation(() => { host.authority.grant(false); });
  const rejected = await host.start("rejected").completion;
  assert.ok(rejected.publication.status === "rejected" && rejected.publication.receipt.reason === "basis-conflict");
  host.authority.grant(true);
  observe(host, session, "rejected-candidate-released", 1);
  await heldAndDebt(host, session);
  const effect = await invoke(host, "debt-C", { kind: "edit", expected: 1, text: "updated-" + seed });
  assert.deepEqual(effect, { kind: "effect", effect: { status: "written", revision: 2 } });
  for (let index = 0; index < 12; index += 1) {
    const generation = "churn-" + index;
    const began = performance.now();
    const original = await host.start(generation).completion;
    session.outcomes["churnMilliseconds/" + index] = performance.now() - began;
    assert.equal(original.publication.status, "committed"); assert.equal(original.adoption.status, "observed");
    const result = await invoke(host, generation);
    assert.deepEqual(result, { kind: "view", generation, revision: 2, text: "UPDATED-" + seed });
    await sample(session, "churn/" + index, 32, 4, measuredCall(host, generation));
    observe(host, session, generation + "-settled", 1);
    assert.deepEqual(sibling.authority.document(), { revision: 1, text: "sibling-" + seed });
    assert.equal(sibling.authority.observeHead().generationId, "A");
    assert.equal(sibling.identities.filter(observeNativeFile).length, 1);
  }
  assert.equal(host.runtime.inspect().attempts.length, limits.maxAttempts);
  assert.deepEqual(host.runtime.startUpdate({ attemptId: "exhausted", candidate: candidate("exhausted") }),
    { status: "refused", reason: "attempt-capacity" });
  const replay = host.runtime.startUpdate({ attemptId: "update/unsupported", candidate: { ...candidate("unsupported"), contract: { id: "document-operation", revision: "2" } } });
  assert.ok(replay.status === "replayed" && replay.handle === unsupported);
  assert.equal(await replay.handle.completion, rejectedContract);
  assert.equal(host.runtime.inspect().attempts.length, 16, "history remains intact after exhaustion");
  const foreign = host.authority.receipts()[0]; assert.ok(foreign);
  const refusal = await sibling.authority.publish(foreign.request);
  assert.ok(refusal.status === "rejected" && refusal.reason === "wrong-domain");
  assert.equal(sibling.authority.observeHead().generationId, "A");
  session.outcomes["capacityAndIsolation"] = { attempts: 16, compatiblePublished: 14, unsupported: 1, rejected: 1,
    exhausted: "attempt-capacity", retention: "retention-capacity", work: "work-capacity", crossDomain: "wrong-domain" };
}

async function runSession(session: Session): Promise<void> {
  const epoch = performance.now();
  const directory = mkdtempSync(join(tmpdir(), "lmu-adoption-workload-"));
  const hosts: Host[] = [];
  const staticIdentities: OwnedFile[] = [];
  const staticAuthority = createNodeAuthority(session.id + "/static");
  let baseline: ReturnType<typeof fileOwner> | undefined;
  try {
    const host = await createHost(session.id + "/main", directory, session.phases, epoch); hosts.push(host);
    const siblingDirectory = join(directory, "sibling");
    // Separate directories give the two owners independent native file identities.
    const siblingRoot = mkdtempSync(siblingDirectory);
    const sibling = await createHost(session.id + "/sibling", siblingRoot, session.phases, epoch); hosts.push(sibling);
    baseline = fileOwner(directory, "static", staticIdentities, new Set());
    assert.equal(host.authority.write("A", 0, "document-" + seed).status, "written");
    assert.equal(staticAuthority.write("A", 0, "document-" + seed).status, "written");
    assert.equal(sibling.authority.write("A", 0, "sibling-" + seed).status, "written");
    const owner = baseline;
    const staticCall = async () => view("A", staticAuthority.document(), owner.use);
    assert.deepEqual(await invoke(host, "A"), await staticCall());
    const warmup = performance.now();
    for (let index = 0; index < 128; index += 1) { await staticCall(); await invoke(host, "A"); }
    session.outcomes["warmup"] = { callsPerPath: 128, milliseconds: performance.now() - warmup };
    observe(host, session, "after-warmup", 1);
    const staticOperation = { execute: staticCall, verify: (value: Reply) => {
      assert.deepEqual(value, { kind: "view", generation: "A", revision: 1, text: "document-" + seed });
    } };
    await sample(session, "static", session.callsPerPhase, 1, staticOperation);
    await sample(session, "static-concurrent", session.callsPerPhase, 4, staticOperation);
    await sample(session, "live-steady", session.callsPerPhase, 1, measuredCall(host, "A"));
    await sample(session, "live-steady-concurrent", session.callsPerPhase, 4, measuredCall(host, "A"));
    await failuresAndChurn(host, sibling, session);
    const close = performance.now(); const originalClose = await host.runtime.close();
    session.outcomes["shutdownMilliseconds"] = performance.now() - close;
    assert.equal(originalClose.complete, true); assert.equal(host.runtime.inspect().ownershipReleased, true);
    observe(host, session, "main-shutdown", 0);
    assert.deepEqual(await invoke(sibling, "A"), { kind: "view", generation: "A", revision: 1, text: "sibling-" + seed });
    assert.equal(sibling.identities.filter(observeNativeFile).length, 1);
    session.outcomes["siblingUsefulAfterMainShutdown"] = true;
    session.outcome = "passed";
  } catch (cause) {
    session.outcome = "failed"; session.failure = String(cause);
  } finally {
    for (const host of hosts) {
      host.barriers.releaseAll(); host.debt.clear();
      try {
        await host.runtime.close(); await host.runtime.retryCleanup();
        assert.equal(host.runtime.inspect().ownershipReleased, true);
        assert.equal(host.identities.filter(observeNativeFile).length, 0);
      } catch (cause) { session.cleanupFailures.push(String(cause)); session.outcome = "failed"; }
      session.outcomes[host.runtime.inspect().domainId + "/finalOwners"] = {
        acquiredNativeFiles: host.identities.length, liveNativeFiles: host.identities.filter(observeNativeFile).length,
        ownershipReleased: host.runtime.inspect().ownershipReleased,
      };
      if (host.runtime.inspect().ownershipReleased) { host.authority.dispose(); }
    }
    try { await baseline?.close(); assert.equal(staticIdentities.filter(observeNativeFile).length, 0); }
    catch (cause) { session.cleanupFailures.push(String(cause)); session.outcome = "failed"; }
    session.outcomes["staticFinalNativeFiles"] = staticIdentities.filter(observeNativeFile).length;
    staticAuthority.dispose();
    const outstanding = [...staticIdentities, ...hosts.flatMap(host => host.identities)].filter(observeNativeFile);
    const unreleasedDomains = hosts.filter(host => !host.runtime.inspect().ownershipReleased)
      .map(host => host.runtime.inspect().domainId);
    if (outstanding.length === 0 && unreleasedDomains.length === 0) {
      try { rmSync(directory, { recursive: true, force: true }); }
      catch (cause) { session.cleanupFailures.push(String(cause)); session.outcome = "failed"; }
    } else {
      session.outcome = "failed";
      session.outcomes["retainedResourceEvidence"] = { directory, outstanding, unreleasedDomains,
        reason: "Keep the original resource paths until their actual owners can be recovered." };
    }
    session.elapsedMilliseconds = performance.now() - epoch;
  }
}

function statistics(series: Series) {
  const ordered = series.milliseconds.toSorted((a, b) => a - b);
  const quantile = (fraction: number) => ordered[Math.ceil(ordered.length * fraction) - 1];
  return { name: series.name, concurrency: series.concurrency, samples: ordered.length, attempted: series.attempted, errors: series.errors,
    meanMilliseconds: ordered.reduce((sum, value) => sum + value, 0) / ordered.length,
    p50Milliseconds: quantile(0.5), ...(ordered.length >= 1000 ? { p95Milliseconds: quantile(0.95), p99Milliseconds: quantile(0.99) } : {}) };
}

/** Invoked by the existing isolated packed-consumer runner after its ES-only consumer checks. */
export async function runAdoptionWorkload() {
  const sessions: Session[] = [];
  for (let index = 0; index < 4; index += 1) {
    const session: Session = { id: "adoption/" + index, kind: index === 0 ? "pilot" : "measured", callsPerPhase: index === 0 ? 128 : 1024,
      phases: [], samples: [], observations: [], cleanupFailures: [], outcomes: {}, elapsedMilliseconds: 0, outcome: "running" };
    sessions.push(session); await runSession(session);
    if (session.outcome !== "passed") { break; }
  }
  return { outcome: sessions.length === 4 && sessions.every(value => value.outcome === "passed") ? "passed" : "failed",
    profile: { seed, limits, authorityReceiptLimit: 32, pilotSessions: 1, measuredSessions: 3, callsPerMeasuredPhase: 1024,
      warmupPerPath: 128, churnUpdatesPerSession: 12, totalCommittedUpdatesPerSession: 14,
      concurrency: [1, 4, 8], selection: "count-bounded repetitions after pilot; no wall-clock duration promise" },
    environment: { node: process.version, platform: process.platform, architecture: process.arch, osRelease: release(),
      cpuModel: cpus()[0]?.model, logicalCpus: cpus().length, totalMemoryBytes: totalmem(), execArgv: process.execArgv,
      nodeOptions: process.env["NODE_OPTIONS"] ?? "" },
    interpretation: { timingGate: false, timing: "empirical single-process samples; source/archive/locks supplied by installed runner",
      nativeWitness: "fstat descriptor plus device/inode identity; only fixture-owned files, not all process resources",
      memory: "RSS and heap observations include allocator/GC context and do not prove absence of leaks",
      scope: "bounded independent sessions; no history eviction, no production SLO or long-duration soak claim" },
    sessions: sessions.map(value => ({ ...value, statistics: value.samples.map(statistics) })) };
}
