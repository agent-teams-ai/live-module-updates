import { assemblyFor, implement, wrapEntry } from "@get-modular/assembly";
import { compileComposition } from "@get-modular/core";
import { scoped } from "@get-modular/resources";
import { NativeNormalization, type AnalysisCapabilities } from "../features/document-analysis/composition/document-analysis.contracts.js";
import { normalizationModule } from "../features/document-analysis/composition/document-normalization.module.js";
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

/** TEST-only probe: retain the real scoped module while counting selected factories. */
export async function prepareScopePreflightProbe() {
  const calls: string[] = [];
  const native = implement<AnalysisCapabilities>()(nativeNormalizationInput.declaration, async () => {
    calls.push("native factory");
    const spec = { name: "preflight-native", setup: () => {
      calls.push("setup"); return { normalize: (text: string) => text.toUpperCase() };
    }, cleanup: () => { calls.push("cleanup"); } };
    return { instance: spec, capabilities: { [NativeNormalization.id]: spec } };
  });
  const normalized = wrapEntry(normalizationModule, factory => (dependencies, context) => {
    calls.push("normalization factory");
    return factory(dependencies, context);
  });
  const prepared = await assemblyFor<AnalysisCapabilities>().prepare({ profileId: "test/scope-preflight",
    modules: [native, normalized], roots: { normalized } });
  const wrapped = scoped("incorrect-scope", async () => { calls.push("invalid binding factory"); });
  let bindingFailure: unknown;
  try { Reflect.apply(implement<AnalysisCapabilities>(), undefined, [nativeNormalizationInput.declaration, wrapped]); }
  catch (error) { bindingFailure = error; }
  return { prepared, calls, bindingFailure };
}
