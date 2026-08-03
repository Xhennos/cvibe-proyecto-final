"use client";

import { useRef, useState } from "react";
import { extractPdfText } from "@/lib/extractPdf";

interface Props {
  value: string;
  onChange: (v: string) => void;
}

export default function CvInput({ value, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setError("Solo archivos PDF");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      onChange(await extractPdfText(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al leer el PDF");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="col-span-12 md:col-span-7 flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-[11px] font-semibold uppercase tracking-widest">
          01 — Tu CV
        </span>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="border border-black px-3 py-1 text-[11px] font-semibold uppercase tracking-widest transition-colors hover:bg-black hover:text-white disabled:opacity-40"
        >
          {busy ? "Leyendo PDF…" : "Subir PDF ↑"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf"
          onChange={handleFile}
          className="hidden"
        />
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Pega aquí el contenido de tu CV o súbelo en PDF…"
        rows={14}
        className="border border-black bg-white p-4 text-sm leading-relaxed placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-black resize-y"
      />
      {error && <p className="text-xs font-medium text-[#e30613]">{error}</p>}
    </div>
  );
}
