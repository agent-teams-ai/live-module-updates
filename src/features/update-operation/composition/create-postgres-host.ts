import type { AdoptionProbe } from "../application/ports/adoption.ts";
import type { CompatibilityPort, PreparationPort } from "../application/ports/preparation.ts";
import type { CleanupReport } from "../application/ports/lifetime.ts";
import { captureCleanupReport, InvalidCleanupReportError } from "../application/update-operation.ts";
import type { CloseSnapshot, RuntimeSnapshot, UpdateHandle, UpdateLimits, UpdateRequest } from "../application/models.ts";
import { AuthorityDatabase, AuthorityOpenRefused } from "../adapters/postgres/storage.ts";
import { AuthoritySession } from "../adapters/postgres/session.ts";
import { claimProcessLock } from "../adapters/postgres/lock.ts";
import { captureCustody, durablePreparation } from "../adapters/postgres/preparation.ts";
import { basis, candidate, historyLimits, identifier } from "../adapters/postgres/state.ts";
import type {
  PostgresAuthorityConnection, PostgresDomainOptions, PostgresHostCloseResult, PostgresHostSnapshot, PostgresOriginalLookup,
} from "../adapters/postgres/contract.ts";
import { createUpdateRuntime, type UpdateRuntime } from "./create-update-runtime.ts";

export interface PostgresHostAttachOptions<Args extends readonly unknown[], Result> {
  readonly preparation: PreparationPort<Args, Result>;
  readonly compatibility: CompatibilityPort;
  readonly limits: UpdateLimits;
  readonly adoption?: AdoptionProbe<Args, Result>;
}

export type PostgresHostAttachment<Args extends readonly unknown[], Result> =
  | { readonly status: "disabled" }
  | { readonly status: "attached"; readonly runtime: UpdateRuntime<Args, Result> };

export interface PostgresHostSession {
  readonly inspect: () => PostgresHostSnapshot;
  readonly attach: <Args extends readonly unknown[], Result>(options: PostgresHostAttachOptions<Args, Result>) => Promise<PostgresHostAttachment<Args, Result>>;
  readonly original: (attemptId: string) => Promise<PostgresOriginalLookup>;
  /** Joins actual authority calls, reconciles original publications and fences delayed old writes. */
  readonly reconcile: () => Promise<PostgresHostSnapshot>;
  readonly setEnabled: (enabled: boolean) => Promise<"applied" | "unknown">;
  readonly invalidateBasis: () => Promise<"applied" | "unknown">;
  readonly close: () => Promise<PostgresHostCloseResult>;
  readonly retryCleanup: () => Promise<PostgresHostCloseResult>;
}

export interface PostgresAuthorityStore {
  readonly install: () => Promise<void>;
  readonly open: (options: PostgresDomainOptions) => Promise<PostgresHostSession>;
  readonly close: () => Promise<void>;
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

class HostSession implements PostgresHostSession {
  readonly #authority: AuthoritySession;
  readonly #released: () => void;
  readonly #handles = new Map<string, UpdateHandle>();
  #runtime: RuntimeOwner | undefined;
  #bootstrap: BootstrapOwner | undefined;
  #attaching: Promise<void> | undefined;
  #attachmentStarted = false;
  #closing = false;
  #closed = false;
  #closeFlight: Promise<PostgresHostCloseResult> | undefined;

  constructor(authority: AuthoritySession, released: () => void) { this.#authority = authority; this.#released = released; }
  inspect = (): PostgresHostSnapshot => {
    const state = this.#authority.inspect();
    return { ...state, serving: state.serving && this.#runtime !== undefined && !this.#runtime.inspect().closed };
  };
  original = (attemptId: string): Promise<PostgresOriginalLookup> => {
    if (this.#closing) { return Promise.reject(new Error("This Host no longer admits history observers")); }
    return this.#authority.original(attemptId);
  };

  attach = <Args extends readonly unknown[], Result>(options: PostgresHostAttachOptions<Args, Result>): Promise<PostgresHostAttachment<Args, Result>> => {
    if (this.#closing || this.#attachmentStarted) { return Promise.reject(new Error("This Host cannot attach another runtime")); }
    if (!this.#authority.current().enabled) { return Promise.resolve({ status: "disabled" }); }
    this.#attachmentStarted = true;
    const flight = this.#attach(options);
    this.#attaching = flight.then(() => { return; }, () => { return; });
    return flight;
  };

  async #attach<Args extends readonly unknown[], Result>(options: PostgresHostAttachOptions<Args, Result>): Promise<PostgresHostAttachment<Args, Result>> {
    const preparation = { open: options.preparation.open.bind(options.preparation) };
    const compatibility = { check: options.compatibility.check.bind(options.compatibility) };
    const limits = { ...options.limits }; const adoption = options.adoption;
    const state = this.#authority.current();
    const baseline = { domainId: state.domainId, head: { ...state.head }, basis: basis(state) };
    try {
      if (compatibility.check({ candidate: state.candidate, current: baseline }).status !== "compatible") {
        throw new Error("The committed initial candidate is not compatible with the current Host");
      }
      const owner = captureCustody(preparation, { domainId: state.domainId,
        request: { attemptId: "reconstruct/" + state.epoch, candidate: state.candidate }, baseline });
      this.#bootstrap = { close: owner.close, pending: false, retryable: true };
      const prepared = await owner.prepare();
      const invoke = prepared.invoke;
      if (typeof invoke !== "function") { throw new TypeError("Reconstruction must return a callable prepared entry"); }
      if (this.#closing) { throw new Error("The Host closed during reconstruction"); }
      const current = this.#authority.current();
      const currentBaseline = { domainId: current.domainId, head: { ...current.head }, basis: basis(current) };
      if (JSON.stringify(current.candidate) !== JSON.stringify(state.candidate)
        || JSON.stringify(current.head) !== JSON.stringify(state.head)
        || compatibility.check({ candidate: current.candidate, current: currentBaseline }).status !== "compatible") {
        throw new Error("The committed candidate became incompatible during reconstruction");
      }
      this.#authority.admit();
      const runtime = createUpdateRuntime({ domainId: state.domainId, authority: this.#authority,
        initial: { candidate: state.candidate, invoke: invoke.bind(prepared), release: owner.close },
        preparation: durablePreparation(this.#authority, preparation), compatibility, limits,
        ...(adoption === undefined ? {} : { adoption }) });
      this.#runtime = runtime; this.#bootstrap = undefined;
      const exposed: UpdateRuntime<Args, Result> = Object.freeze({ ...runtime, startUpdate: (input: UpdateRequest) => {
        const result = runtime.startUpdate(input);
        if (result.status !== "refused") { this.#handles.set(result.handle.attemptId, result.handle); }
        return result;
      } });
      return { status: "attached", runtime: exposed };
    } catch (cause) {
      this.#authority.seal(); this.#closing = true;
      await this.#closeBootstrap(false);
      throw new Error("Committed generation reconstruction or attachment failed", { cause });
    }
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
  reconcile = async (): Promise<PostgresHostSnapshot> => {
    this.#assertControl();
    await this.#authority.recover(); await this.#reconcileHandles();
    return this.inspect();
  };

  #closeResult(bootstrapReleased: boolean): PostgresHostCloseResult {
    const state = this.inspect();
    return { complete: this.#closed, runtimeReleased: this.#runtime?.inspect().ownershipReleased ?? true, bootstrapReleased,
      pendingCalls: state.pendingCalls, uncertainMutations: state.uncertainMutations };
  }
  close = (): Promise<PostgresHostCloseResult> => {
    this.#closing = true; this.#authority.seal();
    if (this.#closeFlight) { return this.#closeFlight; }
    const flight = this.#close(); this.#closeFlight = flight;
    void flight.then(() => { this.#closeFlight = undefined; return; }, () => { this.#closeFlight = undefined; return; });
    return flight;
  };

  async #close(): Promise<PostgresHostCloseResult> {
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
      this.#authority.releaseLockClaim(); this.#closed = true; this.#released();
    } catch { return this.#closeResult(bootstrapReleased); }
    return this.#closeResult(bootstrapReleased);
  }

  retryCleanup = async (): Promise<PostgresHostCloseResult> => {
    if (!this.#closing) { throw new Error("Close the Host before retrying its cleanup"); }
    await this.#attaching;
    await this.#runtime?.retryCleanup(); await this.#closeBootstrap(true);
    return await this.close();
  };
}

/** One optional pool and domain-session composition; the ordinary LMU operation stays the only updater. */
export async function openPostgresAuthorityStore(options: PostgresAuthorityConnection): Promise<PostgresAuthorityStore> {
  const database = await AuthorityDatabase.connect(options);
  const active = new Set<string>();
  const opening = new Map<string, { readonly binding: string; readonly claim: ReturnType<typeof claimProcessLock>;
    readonly acquire: ReturnType<AuthorityDatabase["acquisition"]>; flight?: Promise<PostgresHostSession> }>();
  let closed = false; let closing = false; let installing = false; let closeFlight: Promise<void> | undefined;
  return Object.freeze({
    install: async () => {
      if (closed || closing || installing || active.size > 0 || opening.size > 0) { throw new Error("Schema installation requires an idle open store"); }
      installing = true;
      try { await database.install(); } finally { installing = false; }
    },
    open: async (input: PostgresDomainOptions): Promise<PostgresHostSession> => {
      const domainId = identifier(input.domainId, "Domain");
      if (closed || closing || installing || active.has(domainId)) { throw new Error("The store cannot open another owner for this domain"); }
      const captured: PostgresDomainOptions = { domainId, incarnation: identifier(input.incarnation, "Incarnation"), initial: candidate(input.initial),
        history: historyLimits(input.history), lock: { path: input.lock.path, fd: input.lock.fd } };
      const binding = JSON.stringify(captured);
      let pending = opening.get(domainId);
      if (pending && pending.binding !== binding) { throw new Error("Retry the exact unresolved acquisition before changing its meaning"); }
      if (!pending) {
        const claim = claimProcessLock(captured.lock);
        pending = { binding, claim, acquire: database.acquisition(captured, claim) };
        opening.set(domainId, pending);
      }
      if (pending.flight) { return await pending.flight; }
      const original = pending;
      const flight = (async () => {
        try {
          const state = await original.acquire();
          active.add(domainId); opening.delete(domainId);
          return new HostSession(new AuthoritySession(database, state, original.claim), () => { active.delete(domainId); });
        } catch (cause) {
          if (cause instanceof AuthorityOpenRefused) { original.claim.release(); opening.delete(domainId); }
          throw cause;
        } finally { delete original.flight; }
      })();
      original.flight = flight;
      return await flight;
    },
    close: async () => {
      if (active.size > 0 || opening.size > 0 || installing) { throw new Error("The PostgreSQL store still owns domain sessions"); }
      if (closed) { return; }
      closing = true;
      closeFlight ??= database.close().then(() => { closed = true; return; }, (cause: unknown) => { closeFlight = undefined; throw cause; });
      await closeFlight;
    },
  });
}
