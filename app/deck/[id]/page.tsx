"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft, Play, BookOpen, Star, BarChart2,
  ChevronLeft, ChevronRight
} from "lucide-react";
import type { Deck } from "@/lib/types";
import { getDeck } from "@/lib/storage";
import { formatDate } from "@/lib/utils";
import Navbar from "@/components/Navbar";
import FlashCard from "@/components/FlashCard";

export default function DeckDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    getDeck(id).then(d => {
      if (!d) router.push("/");
      else setDeck(d);
      setLoading(false);
    });
  }, [id, router]);

  if (loading) {
    return (
      <div className="min-h-screen" style={{ background: "var(--bg)" }}>
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-8 h-8 rounded-full border-2 border-transparent"
            style={{ borderTopColor: "var(--accent)" }}
          />
        </div>
      </div>
    );
  }

  if (!deck) return null;

  const masteredCount = deck.cards.filter(c => c.mastered).length;
  const previewCard = deck.cards[previewIdx];

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        {/* Back */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm mb-6 transition-all hover:opacity-70"
          style={{ color: "var(--ink-muted)" }}
        >
          <ArrowLeft size={14} />
          All decks
        </Link>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div
            className="h-2 w-12 rounded-full mb-4"
            style={{ background: deck.coverColor ?? "var(--accent)" }}
          />
          <h1
            className="text-3xl font-bold mb-1"
            style={{ fontFamily: "var(--font-dm-serif)", color: "var(--ink)" }}
          >
            {deck.name}
          </h1>
          {deck.description && (
            <p className="text-sm mb-3" style={{ color: "var(--ink-muted)" }}>
              {deck.description}
            </p>
          )}

          {/* Stats */}
          <div className="flex flex-wrap gap-4 text-sm mb-6" style={{ color: "var(--ink-muted)" }}>
            <span className="flex items-center gap-1.5">
              <BookOpen size={13} />
              {deck.cards.length} cards
            </span>
            {masteredCount > 0 && (
              <span className="flex items-center gap-1.5" style={{ color: "var(--easy)" }}>
                <Star size={13} fill="currentColor" />
                {masteredCount} mastered
              </span>
            )}
            {deck.lastStudied && (
              <span className="flex items-center gap-1.5">
                <BarChart2 size={13} />
                Last studied {formatDate(deck.lastStudied)}
              </span>
            )}
          </div>

          {/* Study button */}
          <Link
            href={`/deck/${deck.id}/study`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all hover:opacity-90 active:scale-95"
            style={{ background: deck.coverColor ?? "var(--accent)", color: "white" }}
          >
            <Play size={15} fill="white" />
            Start Studying
          </Link>
        </motion.div>

        {/* Card preview */}
        {deck.cards.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-4"
          >
            <h2
              className="text-sm font-semibold tracking-wide"
              style={{ color: "var(--ink-2)" }}
            >
              CARD PREVIEW
            </h2>

            <FlashCard
              card={previewCard}
              isFlipped={isFlipped}
              onFlip={() => setIsFlipped(v => !v)}
              cardNumber={previewIdx + 1}
              totalCards={deck.cards.length}
            />

            {/* Navigation */}
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => { setPreviewIdx(i => Math.max(0, i - 1)); setIsFlipped(false); }}
                disabled={previewIdx === 0}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all disabled:opacity-30"
                style={{
                  background: "var(--surface-2)",
                  border: "1px solid var(--border)",
                  color: "var(--ink-muted)",
                }}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => { setPreviewIdx(i => Math.min(deck.cards.length - 1, i + 1)); setIsFlipped(false); }}
                disabled={previewIdx === deck.cards.length - 1}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all disabled:opacity-30"
                style={{
                  background: "var(--surface-2)",
                  border: "1px solid var(--border)",
                  color: "var(--ink-muted)",
                }}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
