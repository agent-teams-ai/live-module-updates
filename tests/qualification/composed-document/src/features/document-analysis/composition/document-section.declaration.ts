import { declareModule } from "@get-modular/assembly";
import { required } from "@get-modular/core";
import { Normalization, Section } from "./document-analysis.contracts.js";

export function sectionDeclaration(index: number) {
  return declareModule({
    moduleId: "reference/document-analysis/section/n" + String(index),
    implementationId: "reference/document-analysis/section/n" + String(index) + "/default",
    owner: { authority: "reference", path: ["document-analysis"] },
    provides: [Section.provide()], slots: [Normalization.slot("normalization", required())],
  });
}
