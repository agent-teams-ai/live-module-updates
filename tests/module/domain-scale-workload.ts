import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { cpus, release, tmpdir, totalmem } from "node:os";
import { basename, join } from "node:path";
import type { InvocationOutcome, PublicationState, UpdateHandle, UpdateSnapshot } from "../../src/index.ts";
import { candidate, type Reply } from "./host-contract.ts";
import { createHost, fileOwner, FileAcquisitionCleanupError, observeNativeFile, workloadLimits,
  type OwnedFile, type WorkloadHost, type WorkloadPhase } from "./adoption-workload-host.ts";

const seed = 1797013302;
const updateConcurrency = 8;
const readConcurrency = 16;
interface ExpectedView { readonly generation: string; readonly revision: number; readonly text: string }

/** Handwritten scenario values, independent of authority reads and the renderer. */
export function assertDomainView(outcome: InvocationOutcome<Reply>, expected: ExpectedView): void {
  assert.equal(outcome.status, "returned", "domain invocation must return its useful result");
  assert.ok(outcome.status === "returned");
  assert.equal(outcome.generationId, expected.generation, "domain invocation selected another generation");
  assert.deepEqual(outcome.value, { kind: "view", ...expected }, "domain invocation crossed its expected state boundary");
}

interface Attempt {
  readonly handle: UpdateHandle;
  first: PublicationState | undefined;
  original: UpdateSnapshot | undefined;
}
type Role = "held" | "refusal" | "unknown" | "debt" | "teardown" | "churn" | "untouched";
interface Domain {
  readonly index: number;
  readonly id: string;
  readonly role: Role;
  readonly host: WorkloadHost;
  readonly phases: WorkloadPhase[];
  readonly initialText: string;
  readonly updatedText: string;
  readonly attempts: Attempt[];
  readonly calls: { attempted: number; returned: number; refused: number; failed: number; expectedRefusals: number; milliseconds: number[] };
  generation: string;
  held: Promise<InvocationOutcome<Reply>> | undefined;
  heldResult: InvocationOutcome<Reply> | undefined;
  closed: boolean;
  final: { generation: string; receiptCount: number; publicationCalls: number; ownershipReleased: boolean; attempts: number } | undefined;
}

/** Finite fixture waves; every started action settles before a wave can fail. */
async function waves<Value>(values: readonly Value[], concurrency: number, action: (value: Value) => Promise<void>): Promise<void> {
  for (let offset = 0; offset < values.length; offset += concurrency) {
    const settled = await Promise.allSettled(values.slice(offset, offset + concurrency).map(action));
    const failed = settled.filter(value => value.status === "rejected");
    if (failed.length > 0) { throw new AggregateError(failed.map(value => value.reason), "domain wave failed"); }
  }
}

function failure(cause: unknown): string {
  return cause instanceof AggregateError ? String(cause) + ": " + cause.errors.map(failure).join("; ") : String(cause);
}
function environment() {
  let descriptors: { soft: number | "unlimited"; hard: number | "unlimited"; observedOpen: number } | undefined;
  let descriptorObservationIssue: string | undefined;
  try {
    const values = /^Max open files\s+(\d+|unlimited)\s+(\d+|unlimited)/mu.exec(readFileSync("/proc/self/limits", "utf8"));
    if (!values?.[1] || !values[2]) { throw new Error("process open-file limit is not exposed by this platform"); }
    const limit = (value: string) => value === "unlimited" ? value : Number(value);
    descriptors = { soft: limit(values[1]), hard: limit(values[2]), observedOpen: readdirSync("/proc/self/fd").length };
  } catch (cause) { descriptorObservationIssue = String(cause); }
  return { node: process.version, platform: process.platform, architecture: process.arch, osRelease: release(),
    cpuModel: cpus()[0]?.model, logicalCpus: cpus().length, totalMemoryBytes: totalmem(),
    execArgv: process.execArgv, nodeOptions: process.env["NODE_OPTIONS"] ?? "", descriptors, descriptorObservationIssue };
}
function publication(value: PublicationState | undefined) {
  return value?.status === "unknown" ? { status: value.status, ...(value.cause !== undefined ? { cause: String(value.cause) } : {}) } : value;
}
function original(value: UpdateSnapshot | undefined) {
  if (!value) { return undefined; }
  return { planning: value.planning.status, preparation: value.preparation.status, publication: publication(value.publication),
    adoption: value.adoption.status, holds: value.holds, predecessorCleanup: value.predecessorLifetime?.cleanup.original,
    candidateCleanup: value.candidateLifetime?.cleanup.original };
}

async function runDomains(count: 100 | 500, runId: string) {
  const began = performance.now();
  const observedEnvironment = environment();
  const targeted = count / 5;
  const heldCount = count / 10;
  const expectedAttempts = count === 100 ? 44 : 284;
  const expectedPlateau = count === 100 ? 111 : 551;
  const generationEnvelope = count + heldCount + 2 + updateConcurrency;
  const headroom = 32;
  const domains: Domain[] = [];
  const foreignIdentities: OwnedFile[] = [];
  const events: { name: string; domain: number | undefined; milliseconds: number }[] = [];
  const checkpoints: { name: string; milliseconds: number; nativeFiles: number; registered: number; retained: number;
    acquiredFiles: number; liveByDomain: number[]; foreignAlive: boolean; rss: number; heapUsed: number }[] = [];
  const cleanupFailures: string[] = [];
  const unresolvedAcquisitions: { descriptor: number; path: string; causes: string[] }[] = [];
  let directory: string | undefined;
  let sentinel: ReturnType<typeof fileOwner> | undefined;
  let outcome: "running" | "passed" | "failed" = "running";
  let stage = "setup";
  let originalFailure: { stage: string; cause: string } | undefined;
  let foreignReceipt: unknown;
  let originalDebt: UpdateSnapshot | undefined;
  let unresolved: string[] = [];
  const event = (name: string, domain?: Domain) => { events.push({ name, domain: domain?.index, milliseconds: performance.now() - began }); };
  function retainAcquisition(cause: unknown): void {
    if (cause instanceof FileAcquisitionCleanupError) {
      if (!unresolvedAcquisitions.some(value => value.descriptor === cause.descriptor && value.path === cause.path)) {
        unresolvedAcquisitions.push({ descriptor: cause.descriptor, path: cause.path, causes: cause.errors.map(failure) });
      }
    } else if (cause instanceof AggregateError) { for (const child of cause.errors) { retainAcquisition(child); } }
  }

  function expected(domain: Domain, generation = domain.generation): ExpectedView {
    return { generation, revision: 1, text: generation === "A" ? domain.initialText : domain.updatedText };
  }
  async function useful(domain: Domain): Promise<void> {
    const started = performance.now(); domain.calls.attempted += 1;
    let value: InvocationOutcome<Reply>;
    try { value = await domain.host.runtime.invoke({ kind: "view" }); }
    catch (cause) { domain.calls.failed += 1; throw cause; }
    finally { domain.calls.milliseconds.push(performance.now() - started); }
    if (value.status === "returned") { domain.calls.returned += 1; }
    else if (value.status === "refused") { domain.calls.refused += 1; }
    else { domain.calls.failed += 1; }
    assertDomainView(value, expected(domain));
  }
  const sweep = (values: readonly Domain[]) => waves(values, readConcurrency, useful);
  function begin(domain: Domain, generation: string, revision = "1"): Attempt {
    const attempt: Attempt = { handle: domain.host.start(generation, revision), first: undefined, original: undefined };
    domain.attempts.push(attempt);
    void attempt.handle.completion.then(value => { attempt.original = value; });
    return attempt;
  }
  async function first(attempt: Attempt, status: PublicationState["status"]): Promise<void> {
    attempt.first = await attempt.handle.firstPublication;
    assert.equal(attempt.first.status, status);
  }
  async function completed(domain: Domain, generation: string): Promise<void> {
    const attempt = begin(domain, generation);
    await first(attempt, "committed");
    const result = await attempt.handle.completion;
    assert.equal(result.adoption.status, "observed");
    domain.generation = generation;
    await useful(domain);
  }
  function retentionRefusal(domain: Domain): void {
    const acquired = domain.host.identities.length;
    assert.deepEqual(domain.host.runtime.startUpdate({ attemptId: "retention-overflow", candidate: candidate("overflow") }),
      { status: "refused", reason: "retention-capacity" });
    assert.equal(domain.host.identities.length, acquired, "retention refusal must precede acquisition");
    event("retention-refused-before-acquisition", domain);
  }
  function checkpoint(name: string, expectedFiles: number): void {
    const live = domains.flatMap(domain => domain.host.identities.filter(observeNativeFile));
    const snapshots = domains.map(domain => domain.host.runtime.inspect());
    const liveByDomain = domains.map(domain => domain.host.identities.filter(observeNativeFile).length);
    const registered = snapshots.reduce((sum, value) => sum + value.generations.length, 0);
    assert.equal(live.length, expectedFiles, name + ": exact native-file census");
    assert.equal(registered, live.length, name + ": registered custody matches native observation");
    assert.equal(new Set(live.map(value => value.descriptor)).size, live.length, "active descriptors must be distinct");
    assert.equal(new Set(live.map(value => value.device + "/" + value.inode)).size, live.length, "active native identities must be distinct");
    assert.ok(live.length <= generationEnvelope, "configured acquisition envelope exceeded at a checkpoint");
    const foreign = foreignIdentities[0]; assert.ok(foreign);
    const foreignAlive = observeNativeFile(foreign);
    assert.ok(foreignAlive, "unrelated native sentinel must survive all generation closes");
    assert.equal(readFileSync(foreign.path, "utf8"), "owned document capability\n", "sentinel content changed");
    for (const domain of domains) {
      assert.equal(domain.host.authority.observeHead().generationId, domain.generation, "a sibling head changed");
      assert.deepEqual(domain.host.authority.document(), { revision: 1, text: domain.initialText }, "a sibling document changed");
    }
    const memory = process.memoryUsage();
    checkpoints.push({ name, milliseconds: performance.now() - began, nativeFiles: live.length, registered,
      retained: snapshots.reduce((sum, value) => sum + value.retainedPredecessors, 0),
      acquiredFiles: domains.reduce((sum, value) => sum + value.host.identities.length, 0), liveByDomain, foreignAlive,
      rss: memory.rss, heapUsed: memory.heapUsed });
  }
  async function close(domain: Domain): Promise<void> {
    const result = await domain.host.runtime.close();
    assert.equal(result.complete, true);
    assert.equal(domain.host.runtime.inspect().ownershipReleased, true);
    assert.equal(domain.host.identities.filter(observeNativeFile).length, 0);
    domain.closed = true;
  }

  try {
    const descriptors = observedEnvironment.descriptors;
    if (descriptors && descriptors.soft !== "unlimited") {
      assert.ok(descriptors.soft >= descriptors.observedOpen + generationEnvelope + 1 + headroom,
        "setup lacks descriptor headroom for the selected count; profile and limits were not reduced");
    }
    directory = mkdtempSync(join(tmpdir(), "lmu-domain-scale-"));
    sentinel = fileOwner(directory, "foreign-sentinel", foreignIdentities, new Set());
    await waves(Array.from({ length: count }, (_, index) => index), updateConcurrency, async index => {
      const root = join(directory!, String(index)); mkdirSync(root);
      const id = "scale/" + runId + "/" + count + "/" + index;
      const phases: WorkloadPhase[] = [];
      const host = await createHost(id, root, phases, began);
      const role: Role = index < heldCount ? "held" : index === heldCount ? "refusal"
        : index === heldCount + 1 ? "unknown" : index === heldCount + 2 ? "debt" : index === heldCount + 3 ? "teardown"
        : index < targeted ? "churn" : "untouched";
      const domain: Domain = { index, id, role, host, phases, initialText: "document-" + runId + "-" + count + "-" + index + "-a",
        updatedText: "DOCUMENT-" + runId + "-" + count + "-" + index + "-A", generation: "A", attempts: [],
        calls: { attempted: 0, returned: 0, refused: 0, failed: 0, expectedRefusals: 0, milliseconds: [] },
        held: undefined, heldResult: undefined, closed: false, final: undefined };
      domains.push(domain); // Register the completed Host before any subsequent assertion can fail.
      assert.deepEqual(host.authority.write("A", 0, domain.initialText), { status: "written", revision: 1 });
    });
    domains.sort((a, b) => a.index - b.index);
    assert.equal(domains.length, count);
    assert.equal(new Set(domains.map(value => value.host.authority)).size, count);
    assert.equal(new Set(domains.map(value => value.id)).size, count);
    stage = "scenario";
    await sweep(domains); checkpoint("all-domains-useful", count);
    const held = domains.filter(value => value.role === "held");
    const refused = domains[heldCount]; const unknown = domains[heldCount + 1];
    const debt = domains[heldCount + 2]; const teardown = domains[heldCount + 3];
    const foreignReceiver = domains[targeted];
    assert.ok(refused && unknown && debt && teardown && foreignReceiver);
    const churn = domains.filter(value => value.role === "churn");
    assert.equal(churn.length, count === 100 ? 6 : 46);

    await waves(held, updateConcurrency, async domain => {
      domain.held = domain.host.runtime.invoke({ kind: "nested", barrier: "held-A" });
      await domain.host.barriers.entered("held-A");
      const attempt = begin(domain, "B"); await first(attempt, "committed");
      await domain.host.adopted("B"); domain.generation = "B";
      await useful(domain);
      assert.equal(attempt.handle.inspect().settled, false, "held A must keep original completion pending");
      assert.equal(domain.host.identities.filter(observeNativeFile).length, 2);
      event("B-useful-before-A-release", domain);
    });
    assert.equal(held.filter(value => value.held !== undefined).length, heldCount);
    retentionRefusal(held[0]!);

    const incompatible = begin(refused, "unsupported", "2"); await first(incompatible, "not-requested");
    assert.deepEqual((await incompatible.handle.completion).planning, { status: "refused", reason: "unsupported-contract" });
    assert.equal(refused.host.identities.length, 1);
    refused.host.authority.beforeMutation(() => { refused.host.authority.grant(false); });
    const rejected = begin(refused, "rejected"); await first(rejected, "rejected");
    const rejectedOriginal = await rejected.handle.completion;
    assert.ok(rejectedOriginal.publication.status === "rejected" && rejectedOriginal.publication.receipt.reason === "basis-conflict");
    refused.host.authority.grant(true);
    assert.equal(refused.host.identities.filter(observeNativeFile).length, 1);
    await useful(refused); event("two-isolated-refusals", refused);

    unknown.host.authority.publicationMode("lost-ack");
    const uncertain = begin(unknown, "B"); await first(uncertain, "unknown");
    unknown.generation = "B"; await useful(unknown);
    const committedOriginal = unknown.host.authority.receipts()[0]; assert.ok(committedOriginal?.status === "committed");
    assert.equal(unknown.host.authority.publicationCalls(), 1);
    assert.equal(unknown.host.identities.filter(observeNativeFile).length, 2);
    event("B-useful-original-unknown", unknown);

    debt.host.debt.add("A");
    const indebted = begin(debt, "B"); await first(indebted, "committed");
    originalDebt = await indebted.handle.completion;
    const originalCleanup = originalDebt.predecessorLifetime?.cleanup.original;
    assert.ok(originalCleanup?.status === "settled" && !originalCleanup.report.complete && originalCleanup.report.debts.length === 1);
    debt.generation = "B"; await useful(debt); retentionRefusal(debt);
    assert.equal(debt.host.identities.filter(observeNativeFile).length, 2);
    event("original-cleanup-debt-retained", debt);

    await close(teardown);
    const closedCallBegan = performance.now();
    const closedCall = await teardown.host.runtime.invoke({ kind: "view" });
    teardown.calls.milliseconds.push(performance.now() - closedCallBegan);
    teardown.calls.attempted += 1; teardown.calls.refused += 1; teardown.calls.expectedRefusals += 1;
    assert.deepEqual(closedCall, { status: "refused", reason: "boundary-closed" });
    event("T-closed-siblings-remain", teardown);
    await sweep(domains.filter(value => !value.closed));
    checkpoint("held-unknown-debt-with-T-closed", expectedPlateau);

    await waves(churn, updateConcurrency, async domain => { await completed(domain, "B"); });
    checkpoint("initial-healthy-B", expectedPlateau);
    for (let round = 1; round <= 4; round += 1) {
      await waves(churn, updateConcurrency, async domain => { await completed(domain, "churn-" + round); });
      await sweep(domains.filter(value => !value.closed));
      assert.equal(uncertain.handle.inspect().publication.status, "unknown", "another domain cannot reconcile U");
      assert.equal(unknown.host.authority.publicationCalls(), 1);
      assert.equal(await indebted.handle.completion, originalDebt);
      for (const domain of held) { assert.equal(domain.attempts[0]?.handle.inspect().settled, false); }
      checkpoint("healthy-churn-round-" + round, expectedPlateau);
    }

    const request = held[0]?.host.authority.receipts()[0]?.request; assert.ok(request);
    const untouchedHead = foreignReceiver.host.authority.observeHead();
    foreignReceipt = await foreignReceiver.host.authority.publish(request);
    assert.ok(typeof foreignReceipt === "object" && foreignReceipt !== null && "status" in foreignReceipt
      && foreignReceipt.status === "rejected" && "reason" in foreignReceipt && foreignReceipt.reason === "wrong-domain");
    assert.deepEqual(foreignReceiver.host.authority.observeHead(), untouchedHead);
    assert.equal(foreignReceiver.host.authority.receipts().length, 1);
    await useful(foreignReceiver); event("cross-domain-request-rejected", foreignReceiver);

    const reconciled = await uncertain.handle.reconcile();
    assert.ok(reconciled.publication.status === "committed");
    assert.deepEqual(reconciled.publication.receipt, committedOriginal);
    await uncertain.handle.completion;
    assert.equal(await uncertain.handle.firstPublication, uncertain.first);
    assert.equal(uncertain.first?.status, "unknown");
    assert.equal(unknown.host.authority.publicationCalls(), 1);
    event("original-U-reconciled", unknown);
    debt.host.debt.delete("A"); await indebted.handle.retryCleanup();
    assert.equal(await indebted.handle.completion, originalDebt);
    assert.deepEqual(indebted.handle.inspect().predecessorLifetime?.cleanup.original, originalCleanup);
    const latestCleanup = indebted.handle.inspect().predecessorLifetime?.cleanup.latest;
    assert.ok(latestCleanup?.status === "settled" && latestCleanup.report.complete);
    event("D-explicit-retry-original-preserved", debt);
    await waves(held, updateConcurrency, async domain => {
      domain.host.barriers.resume("held-A"); assert.ok(domain.held);
      domain.heldResult = await domain.held;
      assertDomainView(domain.heldResult, expected(domain, "A"));
      await domain.attempts[0]?.handle.completion;
      assert.equal(domain.host.identities.filter(observeNativeFile).length, 1);
      event("original-A-and-nested-A-completed", domain);
    });
    await sweep(domains.filter(value => !value.closed)); checkpoint("original-obligations-recovered", count - 1);
    assert.equal(domains.reduce((sum, value) => sum + value.attempts.length, 0), expectedAttempts);
    assert.equal(domains.reduce((sum, value) => sum + value.host.authority.receipts().length, 0), expectedAttempts,
      "one planning refusal has no receipt; the separate foreign rejection adds one receipt");
    for (const domain of domains) {
      assert.equal(domain.attempts.length, domain.role === "churn" ? 5 : domain.role === "refusal" ? 2
        : domain.role === "held" || domain.role === "unknown" || domain.role === "debt" ? 1 : 0);
      const expectedReceiptCount: number = domain.role === "churn" ? 5 : domain.role === "held" || domain.role === "refusal"
        || domain.role === "unknown" || domain.role === "debt" || domain === foreignReceiver ? 1 : 0;
      assert.equal(domain.host.authority.receipts().length, expectedReceiptCount);
      assert.equal(domain.host.authority.publicationCalls(), expectedReceiptCount, "observation cannot cause extra publication calls");
      assert.equal(domain.calls.failed, 0); assert.equal(domain.calls.refused, domain.calls.expectedRefusals);
      assert.equal(domain.host.runtime.inspect().attempts.length, domain.attempts.length);
    }
    assert.equal(domains.reduce((sum, value) => sum + value.host.identities.length, 0), count + expectedAttempts - 1,
      "every admitted generation acquires once; incompatible planning acquires none");
    assert.equal(domains.flatMap(value => value.host.authority.receipts()).filter(value => value.status === "committed").length,
      expectedAttempts - 2);

    const serving = domains.filter(value => !value.closed);
    const firstHalf = serving.slice(0, Math.floor(serving.length / 2));
    await waves(firstHalf, updateConcurrency, close);
    const survivors = domains.filter(value => !value.closed);
    await sweep(survivors); checkpoint("siblings-useful-after-half-close", survivors.length);
    event("half-close-survivors-useful");
    await waves(survivors, updateConcurrency, close);
    checkpoint("all-generation-owners-closed", 0);
    outcome = "passed";
  } catch (cause) {
    retainAcquisition(cause);
    outcome = "failed"; originalFailure = { stage, cause: failure(cause) };
  } finally {
    // Recover through the original owners; one failure cannot abandon the other domains.
    await waves(domains, updateConcurrency, async domain => {
      try {
        domain.host.barriers.releaseAll();
        if (domain.role === "debt") { domain.host.debt.delete("A"); }
        const unknowns = domain.attempts.filter(value => value.handle.inspect().publication.status === "unknown");
        if (unknowns.length > 0) { domain.host.authority.finishPending(); }
        for (const attempt of unknowns) { await attempt.handle.reconcile(); }
        await domain.host.runtime.close(); await domain.host.runtime.retryCleanup();
        if (domain.held) { domain.heldResult = await domain.held; }
        assert.equal(domain.host.runtime.inspect().ownershipReleased, true);
        assert.equal(domain.host.identities.filter(observeNativeFile).length, 0);
        assert.equal(domain.host.unresolvedAcquisitions.length, 0, "unregistered acquisition has no release proof");
      } catch (cause) { cleanupFailures.push(domain.id + ": " + failure(cause)); outcome = "failed"; }
      try {
        const snapshot = domain.host.runtime.inspect();
        for (const cause of domain.host.unresolvedAcquisitions) { retainAcquisition(cause); }
        domain.final = { generation: domain.host.authority.observeHead().generationId,
          receiptCount: domain.host.authority.receipts().length, publicationCalls: domain.host.authority.publicationCalls(),
          ownershipReleased: snapshot.ownershipReleased, attempts: snapshot.attempts.length };
        if (snapshot.ownershipReleased && domain.host.unresolvedAcquisitions.length === 0
          && domain.host.identities.every(file => !observeNativeFile(file))) { domain.host.authority.dispose(); }
      } catch (cause) { cleanupFailures.push(domain.id + "/final-evidence: " + failure(cause)); outcome = "failed"; }
    });
    try { await sentinel?.close(); assert.equal(foreignIdentities.filter(observeNativeFile).length, 0); }
    catch (cause) { cleanupFailures.push("foreign-sentinel: " + failure(cause)); outcome = "failed"; }
    unresolved = domains.flatMap(domain => domain.attempts.filter(value => value.handle.inspect().publication.status === "unknown")
      .map(value => domain.id + "/" + value.handle.attemptId));
    const outstanding = [...foreignIdentities, ...domains.flatMap(value => value.host.identities)].filter(observeNativeFile);
    const discharged = domains.every(value => value.final?.ownershipReleased === true);
    if (directory && outstanding.length === 0 && discharged && unresolved.length === 0 && unresolvedAcquisitions.length === 0) {
      try { rmSync(directory, { recursive: true, force: true }); }
      catch (cause) { cleanupFailures.push("remove released fixture tree: " + failure(cause)); outcome = "failed"; }
    }
  }
  const remainingNative = [...foreignIdentities, ...domains.flatMap(value => value.host.identities)].filter(observeNativeFile);
  return { count, targeted, heldCount, healthyChurn: targeted - heldCount - 4, expectedAttempts, expectedPlateau,
    generationEnvelope, descriptorHeadroom: headroom, runId, outcome, environment: observedEnvironment,
    elapsedMilliseconds: performance.now() - began, originalFailure, cleanupFailures, unresolved, unresolvedAcquisitions,
    retainedPaths: [...new Set([...remainingNative.map(value => value.path), ...unresolvedAcquisitions.map(value => value.path)])],
    ...(domains.some(value => value.final?.ownershipReleased !== true) || remainingNative.length > 0 || unresolved.length > 0
      || unresolvedAcquisitions.length > 0 ? { retainedDirectory: directory } : {}),
    events, checkpoints, foreign: { identities: foreignIdentities.map(value => ({ ...value, liveAtEnd: observeNativeFile(value) })), rejectedReceipt: foreignReceipt },
    domains: domains.map(domain => ({ index: domain.index, id: domain.id, role: domain.role, expectedGeneration: domain.generation,
      observed: domain.final, freshCalls: domain.calls, heldRoot: domain.heldResult, phases: domain.phases,
      attempts: domain.attempts.map(value => ({ attemptId: value.handle.attemptId, first: publication(value.first),
        original: original(value.original), latestPublication: publication(value.handle.inspect().publication),
        latestPredecessorCleanup: value.handle.inspect().predecessorLifetime?.cleanup.latest })),
      identities: domain.host.identities.map(value => ({ generation: basename(value.path), ...value, liveAtEnd: observeNativeFile(value) })) })) };
}

/** Only the fresh providing archive runs these selected rows; W5 keeps its historical route. */
export async function runDomainScaleWorkload() {
  const runId = String(seed) + "-" + process.pid + "-" + Date.now();
  const domainScale = [];
  for (const count of [100, 500] as const) {
    const result = await runDomains(count, runId); domainScale.push(result);
    if (result.outcome !== "passed") { break; }
  }
  return { schema: 1, outcome: domainScale.length === 2 && domainScale.every(value => value.outcome === "passed") ? "passed" : "failed",
    profile: { seed, counts: [100, 500], limits: workloadLimits, authorityReceiptLimit: 32, updateConcurrency, readConcurrency,
      heldRoots: [10, 50], heldNestedChildrenAtMost: [10, 50], adoptionConcurrencyAtMost: 8, churnTransitionsPerHealthyDomain: 5 },
    interpretation: { timingGate: false, inputs: "source/archive/compiler/lock identities are supplied by the installed runner receipt",
      scope: "bounded independent domains; no coherent 500-member graph, unlimited history, or production capacity claim",
      nativeWitness: "exact descriptor/device/inode identities for fixture files; checkpoint counts are not an exact process-wide peak",
      memory: "fixed-point RSS/heap samples include allocator and GC behavior; not a process leak proof" }, domainScale };
}
