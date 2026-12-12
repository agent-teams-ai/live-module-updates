import { entriesOf, group } from "@get-modular/assembly";
import { sectionCount } from "./document-analysis.contracts.js";
import { analysisModule } from "./document-analysis.module.js";
import { normalizationModule } from "./document-normalization.module.js";
import { createSectionModule } from "./document-section.module.js";

export function createAnalysisGroups() {
  const sections = Array.from({ length: sectionCount }, (_, index) => createSectionModule(index));
  const modules = [group("document-analysis", [normalizationModule, analysisModule]),
    ...sections.map((section, index) => group("section/" + String(index), [section]))];
  return { modules, entries: entriesOf(modules), sections, normalization: normalizationModule, analysis: analysisModule };
}
