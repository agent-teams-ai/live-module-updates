import type { AnalyzedSection, DocumentAnalysis, SectionProcessor } from "../ports/document-analysis.js";

export function createDocumentAnalysis(input: readonly SectionProcessor[]): DocumentAnalysis {
  const processors = [...input];
  return { analyze: async (inputSections, checkpoint) => {
    const source = [...inputSections];
    if (source.length !== processors.length) { throw new RangeError("Document section count does not match its selected analysis closure"); }
    const sections: AnalyzedSection[] = [];
    for (const [index, processor] of processors.entries()) {
      const text = source[index];
      if (text === undefined) { throw new TypeError("Document sections must be complete strings"); }
      sections.push(processor.process(text));
      if (index + 1 === Math.floor(processors.length / 2) && checkpoint !== undefined) { await checkpoint(); }
    }
    return { sections, rendered: sections.map(section => String(section.index + 1) + ". " + section.text).join("\n") };
  } };
}
