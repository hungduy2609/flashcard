// ─── Core Types ───────────────────────────────────────────────

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  extra?: string;
  tags?: string[];
  // Spaced repetition state
  interval: number;      // days until next review
  easeFactor: number;    // SM-2 ease factor (default 2.5)
  repetitions: number;   // consecutive correct answers
  nextReview: number;    // timestamp
  mastered: boolean;
}

export interface Deck {
  id: string;
  name: string;
  description?: string;
  cards: Flashcard[];
  createdAt: number;
  updatedAt: number;
  lastStudied?: number;
  coverColor?: string;  // hex color for card thumbnail
  studyStats: DeckStats;
}

export interface DeckStats {
  totalSessions: number;
  totalCardsStudied: number;
  averageAccuracy: number;
}

// ─── Import / Column Mapping ──────────────────────────────────

export interface RawRow {
  [key: string]: string;
}

export interface ColumnMapping {
  front: string;
  back: string;
  extra?: string;
  tags?: string;
}

// ─── Study Session ─────────────────────────────────────────────

export type Rating = "again" | "hard" | "good" | "easy";
export type StudyMode = "classic" | "multiple-choice" | "typing";

export interface StudySessionState {
  deckId: string;
  mode: StudyMode;
  cards: Flashcard[];
  currentIndex: number;
  isFlipped: boolean;
  masteredIds: Set<string>;
  sessionStartTime: number;
}

export interface MultipleChoiceOption {
  text: string;
  isCorrect: boolean;
}

// ─── SM-2 Algorithm ────────────────────────────────────────────

export const RATING_VALUES: Record<Rating, number> = {
  again: 0,
  hard: 3,
  good: 4,
  easy: 5,
};

export const DECK_COLORS = [
  "#5B4FE8", // violet
  "#D97706", // amber
  "#EF4444", // red
  "#22C55E", // green
  "#3B82F6", // blue
  "#EC4899", // pink
  "#8B5CF6", // purple
  "#14B8A6", // teal
];
