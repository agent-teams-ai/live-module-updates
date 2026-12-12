import { randomUUID } from "node:crypto";
import { defineEntity, IsolationLevel, LockMode, p } from "@mikro-orm/core";
import { MikroORM } from "@mikro-orm/postgresql";
import type { PublicationReceipt, PublicationRequest, PublicationResult } from "../../application/models.ts";
import type { PostgresAuthorityConnection, PostgresDomainOptions, PostgresOriginalLookup } from "./contract.ts";
import type { ProcessLockClaim } from "./lock.ts";
import {
  basis, candidate, charge, historyLimits, identifier, increment, interruptReservations,
  originalFor, readState, reservedBytes, sameRequest, type DomainState,
} from "./state.ts";

const DomainRow = defineEntity({
  name: "LmuAuthorityDomain", tableName: "lmu_authority_domains_v1",
  properties: { domainId: p.string().primary().fieldName("domain_id").length(256), document: p.json<unknown>().columnType("jsonb") },
});

/** A rejected acquisition dispatched no authority mutation; an ordinary transport error is not this result. */
export class AuthorityOpenRefused extends Error {}

function assertOwner(state: DomainState, owner: string, epoch: string): void {
  if (state.owner !== owner || state.epoch !== epoch || state.released) { throw new Error("The PostgreSQL authority owner is fenced"); }
}

function revision(state: DomainState): void { state.revision = increment(state.revision); }

function assertDurableServer(value: unknown): void {
  const row: unknown = Array.isArray(value) && value.length === 1 ? value[0] : undefined;
  if (typeof row !== "object" || row === null || !("version" in row) || row.version !== "190000"
    || !("fsync" in row) || row.fsync !== "on" || !("full_page_writes" in row) || row.full_page_writes !== "on") {
    throw new Error("The selected authority requires PostgreSQL 19.0 with fsync and full_page_writes enabled");
  }
}

function originalLookup(state: DomainState, attemptId: string): PostgresOriginalLookup {
  const original = state.originals.find(value => value.request.attemptId === attemptId);
  return original === undefined ? { status: "unknown" } : {
    status: "known", request: original.request, disposition: original.disposition,
    ...(original.receipt === undefined ? {} : { receipt: original.receipt }),
  };
}

function publication(state: DomainState, owner: string, epoch: string, request: PublicationRequest): PublicationResult {
  const original = originalFor(state, request);
  if (original && !sameRequest(original.request, request)) { return { status: "refused", request, reason: "attempt-payload-mismatch" }; }
  if (original?.receipt) { return original.receipt; }
  if (state.owner !== owner || state.epoch !== epoch || state.released || original?.disposition === "interrupted") {
    return { status: "refused", request, reason: "owner-fenced" };
  }
  // A missing reservation is not proof that another in-flight reservation cannot appear.
  if (!original) { return { status: "unknown" }; }
  const reason = !state.enabled ? "disabled" : request.basis !== basis(state) ? "stale-basis"
    : request.expectedHead.generationId !== state.head.generationId || request.expectedHead.revision !== state.head.revision ? "stale-head" : undefined;
  const previousHead = { ...state.head };
  const next = { generationId: request.candidate.generationId, revision: increment(state.head.revision) };
  const receipt: PublicationReceipt = reason === undefined
    ? { status: "committed", request: original.request, previousHead, head: next }
    : { status: "rejected", request: original.request, previousHead, reason };
  original.receipt = receipt; original.disposition = "completed";
  if (receipt.status === "committed") { state.candidate = request.candidate; state.head = next; }
  if (Buffer.byteLength(JSON.stringify(original)) > original.charge) { throw new Error("Reserved terminal receipt capacity was insufficient"); }
  revision(state); return receipt;
}

/** Private persistence implementation. No ORM types cross the optional public entry. */
export class AuthorityDatabase {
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

  acquisition(input: PostgresDomainOptions, claim: ProcessLockClaim): () => Promise<DomainState> {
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
        if (observed) { throw new AuthorityOpenRefused("The durable domain disappeared"); }
        const state: DomainState = { schemaVersion: 1, domainId, incarnation, initial, history, lock: claim.identity,
          epoch: "1", owner, processIdentity: claim.processIdentity, released: false, revision: "1", basisRevision: "0",
          candidate: initial, head: { generationId: initial.generationId, revision: "0" }, enabled: true, originals: [] };
        em.persist(em.create(DomainRow, { domainId, document: readState(state) })); await em.flush(); return state;
      }
      const state = readState(row.document);
      if (state.owner === owner && state.processIdentity === claim.processIdentity && !state.released) { return state; }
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
      revision(state); row.document = readState(state); await em.flush(); return state;
      }, { isolationLevel: IsolationLevel.READ_COMMITTED });
    };
  }

  async reserve(domain: string, owner: string, epoch: string, request: PublicationRequest): Promise<void> {
    await this.#change(domain, state => {
      assertOwner(state, owner, epoch);
      const original = originalFor(state, request);
      if (original) {
        if (!sameRequest(original.request, request) || original.epoch !== epoch || original.disposition !== "reserved") {
          throw new Error("The original attempt cannot prepare again");
        }
        return;
      }
      if (!state.enabled || request.domainId !== domain || request.basis !== basis(state)
        || JSON.stringify(request.expectedHead) !== JSON.stringify(state.head)) { throw new Error("Preparation basis is no longer current"); }
      if (request.candidate.generationId === state.initial.generationId
        || state.originals.some(value => value.request.candidate.generationId === request.candidate.generationId)) {
        throw new Error("The candidate generation identity was already used");
      }
      const allocation = charge(request);
      if (state.originals.length >= state.history.maxAttempts || reservedBytes(state) + allocation > state.history.maxBytes) {
        throw new Error("The durable lifetime history capacity is exhausted");
      }
      state.originals.push({ request, epoch, charge: allocation, disposition: "reserved" }); revision(state);
    });
  }

  async publish(domain: string, owner: string, epoch: string, request: PublicationRequest): Promise<PublicationResult> {
    return await this.#change(domain, state => publication(state, owner, epoch, request));
  }

  async original(domain: string, attemptId: string): Promise<PostgresOriginalLookup> {
    const state = await this.read(domain);
    return state ? originalLookup(state, identifier(attemptId, "Attempt")) : { status: "unknown" };
  }

  async control(domain: string, owner: string, epoch: string, enabled?: boolean): Promise<void> {
    await this.#change(domain, state => {
      assertOwner(state, owner, epoch);
      if (enabled !== undefined) { state.enabled = enabled; }
      state.basisRevision = increment(state.basisRevision); revision(state);
    });
  }

  async fence(domain: string, owner: string, epoch: string): Promise<void> {
    await this.#change(domain, state => {
      assertOwner(state, owner, epoch); interruptReservations(state);
      state.epoch = increment(state.epoch); revision(state);
    });
  }

  async release(domain: string, owner: string, epoch: string): Promise<void> {
    await this.#change(domain, state => {
      if (state.owner === owner && state.epoch === epoch && state.released) { return; }
      assertOwner(state, owner, epoch); interruptReservations(state); state.released = true; revision(state);
    });
  }

  async close(): Promise<void> { await this.#orm.close(); }
}
