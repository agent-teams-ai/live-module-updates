import type { AdoptionProbe } from "../application/ports/adoption.ts";
import type { CompatibilityPort, PreparationPort } from "../application/ports/preparation.ts";
import type { CleanupReport } from "../application/ports/lifetime.ts";
import { captureCleanupReport, InvalidCleanupReportError } from "../application/update-operation.ts";
import { copyUpdateRequest, type CandidateDescription, type CloseSnapshot, type RuntimeSnapshot, type UpdateHandle, type UpdateLimits, type UpdateRequest, type StartUpdateResult } from "../application/models.ts";
import type { AuthoritySession } from "../application/durable/session.ts";
import { captureCustody, durablePreparation } from "../application/durable/preparation.ts";
import { basis, intentFor, intentRevision } from "../application/durable/state.ts";
import type {
  HostCloseResult, HostSnapshot, OriginalLookup,
} from "../application/durable/contract.ts";
import { createRuntimeParts, type UpdateRuntime } from "./create-update-runtime.ts";

export interface HostAttachOptions<Args extends readonly unknown[], Result> {
  readonly preparation: PreparationPort<Args, Result>;
  readonly compatibility: CompatibilityPort;
  readonly limits: UpdateLimits;
  readonly adoption?: AdoptionProbe<Args, Result>;
}

export type HostAttachment<Args extends readonly unknown[], Result> =
  | { readonly status: "disabled" }
  | { readonly status: "attached"; readonly runtime: UpdateRuntime<Args, Result> };

export interface HostSessionContract {
  readonly inspect: () => HostSnapshot;
  /** Capture one immutable new update intent for the explicit recent-history profile. */
  readonly createIntent: (candidate: Omit<CandidateDescription, "generationId">) => UpdateRequest;
  readonly attach: <Args extends readonly unknown[], Result>(options: HostAttachOptions<Args, Result>) => Promise<HostAttachment<Args, Result>>;
  readonly original: (attemptId: string) => Promise<OriginalLookup>;
  /** Joins actual authority calls, reconciles original publications and fences delayed old writes. */
  readonly reconcile: () => Promise<HostSnapshot>;
  readonly setEnabled: (enabled: boolean) => Promise<"applied" | "unknown">;
  readonly invalidateBasis: () => Promise<"applied" | "unknown">;
  readonly close: () => Promise<HostCloseResult>;
  readonly retryCleanup: () => Promise<HostCloseResult>;
}

interface RuntimeOwner {
  readonly close: () => Promise<CloseSnapshot>;
  readonly inspect: () => RuntimeSnapshot;
  readonly retryCleanup: () => Promise<RuntimeSnapshot>;
}
interface BootstrapOwner {
  readonly close: () => Promise<CleanupReport>;
  flight?: Promise<CleanupReport>;
  latest?: CleanupReport;
  pending: boolean;
  retryable: boolean;
}

export class HostSession implements HostSessionContract {
  readonly #authority: AuthoritySession;
  readonly #released: () => void;
  readonly #handles = new Map<string, UpdateHandle>();
  #runtime: RuntimeOwner | undefined;
  #bootstrap: BootstrapOwner | undefined;
  #attaching: Promise<void> | undefined;
  #attachmentStarted = false;
  #closing = false;
  #closed = false;
  #closeFlight: Promise<HostCloseResult> | undefined;

  constructor(authority: AuthoritySession, released: () => void) { this.#authority = authority; this.#released = released; }
  inspect = (): HostSnapshot => {
    const state = this.#authority.inspect();
    return { ...state, serving: state.serving && this.#runtime !== undefined && !this.#runtime.inspect().closed };
  };
  createIntent = (description: Omit<CandidateDescription, "generationId">): UpdateRequest => {
    this.#authority.read();
    return intentFor(this.#authority.current(), description);
  };
  original = (attemptId: string): Promise<OriginalLookup> => {
    if (this.#closing) { return Promise.reject(new Error("This Host no longer admits history observers")); }
    return this.#authority.original(attemptId);
  };

  attach = <Args extends readonly unknown[], Result>(options: HostAttachOptions<Args, Result>): Promise<HostAttachment<Args, Result>> => {
    if (this.#closing || this.#attachmentStarted || this.#authority.inspect().sealed) {
      return Promise.reject(new Error("This Host cannot attach another runtime"));
    }
    if (!this.#authority.current().enabled) { return Promise.resolve({ status: "disabled" }); }
    this.#attachmentStarted = true;
    // Reserve settlement before a synchronous preparation callback can reenter close().
    const settled = Promise.withResolvers<void>();
    this.#attaching = settled.promise;
    const flight = this.#attach(options);
    void flight.then(() => { settled.resolve(); return null; }, () => { settled.resolve(); return null; });
    return flight;
  };

  async #attach<Args extends readonly unknown[], Result>(options: HostAttachOptions<Args, Result>): Promise<HostAttachment<Args, Result>> {
    const preparation = { open: options.preparation.open.bind(options.preparation) };
    const compatibility = { check: options.compatibility.check.bind(options.compatibility) };
    const limits = { ...options.limits }; const adoption = options.adoption;
    const state = this.#authority.current();
    const recent = state.schemaVersion === 2;
    const baseline = { domainId: state.domainId, head: { ...state.head }, basis: basis(state) };
    try {
      if (recent && limits.maxAttempts < 2) { throw new Error("Recent history requires at least two runtime attempt slots"); }
      if (compatibility.check({ candidate: state.candidate, current: baseline }).status !== "compatible") {
        throw new Error("The committed initial candidate is not compatible with the current Host");
      }
      this.#assertAttachmentOpen();
      const owner = captureCustody(preparation, { domainId: state.domainId,
        request: { attemptId: "reconstruct/" + state.epoch, candidate: state.candidate }, baseline });
      this.#bootstrap = { close: owner.close, pending: false, retryable: true };
      this.#assertAttachmentOpen();
      const prepared = await owner.prepare();
      const invoke = prepared.invoke;
      if (typeof invoke !== "function") { throw new TypeError("Reconstruction must return a callable prepared entry"); }
      this.#assertAttachmentOpen();
      const current = this.#authority.current();
      const currentBaseline = { domainId: current.domainId, head: { ...current.head }, basis: basis(current) };
      if (JSON.stringify(current.candidate) !== JSON.stringify(state.candidate)
        || JSON.stringify(current.head) !== JSON.stringify(state.head)
        || compatibility.check({ candidate: current.candidate, current: currentBaseline }).status !== "compatible") {
        throw new Error("The committed candidate became incompatible during reconstruction");
      }
      this.#authority.admit();
      const { runtime, compact } = createRuntimeParts({ domainId: state.domainId, authority: this.#authority,
        initial: { candidate: state.candidate, invoke: invoke.bind(prepared), release: owner.close },
        preparation: durablePreparation(this.#authority, preparation, !recent), compatibility, limits,
        ...(adoption === undefined ? {} : { adoption }) }, recent ? async context => {
          // Reserve even a later incompatible or failed planning attempt.
          await this.#authority.reserve({ domainId: context.domainId, ...context.request,
            expectedHead: context.baseline.head, basis: context.baseline.basis });
          // The reservation was already admitted and is drained by the Host;
          // do not start a fresh admission read after either close has begun.
          if (this.#closing || runtime.inspect().closed) { throw new Error("The Host closed during update reservation"); }
          const afterReserve = this.#authority.read();
          if (afterReserve.basis !== context.baseline.basis || JSON.stringify(afterReserve.head) !== JSON.stringify(context.baseline.head)) {
            throw new Error("The original intent basis changed before preparation");
          }
        } : undefined);
      this.#runtime = runtime; this.#bootstrap = undefined;
      const exposed = this.#exposeRuntime(runtime, compact, recent);
      return { status: "attached", runtime: exposed };
    } catch (cause) {
      this.#authority.seal(); this.#closing = true;
      await this.#closeBootstrap(false);
      throw new Error("Committed generation reconstruction or attachment failed", { cause });
    }
  }

  #assertAttachmentOpen(): void {
    // Callbacks and awaits can reenter close(); inspect the live value each time.
    if (this.#closing) { throw new Error("The Host closed during reconstruction"); }
  }

  #exposeRuntime<Args extends readonly unknown[], Result>(runtime: UpdateRuntime<Args, Result>,
    compact: (current: string) => readonly string[] | undefined, recent: boolean): UpdateRuntime<Args, Result> {
    return Object.freeze({ ...runtime, startUpdate: (input: UpdateRequest): StartUpdateResult => {
        let request = input;
        if (recent) {
          try {
            const captured = copyUpdateRequest(input);
            if (!captured) { return { status: "refused", reason: "invalid-request" }; }
            request = captured;
          } catch { return { status: "refused", reason: "invalid-request" }; }
          // Let the original ordinary handle enforce exact same-payload replay.
          if (!this.#handles.has(request.attemptId)) {
            if (this.#closing || runtime.inspect().closed) { return { status: "refused", reason: "closed" }; }
            try { this.#authority.read(); }
            catch { return { status: "refused", reason: "authority-unavailable" }; }
            const current = this.#authority.current();
            if (intentRevision(current, request) !== current.revision) { return { status: "refused", reason: "stale-intent" }; }
            if (current.originals.some(original => original.disposition === "reserved")) {
              return { status: "refused", reason: "update-in-progress" };
            }
            const removed = compact(current.head.generationId);
            if (removed === undefined) { return { status: "refused", reason: "update-in-progress" }; }
            for (const id of removed) { this.#handles.delete(id); }
          }
        }
        const result = runtime.startUpdate(request);
        if (result.status !== "refused") { this.#handles.set(result.handle.attemptId, result.handle); }
        return result;
    } });
  }

  async #closeBootstrap(retry: boolean): Promise<boolean> {
    const owner = this.#bootstrap;
    if (!owner) { return true; }
    if (!owner.flight || (retry && !owner.pending && owner.retryable && owner.latest?.complete !== true)) {
      owner.pending = true;
      owner.flight = Promise.resolve().then(owner.close).then(captureCleanupReport).catch((cause: unknown): CleanupReport => {
        owner.retryable = !(cause instanceof InvalidCleanupReportError);
        return { complete: false, settled: owner.retryable, debts: [cause] };
      }).then(report => { owner.pending = false; owner.latest = report; return report; });
    }
    const result = await owner.flight;
    if (result.complete) { this.#bootstrap = undefined; }
    return result.complete;
  }

  #assertControl(): void {
    if (this.#closing || (this.#attachmentStarted && !this.#runtime)) { throw new Error("Host control is unavailable during attachment or close"); }
  }
  setEnabled = (enabled: boolean): Promise<"applied" | "unknown"> => {
    this.#assertControl();
    if (typeof enabled !== "boolean") { return Promise.reject(new TypeError("enabled must be boolean")); }
    return this.#authority.control(enabled);
  };
  invalidateBasis = (): Promise<"applied" | "unknown"> => { this.#assertControl(); return this.#authority.control(); };

  async #reconcileHandles(): Promise<void> {
    for (const handle of this.#handles.values()) {
      if (handle.inspect().publication.status === "unknown") { await handle.reconcile(); }
    }
  }
  reconcile = async (): Promise<HostSnapshot> => {
    this.#assertControl();
    await this.#authority.recover(); await this.#reconcileHandles();
    return this.inspect();
  };

  #closeResult(bootstrapReleased: boolean): HostCloseResult {
    const state = this.inspect();
    return { complete: this.#closed, runtimeReleased: this.#runtime?.inspect().ownershipReleased ?? true, bootstrapReleased,
      pendingCalls: state.pendingCalls, uncertainMutations: state.uncertainMutations };
  }
  close = (): Promise<HostCloseResult> => {
    this.#closing = true; this.#authority.seal();
    if (this.#closeFlight) { return this.#closeFlight; }
    const flight = this.#close(); this.#closeFlight = flight;
    void flight.then(() => { this.#closeFlight = undefined; return; }, () => { this.#closeFlight = undefined; return; });
    return flight;
  };

  async #close(): Promise<HostCloseResult> {
    if (this.#closed) { return this.#closeResult(true); }
    await this.#attaching;
    // Seal first, but do not await this promise before recovering unknown publication: it retains that custody.
    const runtimeClosing = this.#runtime?.close();
    await this.#authority.join();
    try {
      if (this.inspect().uncertainMutations > 0) { await this.#authority.recover(); }
      await this.#reconcileHandles();
    } catch { return this.#closeResult(await this.#closeBootstrap(false)); }
    if ([...this.#handles.values()].some(handle => handle.inspect().publication.status === "unknown")) {
      return this.#closeResult(await this.#closeBootstrap(false));
    }
    await runtimeClosing;
    const bootstrapReleased = await this.#closeBootstrap(false);
    if (!bootstrapReleased || this.#runtime?.inspect().ownershipReleased === false) { return this.#closeResult(bootstrapReleased); }
    try {
      await this.#authority.recover(); await this.#authority.release(); await this.#authority.join();
      await this.#authority.releaseClaim(); this.#closed = true; this.#released();
    } catch { return this.#closeResult(bootstrapReleased); }
    return this.#closeResult(bootstrapReleased);
  }

  retryCleanup = async (): Promise<HostCloseResult> => {
    if (!this.#closing) { throw new Error("Close the Host before retrying its cleanup"); }
    await this.#attaching;
    await this.#runtime?.retryCleanup(); await this.#closeBootstrap(true);
    return await this.close();
  };
}
