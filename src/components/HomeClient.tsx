"use client";

import { useEffect, useState } from "react";
import { AtsResponse } from "@/lib/types";
import { FREE_LIMIT } from "@/lib/usage";
import { CREDITS_PER_PURCHASE } from "@/lib/credits";
import AtsScore from "@/components/AtsScore";
import ChangelogTable from "@/components/ChangelogTable";
import SkillGaps from "@/components/SkillGaps";
import CvPreview from "@/components/CvPreview";
import PdfButton from "@/components/PdfButton";
import CvInput from "@/components/CvInput";
import JobInput from "@/components/JobInput";
import MatchJobs from "@/components/MatchJobs";
import Link from "next/link";
import KanbanBoard from "@/components/KanbanBoard";
import { useKanban } from "@/hooks/useKanban";

export default function HomeClient({
  initialJobText,
  purchased,
  canceled,
}: {
  initialJobText: string;
  purchased?: boolean;
  canceled?: boolean;
}) {
  const [cvText, setCvText] = useState("");
  const [jobText, setJobText] = useState(initialJobText);
  const [result, setResult] = useState<AtsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [paidCredits, setPaidCredits] = useState<number>(0);
  const [purchasable, setPurchasable] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [flash, setFlash] = useState<string | null>(
    purchased
      ? `Compra exitosa: ${CREDITS_PER_PURCHASE} créditos añadidos.`
      : canceled
        ? "Pago cancelado."
        : null
  );
  const kanban = useKanban();

  useEffect(() => {
    refreshUsage();
  }, []);

  function refreshUsage() {
    fetch("/api/usage")
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.remaining === "number") setRemaining(d.remaining);
        if (typeof d.paidCredits === "number") setPaidCredits(d.paidCredits);
        if (typeof d.purchasable === "boolean") setPurchasable(d.purchasable);
      })
      .catch(() => {});
  }

  async function handleOptimize() {
    setLoading(true);
    setError(null);
    setResult(null);
    const flashTimer = flash ? window.setTimeout(() => setFlash(null), 10000) : 0;
    try {
      const res = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_cv_text: cvText, job_description_text: jobText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error desconocido");
      setResult(data);
      if (typeof data.remaining === "number") setRemaining(data.remaining);
      refreshUsage();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexión");
    } finally {
      setLoading(false);
      clearTimeout(flashTimer);
    }
  }

  async function handlePurchase() {
    setCheckoutLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error");
      if (data.url) window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexión");
    } finally {
      setCheckoutLoading(false);
    }
  }

  const canSubmit = cvText.trim().length > 0 && jobText.trim().length > 0 && !loading;

  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-24">
      {/* Barra superior */}
      <div className="flex items-baseline justify-between border-b border-black py-3 text-[11px] font-semibold uppercase tracking-widest">
        <span>ATS CV Optimizer</span>
        <div className="flex gap-6">
          <Link href="/tablero" className="hover:text-[#e30613]">
            Mi embudo
          </Link>
          <span className="text-neutral-500">Fase 1 — MVP</span>
        </div>
      </div>

      {/* Hero asimétrico */}
      <header className="grid grid-cols-12 gap-6 py-16 md:py-24">
        <h1 className="col-span-12 md:col-span-8 text-5xl md:text-7xl font-bold leading-[0.95] tracking-tighter">
          Optimiza tu CV para el filtro ATS.
        </h1>
        <p className="col-span-12 md:col-span-3 md:col-start-10 self-end text-sm leading-relaxed text-neutral-600">
          La IA adapta tu currículum con las palabras clave exactas de la vacante
          y te muestra cada cambio. Sin inventar experiencia.
        </p>
      </header>

      {/* Formulario */}
      <div className="grid grid-cols-12 gap-6 border-t-2 border-black pt-10">
        <CvInput value={cvText} onChange={setCvText} />
        <JobInput value={jobText} onChange={setJobText} />
      </div>

      <div className="flex items-center gap-6 pt-8">
        <button
          onClick={handleOptimize}
          disabled={!canSubmit}
          className="bg-black px-8 py-3 text-sm font-semibold uppercase tracking-widest text-white transition-colors hover:bg-[#e30613] disabled:cursor-not-allowed disabled:opacity-30"
        >
          {loading ? "Procesando…" : "Optimizar CV →"}
        </button>
        {remaining !== null && (
          <span className="text-[11px] font-semibold uppercase tracking-widest text-neutral-500">
            {remaining > 0
              ? paidCredits > 0
                ? `${remaining} optimizaciones restantes`
                : `${remaining} de ${FREE_LIMIT} gratis restantes`
              : "Sin optimizaciones restantes"}
          </span>
        )}
        {remaining === 0 && purchasable && (
          <button
            onClick={handlePurchase}
            disabled={checkoutLoading}
            className="border-2 border-[#e30613] px-6 py-3 text-sm font-semibold uppercase tracking-widest text-[#e30613] transition-colors hover:bg-[#e30613] hover:text-white disabled:opacity-30"
          >
            {checkoutLoading ? "Redirigiendo…" : `Comprar ${CREDITS_PER_PURCHASE} créditos — $5`}
          </button>
        )}
        {flash && (
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
            {flash}
          </span>
        )}
        {error && <p className="text-sm font-medium text-[#e30613]">{error}</p>}
      </div>

      {result && (
        <div className="mt-24 space-y-20">
          <AtsScore score={result.ats_affinity_score} />
          <SkillGaps gaps={result.technical_skill_gaps} />
          <ChangelogTable entries={result.changelog} />
          <CvPreview cv={result.tailored_cv} />
          <div className="border-t-2 border-black pt-10">
            <PdfButton cv={result.tailored_cv} />
          </div>
        </div>
      )}

      <MatchJobs initialCvText={cvText} onTrack={kanban.addItem} />

      <KanbanBoard
        items={kanban.items}
        hydrated={kanban.hydrated}
        onAdd={kanban.addItem}
        onSlide={kanban.slide}
        onMoveTo={kanban.moveTo}
        onRemove={kanban.remove}
        onUpdateNotas={kanban.updateNotas}
        onSetAtsScore={kanban.setAtsScore}
        onReset={kanban.reset}
      />

      {/* SEO: cómo funciona */}
      <section className="mt-24 border-t-2 border-black pt-12">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Cómo funciona
        </p>
        <div className="mt-8 grid grid-cols-12 gap-6">
          {[
            ["01", "Pega tu CV", "Texto, PDF o la URL de tu perfil: la IA lee tu experiencia real."],
            ["02", "Pega la vacante", "Incluye el link de LinkedIn o pega la descripción del puesto."],
            ["03", "Descarga el PDF", "CV reescrito con las palabras clave del ATS y un score de afinidad."],
          ].map(([num, title, text]) => (
            <div key={num} className="col-span-12 border border-black p-6 md:col-span-4">
              <span className="text-sm font-bold text-[#e30613]">{num}</span>
              <h2 className="mt-3 text-xl font-bold tracking-tight">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SEO: beneficios */}
      <section className="mt-20 border-t border-black pt-12">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Para qué sirve
        </p>
        <div className="mt-8 grid grid-cols-12 gap-x-6 gap-y-8">
          {[
            ["Sin experiencia inventada", "La IA reescribe sobre tu historial real: no añade tecnologías que no tienes."],
            ["Cada cambio, explicado", "Un changelog te dice qué cambió y por qué: total transparencia."],
            ["Score de afinidad", "Mide cuánto coincide tu CV con la vacante antes de postularte."],
            ["Gratis para empezar", "Optimiza tu CV sin cuentas, sin tarjetas y sin spam."],
          ].map(([title, text]) => (
            <div key={title} className="col-span-12 md:col-span-6">
              <h2 className="text-base font-bold tracking-tight">{title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-neutral-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SEO: FAQ */}
      <section className="mt-20 border-t border-black pt-12">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Preguntas frecuentes
        </p>
        <div className="mt-8 grid grid-cols-12 gap-6">
          {[
            ["¿Qué es un ATS?", "Un Applicant Tracking System es el software que filtra currículums antes de llegar a un humano: analiza palabras clave, formato y coincidencia con la vacante."],
            ["¿Optimizar mi CV cambia mi experiencia real?", "No. La IA reformula tus logros existentes con el lenguaje y las palabras clave de la vacante. Nunca inventa tecnologías o puestos que no estén en tu CV."],
            ["¿Es gratis?", "Sí. La herramienta es gratuita: pegas tu CV y la vacante, y obtienes el CV optimizado en PDF."],
            ["¿Funciona para LinkedIn?", "Sí: puedes pegar la URL de una vacante de LinkedIn y la herramienta extrae la descripción automáticamente."],
          ].map(([q, a]) => (
            <details key={q} className="col-span-12 border border-black md:col-span-6">
              <summary className="cursor-pointer px-6 py-4 text-sm font-semibold uppercase tracking-wide">
                {q}
              </summary>
              <p className="border-t border-black px-6 py-4 text-sm leading-relaxed text-neutral-600">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-24 flex flex-col gap-1 border-t-2 border-black py-6 text-[11px] font-semibold uppercase tracking-widest md:flex-row md:items-baseline md:justify-between">
        <span>ATS CV Optimizer</span>
        <span className="text-neutral-500">Hecho con IA · Sin datos personales almacenados</span>
      </footer>
    </main>
  );
}
