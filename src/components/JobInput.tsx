"use client";

import { useState } from "react";

interface Props {
  value: string;
  onChange: (v: string) => void;
}

export default function JobInput({ value, onChange }: Props) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFetch() {
    if (!url.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/fetch-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
        signal: AbortSignal.timeout(15_000),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al obtener la vacante");
      onChange(data.text);
    } catch (err) {
      if (err instanceof Error && (err.name === "AbortError" || err.name === "TimeoutError")) {
        setError("No se pudo obtener la vacante. Reintenta en unos segundos.");
      } else {
        setError(err instanceof Error ? err.message : "Error de conexión");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div aria-busy={busy} className="col-span-12 md:col-span-5 flex flex-col gap-3">
      <span className="text-[11px] font-semibold uppercase tracking-widest">
        02 — Vacante
      </span>
      <div className="flex gap-2">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleFetch()}
          aria-label="URL de la oferta"
          placeholder="https://… URL de la oferta"
          className="min-h-11 min-w-0 flex-1 border border-black bg-white px-3 py-2 text-sm placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-black dark:border-[#333] dark:bg-[#111111] dark:placeholder-neutral-500 dark:focus:ring-[#f5f5f5]"
        />
        <button
          type="button"
          onClick={handleFetch}
          disabled={busy || !url.trim()}
          aria-busy={busy}
          className="shrink-0 min-h-11 border border-black px-3 py-1 text-[11px] font-semibold uppercase tracking-widest transition-colors hover:bg-black hover:text-white focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:opacity-30 dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a] dark:focus-visible:ring-[#f5f5f5] dark:focus-visible:ring-offset-[#0a0a0a]"
        >
          {busy ? "…" : "Obtener ↓"}
        </button>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Descripción de la vacante"
        placeholder="Pega aquí la oferta de empleo o extrae el texto desde su URL…"
        rows={14}
        className="border border-black bg-white p-4 text-sm leading-relaxed placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-black resize-y dark:border-[#333] dark:bg-[#111111] dark:placeholder-neutral-500 dark:focus:ring-[#f5f5f5]"
      />
      {error && <p role="alert" className="text-sm font-medium text-[#e30613]">{error}</p>}
    </div>
  );
}
