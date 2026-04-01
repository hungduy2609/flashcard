"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  MoreHorizontal, Play, Edit2, Copy, Trash2,
  BookOpen, Calendar, Star
} from "lucide-react";
import type { Deck } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface DeckCardProps {
  deck: Deck;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  index: number;
}

export default function DeckCard({ deck, onDelete, onDuplicate, index }: DeckCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const masteredCount = deck.cards.filter(c => c.mastered).length;
  const progress = deck.cards.length > 0 ? masteredCount / deck.cards.length : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      className="group relative rounded-2xl overflow-hidden cursor-pointer"
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)",
      }}
      whileHover={{
        y: -3,
        boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
        transition: { duration: 0.2 },
      }}
    >
      {/* Color stripe */}
      <div
        className="h-1.5 w-full"
        style={{ background: deck.coverColor ?? "var(--accent)" }}
      />

      <div className="p-5">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex-1 min-w-0">
            <h3
              className="font-semibold text-base truncate leading-tight mb-0.5"
              style={{ color: "var(--ink)", fontFamily: "var(--font-dm-serif)" }}
            >
              {deck.name}
            </h3>
            {deck.description && (
              <p
                className="text-xs truncate"
                style={{ color: "var(--ink-muted)" }}
              >
                {deck.description}
              </p>
            )}
          </div>

          {/* Menu */}
          <div className="relative">
            <button
              onClick={(e) => { e.preventDefault(); setMenuOpen(v => !v); }}
              className={cn(
                "w-7 h-7 rounded-lg flex items-center justify-center transition-all",
                "opacity-0 group-hover:opacity-100",
                menuOpen && "opacity-100"
              )}
              style={{
                background: menuOpen ? "var(--surface-2)" : "transparent",
                color: "var(--ink-muted)",
              }}
            >
              <MoreHorizontal size={15} />
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setMenuOpen(false)}
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="absolute right-0 top-8 z-20 rounded-xl overflow-hidden py-1 w-40"
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                  }}
                >
                  {[
                    {
                      icon: Edit2, label: "Edit",
                      href: `/deck/${deck.id}/edit`,
                      isLink: true,
                    },
                    {
                      icon: Copy, label: "Duplicate",
                      onClick: () => { onDuplicate(deck.id); setMenuOpen(false); },
                    },
                    {
                      icon: Trash2, label: "Delete",
                      onClick: () => { onDelete(deck.id); setMenuOpen(false); },
                      danger: true,
                    },
                  ].map(item => (
                    item.isLink ? (
                      <Link
                        key={item.label}
                        href={item.href!}
                        className="flex items-center gap-2.5 px-3 py-2 text-sm transition-colors"
                        style={{ color: "var(--ink-2)" }}
                        onClick={() => setMenuOpen(false)}
                      >
                        <item.icon size={13} />
                        {item.label}
                      </Link>
                    ) : (
                      <button
                        key={item.label}
                        onClick={item.onClick}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors hover:opacity-80"
                        style={{ color: item.danger ? "var(--again)" : "var(--ink-2)" }}
                      >
                        <item.icon size={13} />
                        {item.label}
                      </button>
                    )
                  ))}
                </motion.div>
              </>
            )}
          </div>
        </div>

        {/* Stats row */}
        <div
          className="flex items-center gap-4 mb-4 text-xs"
          style={{ color: "var(--ink-muted)" }}
        >
          <span className="flex items-center gap-1">
            <BookOpen size={11} />
            {deck.cards.length} cards
          </span>
          {deck.lastStudied && (
            <span className="flex items-center gap-1">
              <Calendar size={11} />
              {formatDate(deck.lastStudied)}
            </span>
          )}
          {masteredCount > 0 && (
            <span className="flex items-center gap-1" style={{ color: "var(--easy)" }}>
              <Star size={11} fill="currentColor" />
              {masteredCount} mastered
            </span>
          )}
        </div>

        {/* Progress bar */}
        {deck.cards.length > 0 && (
          <div className="mb-4">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${progress * 100}%`,
                  background: deck.coverColor ?? "var(--accent)",
                }}
              />
            </div>
          </div>
        )}

        {/* Study button */}
        <Link
          href={`/deck/${deck.id}/study`}
          className={cn(
            "flex items-center justify-center gap-2 w-full py-2 rounded-xl text-sm font-medium",
            "transition-all hover:opacity-90 active:scale-[0.98]"
          )}
          style={{
            background: deck.coverColor ?? "var(--accent)",
            color: "white",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <Play size={13} fill="white" />
          Study Now
        </Link>
      </div>
    </motion.div>
  );
}
