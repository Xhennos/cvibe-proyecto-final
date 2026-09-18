"use client";

import { useState } from "react";
import Icon from "@/components/Icon";

interface Props {
  value: string;
  onChange: (v: string) => void;
}

function countCriteria(text: string): number {
  if (!text.trim()) return 0;
  const lines = text.split("\n").filter((l) => l.trim().startsWith("-") || l.trim().match(/^\d+[\.\)]/));
  return lines.length || text.split("\n").filter((l) => l.trim()).length;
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

  const criteriaCount = countCriteria(value);

  return (
    <div aria-busy={busy} className="col-span-12 flex flex-col bg-brand-card/70 lg:col-span-1">
      <div className="flex items-center justify-between border-b border-brand-border bg-brand-surface px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="mr-1 flex h-[22px] w-[22px] items-center justify-center rounded-none border border-brand-border bg-brand-cardLight font-mono text-[10px] font-bold text-white">02</span>
          <div>
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-white">Vacante Objetivo</h2>
            <p className="text-[11px] text-brand-textSubtle">Pega el link o el texto del puesto</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => { onChange(""); setUrl(""); }}
          className="rounded-none border border-brand-border bg-brand-border/60 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase text-brand-textMuted transition-colors hover:bg-brand-border hover:text-white"
        >
          Limpiar
        </button>
      </div>
      <div className="flex flex-1 flex-col space-y-3 p-4 sm:p-6">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Icon name="link" className="absolute left-3 top-2.5 size-4 text-brand-textSubtle" />
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleFetch()}
              aria-label="URL de la oferta"
              placeholder="https://linkedin.com/jobs/view/... o Indeed"
              className="w-full rounded-none border border-brand-border bg-brand-black/60 py-2 pl-9 pr-3 font-mono text-xs text-white placeholder:text-brand-textSubtle transition-colors focus:border-brand-accent focus:ring-1 focus:ring-brand-accent focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={handleFetch}
            disabled={busy || !url.trim()}
            className="flex shrink-0 items-center gap-1 rounded-none border border-brand-border bg-brand-surface px-3 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-brand-cardLight disabled:opacity-30"
          >
            {busy ? (
              <Icon name="refresh" className="size-3.5 animate-spin" />
            ) : (
              <>
                <span>Obtener</span>
                <Icon name="arrowDown" className="size-3.5" />
              </>
            )}
          </button>
        </div>
        <div className="relative flex-1">
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label="Descripción de la vacante"
            placeholder="O pega aquí la descripción completa de la vacante..."
            rows={12}
            className="w-full resize-none rounded-none border border-brand-border bg-brand-black/60 p-4 font-mono text-xs leading-relaxed text-white placeholder:text-brand-textSubtle transition-colors focus:border-brand-accent focus:ring-1 focus:ring-brand-accent focus:outline-none"
          />
        </div>
        <div className="flex items-center justify-between pt-1 font-mono text-[11px] text-brand-textSubtle">
          <span className="flex items-center gap-1 font-semibold text-brand-accent">
            <Icon name="sliders" className="size-[13px]" />
            {criteriaCount > 0 ? `${criteriaCount} CRITERIOS TÉCNICOS DETECTADOS` : "Sin criterios detectados"}
          </span>
          <span>GREENHOUSE / WORKDAY</span>
        </div>
        {error && <p role="alert" className="text-sm font-medium text-brand-accent">{error}</p>}
      </div>
    </div>
  );
}
