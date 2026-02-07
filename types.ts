
export interface MemeCaption {
  text: string;
  position: 'top' | 'bottom';
}

export interface Suggestion {
  top?: string;
  bottom?: string;
  explanation?: string;
}

export interface Template {
  id: string;
  name: string;
  url: string;
}

export interface AnalysisResult {
  description: string;
  mood: string;
  humorAngle: string;
}
