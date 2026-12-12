import { implement } from "@get-modular/assembly";
import { createDocumentAnalysis } from "../application/use-cases/create-document-analysis.js";
import type { AnalysisCapabilities } from "./document-analysis.contracts.js";
import { analysisDeclaration } from "./document-analysis.declaration.js";

export const analysisModule = implement<AnalysisCapabilities>()(analysisDeclaration, async dependencies => {
  const analysis = createDocumentAnalysis(dependencies.sections);
  return { instance: analysis, capabilities: { "reference/document-analysis/report": analysis } };
});
