// ヒカマーズアキネーター 型定義

export interface Person {
  id: string;
  name: string;
  attributes: {
    isActive: boolean;
    prefecture: string;
    isHikamer: boolean;
    hasSuspension: boolean | null;
    hikamerSince: string;
    followers: string;
    hasYoutube: boolean;
    hasTiktok: boolean;
    hasInstagram: boolean;
    features: string[];
  };
  xFollowers?: string | number;
}

export interface Question {
  id: string;
  text: string;
  category: 'activity' | 'location' | 'social' | 'history' | 'features';
  attribute: keyof Person['attributes'];
}

export interface Answer {
  value: number; // -2: いいえ, -1: たぶん違う, 0: 分からない, 1: たぶんそう, 2: はい
  text: string;
  questionId?: string; // 質問IDを追加して重複を防ぐ
}

export interface GameState {
  currentQuestion: number;
  answers: Answer[];
  possiblePersons: Person[];
  confidence: number;
  isGameComplete: boolean;
  guessedPerson: Person | null;
  questionHistory: Question[]; // 質問履歴を追加
  possiblePersonsHistory: Person[][]; // 各質問時点での候補者履歴を追加
}

export interface QuestionWithAnswers extends Question {
  answers: Answer[];
}

// 回答選択肢の定数
export const ANSWER_OPTIONS: Answer[] = [
  { value: 2, text: 'はい' },
  { value: 1, text: 'たぶんそう・部分的にそう' },
  { value: 0, text: '分からない' },
  { value: -1, text: 'たぶん違う・そうでもない' },
  { value: -2, text: 'いいえ' }
];

// ゲーム設定
export const GAME_CONFIG = {
  MAX_QUESTIONS: 25,
  CONFIDENCE_THRESHOLD: 1.0,
  MIN_PERSONS_FOR_GUESS: 1
} as const;