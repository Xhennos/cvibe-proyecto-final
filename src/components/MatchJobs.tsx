"use client";

import { useState } from "react";
import Link from "next/link";
import { OfertaRow } from "@/lib/matchTypes";
import { useKanban } from "@/hooks/useKanban";
import PdfUploadButton from "@/components/PdfUploadButton";

export default function MatchJobs() {
  const kanban = useKanban();
  const [cvText, setCvText] = useState("");
  const [results, setResults] = useState<OfertaRow[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [tracked, setTracked] = useState<Set<string>>(new Set());

  async function handleMatch() {
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_cv_text: cvText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error desconocido");
      setResults(data.ofertas);
      setTracked(new Set());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexión");
    } finally {
      setLoading(false);
    }
  }

  function handleTrack(o: OfertaRow) {
    if (tracked.has(o.id)) return;
    const created = kanban.addItem({
      titulo: o.titulo,
      empresa: o.empresa,
      slug: o.slug,
      affinity: o.affinity,
    });
    if (created) setTracked((prev) => new Set(prev).add(o.id));
  }

  return (
    <section aria-label="Búsqueda de vacantes" aria-busy={loading} className="mt-16 border-t-2 border-black pt-12 dark:border-[#333]">
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 md:col-span-8">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-[11px] font-semibold uppercase tracking-widest">
              Tu CV
            </span>
            <PdfUploadButton
              onText={setCvText}
              onError={setPdfError}
              className="min-h-11 border border-black px-3 py-1 text-[11px] font-semibold uppercase tracking-widest transition-colors hover:bg-black hover:text-white disabled:opacity-30 dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"
            />
          </div>
          <textarea
            value={cvText}
            onChange={(e) => setCvText(e.target.value)}
            rows={8}
            aria-label="Contenido de tu CV"
            placeholder="Pega aquí el contenido de tu CV o súbelo en PDF…"
            className="mt-2 w-full resize-y border border-black bg-white p-4 text-sm leading-relaxed placeholder-neutral-600 outline-none focus:ring-2 focus:ring-black dark:border-[#333] dark:bg-[#111111] dark:placeholder-neutral-500 dark:focus:ring-[#f5f5f5]"
          />
          {pdfError && <p role="alert" className="mt-2 text-sm font-medium text-[#e30613]">{pdfError}</p>}
          <button
            onClick={handleMatch}
            disabled={cvText.trim().length < 20 || loading}
            className="mt-4 bg-black px-8 py-3 text-sm font-semibold uppercase tracking-widest text-white transition-colors hover:bg-[#e30613] disabled:cursor-not-allowed disabled:opacity-30 active:translate-y-px dark:bg-[#f5f5f5] dark:text-[#0a0a0a]"
          >
            {loading ? <span role="status">Buscando…</span> : "Buscar vacantes →"}
          </button>
          {error && <p role="alert" className="mt-4 text-sm font-medium text-[#e30613]">{error}</p>}
        </div>
      </div>

      {results && results.length > 0 && (
        <div className="mt-10 grid grid-cols-12 gap-px border border-black bg-black dark:border-neutral-800 dark:bg-neutral-800">
          {results.map((o) => (
             <div key={o.id} className="col-span-12 min-w-0 bg-white p-6 md:col-span-6 dark:bg-neutral-900">
              <div className="flex items-baseline justify-between gap-4">
                 <h3 className="min-w-0 break-words text-lg font-bold tracking-tight">{o.titulo}</h3>
                <span className="shrink-0 text-2xl font-bold tabular-nums text-[#e30613]">
                  {Math.round(o.affinity ?? 0)}%
                </span>
              </div>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                {o.empresa} · {o.ubicacion}
                {o.salario ? ` · ${o.salario}` : ""}
              </p>
              <div className="mt-3 flex flex-wrap gap-1">
                {o.requisitos.slice(0, 5).map((r) => (
                  <span
                    key={r}
                     className="break-words border border-black px-3 py-1 text-sm font-medium dark:border-[#333]"
                  >
                    {r}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-4">
                <Link
                  href={`/ofertas/${o.slug}`}
                  className="inline-flex min-h-11 items-center text-sm font-semibold uppercase tracking-widest text-[#e30613] hover:underline"
                >
                  Ver vacante →
                </Link>
                <button
                  type="button"
                  onClick={() => handleTrack(o)}
                  disabled={tracked.has(o.id)}
                  className="min-h-11 border border-black px-3 py-1 text-[11px] font-semibold uppercase tracking-widest transition-colors hover:bg-black hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-black dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a] dark:disabled:hover:bg-transparent dark:disabled:hover:text-[#f5f5f5]"
                >
                  {tracked.has(o.id) ? "En postulaciones" : "Seguir"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {results && results.length === 0 && (
        <p className="mt-8 text-sm text-neutral-600 dark:text-neutral-400">No hay vacantes que coincidan con tu perfil por ahora.</p>
      )}
    </section>
  );
}
