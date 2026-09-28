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
    <div aria-busy={busy} className="col-span-full min-w-0 flex flex-col bg-surface lg:col-span-1">
      <div className="flex min-h-[76px] items-center justify-between border-b border-ui-border bg-surface-raised px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="mr-1 flex h-[22px] w-[22px] items-center justify-center rounded-none border border-ui-border bg-surface font-mono text-[10px] font-bold text-content">02</span>
          <div>
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-content">Vacante Objetivo</h2>
            <p className="text-[11px] text-content-subtle">Pega el link o el texto del puesto</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => { onChange(""); setUrl(""); }}
          className="rounded-none border border-ui-border bg-surface px-2.5 py-1 font-mono text-[11px] font-semibold uppercase text-content-muted transition-colors hover:bg-surface-raised hover:text-content"
        >
          Limpiar
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-6">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Icon name="link" className="absolute left-3 top-2.5 size-4 text-content-subtle" />
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleFetch()}
              aria-label="URL de la oferta"
              placeholder="https://linkedin.com/jobs/view/... o Indeed"
              className="w-full rounded-none border border-ui-border bg-canvas py-2 pl-9 pr-3 font-mono text-xs text-content placeholder:text-content-subtle transition-colors focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={handleFetch}
            disabled={busy || !url.trim()}
            className="flex shrink-0 items-center gap-1 rounded-none border border-ui-border bg-surface-raised px-3 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-content transition-colors hover:bg-surface disabled:opacity-30"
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
            className="h-[280px] w-full resize-none rounded-none border border-ui-border bg-canvas p-4 font-mono text-xs leading-relaxed text-content placeholder:text-content-subtle transition-colors focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none sm:h-[320px] lg:h-[300px]"
          />
        </div>
        <div className="flex items-center justify-between pt-1 font-mono text-[11px] text-content-subtle">
          <span className="flex items-center gap-1 font-semibold text-accent">
            <Icon name="sliders" className="size-[13px]" />
            {criteriaCount > 0 ? `${criteriaCount} CRITERIOS TÉCNICOS DETECTADOS` : "Sin criterios detectados"}
          </span>
          <span>GREENHOUSE / WORKDAY</span>
        </div>
        {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
      </div>
    </div>
  );
}
