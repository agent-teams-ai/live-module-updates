import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inspect } from "node:util";
import {
  createUpdateRuntime, type CleanupReport, type InvocationOutcome, type ModuleEntry, type UpdateHandle, type UpdateRuntime,
} from "../../src/index.ts";
import { FileAcquisitionCleanupError, fileOwner, observeNativeFile, workloadLimits, type OwnedFile } from "./adoption-workload-host.ts";
import { candidate, createBarriers, type DocumentState, type EffectPermission } from "./host-contract.ts";
import { createNodeAuthority, type NodeStateAuthority, type NodePublicationBasis } from "./native-node-authority.ts";

interface CaseReport {
  readonly name: string;
  outcome: "passed" | "failed";
  readonly observations: Record<string, unknown>;
  readonly failures: string[];
  nativeFiles: readonly (OwnedFile & { readonly alive: boolean })[];
  readonly unresolvedAcquisitions: { readonly descriptor: number; readonly path: string; readonly failure: string }[];
  ownershipReleased: boolean;
  retainedDirectory?: string;
}
type FileOwner = ReturnType<typeof fileOwner>;
type RuntimeOwner = Pick<UpdateRuntime<readonly [], unknown>, "close" | "inspect">;
interface CaseContext {
  readonly report: CaseReport;
  readonly directory: string;
  readonly files: OwnedFile[];
  readonly authorities: NodeStateAuthority[];
  readonly runtimes: RuntimeOwner[];
  readonly untransferred: Set<FileOwner>;
  readonly barriers: ReturnType<typeof createBarriers>;
}
const complete: CleanupReport = { complete: true, settled: true, debts: [] };
const noDebt: ReadonlySet<string> = new Set<string>();
const failure = (cause: unknown): string => inspect(cause, { depth: 8, maxArrayLength: 32, maxStringLength: 16_000, customInspect: false });

function returned<T>(outcome: InvocationOutcome<T>, generation?: string): T {
  assert.equal(outcome.status, "returned");
  if (generation !== undefined) { assert.equal(outcome.generationId, generation); }
  return outcome.value;
}
function start(runtime: Pick<UpdateRuntime<readonly [], unknown>, "startUpdate">, generation: string): UpdateHandle {
  const result = runtime.startUpdate({ attemptId: "update/" + generation, candidate: candidate(generation) });
  assert.equal(result.status, "started");
  return result.handle;
}
function native(context: CaseContext, domain: string, generation: string): boolean {
  const identity = context.files.find(file => file.path === join(context.directory, domain, generation));
  assert.ok(identity, "missing exact native identity: " + domain + "/" + generation);
  return observeNativeFile(identity);
}
function acquire(context: CaseContext, directory: string, generation: string): FileOwner {
  try { return fileOwner(directory, generation, context.files, noDebt); }
  catch (cause) {
    if (cause instanceof FileAcquisitionCleanupError) {
      context.report.unresolvedAcquisitions.push({ descriptor: cause.descriptor, path: cause.path, failure: failure(cause) });
    }
    throw cause;
  }
}

/** Case-local construction reuses the existing authority and exact native owners. */
function mount<Args extends readonly unknown[], Result>(
  context: CaseContext, domain: string,
  entry: (generation: string, owner: FileOwner, authority: NodeStateAuthority) => ModuleEntry<Args, Result>,
  options: {
    readonly publicationBasis?: NodePublicationBasis;
    readonly beforeReady?: (generation: string) => Promise<void>;
  } = {},
) {
  const directory = join(context.directory, domain);
  mkdirSync(directory);
  const authority = createNodeAuthority(domain, false, { publicationBasis: options.publicationBasis ?? "state-sensitive" });
  context.authorities.push(authority);
  const initial = acquire(context, directory, "A");
  context.untransferred.add(initial);
  const runtime = createUpdateRuntime<Args, Result>({
    domainId: domain, authority, limits: workloadLimits,
    compatibility: { check: ({ candidate: value }) => value.contract.id === "document-operation" && value.contract.revision === "1"
      ? { status: "compatible" } : { status: "refused", reason: "unsupported-contract" } },
    initial: { candidate: candidate("A"), invoke: entry("A", initial, authority), release: initial.close },
    preparation: { open: ({ request }) => {
      let owner: FileOwner | undefined;
      let acquisitionFailure: FileAcquisitionCleanupError | undefined;
      return {
        prepare: async () => {
          try {
            owner = acquire(context, directory, request.candidate.generationId);
            const invoke = entry(request.candidate.generationId, owner, authority);
            await options.beforeReady?.(request.candidate.generationId);
            return { invoke };
          } catch (cause) {
            if (cause instanceof FileAcquisitionCleanupError) { acquisitionFailure = cause; }
            throw cause;
          }
        },
        close: () => owner?.close() ?? Promise.resolve(acquisitionFailure
          ? { complete: false, settled: true, debts: [{ reason: "unresolved-file-acquisition",
            descriptor: acquisitionFailure.descriptor, path: acquisitionFailure.path }] } : complete),
      };
    } },
  });
  context.untransferred.delete(initial);
  context.runtimes.push(runtime);
  return { runtime, authority };
}

async function runCase(name: string, action: (context: CaseContext) => Promise<void>): Promise<CaseReport> {
  const report: CaseReport = { name, outcome: "passed", observations: {}, failures: [], nativeFiles: [],
    unresolvedAcquisitions: [], ownershipReleased: false };
  const context: CaseContext = { report, directory: mkdtempSync(join(tmpdir(), "lmu-authoring-")), files: [],
    authorities: [], runtimes: [], untransferred: new Set(), barriers: createBarriers() };
  try { await action(context); }
  catch (cause) { report.failures.push(failure(cause)); }
  finally {
    context.barriers.releaseAll();
    let released = true;
    for (const runtime of context.runtimes) {
      try {
        const closed = await runtime.close();
        assert.equal(closed.complete, true, "original runtime cleanup did not complete");
        assert.equal(runtime.inspect().ownershipReleased, true, "current runtime custody remains");
      } catch (cause) { released = false; report.failures.push("runtime cleanup: " + failure(cause)); }
    }
    for (const owner of context.untransferred) {
      try {
        const closed = await owner.close();
        assert.equal(closed.complete && closed.settled, true, "untransferred initial owner remains");
      } catch (cause) { released = false; report.failures.push("untransferred cleanup: " + failure(cause)); }
    }
    try { report.nativeFiles = context.files.map(file => ({ ...file, alive: observeNativeFile(file) })); }
    catch (cause) { released = false; report.failures.push("native observation: " + failure(cause)); }
    report.ownershipReleased = released && report.unresolvedAcquisitions.length === 0
      && report.nativeFiles.length === context.files.length && report.nativeFiles.every(file => !file.alive);
    if (report.ownershipReleased) {
      let actionName = "authority disposal";
      try {
        for (const authority of context.authorities) { authority.dispose(); }
        actionName = "path removal";
        rmSync(context.directory, { recursive: true });
      } catch (cause) { report.failures.push(actionName + ": " + failure(cause)); report.retainedDirectory = context.directory; }
    } else {
      report.failures.push("actual native ownership remains");
      report.retainedDirectory = context.directory;
    }
  }
  if (report.failures.length > 0) { report.outcome = "failed"; }
  return report;
}

type UnitCommand = { readonly kind: "format" | "operation"; readonly text: string };
interface UnitReply { readonly value: string; readonly generations: readonly string[] }

async function semanticUnit(): Promise<CaseReport> {
  return runCase("one-semantic-unit", async context => {
    const { runtime } = mount<readonly [UnitCommand], UnitReply>(context, "unit", (generation, owner) => async (bound, command) => {
      owner.use();
      // This capability owns an inert scalar snapshot before its first await.
      const text = command.text;
      if (command.kind === "format") {
        return { value: generation === "A" ? text.toLowerCase() : text.toUpperCase(), generations: [generation] };
      }
      const first = returned(await bound.invoke({ kind: "format", text }), generation);
      await context.barriers.wait("between-steps");
      const second = returned(await bound.invoke({ kind: "format", text: text + "!" }), generation);
      owner.use();
      return { value: first.value + "/" + second.value, generations: [...first.generations, ...second.generations] };
    });
    const separateA = returned(await runtime.invoke({ kind: "format", text: "MiXeD" }), "A");
    const command: { kind: "operation"; text: string } = { kind: "operation", text: "MiXeD" };
    const pending = runtime.invoke(command);
    await Promise.race([context.barriers.entered("between-steps"), pending.then(value => {
      throw new Error("semantic unit ended before its continuation gate", { cause: value });
    })]);
    command.text = "caller changed the original object";
    const update = start(runtime, "B");
    assert.equal((await update.firstPublication).status, "committed");
    const separateB = returned(await runtime.invoke({ kind: "format", text: "MiXeD" }), "B");
    assert.deepEqual(separateA, { value: "mixed", generations: ["A"] });
    assert.deepEqual(separateB, { value: "MIXED", generations: ["B"] });
    assert.ok(native(context, "unit", "A")); assert.ok(native(context, "unit", "B"));
    context.report.observations["whileHeld"] = { oldNative: true, currentNative: true, separateAdmissions: [separateA, separateB] };
    context.barriers.resume("between-steps");
    const operation = returned(await pending, "A");
    assert.deepEqual(operation, { value: "mixed/mixed!", generations: ["A", "A"] });
    assert.equal((await update.completion).publication.status, "committed");
    assert.equal(native(context, "unit", "A"), false); assert.ok(native(context, "unit", "B"));
    context.report.observations["operation"] = { ...operation, callerInputAfterAdmission: command.text };
  });
}

interface ByteCount { readonly unit: "utf8-bytes"; readonly length: number }

async function semanticMeaning(wrongUnits: boolean): Promise<CaseReport> {
  return runCase(wrongUnits ? "wrong-semantic-units-rejected" : "explicit-semantic-units", async context => {
    const { runtime, authority } = mount<readonly [string], ByteCount>(context, "meaning", (generation, owner) => (_bound, text) => {
      owner.use();
      // The rejecting control has the same TS shape but measures UTF-16 code units.
      return { unit: "utf8-bytes", length: generation === "B" && wrongUnits ? text.length : new TextEncoder().encode(text).byteLength };
    });
    const sample = "é😀\n";
    const expected = { unit: "utf8-bytes", length: 7 };
    assert.deepEqual(returned(await runtime.invoke(sample), "A"), expected);
    const filesBefore = context.files.length;
    const incompatible = candidate("incompatible");
    const refused = runtime.startUpdate({ attemptId: "semantic-revision-2", candidate: {
      ...incompatible, contract: { ...incompatible.contract, revision: "2" },
    } });
    assert.equal(refused.status, "started");
    assert.equal((await refused.handle.firstPublication).status, "not-requested");
    const refusedSnapshot = await refused.handle.completion;
    assert.equal(refusedSnapshot.planning.status, "refused");
    assert.equal(refusedSnapshot.planning.reason, "unsupported-contract");
    assert.equal(refusedSnapshot.preparation.status, "not-started");
    assert.equal(context.files.length, filesBefore, "incompatible revision acquired a candidate owner");
    assert.equal(authority.publicationCalls(), 0);
    const update = start(runtime, "B");
    assert.equal((await update.firstPublication).status, "committed"); await update.completion;
    const actual = returned(await runtime.invoke(sample), "B");
    if (wrongUnits) {
      assert.throws(() => assert.deepEqual(actual, expected, "semantic UTF-8 byte count differs"), /semantic UTF-8 byte count differs/u,
        "the useful-result oracle must reject a structurally compatible implementation with wrong units");
      context.report.observations["expectedRejection"] = { actual, expected };
    } else { assert.deepEqual(actual, expected); }
    assert.equal(native(context, "meaning", "A"), false); assert.ok(native(context, "meaning", "B"));
    context.report.observations["meaning"] = { sample, actual, incompatibleBeforePreparation: true, publicationCalls: authority.publicationCalls() };
  });
}

type ResultCommand = "snapshot" | "escaped";
type ResultReply =
  | { readonly kind: "snapshot"; readonly document: DocumentState }
  | { readonly kind: "escaped"; readonly read: () => DocumentState };

async function detachedResult(): Promise<CaseReport> {
  return runCase("detached-result-and-unleased-closure", async context => {
    const { runtime, authority } = mount<readonly [ResultCommand], ResultReply>(context, "result", (_generation, owner, state) => (_bound, command) => {
      owner.use();
      if (command === "snapshot") { return { kind: "snapshot", document: state.document() }; }
      return { kind: "escaped", read: () => { owner.use(); return state.document(); } };
    });
    const snapshot = returned(await runtime.invoke("snapshot"), "A");
    const escaped = returned(await runtime.invoke("escaped"), "A");
    assert.equal(snapshot.kind, "snapshot"); assert.equal(escaped.kind, "escaped");
    assert.deepEqual(snapshot.document, { revision: 0, text: "seed" });
    assert.deepEqual(authority.write("A", 0, "after-snapshot"), { status: "written", revision: 1 });
    const update = start(runtime, "B");
    assert.equal((await update.firstPublication).status, "committed");
    await update.completion;
    assert.equal(native(context, "result", "A"), false); assert.ok(native(context, "result", "B"));
    assert.deepEqual(snapshot.document, { revision: 0, text: "seed" }, "detached DTO changed with canonical state");
    const current = returned(await runtime.invoke("snapshot"), "B");
    assert.deepEqual(current, { kind: "snapshot", document: { revision: 1, text: "after-snapshot" } });
    assert.throws(() => escaped.read(), /the exact native file is still owned/u,
      "an escaped provider closure must not silently acquire a generation lease");
    context.report.observations["result"] = { retainedSnapshot: snapshot.document, current,
      oldNativeReleased: true, escapedClosureRejected: true };
  });
}

interface DomainValue { readonly generation: string; readonly value: string }
type DomainReply =
  | { readonly kind: "read"; readonly own: DomainValue }
  | { readonly kind: "journey"; readonly before: DomainValue; readonly after: DomainValue;
    readonly independent: DomainValue; readonly value: string };

async function mixedDomains(): Promise<CaseReport> {
  return runCase("independent-domains-in-one-journey", async context => {
    const secondary = mount<readonly [string], DomainValue>(context, "secondary", (generation, owner) => (_bound, text) => {
      owner.use(); return { generation, value: generation === "A" ? text.trim() : text.toUpperCase() };
    });
    const primary = mount<readonly ["read" | "journey"], DomainReply>(context, "primary", (generation, owner, state) => async (bound, command) => {
      owner.use();
      if (command === "read") {
        return { kind: "read", own: { generation, value: (generation === "A" ? "draft: " : "review: ") + state.document().text } };
      }
      const before = returned(await bound.invoke("read"), generation); assert.equal(before.kind, "read");
      await context.barriers.wait("cross-domain");
      const after = returned(await bound.invoke("read"), generation); assert.equal(after.kind, "read");
      const independent = returned(await secondary.runtime.invoke(after.own.value));
      owner.use();
      return { kind: "journey", before: before.own, after: after.own, independent,
        value: before.own.value + "/" + after.own.value + "/" + independent.value };
    });
    assert.deepEqual(primary.authority.write("A", 0, "Mixed Case"), { status: "written", revision: 1 });
    const pending = primary.runtime.invoke("journey");
    await Promise.race([context.barriers.entered("cross-domain"), pending.then(value => {
      throw new Error("journey ended before its cross-domain gate", { cause: value });
    })]);
    const secondaryUpdate = start(secondary.runtime, "B");
    assert.equal((await secondaryUpdate.firstPublication).status, "committed"); await secondaryUpdate.completion;
    const primaryUpdate = start(primary.runtime, "B");
    assert.equal((await primaryUpdate.firstPublication).status, "committed");
    assert.ok(native(context, "primary", "A")); assert.ok(native(context, "primary", "B"));
    assert.equal(native(context, "secondary", "A"), false); assert.ok(native(context, "secondary", "B"));
    context.barriers.resume("cross-domain");
    const journey = returned(await pending, "A");
    assert.deepEqual(journey, { kind: "journey", before: { generation: "A", value: "draft: Mixed Case" },
      after: { generation: "A", value: "draft: Mixed Case" }, independent: { generation: "B", value: "DRAFT: MIXED CASE" },
      value: "draft: Mixed Case/draft: Mixed Case/DRAFT: MIXED CASE" });
    await primaryUpdate.completion;
    assert.equal(native(context, "primary", "A"), false);
    assert.deepEqual(returned(await primary.runtime.invoke("read"), "B"), { kind: "read", own: { generation: "B", value: "review: Mixed Case" } });
    context.report.observations["journey"] = journey;
    context.report.observations["boundary"] = "same-domain continuation; independent current secondary, not a global snapshot";
  });
}

async function preparedView(publicationBasis: NodePublicationBasis, cached: boolean, change: "data" | "schema" | "grant"): Promise<CaseReport> {
  const name = change !== "data" ? "current-view-" + change + "-change-refused"
    : publicationBasis === "state-sensitive" ? "state-sensitive-preparation"
      : cached ? "cached-current-view-rejected" : "current-view-preparation";
  return runCase(name, async context => {
    const { runtime, authority } = mount<readonly [], DocumentState>(context, "view", (generation, owner, state) => {
      const prepared = generation === "B" && cached ? state.document() : undefined;
      return () => { owner.use(); return prepared ?? state.document(); };
    }, { publicationBasis, beforeReady: () => context.barriers.wait("prepared-view") });
    const baseline = authority.read();
    const update = start(runtime, "B");
    await Promise.race([context.barriers.entered("prepared-view"), update.firstPublication.then(value => {
      throw new Error("candidate ended before its prepared-view gate", { cause: value });
    })]);
    assert.ok(native(context, "view", "A")); assert.ok(native(context, "view", "B"));
    const whilePreparing = returned(await runtime.invoke(), "A");
    assert.deepEqual(whilePreparing, { revision: 0, text: "seed" });
    assert.equal(update.inspect().preparation.status, "pending");
    assert.equal(authority.publicationCalls(), 0);
    if (change === "data") {
      assert.deepEqual(authority.write("A", 0, "after-prepare"), { status: "written", revision: 1 });
    } else if (change === "schema") {
      authority.schema("schema/2");
      assert.deepEqual(authority.write("A", 0, "denied"), { status: "refused", reason: "schema-conflict" });
    } else {
      authority.grant(false);
      assert.deepEqual(authority.write("A", 0, "denied"), { status: "refused", reason: "grant-denied" });
    }
    const expected = change === "data" ? { revision: 1, text: "after-prepare" } : { revision: 0, text: "seed" };
    const changedBasis = baseline.basis !== authority.read().basis;
    const mustRefuse = change !== "data" || publicationBasis === "state-sensitive";
    assert.equal(changedBasis, mustRefuse);
    assert.equal(authority.publicationCalls(), 0);
    context.report.observations["whilePreparing"] = { useful: whilePreparing, publicationCalls: 0, change, changedBasis };
    context.barriers.resume("prepared-view");
    const publication = await update.firstPublication;
    await update.completion;
    if (mustRefuse) {
      assert.equal(publication.status, "rejected"); assert.equal(publication.receipt.reason, "basis-conflict");
      assert.equal(authority.observeHead().generationId, "A");
      const current = returned(await runtime.invoke(), "A");
      assert.deepEqual(current, expected);
      assert.ok(native(context, "view", "A")); assert.equal(native(context, "view", "B"), false);
      context.report.observations["view"] = { publication: "rejected", reason: publication.receipt.reason, current };
    } else {
      assert.equal(publication.status, "committed");
      assert.equal(native(context, "view", "A"), false); assert.ok(native(context, "view", "B"));
      const actual = returned(await runtime.invoke(), "B");
      if (cached) {
        assert.throws(() => assert.deepEqual(actual, expected, "cached preparation returned stale data"), /cached preparation returned stale data/u,
          "the useful-result oracle must reject a cache unsupported by the selected basis");
        context.report.observations["expectedRejection"] = { actual, expected };
      } else { assert.deepEqual(actual, expected); }
      assert.deepEqual(authority.document(), expected);
      context.report.observations["view"] = { publication: "committed", actual };
    }
  });
}

interface BusinessCommand { readonly key: string; readonly text: string; readonly loseReply?: boolean }
interface BusinessReceipt { readonly key: string; readonly text: string; readonly revision: number; readonly generation: string }
type BusinessRefusal = Extract<EffectPermission, { readonly status: "refused" }>["reason"] | "business-payload-mismatch";
type BusinessReply = { readonly kind: "receipt"; readonly receipt: BusinessReceipt }
  | { readonly kind: "refused"; readonly reason: BusinessRefusal };

async function businessReplay(): Promise<CaseReport> {
  return runCase("business-replay-after-lost-result", async context => {
    // This one receiver owns business receipts; LMU's publication history is a different owner.
    const receipts = new Map<string, BusinessReceipt>();
    let effects = 0;
    const { runtime, authority } = mount<readonly [BusinessCommand], BusinessReply>(context, "business", (generation, owner, state) => (_bound, command) => {
      owner.use();
      const current = state.document();
      // This fixture requires the current grant even to disclose/replay a receipt.
      const allowed = state.checkEffect(generation, current.revision);
      if (allowed.status === "refused") { return { kind: "refused", reason: allowed.reason }; }
      const existing = receipts.get(command.key);
      if (existing) {
        return existing.text === command.text ? { kind: "receipt", receipt: { ...existing } }
          : { kind: "refused", reason: "business-payload-mismatch" };
      }
      const effect = state.write(generation, current.revision, command.text);
      if (effect.status === "refused") { return { kind: "refused", reason: effect.reason }; }
      const receipt = { key: command.key, text: command.text, revision: effect.revision, generation };
      receipts.set(command.key, receipt); effects += 1;
      if (command.loseReply) { throw new Error("business reply lost after effect and receipt"); }
      return { kind: "receipt", receipt: { ...receipt } };
    });
    const request = { key: "document/edit/42", text: "first-effect" };
    const original = await runtime.invoke({ ...request, loseReply: true });
    assert.equal(original.status, "failed"); assert.equal(original.generationId, "A");
    assert.match(failure(original.cause), /business reply lost after effect and receipt/u);
    assert.equal(effects, 1); assert.deepEqual(authority.document(), { revision: 1, text: request.text });
    const receipt = receipts.get(request.key); assert.ok(receipt);
    assert.deepEqual(receipt, { ...request, revision: 1, generation: "A" });
    const update = start(runtime, "B");
    assert.equal((await update.firstPublication).status, "committed"); await update.completion;
    assert.equal(native(context, "business", "A"), false); assert.ok(native(context, "business", "B"));
    authority.grant(false);
    const denied = returned(await runtime.invoke(request), "B");
    assert.deepEqual(denied, { kind: "refused", reason: "grant-denied" }); assert.equal(effects, 1);
    authority.grant(true);
    const replay = returned(await runtime.invoke(request), "B");
    assert.deepEqual(replay, { kind: "receipt", receipt }); assert.equal(effects, 1);
    const mismatch = returned(await runtime.invoke({ ...request, text: "different-payload" }), "B");
    assert.deepEqual(mismatch, { kind: "refused", reason: "business-payload-mismatch" }); assert.equal(effects, 1);
    assert.deepEqual(authority.document(), { revision: 1, text: request.text });
    const next = returned(await runtime.invoke({ key: "document/edit/43", text: "second-effect" }), "B");
    assert.deepEqual(next, { kind: "receipt", receipt: { key: "document/edit/43", text: "second-effect", revision: 2, generation: "B" } });
    assert.equal(effects, 2); assert.equal(receipts.size, 2);
    context.report.observations["business"] = { first: { status: original.status, generation: original.generationId },
      replay, denied, mismatch, next, effects, receiptCount: receipts.size, finalDocument: authority.document() };
  });
}

/** Executable author choices in the installed Node profile; no cross-domain transaction or durable receipt claim. */
export async function runAuthoringContractWorkload() {
  const cases = [await semanticUnit(), await semanticMeaning(false), await semanticMeaning(true),
    await detachedResult(), await mixedDomains(), await businessReplay()];
  const preparationCases: readonly { readonly basis: NodePublicationBasis; readonly cached: boolean; readonly change: "data" | "schema" | "grant" }[] = [
    { basis: "state-sensitive", cached: true, change: "data" },
    { basis: "current-view", cached: false, change: "data" },
    { basis: "current-view", cached: true, change: "data" },
    { basis: "current-view", cached: false, change: "schema" },
    { basis: "current-view", cached: false, change: "grant" },
  ];
  for (const selected of preparationCases) { cases.push(await preparedView(selected.basis, selected.cached, selected.change)); }
  return { schemaVersion: 1, node: process.version, outcome: cases.every(value => value.outcome === "passed") ? "passed" : "failed",
    cases, failures: cases.flatMap(value => value.failures),
    scope: "Installed Node cooperative authoring boundaries, native file ownership and in-memory business receipts; no global snapshot, implicit result lease or crash durability" };
}
