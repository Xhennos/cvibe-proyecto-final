"use client";

import { useState } from "react";
import Link from "next/link";
import { OfertaRow } from "@/lib/matchTypes";
import type { KanbanItem, TrackInput } from "@/lib/kanban";

type TrackHandler = (input: TrackInput) => KanbanItem | null;

type Props = {
  initialCvText: string;
  onTrack?: TrackHandler;
};

export default function MatchJobs({ initialCvText, onTrack }: Props) {
  const [cv, setCv] = useState(initialCvText);
  const [results, setResults] = useState<OfertaRow[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tracked, setTracked] = useState<Set<string>>(new Set());

  async function handleMatch() {
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_cv_text: cv }),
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
    if (!onTrack) return;
    if (tracked.has(o.id)) return;
    const created = onTrack({
      titulo: o.titulo,
      empresa: o.empresa,
      slug: o.slug,
      affinity: o.affinity,
    });
    if (created) setTracked((prev) => new Set(prev).add(o.id));
  }

  return (
    <section className="mt-24 border-t-2 border-black pt-12">
      <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
        Vacantes para ti
      </p>
      <div className="mt-4 grid grid-cols-12 gap-6">
        <div className="col-span-12 md:col-span-8">
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
            ¿Para qué vacantes encaja tu CV?
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-600">
            La IA compara tu perfil con las ofertas activas en Panamá y te muestra las más
            afines con un score de compatibilidad.
          </p>
          <textarea
            value={cv}
            onChange={(e) => setCv(e.target.value)}
            rows={6}
            placeholder="Pega aquí tu CV (o usa el del formulario de arriba)…"
            className="mt-6 w-full resize-y border-2 border-black bg-white p-4 text-sm outline-none focus:border-[#e30613]"
          />
          <button
            onClick={handleMatch}
            disabled={cv.trim().length < 20 || loading}
            className="mt-4 bg-black px-8 py-3 text-sm font-semibold uppercase tracking-widest text-white transition-colors hover:bg-[#e30613] disabled:cursor-not-allowed disabled:opacity-30"
          >
            {loading ? "Buscando…" : "Buscar vacantes →"}
          </button>
          {error && <p className="mt-4 text-sm font-medium text-[#e30613]">{error}</p>}
        </div>
      </div>

      {results && results.length > 0 && (
        <div className="mt-10 grid grid-cols-12 gap-px border border-black bg-black">
          {results.map((o) => (
            <div key={o.id} className="col-span-12 bg-white p-6 md:col-span-6">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-lg font-bold tracking-tight">{o.titulo}</h3>
                <span className="shrink-0 text-2xl font-bold tabular-nums text-[#e30613]">
                  {Math.round(o.affinity ?? 0)}%
                </span>
              </div>
              <p className="mt-1 text-sm text-neutral-600">
                {o.empresa} · {o.ubicacion}
                {o.salario ? ` · ${o.salario}` : ""}
              </p>
              <div className="mt-3 flex flex-wrap gap-1">
                {o.requisitos.slice(0, 5).map((r) => (
                  <span
                    key={r}
                    className="border border-black px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide"
                  >
                    {r}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-4">
                <Link
                  href={`/ofertas/${o.slug}`}
                  className="inline-block text-sm font-semibold uppercase tracking-widest text-[#e30613] hover:underline"
                >
                  Ver vacante →
                </Link>
                {onTrack && (
                  <button
                    type="button"
                    onClick={() => handleTrack(o)}
                    disabled={tracked.has(o.id)}
                    className="border border-black px-3 py-1 text-[11px] font-semibold uppercase tracking-widest transition-colors hover:bg-black hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-black"
                  >
                    {tracked.has(o.id) ? "En embudo" : "Seguir"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {results && results.length === 0 && (
        <p className="mt-8 text-sm text-neutral-600">No hay vacantes que coincidan con tu perfil por ahora.</p>
      )}
    </section>
  );
}
