"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import type { Flashcard } from "@/lib/types";
import { cn } from "@/lib/utils";

interface FlashCardProps {
  card: Flashcard;
  isFlipped: boolean;
  onFlip: () => void;
  cardNumber?: number;
  totalCards?: number;
  /** Additional content for the back face (e.g. extra notes) */
  showExtra?: boolean;
}

export default function FlashCard({
  card,
  isFlipped,
  onFlip,
  cardNumber,
  totalCards,
  showExtra = true,
}: FlashCardProps) {
  // Spacebar shortcut
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === "Space" && e.target === document.body) {
        e.preventDefault();
        onFlip();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onFlip]);

  return (
    <div className="w-full flex flex-col items-center gap-4">
      {/* Card counter */}
      {cardNumber !== undefined && totalCards !== undefined && (
        <div
          className="text-xs font-medium px-3 py-1 rounded-full"
          style={{
            background: "var(--surface-2)",
            color: "var(--ink-muted)",
            border: "1px solid var(--border)",
          }}
        >
          {cardNumber} / {totalCards}
        </div>
      )}

      {/* 3D Card */}
      <div
        className="card-scene w-full"
        style={{ height: "clamp(220px, 40vw, 340px)", maxWidth: "640px" }}
      >
        <div
          className={cn("card-flipper", isFlipped && "is-flipped")}
          onClick={onFlip}
          style={{ cursor: "pointer" }}
          role="button"
          aria-label={isFlipped ? "Click to see front" : "Click to flip card"}
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && onFlip()}
        >
          {/* Front face */}
          <CardFace
            text={card.front}
            side="Front"
            color="var(--accent)"
          />

          {/* Back face */}
          <CardFace
            text={card.back}
            side="Back"
            color="var(--gold)"
            extra={showExtra ? card.extra : undefined}
            tags={card.tags}
            isBack
          />
        </div>
      </div>

      {/* Flip hint */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        className="text-xs flex items-center gap-1.5"
        style={{ color: "var(--ink-faint)" }}
      >
        <RotateCcw size={11} />
        {isFlipped ? "Click to see front" : "Click to flip · Space"}
      </motion.p>
    </div>
  );
}

// ─── Card Face ────────────────────────────────────────────────

interface CardFaceProps {
  text: string;
  side: string;
  color: string;
  extra?: string;
  tags?: string[];
  isBack?: boolean;
}

function CardFace({ text, side, color, extra, tags, isBack }: CardFaceProps) {
  return (
    <div
      className={cn("card-face flex flex-col rounded-2xl overflow-hidden", isBack && "card-face-back")}
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        boxShadow: "0 4px 24px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04)",
      }}
    >
      {/* Top bar */}
      <div
        className="flex items-center justify-between px-4 py-2.5"
        style={{
          borderBottom: "1px solid var(--border)",
          background: "var(--surface-2)",
        }}
      >
        <span
          className="text-xs font-bold tracking-widest uppercase"
          style={{ color }}
        >
          {side}
        </span>
        <div className="flex gap-1">
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className="w-2 h-2 rounded-full"
              style={{ background: color, opacity: 0.3 + i * 0.25 }}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-6 gap-4 overflow-hidden">
        <p
          className="card-text text-center leading-relaxed font-medium"
          style={{
            color: "var(--ink)",
            fontSize: "clamp(1rem, 2.5vw, 1.35rem)",
            fontFamily: "var(--font-dm-sans)",
          }}
        >
          {text}
        </p>

        {extra && (
          <p
            className="card-text text-center text-sm opacity-70"
            style={{ color: "var(--ink-muted)" }}
          >
            {extra}
          </p>
        )}

        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 justify-center">
            {tags.map(tag => (
              <span
                key={tag}
                className="text-xs px-2 py-0.5 rounded-full"
                style={{
                  background: "var(--surface-2)",
                  color: "var(--ink-muted)",
                  border: "1px solid var(--border)",
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
