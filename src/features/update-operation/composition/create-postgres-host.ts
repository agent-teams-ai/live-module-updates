import { AuthorityDatabase, AuthorityOpenRefused } from "../adapters/postgres/storage.ts";
import { claimProcessLock } from "../adapters/postgres/lock.ts";
import type { PostgresAuthorityConnection, PostgresDomainOptions } from "../adapters/postgres/contract.ts";
import { AuthoritySession } from "../application/durable/session.ts";
import type { DurableStatus } from "../application/durable/contract.ts";
import { candidate, durableStatus, historyLimits, identifier } from "../application/durable/state.ts";
import { HostSession, type HostSessionContract as PostgresHostSession } from "./create-durable-host.ts";
export type {
  HostAttachOptions as PostgresHostAttachOptions, HostAttachment as PostgresHostAttachment,
  HostSessionContract as PostgresHostSession,
} from "./create-durable-host.ts";

export interface PostgresAuthorityStore {
  readonly install: () => Promise<void>;
  /** Read-only canonical projection; no native domain claim or preparation. */
  readonly readStatus: (domainId: string) => Promise<DurableStatus | undefined>;
  readonly create: (options: PostgresDomainOptions) => Promise<PostgresHostSession>;
  readonly openExisting: (options: PostgresDomainOptions) => Promise<PostgresHostSession>;
  readonly close: () => Promise<void>;
}

/** One optional pool and domain-session composition; the ordinary LMU operation stays the only updater. */
export async function openPostgresAuthorityStore(options: PostgresAuthorityConnection): Promise<PostgresAuthorityStore> {
  const database = await AuthorityDatabase.connect(options);
  const active = new Set<string>();
  const opening = new Map<string, { readonly binding: string; readonly claim: ReturnType<typeof claimProcessLock>;
    readonly acquire: ReturnType<AuthorityDatabase["acquisition"]>; flight?: Promise<PostgresHostSession> }>();
  let closed = false; let closing = false; let installing = false; let closeFlight: Promise<void> | undefined;
  const open = async (mode: "create" | "existing", input: PostgresDomainOptions): Promise<PostgresHostSession> => {
    const domainId = identifier(input.domainId, "Domain");
    if (closed || closing || installing || active.has(domainId)) { throw new Error("The store cannot open another owner for this domain"); }
    const captured: PostgresDomainOptions = { domainId, incarnation: identifier(input.incarnation, "Incarnation"), initial: candidate(input.initial),
      history: historyLimits(input.history), lock: { path: input.lock.path, fd: input.lock.fd } };
    const binding = JSON.stringify([mode, captured]);
    let pending = opening.get(domainId);
    if (pending && pending.binding !== binding) { throw new Error("Retry the exact unresolved acquisition before changing its meaning"); }
    if (!pending) {
      const claim = claimProcessLock(captured.lock);
      pending = { binding, claim, acquire: database.acquisition(captured, claim, mode) };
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
        if (cause instanceof AuthorityOpenRefused) { await original.claim.release(); opening.delete(domainId); }
        throw cause;
      } finally { delete original.flight; }
    })();
    original.flight = flight;
    return await flight;
  };
  return Object.freeze({
    install: async () => {
      if (closed || closing || installing || active.size > 0 || opening.size > 0) { throw new Error("Schema installation requires an idle open store"); }
      installing = true;
      try { await database.install(); } finally { installing = false; }
    },
    readStatus: async (domainId: string) => {
      if (closed || closing || installing) { throw new Error("The PostgreSQL store cannot read status"); }
      const state = await database.read(identifier(domainId, "Domain"));
      if (closed || closing || installing) { throw new Error("The PostgreSQL store closed during status observation"); }
      return state === undefined ? undefined : durableStatus(state);
    },
    create: (input: PostgresDomainOptions) => open("create", input),
    openExisting: (input: PostgresDomainOptions) => open("existing", input),
    close: async () => {
      if (active.size > 0 || opening.size > 0 || installing) { throw new Error("The PostgreSQL store still owns domain sessions"); }
      if (closed) { return; }
      closing = true;
      closeFlight ??= database.close().then(() => { closed = true; return; }, (cause: unknown) => { closeFlight = undefined; throw cause; });
      await closeFlight;
    },
  });
}
