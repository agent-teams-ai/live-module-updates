import type { CandidateDescription, Head, PublicationReceipt, PublicationRequest, PublicationResult } from "../models.ts";
import type { DomainState } from "./state.ts";

export interface HistoryLimits {
  /** Default is lifetime history. Recent history is explicit, with revision-bound update intents. */
  readonly retention?: "recent";
  /** Retained originals, including failed/interrupted preparations. Restart never resets the journal. */
  readonly maxAttempts: number;
  /** Reserved worst-case UTF-8 receipt bytes; not database/WAL/disk accounting. */
  readonly maxBytes: number;
}

/** Canonical committed metadata only. Reading it never acquires a serving owner. */
export interface DurableStatus {
  readonly domainId: string;
  readonly incarnation: string;
  readonly revision: string;
  readonly candidate: CandidateDescription;
  readonly head: Head;
  readonly enabled: boolean;
}

export interface HostSnapshot {
  readonly domainId: string;
  readonly incarnation: string;
  readonly ownerEpoch: string;
  /** Monotonic durable mutation revision, distinct from the committed head revision. */
  readonly revision: string;
  readonly candidate: CandidateDescription;
  readonly head: Head;
  readonly basis: string;
  readonly enabled: boolean;
  readonly serving: boolean;
  readonly sealed: boolean;
  readonly pendingCalls: number;
  readonly uncertainMutations: number;
  readonly history: HistoryLimits & { readonly attempts: number; readonly reservedBytes: number };
}

export type OriginalLookup =
  | { readonly status: "unknown" }
  | { readonly status: "known"; readonly request: PublicationRequest;
      readonly disposition: "reserved" | "interrupted" | "completed"; readonly receipt?: PublicationReceipt };

export interface HostCloseResult {
  readonly complete: boolean;
  readonly runtimeReleased: boolean;
  readonly bootstrapReleased: boolean;
  readonly pendingCalls: number;
  readonly uncertainMutations: number;
}

/** Native exclusion is held until the actual Host and authority custody have ended. */
export interface AuthorityClaim {
  readonly check: () => void;
  readonly release: () => void | PromiseLike<void>;
}

/** Private, operation-specific persistence seam; each mutation owns its native atomic transaction. */
export interface AuthorityPersistence {
  readonly read: (domain: string) => Promise<DomainState | undefined>;
  readonly reserve: (domain: string, owner: string, epoch: string, request: PublicationRequest) => Promise<void>;
  readonly publish: (domain: string, owner: string, epoch: string, request: PublicationRequest) => Promise<PublicationResult>;
  readonly original: (domain: string, attemptId: string) => Promise<OriginalLookup>;
  readonly control: (domain: string, owner: string, epoch: string, enabled?: boolean) => Promise<void>;
  readonly fence: (domain: string, owner: string, epoch: string) => Promise<void>;
  readonly release: (domain: string, owner: string, epoch: string) => Promise<void>;
}
