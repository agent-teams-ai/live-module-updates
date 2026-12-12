import type { CandidateDescription, Head, PublicationReceipt, PublicationRequest } from "../../application/models.ts";

/** One selected Linux/Node PostgreSQL pool. These are ordinary connection values, not ORM configuration. */
export interface PostgresAuthorityConnection {
  readonly host: string;
  readonly port?: number;
  readonly database: string;
  readonly user: string;
  readonly password?: string;
  readonly poolSize?: number;
}

export interface PostgresHistoryLimits {
  /** Lifetime originals, including failed/interrupted preparations. Restart never resets this limit. */
  readonly maxAttempts: number;
  /** Reserved worst-case UTF-8 receipt bytes; not database/WAL/disk accounting. */
  readonly maxBytes: number;
}

export interface ExclusiveProcessLock {
  /** Stable absolute regular-file path. Never unlink or replace it while this domain exists. */
  readonly path: string;
  /** Inherited descriptor held by this exact PID through flock --no-fork --nonblock. */
  readonly fd: number;
}

export interface PostgresDomainOptions {
  readonly domainId: string;
  readonly incarnation: string;
  /** Immutable creation descriptor, repeated on reopen; the committed candidate is reconstructed separately. */
  readonly initial: CandidateDescription;
  readonly history: PostgresHistoryLimits;
  readonly lock: ExclusiveProcessLock;
}

export interface PostgresHostSnapshot {
  readonly domainId: string;
  readonly incarnation: string;
  readonly ownerEpoch: string;
  readonly candidate: CandidateDescription;
  readonly head: Head;
  readonly basis: string;
  readonly enabled: boolean;
  readonly serving: boolean;
  readonly sealed: boolean;
  readonly pendingCalls: number;
  readonly uncertainMutations: number;
  readonly history: PostgresHistoryLimits & { readonly attempts: number; readonly reservedBytes: number };
}

export type PostgresOriginalLookup =
  | { readonly status: "unknown" }
  | { readonly status: "known"; readonly request: PublicationRequest;
      readonly disposition: "reserved" | "interrupted" | "completed"; readonly receipt?: PublicationReceipt };

export interface PostgresHostCloseResult {
  readonly complete: boolean;
  readonly runtimeReleased: boolean;
  readonly bootstrapReleased: boolean;
  readonly pendingCalls: number;
  readonly uncertainMutations: number;
}
