export interface AnalyzedSection {
  readonly index: number;
  readonly text: string;
}

export interface DocumentAnalysisReport {
  readonly sections: readonly AnalyzedSection[];
  readonly rendered: string;
}

export interface NormalizationPort {
  readonly normalize: (text: string) => string;
}

export interface SectionProcessor {
  readonly process: (text: string) => AnalyzedSection;
}

export interface DocumentAnalysis {
  /** Copies input before the checkpoint; the returned report owns its data. */
  readonly analyze: (sections: readonly string[], checkpoint?: () => Promise<void>) => Promise<DocumentAnalysisReport>;
}
