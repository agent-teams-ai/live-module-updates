import { createResourcesPreparation } from "live-module-updates/resources";
import type { CandidateDescription, CompatibilityPort } from "live-module-updates";
import { createDocumentEntry, prepareClosure, type DocumentCommand, type DocumentOperationPorts, type DocumentReply } from "@fixture/composed-document";
import { plainFormatProvider, markedFormatProvider, type FormatProvider } from "@fixture/portable-document-gm";
import type { FormatPort } from "@fixture/portable-document";
import type { Resources } from "@get-modular/resources";
import { authorFormatProvider } from "./author-format.js";
import { requireFact, type ArtifactInputs, type FormatObservation, type NativeEnvironment } from "./environment.js";
import { createDocumentStreams } from "./document-stream-source.js";
import type { PlanOccurrence } from "./cohort-preview.js";
import { createConfiguredFormat, type ConfigureValue } from "./configured-format.js";
import { decorateEntry, type DecorationFactory } from "./decorated-entry.js";

/** Private TEST construction input; no library or browser artifact contract is exported. */
export interface ArtifactFormatSource {
  readonly identity: string;
  readonly prepare: (resources: Resources, config: ConfigureValue, generation: string) => Promise<() => FormatPort>;
}
export interface ArtifactFormats {
  readonly initial: ArtifactFormatSource;
  readonly candidate: ArtifactFormatSource;
}

export interface GenerationOptions {
  readonly samePlan?: boolean;
  readonly artifactFormats?: ArtifactFormats;
  readonly decorators?: DecorationFactory;
}

interface FactoryBinding {
  readonly candidate: CandidateDescription;
  readonly provider: FormatProvider;
  readonly prepare?: (resources: Resources) => Promise<() => FormatPort>;
}

function sameCandidate(left: CandidateDescription, right: CandidateDescription): boolean {
  return left.generationId === right.generationId && left.closureId === right.closureId && Object.is(left.profile, right.profile)
    && left.contract.id === right.contract.id && left.contract.revision === right.contract.revision;
}

function catalog(artifacts: ArtifactInputs, samePlan: boolean): FactoryBinding[] {
  const members = [
    ["A", "plain", plainFormatProvider], ["B", "marked", markedFormatProvider], ["C", "author", authorFormatProvider],
    ...Array.from({ length: 34 }, (_, index) => ["R" + String(index), "plain", plainFormatProvider] as const),
  ] as const;
  return members.map(([generation, member, provider]) => {
    const create = provider.create.bind(provider);
    return {
    candidate: Object.freeze({ generationId: generation,
      closureId: JSON.stringify([artifacts.coreArchive, artifacts.adapterArchive, artifacts.referenceArchive, artifacts.authorSource, artifacts.hostSource, member]),
      contract: Object.freeze({ id: "reference/document-operation", revision: "1" }), profile: "cooperative-operation-v1" }),
    provider: { implementationId: samePlan ? "fixture/format/same" : provider.implementationId, create },
  }; });
}

/** The catalog binds actual imported factories; no prepared-plan cache or second resolver exists. */
export function createGenerationOwner(environment: NativeEnvironment, artifacts: ArtifactInputs,
  observe: DocumentOperationPorts["observe"], options: GenerationOptions = {}) {
  const { samePlan = false, artifactFormats, decorators } = options;
  function artifactBinding(generationId: string, source: ArtifactFormatSource, input: ConfigureValue): FactoryBinding {
    const config = Object.freeze({ version: input.version, titlePrefix: input.titlePrefix, bodyPrefix: input.bodyPrefix });
    return { candidate: Object.freeze({ generationId,
      closureId: JSON.stringify([artifacts.coreArchive, artifacts.adapterArchive, artifacts.referenceArchive,
        artifacts.authorSource, artifacts.hostSource, "verified-configured-format", source.identity, config]),
      contract: Object.freeze({ id: "reference/document-operation", revision: "1" }), profile: "cooperative-operation-v1" }),
      provider: { implementationId: "fixture/format/configured", create: () => { throw new Error("c.artifact-factory-before-custody"); } },
      prepare: resources => source.prepare(resources, config, generationId) };
  }
  const initialConfig = { version: 1, titlePrefix: "Document r", bodyPrefix: "" } as const;
  const bindings = artifactFormats === undefined ? catalog(artifacts, samePlan)
    : [artifactBinding("A", artifactFormats.initial, initialConfig), artifactBinding("B", artifactFormats.candidate, initialConfig)];
  let configured = 0;
  const streams = createDocumentStreams(environment);
  const traces: FormatObservation[] = [];
  const plans = new Map<string, string>();
  type Admitted = Pick<PlanOccurrence, "plan" | "digest"> & { readonly stateCompatibility: string };
  const admitted = new Map<string, Admitted>();
  const gates = new Map<string, string>();
  const failures = new Set<string>();
  const evaluations = new Map<string, number>();
  const compatibility: CompatibilityPort = { check: ({ candidate }) => {
    if (environment.authority.schemaVersion() !== "schema/1") { return { status: "refused", reason: "schema-incompatible" }; }
    return bindings.some(binding => sameCandidate(binding.candidate, candidate))
      ? { status: "compatible" } : { status: "refused", reason: "unknown-factory-closure" };
  } };
  const preparation = createResourcesPreparation<readonly [DocumentCommand], DocumentReply>(async (context, resources) => {
    const binding = bindings.find(value => sameCandidate(value.candidate, context.request.candidate));
    requireFact(binding !== undefined, "c.original-factory-binding");
    const generation = binding.candidate.generationId;
    // Original captured preparation custody owns verification/evaluation before GM construction.
    const create = binding.prepare === undefined ? binding.provider.create.bind(binding.provider) : await binding.prepare(resources);
    const provider: FormatProvider = { implementationId: binding.provider.implementationId, create: () => {
      evaluations.set(generation, (evaluations.get(generation) ?? 0) + 1);
      const port = create();
      return {
        title: revision => {
          environment.use(generation);
          const output = port.title(revision);
          traces.push({ generation, member: "title", input: revision, output }); return output;
        },
        body: text => {
          environment.use(generation);
          const output = port.body(text);
          traces.push({ generation, member: "body", input: text, output }); return output;
        },
      };
    } };
    const prepared = await prepareClosure(provider);
    requireFact(prepared.status === "prepared", "c.generation-plan");
    plans.set(generation, prepared.composition.digest);
    admitted.set(generation, { ...prepared.composition, stateCompatibility: environment.authority.schemaVersion() });
    const built = await prepared.prepared.run({ signal: resources.signal, scope: resources, inputs: {
      state: { "fixture/document/state": environment.document(generation) },
      delivery: { "fixture/export/delivery": environment.delivery(generation) },
    } });
    if (built.status !== "succeeded") { throw new Error("actual generation GM construction refused", { cause: built }); }
    const gate = gates.get(generation);
    if (gate !== undefined) { await environment.wait(gate); }
    if (failures.has(generation)) { throw new Error("deliberate failure after actual GM native acquisition"); }
    const entry = createDocumentEntry({ document: built.roots.document, publication: built.roots.publication,
      summary: built.roots.summary, wait: environment.wait, use: () => { environment.use(generation); }, stream: streams.port(generation), observe });
    const invoke = decorators === undefined ? entry : decorateEntry(entry, decorators(generation));
    // Host notification delivery is its own finite operation, outside the protected point's wrappers.
    return { invoke: (invocation, command) => command.kind === "observe-delivery" ? entry(invocation, command) : invoke(invocation, command) };
  });
  function projection(generation: string, occurrence: string, role: PlanOccurrence["role"],
    composition: Admitted): PlanOccurrence {
    const binding = bindings.find(value => value.candidate.generationId === generation);
    requireFact(binding !== undefined, "c.catalog-generation");
    const domain = environment.authority.read().domainId;
    return Object.freeze({ occurrence, domain, role, plan: composition.plan, digest: composition.digest,
      facts: Object.freeze(composition.plan.selections.map(selection => {
        const borrowed = selection.moduleId === "fixture/document/state";
        const hostInput = borrowed || selection.moduleId === "fixture/export/delivery";
        return Object.freeze({ moduleId: selection.moduleId, borrowed,
          artifactRevision: hostInput ? artifacts.hostSource : selection.moduleId === "fixture/format" ? binding.candidate.closureId
            : JSON.stringify([artifacts.coreArchive, artifacts.adapterArchive, artifacts.referenceArchive]),
          stateCompatibility: composition.stateCompatibility,
          ownerUnit: JSON.stringify([domain, borrowed ? selection.moduleId : "generation", borrowed ? "host" : occurrence]),
        });
      })) });
  }
  return {
    compatibility, preparation, streams,
    formatOrigin: JSON.stringify([artifacts, artifactFormats?.initial.identity, artifactFormats?.candidate.identity]),
    registerConfigure: (input: ConfigureValue): CandidateDescription | undefined => {
      if (configured >= 4) { return undefined; }
      if (artifactFormats !== undefined) {
        const binding = artifactBinding("CONFIG" + String(++configured), artifactFormats.candidate, input);
        bindings.push(binding); return binding.candidate;
      }
      const config = Object.freeze({ version: input.version, titlePrefix: input.titlePrefix, bodyPrefix: input.bodyPrefix });
      const candidate: CandidateDescription = Object.freeze({ generationId: "CONFIG" + String(++configured),
        closureId: JSON.stringify([artifacts.coreArchive, artifacts.adapterArchive, artifacts.referenceArchive,
          artifacts.authorSource, artifacts.hostSource, "configured", config]),
        contract: Object.freeze({ id: "reference/document-operation", revision: "1" }), profile: "cooperative-operation-v1" });
      bindings.push({ candidate, provider: { implementationId: "fixture/format/configured", create: () => createConfiguredFormat(config) } });
      return candidate;
    },
    configuredBindings: () => configured,
    candidate: (generation: string): CandidateDescription => {
      const binding = bindings.find(value => value.candidate.generationId === generation);
      requireFact(binding !== undefined, "c.catalog-generation"); return binding.candidate;
    },
    traces: () => [...traces], plans: () => Object.fromEntries(plans),
    admitted: (generation: string, occurrence: string, role: PlanOccurrence["role"]): PlanOccurrence => {
      const composition = admitted.get(generation);
      requireFact(composition !== undefined, "c.preview-actual-admitted-plan");
      return projection(generation, occurrence, role, composition);
    },
    describe: async (generation: string, occurrence: string): Promise<PlanOccurrence> => {
      const binding = bindings.find(value => value.candidate.generationId === generation);
      requireFact(binding !== undefined, "c.catalog-generation");
      const prepared = await prepareClosure(binding.provider);
      requireFact(prepared.status === "prepared", "c.preview-candidate-plan");
      return projection(generation, occurrence, "active", { ...prepared.composition, stateCompatibility: environment.authority.schemaVersion() });
    },
    evaluations: (generation: string) => evaluations.get(generation) ?? 0,
    holdPreparation: (generation: string, barrier: string) => { gates.set(generation, barrier); },
    failPreparation: (generation: string) => { failures.add(generation); },
  };
}
