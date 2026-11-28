import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { AuthoritySnapshot, PublicationRequest, PublicationResult, ReceiptLookup, UpdateAuthority } from "../../../src/index.ts";
import { sql, sqlSync, startSql, type PgConnection } from "./infrastructure.ts";
import { parseReceipt, parseRequest, parseState, record, string, transaction, type BarrierPhase, type Emit, type MutationKind, type NativeBarrier, type State } from "./protocol.ts";

interface Flight { readonly kind: MutationKind; readonly request?: PublicationRequest; uncertain: boolean }
interface Pause { readonly entered: () => void; readonly released: Promise<void> }

/** Fixed-domain, same-process serving projection over one canonical PG owner. */
export class PostgresAuthority implements UpdateAuthority {
  readonly #connection: PgConnection;
  readonly #domain: string;
  readonly #epoch: string;
  readonly #emit: Emit;
  readonly #unsafeGate: boolean;
  readonly #instance = randomUUID().replaceAll("-", "").slice(0, 16);
  readonly #flights = new Map<symbol, Flight>();
  readonly #calls = new Set<Promise<unknown>>();
  readonly #pauses = new Map<string, Pause>();
  #state: State;
  #closed = false;
  #held: PromiseWithResolvers<void> | undefined;
  #heldPublication: Promise<PublicationResult> | undefined;
  #loseReply = false;
  #failReadback = false;
  #barrier: NativeBarrier | undefined;
  #sequence = 0;

  constructor(connection: PgConnection, state: State, emit: Emit, unsafeGate = false) {
    this.#connection = connection; this.#state = state; this.#domain = state.domainId;
    this.#epoch = state.ownerEpoch; this.#emit = emit; this.#unsafeGate = unsafeGate;
  }
  static async acquire(connection: PgConnection, domain: string, emit: Emit, unsafeGate = false): Promise<PostgresAuthority> {
    const applicationName = "lmu/acquire/" + process.pid + "/" + randomUUID().slice(0, 16);
    const input = transaction("test_lmu_authority.acquire(:'domain')", applicationName);
    const original = startSql(connection, input.text, { ...input.variables, domain });
    emit({ type: "acquire-started", pid: original.pid, applicationName });
    const state = parseState(JSON.parse(await original.completed));
    return new PostgresAuthority(connection, state, emit, unsafeGate);
  }
  read = (): AuthoritySnapshot => {
    if (this.#closed || !this.#state.enabled || (!this.#unsafeGate && this.#flights.size !== 0)) { throw new Error("postgres-authority-unavailable"); }
    return { domainId: this.#domain, head: { ...this.#state.head }, basis: this.#state.basis };
  };
  inspect(): State & { readonly pending: number; readonly closed: boolean } {
    return { ...structuredClone(this.#state), pending: this.#flights.size, closed: this.#closed };
  }
  #track<T>(original: Promise<T>): Promise<T> {
    this.#calls.add(original);
    void original.then(() => { this.#calls.delete(original); return null; }, () => { this.#calls.delete(original); return null; });
    return original;
  }
  async close(): Promise<{ readonly complete: boolean; readonly unresolved: number }> {
    this.#closed = true;
    this.#held?.resolve(); this.#held = undefined;
    // Joining the original native calls is separate from visibility. A failed
    // client still leaves its uncertainty token; client exit is not SQL absence.
    while (this.#calls.size > 0) {
      const settled = await Promise.allSettled(this.#calls);
      // Failed mutations retain their uncertainty tokens. Other failed native
      // queries have physically settled and never change serving eligibility.
      for (const call of settled) { if (call.status === "rejected") { this.#emit({ type: "joined-failed-call" }); } }
    }
    await this.#heldPublication;
    return { complete: this.#flights.size === 0, unresolved: this.#flights.size };
  }
  async #nativeState(kind?: MutationKind): Promise<State> {
    if (this.#failReadback && kind === "publication") {
      this.#failReadback = false;
      // A genuine PostgreSQL statement failure after COMMIT exercises unknown
      // visibility. It does not manufacture a receipt or replace canonical state.
      await sql(this.#connection, "SELECT 1 / 0;");
    }
    return parseState(JSON.parse(await sql(this.#connection,
      "SELECT test_lmu_authority.snapshot(d) FROM test_lmu_authority.domains d WHERE domain_id=:'domain';", { domain: this.#domain })));
  }
  #install(state: State): void {
    if (state.ownerEpoch !== this.#epoch || state.domainId !== this.#domain) { this.#closed = true; throw new Error("serving-owner-fenced"); }
    if (BigInt(state.stateRevision) >= BigInt(this.#state.stateRevision)) { this.#state = state; }
  }
  async #pause(kind: MutationKind, phase: BarrierPhase): Promise<void> {
    const key = kind + "/" + phase; const pause = this.#pauses.get(key);
    if (pause) { this.#pauses.delete(key); pause.entered(); await pause.released; }
  }
  pauseNext(kind: MutationKind, phase: BarrierPhase, release: Promise<void>): void {
    const key = kind + "/" + phase; assert.equal(this.#pauses.has(key), false);
    this.#pauses.set(key, { entered: () => { this.#emit({ type: "barrier", name: key }); }, released: release });
  }
  nextNativeBarrier(value: NativeBarrier): void { this.#barrier = value; }
  holdPublication(): void { assert.equal(this.#held, undefined); this.#held = Promise.withResolvers<void>(); }
  loseAcknowledgement(): void { this.#loseReply = true; }
  failReadback(): void { this.#failReadback = true; }
  async releasePublication(): Promise<void> {
    this.#held?.resolve(); this.#held = undefined; await this.#heldPublication;
  }
  #mutation(kind: MutationKind, expression: string, request?: PublicationRequest,
    barrier?: NativeBarrier, wait?: Promise<void>): Promise<unknown> {
    return this.#track(this.#mutate(kind, expression, request, barrier, wait));
  }
  async #mutate(kind: MutationKind, expression: string, request?: PublicationRequest,
    barrier?: NativeBarrier, wait?: Promise<void>): Promise<unknown> {
    const token = Symbol(kind); const flight: Flight = { kind, ...(request ? { request } : {}), uncertain: false };
    this.#flights.set(token, flight);
    this.#sequence += 1;
    const applicationName = "lmu/" + process.pid + "/" + this.#instance + "/" + this.#sequence + "/" + kind;
    try {
      await wait;
      if (this.#closed) { throw new Error("serving-owner-closed"); }
      const input = transaction(expression, applicationName, barrier);
      const running = startSql(this.#connection, input.text, { ...input.variables, domain: this.#domain,
        epoch: this.#epoch, ...(request ? { request: JSON.stringify(request) } : {}) });
      this.#emit({ type: "sql-started", kind, pid: running.pid, applicationName });
      const value: unknown = JSON.parse(await running.completed);
      await this.#pause(kind, "after-commit");
      const current = await this.#nativeState(kind);
      await this.#pause(kind, "after-readback");
      this.#install(current);
      this.#flights.delete(token);
      return value;
    } catch (cause) {
      flight.uncertain = true;
      this.#emit({ type: "uncertain", kind, detail: cause instanceof Error ? cause.message : "unknown" });
      // The original token remains. Neither a client exit nor absent row proves
      // a still-running PostgreSQL request cannot commit.
      throw cause;
    }
  }
  async accept(request: PublicationRequest): Promise<Record<string, unknown>> {
    try { return record(await this.#mutation("intent", "test_lmu_authority.accept(:'domain', :'epoch'::bigint, :'request'::jsonb)", parseRequest(request))); }
    catch { return { status: "unknown" }; }
  }
  async prepare(request: PublicationRequest): Promise<void> {
    const result = record(await this.#mutation("preparation", "test_lmu_authority.prepare(:'domain', :'epoch'::bigint, :'request'::jsonb)", parseRequest(request)));
    assert.equal(result["status"], "prepared", "original preparation was not durably admitted");
  }
  publish = (input: PublicationRequest): Promise<PublicationResult> | PublicationResult => {
    let request: PublicationRequest;
    try { request = parseRequest(input); } catch { return { status: "refused", request: input, reason: "invalid-reference-request" }; }
    if (request.domainId !== this.#domain) { return { status: "refused", request, reason: "wrong-domain" }; }
    const barrier = this.#barrier; this.#barrier = undefined;
    const held = this.#held;
    const running = this.#publish(request, barrier, held?.promise);
    if (held) { this.#heldPublication = running; return { status: "unknown" }; }
    return running;
  };
  async #publish(request: PublicationRequest, barrier?: NativeBarrier, wait?: Promise<void>): Promise<PublicationResult> {
    let value: unknown;
    try { value = await this.#mutation("publication", "test_lmu_authority.publish(:'domain', :'epoch'::bigint, :'request'::jsonb)", request, barrier, wait); }
    catch { return { status: "unknown" }; }
    const result = record(value);
    if (this.#loseReply) { this.#loseReply = false; throw new Error("deliberate-lost-publication-reply-after-visibility"); }
    if (result["status"] === "refused") { return { status: "refused", request, reason: string(result["reason"]) }; }
    if (result["status"] === "unknown") { return { status: "unknown" }; }
    return parseReceipt(result);
  }
  lookup = (request: PublicationRequest): Promise<ReceiptLookup> => this.#track(this.#lookup(request));
  async #lookup(request: PublicationRequest): Promise<ReceiptLookup> {
    const value: unknown = JSON.parse(await sql(this.#connection,
      "SELECT coalesce((SELECT receipt FROM test_lmu_authority.intents WHERE domain_id=:'domain' AND attempt_id=:'attempt' AND request=:'request'::jsonb),'null'::jsonb);",
      { domain: this.#domain, attempt: request.attemptId, request: JSON.stringify(request) }));
    return value === null ? { status: "unknown" } : { status: "known", receipt: parseReceipt(value) };
  }
  intent(request: PublicationRequest): Promise<Record<string, unknown> | undefined> { return this.#track(this.#intent(request)); }
  findIntent(attempt: string): Promise<Record<string, unknown> | undefined> {
    return this.#track(sql(this.#connection,
      "SELECT coalesce((SELECT jsonb_build_object('phase',phase,'receipt',receipt,'request',request) FROM test_lmu_authority.intents WHERE domain_id=:'domain' AND attempt_id=:'attempt'),'null'::jsonb);",
      { domain: this.#domain, attempt }).then(text => { const value: unknown = JSON.parse(text); return value === null ? undefined : record(value); }));
  }
  async #intent(request: PublicationRequest): Promise<Record<string, unknown> | undefined> {
    const value: unknown = JSON.parse(await sql(this.#connection,
      "SELECT coalesce((SELECT jsonb_build_object('phase',phase,'receipt',receipt,'request',request) FROM test_lmu_authority.intents WHERE domain_id=:'domain' AND attempt_id=:'attempt' AND request=:'request'::jsonb),'null'::jsonb);",
      { domain: this.#domain, attempt: request.attemptId, request: JSON.stringify(request) }));
    return value === null ? undefined : record(value);
  }
  reconcileVisibility(): Promise<void> { return this.#track(this.#reconcileVisibility()); }
  async #reconcileVisibility(): Promise<void> {
    const recovery = Symbol("recovery"); this.#flights.set(recovery, { kind: "control", uncertain: false });
    const settled: symbol[] = [];
    for (const [token, flight] of this.#flights) {
      if (!flight.uncertain || !flight.request) { continue; }
      const original = await this.intent(flight.request);
      if ((flight.kind === "intent" && original) || (flight.kind === "publication" && original !== undefined && original["receipt"] !== null)) { settled.push(token); }
    }
    await this.#pause("control", "after-lookup");
    this.#install(await this.#nativeState());
    for (const token of settled) { this.#flights.delete(token); }
    this.#flights.delete(recovery);
  }
  async interruptIntent(request: PublicationRequest): Promise<void> {
    await this.#mutation("control", "test_lmu_authority.interrupt_intent(:'domain', :'epoch'::bigint, :'request'::jsonb)", request);
  }
  async disable(): Promise<void> { await this.#mutation("control", "test_lmu_authority.control(:'domain', :'epoch'::bigint, 'disable')"); }
  invalidateBasis(): void {
    const token = Symbol("basis-control"); this.#flights.set(token, { kind: "control", uncertain: false });
    const input = transaction("test_lmu_authority.control(:'domain', :'epoch'::bigint, 'basis')", "lmu/law-basis");
    // Synchronous only because the public law's control is synchronous; this
    // executes the genuine owner transaction, never edits the local basis.
    const value: unknown = JSON.parse(sqlSync(this.#connection, input.text, { ...input.variables, domain: this.#domain, epoch: this.#epoch }));
    this.#install(parseState(value)); this.#flights.delete(token);
  }
  observeHead() {
    return parseState(JSON.parse(sqlSync(this.#connection,
      "SELECT test_lmu_authority.snapshot(d) FROM test_lmu_authority.domains d WHERE domain_id=:'domain';", { domain: this.#domain }))).head;
  }
}
