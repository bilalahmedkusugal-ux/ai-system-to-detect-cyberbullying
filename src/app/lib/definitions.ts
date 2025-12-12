export type AnalysisResult = {
  isToxic: boolean;
  label: "Toxic" | "Safe";
  type: string;
  confidence: number;
  highlights: string[];
  suggestedReplies?: string[];
};

export type Message = {
  id: number;
  content: string;
  type: "user" | "system";
  isHighlighted?: boolean;
};

export type Log = {
  timestamp: string;
  result: Pick<AnalysisResult, 'isToxic' | 'label' | 'type' | 'confidence'>;
};
