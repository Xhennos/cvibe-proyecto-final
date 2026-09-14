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
    <div aria-busy={busy} className="flex flex-col bg-[#141519]/70">
      <div className="flex items-center justify-between gap-2 border-b border-[#23252c] bg-[#101114] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="mr-1 flex items-center justify-center rounded border border-[#23252c] bg-[#1b1c22] px-2 py-0.5 font-mono text-[10px] font-bold text-white">02</span>
          <div>
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-white">Vacante objetivo</h2>
            <p className="text-[11px] text-[#626470]">Pega el link o el texto del puesto</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => { onChange(""); setUrl(""); }}
          className="stitch-mono rounded border border-[#23252c]/60 px-2.5 py-1 text-[11px] font-semibold uppercase text-[#8d909d] transition-colors hover:border-[#23252c] hover:text-white"
        >
          Limpiar
        </button>
      </div>
      <div className="flex flex-1 flex-col space-y-3 p-4 sm:p-6">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-[16px] text-[#626470]">link</span>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleFetch()}
              aria-label="URL de la oferta"
              placeholder="https://linkedin.com/jobs/view/... o Indeed"
              className="stitch-mono w-full rounded-lg border border-[#23252c] bg-[#090a0c]/60 py-2 pl-9 pr-3 text-xs text-white placeholder-[#626470] transition-colors focus:border-[#ff3b30] focus:ring-1 focus:ring-[#ff3b30] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={handleFetch}
            disabled={busy || !url.trim()}
            aria-busy={busy}
            className="stitch-mono flex shrink-0 items-center gap-1 rounded border border-[#23252c] bg-[#101114] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#1b1c22] disabled:opacity-30"
          >
            <span>Obtener</span>
            <span className="material-symbols-outlined text-[14px]">arrow_downward</span>
          </button>
        </div>
        <div className="relative flex-1">
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label="Descripción de la vacante"
            placeholder="O pega aquí la descripción completa de la vacante..."
            rows={12}
            className="stitch-mono w-full resize-none rounded-lg border border-[#23252c] bg-[#090a0c]/60 p-4 text-xs leading-relaxed text-white placeholder-[#626470] transition-colors focus:border-[#ff3b30] focus:ring-1 focus:ring-[#ff3b30] focus:outline-none"
          />
        </div>
        <div className="flex items-center justify-between pt-1 font-mono text-[11px] text-[#626470]">
          <span className="flex items-center gap-1 font-semibold text-[#ff3b30]">
            <span className="material-symbols-outlined text-[13px]">tune</span> 7 criterios técnicos detectados
          </span>
          <span>GREENHOUSE / WORKDAY</span>
        </div>
      </div>
      {error && <p role="alert" className="px-4 py-2 text-sm font-medium text-[#ff3b30]">{error}</p>}
    </div>
  );
}
