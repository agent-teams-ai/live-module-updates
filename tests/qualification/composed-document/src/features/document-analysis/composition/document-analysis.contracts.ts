import { defineContract, type CapabilitiesOf } from "@get-modular/assembly";
import type { SetupSpec } from "@get-modular/resources";
import type { DocumentAnalysis, NormalizationPort, SectionProcessor } from "../application/ports/document-analysis.js";

export const sectionCount = 256;
export const Normalization = defineContract<NormalizationPort>()({ id: "reference/document-analysis/normalization", revision: 1 });
export const NativeNormalization = defineContract<SetupSpec<NormalizationPort>>()({ id: "reference/document-analysis/native", revision: 1 });
export const Section = defineContract<SectionProcessor>()({ id: "reference/document-analysis/section", revision: 1 });
export const Analysis = defineContract<DocumentAnalysis>()({ id: "reference/document-analysis/report", revision: 1 });

export interface AnalysisCapabilities extends CapabilitiesOf<typeof Normalization | typeof NativeNormalization | typeof Section | typeof Analysis> {}
