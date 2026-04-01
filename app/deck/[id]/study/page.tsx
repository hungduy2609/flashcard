"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { BookOpen } from "lucide-react";
import type { Deck } from "@/lib/types";
import { getDeck, saveDeck } from "@/lib/storage";
import StudySession from "@/components/StudySession";
import Navbar from "@/components/Navbar";

export default function StudyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDeck(id).then(d => {
      if (!d) router.push("/");
      else setDeck(d);
      setLoading(false);
    });
  }, [id, router]);

  const handleComplete = async (updatedCards: Deck["cards"]) => {
    if (!deck) return;
    const updated: Deck = { ...deck, cards: updatedCards, updatedAt: Date.now() };
    await saveDeck(updated);
    setDeck(updated);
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

  if (deck.cards.length === 0) {
    return (
      <div className="min-h-screen" style={{ background: "var(--bg)" }}>
        <Navbar />
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-4">
          <BookOpen size={48} style={{ color: "var(--ink-faint)" }} strokeWidth={1.5} />
          <p style={{ color: "var(--ink-muted)" }}>This deck has no cards.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <Navbar />
      <main className="max-w-2xl mx-auto py-6">
        <StudySession
          deckId={deck.id}
          deckName={deck.name}
          initialCards={deck.cards}
          onComplete={handleComplete}
        />
      </main>
    </div>
  );
}
