import type { ArtifactRequest, NativeExecutable, NodeArtifactTools } from "@extension-foundation/node-artifact";
import type { LoaderLimits } from "../qualification/postgres-authority/artifact-loader.ts";

/** Test transport only; the public verifier receives its real Uint8Array request. */
export type SignedArtifact = Omit<ArtifactRequest, "signatureBundle"> & { readonly signatureBytes: readonly number[] };

export interface EfFixtureInput {
  readonly tools: NodeArtifactTools;
  readonly artifact: SignedArtifact;
  readonly limits?: LoaderLimits;
  readonly revokeDuringValidation?: boolean;
}

export interface RegistryTools extends NodeArtifactTools { readonly registry: NativeExecutable }

/** Private Linux Node binding of the existing consumer-owned fixture/format revision. */
export const composedFormatContract = Object.freeze({ target: "node/linux/x64", scope: "lmu/composed-document",
  contract: "fixture/format", revision: 1, loader: "lmu-composed-format-v1" });

export interface SignedFormatInput {
  readonly tools: NodeArtifactTools;
  readonly initial: SignedArtifact;
  readonly candidate: SignedArtifact;
  readonly stagingRoot: string;
  readonly packageCohort: string;
  /** Private complete windows: install A, then update within the captured A/B pair. */
  readonly pluginCatalog?: {
    readonly snapshot: string;
    readonly entries: readonly { readonly digest: string; readonly metadata: string }[];
  };
}

/** This export contract belongs to the document Host, not to EF or LMU. */
export interface DocumentFormatter { readonly format: (text: string) => string }

export type EfCaseName = "signed-overlap" | "signed-close-drain" | "tampered-signature" | "tampered-bytes" | "revoked-evaluation" | "closed-before-evaluation";
export type EfLoaderCase = "evaluation-budget" | "source-byte-budget" | "encoded-byte-budget" | "failed-import-budget"
  | "failed-exports-budget" | "asset-byte-budget" | "asset-copy-budget" | "asset-count-budget" | "revoked-after-import";

export function artifactRequest(value: SignedArtifact): ArtifactRequest {
  const { signatureBytes, ...request } = value;
  return { ...request, signatureBundle: Uint8Array.from(signatureBytes) };
}

export function isDocumentFormatter(value: unknown): value is DocumentFormatter {
  return typeof value === "object" && value !== null && "format" in value && typeof value.format === "function";
}

export const artifactContract = Object.freeze({ target: "node/linux/x64", scope: "lmu/document",
  contract: "lmu/document-formatter", revision: 1, loader: "lmu-document-formatter-v1" });
