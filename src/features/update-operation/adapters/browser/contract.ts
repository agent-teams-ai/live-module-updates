import type { CandidateDescription } from "../../application/models.ts";
import type { HistoryLimits, HostCloseResult, HostSnapshot, OriginalLookup } from "../../application/durable/contract.ts";

export interface BrowserAuthorityOptions {
  /** A stable, application-owned IndexedDB name in this origin and storage partition. */
  readonly databaseName: string;
  /** required is the default. best-effort explicitly accepts browser eviction. Never requests permission. */
  readonly persistence?: "required" | "best-effort";
}

export interface BrowserDomainOptions {
  readonly domainId: string;
  readonly incarnation: string;
  /** Immutable creation descriptor, repeated on reopen; the committed candidate is reconstructed separately. */
  readonly initial: CandidateDescription;
  readonly history: BrowserHistoryLimits;
}

export type BrowserHistoryLimits = HistoryLimits;
export type BrowserHostSnapshot = HostSnapshot;
export type BrowserOriginalLookup = OriginalLookup;
export type BrowserHostCloseResult = HostCloseResult;
export type BrowserAuthorityRefusalCode = "unsupported-platform" | "persistence-required" | "domain-busy"
  | "domain-missing" | "domain-exists" | "domain-mismatch" | "storage-unavailable" | "schema-incompatible" | "storage-blocked";

/** Definite admission refusal. A later mutation's transport failure is not a publication receipt. */
export class BrowserAuthorityRefused extends Error {
  readonly code: BrowserAuthorityRefusalCode;
  constructor(code: BrowserAuthorityRefusalCode, message: string, options?: ErrorOptions) {
    super(message, options); this.name = "BrowserAuthorityRefused"; this.code = code;
  }
}

export type { DurableStatus } from "../../application/durable/contract.ts";
