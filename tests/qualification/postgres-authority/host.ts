import assert from "node:assert/strict";
import { closeSync, openSync, readFileSync, readSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createUpdateRuntime, type CleanupReport, type CloseSnapshot, type PublicationRequest, type UpdateHandle, type UpdateSnapshot } from "../../../src/index.ts";
import { PostgresAuthority } from "./authority.ts";
import { historyRequest, parseHistoryRequest } from "./history.ts";
import { ExclusiveDocumentIngress } from "./exclusive-ingress.ts";
import { installedDocuments, parseManagementRequest } from "./installed-owner.ts";
import { parseNativeBinding, parseNativeKey, type PublicationInstallation } from "./installed-contract.ts";
import { CohortProxy } from "./cohort-proxy.ts";
import { createBoundedWriter, encodeBoundedFrame, readBoundedLines } from "./cohort-wire.ts";
import { managementView, originalManagementObservation, parseUpdatePreview, previewUpdate, validatePreviewInstallation } from "./management.ts";
import { ManagementIngress } from "./management-ingress.ts";
import type { ManagementCall } from "./management-wire.ts";
import { runLaws } from "./laws.ts";
import { createHostObservation, type HostCall, type HostRuntime } from "./observation-bridge.ts";
import { candidate, identifier, parseConfig, parseRequest, record, requestFor, string, type DocumentCall, type Emit, type HostConfig } from "./protocol.ts";

interface Descriptor { readonly generation: string; readonly path: string; opened: number; closed: number }
interface DocumentOwners {
  readonly config: HostConfig; readonly epoch: string; readonly emit: Emit;
  readonly descriptors: Descriptor[]; readonly gates: Map<string, PromiseWithResolvers<void>>;
}
const complete: CleanupReport = { complete: true, settled: true, debts: [] };

/** A restart-safe pure document resource; arbitrary plugin effects are excluded. */
class DocumentGeneration {
  readonly #generation: string;
  readonly #descriptor: Descriptor;
  readonly #emit: Emit;
  readonly #gates: Map<string, PromiseWithResolvers<void>>;
  readonly #document: string | undefined;
  #fd: number | undefined;
  #incompleteRelease: boolean;
  constructor(generation: string, { config, epoch, emit, descriptors, gates }: DocumentOwners, incompleteRelease = false) {
    this.#generation = generation; this.#emit = emit; this.#gates = gates;
    this.#document = config.ingress?.document;
    this.#incompleteRelease = incompleteRelease;
    this.#descriptor = { generation, path: join(config.directory, generation + "-" + epoch + "-" + process.pid + ".document"), opened: 0, closed: 0 };
    descriptors.push(this.#descriptor);
  }
  open(): void {
    assert.equal(this.#fd, undefined); assert.equal(this.#descriptor.opened, 0);
    this.#fd = openSync(this.#descriptor.path, "wx+", 0o600);
    this.#descriptor.opened += 1;
    writeFileSync(this.#fd, "document/" + this.#generation);
    this.#emit({ type: "descriptor-open", ...this.#descriptor, fd: this.#fd });
  }
  invoke = async (_context: unknown, call: DocumentCall): Promise<string> => {
    if (call.hold !== undefined) {
      assert.equal(this.#gates.has(call.hold), false);
      const gate = Promise.withResolvers<void>(); this.#gates.set(call.hold, gate);
      this.#emit({ type: "invoke-held", name: call.hold, generation: this.#generation });
      await gate.promise; this.#gates.delete(call.hold);
    }
    assert.ok(this.#fd !== undefined);
    const content = Buffer.alloc(64);
    const bytes = readSync(this.#fd, content, 0, content.length, 0);
    assert.equal(content.subarray(0, bytes).toString("utf8"), "document/" + this.#generation);
    let text: string;
    if (call.kind === "document") {
      assert.ok(this.#document !== undefined);
      const fd = openSync(this.#document, "r");
      try {
        const document = Buffer.alloc(1025); const length = readSync(fd, document, 0, document.length, 0);
        assert.ok(length <= 1024, "reference document exceeds its fixed byte budget");
        text = document.subarray(0, length).toString("utf8");
      } finally { closeSync(fd); }
    } else { text = call.text; }
    return this.#generation + ":" + text.trim();
  };
  release = async (): Promise<CleanupReport> => {
    if (this.#incompleteRelease && this.#fd !== undefined) {
      this.#incompleteRelease = false;
      // Explicit fault profile: this original attempt really retains its FD.
      // A later library-owned retry performs the actual close; it cannot
      // rewrite this settled incomplete report into successful original release.
      this.#emit({ type: "descriptor-retained", ...this.#descriptor, fd: this.#fd });
      return { complete: false, settled: true, debts: [{ reason: "explicitly-retained-native-descriptor", path: this.#descriptor.path }] };
    }
    if (this.#fd !== undefined) {
      closeSync(this.#fd); this.#fd = undefined; this.#descriptor.closed += 1;
      this.#emit({ type: "descriptor-closed", ...this.#descriptor });
    }
    return complete;
  };
}

async function closeFailedHost(cause: unknown, owned: {
  readonly authority: PostgresAuthority; readonly runtime: HostRuntime | undefined;
  readonly owner: { readonly release: () => Promise<CleanupReport> } | undefined;
  readonly ingress: ExclusiveDocumentIngress | undefined; readonly installed: ReturnType<typeof installedDocuments> | undefined;
  readonly management?: ManagementIngress;
}): Promise<never> {
  const failures: unknown[] = [cause]; let custodyReleased = true;
  const { authority, runtime, owner, ingress, installed, management } = owned;
  const outcomes = await Promise.allSettled([runtime === undefined ? owner?.release() : runtime.close(), ingress?.close(), management?.close(), installed?.closeCold()]);
  for (const outcome of outcomes) {
    if (outcome.status === "rejected") { custodyReleased = false; failures.push(outcome.reason); }
    else if (outcome.value !== undefined && "complete" in outcome.value && !outcome.value.complete) {
      custodyReleased = false; failures.push(new Error("initial Host cleanup retained original custody", { cause: outcome.value }));
    }
  }
  // Generation cleanup still needs the same SQL owner. Never seal it in
  // parallel with the native resource it must durably dispose.
  if (runtime !== undefined && !runtime.inspect().ownershipReleased) { custodyReleased = false; }
  if (custodyReleased) {
    try {
      const native = await authority.close();
      if (!native.complete) { failures.push(new Error("initial authority cleanup incomplete", { cause: native })); }
    } catch (cleanup) { failures.push(cleanup); }
  }
  if (failures.length === 1) { throw cause; }
  throw new AggregateError(failures, "initial Host construction and/or original custody cleanup failed", { cause });
}

function faultControls(authority: PostgresAuthority, gates: Map<string, PromiseWithResolvers<void>>): Readonly<Record<string, (message: Record<string, unknown>) => unknown>> {
  return {
    "fail-readback": message => {
      const kind = message["kind"] ?? "publication"; assert.ok(kind === "publication" || kind === "installation" || kind === "control" || kind === "history");
      authority.failReadback(kind); return { armed: true };
    },
    pause: message => {
      const kind = message["kind"]; const pausePhase = message["phase"]; const name = identifier(message["name"]);
      assert.ok(kind === "intent" || kind === "preparation" || kind === "publication" || kind === "control" || kind === "installation" || kind === "history");
      assert.ok(pausePhase === "after-commit" || pausePhase === "after-readback" || pausePhase === "after-lookup"); assert.equal(gates.has(name), false);
      const gate = Promise.withResolvers<void>(); gates.set(name, gate); authority.pauseNext(kind, pausePhase, gate.promise); return { armed: true };
    },
    "native-barrier": message => {
      const barrierPhase = message["phase"]; assert.ok(barrierPhase === "before-row" || barrierPhase === "after-row");
      const key = string(message["key"]); assert.match(key, /^[1-9][0-9]{0,8}$/u);
      authority.nextNativeBarrier({ phase: barrierPhase, key }); return { armed: true };
    },
    release: message => { const name = identifier(message["name"]); const gate = gates.get(name); assert.ok(gate); gate.resolve(); gates.delete(name); return { released: true }; },
  };
}

async function createCallableHost(owners: DocumentOwners, authority: PostgresAuthority,
  requests: ReadonlyMap<string, PublicationRequest>, accepting: () => boolean,
  installed: ReturnType<typeof installedDocuments> | undefined) {
  const { config, emit } = owners;
  let runtime: HostRuntime | undefined;
  let ingress: ExclusiveDocumentIngress | undefined;
  const maxActiveWork = 8;
  const observation = createHostObservation({ domain: config.domain, processCohort: config.processCohort === true,
    authority, runtime: () => runtime, emit, gates: owners.gates, maxActiveWork,
    ...(installed === undefined ? {} : { authoredObserver: installed.observer }) });
  const initial = authority.inspect();
  if (initial.enabled && initial.history?.phase !== "draining") {
    let owner: { readonly invoke: (context: unknown, call: DocumentCall) => Promise<string>;
      readonly release: () => Promise<CleanupReport>; readonly observationProbe?: () => void } | undefined;
    try {
      if (installed === undefined) {
        const ordinary = new DocumentGeneration(initial.head.generationId, owners, config.incompleteInitialRelease);
        owner = ordinary; ordinary.open();
      } else {
        const bootstrap = await installed.bootstrap();
        if (bootstrap.status === "refused") { return { runtime, ingress, observation, servingRefusal: bootstrap.reason }; }
        owner = bootstrap.owner;
      }
      runtime = createUpdateRuntime<readonly [HostCall], string>({
        domainId: config.domain, authority,
        initial: { candidate: candidate(initial.head.generationId), invoke: observation.wrap(owner.invoke.bind(owner),
          config.installed?.pluginCatalog === undefined ? undefined : owner.observationProbe), release: owner.release },
        compatibility: { check: () => ({ status: "compatible" }) },
        limits: { maxAttempts: config.maxAttempts ?? 32, maxCandidates: 2, maxRetainedPredecessors: 2, maxActiveWork },
        adoption: { args: [{ kind: "text", text: "adoption" }],
          accept: value => installed === undefined ? value.endsWith(":adoption") : value.length > 0 },
        preparation: { open: context => {
          const original = requests.get(context.request.attemptId);
          assert.ok(original); assert.deepEqual(context.baseline, { domainId: original.domainId, head: original.expectedHead, basis: original.basis });
          if (installed !== undefined) {
            const custody = installed.preparation(original);
            const close = custody.close.bind(custody);
            return { close, prepare: async () => {
              const prepared = await custody.prepare(); return { invoke: observation.wrap(prepared.invoke.bind(prepared), prepared.observationProbe) };
            } };
          }
          const prepared = new DocumentGeneration(context.request.candidate.generationId, owners);
          return { prepare: async () => {
            await authority.prepare(original);
            // No await or external callback between this owner check and the
            // physical acquisition. Disable/other mutations keep read closed.
            assert.deepEqual(authority.read(), { domainId: original.domainId, head: original.expectedHead, basis: original.basis });
            assert.equal(accepting(), true, "Host closed during durable preparation");
            prepared.open(); return { invoke: observation.wrap(prepared.invoke.bind(prepared)) };
          }, close: prepared.release };
        } },
      });
      if (config.ingress !== undefined) {
        const current = runtime;
        ingress = new ExclusiveDocumentIngress(config.ingress.path, join(config.directory, "owner.lock"), owners.epoch, call => current.invoke(call), emit);
        await ingress.open();
      }
    } catch (cause) {
      await closeFailedHost(cause, { authority, runtime, owner, ingress, installed });
    }
  }
  return { runtime, ingress, observation, servingRefusal: initial.history?.phase === "draining" ? "history-sealed" as const : null };
}

interface UpdateOwners {
  readonly authority: PostgresAuthority;
  readonly runtime: HostRuntime | undefined;
  readonly requests: Map<string, PublicationRequest>;
  readonly handles: Map<string, UpdateHandle>;
  readonly completions: Map<string, Promise<UpdateSnapshot>>;
  readonly servingRefusal: "acquisition-capacity" | "history-capacity" | "history-sealed" | null;
}
async function startOriginal(owners: UpdateOwners, original: PublicationRequest, binding?: PublicationInstallation): Promise<unknown> {
  const { authority, runtime, requests, handles, completions } = owners;
  if (!runtime && await authority.findIntent(original.attemptId) === undefined) {
    return { status: "refused", reason: owners.servingRefusal ?? "runtime-not-constructed" };
  }
  const admitted = await authority.accept(original, binding);
  if (admitted["status"] !== "accepted") { return admitted; }
  assert.ok(runtime);
  requests.set(original.attemptId, original);
  try {
    assert.deepEqual(authority.read(), { domainId: original.domainId, head: original.expectedHead, basis: original.basis });
    // The exact durable intent is checked synchronously before the unchanged
    // library starts. Preview apply never refreshes its original baseline.
    const started = runtime.startUpdate({ attemptId: original.attemptId, candidate: original.candidate });
    if (started.status === "refused") { await authority.interruptIntent(original); return started; }
    handles.set(original.attemptId, started.handle);
    const completion = started.handle.completion.then(async result => {
      if (result.publication.status === "not-requested") { await authority.interruptIntent(original); }
      return result;
    });
    completions.set(original.attemptId, completion); void completion.catch(() => null);
    return { status: started.status, request: original };
  } catch (cause) {
    try { await authority.interruptIntent(original); }
    catch (cleanup) { throw new AggregateError([cause, cleanup], "Host start and original intent disposition failed", { cause: cleanup }); }
    throw cause;
  }
}

async function dispatchManagement(call: ManagementCall, handle: (message: Record<string, unknown>) => Promise<unknown>): Promise<unknown> {
  switch (call.action) {
    case "view": return await handle({ command: "management-view" });
    case "invoke": return await handle({ command: "invoke", text: "" });
    case "preview": return await handle({ command: "preview-update", attempt: call.attempt, generation: call.generation });
    case "apply": return await handle({ command: "apply-preview", preview: call.preview });
    case "manage": return await handle({ command: "manage", request: call.request });
    case "receipt": return await handle({ command: "management-receipt", attempt: call.attempt });
    case "reconcile": await handle({ command: "reconcile", ...(call.attempt === undefined ? {} : { attempt: call.attempt }) }); return { status: "observed", action: call.action };
    case "retry-cleanup": await handle({ command: "retry-cleanup" }); return { status: "observed", action: call.action };
  }
}

function openHostInput(cohorts: CohortProxy | undefined, emit: Emit) {
  let dispatch: ((message: Record<string, unknown>) => void) | undefined;
  const early: Record<string, unknown>[] = [];
  const originalCommands = new Set<Promise<unknown>>(); let earlyControls = 0;
  // This reader must run during bootstrap: native readiness arrives through
  // these same pipes. Reading never waits for held data or a cleanup Promise.
  const input = readBoundedLines(process.stdin, 32_768, line => {
    const message = record(JSON.parse(line));
    if (message["type"] === "native-result") {
      assert.ok(cohorts, "cohort.unconfigured-result"); cohorts.accept(message); return;
    }
    if (dispatch !== undefined) { dispatch(message); return; }
    if (cohorts !== undefined && (message["command"] === "cohort-reconcile" || message["command"] === "cohort-state")) {
      const id = identifier(message["id"]);
      if (earlyControls >= 2) { emit({ type: "reply", id, ok: true, value: { status: "refused", reason: "host-command-capacity" } }); return; }
      earlyControls += 1;
      const original = (async () => {
        if (message["command"] === "cohort-reconcile") { await cohorts.reconcile(); }
        return cohorts.inspect();
      })();
      originalCommands.add(original);
      void original.then(value => {
        earlyControls -= 1; originalCommands.delete(original); emit({ type: "reply", id, ok: true, value }); return null;
      }, (cause: unknown) => {
        earlyControls -= 1; originalCommands.delete(original);
        emit({ type: "reply", id, ok: false, error: cause instanceof Error ? cause.message : String(cause) }); return null;
      });
      return;
    }
    assert.ok(early.length < 32, "host.bootstrap-command-bound"); early.push(message);
  });
  void input.catch(() => null);
  return { input, originalCommands, activate: (handle: (message: Record<string, unknown>) => void): void => {
    assert.equal(dispatch, undefined); dispatch = handle;
    for (const message of early.splice(0)) { dispatch(message); }
  } };
}

function activateHostCommands(input: {
  readonly receiver: ReturnType<typeof openHostInput>;
  readonly handle: (message: Record<string, unknown>) => Promise<unknown>;
  readonly recovery: ReadonlySet<string>;
  readonly closingCommands: ReadonlySet<string>;
  readonly normallyClosed: () => boolean;
  readonly historyReserve: boolean;
  readonly emit: Emit;
}): void {
  const { receiver, handle, recovery, closingCommands, normallyClosed, historyReserve, emit } = input;
  const originalCommands = receiver.originalCommands;
  const admitted = { data: 0, recovery: 0, history: 0, release: 0 };
  receiver.activate(message => {
    const id = identifier(message["id"]); const command = string(message["command"]);
    const historyCommand = closingCommands.has(command) || command === "history-cutoff" || command === "history-delete";
    const lane = historyReserve && command === "release" ? "release" : historyReserve && historyCommand ? "history"
      : recovery.has(command) ? "recovery" : "data";
    const maximum = lane === "data" ? 32 : lane === "recovery" ? historyReserve ? 6 : 8 : 1;
    if (admitted[lane] >= maximum) { emit({ type: "reply", id, ok: true, value: { status: "refused", reason: "host-command-capacity" } }); return; }
    admitted[lane] += 1;
    const operation = handle(message);
    if (!closingCommands.has(command)) { originalCommands.add(operation); }
    void operation.then(value => {
      admitted[lane] -= 1;
      originalCommands.delete(operation); emit({ type: "reply", id, ok: true, value });
      if (closingCommands.has(command) && normallyClosed()) { process.stdin.destroy(); }
      return null;
    }, (cause: unknown) => {
      admitted[lane] -= 1;
      originalCommands.delete(operation); emit({ type: "reply", id, ok: false, error: cause instanceof Error ? cause.message : String(cause) });
      return null;
    });
  });
}

async function dispatchHostCommand(
  phase: "open" | "draining" | "finalizing" | "closed", message: Record<string, unknown>,
  handlers: Readonly<Record<string, (message: Record<string, unknown>) => unknown>>,
  recovery: ReadonlySet<string>, closingCommands: ReadonlySet<string>,
): Promise<unknown> {
  const command = string(message["command"]);
  if (phase === "draining" && !recovery.has(command)) { throw new Error("host-draining"); }
  if ((phase === "finalizing" || phase === "closed") && command !== "inspect" && !closingCommands.has(command)
    && !(phase === "finalizing" && command === "release")) { throw new Error("host-finalizing"); }
  const handler = handlers[command]; assert.ok(handler, "unknown bounded Host command: " + command);
  return await handler(message);
}

interface HostCommandOwners extends UpdateOwners {
  readonly domain: string;
  readonly gates: DocumentOwners["gates"];
  readonly observation: ReturnType<typeof createHostObservation>;
  readonly installed: ReturnType<typeof installedDocuments> | undefined;
  readonly cohorts: CohortProxy | undefined;
  readonly originalHistory: ReturnType<typeof historyRequest> | undefined;
  readonly inspect: () => Record<string, unknown>;
  readonly closeHost: (recover: boolean) => Promise<Record<string, unknown>>;
}
function hostHandlers(owners: HostCommandOwners): Readonly<Record<string, (message: Record<string, unknown>) => unknown>> {
  const { authority, runtime, requests, handles, completions, servingRefusal,
    domain, gates, observation, installed, cohorts, originalHistory, inspect, closeHost } = owners;
  return {
    ...faultControls(authority, gates),
    invoke: async message => {
      const text = string(message["text"]); assert.ok(text.length <= 512);
      const hold = message["hold"];
      return runtime ? await observation.invoke({ kind: "text", text, ...(hold === undefined ? {} : { hold: identifier(hold) }) })
        : { status: "refused", reason: servingRefusal ?? "disabled" };
    },
    "observe-subscribe": message => observation.subscribe(message),
    "observe-unsubscribe": () => observation.unsubscribe(),
    "observe-inspect": () => observation.inspect(),
    start: async message => {
      const attempt = identifier(message["attempt"]); const generation = string(message["generation"]);
      if (await authority.expiredHistory(attempt)) { return { status: "refused", reason: "history-expired" }; }
      const selected = candidate(generation); const prior = await authority.findIntent(attempt);
      if (prior) {
        if (record(prior["request"])["action"] !== undefined) { return { status: "refused", reason: "attempt-payload-mismatch" }; }
        const original = parseRequest(prior["request"]);
        if (original.candidate.generationId !== selected.generationId) { return { status: "refused", reason: "attempt-payload-mismatch" }; }
        return { status: "replayed", ...prior };
      }
      if (!runtime) { return { status: "refused", reason: servingRefusal ?? "disabled" }; }
      const binding = await installed?.publication(generation);
      const original = requestFor(authority.read(), attempt, generation);
      return await startOriginal({ authority, runtime, requests, handles, completions, servingRefusal }, original, binding);
    },
    "preview-update": message => previewUpdate(authority, identifier(message["attempt"]), identifier(message["generation"])),
    "apply-preview": async message => {
      const preview = parseUpdatePreview(message["preview"]);
      if (await authority.expiredHistory(preview.request.attemptId)) { return { status: "refused", reason: "history-expired" }; }
      await validatePreviewInstallation(authority, preview);
      return await startOriginal({ authority, runtime, requests, handles, completions, servingRefusal }, preview.request, preview.binding ?? undefined);
    },
    "management-view": async () => managementView(await authority.managementSnapshot(), authority.inspect(), runtime?.inspect(), servingRefusal),
    "management-receipt": message => originalManagementObservation(authority, identifier(message["attempt"])),
    completion: message => { const completion = completions.get(identifier(message["attempt"])); assert.ok(completion); return completion; },
    lookup: message => authority.lookup(parseRequest(message["request"])),
    intent: async message => await authority.intent(parseRequest(message["request"])) ?? null,
    inspect,
    disable: async () => { assert.equal(installed, undefined, "signed disable requires an original management request"); await authority.disable(); observation.close(); return authority.inspect(); },
    manage: async message => {
      assert.ok(installed); const result = await installed.manage(parseManagementRequest(message["request"]));
      if (!authority.inspect().enabled) { observation.close(); }
      return result;
    },
    "management-lookup": message => authority.lookupManagement(parseManagementRequest(message["request"])),
    installed: () => { assert.ok(installed); return installed.inspect(); },
    "cohort-reconcile": async () => { assert.ok(cohorts); await cohorts.reconcile(); return cohorts.inspect(); },
    "cohort-state": () => { assert.ok(cohorts); return cohorts.inspect(); },
    "cohort-cancel": message => {
      assert.ok(cohorts); const key = parseNativeKey(message["key"]);
      assert.equal(key.domainId, domain, "cohort.control-domain");
      return cohorts.request({ action: "cancel", key, binding: parseNativeBinding(message["binding"]), invocationId: identifier(message["invocationId"]) });
    },
    reconcile: async message => {
      await authority.reconcileVisibility();
      const attempt = message["attempt"];
      if (attempt !== undefined) { const update = handles.get(identifier(attempt)); assert.ok(update); return await update.reconcile(); }
      return authority.inspect();
    },
    "retry-cleanup": async () => {
      const original = await runtime?.retryCleanup() ?? null;
      const cold = await installed?.closeCold() ?? complete;
      return installed === undefined ? original : { runtime: original, cold };
    },
    "history-state": () => { assert.ok(originalHistory); return authority.historyState(); },
    "history-cutoff": message => { assert.ok(originalHistory); return authority.historyControl("cutoff", parseHistoryRequest(message["request"])); },
    "history-delete": message => { assert.ok(originalHistory); return authority.historyControl("delete", parseHistoryRequest(message["request"])); },
    close: () => closeHost(false),
    "finalize-close": () => closeHost(true),
  };
}

async function runtimeHost(config: HostConfig, emit: Emit, output: ReturnType<typeof createBoundedWriter>): Promise<void> {
  const authority = await PostgresAuthority.acquire(config.connection, config.domain, emit, config.unsafeGate,
    { profile: config.installed === undefined ? "pure-document" : "signed-document",
      ...(config.history === undefined ? {} : { history: config.history }) });
  if (config.processCohort === true) { assert.ok(config.installed, "cohort.requires-signed-document-profile"); }
  const cohorts = config.processCohort === true ? new CohortProxy((message, lane) => output.write(message, lane), emit) : undefined;
  if (cohorts !== undefined) {
    const actual = authority.inspect();
    emit({ type: "cohort-attached", domainId: actual.domainId, ownerEpoch: actual.ownerEpoch, pid: process.pid });
  }
  const receiver = openHostInput(cohorts, emit);
  const originalCommands = receiver.originalCommands;
  const descriptors: Descriptor[] = [];
  const gates = new Map<string, PromiseWithResolvers<void>>();
  const requests = new Map<string, PublicationRequest>();
  const handles = new Map<string, UpdateHandle>();
  const completions = new Map<string, Promise<UpdateSnapshot>>();
  const initial = authority.inspect();
  let phase: "open" | "draining" | "finalizing" | "closed" = initial.history?.phase === "draining" ? "draining" : "open";
  let management: ManagementIngress | undefined;
  const accepting = () => phase === "open";
  const normallyClosed = () => phase === "closed";
  const installed = config.installed === undefined ? undefined : installedDocuments({ config, authority, emit, gates, accepting,
    ...(cohorts === undefined ? {} : { cohorts }) });
  let callable: Awaited<ReturnType<typeof createCallableHost>>;
  try { callable = await createCallableHost({ config, epoch: initial.ownerEpoch, emit, descriptors, gates }, authority, requests, accepting, installed); }
  catch (cause) { process.stdin.destroy(); throw cause; }
  const { runtime, ingress, observation, servingRefusal } = callable;
  // A disabled reboot retains only management/history; no callable runtime or
  // descriptor is constructed merely to satisfy LMU's initial read contract.

  let originalRuntimeClose: Promise<CloseSnapshot> | undefined;
  let originalClose: Promise<Record<string, unknown>> | undefined;
  let finalization: Promise<Record<string, unknown>> | undefined;
  const originalHistory = initial.history === undefined ? undefined : historyRequest(initial);
  let historySealed = false; let historyDrainStarted = false;
  let historyRollover: Record<string, unknown> | undefined;
  function currentOwners() {
    return { currentRuntime: runtime?.inspect() ?? null, ingress: ingress?.inspect() ?? null, management: management?.inspect() ?? null };
  }
  async function finishClosing(): Promise<Record<string, unknown>> {
    if (originalHistory !== undefined && !historySealed) {
      const sealed = await authority.historyControl("seal", originalHistory);
      if (sealed["status"] !== "sealed") {
        return { complete: false, runtime: null, ...currentOwners(), native: { complete: false, joined: false }, history: sealed, issues: [], phase };
      }
      historySealed = true;
    }
    if (originalHistory !== undefined && !historyDrainStarted) {
      historyDrainStarted = true; observation.close(); originalRuntimeClose = runtime?.close();
      emit({ type: "history-draining", request: originalHistory });
    }
    const original = await originalRuntimeClose ?? null;
    if (runtime !== undefined && !runtime.inspect().ownershipReleased) {
      return { complete: false, runtime: original, currentRuntime: runtime.inspect(), native: { complete: false, joined: false }, issues: [], phase };
    }
    await observation.drain();
    // Seal new history/recovery SQL before joining the original commands.
    // Existing release gates remain usable; they admit no new operation.
    phase = "finalizing"; management?.sealRecovery(); emit({ type: "close-finalizing" });
    const commands = await Promise.allSettled(originalCommands);
    const updates = await Promise.allSettled(completions.values());
    const cold = await installed?.closeCold() ?? complete;
    const issues = [...commands, ...updates].flatMap(outcome => outcome.status === "rejected"
      ? [outcome.reason instanceof Error ? outcome.reason.message : String(outcome.reason)] : []);
    if (!cold.complete || issues.length > 0) { phase = "draining"; management?.recover(); return { complete: false, runtime: original, cold, native: { complete: false, joined: false }, issues, phase }; }
    if (originalHistory !== undefined && historyRollover?.["status"] !== "rolled") {
      const joined = await authority.joinHistoryCalls();
      if (!joined.complete) { phase = "draining"; management?.recover(); return { complete: false, runtime: original, native: joined, issues, phase }; }
      historyRollover = await authority.historyControl("rollover", originalHistory);
      if (historyRollover["status"] !== "rolled") {
        phase = "draining"; management?.recover();
        return { complete: false, runtime: original, native: { complete: false, joined: true }, history: historyRollover, issues, phase };
      }
    }
    const native = await authority.close();
    if (!native.complete || issues.length > 0) { phase = "draining"; management?.recover(); return { complete: false, runtime: original, native, issues, phase }; }
    try { await ingress?.close(); await management?.close(); }
    catch (cause) { phase = "draining"; management?.recover(); return { complete: false, runtime: original, native, issues: [cause instanceof Error ? cause.message : String(cause)], phase }; }
    phase = "closed";
    return { complete: true, runtime: original, ...currentOwners(), native, descriptors, issues, phase,
      ...(historyRollover === undefined ? {} : { history: historyRollover }) };
  }
  function closeHost(recover: boolean): Promise<Record<string, unknown>> {
    if (!recover && originalClose !== undefined) { return originalClose; }
    if (finalization !== undefined) { return finalization; }
    assert.ok(phase === "open" || phase === "draining");
    if (phase === "open") {
      phase = "draining"; ingress?.seal(); management?.seal();
      if (originalHistory === undefined) { observation.close(); originalRuntimeClose = runtime?.close(); }
      if (config.unsafeEarlyIngressRelease === true) { ingress?.deliberatelyReleasePath(); }
      emit({ type: "close-draining" });
    }
    // Held admitted work is released only by its actual caller/control, never
    // by shutdown convenience. Incomplete close keeps the endpoint and owner.
    const current = finishClosing(); finalization = current; originalClose ??= current;
    void current.then(() => { finalization = undefined; return null; }, () => { finalization = undefined; return null; });
    return current;
  }


  const handlers = hostHandlers({ authority, runtime, requests, handles, completions, servingRefusal,
    domain: config.domain, gates, observation, installed, cohorts, originalHistory, closeHost,
    inspect: () => ({ phase, state: authority.inspect(), runtime: runtime?.inspect() ?? null, servingRefusal,
      descriptors, ingress: ingress?.inspect() ?? null, management: management?.inspect() ?? null }),
  });
  const recovery = new Set(["release", "inspect", "lookup", "intent", "reconcile", "retry-cleanup", "close", "finalize-close", "installed", "management-lookup", "management-view", "management-receipt", "cohort-reconcile", "cohort-state", "cohort-cancel", "observe-inspect", "observe-unsubscribe", "history-state", "history-cutoff", "history-delete"]);
  const closingCommands = new Set(["close", "finalize-close"]);
  const handle = (message: Record<string, unknown>) => dispatchHostCommand(phase, message, handlers, recovery, closingCommands);
  function track(original: Promise<unknown>): Promise<unknown> {
    originalCommands.add(original);
    void original.then(() => { originalCommands.delete(original); return null; }, () => { originalCommands.delete(original); return null; });
    return original;
  }
  if (config.management !== undefined) {
    management = new ManagementIngress(config.management, config.domain, call => track(dispatchManagement(call, handle)), emit);
    try { await management.open(); if (phase === "draining") { management.seal(); } }
    catch (cause) { await closeFailedHost(cause, { authority, runtime, owner: undefined, ingress, installed, management }); }
  }
  emit({ type: "ready", pid: process.pid, state: initial, runtime: runtime !== undefined });
  activateHostCommands({ receiver, handle, recovery, closingCommands, normallyClosed, historyReserve: originalHistory !== undefined, emit });
  try { await receiver.input; } catch (cause) { if (!normallyClosed()) { throw cause; } }
  await output.idle();
}

const configPath = process.argv[2]; assert.ok(configPath !== undefined && configPath.length > 0);
const config = parseConfig(JSON.parse(readFileSync(configPath, "utf8")));
const output = createBoundedWriter(process.stdout);
let emitted = Promise.resolve(); let pendingEvents = 0; let pendingEventBytes = 0;
const emit: Emit = message => {
  const size = Buffer.byteLength(encodeBoundedFrame(message, 1_048_576));
  assert.ok(pendingEvents < 64 && size <= 8_388_608 - pendingEventBytes, "host.output-bound");
  pendingEvents += 1; pendingEventBytes += size;
  const original = emitted.then(() => output.write(message, "ordinary")); emitted = original;
  void original.then(() => { pendingEvents -= 1; pendingEventBytes -= size; return null; }, (cause: unknown) => {
    pendingEvents -= 1; pendingEventBytes -= size;
    process.exitCode = 1; process.stdin.destroy();
    process.stderr.write((cause instanceof Error ? cause.message : "Host output failed") + "\n"); return null;
  });
};
try {
  if (config.mode === "laws") { await runLaws(config, emit); }
  else { await runtimeHost(config, emit, output); }
  await emitted; await output.idle();
} catch (cause) {
  process.stdin.destroy();
  process.stderr.write((cause instanceof Error ? cause.stack : String(cause)) + "\n"); process.exitCode = 1;
}
