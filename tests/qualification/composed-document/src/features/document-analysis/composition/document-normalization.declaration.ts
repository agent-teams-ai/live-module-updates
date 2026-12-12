import { declareModule } from "@get-modular/assembly";
import { required } from "@get-modular/core";
import { NativeNormalization, Normalization } from "./document-analysis.contracts.js";

export const normalizationDeclaration = declareModule({
  moduleId: "reference/document-analysis/normalization", implementationId: "reference/document-analysis/normalization/default",
  owner: { authority: "reference", path: ["document-analysis"] },
  provides: [Normalization.provide()], slots: [NativeNormalization.slot("native", required())],
});
