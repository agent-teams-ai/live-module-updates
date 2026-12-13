import {
  copyPublicationRequest, copyPublicationResult, copyUpdateRequest, publicationBinding,
  type CandidateDescription, type Head, type PublicationReceipt, type PublicationRequest, type UpdateRequest,
} from "../models.ts";
import type { DurableStatus, HistoryLimits } from "./contract.ts";

export interface Original {
  readonly request: PublicationRequest;
  readonly epoch: string;
  readonly charge: number;
  disposition: "reserved" | "interrupted" | "completed";
  receipt?: PublicationReceipt;
}

export interface DomainState {
  readonly schemaVersion: 1 | 2;
  /** Permanent namespace for revision-bound intents in schema 2. Never rotates. */
  readonly intentNamespace?: string;
  readonly domainId: string;
  readonly incarnation: string;
  readonly initial: CandidateDescription;
  readonly history: HistoryLimits;
  epoch: string;
  owner: string;
  released: boolean;
  revision: string;
  basisRevision: string;
  candidate: CandidateDescription;
  head: Head;
  enabled: boolean;
  originals: Original[];
}

/** UTF-8 accounting agrees with the persisted PostgreSQL profile without Node or DOM globals. */
export function utf8ByteLength(value: string): number {
  let bytes = 0;
  for (const character of value) {
    const point = character.charCodeAt(0);
    bytes += character.length === 2 ? 4 : point < 0x80 ? 1 : point < 0x800 ? 2 : 3;
  }
  return bytes;
}

function containsControl(value: string): boolean {
  for (const character of value) {
    const point = character.codePointAt(0);
    if (point !== undefined && (point <= 0x1f || point === 0x7f)) { return true; }
  }
  return false;
}

export function identifier(value: unknown, label: string): string {
  if (typeof value !== "string" || value.length < 1 || !value.isWellFormed() || utf8ByteLength(value) > 256 || containsControl(value)) {
    throw new TypeError(label + " must be a nonempty well-formed identifier of at most 256 UTF-8 bytes without controls");
  }
  return value;
}

export function candidate(value: unknown): CandidateDescription {
  const copied = copyUpdateRequest({ attemptId: "candidate", candidate: value })?.candidate;
  if (!copied) { throw new TypeError("Invalid candidate description"); }
  for (const item of [copied.generationId, copied.closureId, copied.contract.id, copied.contract.revision]) { identifier(item, "Candidate field"); }
  return copied;
}

export function request(value: unknown): PublicationRequest {
  const copied = copyPublicationRequest(value);
  if (!copied || utf8ByteLength(copied.basis) > 1024) { throw new TypeError("Invalid publication request"); }
  identifier(copied.domainId, "Domain"); identifier(copied.attemptId, "Attempt");
  identifier(copied.expectedHead.generationId, "Expected generation"); identifier(copied.expectedHead.revision, "Expected revision");
  candidate(copied.candidate);
  return copied;
}

export function historyLimits(value: HistoryLimits): HistoryLimits {
  const { maxAttempts, maxBytes } = value;
  const retention: unknown = value.retention;
  if (!Number.isSafeInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > 4096
    || !Number.isSafeInteger(maxBytes) || maxBytes < 1024 || maxBytes > 16_777_216
    || (retention !== undefined && retention !== "recent")) {
    throw new TypeError("Explicit history limits require 1..4096 originals and 1024..16777216 reserved bytes");
  }
  return Object.freeze({ maxAttempts, maxBytes, ...(retention === undefined ? {} : { retention }) });
}

export function increment(value: string): string {
  if (!/^(?:0|[1-9][0-9]{0,18})$/u.test(value) || BigInt(value) >= 9_223_372_036_854_775_807n) {
    throw new Error("Authority revision space exhausted or invalid");
  }
  return String(BigInt(value) + 1n);
}

/** Existing durable revision doubles as the one-use admission token. No new counter. */
export function intentFor(state: DomainState, description: Omit<CandidateDescription, "generationId">): UpdateRequest {
  if (state.schemaVersion !== 2 || state.intentNamespace === undefined) { throw new Error("Recent history is not selected"); }
  const suffix = state.intentNamespace + "/" + state.revision;
  return Object.freeze({ attemptId: "intent/" + suffix, candidate: candidate({ ...description, generationId: "generation/" + suffix }) });
}

export function intentRevision(state: DomainState, value: UpdateRequest): string | undefined {
  if (state.schemaVersion !== 2 || state.intentNamespace === undefined) { return undefined; }
  const prefix = "intent/" + state.intentNamespace + "/";
  if (!value.attemptId.startsWith(prefix)) { return undefined; }
  const revision = value.attemptId.slice(prefix.length);
  if (!validCounter(revision)) { return undefined; }
  return value.candidate.generationId === "generation/" + state.intentNamespace + "/" + revision ? revision : undefined;
}

export function durableStatus(state: DomainState): DurableStatus {
  return Object.freeze({ domainId: state.domainId, incarnation: state.incarnation, revision: state.revision,
    candidate: candidate(state.candidate), head: Object.freeze({ ...state.head }), enabled: state.enabled });
}

export function basis(state: DomainState): string {
  return JSON.stringify([state.incarnation, state.epoch, state.basisRevision]);
}

export function charge(value: PublicationRequest): number {
  // Covers the original plus either receipt, both heads, bounded reason and later interrupted disposition.
  return utf8ByteLength(JSON.stringify(value)) * 3 + 2048;
}

export function originalFor(state: DomainState, value: PublicationRequest): Original | undefined {
  return state.originals.find(original => original.request.attemptId === value.attemptId);
}

export function sameRequest(left: PublicationRequest, right: PublicationRequest): boolean {
  return publicationBinding(left) === publicationBinding(right);
}

export function reservedBytes(state: DomainState): number {
  return state.originals.reduce((sum, original) => sum + original.charge, 0);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function record(value: unknown): Record<string, unknown> {
  if (!isRecord(value)) { throw new Error("Invalid durable authority record"); }
  return value;
}

function counter(value: unknown): string {
  if (typeof value !== "string") { throw new Error("Invalid durable counter"); }
  increment(value); return value;
}

function readOriginal(value: unknown): Original {
  const row = record(value);
  const original = request(row["request"]);
  const epoch = counter(row["epoch"]);
  const allocation = row["charge"];
  const disposition = row["disposition"];
  if (allocation !== charge(original) || (disposition !== "reserved" && disposition !== "interrupted" && disposition !== "completed")) {
    throw new Error("Invalid durable original allocation or disposition");
  }
  if (disposition !== "completed") {
    if (row["receipt"] !== undefined) { throw new Error("Uncompleted original has a receipt"); }
    return { request: original, epoch, charge: allocation, disposition };
  }
  const receipt = copyPublicationResult(row["receipt"], original);
  if (!receipt || (receipt.status !== "committed" && receipt.status !== "rejected")
    || utf8ByteLength(JSON.stringify(value)) > allocation) { throw new Error("Invalid durable publication receipt"); }
  return { request: original, epoch, charge: allocation, disposition, receipt };
}

function validateRecentState(state: DomainState): void {
  if (state.schemaVersion === 2) {
    let previous = 0n;
    for (const original of state.originals) {
      const revision = intentRevision(state, original.request);
      if (revision === undefined || BigInt(revision) <= previous || BigInt(revision) >= BigInt(state.revision)) {
        throw new Error("Invalid revision-bound original history");
      }
      previous = BigInt(revision);
    }
    if (state.candidate.generationId !== state.initial.generationId) {
      const prefix = "generation/" + identifier(state.intentNamespace, "Intent namespace") + "/";
      const revision = state.candidate.generationId.slice(prefix.length);
      if (!state.candidate.generationId.startsWith(prefix) || !validCounter(revision)
        || BigInt(revision) >= BigInt(state.revision)) { throw new Error("Invalid current revision-bound generation"); }
    }
  }
}

function validCounter(value: string): boolean {
  try { counter(value); return true; } catch { return false; }
}

function validateDurableInvariants(state: DomainState, value: unknown): void {
  const attempts = new Set(state.originals.map(original => original.request.attemptId));
  const generations = new Set([state.initial.generationId, ...state.originals.map(original => original.request.candidate.generationId)]);
  if (attempts.size !== state.originals.length || generations.size !== state.originals.length + 1
    || state.candidate.generationId !== state.head.generationId || reservedBytes(state) > state.history.maxBytes
    || state.originals.some(original => original.request.domainId !== state.domainId)
    || utf8ByteLength(JSON.stringify(value)) > state.history.maxBytes + 8192) { throw new Error("Durable authority invariants do not hold"); }
}

export function readState(value: unknown): DomainState {
  const row = record(value);
  const limits = record(row["history"]);
  const maxAttempts = limits["maxAttempts"]; const maxBytes = limits["maxBytes"];
  if (typeof maxAttempts !== "number" || typeof maxBytes !== "number") { throw new Error("Invalid durable history profile"); }
  const retention = limits["retention"];
  if (retention !== undefined && retention !== "recent") { throw new Error("Invalid durable retention policy"); }
  const history = historyLimits({ maxAttempts, maxBytes, ...(retention === undefined ? {} : { retention }) });
  const schema = row["schemaVersion"];
  if ((schema !== 1 && schema !== 2) || (schema === 2) !== (retention === "recent")) {
    throw new Error("Unsupported durable authority schema");
  }
  const namespace = row["intentNamespace"];
  if (schema === 2 && (typeof namespace !== "string" || !/^[a-f0-9-]{36}$/u.test(namespace))) { throw new Error("Invalid durable intent namespace"); }
  const head = record(row["head"]); const values = row["originals"];
  if (typeof row["enabled"] !== "boolean" || typeof row["released"] !== "boolean" || !Array.isArray(values) || values.length > history.maxAttempts) { throw new Error("Unsupported durable authority schema"); }
  const state: DomainState = {
    schemaVersion: schema, ...(schema === 2 ? { intentNamespace: identifier(namespace, "Intent namespace") } : {}),
    domainId: identifier(row["domainId"], "Domain"), incarnation: identifier(row["incarnation"], "Incarnation"),
    initial: candidate(row["initial"]), history,
    epoch: counter(row["epoch"]), owner: identifier(row["owner"], "Owner"), revision: counter(row["revision"]), basisRevision: counter(row["basisRevision"]),
    released: row["released"],
    candidate: candidate(row["candidate"]), head: { generationId: identifier(head["generationId"], "Generation"), revision: counter(head["revision"]) },
    enabled: row["enabled"], originals: values.map(readOriginal),
  };
  validateDurableInvariants(state, value);
  validateRecentState(state);
  return state;
}

export function interruptReservations(state: DomainState): void {
  for (const original of state.originals) { if (original.disposition === "reserved") { original.disposition = "interrupted"; } }
}
