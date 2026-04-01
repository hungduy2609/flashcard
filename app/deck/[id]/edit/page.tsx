"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Plus, Trash2, Save, Palette
} from "lucide-react";
import type { Deck } from "@/lib/types";
import { DECK_COLORS } from "@/lib/types";
import { getDeck, saveDeck } from "@/lib/storage";
import { createCard } from "@/lib/utils";
import Navbar from "@/components/Navbar";
import { cn } from "@/lib/utils";

export default function EditDeckPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getDeck(id).then(d => {
      if (!d) router.push("/");
      else setDeck(d);
      setLoading(false);
    });
  }, [id, router]);

  const handleSave = async () => {
    if (!deck) return;
    setSaving(true);
    await saveDeck({ ...deck, updatedAt: Date.now() });
    router.push(`/deck/${id}`);
  };

  const updateCard = (cardId: string, field: "front" | "back" | "extra", value: string) => {
    if (!deck) return;
    setDeck({
      ...deck,
      cards: deck.cards.map(c => c.id === cardId ? { ...c, [field]: value } : c),
    });
  };

  const deleteCard = (cardId: string) => {
    if (!deck) return;
    setDeck({ ...deck, cards: deck.cards.filter(c => c.id !== cardId) });
  };

  const addCard = () => {
    if (!deck) return;
    const newCard = createCard("", "");
    setDeck({ ...deck, cards: [...deck.cards, newCard] });
  };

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

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        {/* Back */}
        <Link
          href={`/deck/${id}`}
          className="inline-flex items-center gap-1.5 text-sm mb-6 transition-all hover:opacity-70"
          style={{ color: "var(--ink-muted)" }}
        >
          <ArrowLeft size={14} />
          Back
        </Link>

        <div className="flex items-center justify-between mb-6">
          <h1
            className="text-2xl font-bold"
            style={{ fontFamily: "var(--font-dm-serif)", color: "var(--ink)" }}
          >
            Edit Deck
          </h1>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:opacity-90 active:scale-95 disabled:opacity-50"
            style={{ background: "var(--accent)", color: "white" }}
          >
            {saving ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white"
              />
            ) : (
              <>
                <Save size={14} />
                Save
              </>
            )}
          </button>
        </div>

        {/* Deck meta */}
        <div
          className="rounded-2xl p-4 mb-6 space-y-3"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <div>
            <label className="block text-xs font-semibold mb-1.5 tracking-wide" style={{ color: "var(--ink-2)" }}>
              Deck name
            </label>
            <input
              type="text"
              value={deck.name}
              onChange={e => setDeck({ ...deck, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{
                background: "var(--surface-2)",
                border: "1px solid var(--border)",
                color: "var(--ink)",
              }}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5 tracking-wide" style={{ color: "var(--ink-2)" }}>
              Description
            </label>
            <input
              type="text"
              value={deck.description ?? ""}
              onChange={e => setDeck({ ...deck, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{
                background: "var(--surface-2)",
                border: "1px solid var(--border)",
                color: "var(--ink)",
              }}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-2 tracking-wide flex items-center gap-1" style={{ color: "var(--ink-2)" }}>
              <Palette size={12} /> Color
            </label>
            <div className="flex gap-2 flex-wrap">
              {DECK_COLORS.map(color => (
                <button
                  key={color}
                  onClick={() => setDeck({ ...deck, coverColor: color })}
                  className="w-7 h-7 rounded-full transition-all hover:scale-110"
                  style={{
                    background: color,
                    outline: deck.coverColor === color ? `3px solid ${color}` : "none",
                    outlineOffset: "2px",
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Cards */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-wide" style={{ color: "var(--ink-2)" }}>
              CARDS ({deck.cards.length})
            </h2>
            <button
              onClick={addCard}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all hover:opacity-80"
              style={{
                background: "var(--accent-glow)",
                color: "var(--accent)",
                border: "1px solid var(--accent)",
              }}
            >
              <Plus size={11} />
              Add Card
            </button>
          </div>

          <AnimatePresence>
            {deck.cards.map((card, i) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                transition={{ delay: i * 0.02 }}
                className="rounded-xl overflow-hidden group"
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                }}
              >
                <div
                  className="flex items-center justify-between px-3 py-2"
                  style={{
                    background: "var(--surface-2)",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  <span className="text-xs" style={{ color: "var(--ink-faint)" }}>
                    Card {i + 1}
                  </span>
                  <button
                    onClick={() => deleteCard(card.id)}
                    className={cn(
                      "w-6 h-6 rounded-lg flex items-center justify-center transition-all",
                      "opacity-0 group-hover:opacity-100"
                    )}
                    style={{ color: "var(--again)" }}
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-px" style={{ background: "var(--border)" }}>
                  <textarea
                    value={card.front}
                    onChange={e => updateCard(card.id, "front", e.target.value)}
                    placeholder="Front…"
                    rows={2}
                    className="px-3 py-2 text-sm outline-none resize-none"
                    style={{ background: "var(--surface)", color: "var(--ink)" }}
                  />
                  <textarea
                    value={card.back}
                    onChange={e => updateCard(card.id, "back", e.target.value)}
                    placeholder="Back…"
                    rows={2}
                    className="px-3 py-2 text-sm outline-none resize-none"
                    style={{ background: "var(--surface)", color: "var(--ink)" }}
                  />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
