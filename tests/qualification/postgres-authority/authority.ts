import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { AuthoritySnapshot, PublicationRequest, PublicationResult, ReceiptLookup, UpdateAuthority } from "../../../src/index.ts";
import type { ArtifactDescription } from "./artifact-generation.ts";
import { sql, sqlSync, startSql, type PgConnection } from "./infrastructure.ts";
import { parseAcquisition, parseAcquisitionResult, parseCleanup, parseDescription, parseInstalledState, parseInstallOutcome,
  parseManagement, parseManagementReceipt, parseManagementResult, parseNativeBinding, parsePublicationInstallation,
  type AcquisitionCleanup, type AcquisitionResult, type AcquisitionSelection, type InstalledProfile, type InstalledState,
  type InstallOutcome, type ManagementLookup, type ManagementRequest, type ManagementResult, type NativeBinding, type PublicationInstallation } from "./installed-contract.ts";
import { identifier, parseReceipt, parseRequest, parseState, record, string, transaction, type BarrierPhase, type Emit, type MutationKind, type NativeBarrier, type State } from "./protocol.ts";
import { managementSnapshotSql, parseCanonicalManagement, type CanonicalManagement } from "./management.ts";
import { parseHistoryPolicy, parseHistoryRequest, type HistoryAction, type HistoryPolicy, type HistoryRequest } from "./history.ts";

type NativePayload = PublicationRequest | ManagementRequest
  | { readonly operation: "history"; readonly action: HistoryAction; readonly request: HistoryRequest }
  | { readonly operation: "accept"; readonly request: PublicationRequest; readonly binding: PublicationInstallation | null }
  | { readonly operation: "finalize"; readonly request: ManagementRequest; readonly acquisitionId: string; readonly outcome: InstallOutcome }
  | { readonly operation: "acquire"; readonly selection: AcquisitionSelection }
  | { readonly operation: "ready"; readonly acquisitionId: string; readonly description: ArtifactDescription }
  | { readonly operation: "bind-native"; readonly acquisitionId: string; readonly binding: NativeBinding }
  | { readonly operation: "cleanup"; readonly acquisitionId: string; readonly cleanup: AcquisitionCleanup }
  | { readonly operation: "recover-native"; readonly acquisitionId: string; readonly priorEpoch: string;
    readonly binding: NativeBinding; readonly cleanup: AcquisitionCleanup };
interface Flight { readonly kind: MutationKind; readonly payload?: NativePayload; readonly reconciliation?: true; uncertain: boolean; commitConfirmed: boolean }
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
  #failReadback: MutationKind | undefined;
  #barrier: NativeBarrier | undefined;
  #sequence = 0;

  constructor(connection: PgConnection, state: State, emit: Emit, unsafeGate = false) {
    this.#connection = connection; this.#state = state; this.#domain = state.domainId;
    this.#epoch = state.ownerEpoch; this.#emit = emit; this.#unsafeGate = unsafeGate;
  }
  static async acquire(connection: PgConnection, domain: string, emit: Emit, unsafeGate = false,
    options: { readonly profile?: InstalledProfile; readonly history?: HistoryPolicy } = {}): Promise<PostgresAuthority> {
    const { profile = "pure-document", history } = options;
    const applicationName = "lmu/acquire/" + process.pid + "/" + randomUUID().slice(0, 16);
    const expression = history === undefined ? "test_lmu_authority.acquire(:'domain', :'profile')"
      : "test_lmu_authority.acquire_history(:'domain', :'profile', :'policy'::jsonb)";
    const input = transaction(expression, applicationName);
    const original = startSql(connection, input.text, { ...input.variables, domain, profile,
      ...(history === undefined ? {} : { policy: JSON.stringify(parseHistoryPolicy(history)) }) });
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
    return await this.#joinCalls();
  }
  /** Host seals command admission before this join; SQL owner remains for rollover. */
  async joinHistoryCalls(): Promise<{ readonly complete: boolean; readonly unresolved: number }> {
    assert.ok(!this.#closed && this.#state.history !== undefined);
    return await this.#joinCalls();
  }
  async #joinCalls(): Promise<{ readonly complete: boolean; readonly unresolved: number }> {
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
    if (kind !== undefined && this.#failReadback === kind) {
      this.#failReadback = undefined;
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
  failReadback(kind: MutationKind = "publication"): void { this.#failReadback = kind; }
  async releasePublication(): Promise<void> {
    this.#held?.resolve(); this.#held = undefined; await this.#heldPublication;
  }
  #mutation(kind: MutationKind, expression: string, payload?: NativePayload,
    barrier?: NativeBarrier, wait?: Promise<void>): Promise<unknown> {
    return this.#track(this.#mutate(kind, expression, payload, barrier, wait));
  }
  async #mutate(kind: MutationKind, expression: string, payload?: NativePayload,
    barrier?: NativeBarrier, wait?: Promise<void>): Promise<unknown> {
    const token = Symbol(kind); const flight: Flight = { kind, ...(payload ? { payload } : {}), uncertain: false, commitConfirmed: false };
    this.#flights.set(token, flight);
    this.#sequence += 1;
    const applicationName = "lmu/" + process.pid + "/" + this.#instance + "/" + this.#sequence + "/" + kind;
    try {
      await wait;
      if (this.#closed) { throw new Error("serving-owner-closed"); }
      const input = transaction(expression, applicationName, barrier);
      const running = startSql(this.#connection, input.text, { ...input.variables, domain: this.#domain,
        epoch: this.#epoch, ...(payload ? { request: JSON.stringify(payload) } : {}) });
      this.#emit({ type: "sql-started", kind, pid: running.pid, applicationName });
      const value: unknown = JSON.parse(await running.completed);
      // transaction() emits this original reply only after COMMIT succeeds.
      // This is visibility knowledge; #calls still owns the original operation.
      flight.commitConfirmed = true;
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
  async accept(request: PublicationRequest, binding?: PublicationInstallation): Promise<Record<string, unknown>> {
    try { return record(await this.#mutation("intent", "test_lmu_authority.accept(:'domain', :'epoch'::bigint, :'request'::jsonb->'request', nullif(:'request'::jsonb->'binding','null'::jsonb))",
      { operation: "accept", request: parseRequest(request), binding: binding === undefined ? null : parsePublicationInstallation(binding) })); }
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
      "SELECT coalesce((SELECT receipt FROM test_lmu_authority.intents WHERE domain_id=:'domain' AND kind='publication' AND attempt_id=:'attempt' AND request=:'request'::jsonb AND (history_era IS NULL OR history_era>(SELECT history_expired_through FROM test_lmu_authority.domains WHERE domain_id=:'domain'))),'null'::jsonb);",
      { domain: this.#domain, attempt: request.attemptId, request: JSON.stringify(request) }));
    return value === null ? { status: "unknown" } : { status: "known", receipt: parseReceipt(value) };
  }
  intent(request: PublicationRequest): Promise<Record<string, unknown> | undefined> { return this.#track(this.#intent(request)); }
  findIntent(attempt: string): Promise<Record<string, unknown> | undefined> {
    return this.#track(sql(this.#connection,
      "SELECT coalesce((SELECT jsonb_build_object('phase',phase,'receipt',receipt,'request',request,'kind',kind,'binding',binding) FROM test_lmu_authority.intents WHERE domain_id=:'domain' AND attempt_id=:'attempt' AND (history_era IS NULL OR history_era>(SELECT history_expired_through FROM test_lmu_authority.domains WHERE domain_id=:'domain'))),'null'::jsonb);",
      { domain: this.#domain, attempt }).then(text => { const value: unknown = JSON.parse(text); return value === null ? undefined : record(value); }));
  }
  async #intent(request: PublicationRequest | ManagementRequest, binding?: PublicationInstallation | null, includeExpired = false): Promise<Record<string, unknown> | undefined> {
    const value: unknown = JSON.parse(await sql(this.#connection,
      "SELECT coalesce((SELECT jsonb_build_object('phase',phase,'receipt',receipt,'request',request) FROM test_lmu_authority.intents WHERE domain_id=:'domain' AND attempt_id=:'attempt' AND request=:'request'::jsonb"
      + (binding === undefined ? "" : " AND binding IS NOT DISTINCT FROM nullif(:'binding'::jsonb,'null'::jsonb)")
      + (includeExpired ? "" : " AND (history_era IS NULL OR history_era>(SELECT history_expired_through FROM test_lmu_authority.domains WHERE domain_id=:'domain'))") + "),'null'::jsonb);",
      { domain: this.#domain, attempt: request.attemptId, request: JSON.stringify(request), ...(binding === undefined ? {} : { binding: JSON.stringify(binding) }) }));
    return value === null ? undefined : record(value);
  }
  async manage(input: ManagementRequest): Promise<ManagementResult> {
    const request = parseManagement(input);
    try { return parseManagementResult(await this.#mutation(request.action === "install" ? "intent" : "control",
      "test_lmu_authority.manage(:'domain', :'epoch'::bigint, :'request'::jsonb)", request)); }
    catch { return { status: "unknown" }; }
  }
  async finalizeInstall(input: ManagementRequest, acquisitionId: string, result: InstallOutcome): Promise<ManagementResult> {
    const payload = { operation: "finalize" as const, request: parseManagement(input), acquisitionId: identifier(acquisitionId), outcome: parseInstallOutcome(result) };
    try { return parseManagementResult(await this.#mutation("installation",
      "test_lmu_authority.finalize_install(:'domain', :'epoch'::bigint, :'request'::jsonb->'request', :'request'::jsonb->>'acquisitionId', :'request'::jsonb->'outcome')", payload)); }
    catch { return { status: "unknown" }; }
  }
  lookupManagement(input: ManagementRequest): Promise<ManagementLookup> { return this.#track(this.#lookupManagement(parseManagement(input))); }
  async #lookupManagement(request: ManagementRequest, includeExpired = false): Promise<ManagementLookup> {
    const original = await this.#intent(request, undefined, includeExpired);
    return original === undefined || original["receipt"] === null ? { status: "unknown" }
      : { status: "known", receipt: parseManagementReceipt(original["receipt"]) };
  }
  installedState(): Promise<InstalledState> {
    return this.#track(sql(this.#connection, "SELECT test_lmu_authority.installed_state(:'domain');", { domain: this.#domain })
      .then(value => parseInstalledState(JSON.parse(value))));
  }
  managementSnapshot(): Promise<CanonicalManagement> {
    return this.#track(sql(this.#connection, managementSnapshotSql, { domain: this.#domain })
      .then(value => parseCanonicalManagement(JSON.parse(value))));
  }
  async beginAcquisition(input: AcquisitionSelection): Promise<AcquisitionResult> {
    const selection = parseAcquisition(input);
    try { return parseAcquisitionResult(await this.#mutation("control",
      "test_lmu_authority.begin_acquisition(:'domain', :'epoch'::bigint, :'request'::jsonb->'selection')", { operation: "acquire", selection })); }
    catch { return { status: "unknown" }; }
  }
  async readyAcquisition(acquisitionId: string, input: ArtifactDescription): Promise<AcquisitionResult> {
    const description = parseDescription(input);
    try { return parseAcquisitionResult(await this.#mutation("control",
      "test_lmu_authority.ready_acquisition(:'domain', :'epoch'::bigint, :'request'::jsonb->>'acquisitionId', :'request'::jsonb->'description')", { operation: "ready", acquisitionId: identifier(acquisitionId), description })); }
    catch { return { status: "unknown" }; }
  }
  async cleanupAcquisition(acquisitionId: string, input: AcquisitionCleanup): Promise<AcquisitionResult> {
    const cleanup = parseCleanup(input);
    try { return parseAcquisitionResult(await this.#mutation("control",
      "test_lmu_authority.cleanup_acquisition(:'domain', :'epoch'::bigint, :'request'::jsonb->>'acquisitionId', :'request'::jsonb->'cleanup')", { operation: "cleanup", acquisitionId: identifier(acquisitionId), cleanup })); }
    catch { return { status: "unknown" }; }
  }
  async bindNativeAcquisition(acquisitionId: string, input: NativeBinding): Promise<AcquisitionResult> {
    const binding = parseNativeBinding(input);
    try { return parseAcquisitionResult(await this.#mutation("control",
      "test_lmu_authority.bind_native_acquisition(:'domain', :'epoch'::bigint, :'request'::jsonb->>'acquisitionId', :'request'::jsonb->'binding')",
      { operation: "bind-native", acquisitionId: identifier(acquisitionId), binding })); }
    catch { return { status: "unknown" }; }
  }
  async recoverNativeCleanup(priorEpoch: string, acquisitionId: string, input: NativeBinding, result: AcquisitionCleanup): Promise<AcquisitionResult> {
    assert.match(priorEpoch, /^[1-9]\d*$/u);
    const binding = parseNativeBinding(input); const cleanup = parseCleanup(result);
    try { return parseAcquisitionResult(await this.#mutation("control",
      "test_lmu_authority.recover_native_cleanup(:'domain', :'epoch'::bigint, (:'request'::jsonb->>'priorEpoch')::bigint, :'request'::jsonb->>'acquisitionId', :'request'::jsonb->'binding', :'request'::jsonb->'cleanup')",
      { operation: "recover-native", priorEpoch, acquisitionId: identifier(acquisitionId), binding, cleanup })); }
    catch { return { status: "unknown" }; }
  }
  async #acquisitionWitness(payload: Extract<NativePayload, { readonly operation: "acquire" | "ready" | "cleanup" | "bind-native" | "recover-native" }>): Promise<boolean> {
    let selector: string;
    if (payload.operation === "acquire") {
      selector = "acquisition_id=:'request'::jsonb#>>'{selection,acquisitionId}' AND selection=:'request'::jsonb->'selection'";
    } else {
      const meaning = payload.operation === "ready" ? "description=:'request'::jsonb->'description'"
        : payload.operation === "bind-native" ? "native_binding=:'request'::jsonb->'binding'"
        : "(original_cleanup=:'request'::jsonb->'cleanup' OR current_cleanup=:'request'::jsonb->'cleanup')"
          + (payload.operation === "recover-native" ? " AND owner_epoch::text=:'request'::jsonb->>'priorEpoch' AND native_binding=:'request'::jsonb->'binding'" : "");
      selector = "acquisition_id=:'request'::jsonb->>'acquisitionId' AND " + meaning;
    }
    const value = await sql(this.#connection, "SELECT EXISTS(SELECT 1 FROM test_lmu_authority.acquisitions WHERE domain_id=:'domain' AND " + selector + ");",
      { domain: this.#domain, request: JSON.stringify(payload) });
    assert.ok(value === "t" || value === "f"); return value === "t";
  }
  expiredHistory(attempt: string): Promise<boolean> {
    if (this.#state.history === undefined) { return Promise.resolve(false); }
    return this.#track(sql(this.#connection,
      "SELECT test_lmu_authority.history_expired(d,:'attempt') FROM test_lmu_authority.domains d WHERE domain_id=:'domain';",
    { domain: this.#domain, attempt: identifier(attempt) }).then(value => { assert.ok(value === "t" || value === "f"); return value === "t"; }));
  }
  historyState(): Promise<Record<string, unknown>> {
    return this.#track(sql(this.#connection, "SELECT test_lmu_authority.history_state(:'domain');", { domain: this.#domain })
      .then(value => record(JSON.parse(value))));
  }
  async historyControl(action: HistoryAction, request: HistoryRequest): Promise<Record<string, unknown>> {
    if ([...this.#flights.values()].some(flight => flight.kind === "history")) { return { status: "pending", reason: "history-control-unsettled" }; }
    const functions = { seal: "history_seal", rollover: "history_rollover", cutoff: "history_cutoff", delete: "history_delete" } as const;
    try {
      return record(await this.#mutation("history", "test_lmu_authority." + functions[action]
        + "(:'domain', :'epoch'::bigint, :'request'::jsonb->'request')",
      { operation: "history", action, request: parseHistoryRequest(request) }));
    } catch { return { status: "unknown" }; }
  }
  async #historyWitness(payload: Extract<NativePayload, { readonly operation: "history" }>): Promise<boolean> {
    const selected = payload.action === "seal" || payload.action === "rollover"
      ? "EXISTS(SELECT 1 FROM test_lmu_authority.history_eras e WHERE e.domain_id=d.domain_id AND e.request=:'request'::jsonb->'request' AND "
        + (payload.action === "seal" ? "e.seal_receipt" : "e.rollover_receipt") + " IS NOT NULL)"
      : "(:'request'::jsonb#>>'{request,era}')::bigint <= "
        + (payload.action === "cutoff" ? "d.history_expired_through" : "d.history_purged_through");
    const value = await sql(this.#connection, "SELECT EXISTS(SELECT 1 FROM test_lmu_authority.domains d WHERE d.domain_id=:'domain'"
      + " AND d.history_policy->>'incarnation'=:'request'::jsonb#>>'{request,incarnation}' AND " + selected + ");",
    { domain: this.#domain, request: JSON.stringify(payload) });
    assert.ok(value === "t" || value === "f"); return value === "t";
  }
  async #witness(flight: Flight): Promise<boolean> {
    const payload = flight.payload;
    if (payload === undefined) { return false; }
    if ("operation" in payload) {
      if (payload.operation === "history") { return await this.#historyWitness(payload); }
      if (payload.operation === "accept") { return await this.#intent(payload.request, payload.binding, true) !== undefined; }
      if (payload.operation === "finalize") { return (await this.#lookupManagement(payload.request, true)).status === "known"; }
      return this.#acquisitionWitness(payload);
    }
    const original = await this.#intent(payload, undefined, true);
    if (original === undefined) { return false; }
    if (flight.kind === "intent") { return true; }
    if (flight.kind === "preparation") { return original["phase"] !== "accepted"; }
    if (flight.kind === "control" && "candidate" in payload) { return original["phase"] === "interrupted" || original["receipt"] !== null; }
    return original["receipt"] !== null;
  }
  reconcileVisibility(): Promise<void> { return this.#track(this.#reconcileVisibility()); }
  async #reconcileVisibility(): Promise<void> {
    const recovery = Symbol("recovery"); this.#flights.set(recovery, { kind: "control", reconciliation: true, uncertain: false, commitConfirmed: false });
    const settled: symbol[] = [];
    for (const [token, flight] of this.#flights) {
      if (flight.reconciliation === true && token !== recovery) { settled.push(token); continue; }
      if (!flight.uncertain) { continue; }
      if (await this.#witness(flight) || flight.commitConfirmed) { settled.push(token); }
    }
    await this.#pause("control", "after-lookup");
    this.#install(await this.#nativeState("control"));
    for (const token of settled) { this.#flights.delete(token); }
    this.#flights.delete(recovery);
  }
  async interruptIntent(request: PublicationRequest): Promise<void> {
    await this.#mutation("control", "test_lmu_authority.interrupt_intent(:'domain', :'epoch'::bigint, :'request'::jsonb)", request);
  }
  async disable(): Promise<void> { await this.#mutation("control", "test_lmu_authority.control(:'domain', :'epoch'::bigint, 'disable')"); }
  invalidateBasis(): void {
    const token = Symbol("basis-control"); this.#flights.set(token, { kind: "control", uncertain: false, commitConfirmed: false });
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
