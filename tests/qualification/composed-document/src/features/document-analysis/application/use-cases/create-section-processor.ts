import type { NormalizationPort, SectionProcessor } from "../ports/document-analysis.js";

export function createSectionProcessor(index: number, normalization: NormalizationPort): SectionProcessor {
  return { process: text => ({ index, text: normalization.normalize(text) }) };
}
