import { implement } from "@get-modular/assembly";
import { scoped } from "@get-modular/resources";
import type { AnalysisCapabilities } from "./document-analysis.contracts.js";
import { normalizationDeclaration } from "./document-normalization.declaration.js";

export const normalizationModule = implement<AnalysisCapabilities>()(normalizationDeclaration, async (dependencies, { resources }) => {
  const normalization = await resources.setup(dependencies.native);
  return { instance: normalization, capabilities: { "reference/document-analysis/normalization": normalization } };
}, scoped);
