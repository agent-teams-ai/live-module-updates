import { AuthoritySession } from "../application/durable/session.ts";
import type { DurableStatus } from "../application/durable/contract.ts";
import { candidate, durableStatus, historyLimits, identifier } from "../application/durable/state.ts";
import { BrowserAuthorityRefused, type BrowserAuthorityOptions, type BrowserDomainOptions } from "../adapters/browser/contract.ts";
import { claimBrowserLock } from "../adapters/browser/lock.ts";
import { BrowserAuthorityDatabase } from "../adapters/browser/storage.ts";
import { HostSession, type HostAttachment, type HostAttachOptions, type HostSessionContract } from "./create-durable-host.ts";

export type BrowserHostAttachOptions<Args extends readonly unknown[], Result> = HostAttachOptions<Args, Result>;
export type BrowserHostAttachment<Args extends readonly unknown[], Result> = HostAttachment<Args, Result>;
export type BrowserHostSession = HostSessionContract;

export interface BrowserAuthorityStore {
  /** Actual navigator.storage.persisted() observation when this store opened; never a promise against user deletion. */
  readonly persistence: "persistent" | "best-effort";
  /** Read-only canonical projection; no native domain claim or preparation. */
  readonly readStatus: (domainId: string) => Promise<DurableStatus | undefined>;
  readonly create: (options: BrowserDomainOptions) => Promise<BrowserHostSession>;
  readonly openExisting: (options: BrowserDomainOptions) => Promise<BrowserHostSession>;
  readonly close: () => Promise<void>;
}

function hasMethod(value: unknown, name: string): boolean {
  return typeof value === "object" && value !== null && name in value && typeof Reflect.get(value, name) === "function";
}

/** One origin-local persistent journal. Existing ordinary LMU remains the sole update operation. */
export async function openBrowserAuthorityStore(options: BrowserAuthorityOptions): Promise<BrowserAuthorityStore> {
  const databaseName = identifier(options.databaseName, "Database name");
  const policy: unknown = options.persistence ?? "required";
  if (policy !== "required" && policy !== "best-effort") { throw new TypeError("Invalid browser persistence policy"); }
  if (typeof indexedDB === "undefined" || typeof navigator === "undefined" || !globalThis.isSecureContext
    || !hasMethod(navigator.locks, "request") || !hasMethod(navigator.storage, "persisted")
    || typeof crypto.randomUUID !== "function") {
    throw new BrowserAuthorityRefused("unsupported-platform", "A secure context with IndexedDB, Web Locks and Storage Manager is required");
  }
  const persistent = await navigator.storage.persisted();
  if (policy === "required" && !persistent) {
    throw new BrowserAuthorityRefused("persistence-required", "Grant persistent storage in the application before opening this authority");
  }
  const database = await BrowserAuthorityDatabase.connect(databaseName);
  const active = new Set<string>(); const opening = new Set<string>();
  let closed = false;
  let available = true;
  const detachHealth = database.onLoss(() => { available = false; });
  const assertAvailable = () => {
    if (closed || !available) { throw new BrowserAuthorityRefused("storage-unavailable", "The browser authority store no longer admits sessions"); }
  };
  const open = async (mode: "create" | "existing", input: BrowserDomainOptions): Promise<BrowserHostSession> => {
    const domainId = identifier(input.domainId, "Domain");
    assertAvailable();
    if (active.has(domainId) || opening.has(domainId)) { throw new BrowserAuthorityRefused("domain-busy", "This store already owns or opens the domain"); }
    const captured = { domainId, incarnation: identifier(input.incarnation, "Incarnation"), initial: candidate(input.initial), history: historyLimits(input.history) };
    opening.add(domainId);
    try {
      const claim = await claimBrowserLock(databaseName, domainId);
      try {
        assertAvailable();
        const state = await database.acquire(captured, claim, mode);
        assertAvailable();
        const authority = new AuthoritySession(database, state, claim);
        const detach = database.onLoss(() => { authority.seal(); });
        active.add(domainId);
        return new HostSession(authority, () => { detach(); active.delete(domainId); });
      } catch (cause) { await claim.release(); throw cause; }
    } finally { opening.delete(domainId); }
  };
  return Object.freeze({
    persistence: persistent ? "persistent" : "best-effort",
    readStatus: async (domainId: string) => {
      assertAvailable();
      const state = await database.read(identifier(domainId, "Domain"));
      assertAvailable();
      return state === undefined ? undefined : durableStatus(state);
    },
    create: (input: BrowserDomainOptions) => open("create", input),
    openExisting: (input: BrowserDomainOptions) => open("existing", input),
    close: async () => {
      if (active.size > 0 || opening.size > 0) { throw new Error("The browser store still owns domain sessions"); }
      database.close(); detachHealth(); closed = true;
    },
  });
}
