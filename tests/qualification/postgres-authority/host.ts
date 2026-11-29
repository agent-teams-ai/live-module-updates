import assert from "node:assert/strict";
import { closeSync, openSync, readFileSync, readSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { createUpdateRuntime, type CleanupReport, type CloseSnapshot, type PublicationRequest, type UpdateHandle, type UpdateRuntime, type UpdateSnapshot } from "../../../src/index.ts";
import { PostgresAuthority } from "./authority.ts";
import { ExclusiveDocumentIngress } from "./exclusive-ingress.ts";
import { installedDocuments, parseManagementRequest } from "./installed-owner.ts";
import type { PublicationInstallation } from "./installed-contract.ts";
import { managementView, originalManagementObservation, parseUpdatePreview, previewUpdate, validatePreviewInstallation } from "./management.ts";
import { ManagementIngress } from "./management-ingress.ts";
import type { ManagementCall } from "./management-wire.ts";
import { runLaws } from "./laws.ts";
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
  readonly authority: PostgresAuthority; readonly runtime: UpdateRuntime<readonly [DocumentCall], string> | undefined;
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
      const kind = message["kind"] ?? "publication"; assert.ok(kind === "publication" || kind === "installation" || kind === "control");
      authority.failReadback(kind); return { armed: true };
    },
    pause: message => {
      const kind = message["kind"]; const pausePhase = message["phase"]; const name = identifier(message["name"]);
      assert.ok(kind === "intent" || kind === "preparation" || kind === "publication" || kind === "control" || kind === "installation");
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
  let runtime: UpdateRuntime<readonly [DocumentCall], string> | undefined;
  let ingress: ExclusiveDocumentIngress | undefined;
  const initial = authority.inspect();
  if (initial.enabled) {
    let owner: { readonly invoke: (context: unknown, call: DocumentCall) => Promise<string>;
      readonly release: () => Promise<CleanupReport> } | undefined;
    try {
      if (installed === undefined) {
        const ordinary = new DocumentGeneration(initial.head.generationId, owners, config.incompleteInitialRelease);
        owner = ordinary; ordinary.open();
      } else {
        const bootstrap = await installed.bootstrap();
        if (bootstrap.status === "refused") { return { runtime, ingress, servingRefusal: bootstrap.reason }; }
        owner = bootstrap.owner;
      }
      runtime = createUpdateRuntime<readonly [DocumentCall], string>({
        domainId: config.domain, authority,
        initial: { candidate: candidate(initial.head.generationId), invoke: owner.invoke, release: owner.release },
        compatibility: { check: () => ({ status: "compatible" }) },
        limits: { maxAttempts: config.maxAttempts ?? 32, maxCandidates: 2, maxRetainedPredecessors: 2, maxActiveWork: 8 },
        adoption: { args: [{ kind: "text", text: "adoption" }],
          accept: value => installed === undefined ? value.endsWith(":adoption") : value.length > 0 },
        preparation: { open: context => {
          const original = requests.get(context.request.attemptId);
          assert.ok(original); assert.deepEqual(context.baseline, { domainId: original.domainId, head: original.expectedHead, basis: original.basis });
          if (installed !== undefined) { return installed.preparation(original); }
          const prepared = new DocumentGeneration(context.request.candidate.generationId, owners);
          return { prepare: async () => {
            await authority.prepare(original);
            // No await or external callback between this owner check and the
            // physical acquisition. Disable/other mutations keep read closed.
            assert.deepEqual(authority.read(), { domainId: original.domainId, head: original.expectedHead, basis: original.basis });
            assert.equal(accepting(), true, "Host closed during durable preparation");
            prepared.open(); return { invoke: prepared.invoke };
          }, close: prepared.release };
        } },
      });
      if (config.ingress !== undefined) {
        const current = runtime;
        ingress = new ExclusiveDocumentIngress(config.ingress.path, call => current.invoke(call), emit);
        await ingress.open();
      }
    } catch (cause) {
      await closeFailedHost(cause, { authority, runtime, owner, ingress, installed });
    }
  }
  return { runtime, ingress, servingRefusal: null };
}

interface UpdateOwners {
  readonly authority: PostgresAuthority;
  readonly runtime: UpdateRuntime<readonly [DocumentCall], string> | undefined;
  readonly requests: Map<string, PublicationRequest>;
  readonly handles: Map<string, UpdateHandle>;
  readonly completions: Map<string, Promise<UpdateSnapshot>>;
  readonly servingRefusal: "acquisition-capacity" | null;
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

async function runtimeHost(config: HostConfig, emit: Emit): Promise<void> {
  const authority = await PostgresAuthority.acquire(config.connection, config.domain, emit, config.unsafeGate,
    config.installed === undefined ? "pure-document" : "signed-document");
  const descriptors: Descriptor[] = [];
  const gates = new Map<string, PromiseWithResolvers<void>>();
  const requests = new Map<string, PublicationRequest>();
  const handles = new Map<string, UpdateHandle>();
  const completions = new Map<string, Promise<UpdateSnapshot>>();
  let phase: "open" | "draining" | "finalizing" | "closed" = "open";
  const originalCommands = new Set<Promise<unknown>>();
  let management: ManagementIngress | undefined;
  const initial = authority.inspect();
  const accepting = () => phase === "open";
  const installed = config.installed === undefined ? undefined : installedDocuments({ config, authority, emit, gates, accepting });
  const { runtime, ingress, servingRefusal } = await createCallableHost({ config, epoch: initial.ownerEpoch, emit, descriptors, gates }, authority, requests, accepting, installed);
  // A disabled reboot retains only management/history; no callable runtime or
  // descriptor is constructed merely to satisfy LMU's initial read contract.

  let originalRuntimeClose: Promise<CloseSnapshot> | undefined;
  let originalClose: Promise<Record<string, unknown>> | undefined;
  let finalization: Promise<Record<string, unknown>> | undefined;
  function currentOwners() {
    return { currentRuntime: runtime?.inspect() ?? null, ingress: ingress?.inspect() ?? null, management: management?.inspect() ?? null };
  }
  async function finishClosing(): Promise<Record<string, unknown>> {
    const original = await originalRuntimeClose ?? null;
    if (runtime !== undefined && !runtime.inspect().ownershipReleased) {
      return { complete: false, runtime: original, currentRuntime: runtime.inspect(), native: { complete: false, joined: false }, issues: [], phase };
    }
    // Seal new history/recovery SQL before joining the original commands.
    // Existing release gates remain usable; they admit no new operation.
    phase = "finalizing"; management?.sealRecovery(); emit({ type: "close-finalizing" });
    const commands = await Promise.allSettled(originalCommands);
    const updates = await Promise.allSettled(completions.values());
    const cold = await installed?.closeCold() ?? complete;
    const issues = [...commands, ...updates].flatMap(outcome => outcome.status === "rejected"
      ? [outcome.reason instanceof Error ? outcome.reason.message : String(outcome.reason)] : []);
    if (!cold.complete || issues.length > 0) { phase = "draining"; management?.recover(); return { complete: false, runtime: original, cold, native: { complete: false, joined: false }, issues, phase }; }
    const native = await authority.close();
    if (!native.complete || issues.length > 0) { phase = "draining"; management?.recover(); return { complete: false, runtime: original, native, issues, phase }; }
    try { await ingress?.close(); await management?.close(); }
    catch (cause) { phase = "draining"; management?.recover(); return { complete: false, runtime: original, native, issues: [cause instanceof Error ? cause.message : String(cause)], phase }; }
    phase = "closed";
    return { complete: true, runtime: original, ...currentOwners(), native, descriptors, issues, phase };
  }
  function closeHost(recover: boolean): Promise<Record<string, unknown>> {
    if (!recover && originalClose !== undefined) { return originalClose; }
    if (finalization !== undefined) { return finalization; }
    assert.ok(phase === "open" || phase === "draining");
    if (phase === "open") {
      phase = "draining"; ingress?.seal(); management?.seal(); originalRuntimeClose = runtime?.close();
      if (config.unsafeEarlyIngressRelease === true) { ingress?.deliberatelyReleasePath(); }
      emit({ type: "close-draining" });
    }
    // Held admitted work is released only by its actual caller/control, never
    // by shutdown convenience. Incomplete close keeps the endpoint and owner.
    const current = finishClosing(); finalization = current; originalClose ??= current;
    void current.then(() => { finalization = undefined; return null; }, () => { finalization = undefined; return null; });
    return current;
  }


  const handlers: Readonly<Record<string, (message: Record<string, unknown>) => unknown>> = {
    ...faultControls(authority, gates),
    invoke: async message => {
      const text = string(message["text"]); assert.ok(text.length <= 512);
      const hold = message["hold"];
      return runtime ? await runtime.invoke({ kind: "text", text, ...(hold === undefined ? {} : { hold: identifier(hold) }) })
        : { status: "refused", reason: servingRefusal ?? "disabled" };
    },
    start: async message => {
      const attempt = identifier(message["attempt"]); const generation = string(message["generation"]);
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
      await validatePreviewInstallation(authority, preview);
      return await startOriginal({ authority, runtime, requests, handles, completions, servingRefusal }, preview.request, preview.binding ?? undefined);
    },
    "management-view": async () => managementView(await authority.managementSnapshot(), authority.inspect(), runtime?.inspect(), servingRefusal),
    "management-receipt": message => originalManagementObservation(authority, identifier(message["attempt"])),
    completion: message => { const completion = completions.get(identifier(message["attempt"])); assert.ok(completion); return completion; },
    lookup: message => authority.lookup(parseRequest(message["request"])),
    intent: async message => await authority.intent(parseRequest(message["request"])) ?? null,
    inspect: () => ({ phase, state: authority.inspect(), runtime: runtime?.inspect() ?? null, servingRefusal, descriptors, ingress: ingress?.inspect() ?? null, management: management?.inspect() ?? null }),
    disable: async () => { assert.equal(installed, undefined, "signed disable requires an original management request"); await authority.disable(); return authority.inspect(); },
    manage: message => { assert.ok(installed); return installed.manage(parseManagementRequest(message["request"])); },
    "management-lookup": message => authority.lookupManagement(parseManagementRequest(message["request"])),
    installed: () => { assert.ok(installed); return installed.inspect(); },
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
    close: () => closeHost(false),
    "finalize-close": () => closeHost(true),
  };
  const recovery = new Set(["release", "inspect", "lookup", "intent", "reconcile", "retry-cleanup", "close", "finalize-close", "installed", "management-lookup", "management-view", "management-receipt"]);
  const closingCommands = new Set(["close", "finalize-close"]);
  async function handle(message: Record<string, unknown>): Promise<unknown> {
    const command = string(message["command"]);
    if (phase === "draining" && !recovery.has(command)) { throw new Error("host-draining"); }
    if ((phase === "finalizing" || phase === "closed") && command !== "inspect" && !closingCommands.has(command)
      && !(phase === "finalizing" && command === "release")) { throw new Error("host-finalizing"); }
    const handler = handlers[command]; assert.ok(handler, "unknown bounded Host command: " + command);
    return await handler(message);
  }
  function track(original: Promise<unknown>): Promise<unknown> {
    originalCommands.add(original);
    void original.then(() => { originalCommands.delete(original); return null; }, () => { originalCommands.delete(original); return null; });
    return original;
  }
  if (config.management !== undefined) {
    management = new ManagementIngress(config.management, config.domain, call => track(dispatchManagement(call, handle)), emit);
    try { await management.open(); }
    catch (cause) { await closeFailedHost(cause, { authority, runtime, owner: undefined, ingress, installed, management }); }
  }
  emit({ type: "ready", pid: process.pid, state: initial, runtime: runtime !== undefined });
  const lines = createInterface({ input: process.stdin, crlfDelay: Infinity });
  for await (const line of lines) {
    const message = record(JSON.parse(line)); const id = identifier(message["id"]);
    const operation = handle(message);
    if (!closingCommands.has(string(message["command"]))) { originalCommands.add(operation); }
    void operation.then(value => {
      originalCommands.delete(operation); emit({ type: "reply", id, ok: true, value });
      if (closingCommands.has(string(message["command"])) && phase === "closed") { lines.close(); process.stdin.destroy(); }
      return null;
    }, (cause: unknown) => {
      originalCommands.delete(operation); emit({ type: "reply", id, ok: false, error: cause instanceof Error ? cause.message : String(cause) });
      return null;
    });
  }
}

const configPath = process.argv[2]; assert.ok(configPath !== undefined && configPath.length > 0);
const config = parseConfig(JSON.parse(readFileSync(configPath, "utf8")));
const emit: Emit = message => { process.stdout.write(JSON.stringify(message) + "\n"); };
try {
  if (config.mode === "laws") { await runLaws(config, emit); }
  else { await runtimeHost(config, emit); }
} catch (cause) {
  process.stderr.write((cause instanceof Error ? cause.stack : String(cause)) + "\n"); process.exitCode = 1;
}
