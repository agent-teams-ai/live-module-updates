import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { closeSync, fstatSync, openSync, readSync } from "node:fs";
import { mkdir, rmdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { CleanupReport, PublicationRequest } from "../../../src/index.ts";
import { createScope } from "@get-modular/resources";
import { artifactEvaluationCount, openArtifactGeneration,
  type ArtifactDescription, type ArtifactEnvironment } from "./artifact-generation.ts";
import { createFiniteArtifactLoader, defaultLoaderLimits } from "./artifact-loader.ts";
import { PostgresAuthority } from "./authority.ts";
import { parsePublicationInstallation, type AcquisitionCleanup, type AcquisitionResult, type AcquisitionSelection,
  type InstallationRecord, type InstallationSelection, type ManagementRequest, type ManagementResult,
  type PublicationInstallation } from "./installed-contract.ts";
import { parseRequest, record, string, type DocumentCall, type Emit, type HostConfig } from "./protocol.ts";

export { parseManagement as parseManagementRequest } from "./installed-contract.ts";

const complete: CleanupReport = { complete: true, settled: true, debts: [] };
type NativeOwner = ReturnType<typeof openArtifactGeneration>;
interface Baseline { readonly head: PublicationRequest["expectedHead"]; readonly basis: string }
interface Owners {
  readonly config: HostConfig; readonly authority: PostgresAuthority; readonly emit: Emit;
  readonly gates: Map<string, PromiseWithResolvers<void>>; readonly accepting: () => boolean;
}
interface GenerationOptions {
  readonly acquisition: AcquisitionSelection; readonly baseline: Baseline;
  readonly retainFirstClose: boolean; readonly admissionSignal?: AbortSignal;
}
function requireAcquisition(result: AcquisitionResult): void {
  assert.ok(result.status === "accepted" || result.status === "replayed", "installed.acquisition-not-admitted: " + result.status);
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
  #native: NativeOwner | undefined;
  #reservation: "none" | "unknown" | "accepted" = "none";
  #directory = false;
  #retainFirstClose: boolean;
  #verification: Promise<ArtifactDescription> | undefined;
  #preparation: Promise<void> | undefined;
  #verificationFailure: unknown;
  #preEffectCapacityRefused = false;
  constructor(owners: Owners, environment: ArtifactEnvironment, installation: InstallationSelection, options: GenerationOptions) {
    this.#owners = owners; this.#environment = environment; this.#selection = installation;
    this.#acquisition = options.acquisition; this.#baseline = options.baseline; this.#retainFirstClose = options.retainFirstClose;
    this.#admissionSignal = options.admissionSignal;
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
          this.#preEffectCapacityRefused = admitted.reason === "acquisition-capacity";
        }
        requireAcquisition(admitted); this.#reservation = "accepted"; this.#requireOpen();
        await mkdir(dirname(this.#acquisition.path), { mode: 0o700 }); this.#directory = true; this.#requireOpen();
        this.#native = openArtifactGeneration({ environment: this.#environment, reference: this.#selection.reference,
          assetPath: this.#acquisition.path, authorize: this.current });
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
      await this.#native.prepare({ read: () => readDocument(installed.document) });
      this.#requireOpen();
      this.#owners.emit({ type: "installed-asset", generation: this.#selection.generation,
        acquisitionId: this.#acquisition.acquisitionId, ...this.#native.inspect() });
      if (this.#acquisition.purpose === "prepare" && this.#owners.config.failInstalledPreparation === true) {
        throw new Error("installed.preparation-after-asset-failure");
      }
    }, cleanup: () => {} });
    return this.#preparation;
  }
  invoke = async (_context: unknown, call: DocumentCall): Promise<string> => {
    const native = this.#native; assert.ok(native);
    if (call.hold !== undefined) {
      assert.equal(this.#owners.gates.has(call.hold), false);
      const gate = Promise.withResolvers<void>(); this.#owners.gates.set(call.hold, gate);
      this.#owners.emit({ type: "invoke-held", name: call.hold, generation: this.#selection.generation,
        acquisitionId: this.#acquisition.acquisitionId, ...native.inspect() });
      await gate.promise;
      this.#owners.gates.delete(call.hold);
    }
    // The existing LMU admission retains the original read-only generation.
    return native.invoke();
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
  async #disposeNative(): Promise<{ readonly disposition: AcquisitionCleanup; readonly failures: readonly unknown[] }> {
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
  async #cleanup(): Promise<void> {
    if (!await this.#resolveReservation()) { return; }
    if (this.#retainFirstClose && this.#native?.inspect().descriptor !== undefined) {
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
  release = (): Promise<CleanupReport> => this.#scope.control.close();
  preEffectCapacityRefused(): boolean {
    return this.#preEffectCapacityRefused && this.#reservation === "none" && !this.#directory && this.#native === undefined;
  }
}

export type BootstrapResult = { readonly status: "ready"; readonly owner: InstalledGeneration }
  | { readonly status: "refused"; readonly reason: "acquisition-capacity" };

/** Purpose-specific signed document Host policy over the same canonical authority. */
export function installedDocuments(owners: Owners) {
  const config = owners.config.installed; assert.ok(config);
  const loader = createFiniteArtifactLoader({ ...defaultLoaderLimits, evaluations: 16, assetCopies: 64, assetCopyBytes: 128 * 1024 });
  const environment: ArtifactEnvironment = { ...config, loader };
  // Only cold/startup owners outside LMU custody live here; SQL bounds their
  // original acquisition IDs. Failed cleanup never drops its concrete owner.
  const coldOwners = new Map<string, InstalledGeneration>();
  function acquisition(installation: InstallationSelection, purpose: AcquisitionSelection["purpose"],
    commandId: string | null, acquisitionId = "acq-" + randomUUID()): AcquisitionSelection {
    return { acquisitionId, purpose, commandId, artifactId: installation.artifactId, sourceId: installation.sourceId,
      generation: installation.generation, path: join(owners.config.directory, acquisitionId, "note.txt") };
  }
  async function byGeneration(generation: string): Promise<InstallationRecord> {
    const state = await owners.authority.installedState();
    const selected = state.installations.find(item => item.generation === generation && !item.removed);
    assert.ok(selected, "installed.generation-not-installed"); return selected;
  }
  async function bootstrap(): Promise<BootstrapResult> {
    const state = owners.authority.inspect(); const inventory = await owners.authority.installedState();
    if (inventory.acquisitions.some(item => item.ownerEpoch !== state.ownerEpoch && item.disposition !== "disposed")) {
      throw new Error("installed.bootstrap-retained-acquisition");
    }
    const selected = await byGeneration(state.head.generationId);
    assert.equal(selected.sourceId, state.currentSource, "installed.bootstrap-current-source");
    const original = acquisition(selected, "bootstrap", null);
    const owner = new InstalledGeneration(owners, environment, selected, { acquisition: original, baseline: state,
      retainFirstClose: owners.config.incompleteInitialRelease === true });
    assert.ok(coldOwners.size < 64); coldOwners.set(original.acquisitionId, owner);
    try { await owner.prepare(); coldOwners.delete(original.acquisitionId); return { status: "ready", owner }; }
    catch (cause) {
      const [cleanup] = await Promise.allSettled([owner.release()]);
      if (cleanup.status === "rejected" || !cleanup.value.complete) {
        throw new AggregateError([cause, ...(cleanup.status === "rejected" ? [cleanup.reason] : cleanup.value.debts)],
          "installed bootstrap failed with retained custody", { cause });
      }
      coldOwners.delete(original.acquisitionId);
      if (owner.preEffectCapacityRefused() && cleanup.value.settled) { return { status: "refused", reason: "acquisition-capacity" }; }
      throw cause;
    }
  }
  async function publication(generation: string): Promise<PublicationInstallation> {
    const installation = await byGeneration(generation); const acquisitionId = "acq-" + randomUUID();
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
      owner = new InstalledGeneration(owners, environment, selected, {
        acquisition: acquisition(selected, "prepare", request.attemptId, binding.acquisitionId),
        baseline: { head: request.expectedHead, basis: request.basis }, retainFirstClose: false, admissionSignal: scope.resources.signal });
      await owner.prepare(); return { invoke: owner.invoke };
    }, cleanup: () => {} }), close: () => scope.control.close() };
  }
  async function manage(request: ManagementRequest): Promise<ManagementResult> {
    const admission = await owners.authority.manage(request);
    if (admission.status === "replayed") { return admission.receipt ?? admission; }
    if (request.action !== "install" || admission.status !== "accepted") { return admission; }
    const selected = acquisition(request.installation, "install", request.attemptId);
    const owner = new InstalledGeneration(owners, environment, request.installation, { acquisition: selected,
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
    inspect: async () => ({ state: await owners.authority.installedState(), evaluations: artifactEvaluationCount(), loader: loader.inspect() }) };
}
