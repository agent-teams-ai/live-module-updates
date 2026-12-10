import { ArtifactCleanupError, createNodeArtifactVerifier, type VerifiedArtifactFacts } from "@extension-foundation/node-artifact";
import type { FormatPort } from "@fixture/portable-document";
import type { Resources } from "@get-modular/resources";
import { artifactRequest, composedFormatContract, type SignedArtifact, type SignedFormatInput } from "../../../module/ef-contract.ts";
import { createFiniteArtifactLoader } from "../../postgres-authority/artifact-loader.ts";
import type { ConfigureValue } from "../hosts/configured-format.js";
import type { ArtifactFormatSource, ArtifactFormats } from "../hosts/generation-owner.js";
import { requireFact, type NativeEnvironment } from "../hosts/environment.js";
import { knownPluginHooks } from "../../plugin-contract/plugin-points.ts";
import type { DocumentReply } from "@fixture/composed-document";
import type { createPluginAdmission } from "./plugin-admission.js";

interface FormatExports { readonly createConfiguredFormat: (config: ConfigureValue) => FormatPort }
interface Evaluation {
  readonly identity: string;
  readonly evaluationId: string;
  readonly facts: VerifiedArtifactFacts;
  readonly config: ConfigureValue;
}
function knownExports(value: unknown): value is FormatExports {
  return typeof value === "object" && value !== null && "createConfiguredFormat" in value
    && typeof value.createConfiguredFormat === "function";
}

/** The outer Node fixture supplies facts/factory only; existing GM and LMU retain construction/custody. */
export function createArtifactFormats(input: SignedFormatInput, environment: NativeEnvironment, open: () => boolean,
  plugins?: Awaited<ReturnType<typeof createPluginAdmission>>) {
  const tools = Object.freeze({ oras: Object.freeze({ ...input.tools.oras }), cosign: Object.freeze({ ...input.tools.cosign }) });
  const verifier = createNodeArtifactVerifier({ tools, stagingRoot: input.stagingRoot });
  const loader = createFiniteArtifactLoader();
  const evaluations: Evaluation[] = [];
  const calls: string[] = [];
  function source(value: SignedArtifact): ArtifactFormatSource {
    // Host-selected expectation is independent of the producer's advertised tuple.
    const request = { ...artifactRequest(structuredClone(value)), expected: composedFormatContract };
    const identity = JSON.stringify({ repository: request.repository, digest: request.digest,
      publisher: request.trustedPublisher.id, keyDigest: request.trustedPublisher.keyDigest, expected: composedFormatContract,
      recipe: "existing-composed-document/configured-format-v1", packageCohort: input.packageCohort });
    return Object.freeze({ identity, prepare: async (resources: Resources, config: ConfigureValue, generation: string) => {
      const recovery = await resources.setup<{ debt: ArtifactCleanupError | undefined }>({ name: "signed-format-verification",
        setup: () => ({ debt: undefined }), cleanup: owned => { if (owned.debt !== undefined) { throw owned.debt; } } });
      try {
        const verified = await verifier.verify(request);
        requireFact(verified.facts.digest === request.digest && verified.facts.repository === request.repository,
          "c.signed-exact-verified-artifact");
        const admitted = plugins?.admit(verified, generation, loader);
        const evaluated = await loader.evaluate(verified, { contract: composedFormatContract.contract,
          revision: composedFormatContract.revision, loader: composedFormatContract.loader,
          validate: (exports): exports is FormatExports => knownExports(exports) && (plugins === undefined || knownPluginHooks(exports)),
          authorize: facts => {
            const current = environment.authority.read();
            return facts === verified.facts && open() && !resources.signal.aborted
              && environment.authority.checkEffect(current.head.generationId, environment.authority.document().revision).status === "allowed";
          } });
        if (plugins !== undefined && admitted !== undefined) {
          requireFact(knownPluginHooks<DocumentReply>(evaluated.value), "c.signed-plugin-literal-exports");
          plugins.bind(generation, admitted, evaluated.value);
        }
        const factory = evaluated.value.createConfiguredFormat;
        evaluations.push(Object.freeze({ identity, evaluationId: evaluated.evaluationId, facts: evaluated.facts, config }));
        return () => { calls.push(identity); return factory(config); };
      } catch (cause) {
        // An original failed verification flight never silently discharges its staging custody.
        if (cause instanceof ArtifactCleanupError) { recovery.debt = cause; }
        throw cause;
      }
    } });
  }
  const formats: ArtifactFormats = Object.freeze({ initial: source(input.initial), candidate: source(input.candidate) });
  return { formats, inspect: () => ({ evaluations: [...evaluations], calls: [...calls], loader: loader.inspect() }) };
}
