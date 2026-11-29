import { ArtifactError, type ArtifactBinding, type VerifiedArtifactFacts, type VerifiedNodeArtifact } from "@extension-foundation/node-artifact";

export interface LoaderLimits {
  readonly evaluations: number;
  readonly sourceBytes: number;
  readonly encodedSourceBytes: number;
  readonly assetBytes: number;
  readonly assetCopies: number;
  readonly assetCopyBytes: number;
}
type Refusal = keyof LoaderLimits;
type Consumption = { -readonly [K in keyof LoaderLimits]: number };

/** Finite TEST Host policy; these are proxy budgets, not native heap/unload claims. */
export const defaultLoaderLimits: LoaderLimits = Object.freeze({ evaluations: 8, sourceBytes: 1024 * 1024,
  encodedSourceBytes: 2 * 1024 * 1024, assetBytes: 1024 * 1024, assetCopies: 8, assetCopyBytes: 64 * 1024 });

function cost(facts: VerifiedArtifactFacts): Pick<LoaderLimits, "sourceBytes" | "encodedSourceBytes" | "assetBytes"> {
  const sourceBytes = facts.files.filter(file => file.kind === "module").reduce((sum, file) => sum + file.size, 0);
  const assetBytes = facts.files.filter(file => file.kind === "asset").reduce((sum, file) => sum + file.size, 0);
  // Exact base64 payload length for the verified UTF-8 source. The fixed URI
  // header/UUID overhead is bounded separately by evaluation count, not included.
  return { sourceBytes, encodedSourceBytes: 4 * Math.ceil(sourceBytes / 3), assetBytes };
}
function evaluationCost(facts: VerifiedArtifactFacts): Pick<LoaderLimits, "evaluations" | "sourceBytes" | "encodedSourceBytes" | "assetBytes"> {
  return { evaluations: 1, ...cost(facts) };
}

/** One serving Host owns this account; failed evaluation or child retirement never refunds it. */
export function createFiniteArtifactLoader(input: LoaderLimits = defaultLoaderLimits) {
  const limits: LoaderLimits = Object.freeze({ evaluations: input.evaluations, sourceBytes: input.sourceBytes,
    encodedSourceBytes: input.encodedSourceBytes, assetBytes: input.assetBytes, assetCopies: input.assetCopies, assetCopyBytes: input.assetCopyBytes });
  if (!Object.values(limits).every(value => Number.isSafeInteger(value) && value >= 0)) {
    throw new TypeError("Loader limits must be explicit nonnegative safe integers");
  }
  const used: Consumption = { evaluations: 0, sourceBytes: 0, encodedSourceBytes: 0, assetBytes: 0, assetCopies: 0, assetCopyBytes: 0 };
  let refusal: Refusal | undefined;
  function reserve(request: Partial<LoaderLimits>): boolean {
    for (const key of Object.keys(request) as Refusal[]) {
      const amount = request[key];
      if (amount === undefined || !Number.isSafeInteger(amount) || amount < 0 || amount > limits[key] - used[key]) {
        refusal = key; return false;
      }
    }
    for (const key of Object.keys(request) as Refusal[]) { used[key] += request[key] ?? 0; }
    return true;
  }
  return {
    inspect: () => ({ limits, used: { ...used }, refusal }),
    captureForCohort: (verified: VerifiedNodeArtifact, authorize: () => boolean) => {
      const facts = verified.facts;
      const assets = facts.files.filter(file => file.kind === "asset");
      // A child is a placement of the same finite evaluation, not a fresh
      // loader account. Charge the detached transfer before copying any bytes.
      if (!authorize() || !reserve({ ...evaluationCost(facts), assetCopies: assets.length,
        assetCopyBytes: assets.reduce((sum, file) => sum + file.size, 0) })) {
        throw new ArtifactError("artifact.denied", "Host cohort evaluation/transfer budget exhausted");
      }
      const captured = verified.copyContent();
      if (!authorize()) { throw new ArtifactError("artifact.denied", "Host authority changed during capture"); }
      return captured;
    },
    evaluate: async <Value>(verified: VerifiedNodeArtifact, binding: ArtifactBinding<Value>) => {
      const facts = verified.facts;
      const originalAuthorize = binding.authorize;
      const request = evaluationCost(facts);
      let charged = false;
      const authorize = (current: VerifiedArtifactFacts): boolean => {
        // Every callback observes current authority, including the post-import
        // check; an earlier reservation is neither a grant nor another debit.
        if (current !== facts || !originalAuthorize(current)) { return false; }
        if (charged) { return true; }
        if (!reserve(request)) { return false; }
        charged = true; return true;
      };
      const evaluated = await verified.evaluate({ ...binding, authorize });
      // The retained EF archive checks only before import. This is the Host's
      // additional current-authority check before exporting the evaluated value.
      if (!authorize(evaluated.facts)) { throw new ArtifactError("artifact.denied", "Host authority changed during evaluation"); }
      return evaluated;
    },
    readAsset: (verified: VerifiedNodeArtifact, path: string): Uint8Array => {
      const file = verified.facts.files.find(entry => entry.kind === "asset" && entry.path === path);
      if (file === undefined) { throw new ArtifactError("artifact.input", "Unknown verified asset"); }
      if (!reserve({ assetCopies: 1, assetCopyBytes: file.size })) {
        throw new ArtifactError("artifact.denied", "Host asset-copy budget exhausted");
      }
      const bytes = verified.readAsset(path);
      if (bytes.byteLength !== file.size) { throw new Error("Verified asset copy size changed"); }
      return bytes;
    },
  };
}
