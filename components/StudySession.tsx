"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, RotateCcw, Shuffle, CheckCircle2,
  Zap, ThumbsDown, Minus, ThumbsUp, Star,
  Type, ListChecks, Layers
} from "lucide-react";
import { useRouter } from "next/navigation";
import type { Flashcard, Rating, StudyMode } from "@/lib/types";
import { applyRating, shuffleArray, generateChoices } from "@/lib/utils";
import { updateDeckStudyStats } from "@/lib/storage";
import FlashCard from "./FlashCard";
import { cn } from "@/lib/utils";

interface StudySessionProps {
  deckId: string;
  deckName: string;
  initialCards: Flashcard[];
  onComplete: (updatedCards: Flashcard[]) => void;
}

// ─── Rating Button ─────────────────────────────────────────────

const RATINGS: Array<{ key: Rating; label: string; icon: typeof ThumbsDown; color: string; kbd: string }> = [
  { key: "again", label: "Again",  icon: RotateCcw,  color: "var(--again)",  kbd: "1" },
  { key: "hard",  label: "Hard",   icon: ThumbsDown,  color: "var(--hard)",   kbd: "2" },
  { key: "good",  label: "Good",   icon: ThumbsUp,    color: "var(--good)",   kbd: "3" },
  { key: "easy",  label: "Easy",   icon: Star,        color: "var(--easy)",   kbd: "4" },
];

// ─── Mode selector ─────────────────────────────────────────────

const MODES: Array<{ key: StudyMode; label: string; icon: typeof Layers }> = [
  { key: "classic",         label: "Classic",  icon: Layers },
  { key: "multiple-choice", label: "Multiple Choice", icon: ListChecks },
  { key: "typing",          label: "Typing",   icon: Type },
];

export default function StudySession({
  deckId,
  deckName,
  initialCards,
  onComplete,
}: StudySessionProps) {
  const router = useRouter();
  const [mode, setMode] = useState<StudyMode>("classic");
  const [cards, setCards] = useState(initialCards);
  const [queue, setQueue] = useState<Flashcard[]>([...initialCards]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<Set<string>>(
    new Set(initialCards.filter(c => c.mastered).map(c => c.id))
  );
  const [shuffled, setShuffled] = useState(false);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);

  // Multiple choice
  const [choices, setChoices] = useState<Array<{ text: string; isCorrect: boolean }>>([]);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [choiceRevealed, setChoiceRevealed] = useState(false);

  // Typing
  const [typingInput, setTypingInput] = useState("");
  const [typingResult, setTypingResult] = useState<"correct" | "wrong" | null>(null);
  const typingRef = useRef<HTMLInputElement>(null);

  const currentCard = queue[currentIdx];
  const progress = currentIdx / queue.length;

  useEffect(() => {
    if (mode === "multiple-choice" && currentCard) {
      setChoices(generateChoices(currentCard, cards));
      setSelectedChoice(null);
      setChoiceRevealed(false);
    }
    if (mode === "typing") {
      setTypingInput("");
      setTypingResult(null);
      setTimeout(() => typingRef.current?.focus(), 100);
    }
    setIsFlipped(false);
  }, [currentIdx, mode, currentCard, cards]);

  // Keyboard shortcuts for ratings
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!isFlipped || !started || done) return;
      const map: Record<string, Rating> = { "1": "again", "2": "hard", "3": "good", "4": "easy" };
      const rating = map[e.key];
      if (rating) handleRate(rating);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFlipped, started, done, currentIdx]);

  const handleRate = useCallback((rating: Rating) => {
    if (!currentCard) return;

    const updated = applyRating(currentCard, rating);
    const newCards = cards.map(c => c.id === updated.id ? updated : c);
    setCards(newCards);

    if (updated.mastered) {
      setMasteredIds(prev => new Set([...prev, updated.id]));
    }

    if (currentIdx + 1 >= queue.length) {
      setDone(true);
      updateDeckStudyStats(deckId, masteredIds.size, queue.length);
      onComplete(newCards);
    } else {
      setCurrentIdx(i => i + 1);
      setIsFlipped(false);
    }
  }, [currentCard, cards, currentIdx, queue.length, masteredIds, deckId, onComplete]);

  const handleShuffle = () => {
    const shuffledQ = shuffleArray(queue);
    setQueue(shuffledQ);
    setCurrentIdx(0);
    setIsFlipped(false);
    setShuffled(true);
  };

  const handleRestart = () => {
    const q = shuffled ? shuffleArray([...initialCards]) : [...initialCards];
    setQueue(q);
    setCurrentIdx(0);
    setIsFlipped(false);
    setDone(false);
    setMasteredIds(new Set(initialCards.filter(c => c.mastered).map(c => c.id)));
  };

  const handleChoiceSelect = (idx: number) => {
    if (choiceRevealed) return;
    setSelectedChoice(idx);
    setChoiceRevealed(true);
  };

  const handleTypingCheck = () => {
    if (!currentCard) return;
    const correct = typingInput.trim().toLowerCase() === currentCard.back.trim().toLowerCase();
    setTypingResult(correct ? "correct" : "wrong");
  };

  // ─── Done screen ───────────────────────────────────────────────

  if (done) {
    const masteredCount = cards.filter(c => c.mastered).length;
    const accuracy = Math.round((masteredIds.size / queue.length) * 100);

    return (
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center px-4"
      >
        <motion.div
          animate={{ scale: [0.8, 1.1, 1] }}
          transition={{ duration: 0.5, times: [0, 0.6, 1] }}
        >
          <CheckCircle2 size={64} style={{ color: "var(--easy)" }} strokeWidth={1.5} />
        </motion.div>

        <div>
          <h2
            className="text-2xl font-bold mb-1"
            style={{ fontFamily: "var(--font-dm-serif)", color: "var(--ink)" }}
          >
            Session Complete!
          </h2>
          <p style={{ color: "var(--ink-muted)" }}>
            You studied {queue.length} cards in {deckName}
          </p>
        </div>

        <div
          className="grid grid-cols-3 gap-4 w-full max-w-sm p-4 rounded-2xl"
          style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
        >
          {[
            { label: "Cards", value: queue.length },
            { label: "Mastered", value: masteredCount },
            { label: "Accuracy", value: `${accuracy}%` },
          ].map(({ label, value }) => (
            <div key={label} className="text-center">
              <div
                className="text-2xl font-bold"
                style={{ color: "var(--accent)", fontFamily: "var(--font-dm-serif)" }}
              >
                {value}
              </div>
              <div className="text-xs" style={{ color: "var(--ink-muted)" }}>{label}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleRestart}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90 active:scale-95"
            style={{ background: "var(--accent)", color: "white" }}
          >
            <RotateCcw size={14} />
            Study Again
          </button>
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-80"
            style={{
              background: "var(--surface-2)",
              border: "1px solid var(--border)",
              color: "var(--ink-2)",
            }}
          >
            Back to Decks
          </button>
        </div>
      </motion.div>
    );
  }

  // ─── Mode select screen ────────────────────────────────────────

  if (!started) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-6 py-8 px-4"
      >
        <div className="text-center">
          <h1
            className="text-2xl font-bold mb-1"
            style={{ fontFamily: "var(--font-dm-serif)", color: "var(--ink)" }}
          >
            {deckName}
          </h1>
          <p style={{ color: "var(--ink-muted)" }}>
            {queue.length} cards · Choose your study mode
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-lg">
          {MODES.map(m => (
            <button
              key={m.key}
              onClick={() => setMode(m.key)}
              className="p-4 rounded-2xl flex flex-col items-center gap-2 text-sm font-medium transition-all hover:opacity-90 active:scale-95"
              style={{
                background: mode === m.key ? "var(--accent)" : "var(--surface)",
                color: mode === m.key ? "white" : "var(--ink-2)",
                border: `1px solid ${mode === m.key ? "var(--accent)" : "var(--border)"}`,
                boxShadow: mode === m.key ? "0 4px 16px var(--accent-glow)" : "none",
              }}
            >
              <m.icon size={22} strokeWidth={1.5} />
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleShuffle}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all hover:opacity-80"
            style={{
              background: shuffled ? "var(--accent-glow)" : "var(--surface-2)",
              color: shuffled ? "var(--accent)" : "var(--ink-muted)",
              border: "1px solid var(--border)",
            }}
          >
            <Shuffle size={14} />
            Shuffle
          </button>
          <button
            onClick={() => setStarted(true)}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90 active:scale-95"
            style={{ background: "var(--accent)", color: "white" }}
          >
            <Zap size={14} />
            Start Studying
          </button>
        </div>
      </motion.div>
    );
  }

  // ─── Study screen ──────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto px-4 pb-8">
      {/* Header */}
      <div className="flex items-center justify-between pt-2">
        <button
          onClick={() => setStarted(false)}
          className="flex items-center gap-1.5 text-sm transition-all hover:opacity-70"
          style={{ color: "var(--ink-muted)" }}
        >
          <ArrowLeft size={15} />
          {deckName}
        </button>

        <div
          className="text-xs px-3 py-1 rounded-full"
          style={{
            background: "var(--surface-2)",
            color: "var(--ink-muted)",
            border: "1px solid var(--border)",
          }}
        >
          {mode === "classic" ? "Classic" : mode === "multiple-choice" ? "Multiple Choice" : "Typing"}
        </div>
      </div>

      {/* Progress bar */}
      <div>
        <div className="flex items-center justify-between text-xs mb-1.5" style={{ color: "var(--ink-muted)" }}>
          <span>{currentIdx} done</span>
          <span>{masteredIds.size} mastered</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>

      {/* ── Classic mode ── */}
      <AnimatePresence mode="wait">
        {mode === "classic" && currentCard && (
          <motion.div
            key={currentCard.id + isFlipped}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
          >
            <FlashCard
              card={currentCard}
              isFlipped={isFlipped}
              onFlip={() => setIsFlipped(v => !v)}
              cardNumber={currentIdx + 1}
              totalCards={queue.length}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Multiple choice mode ── */}
      {mode === "multiple-choice" && currentCard && (
        <motion.div
          key={currentCard.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Question card */}
          <div
            className="rounded-2xl p-6 text-center"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
            }}
          >
            <p
              className="text-xs font-bold tracking-widest uppercase mb-3"
              style={{ color: "var(--accent)" }}
            >
              Front
            </p>
            <p
              className="card-text font-medium"
              style={{
                fontSize: "clamp(1rem, 2.5vw, 1.25rem)",
                color: "var(--ink)",
              }}
            >
              {currentCard.front}
            </p>
          </div>

          {/* Choices */}
          <div className="grid grid-cols-1 gap-2">
            {choices.map((choice, i) => {
              const isSelected = selectedChoice === i;
              const isRevealed = choiceRevealed;
              let bg = "var(--surface)";
              let borderColor = "var(--border)";
              let textColor = "var(--ink-2)";

              if (isRevealed) {
                if (choice.isCorrect) { bg = "rgba(34,197,94,0.1)"; borderColor = "var(--easy)"; textColor = "var(--easy)"; }
                else if (isSelected) { bg = "rgba(239,68,68,0.1)"; borderColor = "var(--again)"; textColor = "var(--again)"; }
              } else if (isSelected) {
                bg = "var(--accent-glow)";
                borderColor = "var(--accent)";
              }

              return (
                <button
                  key={i}
                  onClick={() => handleChoiceSelect(i)}
                  className="w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all hover:opacity-80"
                  style={{ background: bg, border: `1px solid ${borderColor}`, color: textColor }}
                >
                  <span
                    className="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold mr-3"
                    style={{ background: "var(--surface-2)" }}
                  >
                    {String.fromCharCode(65 + i)}
                  </span>
                  {choice.text}
                </button>
              );
            })}
          </div>

          {choiceRevealed && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-center gap-2 flex-wrap"
            >
              {RATINGS.map(r => (
                <button
                  key={r.key}
                  onClick={() => handleRate(r.key)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:opacity-90 active:scale-95"
                  style={{ background: r.color, color: "white" }}
                >
                  <r.icon size={13} />
                  {r.label}
                </button>
              ))}
            </motion.div>
          )}
        </motion.div>
      )}

      {/* ── Typing mode ── */}
      {mode === "typing" && currentCard && (
        <motion.div
          key={currentCard.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Question */}
          <div
            className="rounded-2xl p-6 text-center"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
            }}
          >
            <p
              className="text-xs font-bold tracking-widest uppercase mb-3"
              style={{ color: "var(--accent)" }}
            >
              Type the answer
            </p>
            <p
              className="card-text font-medium"
              style={{ fontSize: "clamp(1rem, 2.5vw, 1.25rem)", color: "var(--ink)" }}
            >
              {currentCard.front}
            </p>
          </div>

          {/* Input */}
          <div className="space-y-2">
            <input
              ref={typingRef}
              type="text"
              value={typingInput}
              onChange={e => setTypingInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && !typingResult && handleTypingCheck()}
              disabled={!!typingResult}
              placeholder="Type your answer…"
              className="w-full px-4 py-3 rounded-xl text-sm transition-all outline-none"
              style={{
                background: "var(--surface)",
                border: `1px solid ${
                  typingResult === "correct" ? "var(--easy)" :
                  typingResult === "wrong"   ? "var(--again)" :
                  "var(--border)"
                }`,
                color: "var(--ink)",
              }}
            />

            {!typingResult ? (
              <button
                onClick={handleTypingCheck}
                disabled={!typingInput.trim()}
                className="w-full py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90 active:scale-95 disabled:opacity-40"
                style={{ background: "var(--accent)", color: "white" }}
              >
                Check Answer
              </button>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-2"
              >
                <div
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium"
                  style={{
                    background: typingResult === "correct" ? "rgba(34,197,94,0.12)" : "rgba(239,68,68,0.12)",
                    color: typingResult === "correct" ? "var(--easy)" : "var(--again)",
                    border: `1px solid ${typingResult === "correct" ? "var(--easy)" : "var(--again)"}`,
                  }}
                >
                  {typingResult === "correct" ? "✓ Correct!" : `✗ Correct answer: ${currentCard.back}`}
                </div>
                <div className="flex gap-2 flex-wrap justify-center">
                  {RATINGS.map(r => (
                    <button
                      key={r.key}
                      onClick={() => handleRate(r.key)}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:opacity-90 active:scale-95"
                      style={{ background: r.color, color: "white" }}
                    >
                      <r.icon size={13} />
                      {r.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}

      {/* Classic mode rating buttons — shown after flip */}
      {mode === "classic" && isFlipped && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-2 flex-wrap justify-center"
        >
          {RATINGS.map(r => (
            <button
              key={r.key}
              onClick={() => handleRate(r.key)}
              className="flex flex-col items-center gap-1 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90 active:scale-95 min-w-[72px]"
              style={{ background: r.color, color: "white" }}
            >
              <r.icon size={16} />
              <span>{r.label}</span>
              <span className="text-xs opacity-70">[{r.kbd}]</span>
            </button>
          ))}
        </motion.div>
      )}
    </div>
  );
}
