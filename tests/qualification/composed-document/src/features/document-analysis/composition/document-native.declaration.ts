import { declareModule } from "@get-modular/assembly";
import { NativeNormalization } from "./document-analysis.contracts.js";

export const nativeDeclaration = declareModule({
  moduleId: "reference/document-analysis/native", implementationId: "reference/document-analysis/native/host",
  owner: { authority: "reference", path: ["document-analysis"] },
  provides: [NativeNormalization.provide()], slots: [],
});
