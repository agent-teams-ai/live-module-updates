import type { AuthoritySnapshot, PublicationRequest, PublicationResult, ReceiptLookup } from "../../application/models.ts";
import type { UpdateAuthority } from "../../application/ports/authority.ts";
import type { PostgresHostSnapshot, PostgresOriginalLookup } from "./contract.ts";
import type { ProcessLockClaim } from "./lock.ts";
import { basis, readState, request, reservedBytes, sameRequest, type DomainState } from "./state.ts";
import type { AuthorityDatabase } from "./storage.ts";

interface Mutation { readonly kind: "reserve" | "publish" | "control" | "recovery" | "release"; readonly epoch: string; readonly request?: PublicationRequest }

/** Private canonical projection, usable only inside the selected Host composition. */
export class AuthoritySession implements UpdateAuthority {
  readonly #database: AuthorityDatabase;
  readonly #lock: ProcessLockClaim;
  readonly #owner: string;
  readonly #domain: string;
  readonly #calls = new Set<Promise<unknown>>();
  readonly #mutations = new Map<symbol, Mutation>();
  #state: DomainState;
  #admitted = false;
  #sealed = false;
  #recovering = false;
  #recovery: Promise<void> | undefined;

  constructor(database: AuthorityDatabase, state: DomainState, lock: ProcessLockClaim) {
    this.#database = database; this.#state = readState(state); this.#lock = lock;
    this.#owner = state.owner; this.#domain = state.domainId;
  }

  current(): DomainState { return readState(this.#state); }
  admit(): void {
    this.#lock.check();
    if (this.#sealed || this.#recovering || this.#mutations.size > 0 || this.#state.released) { throw new Error("The Host is not ready for admission"); }
    this.#admitted = true;
  }
  seal(): void { this.#sealed = true; this.#admitted = false; }

  read = (): AuthoritySnapshot => {
    this.#lock.check();
    if (!this.#admitted || this.#sealed || this.#recovering || this.#mutations.size > 0 || !this.#state.enabled || this.#state.released) {
      throw new Error("PostgreSQL authority admission is closed");
    }
    return { domainId: this.#domain, head: { ...this.#state.head }, basis: basis(this.#state) };
  };

  inspect(): PostgresHostSnapshot {
    const state = this.#state;
    return Object.freeze({ domainId: this.#domain, incarnation: state.incarnation, ownerEpoch: state.epoch,
      candidate: structuredClone(state.candidate), head: { ...state.head }, basis: basis(state), enabled: state.enabled,
      serving: this.#admitted && !this.#sealed && !this.#recovering && this.#mutations.size === 0 && state.enabled && !state.released,
      sealed: this.#sealed, pendingCalls: this.#calls.size, uncertainMutations: this.#mutations.size,
      history: { ...state.history, attempts: state.originals.length, reservedBytes: reservedBytes(state) } });
  }

  #track<T>(flight: Promise<T>): Promise<T> {
    this.#calls.add(flight);
    void flight.then(() => { this.#calls.delete(flight); return; }, () => { this.#calls.delete(flight); return; });
    return flight;
  }

  #install(state: DomainState | undefined): void {
    this.#lock.check();
    if (!state || state.domainId !== this.#domain || state.owner !== this.#owner) {
      this.seal(); throw new Error("The canonical PostgreSQL owner changed");
    }
    if (BigInt(state.revision) >= BigInt(this.#state.revision)) { this.#state = readState(state); }
  }

  #mutate<T>(mutation: Mutation, action: () => Promise<T>): Promise<T> {
    this.#lock.check();
    const token = Symbol(mutation.kind); this.#mutations.set(token, mutation);
    const flight = (async () => {
      const result = await action();
      this.#install(await this.#database.read(this.#domain));
      this.#mutations.delete(token);
      return result;
    })();
    return this.#track(flight);
  }

  async reserve(value: PublicationRequest): Promise<void> {
    const original = request(value);
    if (this.#sealed || this.#recovering) { throw new Error("The Host cannot admit preparation"); }
    const epoch = this.#state.epoch;
    await this.#mutate({ kind: "reserve", epoch, request: original }, () => this.#database.reserve(this.#domain, this.#owner, epoch, original));
  }

  publish = (value: PublicationRequest): Promise<PublicationResult> | PublicationResult => {
    const original = request(value);
    if (this.#sealed || this.#recovering) {
      const pending = [...this.#mutations.values()].some(item => item.kind === "publish" && item.request !== undefined && sameRequest(item.request, original));
      return pending ? { status: "unknown" } : { status: "refused", request: original, reason: "host-admission-closed" };
    }
    const epoch = this.#state.epoch;
    return this.#mutate({ kind: "publish", epoch, request: original }, () => this.#database.publish(this.#domain, this.#owner, epoch, original))
      .catch((): PublicationResult => ({ status: "unknown" }));
  };

  lookup = async (value: PublicationRequest): Promise<ReceiptLookup> => {
    const original = request(value);
    const result = await this.original(original.attemptId);
    return result.status === "known" && result.receipt && sameRequest(result.request, original)
      ? { status: "known", receipt: result.receipt } : { status: "unknown" };
  };

  async original(attemptId: string): Promise<PostgresOriginalLookup> {
    try { return await this.#track(this.#database.original(this.#domain, attemptId)); }
    catch { return { status: "unknown" }; }
  }

  async control(enabled?: boolean): Promise<"applied" | "unknown"> {
    if (this.#sealed || this.#recovering) { throw new Error("The Host cannot admit a control mutation"); }
    const epoch = this.#state.epoch;
    try {
      await this.#mutate({ kind: "control", epoch }, () => this.#database.control(this.#domain, this.#owner, epoch, enabled));
      return "applied";
    } catch { return "unknown"; }
  }

  async join(): Promise<void> {
    // allSettled consumes the current Set synchronously; the loop also joins later admissions.
    while (this.#calls.size > 0) { await Promise.allSettled(this.#calls); }
  }

  recover(): Promise<void> {
    if (this.#recovery) { return this.#recovery; }
    this.#recovering = true;
    const token = Symbol("recovery"); this.#mutations.set(token, { kind: "recovery", epoch: this.#state.epoch });
    const flight = this.#recover(); this.#recovery = flight;
    void flight.then(() => { this.#recovery = undefined; this.#recovering = false; return; }, () => { this.#recovery = undefined; this.#recovering = false; return; });
    return flight;
  }

  async #recover(): Promise<void> {
    await this.join(); this.#lock.check();
    const state = await this.#track(this.#database.read(this.#domain)); this.#install(state);
    if (!state) { throw new Error("The durable domain is absent"); }
    if (!state.released) {
      for (const mutation of this.#mutations.values()) {
        if (mutation.kind !== "publish" || !mutation.request) { continue; }
        const result = await this.#track(this.#database.publish(this.#domain, this.#owner, mutation.epoch, mutation.request));
        if (result.status !== "committed" && result.status !== "rejected") { throw new Error("Original publication remains unresolved"); }
      }
      // Fences delayed old backends after their client Promise settled. Mere receipt lookup cannot do this.
      await this.#track(this.#database.fence(this.#domain, this.#owner, state.epoch));
      this.#install(await this.#track(this.#database.read(this.#domain)));
    }
    this.#mutations.clear();
  }

  async release(): Promise<void> {
    const epoch = this.#state.epoch;
    await this.#mutate({ kind: "release", epoch }, () => this.#database.release(this.#domain, this.#owner, epoch));
  }

  releaseLockClaim(): void {
    if (!this.#sealed || !this.#state.released || this.#calls.size > 0 || this.#mutations.size > 0 || this.#recovering) {
      throw new Error("The authority owner still retains custody");
    }
    this.#lock.release();
  }
}
