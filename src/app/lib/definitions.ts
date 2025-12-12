import type { Timestamp } from 'firebase/firestore';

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

// This type is for the frontend state
export type Log = {
  timestamp: string;
  result: Pick<AnalysisResult, 'isToxic' | 'label' | 'type' | 'confidence'>;
};


// This represents the raw data from Firestore
export type DetectionLogDoc = {
  id?: string;
  label: 'toxic' | 'safe';
  type: string;
  confidence: number;
  timestamp: Timestamp;
}
