import { randomUUID } from "node:crypto";
import { defineEntity, IsolationLevel, LockMode, p } from "@mikro-orm/core";
import { MikroORM } from "@mikro-orm/postgresql";
import type { PublicationRequest, PublicationResult } from "../../application/models.ts";
import type { PostgresAuthorityConnection, PostgresDomainOptions, PostgresOriginalLookup } from "./contract.ts";
import type { ProcessLockClaim } from "./lock.ts";
import type { AuthorityPersistence } from "../../application/durable/contract.ts";
import { candidate, historyLimits, identifier, increment, interruptReservations } from "../../application/durable/state.ts";
import { changeControl, fenceOwner, lookupOriginal, publishOriginal, releaseOwner, reserveOriginal } from "../../application/durable/transitions.ts";
import { readState, type DomainState } from "./state.ts";

const DomainRow = defineEntity({
  name: "LmuAuthorityDomain", tableName: "lmu_authority_domains_v1",
  properties: { domainId: p.string().primary().fieldName("domain_id").length(256), document: p.json<unknown>().columnType("jsonb") },
});

/** A rejected acquisition dispatched no authority mutation; an ordinary transport error is not this result. */
export class AuthorityOpenRefused extends Error {}

function assertDurableServer(value: unknown): void {
  const row: unknown = Array.isArray(value) && value.length === 1 ? value[0] : undefined;
  if (typeof row !== "object" || row === null || !("version" in row) || row.version !== "190000"
    || !("fsync" in row) || row.fsync !== "on" || !("full_page_writes" in row) || row.full_page_writes !== "on") {
    throw new Error("The selected authority requires PostgreSQL 19.0 with fsync and full_page_writes enabled");
  }
}

/** Private persistence implementation. No ORM types cross the optional public entry. */
export class AuthorityDatabase implements AuthorityPersistence {
  readonly #orm: MikroORM;
  constructor(orm: MikroORM) { this.#orm = orm; }

  static async connect(input: PostgresAuthorityConnection): Promise<AuthorityDatabase> {
    const poolSize = input.poolSize ?? 4;
    if (!Number.isSafeInteger(poolSize) || poolSize < 1 || poolSize > 32 || !input.host || !input.database || !input.user
      || (input.port !== undefined && (!Number.isSafeInteger(input.port) || input.port < 1 || input.port > 65535))) {
      throw new TypeError("Invalid PostgreSQL authority connection");
    }
    const orm = await MikroORM.init({
      entities: [DomainRow], host: input.host, dbName: input.database, user: input.user,
      ...(input.port === undefined ? {} : { port: input.port }),
      ...(input.password === undefined ? {} : { password: input.password }),
      pool: { min: 0, max: poolSize }, debug: false, sessionContext: "transaction",
      driverOptions: { application_name: "lmu-authority/" + process.pid },
    });
    try {
      const settings: unknown = await orm.em.fork().execute(
        "SELECT current_setting('server_version_num') AS version, current_setting('fsync') AS fsync, current_setting('full_page_writes') AS full_page_writes",
      );
      assertDurableServer(settings);
      return new AuthorityDatabase(orm);
    } catch (cause) { await orm.close(); throw cause; }
  }

  /** Explicit, create-only DDL; opening a Host never runs schema synchronization. */
  async install(): Promise<void> {
    await this.#orm.em.fork().transactional(async em => {
      await em.execute("SET LOCAL synchronous_commit = on");
      await em.execute("CREATE TABLE IF NOT EXISTS lmu_authority_domains_v1 (domain_id varchar(256) PRIMARY KEY, document jsonb NOT NULL)");
    });
  }

  async read(domainId: string): Promise<DomainState | undefined> {
    const row = await this.#orm.em.fork().findOne(DomainRow, { domainId });
    return row ? readState(row.document) : undefined;
  }

  async #change<T>(domainId: string, update: (state: DomainState) => T): Promise<T> {
    return await this.#orm.em.fork().transactional(async em => {
      await em.execute("SET LOCAL synchronous_commit = on");
      const row = await em.findOne(DomainRow, { domainId }, { lockMode: LockMode.PESSIMISTIC_WRITE });
      if (!row) { throw new Error("The PostgreSQL authority domain is absent"); }
      const state = readState(row.document);
      const result = update(state);
      row.document = readState(state);
      await em.flush();
      return result;
    }, { isolationLevel: IsolationLevel.READ_COMMITTED });
  }

  acquisition(input: PostgresDomainOptions, claim: ProcessLockClaim, mode: "create" | "existing"): () => Promise<DomainState> {
    const domainId = identifier(input.domainId, "Domain"); const incarnation = identifier(input.incarnation, "Incarnation");
    const initial = candidate(input.initial); const history = historyLimits(input.history);
    const owner = randomUUID();
    let observed: DomainState | undefined; let observedOnce = false;
    return async () => {
      if (!observedOnce) { observed = await this.read(domainId); observedOnce = true; }
      claim.check();
      return await this.#orm.em.fork().transactional(async em => {
      await em.execute("SET LOCAL synchronous_commit = on");
      const row = await em.findOne(DomainRow, { domainId }, { lockMode: LockMode.PESSIMISTIC_WRITE });
      if (!row) {
        if (mode === "existing" || observed) { throw new AuthorityOpenRefused("Reopening requires the original durable domain"); }
        const state: DomainState = { schemaVersion: history.retention === "recent" ? 2 : 1,
          ...(history.retention === "recent" ? { intentNamespace: owner } : {}), domainId, incarnation, initial, history, lock: claim.identity,
          epoch: "1", owner, processIdentity: claim.processIdentity, released: false, revision: "1", basisRevision: "0",
          candidate: initial, head: { generationId: initial.generationId, revision: "0" }, enabled: true, originals: [] };
        em.persist(em.create(DomainRow, { domainId, document: readState(state) })); await em.flush(); return state;
      }
      const state = readState(row.document);
      if (state.owner === owner && state.processIdentity === claim.processIdentity && !state.released) { return state; }
      if (mode === "create") { throw new AuthorityOpenRefused("Creation cannot replace an existing durable domain"); }
      if (!observed || state.epoch !== observed.epoch || state.owner !== observed.owner) {
        throw new AuthorityOpenRefused("Acquisition observation changed; retry after this definite refusal");
      }
      if (state.incarnation !== incarnation || JSON.stringify(state.lock) !== JSON.stringify(claim.identity)
        || JSON.stringify(state.history) !== JSON.stringify(history) || JSON.stringify(state.initial) !== JSON.stringify(initial)) {
        throw new AuthorityOpenRefused("The stored domain identity, initial descriptor, lock or lifetime limits differ");
      }
      if (!state.released && state.processIdentity === claim.processIdentity) { throw new AuthorityOpenRefused("This process already owns the durable domain"); }
      claim.check(); interruptReservations(state);
      state.epoch = increment(state.epoch); state.owner = owner; state.processIdentity = claim.processIdentity; state.released = false;
      state.revision = increment(state.revision); row.document = readState(state); await em.flush(); return state;
      }, { isolationLevel: IsolationLevel.READ_COMMITTED });
    };
  }

  async reserve(domain: string, owner: string, epoch: string, request: PublicationRequest): Promise<void> {
    await this.#change(domain, state => { reserveOriginal(state, domain, owner, epoch, request); });
  }

  async publish(domain: string, owner: string, epoch: string, request: PublicationRequest): Promise<PublicationResult> {
    return await this.#change(domain, state => publishOriginal(state, owner, epoch, request));
  }

  async original(domain: string, attemptId: string): Promise<PostgresOriginalLookup> {
    const state = await this.read(domain);
    return state ? lookupOriginal(state, identifier(attemptId, "Attempt")) : { status: "unknown" };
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

  async close(): Promise<void> { await this.#orm.close(); }
}
