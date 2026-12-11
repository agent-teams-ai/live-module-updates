import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { inspect } from "node:util";
import { createUpdateRuntime, type CleanupReport, type InvocationOutcome, type ModuleEntry, type UpdateRuntime } from "../../src/index.ts";
import { FileAcquisitionCleanupError, fileOwner, observeNativeFile, type OwnedFile } from "./adoption-workload-host.ts";
import { candidate, type DocumentState, type Effect } from "./host-contract.ts";
import { createNodeAuthority, type NodeStateAuthority } from "./native-node-authority.ts";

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
const complete: CleanupReport = { complete: true, settled: true, debts: [] };
const failure = (cause: unknown): string => inspect(cause, { depth: 8, maxArrayLength: 32, maxStringLength: 16_000, customInspect: false });
const reportFor = (name: string): CaseReport => ({ name, outcome: "passed", observations: {}, failures: [], nativeFiles: [], unresolvedAcquisitions: [], ownershipReleased: false });
function acquire(report: CaseReport, directory: string, generation: string, files: OwnedFile[], debt: ReadonlySet<string>): FileOwner {
  try { return fileOwner(directory, generation, files, debt); }
  catch (cause) {
    if (cause instanceof FileAcquisitionCleanupError) {
      report.unresolvedAcquisitions.push({ descriptor: cause.descriptor, path: cause.path, failure: failure(cause) });
    }
    throw cause;
  }
}
function returned<T>(outcome: InvocationOutcome<T>, generation: string): T {
  assert.equal(outcome.status, "returned"); assert.equal(outcome.generationId, generation);
  return outcome.value;
}
function identity(files: readonly OwnedFile[], generation: string): OwnedFile {
  const value = files.find(file => basename(file.path) === generation);
  assert.ok(value, "missing exact native identity: " + generation);
  return value;
}

/** These Node cases share actual file cleanup, not a new Host or state abstraction. */
async function finish<Args extends readonly unknown[], Result>(
  report: CaseReport, directory: string, files: readonly OwnedFile[], authority: NodeStateAuthority,
  runtime: UpdateRuntime<Args, Result> | undefined, initial: FileOwner | undefined,
): Promise<void> {
  try {
    if (runtime) {
      const closed = await runtime.close();
      assert.equal(closed.complete, true, "original runtime cleanup did not complete");
      report.ownershipReleased = runtime.inspect().ownershipReleased;
    } else {
      if (initial) { assert.equal((await initial.close()).complete, true); }
      report.ownershipReleased = true;
    }
  } catch (cause) { report.failures.push("cleanup: " + failure(cause)); }
  try { report.nativeFiles = files.map(file => ({ ...file, alive: observeNativeFile(file) })); }
  catch (cause) { report.failures.push("native observation: " + failure(cause)); }
  if (report.unresolvedAcquisitions.length > 0) { report.ownershipReleased = false; }
  const discharged = report.ownershipReleased && report.nativeFiles.length === files.length && report.nativeFiles.every(file => !file.alive);
  if (discharged) {
    let action = "authority disposal";
    try {
      authority.dispose();
      action = "path removal";
      rmSync(directory, { recursive: true });
    } catch (cause) {
      report.failures.push(action + ": " + failure(cause));
      report.retainedDirectory = directory;
    }
  } else { report.failures.push("actual native ownership remains"); report.retainedDirectory = directory; }
  if (report.failures.length > 0) { report.outcome = "failed"; }
}

async function readiness(premature: boolean): Promise<CaseReport> {
  const report = reportFor(premature ? "premature-readiness-rejected" : "mandatory-readiness");
  const directory = mkdtempSync(join(tmpdir(), "lmu-readiness-"));
  const authority = createNodeAuthority(report.name);
  const files: OwnedFile[] = [];
  const entered = Promise.withResolvers<void>();
  const resume = Promise.withResolvers<void>();
  const debt = new Set<string>();
  let initial: FileOwner | undefined;
  let runtime: UpdateRuntime<readonly [], string> | undefined;
  try {
    initial = acquire(report, directory, "A", files, debt);
    const initialOwner = initial;
    runtime = createUpdateRuntime<readonly [], string>({
      domainId: report.name, authority,
      initial: { candidate: candidate("A"), invoke: () => { initialOwner.use(); return "A:ready"; }, release: initialOwner.close },
      limits: { maxAttempts: 1, maxCandidates: 1, maxRetainedPredecessors: 1, maxActiveWork: 4 },
      compatibility: { check: () => ({ status: "compatible" }) },
      preparation: { open: () => {
        let owner: FileOwner | undefined;
        let acquisitionFailure: FileAcquisitionCleanupError | undefined;
        let warming: Promise<void> | undefined;
        let preparedText: string | undefined;
        return {
          prepare: async () => {
            let acquired: FileOwner;
            try { acquired = acquire(report, directory, "B", files, debt); owner = acquired; }
            catch (cause) { if (cause instanceof FileAcquisitionCleanupError) { acquisitionFailure = cause; } throw cause; }
            warming = (async () => {
              entered.resolve(); await resume.promise;
              acquired.use();
              preparedText = readFileSync(identity(files, "B").path, "utf8").trim().toUpperCase();
            })();
            if (!premature) { await warming; }
            return { invoke: () => { acquired.use(); return "B:" + (preparedText ?? "not-ready"); } };
          },
          close: async () => {
            const issues: unknown[] = [];
            try { await warming; } catch (cause) { issues.push(cause); }
            let closed = complete;
            try { closed = await (owner?.close() ?? Promise.resolve(acquisitionFailure
              ? { complete: false, settled: true, debts: [acquisitionFailure] } : complete)); } catch (cause) { issues.push(cause); }
            if (issues.length > 0) { throw new AggregateError(issues, "initialization or native cleanup failed"); }
            return closed;
          },
        };
      } },
    });
    const started = runtime.startUpdate({ attemptId: "ready-B", candidate: candidate("B") });
    assert.equal(started.status, "started");
    const handle = started.handle;
    await Promise.race([entered.promise, handle.firstPublication.then(observed => {
      throw new Error("candidate ended before the mandatory initialization gate", {
        cause: { publication: observed, preparation: handle.inspect().preparation },
      });
    })]);
    if (premature) {
      assert.equal((await handle.firstPublication).status, "committed");
      const value = returned(await runtime.invoke(), "B");
      assert.throws(() => assert.equal(value, "B:OWNED DOCUMENT CAPABILITY", "mandatory prepared data missing"),
        /mandatory prepared data missing/u, "premature return must be rejected by the useful-result oracle");
      report.observations["expectedRejection"] = { actual: value, expected: "B:OWNED DOCUMENT CAPABILITY" };
    } else {
      let observed = false;
      void handle.firstPublication.then(() => { observed = true; });
      assert.equal(returned(await runtime.invoke(), "A"), "A:ready");
      assert.equal(observed, false, "pending initialization manufactured a publication observation");
      assert.equal(authority.publicationCalls(), 0);
      assert.equal(handle.inspect().preparation.status, "pending");
      assert.ok(observeNativeFile(identity(files, "A"))); assert.ok(observeNativeFile(identity(files, "B")));
      report.observations["whilePreparing"] = { useful: "A:ready", publicationCalls: 0, retainedFiles: 2 };
    }
    resume.resolve();
    assert.equal((await handle.firstPublication).status, "committed");
    const completed = await handle.completion;
    assert.equal(completed.publication.status, "committed");
    assert.equal(returned(await runtime.invoke(), "B"), "B:OWNED DOCUMENT CAPABILITY");
    assert.equal(observeNativeFile(identity(files, "A")), false);
    assert.ok(observeNativeFile(identity(files, "B")));
    report.observations["afterReadiness"] = { useful: "B:OWNED DOCUMENT CAPABILITY", publicationCalls: authority.publicationCalls() };
  } catch (cause) { report.failures.push(failure(cause)); }
  finally { resume.resolve(); await finish(report, directory, files, authority, runtime, initial); }
  return report;
}

type StateCommand = "read" | "held";
interface StateReply {
  readonly generation: string;
  readonly document: DocumentState;
  readonly lineCount?: number;
  readonly nested?: StateReply;
  readonly effect?: Effect;
}

async function retainedState(): Promise<CaseReport> {
  const report = reportFor("retained-additive-state");
  const directory = mkdtempSync(join(tmpdir(), "lmu-state-expansion-"));
  const authority = createNodeAuthority(report.name);
  const files: OwnedFile[] = [];
  const entered = Promise.withResolvers<void>();
  const resume = Promise.withResolvers<void>();
  const debt = new Set<string>();
  let initial: FileOwner | undefined;
  let runtime: UpdateRuntime<readonly [StateCommand], StateReply> | undefined;
  let acquired = 0;
  const entry = (generation: string, owner: FileOwner): ModuleEntry<readonly [StateCommand], StateReply> => async (context, command) => {
    owner.use();
    if (command === "held") {
      entered.resolve(); await resume.promise;
      owner.use();
      const nested = returned(await context.invoke("read"), generation);
      return { generation, document: authority.document(), nested,
        effect: authority.write(generation, authority.document().revision, "stale A text") };
    }
    const document = authority.document();
    if (generation === "A") { return { generation, document }; }
    const expanded = authority.expandedDocument();
    assert.ok(expanded, "successor used state without mandatory expansion");
    return { generation, document, lineCount: expanded.lineCount };
  };
  const ownedState = () => ({ routing: authority.read(), document: authority.document(), expanded: authority.expandedDocument(),
    expansionEffects: authority.expansionEffects() });
  try {
    assert.deepEqual(authority.write("A", 0, "first\nδεύτερο😀\n"), { status: "written", revision: 1 });
    initial = acquire(report, directory, "A", files, debt);
    const initialOwner = initial;
    runtime = createUpdateRuntime<readonly [StateCommand], StateReply>({
      domainId: report.name, authority,
      limits: { maxAttempts: 4, maxCandidates: 1, maxRetainedPredecessors: 2, maxActiveWork: 8 },
      initial: { candidate: candidate("A"), invoke: entry("A", initialOwner), release: initialOwner.close },
      compatibility: { check: ({ candidate: next }) => {
        const oldReader = runtime?.inspect().generations.some(generation => generation.generationId === "A" && generation.retained);
        return next.generationId === "remove-text" && oldReader
          ? { status: "refused", reason: "retained-reader-requires-text" } : { status: "compatible" };
      } },
      preparation: { open: ({ request }) => {
        let owner: FileOwner | undefined;
        let acquisitionFailure: FileAcquisitionCleanupError | undefined;
        return { prepare: () => {
          acquired += 1;
          let acquiredOwner: FileOwner;
          try { acquiredOwner = acquire(report, directory, request.candidate.generationId, files, debt); owner = acquiredOwner; }
          catch (cause) { if (cause instanceof FileAcquisitionCleanupError) { acquisitionFailure = cause; } throw cause; }
          return { invoke: entry(request.candidate.generationId, acquiredOwner) };
        }, close: () => owner?.close() ?? Promise.resolve(acquisitionFailure
          ? { complete: false, settled: true, debts: [acquisitionFailure] } : complete) };
      } },
    });
    const held = runtime.invoke("held");
    await entered.promise;
    let before = ownedState();
    assert.deepEqual(authority.expandDocument("A", 0), { status: "refused", reason: "revision-conflict" });
    assert.deepEqual(ownedState(), before);
    authority.grant(false); before = ownedState();
    assert.deepEqual(authority.expandDocument("A", 1), { status: "refused", reason: "grant-denied" });
    assert.deepEqual(ownedState(), before); assert.equal(authority.expansionEffects(), 0);
    authority.grant(true);
    const oldBasis = authority.read().basis;
    assert.deepEqual(authority.expandDocument("A", 1), { status: "written", revision: 2 });
    assert.notEqual(authority.read().basis, oldBasis);
    assert.deepEqual(authority.expandedDocument(), { revision: 2, text: "first\nδεύτερο😀\n", lineCount: 3 });
    assert.equal(authority.expansionEffects(), 1);
    assert.deepEqual(returned(await runtime.invoke("read"), "A"), { generation: "A", document: { revision: 2, text: "first\nδεύτερο😀\n" } });
    const b = runtime.startUpdate({ attemptId: "state-B", candidate: candidate("B") }); assert.equal(b.status, "started");
    assert.equal((await b.handle.firstPublication).status, "committed");
    assert.deepEqual(returned(await runtime.invoke("read"), "B"), { generation: "B", document: { revision: 2, text: "first\nδεύτερο😀\n" }, lineCount: 3 });
    assert.ok(observeNativeFile(identity(files, "A")));
    const c = runtime.startUpdate({ attemptId: "state-C", candidate: candidate("C") }); assert.equal(c.status, "started");
    assert.equal((await c.handle.firstPublication).status, "committed");
    assert.equal((await c.handle.completion).publication.status, "committed");
    assert.deepEqual(returned(await runtime.invoke("read"), "C"), { generation: "C", document: { revision: 2, text: "first\nδεύτερο😀\n" }, lineCount: 3 });
    assert.ok(observeNativeFile(identity(files, "A"))); assert.equal(observeNativeFile(identity(files, "B")), false);
    const removal = runtime.startUpdate({ attemptId: "remove-text", candidate: candidate("remove-text") });
    assert.equal(removal.status, "started", "capacity must permit the actual compatibility check");
    assert.equal((await removal.handle.firstPublication).status, "not-requested");
    assert.deepEqual(removal.handle.inspect().planning, { status: "refused", reason: "retained-reader-requires-text" });
    assert.equal(acquired, 2, "incompatible field removal acquired a candidate owner");
    assert.equal(authority.publicationCalls(), 2);
    assert.deepEqual(authority.write("C", 2, "changed\n尾"), { status: "written", revision: 3 });
    assert.deepEqual(authority.expandedDocument(), { revision: 3, text: "changed\n尾", lineCount: 2 });
    assert.deepEqual(returned(await runtime.invoke("read"), "C"), { generation: "C", document: { revision: 3, text: "changed\n尾" }, lineCount: 2 });
    resume.resolve();
    const old = returned(await held, "A");
    assert.deepEqual(old, { generation: "A", document: { revision: 3, text: "changed\n尾" },
      nested: { generation: "A", document: { revision: 3, text: "changed\n尾" } }, effect: { status: "refused", reason: "stale-generation" } });
    await b.handle.completion;
    assert.equal(observeNativeFile(identity(files, "A")), false); assert.ok(observeNativeFile(identity(files, "C")));
    assert.deepEqual(authority.expandedDocument(), { revision: 3, text: "changed\n尾", lineCount: 2 });
    assert.equal(authority.expansionEffects(), 1);
    report.observations["migration"] = { rejected: ["revision-conflict", "grant-denied"], acceptedEffects: 1,
      expanded: { revision: 2, text: "first\nδεύτερο😀\n", lineCount: 3 }, final: authority.expandedDocument() };
    report.observations["retained"] = old;
    report.observations["replacement"] = { useful: ["B", "C"], acquisitions: acquired, incompatibleBeforeAcquisition: true,
      oldNativeReleased: true, currentNativeRetained: true, publicationCalls: 2 };
  } catch (cause) { report.failures.push(failure(cause)); }
  finally { resume.resolve(); await finish(report, directory, files, authority, runtime, initial); }
  return report;
}

/** Selected Node-only installed profiles, with an independently rejected premature-readiness control. */
export async function runStateReadinessWorkload() {
  const cases = [await readiness(false), await readiness(true), await retainedState()];
  return { schemaVersion: 1, node: process.version, outcome: cases.every(value => value.outcome === "passed") ? "passed" : "failed",
    cases, failures: cases.flatMap(value => value.failures), scope: "Node in-process readiness and compatible additive state; no durable migration or Chromium expansion claim" };
}
