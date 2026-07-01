export interface Correction {
  id: string;
  original: string;
  corrected: string;
  type: 'spelling' | 'grammar' | 'punctuation' | 'style' | 'fluency';
  explanation: string;
  startIndex?: number;
}

export interface AutocorrectResult {
  originalText: string;
  correctedText: string;
  corrections: Correction[];
  readabilityScore: string;
  toneAnalysis: string;
  healthScore: number;
}

export type CorrectionMode = 'standard' | 'professional' | 'casual' | 'concise';
