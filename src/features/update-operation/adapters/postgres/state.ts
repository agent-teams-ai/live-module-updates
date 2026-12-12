import {
  copyPublicationRequest, copyPublicationResult, copyUpdateRequest, publicationBinding,
  type CandidateDescription, type Head, type PublicationReceipt, type PublicationRequest,
} from "../../application/models.ts";
import type { PostgresHistoryLimits } from "./contract.ts";
import type { LockIdentity } from "./lock.ts";

export interface Original {
  readonly request: PublicationRequest;
  readonly epoch: string;
  readonly charge: number;
  disposition: "reserved" | "interrupted" | "completed";
  receipt?: PublicationReceipt;
}

export interface DomainState {
  readonly schemaVersion: 1;
  readonly domainId: string;
  readonly incarnation: string;
  readonly initial: CandidateDescription;
  readonly lock: LockIdentity;
  readonly history: PostgresHistoryLimits;
  epoch: string;
  owner: string;
  processIdentity: string;
  released: boolean;
  revision: string;
  basisRevision: string;
  candidate: CandidateDescription;
  head: Head;
  enabled: boolean;
  originals: Original[];
}

function containsControl(value: string): boolean {
  for (const character of value) {
    const point = character.codePointAt(0);
    if (point !== undefined && (point <= 0x1f || point === 0x7f)) { return true; }
  }
  return false;
}

export function identifier(value: unknown, label: string): string {
  if (typeof value !== "string" || value.length < 1 || !value.isWellFormed() || Buffer.byteLength(value) > 256 || containsControl(value)) {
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
  if (!copied || Buffer.byteLength(copied.basis) > 1024) { throw new TypeError("Invalid publication request"); }
  identifier(copied.domainId, "Domain"); identifier(copied.attemptId, "Attempt");
  identifier(copied.expectedHead.generationId, "Expected generation"); identifier(copied.expectedHead.revision, "Expected revision");
  candidate(copied.candidate);
  return copied;
}

export function historyLimits(value: PostgresHistoryLimits): PostgresHistoryLimits {
  const { maxAttempts, maxBytes } = value;
  if (!Number.isSafeInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > 4096
    || !Number.isSafeInteger(maxBytes) || maxBytes < 1024 || maxBytes > 16_777_216) {
    throw new TypeError("Explicit history limits require 1..4096 originals and 1024..16777216 reserved bytes");
  }
  return Object.freeze({ maxAttempts, maxBytes });
}

export function increment(value: string): string {
  if (!/^(?:0|[1-9][0-9]{0,18})$/u.test(value) || BigInt(value) >= 9_223_372_036_854_775_807n) {
    throw new Error("Authority revision space exhausted or invalid");
  }
  return String(BigInt(value) + 1n);
}

export function basis(state: DomainState): string {
  return JSON.stringify([state.incarnation, state.epoch, state.basisRevision]);
}

export function charge(value: PublicationRequest): number {
  // Covers the original plus either receipt, both heads, bounded reason and later interrupted disposition.
  return Buffer.byteLength(JSON.stringify(value)) * 3 + 2048;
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
    || Buffer.byteLength(JSON.stringify(value)) > allocation) { throw new Error("Invalid durable publication receipt"); }
  return { request: original, epoch, charge: allocation, disposition, receipt };
}

export function readState(value: unknown): DomainState {
  const row = record(value);
  const limits = record(row["history"]);
  const maxAttempts = limits["maxAttempts"]; const maxBytes = limits["maxBytes"];
  if (typeof maxAttempts !== "number" || typeof maxBytes !== "number") { throw new Error("Invalid durable history profile"); }
  const history = historyLimits({ maxAttempts, maxBytes });
  const lock = record(row["lock"]); const path = lock["path"];
  const head = record(row["head"]); const values = row["originals"];
  if (row["schemaVersion"] !== 1 || typeof row["enabled"] !== "boolean" || typeof row["released"] !== "boolean" || typeof path !== "string"
    || path.length > 4096 || !Array.isArray(values) || values.length > history.maxAttempts) { throw new Error("Unsupported durable authority schema"); }
  const state: DomainState = {
    schemaVersion: 1, domainId: identifier(row["domainId"], "Domain"), incarnation: identifier(row["incarnation"], "Incarnation"),
    initial: candidate(row["initial"]), lock: { path, device: identifier(lock["device"], "Device"), inode: identifier(lock["inode"], "Inode") }, history,
    epoch: counter(row["epoch"]), owner: identifier(row["owner"], "Owner"), revision: counter(row["revision"]), basisRevision: counter(row["basisRevision"]),
    processIdentity: identifier(row["processIdentity"], "Process owner"), released: row["released"],
    candidate: candidate(row["candidate"]), head: { generationId: identifier(head["generationId"], "Generation"), revision: counter(head["revision"]) },
    enabled: row["enabled"], originals: values.map(readOriginal),
  };
  const attempts = new Set(state.originals.map(original => original.request.attemptId));
  const generations = new Set([state.initial.generationId, ...state.originals.map(original => original.request.candidate.generationId)]);
  if (attempts.size !== state.originals.length || generations.size !== state.originals.length + 1
    || state.candidate.generationId !== state.head.generationId || reservedBytes(state) > history.maxBytes
    || state.originals.some(original => original.request.domainId !== state.domainId)
    || Buffer.byteLength(JSON.stringify(value)) > history.maxBytes + 8192) { throw new Error("Durable authority invariants do not hold"); }
  return state;
}

export function interruptReservations(state: DomainState): void {
  for (const original of state.originals) { if (original.disposition === "reserved") { original.disposition = "interrupted"; } }
}
