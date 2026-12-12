import { assemblyFor } from "@get-modular/assembly";
import { compileComposition } from "@get-modular/core";
import type { AnalysisCapabilities } from "../features/document-analysis/composition/document-analysis.contracts.js";
import { createAnalysisGroups } from "../features/document-analysis/composition/document-analysis.group.js";
import { nativeNormalizationInput } from "../features/document-analysis/composition/document-analysis.inputs.js";

/** One selected closure; public GM compiles the dynamic provider inventory and every edge. */
export async function prepareCoherentClosure(profileId: string) {
  const { modules, entries, sections, normalization, analysis } = createAnalysisGroups();
  const declarations = [...entries.map(module => module.declaration), nativeNormalizationInput.declaration];
  const composition = await compileComposition({ declarations, profile: {
    kind: "get-modular.composition-profile", schemaVersion: 1, profileId,
    roots: [analysis.declaration.moduleId],
    selections: declarations.map(({ moduleId, implementationId }) => ({ moduleId, implementationId })),
    bindings: [
      { consumerImplementationId: normalization.declaration.implementationId, slotId: "native",
        providerImplementationIds: [nativeNormalizationInput.declaration.implementationId] },
      ...sections.map(section => ({ consumerImplementationId: section.declaration.implementationId, slotId: "normalization",
        providerImplementationIds: [normalization.declaration.implementationId] })),
      { consumerImplementationId: analysis.declaration.implementationId, slotId: "sections",
        providerImplementationIds: sections.map(section => section.declaration.implementationId) },
    ],
  } });
  if (!composition.ok) { throw new Error("coherent document graph was rejected by GM", { cause: composition }); }
  return assemblyFor<AnalysisCapabilities>().prepare({ composition, modules,
    roots: { analysis }, inputs: { native: nativeNormalizationInput } });
}
