export type ScenarioCategory = 'baseline' | 'radio' | 'navigation' | 'network' | 'AI';

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface RealWorldNote {
  text: string;
  source: string;
  url: string;
}

export interface RealWorldNote {
  text: string;
  source: string;
  url: string;
}

export interface Scenario {
  id: string;
  name: string;
  category: ScenarioCategory;
  summary: string;
  attack: string;
  defense: string;
  hasDefense: boolean;
  quiz: QuizQuestion[];
  realWorld: RealWorldNote | null;
}