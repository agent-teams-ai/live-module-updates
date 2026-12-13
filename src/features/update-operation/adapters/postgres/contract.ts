import type { CandidateDescription } from "../../application/models.ts";
import type { HistoryLimits as PostgresHistoryLimits } from "../../application/durable/contract.ts";
export type {
  HistoryLimits as PostgresHistoryLimits, HostSnapshot as PostgresHostSnapshot,
  OriginalLookup as PostgresOriginalLookup, HostCloseResult as PostgresHostCloseResult,
} from "../../application/durable/contract.ts";

/** One selected Linux/Node PostgreSQL pool. These are ordinary connection values, not ORM configuration. */
export interface PostgresAuthorityConnection {
  readonly host: string;
  readonly port?: number;
  readonly database: string;
  readonly user: string;
  readonly password?: string;
  readonly poolSize?: number;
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

export type { DurableStatus } from "../../application/durable/contract.ts";
