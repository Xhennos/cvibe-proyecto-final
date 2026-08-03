"use client";

import { useEffect, useState } from "react";
import { AtsResponse } from "@/lib/types";
import { FREE_LIMIT } from "@/lib/usage";
import {
  CREDITS_PER_PURCHASE,
  BASIC_PRICE_CENTS,
  PREMIUM_PRICE_CENTS,
  SUBSCRIPTION_PRICE_CENTS,
} from "@/lib/credits";
import AtsScore from "@/components/AtsScore";
import ChangelogTable from "@/components/ChangelogTable";
import SkillGaps from "@/components/SkillGaps";
import CvPreview from "@/components/CvPreview";
import PdfButton from "@/components/PdfButton";
import CoverLetterButton from "@/components/CoverLetterButton";
import CvInput from "@/components/CvInput";
import JobInput from "@/components/JobInput";
import MatchJobs from "@/components/MatchJobs";
import Link from "next/link";
import KanbanBoard from "@/components/KanbanBoard";
import { useKanban } from "@/hooks/useKanban";

type UsageData = {
  remaining: number;
  paidCredits: number;
  subscribed: boolean;
  pdf_unlocked: boolean;
  cover_letter_unlocked: boolean;
  purchasable: boolean;
};

export default function HomeClient({
  initialJobText,
  purchased,
  product,
  canceled,
}: {
  initialJobText: string;
  purchased?: boolean;
  product?: string;
  canceled?: boolean;
}) {
  const [cvText, setCvText] = useState("");
  const [jobText, setJobText] = useState(initialJobText);
  const [result, setResult] = useState<(AtsResponse & { remaining?: number; pdf_allowed?: boolean; cover_letter_available?: boolean }) | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [flash, setFlash] = useState<string | null>(
    purchased
      ? product === "subscription"
        ? "Suscripción activada. Optimizaciones ilimitadas."
        : product === "premium"
          ? "Premium activado. Créditos + carta de presentación desbloqueados."
          : `Compra exitosa: ${CREDITS_PER_PURCHASE} créditos añadidos.`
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
      .then((d: Partial<UsageData>) => {
        setUsage({
          remaining: d.remaining ?? 0,
          paidCredits: d.paidCredits ?? 0,
          subscribed: d.subscribed ?? false,
          pdf_unlocked: d.pdf_unlocked ?? false,
          cover_letter_unlocked: d.cover_letter_unlocked ?? false,
          purchasable: d.purchasable ?? false,
        });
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
      refreshUsage();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexión");
    } finally {
      setLoading(false);
      clearTimeout(flashTimer);
    }
  }

  async function handlePurchase(product: "basic" | "premium" | "subscription") {
    setCheckoutLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product }),
      });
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
  const isExhausted = usage !== null && usage.remaining === 0;
  const pdfLocked = result ? !result.pdf_allowed : false;
  const coverLetterUnlocked = result ? result.cover_letter_available : false;
  const showPricing = (isExhausted || pdfLocked) && usage?.purchasable;

  function formatPrice(cents: number): string {
    return `$${(cents / 100).toFixed(0)}`;
  }

  function remainingText(): string {
    if (!usage) return "";
    if (usage.subscribed) return "Ilimitado (suscripción activa)";
    if (usage.remaining === 0) return "Sin optimizaciones restantes";
    if (usage.paidCredits > 0) return `${usage.remaining} optimizaciones restantes`;
    return `${usage.remaining} de ${FREE_LIMIT} gratis restantes`;
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-24">
      <div className="flex items-baseline justify-between border-b border-black py-3 text-[11px] font-semibold uppercase tracking-widest">
        <span>ATS CV Optimizer</span>
        <div className="flex gap-6">
          <Link href="/tablero" className="hover:text-[#e30613]">
            Mi embudo
          </Link>
          {usage?.subscribed && (
            <span className="text-[#e30613]">PRO</span>
          )}
        </div>
      </div>

      <header className="grid grid-cols-12 gap-6 py-16 md:py-24">
        <h1 className="col-span-12 md:col-span-8 text-5xl md:text-7xl font-bold leading-[0.95] tracking-tighter">
          Optimiza tu CV para el filtro ATS.
        </h1>
        <p className="col-span-12 md:col-span-3 md:col-start-10 self-end text-sm leading-relaxed text-neutral-600">
          La IA adapta tu currículum con las palabras clave exactas de la vacante
          y te muestra cada cambio. Sin inventar experiencia.
        </p>
      </header>

      <div className="grid grid-cols-12 gap-6 border-t-2 border-black pt-10">
        <CvInput value={cvText} onChange={setCvText} />
        <JobInput value={jobText} onChange={setJobText} />
      </div>

      <div className="flex flex-wrap items-center gap-6 pt-8">
        <button
          onClick={handleOptimize}
          disabled={!canSubmit}
          className="bg-black px-8 py-3 text-sm font-semibold uppercase tracking-widest text-white transition-colors hover:bg-[#e30613] disabled:cursor-not-allowed disabled:opacity-30"
        >
          {loading ? "Procesando…" : "Optimizar CV →"}
        </button>
        {usage && (
          <span className="text-[11px] font-semibold uppercase tracking-widest text-neutral-500">
            {remainingText()}
          </span>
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
            <PdfButton cv={result.tailored_cv} locked={pdfLocked} />
          </div>
          {coverLetterUnlocked && cvText && jobText && (
            <div className="border-t-2 border-black pt-10">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
                Carta de presentación
              </p>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-neutral-600">
                Genera una carta personalizada para esta vacante basada en tu CV. La IA conecta
                tus logros con los requisitos del puesto.
              </p>
              <div className="mt-6">
                <CoverLetterButton
                  cvText={cvText}
                  jobText={jobText}
                  unlocked={coverLetterUnlocked}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {showPricing && (
        <section id="planes" className="mt-16 border-t-2 border-black pt-12 scroll-mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
            Planes
          </p>
          <h2 className="mt-4 text-2xl font-bold tracking-tight md:text-3xl">
            Elige tu plan
          </h2>
          <div className="mt-8 grid grid-cols-12 gap-px border border-black bg-black">
            <div className="col-span-12 bg-white p-6 md:col-span-4">
              <h3 className="text-lg font-bold tracking-tight">Básico</h3>
              <p className="mt-1 text-sm text-neutral-600">
                {CREDITS_PER_PURCHASE} optimizaciones + PDF desbloqueado permanente
              </p>
              <p className="mt-4 text-4xl font-bold tracking-tighter">
                {formatPrice(BASIC_PRICE_CENTS)}
              </p>
              <button
                onClick={() => handlePurchase("basic")}
                disabled={checkoutLoading}
                className="mt-6 w-full bg-black py-3 text-sm font-semibold uppercase tracking-widest text-white transition-colors hover:bg-[#e30613] disabled:opacity-30"
              >
                {checkoutLoading ? "Redirigiendo…" : "Comprar"}
              </button>
            </div>
            <div className="col-span-12 bg-white p-6 md:col-span-4">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-[#e30613]">
                Recomendado
              </span>
              <h3 className="text-lg font-bold tracking-tight">Premium</h3>
              <p className="mt-1 text-sm text-neutral-600">
                {CREDITS_PER_PURCHASE} optimizaciones + PDF + carta de presentación
              </p>
              <p className="mt-4 text-4xl font-bold tracking-tighter">
                {formatPrice(PREMIUM_PRICE_CENTS)}
              </p>
              <button
                onClick={() => handlePurchase("premium")}
                disabled={checkoutLoading}
                className="mt-6 w-full bg-[#e30613] py-3 text-sm font-semibold uppercase tracking-widest text-white transition-colors hover:bg-black disabled:opacity-30"
              >
                {checkoutLoading ? "Redirigiendo…" : "Comprar"}
              </button>
            </div>
            <div className="col-span-12 bg-white p-6 md:col-span-4">
              <h3 className="text-lg font-bold tracking-tight">Suscripción</h3>
              <p className="mt-1 text-sm text-neutral-600">
                Optimizaciones ilimitadas + PDF + carta de presentación
              </p>
              <p className="mt-4 text-4xl font-bold tracking-tighter">
                {formatPrice(SUBSCRIPTION_PRICE_CENTS)}
                <span className="text-base text-neutral-500">/mes</span>
              </p>
              <button
                onClick={() => handlePurchase("subscription")}
                disabled={checkoutLoading}
                className="mt-6 w-full border-2 border-black py-3 text-sm font-semibold uppercase tracking-widest transition-colors hover:bg-black hover:text-white disabled:opacity-30"
              >
                {checkoutLoading ? "Redirigiendo…" : "Suscribirme"}
              </button>
            </div>
          </div>
        </section>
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

      <section className="mt-24 border-t-2 border-black pt-12">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Cómo funciona
        </p>
        <div className="mt-8 grid grid-cols-12 gap-6">
          {[
            ["01", "Pega tu CV", "Texto, PDF o la URL de tu perfil: la IA lee tu experiencia real."],
            ["02", "Pega la vacante", "Incluye el link de LinkedIn o pega la descripción del puesto."],
            ["03", "Optimiza y descarga", "CV reescrito con las palabras clave del ATS y un score de afinidad."],
          ].map(([num, title, text]) => (
            <div key={num} className="col-span-12 border border-black p-6 md:col-span-4">
              <span className="text-sm font-bold text-[#e30613]">{num}</span>
              <h2 className="mt-3 text-xl font-bold tracking-tight">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 border-t border-black pt-12">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Para qué sirve
        </p>
        <div className="mt-8 grid grid-cols-12 gap-x-6 gap-y-8">
          {[
            ["Sin experiencia inventada", "La IA reescribe sobre tu historial real: no añade tecnologías que no tienes."],
            ["Cada cambio, explicado", "Un changelog te dice qué cambió y por qué: total transparencia."],
            ["Score de afinidad", "Mide cuánto coincide tu CV con la vacante antes de postularte."],
            ["Gratis para empezar", `${FREE_LIMIT} optimizaciones gratis sin cuentas ni tarjetas.`],
          ].map(([title, text]) => (
            <div key={title} className="col-span-12 md:col-span-6">
              <h2 className="text-base font-bold tracking-tight">{title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-neutral-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 border-t border-black pt-12">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Preguntas frecuentes
        </p>
        <div className="mt-8 grid grid-cols-12 gap-6">
          {[
            ["¿Qué es un ATS?", "Un Applicant Tracking System es el software que filtra currículums antes de llegar a un humano: analiza palabras clave, formato y coincidencia con la vacante."],
            ["¿Optimizar mi CV cambia mi experiencia real?", "No. La IA reformula tus logros existentes con el lenguaje y las palabras clave de la vacante. Nunca inventa tecnologías o puestos que no estén en tu CV."],
            ["¿Es gratis?", `Sí: ${FREE_LIMIT} optimizaciones gratuitas sin cuentas ni tarjetas. Para más, elige un plan desde $5.`],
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

      <footer className="mt-24 flex flex-col gap-1 border-t-2 border-black py-6 text-[11px] font-semibold uppercase tracking-widest md:flex-row md:items-baseline md:justify-between">
        <span>ATS CV Optimizer</span>
        <span className="text-neutral-500">Hecho con IA · Sin datos personales almacenados</span>
      </footer>
    </main>
  );
}