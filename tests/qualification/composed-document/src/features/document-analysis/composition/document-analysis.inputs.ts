import { input } from "@get-modular/assembly";
import type { AnalysisCapabilities } from "./document-analysis.contracts.js";
import { nativeDeclaration } from "./document-native.declaration.js";

export const nativeNormalizationInput = input<AnalysisCapabilities>()(nativeDeclaration);
