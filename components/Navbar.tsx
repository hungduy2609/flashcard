"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Moon, Sun, Plus, BookOpen } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <header
      className="sticky top-0 z-50 w-full"
      style={{
        background: "var(--bg)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <motion.div
            whileHover={{ rotate: -8 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: "var(--accent)" }}
          >
            <BookOpen size={14} className="text-white" strokeWidth={2.5} />
          </motion.div>
          <span
            className="text-base font-semibold tracking-tight"
            style={{
              fontFamily: "var(--font-dm-serif)",
              color: "var(--ink)",
            }}
          >
            Cardify
          </span>
        </Link>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/import"
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
              "hover:opacity-90 active:scale-95"
            )}
            style={{ background: "var(--accent)", color: "white" }}
          >
            <Plus size={14} strokeWidth={2.5} />
            <span className="hidden sm:inline">New Deck</span>
          </Link>

          {mounted && (
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center transition-all",
                "hover:opacity-80 active:scale-95"
              )}
              style={{
                background: "var(--surface-2)",
                color: "var(--ink-muted)",
                border: "1px solid var(--border)",
              }}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
