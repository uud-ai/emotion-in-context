export type EmotionKey = 'anger' | 'fear' | 'sadness' | 'embarrassment' | 'guilt' | 'love';
export type TypeKey = 'direct' | 'evaluation' | 'figurative' | 'contextual';
export type SceneType = 'dialogue' | 'voiceover';

export interface Metaphor {
  image: string;
  formula: string;
  explanation: string;
}

export interface Chain {
  situation: string;
  evaluation: string;
  emotion: string;
  expression: string;
}

export interface Card {
  id: string;
  order: number;
  expression: string;
  translationRu: string;
  quoteEn: string;
  quoteRu: string;
  season: number;
  episode: number;
  timecode: string | null;
  speaker: string;
  speakerNote: string;
  sceneType: SceneType;
  emotion: EmotionKey;
  emotionDetail: string;
  type: TypeKey;
  secondaryTypes: TypeKey[];
  intensity: number;
  valence: number;
  metaphor: Metaphor | null;
  contextRu: string;
  chain: Chain;
  meaningRu: string;
  analysisRu: string;
  pragmaticsRu: string;
  usageNote: string;
  tags: string[];
  featured: boolean;
  verified: {
    quote: boolean;
    speaker: boolean;
    timecode: boolean;
  };
  status: 'demo' | 'coded' | 'verified';
  updatedAt: string;
}

export interface TypeMeta {
  key: TypeKey;
  label: string;
  shortLabel: string;
  description: string;
  question: string;
}

export interface EmotionMeta {
  key: EmotionKey;
  label: string;
  shortLabel: string;
  description: string;
}

export interface Taxonomy {
  types: TypeMeta[];
  emotions: EmotionMeta[];
  sceneTypes: Record<SceneType, string>;
}

export interface QuizOption {
  text: string;
  correct: boolean;
}

export interface QuizQuestion {
  id: string;
  kind: string;
  prompt: string;
  quote?: string;
  quoteRu?: string;
  options: QuizOption[];
  explanation: string;
  cardId: string;
}

export interface Quiz {
  title: string;
  intro: string;
  questions: QuizQuestion[];
}
