import type { VerifiedArtifactFacts } from "@extension-foundation/node-artifact";

/** Caller-owned transfer bytes; their presence grants no native or Host authority. */
export interface CohortContent {
  readonly facts: VerifiedArtifactFacts;
  readonly files: readonly { readonly path: string; readonly base64: string }[];
}

/** The evaluator needs content and separately trusted facts, never transport identity. */
export interface CohortLaunchContent {
  readonly expected: VerifiedArtifactFacts;
  readonly content: CohortContent;
}
