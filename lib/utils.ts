import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Flashcard, Rating } from "./types";
import { RATING_VALUES } from "./types";
import { v4 as uuidv4 } from "uuid";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── SM-2 Spaced Repetition ────────────────────────────────────

export function applyRating(card: Flashcard, rating: Rating): Flashcard {
  const q = RATING_VALUES[rating];
  const now = Date.now();

  let { interval, easeFactor, repetitions } = card;

  if (q < 3) {
    // Failed — reset repetitions
    repetitions = 0;
    interval = 1;
  } else {
    if (repetitions === 0) interval = 1;
    else if (repetitions === 1) interval = 6;
    else interval = Math.round(interval * easeFactor);

    easeFactor = Math.max(1.3, easeFactor + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
    repetitions += 1;
  }

  const nextReview = now + interval * 24 * 60 * 60 * 1000;
  const mastered = repetitions >= 3 && q >= 4;

  return { ...card, interval, easeFactor, repetitions, nextReview, mastered };
}

// ─── Card creation ─────────────────────────────────────────────

export function createCard(front: string, back: string, extra?: string, tags?: string[]): Flashcard {
  return {
    id: uuidv4(),
    front: front.trim(),
    back: back.trim(),
    extra: extra?.trim(),
    tags: tags?.map(t => t.trim()).filter(Boolean),
    interval: 0,
    easeFactor: 2.5,
    repetitions: 0,
    nextReview: Date.now(),
    mastered: false,
  };
}

// ─── Auto-detect column names ──────────────────────────────────

const FRONT_ALIASES = ["front", "term", "question", "word", "từ", "câu hỏi", "thuật ngữ", "q"];
const BACK_ALIASES  = ["back", "definition", "answer", "meaning", "định nghĩa", "câu trả lời", "nghĩa", "a"];
const EXTRA_ALIASES = ["extra", "note", "notes", "context", "example", "ghi chú", "ví dụ"];
const TAGS_ALIASES  = ["tags", "tag", "category", "categories", "nhãn", "danh mục"];

function matchAlias(col: string, aliases: string[]): boolean {
  const norm = col.toLowerCase().trim();
  return aliases.some(a => norm === a || norm.includes(a));
}

export function autoDetectColumns(headers: string[]): Partial<Record<"front" | "back" | "extra" | "tags", string>> {
  const result: Partial<Record<"front" | "back" | "extra" | "tags", string>> = {};
  for (const h of headers) {
    if (!result.front  && matchAlias(h, FRONT_ALIASES))  result.front  = h;
    else if (!result.back && matchAlias(h, BACK_ALIASES)) result.back  = h;
    else if (!result.extra && matchAlias(h, EXTRA_ALIASES)) result.extra = h;
    else if (!result.tags && matchAlias(h, TAGS_ALIASES))  result.tags  = h;
  }
  return result;
}

// ─── Array shuffle ─────────────────────────────────────────────

export function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── Format helpers ────────────────────────────────────────────

export function formatDate(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7)  return `${days} days ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function generateId(): string {
  return uuidv4();
}

// ─── Multiple choice option generator ─────────────────────────

export function generateChoices(
  correct: Flashcard,
  allCards: Flashcard[],
  count = 4
): Array<{ text: string; isCorrect: boolean }> {
  const distractors = shuffleArray(allCards.filter(c => c.id !== correct.id))
    .slice(0, count - 1)
    .map(c => ({ text: c.back, isCorrect: false }));

  return shuffleArray([
    { text: correct.back, isCorrect: true },
    ...distractors,
  ]);
}
