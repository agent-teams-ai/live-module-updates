import assert from "node:assert/strict";
import { historyId } from "./history.ts";
import { randomUUID } from "node:crypto";
import { closeSync, fstatSync, openSync, readSync } from "node:fs";
import { mkdir, rmdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { CleanupReport, PublicationRequest } from "../../../src/index.ts";
import { createScope } from "@get-modular/resources";
import { artifactEvaluationCount, openArtifactGeneration,
  type ArtifactDescription, type ArtifactEnvironment } from "./artifact-generation.ts";
import { createFiniteArtifactLoader, defaultLoaderLimits } from "./artifact-loader.ts";
import { createPluginPlanner, readPluginPlan, type PluginPlanReceipt, type PluginPlanner } from "../plugin-contract/plugin-planning.ts";
import type { Observation, PluginWitness } from "../plugin-contract/plugin-contract.ts";
import { PostgresAuthority } from "./authority.ts";
import { CohortProxy, invokeCohortDocument } from "./cohort-proxy.ts";
import { nativeDispositionComplete, parsePublicationInstallation, type AcquisitionCleanup, type AcquisitionResult, type AcquisitionSelection,
  type InstallationRecord, type InstallationSelection, type ManagementRequest, type ManagementResult,
  type NativeDisposition, type PublicationInstallation } from "./installed-contract.ts";
import { parseRequest, record, string, type CohortIdentity, type CohortReadiness, type DocumentCall, type Emit, type HostConfig } from "./protocol.ts";

export { parseManagement as parseManagementRequest } from "./installed-contract.ts";

const complete: CleanupReport = { complete: true, settled: true, debts: [] };
type NativeOwner = ReturnType<typeof openArtifactGeneration>;
interface Baseline { readonly head: PublicationRequest["expectedHead"]; readonly basis: string }
interface Owners {
  readonly config: HostConfig; readonly authority: PostgresAuthority; readonly emit: Emit;
  readonly gates: Map<string, PromiseWithResolvers<void>>; readonly accepting: () => boolean;
  readonly cohorts?: CohortProxy;
  readonly pluginBindings?: Map<string, NativeOwner>;
}
interface CohortClaim extends CohortIdentity {
  bindingState: "unbound" | "unknown" | "bound";
  ready?: CohortReadiness;
  disposition?: NativeDisposition;
}
interface GenerationOptions {
  readonly acquisition: AcquisitionSelection; readonly baseline: Baseline;
  readonly retainFirstClose: boolean; readonly admissionSignal?: AbortSignal;
  readonly planning?: PluginPlanReceipt;
}
function requireAcquisition(result: AcquisitionResult): void {
  assert.ok(result.status === "accepted" || result.status === "replayed", "installed.acquisition-not-admitted: "
    + (result.status === "refused" ? result.reason : result.status));
}
function failureText(cause: unknown): string { return (cause instanceof Error ? cause.message : String(cause)).slice(0, 256); }
function readDocument(path: string): { readonly revision: number; readonly text: string } {
  const fd = openSync(path, "r");
  try {
    const size = fstatSync(fd).size; assert.ok(size <= 4096, "installed.document-byte-budget");
    const bytes = Buffer.alloc(size); assert.equal(readSync(fd, bytes, 0, size, 0), size);
    const data = record(JSON.parse(bytes.toString("utf8"))); const revision = data["revision"]; const text = string(data["text"]);
    assert.deepEqual(Object.keys(data).toSorted(), ["revision", "text"]);
    assert.ok(typeof revision === "number" && Number.isSafeInteger(revision) && revision >= 0);
    assert.ok(Buffer.byteLength(text) <= 2048, "installed.document-text-budget");
    return { revision, text };
  } finally { closeSync(fd); }
}

/** One concrete generation joins the existing LMU and PG owners; it never selects a new head. */
class InstalledGeneration {
  readonly #owners: Owners;
  readonly #environment: ArtifactEnvironment;
  readonly #selection: InstallationSelection;
  readonly #acquisition: AcquisitionSelection;
  readonly #baseline: Baseline;
  readonly #scope = createScope({ name: "installed-generation" });
  readonly #admissionSignal: AbortSignal | undefined;
  readonly #planning: PluginPlanReceipt | undefined;
  #native: NativeOwner | undefined;
  #cohort: CohortClaim | undefined;
  #reservation: "none" | "unknown" | "accepted" = "none";
  #directory = false;
  #retainFirstClose: boolean;
  #verification: Promise<ArtifactDescription> | undefined;
  #preparation: Promise<void> | undefined;
  #verificationFailure: unknown;
  #preEffectCapacityRefusal: "acquisition-capacity" | "history-capacity" | undefined;
  constructor(owners: Owners, environment: ArtifactEnvironment, installation: InstallationSelection, options: GenerationOptions) {
    this.#owners = owners; this.#environment = environment; this.#selection = installation;
    this.#acquisition = options.acquisition; this.#baseline = options.baseline; this.#retainFirstClose = options.retainFirstClose;
    this.#admissionSignal = options.admissionSignal; this.#planning = options.planning;
    // Registered synchronously before the first SQL/native acquisition. Resources
    // joins the original pending setups before releasing this canonical custody.
    this.#scope.resources.use({ [Symbol.asyncDispose]: () => this.#cleanup() }, "canonical-acquisition");
  }
  #requireOpen(): void {
    assert.ok(!this.#scope.resources.signal.aborted && this.#admissionSignal?.aborted !== true && this.#owners.accepting(), "installed.owner-closed");
  }
  current = (): boolean => {
    if (!this.#owners.accepting() || this.#scope.resources.signal.aborted || this.#admissionSignal?.aborted === true) { return false; }
    try {
      const current = this.#owners.authority.read();
      return current.head.generationId === this.#baseline.head.generationId
        && current.head.revision === this.#baseline.head.revision && current.basis === this.#baseline.basis;
    } catch { return false; }
  };
  verify(): Promise<ArtifactDescription> {
    this.#verification ??= this.#scope.resources.setup({ name: "original-verification", setup: async () => {
      try {
        this.#requireOpen(); this.#reservation = "unknown";
        const admitted = await this.#owners.authority.beginAcquisition(this.#acquisition);
        if (admitted.status === "refused") {
          this.#reservation = "none";
          if (admitted.reason === "acquisition-capacity" || admitted.reason === "history-capacity") { this.#preEffectCapacityRefusal = admitted.reason; }
        }
        requireAcquisition(admitted); this.#reservation = "accepted"; this.#requireOpen();
        await mkdir(dirname(this.#acquisition.path), { mode: 0o700 }); this.#directory = true; this.#requireOpen();
        const state = this.#environment.plugins === undefined ? undefined : await this.#owners.authority.installedState();
        const previous = state?.installations.find(item => item.generation === this.#baseline.head.generationId && !item.removed)?.description.planning;
        this.#native = openArtifactGeneration({ environment: this.#environment, reference: this.#selection.reference,
          assetPath: this.#acquisition.path, authorize: this.current,
          ...(this.#environment.plugins === undefined ? {} : { planning: { scope: this.#owners.config.domain, revision: this.#baseline.basis,
            ...(previous === undefined ? {} : { prior: readPluginPlan(previous).entries }),
            ...(this.#planning === undefined ? {} : { receipt: this.#planning }) } }) });
        const description = await this.#native.verify(); this.#requireOpen();
        requireAcquisition(await this.#owners.authority.readyAcquisition(this.#acquisition.acquisitionId, description));
        this.#requireOpen();
        this.#owners.emit({ type: "installed-verified", acquisitionId: this.#acquisition.acquisitionId, generation: this.#selection.generation });
        return description;
      } catch (cause) { this.#verificationFailure = cause; throw cause; }
    }, cleanup: () => {} });
    return this.#verification;
  }
  prepare(): Promise<void> {
    this.#preparation ??= this.#scope.resources.setup({ name: "original-preparation", setup: async () => {
      await this.verify(); this.#requireOpen(); assert.ok(this.#native);
      const installed = this.#owners.config.installed; assert.ok(installed);
      if (this.#owners.cohorts === undefined) { await this.#native.prepare({ read: () => readDocument(installed.document) }); }
      else { await this.#prepareCohort(); }
      this.#requireOpen();
      const bindings = this.#owners.pluginBindings; const native = this.#native;
      if (bindings !== undefined && this.#cohort === undefined) {
        assert.equal(bindings.has(this.#selection.generation), false, "installed.duplicate-plugin-binding");
        bindings.set(this.#selection.generation, native);
        this.#scope.resources.use({ [Symbol.dispose]: () => {
          if (bindings.get(this.#selection.generation) === native) { bindings.delete(this.#selection.generation); }
        } }, "original-plugin-binding");
      }
      this.#owners.emit({ type: "installed-asset", generation: this.#selection.generation,
        acquisitionId: this.#acquisition.acquisitionId, ...this.#inspect() });
      if (this.#acquisition.purpose === "prepare" && this.#owners.config.failInstalledPreparation === true) {
        throw new Error("installed.preparation-after-asset-failure");
      }
    }, cleanup: () => {} });
    return this.#preparation;
  }
  async #prepareCohort(): Promise<void> {
    const native = this.#native; const proxy = this.#owners.cohorts; assert.ok(native && proxy);
    const key = { domainId: this.#owners.config.domain, ownerEpoch: this.#owners.authority.inspect().ownerEpoch,
      acquisitionId: this.#acquisition.acquisitionId, generation: this.#acquisition.generation };
    const reserved = await proxy.request({ action: "reserve", key, selection: this.#acquisition });
    assert.ok(reserved.status === "reserved", "cohort.native-reservation-not-admitted");
    const claim: CohortClaim = { key, binding: reserved.binding, bindingState: "unbound" }; this.#cohort = claim;
    // Reserve inert native capacity before allocating transferred bytes. The
    // durable binding still follows complete original verifier/staging cleanup.
    const captured = await native.captureForCohort(); this.#requireOpen();
    // Finish the original Host verifier/pull and staging before the durable
    // binding. A successor may then recover only the separate native child.
    const verified = await this.#disposeVerification();
    assert.equal(verified.disposition.complete, true, "cohort.host-verification-custody-retained");
    this.#requireOpen();
    this.#requireOpen(); claim.bindingState = "unknown";
    const bound = await this.#owners.authority.bindNativeAcquisition(key.acquisitionId, claim.binding);
    if (bound.status === "refused") { claim.bindingState = "unbound"; }
    else if (bound.status === "accepted" || bound.status === "replayed") {
      assert.deepEqual(bound.acquisition.nativeBinding, claim.binding); claim.bindingState = "bound";
    }
    if (claim.bindingState === "unknown") { await this.#resolveNativeBinding(); }
    assert.equal(claim.bindingState, "bound", "cohort.original-binding-not-confirmed");
    this.#requireOpen(); assert.equal(this.current(), true, "cohort.launch-authority-denied");
    const ready = await proxy.request({ action: "launch", key, binding: claim.binding, expected: captured.facts,
      content: { facts: captured.facts, files: captured.files.map(file => ({ path: file.path, base64: Buffer.from(file.bytes).toString("base64") })) } });
    assert.ok(ready.status === "ready", "cohort.original-readiness-missing");
    assert.equal(ready.native.asset.path, this.#acquisition.path, "cohort.original-asset-path");
    claim.ready = ready.native; this.#requireOpen();
  }
  #inspect() {
    const cohort = this.#cohort;
    if (cohort?.ready === undefined) { return this.#native?.inspect() ?? {}; }
    return { assetPath: cohort.ready.asset.path, descriptor: cohort.ready.asset.descriptor,
      pid: cohort.ready.observed.pid, device: cohort.ready.asset.device, inode: cohort.ready.asset.inode,
      nativeBinding: cohort.binding, acquired: true, released: cohort.disposition?.assetReleased === true };
  }
  invoke = async (_context: unknown, call: DocumentCall): Promise<string> => {
    const native = this.#native; assert.ok(native);
    const hold = async (invocationId?: string): Promise<void> => {
      if (call.hold === undefined) { return; }
      assert.equal(this.#owners.gates.has(call.hold), false);
      const gate = Promise.withResolvers<void>(); this.#owners.gates.set(call.hold, gate);
      this.#owners.emit({ type: "invoke-held", name: call.hold, generation: this.#selection.generation,
        acquisitionId: this.#acquisition.acquisitionId, ...(invocationId === undefined ? {} : { invocationId }), ...this.#inspect() });
      await gate.promise;
      this.#owners.gates.delete(call.hold);
    };
    if (this.#cohort !== undefined) {
      const proxy = this.#owners.cohorts; const installed = this.#owners.config.installed; assert.ok(proxy && installed);
      assert.ok(this.#cohort.ready, "cohort.unprepared-generation");
      return invokeCohortDocument({ proxy, identity: { key: this.#cohort.key, binding: this.#cohort.binding },
        document: readDocument(installed.document), receive: hold });
    }
    // The guard wraps the actual held downstream Promise. Disable closes fresh
    // admission, not this already-admitted read-only generation's authority.
    return native.invoke(hold);
  };
  async #resolveReservation(): Promise<boolean> {
    if (this.#reservation === "none") { return false; }
    if (this.#reservation === "unknown") {
      const inventory = await this.#owners.authority.installedState();
      const found = inventory.acquisitions.find(item => item.acquisitionId === this.#acquisition.acquisitionId);
      assert.ok(found, "installed.unresolved-original-acquisition");
      for (const [key, value] of Object.entries(this.#acquisition)) { assert.deepEqual(Reflect.get(found, key), value); }
      this.#reservation = "accepted";
    }
    return true;
  }
  async #resolveNativeBinding(): Promise<void> {
    const claim = this.#cohort;
    if (claim?.bindingState !== "unknown") { return; }
    const inventory = await this.#owners.authority.installedState();
    const found = inventory.acquisitions.find(item => item.acquisitionId === claim.key.acquisitionId);
    assert.ok(found, "cohort.original-acquisition-missing");
    // Absence is not noncommit. Only the exact bound row resolves uncertainty.
    assert.deepEqual(found.nativeBinding, claim.binding, "cohort.original-binding-unknown");
    assert.equal(found.ownerEpoch, claim.key.ownerEpoch);
    claim.bindingState = "bound"; await this.#owners.authority.reconcileVisibility();
  }
  async #disposeVerification(): Promise<{ readonly disposition: AcquisitionCleanup; readonly failures: readonly unknown[] }> {
    const native = this.#native;
    const report = await native?.close() ?? complete; const actual = native?.inspect();
    const assetReleased = actual === undefined || !actual.acquired || actual.released;
    const stagingCleared = actual?.stagingDebt === undefined;
    let directoryFailure: unknown;
    if (report.complete && assetReleased && stagingCleared && this.#directory) {
      try { await rmdir(dirname(this.#acquisition.path)); this.#directory = false; }
      catch (cause) { directoryFailure = cause; }
    }
    const disposition: AcquisitionCleanup = { complete: report.complete && assetReleased && stagingCleared && !this.#directory,
      settled: report.settled, assetReleased, stagingCleared,
      ...(actual?.stagingDebt === undefined ? {} : { stagingDebt: { path: actual.stagingDebt,
        reason: failureText(this.#verificationFailure ?? "installed.verification-staging-retained") } }) };
    return { disposition, failures: [...(directoryFailure === undefined ? [] : [directoryFailure]), ...report.debts] };
  }
  async #disposeNative(): Promise<{ readonly disposition: AcquisitionCleanup; readonly failures: readonly unknown[] }> {
    const verification = await this.#disposeVerification(); const claim = this.#cohort;
    if (claim === undefined) { return verification; }
    await this.#resolveNativeBinding();
    const proxy = this.#owners.cohorts; assert.ok(proxy);
    const native = await proxy.stop({ key: claim.key, binding: claim.binding }); claim.disposition = native;
    const disposed = nativeDispositionComplete(native);
    if (claim.bindingState !== "bound") {
      assert.ok(native.neverLaunched && disposed, "cohort.unbound-physical-custody");
      return verification;
    }
    return { disposition: { ...verification.disposition, complete: verification.disposition.complete && disposed,
      settled: verification.disposition.settled && native.captureSettled,
      assetReleased: verification.disposition.assetReleased && native.assetReleased,
      stagingCleared: verification.disposition.stagingCleared && native.stagingCleared, native }, failures: verification.failures };
  }
  async #cleanup(): Promise<void> {
    if (!await this.#resolveReservation()) { return; }
    if (this.#cohort === undefined && this.#retainFirstClose && this.#native?.inspect().descriptor !== undefined) {
      this.#retainFirstClose = false;
      const retained: AcquisitionCleanup = { complete: false, settled: true, assetReleased: false, stagingCleared: true };
      requireAcquisition(await this.#owners.authority.cleanupAcquisition(this.#acquisition.acquisitionId, retained));
      throw new Error("explicitly-retained-installed-asset: " + this.#acquisition.path);
    }
    const { disposition, failures } = await this.#disposeNative();
    requireAcquisition(await this.#owners.authority.cleanupAcquisition(this.#acquisition.acquisitionId, disposition));
    if (!disposition.complete) {
      throw new AggregateError(failures, "installed-original-cleanup-incomplete: " + this.#acquisition.path);
    }
  }
  observationProbe = (): void => { assert.ok(this.#native && this.#cohort === undefined); this.#native.probe(); };
  release = (): Promise<CleanupReport> => this.#scope.control.close();
  preEffectCapacityRefusal(): "acquisition-capacity" | "history-capacity" | undefined {
    return this.#reservation === "none" && !this.#directory && this.#native === undefined ? this.#preEffectCapacityRefusal : undefined;
  }
}

export type BootstrapResult = { readonly status: "ready"; readonly owner: InstalledGeneration }
  | { readonly status: "refused"; readonly reason: "acquisition-capacity" | "history-capacity" };

/** Purpose-specific signed document Host policy over the same canonical authority. */
export function installedDocuments(owners: Owners) {
  const config = owners.config.installed; assert.ok(config);
  const loader = createFiniteArtifactLoader({ ...defaultLoaderLimits, evaluations: 16, assetCopies: 64, assetCopyBytes: 128 * 1024 });
  const pluginBindings = config.pluginCatalog === undefined ? undefined : new Map<string, NativeOwner>();
  if (pluginBindings !== undefined) { assert.notEqual(owners.config.processCohort, true, "installed.plugin-direct-profile"); }
  const generationOwners: Owners = { ...owners, ...(pluginBindings === undefined ? {} : { pluginBindings }) };
  let planner: PluginPlanner | undefined; let creating: Promise<PluginPlanner> | undefined;
  const plugins = (): Promise<PluginPlanner> => {
    assert.ok(config.pluginCatalog);
    creating ??= createPluginPlanner(config.pluginCatalog).then(value => { planner = value; return value; }); return creating;
  };
  const environment: ArtifactEnvironment = { ...config, loader, ...(pluginBindings === undefined ? {} : { plugins }) };
  const observerHolds = new Map<string, string>();
  const observerFactories: string[] = [];
  const witness: PluginWitness = { modules: [], decorated: [], validated: [], observed: [], observerCompleted: [], observerFactories,
    observerWork: async (tag, _event) => {
      const name = observerHolds.get(tag); if (name === undefined) { return; }
      assert.equal(owners.gates.has(name), false);
      const gate = Promise.withResolvers<void>(); owners.gates.set(name, gate);
      owners.emit({ type: "observer-work-held", name, generation: tag });
      try { await gate.promise; } finally { owners.gates.delete(name); }
    } };
  if (pluginBindings !== undefined) { Object.defineProperty(globalThis, "__lmuSignedFormatEvaluation", { value: witness, configurable: true }); }
  // Only cold/startup owners outside LMU custody live here; SQL bounds their
  // original acquisition IDs. Failed cleanup never drops its concrete owner.
  const coldOwners = new Map<string, InstalledGeneration>();
  function acquisition(installation: InstallationSelection, purpose: AcquisitionSelection["purpose"],
    commandId: string | null, acquisitionId = historyId(owners.authority.inspect(), "acq-" + randomUUID())): AcquisitionSelection {
    return { acquisitionId, purpose, commandId, artifactId: installation.artifactId, sourceId: installation.sourceId,
      generation: installation.generation, path: join(owners.config.directory, encodeURIComponent(acquisitionId), "note.txt") };
  }
  async function byGeneration(generation: string): Promise<InstallationRecord> {
    const state = await owners.authority.installedState();
    const selected = state.installations.find(item => item.generation === generation && !item.removed);
    assert.ok(selected, "installed.generation-not-installed"); return selected;
  }
  async function bootstrap(): Promise<BootstrapResult> {
    const state = owners.authority.inspect(); let inventory = await owners.authority.installedState();
    if (owners.cohorts !== undefined) {
      for (const prior of inventory.acquisitions.filter(item => item.ownerEpoch !== state.ownerEpoch && item.disposition !== "disposed")) {
        assert.ok(prior.nativeBinding !== null, "cohort.prior-host-verification-unresolved");
        const identity = { key: { domainId: state.domainId, ownerEpoch: prior.ownerEpoch,
          acquisitionId: prior.acquisitionId, generation: prior.generation }, binding: prior.nativeBinding };
        const known = await owners.cohorts.request({ action: "lookup", ...identity });
        assert.ok(known.status === "observed", "cohort.prior-native-owner-unknown");
        const native = await owners.cohorts.stop(identity);
        assert.equal(nativeDispositionComplete(native), true, "cohort.prior-native-custody-unresolved");
        requireAcquisition(await owners.authority.recoverNativeCleanup(prior.ownerEpoch, prior.acquisitionId, prior.nativeBinding,
          { complete: true, settled: true, assetReleased: true, stagingCleared: true, native }));
      }
      inventory = await owners.authority.installedState();
    }
    if (inventory.acquisitions.some(item => item.ownerEpoch !== state.ownerEpoch && item.disposition !== "disposed")) {
      throw new Error("installed.bootstrap-retained-acquisition");
    }
    const selected = await byGeneration(state.head.generationId);
    assert.equal(selected.sourceId, state.currentSource, "installed.bootstrap-current-source");
    const original = acquisition(selected, "bootstrap", null);
    const owner = new InstalledGeneration(generationOwners, environment, selected, { acquisition: original, baseline: state,
      retainFirstClose: owners.config.incompleteInitialRelease === true,
      ...(selected.description.planning === undefined ? {} : { planning: selected.description.planning }) });
    assert.ok(coldOwners.size < 64); coldOwners.set(original.acquisitionId, owner);
    try { await owner.prepare(); coldOwners.delete(original.acquisitionId); return { status: "ready", owner }; }
    catch (cause) {
      const [cleanup] = await Promise.allSettled([owner.release()]);
      if (cleanup.status === "rejected" || !cleanup.value.complete) {
        throw new AggregateError([cause, ...(cleanup.status === "rejected" ? [cleanup.reason] : cleanup.value.debts)],
          "installed bootstrap failed with retained custody", { cause });
      }
      coldOwners.delete(original.acquisitionId);
      const refusal = owner.preEffectCapacityRefusal();
      if (refusal !== undefined && cleanup.value.settled) { return { status: "refused", reason: refusal }; }
      throw cause;
    }
  }
  async function publication(generation: string): Promise<PublicationInstallation> {
    const installation = await byGeneration(generation); const acquisitionId = historyId(owners.authority.inspect(), "acq-" + randomUUID());
    return { sourceId: installation.sourceId, acquisitionId };
  }
  function preparation(request: PublicationRequest) {
    const scope = createScope({ name: "installed-original-preparation" });
    let owner: InstalledGeneration | undefined;
    scope.resources.use({ [Symbol.asyncDispose]: async () => {
      const report = await owner?.release() ?? complete;
      if (!report.complete) { throw new AggregateError(report.debts, "installed.preparation-cleanup-incomplete"); }
    } }, "generation-custody");
    return { prepare: () => scope.resources.setup({ name: "durable-selection", setup: async () => {
      await owners.authority.prepare(request);
      const intent = await owners.authority.findIntent(request.attemptId);
      assert.ok(intent); assert.deepEqual(parseRequest(intent["request"]), request);
      const binding = parsePublicationInstallation(intent["binding"]);
      const inventory = await owners.authority.installedState();
      const selected = inventory.installations.find(item => item.sourceId === binding.sourceId && !item.removed);
      assert.ok(selected, "installed.original-source-missing"); assert.equal(selected.generation, request.candidate.generationId);
      assert.ok(!scope.resources.signal.aborted && owners.accepting(), "installed.owner-closed");
      assert.deepEqual(owners.authority.read(), { domainId: request.domainId, head: request.expectedHead, basis: request.basis });
      owner = new InstalledGeneration(generationOwners, environment, selected, {
        acquisition: acquisition(selected, "prepare", request.attemptId, binding.acquisitionId),
        baseline: { head: request.expectedHead, basis: request.basis }, retainFirstClose: false, admissionSignal: scope.resources.signal,
        ...(selected.description.planning === undefined ? {} : { planning: selected.description.planning }) });
      await owner.prepare(); return { invoke: owner.invoke,
        ...(pluginBindings === undefined ? {} : { observationProbe: owner.observationProbe }) };
    }, cleanup: () => {} }), close: () => scope.control.close() };
  }
  async function manage(request: ManagementRequest): Promise<ManagementResult> {
    const admission = await owners.authority.manage(request);
    if (admission.status === "replayed") { return admission.receipt ?? admission; }
    if (request.action !== "install" || admission.status !== "accepted") { return admission; }
    const selected = acquisition(request.installation, "install", request.attemptId);
    const owner = new InstalledGeneration(generationOwners, environment, request.installation, { acquisition: selected,
      baseline: { head: request.expectedHead, basis: request.basis }, retainFirstClose: false });
    assert.ok(coldOwners.size < 64); coldOwners.set(selected.acquisitionId, owner);
    let description: ArtifactDescription | undefined; let failure: string | undefined;
    try { description = await owner.verify(); }
    catch (cause) { failure = failureText(cause); }
    try {
      const cleanup = await owner.release();
      if (cleanup.complete) { coldOwners.delete(selected.acquisitionId); }
      else { failure ??= "installed.verification-cleanup-incomplete"; }
    } catch (cause) { failure ??= failureText(cause); }
    return await owners.authority.finalizeInstall(request, selected.acquisitionId,
      description !== undefined && failure === undefined ? { status: "verified", description }
        : { status: "failed", reason: failure ?? "installed.verification-failed" });
  }
  async function closeCold(): Promise<CleanupReport> {
    const reports: CleanupReport[] = [];
    for (const [id, owner] of coldOwners) {
      const report = await owner.release(); reports.push(report);
      if (report.complete) { coldOwners.delete(id); }
    }
    return { complete: reports.every(report => report.complete), settled: reports.every(report => report.settled),
      debts: reports.flatMap(report => report.debts) };
  }
  return { bootstrap, publication, preparation, manage, closeCold,
    observer: (generation: string, hold?: string): ((event: Observation) => void | Promise<void>) | undefined => {
      const selected = pluginBindings?.get(generation)?.observer();
      if (selected === undefined) { return undefined; }
      if (hold === undefined) { observerHolds.delete(selected.tag); } else { observerHolds.set(selected.tag, hold); }
      return selected.receive;
    },
    inspect: async () => ({ state: await owners.authority.installedState(), evaluations: artifactEvaluationCount(), loader: loader.inspect(),
      ...(pluginBindings === undefined ? {} : { plugins: { calls: planner?.calls() ?? 0, modules: [...witness.modules],
        decorated: [...witness.decorated], validated: [...witness.validated], observed: structuredClone(witness.observed),
        observerCompleted: [...witness.observerCompleted], observerFactories: [...observerFactories] } }) }) };

}
