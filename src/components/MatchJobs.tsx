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
  const [inputMode, setInputMode] = useState<"text" | "pdf">("text");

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
    <section aria-label="Búsqueda de vacantes" aria-busy={loading} className="mt-6 space-y-8 lg:mt-10">
      <div className="border border-ui-border bg-surface">
        <div className="flex border-b border-ui-border bg-surface-raised font-mono text-[10px] font-semibold uppercase tracking-wider sm:text-xs">
          <button type="button" onClick={() => setInputMode("text")} aria-pressed={inputMode === "text"} className={`min-h-12 border-r border-ui-border px-4 transition-colors sm:px-5 ${inputMode === "text" ? "border-t-2 border-t-accent bg-surface text-content" : "text-content-muted hover:text-content"}`}>
            Pegar texto del CV
          </button>
          <button type="button" onClick={() => setInputMode("pdf")} aria-pressed={inputMode === "pdf"} className={`min-h-12 px-4 transition-colors sm:px-5 ${inputMode === "pdf" ? "border-t-2 border-t-accent bg-surface text-content" : "text-content-muted hover:text-content"}`}>
            Subir PDF
          </button>
        </div>
        <div className="p-4 sm:p-6">
          {inputMode === "text" ? (
            <div>
              <label htmlFor="match-cv" className="flex items-center justify-between gap-3 pb-2 font-mono text-[10px] uppercase tracking-wider text-content-muted sm:text-[11px]">
                <span><span className="text-accent">#</span> Contenido del currículum</span>
                <span className="hidden sm:inline">Pega texto plano de tu CV</span>
              </label>
              <textarea
                id="match-cv"
                value={cvText}
                onChange={(e) => setCvText(e.target.value)}
                rows={6}
                aria-label="Contenido de tu CV"
                placeholder="Pega el contenido plano de tu currículum vitae..."
                className="w-full resize-y border border-ui-border bg-surface-raised p-3 font-mono text-xs leading-relaxed text-content outline-none placeholder:text-content-muted focus-visible:border-accent focus-visible:ring-1 focus-visible:ring-accent sm:p-4 sm:text-[13px]"
              />
            </div>
          ) : (
            <div className="flex min-h-36 flex-col items-center justify-center border border-dashed border-ui-border bg-surface-raised p-5 text-center">
              <p className="font-mono text-xs text-content">Selecciona tu currículum en PDF</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-content-muted">Extraeremos el texto para esta búsqueda</p>
              <PdfUploadButton
                onText={(text) => { setCvText(text); setInputMode("text"); }}
                onError={setPdfError}
                className="mt-4 min-h-11 border border-ui-border bg-surface px-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-content transition-colors hover:border-content hover:bg-content hover:text-on-accent disabled:opacity-30"
              />
            </div>
          )}
          {pdfError && <p role="alert" className="mt-3 font-mono text-xs text-danger">{pdfError}</p>}
          <div className="mt-4 flex flex-col gap-3 border-t border-ui-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-[10px] uppercase tracking-wider text-content-muted">Tu CV se usa solo para encontrar coincidencias</p>
            <button
              onClick={handleMatch}
              disabled={cvText.trim().length < 20 || loading}
              className="inline-flex min-h-11 items-center justify-center border border-accent bg-accent px-5 font-mono text-xs font-bold uppercase tracking-wider text-on-accent transition-colors hover:border-content hover:bg-content disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? <span role="status">Buscando...</span> : "Buscar coincidencias"}
            </button>
          </div>
          {error && <p role="alert" className="mt-4 font-mono text-xs text-danger">{error}</p>}
        </div>
      </div>

      {results && results.length > 0 && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ui-border pb-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-content sm:text-sm"><span className="text-accent">■</span> {results.length} {results.length === 1 ? "oferta compatible" : "ofertas compatibles"}</h2>
            <p className="font-mono text-[10px] uppercase tracking-wider text-content-muted">Afinidad léxica orientativa</p>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-5">
          {results.map((o) => (
              <article key={o.id} className="min-w-0 border border-ui-border bg-surface transition-colors hover:border-content">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ui-border bg-surface-raised p-3 sm:px-6 sm:py-3.5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-content-muted">{o.empresa}</p>
                  <div className="shrink-0 border border-accent bg-accent/10 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-accent">
                   {Math.round(o.affinity ?? 0)}% afinidad estimada
                 </div>
               </div>
               <div className="grid grid-cols-1 gap-5 p-4 sm:p-6 lg:grid-cols-12 lg:items-center lg:gap-6">
                <div className="min-w-0 lg:col-span-8">
                  <h3 className="break-words text-xl font-bold tracking-tight text-content sm:text-2xl">{o.titulo}</h3>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 font-mono text-xs text-content-muted">
                    <span className="truncate text-content">{o.ubicacion}</span>
                    {o.salario && <span className="truncate text-success">{o.salario}</span>}
                 </div>
               {o.requisitos.length > 0 && <div className="mt-5">
                 <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-content-muted">Requisitos detectados en la oferta</p>
                <div className="flex flex-wrap gap-1.5">
                {o.requisitos.slice(0, 5).map((r) => (
                  <span
                    key={r}
                      className="break-words border border-ui-border bg-surface-raised px-2 py-1 font-mono text-[11px] font-medium text-content"
                  >
                    {r}
                  </span>
                ))}
                </div>
              </div>}
                </div>
                <div className="flex flex-col gap-2 lg:col-span-4 lg:border-l lg:border-ui-border lg:pl-6">
                 <Link
                  href={`/ofertas/${o.slug}`}
                    className="inline-flex min-h-11 w-full items-center justify-center border border-ui-border bg-surface px-4 font-mono text-xs font-semibold uppercase tracking-wider text-content transition-colors hover:border-content hover:bg-surface-raised"
                >
                  Ver oferta →
                </Link>
                <Link
                  href={`/?oferta=${encodeURIComponent(o.slug)}`}
                    className="inline-flex min-h-11 w-full items-center justify-center border border-accent bg-accent px-4 font-mono text-xs font-bold uppercase tracking-wider text-on-accent transition-colors hover:border-content hover:bg-content"
                >
                  Optimizar para esta oferta
                </Link>
                <button
                  type="button"
                  onClick={() => handleTrack(o)}
                  disabled={tracked.has(o.id)}
                    className="min-h-11 w-full border border-ui-border bg-surface px-4 font-mono text-xs font-semibold uppercase tracking-wider text-content transition-colors hover:border-content hover:bg-content hover:text-on-accent disabled:cursor-default disabled:border-success disabled:text-success disabled:hover:bg-surface disabled:hover:text-success disabled:opacity-60"
                >
                  {tracked.has(o.id) ? "Guardada en el tablero" : "Guardar en el tablero"}
                </button>
               </div>
               </div>
            </article>
          ))}
          </div>
        </div>
      )}
      {results && results.length === 0 && (
        <div role="status" className="border border-ui-border bg-surface p-5">
          <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-content">No encontramos vacantes para comparar</h2>
          <p className="mt-2 text-sm text-content-muted">Prueba con un CV que incluya más información sobre tu experiencia y habilidades.</p>
        </div>
      )}
    </section>
  );
}
