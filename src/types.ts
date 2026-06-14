export interface ViTConfig {
  imageSize: number;
  patchSize: number;
  embedDim: number;
  numHeads: number;
  numLayers: number;
  mlpRatio: number;
  dropout: number;
}

export interface ImagePreset {
  id: string;
  name: string;
  url: string;
  category: string;
  description: string;
  predictedClass: string;
  confidence: number;
  attentionHighlights: { x: number; y: number; weight: number }[];
}

export interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface AttentionHead {
  id: number;
  name: string;
  color: string;
  type: string;
}

export interface ViTAnalysisResult {
  predictedClass: string;
  confidence: number;
  topK: { className: string; probability: number }[];
  attentionAnalysis: {
    globalFocus: string;
    headBehaviors: { headId: number; headType: string; focusDescription: string }[];
  };
  simulatedAttentionWeights: string; // Base64 or coordinates
}
