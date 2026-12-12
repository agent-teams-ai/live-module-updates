import { implement } from "@get-modular/assembly";
import { createSectionProcessor } from "../application/use-cases/create-section-processor.js";
import type { AnalysisCapabilities } from "./document-analysis.contracts.js";
import { sectionDeclaration } from "./document-section.declaration.js";

export function createSectionModule(index: number) {
  return implement<AnalysisCapabilities>()(sectionDeclaration(index), async dependencies => {
    const section = createSectionProcessor(index, dependencies.normalization);
    return { instance: section, capabilities: { "reference/document-analysis/section": section } };
  });
}
