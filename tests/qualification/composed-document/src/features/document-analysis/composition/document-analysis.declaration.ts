import { declareModule } from "@get-modular/assembly";
import { many } from "@get-modular/core";
import { Analysis, Section, sectionCount } from "./document-analysis.contracts.js";

export const analysisDeclaration = declareModule({
  moduleId: "reference/document-analysis/report", implementationId: "reference/document-analysis/report/default",
  owner: { authority: "reference", path: ["document-analysis"] },
  provides: [Analysis.provide()], slots: [Section.slot("sections", many({ min: sectionCount, max: sectionCount }))],
});
