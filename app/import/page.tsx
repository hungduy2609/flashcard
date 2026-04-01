"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ChevronRight, Palette } from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import FileUpload from "@/components/FileUpload";
import ColumnMapper from "@/components/ColumnMapper";
import type { RawRow, ColumnMapping, Deck } from "@/lib/types";
import { DECK_COLORS } from "@/lib/types";
import { createCard, generateId } from "@/lib/utils";
import { saveDeck } from "@/lib/storage";

type Step = "upload" | "map" | "name";

export default function ImportPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("upload");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<RawRow[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping | null>(null);
  const [cleanedRows, setCleanedRows] = useState<RawRow[]>([]);
  const [deckName, setDeckName] = useState("");
  const [description, setDescription] = useState("");
  const [coverColor, setCoverColor] = useState(DECK_COLORS[0]);
  const [saving, setSaving] = useState(false);

  const handleDataReady = (hdrs: string[], rows: RawRow[]) => {
    setHeaders(hdrs);
    setRawRows(rows);
    setStep("map");
  };

  const handleMappingConfirm = (m: ColumnMapping, rows: RawRow[]) => {
    setMapping(m);
    setCleanedRows(rows);
    setStep("name");
  };

  const handleSave = async () => {
    if (!mapping || !deckName.trim()) return;
    setSaving(true);

    const cards = cleanedRows.map(row => {
      const tagStr = mapping.tags ? String(row[mapping.tags] ?? "") : "";
      const tags = tagStr ? tagStr.split(/[,;|]/).map(t => t.trim()).filter(Boolean) : [];
      return createCard(
        String(row[mapping.front] ?? ""),
        String(row[mapping.back] ?? ""),
        mapping.extra ? String(row[mapping.extra] ?? "") : undefined,
        tags,
      );
    }).filter(c => c.front && c.back);

    const deck: Deck = {
      id: generateId(),
      name: deckName.trim(),
      description: description.trim() || undefined,
      cards,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      coverColor,
      studyStats: { totalSessions: 0, totalCardsStudied: 0, averageAccuracy: 0 },
    };

    await saveDeck(deck);
    router.push("/");
  };

  const STEPS: { key: Step; label: string }[] = [
    { key: "upload", label: "Upload" },
    { key: "map",    label: "Map Columns" },
    { key: "name",   label: "Name Deck" },
  ];

  const stepIdx = STEPS.findIndex(s => s.key === step);

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm mb-6 transition-all hover:opacity-70"
          style={{ color: "var(--ink-muted)" }}
        >
          <ArrowLeft size={14} />
          Back to decks
        </Link>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <div key={s.key} className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all"
                  style={{
                    background: i <= stepIdx ? "var(--accent)" : "var(--surface-2)",
                    color: i <= stepIdx ? "white" : "var(--ink-faint)",
                    border: `1px solid ${i <= stepIdx ? "var(--accent)" : "var(--border)"}`,
                  }}
                >
                  {i + 1}
                </div>
                <span
                  className="text-sm font-medium transition-all hidden sm:inline"
                  style={{ color: i === stepIdx ? "var(--ink)" : "var(--ink-faint)" }}
                >
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <ChevronRight size={14} style={{ color: "var(--border-strong)" }} />
              )}
            </div>
          ))}
        </div>

        {/* Step content */}
        <AnimatePresence mode="wait">
          {step === "upload" && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div>
                <h1
                  className="text-2xl font-bold mb-1"
                  style={{ fontFamily: "var(--font-dm-serif)", color: "var(--ink)" }}
                >
                  Import your data
                </h1>
                <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
                  Upload an Excel (.xlsx) or CSV file to create flashcards automatically.
                </p>
              </div>
              <FileUpload onDataReady={handleDataReady} />
            </motion.div>
          )}

          {step === "map" && (
            <motion.div
              key="map"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div>
                <h1
                  className="text-2xl font-bold mb-1"
                  style={{ fontFamily: "var(--font-dm-serif)", color: "var(--ink)" }}
                >
                  Map columns
                </h1>
                <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
                  Tell Cardify which column is the question and which is the answer.
                </p>
              </div>
              <ColumnMapper
                headers={headers}
                rows={rawRows}
                onConfirm={handleMappingConfirm}
              />
            </motion.div>
          )}

          {step === "name" && (
            <motion.div
              key="name"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <h1
                  className="text-2xl font-bold mb-1"
                  style={{ fontFamily: "var(--font-dm-serif)", color: "var(--ink)" }}
                >
                  Name your deck
                </h1>
                <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
                  {cleanedRows.length} cards ready to be created.
                </p>
              </div>

              <div className="space-y-4">
                {/* Deck name */}
                <div>
                  <label
                    className="block text-xs font-semibold mb-1.5 tracking-wide"
                    style={{ color: "var(--ink-2)" }}
                  >
                    Deck name <span style={{ color: "var(--again)" }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={deckName}
                    onChange={e => setDeckName(e.target.value)}
                    placeholder="e.g. Vietnamese Vocabulary — Unit 3"
                    className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all"
                    style={{
                      background: "var(--surface)",
                      border: `1px solid ${deckName ? "var(--accent)" : "var(--border)"}`,
                      color: "var(--ink)",
                    }}
                    autoFocus
                  />
                </div>

                {/* Description */}
                <div>
                  <label
                    className="block text-xs font-semibold mb-1.5 tracking-wide"
                    style={{ color: "var(--ink-2)" }}
                  >
                    Description <span style={{ color: "var(--ink-faint)" }}>(optional)</span>
                  </label>
                  <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="What's in this deck?"
                    rows={2}
                    className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all resize-none"
                    style={{
                      background: "var(--surface)",
                      border: "1px solid var(--border)",
                      color: "var(--ink)",
                    }}
                  />
                </div>

                {/* Color picker */}
                <div>
                  <label
                    className="block text-xs font-semibold mb-2 tracking-wide flex items-center gap-1.5"
                    style={{ color: "var(--ink-2)" }}
                  >
                    <Palette size={12} />
                    Deck color
                  </label>
                  <div className="flex gap-2 flex-wrap">
                    {DECK_COLORS.map(color => (
                      <button
                        key={color}
                        onClick={() => setCoverColor(color)}
                        className="w-8 h-8 rounded-full transition-all hover:scale-110 active:scale-95"
                        style={{
                          background: color,
                          outline: coverColor === color ? `3px solid ${color}` : "none",
                          outlineOffset: "2px",
                          boxShadow: coverColor === color ? `0 0 12px ${color}60` : "none",
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Preview card */}
                <motion.div
                  className="rounded-2xl overflow-hidden"
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                  }}
                >
                  <div className="h-1.5" style={{ background: coverColor }} />
                  <div className="p-4">
                    <p
                      className="font-semibold text-sm"
                      style={{ color: "var(--ink)", fontFamily: "var(--font-dm-serif)" }}
                    >
                      {deckName || "Deck Name"}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--ink-muted)" }}>
                      {cleanedRows.length} cards
                    </p>
                  </div>
                </motion.div>

                <button
                  onClick={handleSave}
                  disabled={!deckName.trim() || saving}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ background: coverColor, color: "white" }}
                >
                  {saving ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white"
                    />
                  ) : (
                    <>Create Deck →</>
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
