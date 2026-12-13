import type { PublicationRequest, PublicationResult } from "../../application/models.ts";
import type { AuthorityClaim, AuthorityPersistence, OriginalLookup } from "../../application/durable/contract.ts";
import { candidate, historyLimits, identifier, increment, interruptReservations, readState, type DomainState } from "../../application/durable/state.ts";
import { changeControl, fenceOwner, lookupOriginal, publishOriginal, releaseOwner, reserveOriginal } from "../../application/durable/transitions.ts";
import { BrowserAuthorityRefused, type BrowserDomainOptions } from "./contract.ts";

const storeName = "lmu_authority_domains_v1";

/** Private native transport. Each aggregate transition is synchronous inside one actual IDB transaction. */
export class BrowserAuthorityDatabase implements AuthorityPersistence {
  readonly #name: string;
  readonly #lost = new Set<() => void>();
  #connection: IDBDatabase | undefined;
  #opening: Promise<IDBDatabase> | undefined;
  #closed = false;

  private constructor(name: string) { this.#name = name; }

  static async connect(name: string): Promise<BrowserAuthorityDatabase> {
    const database = new BrowserAuthorityDatabase(name);
    database.#connection = await database.#openConnection(true);
    return database;
  }

  onLoss(listener: () => void): () => void {
    this.#lost.add(listener);
    if (!this.#connection) { listener(); }
    return () => { this.#lost.delete(listener); };
  }

  #invalidate(connection: IDBDatabase): void {
    if (this.#connection !== connection) { return; }
    this.#connection = undefined;
    for (const listener of this.#lost) { listener(); }
    connection.close();
  }

  #openConnection(create: boolean): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open(this.#name, 1);
      let abandoned = false;
      let failure: unknown;
      open.addEventListener("blocked", () => {
        abandoned = true;
        reject(new BrowserAuthorityRefused("storage-blocked", "Another connection blocks this browser authority database"));
      });
      open.addEventListener("upgradeneeded", event => {
        if (abandoned || !create || event.oldVersion !== 0) {
          failure = new BrowserAuthorityRefused("schema-incompatible", "The existing browser authority schema is unavailable");
          open.transaction?.abort(); return;
        }
        open.result.createObjectStore(storeName);
      });
      open.addEventListener("error", () => {
        reject(failure ?? (open.error?.name === "VersionError"
          ? new BrowserAuthorityRefused("schema-incompatible", "A different browser authority schema version exists", { cause: open.error })
          : open.error ?? new Error("Opening the browser authority database failed")));
      });
      open.addEventListener("success", () => {
        const connection = open.result;
        if (abandoned) { connection.close(); return; }
        if (this.#closed) { connection.close(); reject(new BrowserAuthorityRefused("storage-unavailable", "The browser authority store closed during opening")); return; }
        if (connection.version !== 1 || !connection.objectStoreNames.contains(storeName)) {
          connection.close(); reject(new BrowserAuthorityRefused("schema-incompatible", "Unsupported browser authority schema")); return;
        }
        connection.addEventListener("versionchange", () => { this.#invalidate(connection); });
        connection.addEventListener("close", () => { this.#invalidate(connection); });
        resolve(connection);
      });
    });
  }

  async #database(): Promise<IDBDatabase> {
    if (this.#closed) { throw new BrowserAuthorityRefused("storage-unavailable", "The browser authority store is closed"); }
    if (this.#connection) { return this.#connection; }
    // Connection loss seals all exposed sessions. Reconnect only the existing schema for recovery/close.
    this.#opening ??= this.#openConnection(false);
    try { this.#connection = await this.#opening; return this.#connection; }
    finally { this.#opening = undefined; }
  }

  async #transaction<T>(domain: string, mode: "readonly" | "readwrite",
    transition: (state: DomainState | undefined) => { readonly result: T; readonly write?: DomainState }): Promise<T> {
    const connection = await this.#database();
    return await new Promise<T>((resolve, reject) => {
      const transaction = connection.transaction(storeName, mode, { durability: "strict" });
      let outcome: { readonly value: T } | undefined;
      let failure: unknown;
      transaction.addEventListener("abort", () => { reject(failure ?? transaction.error ?? new Error("Browser authority transaction aborted")); });
      transaction.addEventListener("error", () => { failure ??= transaction.error; });
      transaction.addEventListener("complete", () => {
        if (!outcome) { reject(new Error("The browser authority transaction completed without an observation")); return; }
        resolve(outcome.value);
      });
      if (transaction.durability !== "strict") {
        failure = new BrowserAuthorityRefused("unsupported-platform", "Strict IndexedDB transactions are required");
        transaction.abort(); return;
      }
      const store = transaction.objectStore(storeName);
      const get = store.get(domain);
      get.addEventListener("success", () => {
        try {
          const raw: unknown = get.result;
          const state = raw === undefined ? undefined : readState(raw);
          if (state && state.domainId !== domain) { throw new Error("The browser authority key does not match its domain"); }
          const change = transition(state);
          if (change.write) { store.put(readState(change.write), domain); }
          outcome = { value: change.result };
        } catch (cause) { failure = cause; transaction.abort(); }
      });
    });
  }

  async read(domain: string): Promise<DomainState | undefined> {
    return await this.#transaction(domain, "readonly", state => ({ result: state }));
  }

  async #change<T>(domain: string, transition: (state: DomainState) => T): Promise<T> {
    return await this.#transaction(domain, "readwrite", state => {
      if (!state) { throw new BrowserAuthorityRefused("domain-missing", "The durable browser domain is absent"); }
      return { result: transition(state), write: state };
    });
  }

  async acquire(input: BrowserDomainOptions, claim: AuthorityClaim, mode: "create" | "existing"): Promise<DomainState> {
    const domainId = identifier(input.domainId, "Domain"); const incarnation = identifier(input.incarnation, "Incarnation");
    const initial = candidate(input.initial); const history = historyLimits(input.history);
    const owner = crypto.randomUUID();
    return await this.#transaction(domainId, "readwrite", previous => {
      claim.check();
      if (!previous) {
        if (mode === "existing") { throw new BrowserAuthorityRefused("domain-missing", "Reopening requires the original durable domain"); }
        const state: DomainState = { schemaVersion: history.retention === "recent" ? 2 : 1,
          ...(history.retention === "recent" ? { intentNamespace: owner } : {}), domainId, incarnation, initial, history, epoch: "1", owner,
          released: false, revision: "1", basisRevision: "0", candidate: initial,
          head: { generationId: initial.generationId, revision: "0" }, enabled: true, originals: [] };
        return { result: state, write: state };
      }
      if (mode === "create") { throw new BrowserAuthorityRefused("domain-exists", "Creation cannot replace an existing durable domain"); }
      if (previous.incarnation !== incarnation || JSON.stringify(previous.initial) !== JSON.stringify(initial)
        || JSON.stringify(previous.history) !== JSON.stringify(history)) {
        throw new BrowserAuthorityRefused("domain-mismatch", "The stored incarnation, initial descriptor or lifetime limits differ");
      }
      interruptReservations(previous);
      previous.epoch = increment(previous.epoch); previous.owner = owner; previous.released = false;
      previous.revision = increment(previous.revision);
      return { result: previous, write: previous };
    });
  }

  async reserve(domain: string, owner: string, epoch: string, request: PublicationRequest): Promise<void> {
    await this.#change(domain, state => { reserveOriginal(state, domain, owner, epoch, request); });
  }
  async publish(domain: string, owner: string, epoch: string, request: PublicationRequest): Promise<PublicationResult> {
    return await this.#change(domain, state => publishOriginal(state, owner, epoch, request));
  }
  async original(domain: string, attempt: string): Promise<OriginalLookup> {
    const state = await this.read(domain);
    return state ? lookupOriginal(state, identifier(attempt, "Attempt")) : { status: "unknown" };
  }
  async control(domain: string, owner: string, epoch: string, enabled?: boolean): Promise<void> {
    await this.#change(domain, state => { changeControl(state, owner, epoch, enabled); });
  }
  async fence(domain: string, owner: string, epoch: string): Promise<void> {
    await this.#change(domain, state => { fenceOwner(state, owner, epoch); });
  }
  async release(domain: string, owner: string, epoch: string): Promise<void> {
    await this.#change(domain, state => { releaseOwner(state, owner, epoch); });
  }
  close(): void { this.#closed = true; this.#connection?.close(); this.#connection = undefined; }
}
