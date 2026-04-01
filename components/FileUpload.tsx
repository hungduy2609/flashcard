"use client";

import { useCallback, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileSpreadsheet, X, Wand2, CheckCircle2 } from "lucide-react";
import * as XLSX from "xlsx";
import Papa from "papaparse";
import type { RawRow } from "@/lib/types";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onDataReady: (headers: string[], rows: RawRow[]) => void;
}

export default function FileUpload({ onDataReady }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(async (file: File) => {
    setError(null);
    setIsProcessing(true);
    setFileName(file.name);

    try {
      const ext = file.name.split(".").pop()?.toLowerCase();

      if (ext === "csv") {
        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          complete: (result) => {
            const rows = result.data as RawRow[];
            const headers = result.meta.fields ?? [];
            if (headers.length < 2) {
              setError("CSV must have at least 2 columns.");
              setIsProcessing(false);
              return;
            }
            onDataReady(headers, rows);
            setIsProcessing(false);
          },
          error: () => {
            setError("Failed to parse CSV. Please check the file format.");
            setIsProcessing(false);
          },
        });
      } else if (ext === "xlsx" || ext === "xls") {
        const buffer = await file.arrayBuffer();
        const wb = XLSX.read(buffer, { type: "array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json<RawRow>(ws, { defval: "" });
        const headers = data.length > 0 ? Object.keys(data[0]) : [];

        if (headers.length < 2) {
          setError("Spreadsheet must have at least 2 columns.");
          setIsProcessing(false);
          return;
        }
        onDataReady(headers, data);
        setIsProcessing(false);
      } else {
        setError("Please upload a .xlsx, .xls, or .csv file.");
        setIsProcessing(false);
      }
    } catch {
      setError("Failed to read file. Please try again.");
      setIsProcessing(false);
    }
  }, [onDataReady]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const reset = () => {
    setFileName(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="w-full">
      <motion.div
        className={cn(
          "relative rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer",
          isDragging && "drop-zone-active"
        )}
        style={{
          borderColor: isDragging ? "var(--accent)" : "var(--border-strong)",
          background: isDragging ? "var(--accent-glow)" : "var(--surface)",
          minHeight: "220px",
        }}
        whileHover={{ borderColor: "var(--accent)" }}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !fileName && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="hidden"
          onChange={handleFileChange}
        />

        <AnimatePresence mode="wait">
          {isProcessing ? (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-10 h-10 rounded-full border-2 border-transparent"
                style={{
                  borderTopColor: "var(--accent)",
                  borderRightColor: "var(--accent-2)",
                }}
              />
              <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
                Reading file…
              </p>
            </motion.div>
          ) : fileName ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6"
            >
              <CheckCircle2
                size={40}
                style={{ color: "var(--easy)" }}
                strokeWidth={1.5}
              />
              <div className="text-center">
                <p
                  className="font-medium text-sm"
                  style={{ color: "var(--ink)" }}
                >
                  {fileName}
                </p>
                <p className="text-xs mt-0.5" style={{ color: "var(--ink-muted)" }}>
                  File loaded successfully
                </p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); reset(); }}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors"
                style={{
                  color: "var(--ink-muted)",
                  background: "var(--surface-2)",
                  border: "1px solid var(--border)",
                }}
              >
                <X size={11} />
                Change file
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8"
            >
              <motion.div
                animate={isDragging ? { scale: 1.15 } : { scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
              >
                <FileSpreadsheet
                  size={28}
                  style={{ color: "var(--accent)" }}
                  strokeWidth={1.5}
                />
              </motion.div>

              <div className="text-center space-y-1">
                <p
                  className="font-semibold text-sm"
                  style={{ color: "var(--ink)" }}
                >
                  Drop your file here
                </p>
                <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                  or{" "}
                  <span style={{ color: "var(--accent)" }} className="font-medium">
                    browse to upload
                  </span>
                </p>
                <p className="text-xs" style={{ color: "var(--ink-faint)" }}>
                  Supports .xlsx, .xls, .csv
                </p>
              </div>

              <div
                className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-full"
                style={{
                  background: "var(--gold-light)",
                  color: "var(--gold)",
                  border: "1px solid",
                  borderColor: "var(--gold)",
                  opacity: 0.7,
                }}
              >
                <Wand2 size={11} />
                Columns auto-detected
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-2 text-xs flex items-center gap-1.5 px-1"
            style={{ color: "var(--again)" }}
          >
            <X size={11} />
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Drag overlay */}
      {isDragging && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          style={{ background: "rgba(91,79,232,0.08)" }}
        >
          <div
            className="rounded-3xl px-10 py-8 flex flex-col items-center gap-3"
            style={{
              background: "var(--surface)",
              border: "2px solid var(--accent)",
              boxShadow: "0 20px 60px rgba(91,79,232,0.2)",
            }}
          >
            <Upload size={40} style={{ color: "var(--accent)" }} strokeWidth={1.5} />
            <p className="font-semibold text-lg" style={{ color: "var(--ink)" }}>
              Drop to import
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
