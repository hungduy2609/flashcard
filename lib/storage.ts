"use client";

import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Deck } from "./types";

// ─── IndexedDB Schema ──────────────────────────────────────────

interface CardifyDB extends DBSchema {
  decks: {
    key: string;
    value: Deck;
    indexes: { "by-updated": number };
  };
}

const DB_NAME    = "cardify-db";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<CardifyDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<CardifyDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore("decks", { keyPath: "id" });
        store.createIndex("by-updated", "updatedAt");
      },
    });
  }
  return dbPromise;
}

// ─── CRUD ──────────────────────────────────────────────────────

export async function getAllDecks(): Promise<Deck[]> {
  const db = await getDB();
  const decks = await db.getAllFromIndex("decks", "by-updated");
  return decks.reverse(); // newest first
}

export async function getDeck(id: string): Promise<Deck | undefined> {
  const db = await getDB();
  return db.get("decks", id);
}

export async function saveDeck(deck: Deck): Promise<void> {
  const db = await getDB();
  await db.put("decks", { ...deck, updatedAt: Date.now() });
}

export async function deleteDeck(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("decks", id);
}

export async function duplicateDeck(id: string): Promise<Deck | undefined> {
  const original = await getDeck(id);
  if (!original) return undefined;

  const copy: Deck = {
    ...original,
    id: crypto.randomUUID(),
    name: `${original.name} (copy)`,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    lastStudied: undefined,
    studyStats: { totalSessions: 0, totalCardsStudied: 0, averageAccuracy: 0 },
    cards: original.cards.map(c => ({
      ...c,
      id: crypto.randomUUID(),
      interval: 0,
      easeFactor: 2.5,
      repetitions: 0,
      nextReview: Date.now(),
      mastered: false,
    })),
  };

  await saveDeck(copy);
  return copy;
}

export async function updateDeckStudyStats(
  id: string,
  masteredCount: number,
  totalCount: number
): Promise<void> {
  const deck = await getDeck(id);
  if (!deck) return;

  const accuracy = totalCount > 0 ? masteredCount / totalCount : 0;
  const prev = deck.studyStats;

  await saveDeck({
    ...deck,
    lastStudied: Date.now(),
    studyStats: {
      totalSessions: prev.totalSessions + 1,
      totalCardsStudied: prev.totalCardsStudied + totalCount,
      averageAccuracy: (prev.averageAccuracy * prev.totalSessions + accuracy) / (prev.totalSessions + 1),
    },
  });
}
