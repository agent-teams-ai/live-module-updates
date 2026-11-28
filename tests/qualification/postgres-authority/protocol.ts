import assert from "node:assert/strict";
import type { AuthoritySnapshot, CandidateDescription, PublicationReceipt, PublicationRequest } from "../../../src/index.ts";
import type { PgConnection } from "./infrastructure.ts";

export interface State extends AuthoritySnapshot {
  readonly stateRevision: string;
  readonly ownerEpoch: string;
  readonly enabled: boolean;
}
export interface HostConfig {
  readonly connection: PgConnection;
  readonly domain: string;
  readonly directory: string;
  readonly mode: "runtime" | "laws";
  readonly law?: string;
  readonly unsafeGate?: boolean;
  readonly maxAttempts?: number;
  readonly ingress?: { readonly path: string; readonly document: string };
  readonly unsafeEarlyIngressRelease?: boolean;
  readonly incompleteInitialRelease?: boolean;
}
export type DocumentCall = ({ readonly kind: "text"; readonly text: string } | { readonly kind: "document" }) & { readonly hold?: string };
export type BarrierPhase = "after-commit" | "after-readback" | "after-lookup";
export type MutationKind = "intent" | "preparation" | "publication" | "control";
export interface NativeBarrier { readonly phase: "before-row" | "after-row"; readonly key: string }
export type Emit = (message: Readonly<Record<string, unknown>>) => void;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
export function record(value: unknown): Record<string, unknown> {
  assert.ok(isRecord(value));
  return value;
}
export function string(value: unknown): string { assert.equal(typeof value, "string"); assert.ok(typeof value === "string"); return value; }
export function identifier(value: unknown): string { const id = string(value); assert.match(id, /^[A-Za-z0-9:/._-]{1,128}$/u); return id; }
export function candidate(generationId: string): CandidateDescription {
  assert.match(generationId, /^[A-Z][A-Z0-9_-]{0,31}$/u);
  return { generationId, closureId: "fixture/" + generationId, contract: { id: "document-operation", revision: "1" }, profile: "cooperative-operation-v1" };
}
export function parseRequest(value: unknown): PublicationRequest {
  const r = record(value); const c = record(r["candidate"]); const contract = record(c["contract"]); const head = record(r["expectedHead"]);
  assert.deepEqual(Object.keys(r).toSorted(), ["attemptId", "basis", "candidate", "domainId", "expectedHead"]);
  assert.deepEqual(Object.keys(c).toSorted(), ["closureId", "contract", "generationId", "profile"]);
  assert.deepEqual(Object.keys(head).toSorted(), ["generationId", "revision"]);
  assert.deepEqual(contract, { id: "document-operation", revision: "1" });
  const selected = candidate(string(c["generationId"]));
  assert.equal(c["closureId"], selected.closureId); assert.equal(c["profile"], selected.profile);
  const revision = string(head["revision"]); const basis = string(r["basis"]);
  assert.match(revision, /^head\/\d+$/u); assert.match(basis, /^basis\/\d+$/u);
  const generationId = string(head["generationId"]); assert.match(generationId, /^[A-Z][A-Z0-9_-]{0,31}$/u);
  return { domainId: identifier(r["domainId"]), attemptId: identifier(r["attemptId"]), candidate: selected,
    expectedHead: { generationId, revision }, basis };
}
export function parseState(value: unknown): State {
  const r = record(value); const head = record(r["head"]);
  const stateRevision = string(r["stateRevision"]); const ownerEpoch = string(r["ownerEpoch"]);
  assert.match(stateRevision, /^\d+$/u); assert.match(ownerEpoch, /^[1-9]\d*$/u);
  const enabled = r["enabled"]; assert.equal(typeof enabled, "boolean"); assert.ok(typeof enabled === "boolean");
  return { domainId: identifier(r["domainId"]), head: { generationId: identifier(head["generationId"]), revision: string(head["revision"]) },
    basis: string(r["basis"]), stateRevision, ownerEpoch, enabled };
}
export function parseReceipt(value: unknown): PublicationReceipt {
  const r = record(value); const request = parseRequest(r["request"]); const previous = record(r["previousHead"]);
  const previousHead = { generationId: identifier(previous["generationId"]), revision: string(previous["revision"]) };
  if (r["status"] === "committed") {
    const head = record(r["head"]);
    return { status: "committed", request, previousHead, head: { generationId: identifier(head["generationId"]), revision: string(head["revision"]) } };
  }
  assert.equal(r["status"], "rejected");
  return { status: "rejected", request, previousHead, reason: string(r["reason"]) };
}
export function parseConfig(value: unknown): HostConfig {
  const r = record(value); const p = record(r["connection"]); const mode = r["mode"];
  assert.ok(mode === "runtime" || mode === "laws");
  const connection: PgConnection = { bin: string(p["bin"]), socket: string(p["socket"]), database: string(p["database"]), user: string(p["user"]) };
  const maxAttempts = r["maxAttempts"]; assert.ok(maxAttempts === undefined || (typeof maxAttempts === "number" && Number.isSafeInteger(maxAttempts) && maxAttempts >= 1 && maxAttempts <= 32));
  const ingress = r["ingress"] === undefined ? undefined : record(r["ingress"]);
  return { connection, domain: identifier(r["domain"]), directory: string(r["directory"]), mode,
    ...(mode === "laws" ? { law: identifier(r["law"]) } : {}),
    ...(maxAttempts === undefined ? {} : { maxAttempts }),
    ...(ingress === undefined ? {} : { ingress: { path: string(ingress["path"]), document: string(ingress["document"]) } }),
    ...(r["unsafeEarlyIngressRelease"] === true ? { unsafeEarlyIngressRelease: true } : {}),
    ...(r["incompleteInitialRelease"] === true ? { incompleteInitialRelease: true } : {}),
    ...(r["unsafeGate"] === true ? { unsafeGate: true } : {}) };
}

/** Caller purpose-specific SQL, never arbitrary RPC SQL accepted from plugins. */
export function transaction(expression: string, applicationName: string, barrier?: NativeBarrier): { readonly text: string; readonly variables: Readonly<Record<string, string>> } {
  return { text: "SELECT set_config('application_name', :'application', false) AS ignored \\gset\nBEGIN;\n"
    + "SELECT set_config('test_lmu.barrier_phase', :'barrier_phase', true) AS selected_phase, set_config('test_lmu.barrier_key', :'barrier_key', true) AS selected_key \\gset\n"
    + "SELECT " + expression + " AS reply \\gset\nCOMMIT;\n\\echo :reply\n",
  variables: { application: applicationName, barrier_phase: barrier?.phase ?? "", barrier_key: barrier?.key ?? "" } };
}

export function requestFor(state: AuthoritySnapshot, attemptId: string, generation: string): PublicationRequest {
  return { domainId: state.domainId, attemptId: identifier(attemptId), candidate: candidate(generation), expectedHead: { ...state.head }, basis: state.basis };
}
