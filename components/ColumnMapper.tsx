"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wand2, Sparkles, X, ChevronDown, Trash2, Check } from "lucide-react";
import type { RawRow, ColumnMapping } from "@/lib/types";
import { autoDetectColumns } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface ColumnMapperProps {
  headers: string[];
  rows: RawRow[];
  onConfirm: (mapping: ColumnMapping, cleanedRows: RawRow[]) => void;
}

const PREVIEW_ROWS = 4;

function Select({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm transition-all"
        style={{
          background: "var(--surface-2)",
          border: `1px solid ${value ? "var(--accent)" : "var(--border)"}`,
          color: value ? "var(--ink)" : "var(--ink-faint)",
        }}
      >
        <span className="truncate">{value || placeholder}</span>
        <ChevronDown
          size={13}
          style={{ color: "var(--ink-muted)", flexShrink: 0 }}
          className={cn("transition-transform", open && "rotate-180")}
        />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.97 }}
              className="absolute top-full mt-1 left-0 right-0 z-20 rounded-xl overflow-hidden py-1"
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
              }}
            >
              <button
                type="button"
                onClick={() => { onChange(""); setOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors hover:opacity-70"
                style={{ color: "var(--ink-faint)" }}
              >
                <X size={11} /> None
              </button>
              {options.map(opt => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => { onChange(opt); setOpen(false); }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 text-sm transition-colors hover:opacity-80"
                  style={{
                    color: "var(--ink)",
                    background: value === opt ? "var(--accent-glow)" : "transparent",
                  }}
                >
                  <span className="truncate">{opt}</span>
                  {value === opt && <Check size={12} style={{ color: "var(--accent)" }} />}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ColumnMapper({ headers, rows, onConfirm }: ColumnMapperProps) {
  const [mapping, setMapping] = useState<ColumnMapping>({ front: "", back: "" });
  const [data, setData] = useState(rows);
  const [cleaned, setCleaned] = useState(false);

  // Auto-detect on mount
  useEffect(() => {
    const detected = autoDetectColumns(headers);
    setMapping({
      front: detected.front ?? "",
      back: detected.back ?? "",
      extra: detected.extra ?? "",
      tags: detected.tags ?? "",
    });
  }, [headers]);

  const handleClean = () => {
    const cleaned = data
      .map(row => {
        const r: RawRow = {};
        for (const k of headers) {
          r[k] = String(row[k] ?? "").trim();
        }
        return r;
      })
      .filter(row => {
        return headers.some(k => row[k] !== "");
      });
    setData(cleaned);
    setCleaned(true);
  };

  const isValid = mapping.front && mapping.back && mapping.front !== mapping.back;

  const handleConfirm = () => {
    if (!isValid) return;
    onConfirm(mapping as ColumnMapping, data);
  };

  const removedCount = rows.length - data.length;

  return (
    <div className="space-y-6">
      {/* Auto-detect banner */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm"
        style={{
          background: "var(--accent-glow)",
          border: "1px solid var(--accent)",
          color: "var(--accent)",
        }}
      >
        <Sparkles size={14} />
        <span>
          Columns auto-detected. Review and confirm the mapping below.
        </span>
      </motion.div>

      {/* Column mapping */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          { key: "front" as const, label: "Front (Term / Question)", required: true, hint: "What the card shows first" },
          { key: "back" as const, label: "Back (Definition / Answer)", required: true, hint: "The answer revealed on flip" },
          { key: "extra" as const, label: "Extra notes", required: false, hint: "Optional context or example" },
          { key: "tags" as const, label: "Tags", required: false, hint: "Optional categories / labels" },
        ].map(field => (
          <div key={field.key}>
            <label
              className="block text-xs font-semibold mb-1.5 tracking-wide"
              style={{ color: "var(--ink-2)" }}
            >
              {field.label}
              {field.required && (
                <span style={{ color: "var(--again)" }} className="ml-1">*</span>
              )}
            </label>
            <Select
              value={mapping[field.key] ?? ""}
              onChange={(v) => setMapping(m => ({ ...m, [field.key]: v }))}
              options={headers}
              placeholder={`Select column…`}
            />
            <p className="mt-1 text-xs" style={{ color: "var(--ink-faint)" }}>
              {field.hint}
            </p>
          </div>
        ))}
      </div>

      {/* Data preview */}
      {mapping.front && mapping.back && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="overflow-hidden"
        >
          <h3
            className="text-xs font-semibold mb-2 tracking-wide"
            style={{ color: "var(--ink-2)" }}
          >
            PREVIEW ({Math.min(data.length, PREVIEW_ROWS)} of {data.length} rows)
          </h3>
          <div
            className="rounded-xl overflow-hidden"
            style={{ border: "1px solid var(--border)" }}
          >
            <table className="w-full text-sm data-table">
              <thead>
                <tr style={{ background: "var(--surface-2)", borderBottom: "1px solid var(--border)" }}>
                  {[mapping.front, mapping.back, mapping.extra, mapping.tags]
                    .filter(Boolean)
                    .map(col => (
                      <th
                        key={col}
                        className="text-left px-3 py-2 text-xs font-semibold truncate max-w-[160px]"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        {col}
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {data.slice(0, PREVIEW_ROWS).map((row, i) => (
                  <tr
                    key={i}
                    style={{ borderBottom: i < PREVIEW_ROWS - 1 ? "1px solid var(--border)" : "none" }}
                  >
                    {[mapping.front, mapping.back, mapping.extra, mapping.tags]
                      .filter(Boolean)
                      .map(col => (
                        <td
                          key={col}
                          className="px-3 py-2 text-xs truncate max-w-[200px]"
                          style={{ color: "var(--ink-2)" }}
                        >
                          {String(row[col!] ?? "—")}
                        </td>
                      ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleClean}
            disabled={cleaned}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all",
              cleaned && "opacity-50 cursor-not-allowed"
            )}
            style={{
              background: "var(--surface-2)",
              border: "1px solid var(--border)",
              color: "var(--ink-2)",
            }}
          >
            <Wand2 size={13} />
            Clean Data
            {cleaned && removedCount > 0 && (
              <span
                className="text-xs px-1.5 py-0.5 rounded-full"
                style={{ background: "var(--easy)", color: "white" }}
              >
                -{removedCount}
              </span>
            )}
          </button>

          <span className="text-xs" style={{ color: "var(--ink-faint)" }}>
            {data.length} rows
          </span>
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          disabled={!isValid}
          className={cn(
            "flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold transition-all",
            !isValid && "opacity-40 cursor-not-allowed",
            isValid && "hover:opacity-90 active:scale-95"
          )}
          style={{
            background: isValid ? "var(--accent)" : "var(--surface-2)",
            color: isValid ? "white" : "var(--ink-muted)",
          }}
        >
          <Check size={14} />
          Create {data.length} Cards
        </button>
      </div>
    </div>
  );
}
