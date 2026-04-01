"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, BookOpen, Search, Inbox, Zap, Star
} from "lucide-react";
import Navbar from "@/components/Navbar";
import DeckCard from "@/components/DeckCard";
import type { Deck } from "@/lib/types";
import { getAllDecks, deleteDeck, duplicateDeck } from "@/lib/storage";

export default function HomePage() {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllDecks().then(d => {
      setDecks(d);
      setLoading(false);
    });
  }, []);

  const handleDelete = async (id: string) => {
    await deleteDeck(id);
    setDecks(prev => prev.filter(d => d.id !== id));
  };

  const handleDuplicate = async (id: string) => {
    const copy = await duplicateDeck(id);
    if (copy) setDecks(prev => [copy, ...prev]);
  };

  const filtered = decks.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.description?.toLowerCase().includes(search.toLowerCase())
  );

  const totalCards = decks.reduce((sum, d) => sum + d.cards.length, 0);
  const masteredCards = decks.reduce((sum, d) => sum + d.cards.filter(c => c.mastered).length, 0);

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Hero / stats row */}
        {decks.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
              <div>
                <h1
                  className="text-3xl sm:text-4xl font-bold leading-tight"
                  style={{
                    fontFamily: "var(--font-dm-serif)",
                    color: "var(--ink)",
                  }}
                >
                  Your Decks
                </h1>
                <p className="text-sm mt-1" style={{ color: "var(--ink-muted)" }}>
                  {decks.length} deck{decks.length !== 1 ? "s" : ""} · {totalCards} total cards
                </p>
              </div>

              {/* Quick stats */}
              <div className="flex items-center gap-3">
                {masteredCards > 0 && (
                  <div
                    className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg"
                    style={{
                      background: "rgba(34,197,94,0.1)",
                      color: "var(--easy)",
                      border: "1px solid rgba(34,197,94,0.2)",
                    }}
                  >
                    <Star size={13} fill="currentColor" />
                    {masteredCards} mastered
                  </div>
                )}
                <Link
                  href="/import"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-90 active:scale-95"
                  style={{ background: "var(--accent)", color: "white" }}
                >
                  <Plus size={14} strokeWidth={2.5} />
                  New Deck
                </Link>
              </div>
            </div>

            {/* Search */}
            <div
              className="relative rounded-xl overflow-hidden"
              style={{ border: "1px solid var(--border)" }}
            >
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "var(--ink-faint)" }}
              />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search decks…"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-transparent outline-none"
                style={{ color: "var(--ink)" }}
              />
            </div>
          </motion.div>
        )}

        {/* Deck grid */}
        {loading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {Array.from({ length: 3 }).map((_, i) => (
              <motion.div
                key={i}
                className="h-48 rounded-2xl"
                style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
          </div>
        ) : decks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-24 text-center gap-5"
          >
            <div
              className="w-20 h-20 rounded-3xl flex items-center justify-center"
              style={{
                background: "var(--surface-2)",
                border: "1px solid var(--border)",
              }}
            >
              <Inbox size={32} style={{ color: "var(--ink-faint)" }} strokeWidth={1.5} />
            </div>
            <div>
              <h2
                className="text-xl font-bold mb-1"
                style={{ fontFamily: "var(--font-dm-serif)", color: "var(--ink)" }}
              >
                No decks yet
              </h2>
              <p style={{ color: "var(--ink-muted)" }} className="text-sm max-w-xs">
                Create your first flashcard deck by uploading an Excel or CSV file.
              </p>
            </div>
            <Link
              href="/import"
              className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all hover:opacity-90 active:scale-95"
              style={{ background: "var(--accent)", color: "white" }}
            >
              <Plus size={16} strokeWidth={2.5} />
              Create First Deck
            </Link>

            {/* Feature pills */}
            <div className="flex flex-wrap gap-2 justify-center mt-2">
              {[
                { icon: BookOpen, text: "Excel & CSV import" },
                { icon: Zap, text: "Spaced repetition" },
                { icon: Star, text: "3D card flip" },
              ].map(({ icon: Icon, text }) => (
                <span
                  key={text}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full"
                  style={{
                    background: "var(--surface-2)",
                    color: "var(--ink-muted)",
                    border: "1px solid var(--border)",
                  }}
                >
                  <Icon size={11} />
                  {text}
                </span>
              ))}
            </div>
          </motion.div>
        ) : (
          <>
            <AnimatePresence>
              {filtered.length === 0 && search && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12 text-sm"
                  style={{ color: "var(--ink-muted)" }}
                >
                  No decks match &ldquo;{search}&rdquo;
                </motion.p>
              )}
            </AnimatePresence>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((deck, i) => (
                <DeckCard
                  key={deck.id}
                  deck={deck}
                  index={i}
                  onDelete={handleDelete}
                  onDuplicate={handleDuplicate}
                />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
