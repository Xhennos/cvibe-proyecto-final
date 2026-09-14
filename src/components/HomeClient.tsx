"use client";

import { useEffect, useRef, useState } from "react";
import { AtsResponse, ScanResponse } from "@/lib/types";
import { FREE_LIMIT } from "@/lib/usage";
import { CREDITS_PER_PURCHASE } from "@/lib/credits";
import AtsScore from "@/components/AtsScore";
import ChangelogTable from "@/components/ChangelogTable";
import SkillGaps from "@/components/SkillGaps";
import CvPreview from "@/components/CvPreview";
import PdfButton from "@/components/PdfButton";
import CoverLetterButton from "@/components/CoverLetterButton";
import CvInput from "@/components/CvInput";
import JobInput from "@/components/JobInput";
import ScanResult from "@/components/ScanResult";
import SiteHeader from "@/components/SiteHeader";
import Link from "next/link";

type UsageData = {
  remaining: number;
  paidCredits: number;
  subscribed: boolean;
  pdf_unlocked: boolean;
  cover_letter_unlocked: boolean;
  purchasable: boolean;
};

type Mode = "optimize" | "scan";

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
  const [mode, setMode] = useState<Mode>("optimize");
  const [result, setResult] = useState<(AtsResponse & { remaining?: number; pdf_allowed?: boolean; cover_letter_available?: boolean }) | null>(null);
  const [scanResult, setScanResult] = useState<(ScanResponse & { remaining?: number }) | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [usage, setUsage] = useState<UsageData | null>(null);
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
  const [profileReady, setProfileReady] = useState(false);

  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    refreshUsage();
    restorePendingCv();
  }, []);

  useEffect(() => {
    if (!profileReady || !cvText.trim()) return;
    const timer = window.setTimeout(() => {
      fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source_text: cvText }),
      }).catch(() => {});
    }, 800);
    return () => window.clearTimeout(timer);
  }, [cvText, profileReady]);

  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => {
      setFlash(null);
      setShowUpgrade(false);
    }, 10000);
    return () => window.clearTimeout(t);
  }, [flash]);

  useEffect(() => {
    if (!result || loading) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    resultRef.current?.focus({ preventScroll: true });
  }, [result, loading]);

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

  function restorePendingCv() {
    Promise.all([
      Promise.resolve().then(() => sessionStorage.getItem("atscv_pending")),
      fetch("/api/profile").then((response) => response.json()).catch(() => ({ exists: false })),
    ]).then(([raw, stored]) => {
      const pending = raw ? (JSON.parse(raw) as { cv?: string; job?: string }) : {};
      const savedCv = localStorage.getItem("atscv_profile_text") ?? "";
      const profileCv = typeof stored.sourceText === "string" ? stored.sourceText : "";
      if (pending.cv || profileCv || savedCv) setCvText(pending.cv || profileCv || savedCv);
      if (pending.job) setJobText(pending.job);
      if (raw) sessionStorage.removeItem("atscv_pending");
      setProfileReady(true);
    }).catch(() => setProfileReady(true));
  }

  function handleCvChange(value: string) {
    setCvText(value);
    if (value.trim()) localStorage.setItem("atscv_profile_text", value);
    else localStorage.removeItem("atscv_profile_text");
  }

  async function handleOptimize(cv: string = cvText, job: string = jobText) {
    setLoading(true);
    setError(null);
    setShowUpgrade(false);
    setResult(null);
    setScanResult(null);
    try {
      const res = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_cv_text: cv, job_description_text: job }),
        signal: AbortSignal.timeout(90_000),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 402) {
          setShowUpgrade(data.purchasable === true);
          throw new Error("Agotaste tus optimizaciones gratis. Los planes desbloquean más.");
        }
        throw new Error(data.error || "Error desconocido");
      }
      setResult(data);
      try {
        const cv = data.tailored_cv;
        const lines = [cv.professional_summary];
        for (const exp of cv.optimized_experience) {
          lines.push(`${exp.role} — ${exp.company}`);
          lines.push(...exp.bullet_points);
        }
        localStorage.setItem("atscv_last_cv", lines.filter(Boolean).join("\n"));
      } catch {
        /* noop */
      }
      refreshUsage();
    } catch (err) {
      if (err instanceof Error && (err.name === "AbortError" || err.name === "TimeoutError")) {
        setError("La optimización tardó demasiado. Reintenta en unos segundos.");
      } else {
        setError(err instanceof Error ? err.message : "Error de conexión");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleScan(cv: string = cvText) {
    if (!cv.trim()) {
      setError("Pega tu CV para activar el análisis.");
      return;
    }
    setLoading(true);
    setError(null);
    setShowUpgrade(false);
    setResult(null);
    setScanResult(null);
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_cv_text: cv }),
        signal: AbortSignal.timeout(90_000),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 402) {
          setShowUpgrade(data.purchasable === true);
          throw new Error("Agotaste tus análisis gratis. Los planes desbloquean más.");
        }
        throw new Error(data.error || "Error desconocido");
      }
      setScanResult(data);
      refreshUsage();
    } catch (err) {
      if (err instanceof Error && (err.name === "AbortError" || err.name === "TimeoutError")) {
        setError("El análisis tardó demasiado. Reintenta en unos segundos.");
      } else {
        setError(err instanceof Error ? err.message : "Error de conexión");
      }
    } finally {
      setLoading(false);
    }
  }

  function switchMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    setResult(null);
    setScanResult(null);
    setError(null);
  }

  const canSubmit = mode === "scan"
    ? cvText.trim().length > 0 && !loading
    : cvText.trim().length > 0 && jobText.trim().length > 0 && !loading;
  const pdfLocked = result ? !result.pdf_allowed : false;
  const coverLetterUnlocked = result ? result.cover_letter_available : false;
  const showPricing = usage?.purchasable && !usage.subscribed;

  const SAMPLE_CV = [
    "ANA GÓMEZ",
    "Desarrolladora de software · Panamá, Panamá",
    "ana.gomez@example.com · +507 6000 0000",
    "",
    "Experiencia",
    "Desarrolladora Frontend — TechCorp Panamá (2022–presente)",
    "- Desarrollo de interfaces con React y TypeScript para apps web.",
    "- Coordiné el rediseño de 3 módulos que usaban 40.000 usuarios.",
    "- Integración de APIs REST con Node.js.",
    "Desarrolladora Junior — Startup Local (2020–2022)",
    "- Mantenimiento de sitios en HTML, CSS y JavaScript.",
    "- Colaboré en migraciones de bases de datos.",
    "",
    "Educación",
    "Ingeniería en Sistemas — Universidad de Panamá (2016–2020)",
    "",
    "Habilidades",
    "JavaScript, TypeScript, React, Node.js, Git, SQL básico",
  ].join("\n");

  const SAMPLE_JOB = [
    "DESARROLLADOR/A FRONTEND",
    "Empresa líder en tecnología · Ciudad de Panamá · Tiempo completo",
    "Buscamos un(a) Desarrollador(a) Frontend con experiencia en React y TypeScript para",
    "construir experiencias web de alto rendimiento. Trabajarás con equipos ágiles, APIs",
    "REST y sistemas de diseño.",
    "",
    "Requisitos:",
    "- 3+ años con React y TypeScript.",
    "- Experiencia con Node.js y consumo de APIs REST.",
    "- Conocimientos de Git y trabajo en equipo ágil (Scrum).",
    "- Inglés intermedio (deseable).",
    "",
    "Beneficios: seguro de salud, modalidad híbrida y crecimiento profesional.",
  ].join("\n");

  function useExample() {
    handleCvChange(SAMPLE_CV);
    if (mode === "scan") {
      setJobText("");
      handleScan(SAMPLE_CV);
    } else {
      setJobText(SAMPLE_JOB);
      handleOptimize(SAMPLE_CV, SAMPLE_JOB);
    }
  }

  function remainingText(): string {
    if (!usage) return "";
    const noun = mode === "scan" ? "análisis" : "optimizaciones";
    if (usage.subscribed) return "Ilimitado (suscripción activa)";
    if (usage.remaining === 0) return `Sin ${noun} restantes`;
    if (usage.paidCredits > 0) return `${usage.remaining} ${noun} restantes`;
    return `${usage.remaining} de ${FREE_LIMIT} gratis restantes`;
  }

  return (
    <main aria-busy={loading} className="stitch-shell min-h-screen w-full pb-24">
      <SiteHeader />

      <div className="stitch-surface stitch-mono flex flex-wrap items-center justify-between gap-3 border-b px-4 py-1.5 text-[11px] text-[#8d909d] sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="font-bold text-[#ff3b30]">● Engine V2.4 Dark</span>
          <span className="hidden text-[#626470] sm:inline">|</span>
          <span className="hidden sm:inline">Swiss-ATS-Strict Specification</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-medium text-emerald-400">Shield check Zero-hallucination lock</span>
          <span className="hidden text-[#626470] md:inline">Latency: ~380ms</span>
        </div>
      </div>

      <header className="mx-auto max-w-6xl px-4 pb-8 pt-10 text-center sm:px-6 lg:px-8">
        <p className="stitch-mono mx-auto mb-6 inline-flex rounded-full border border-[#23252c] bg-[#101114] px-3 py-1 text-[10px] font-medium uppercase tracking-widest text-[#8d909d]">
          <span className="mr-2 size-2 rounded-full bg-[#ff3b30]" /> Motor de adaptación semántica ATS
        </p>
        <h1 className="mx-auto mb-5 max-w-4xl text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-6xl">
          Un currículum hecho para cada postulación, <span className="text-[#ff3b30] underline decoration-[#23252c] underline-offset-8">en 30 segundos.</span>
        </h1>
        <p className="stitch-muted mx-auto mb-8 max-w-2xl text-base leading-relaxed sm:text-lg">
          Pega tu CV y la oferta: reescribimos tu currículum con las palabras
          clave de esa vacante concreta, te explicamos cada cambio y te damos
          tu score de afinidad. <strong className="font-medium text-white">Gratis y sin inventar experiencia falsa.</strong>
        </p>
        <div className="stitch-surface inline-flex rounded-lg border p-1">
          <button type="button" onClick={() => switchMode("optimize")} aria-pressed={mode === "optimize"} className="stitch-mono rounded px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors aria-pressed:bg-white aria-pressed:text-[#090a0c] aria-pressed:shadow-sm">
            Optimizar mi CV (CV + oferta)
          </button>
          <button type="button" onClick={() => switchMode("scan")} aria-pressed={mode === "scan"} className="stitch-mono rounded px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#8d909d] transition-colors aria-pressed:bg-white aria-pressed:text-[#090a0c] aria-pressed:shadow-sm">
            Auditoría solo CV
          </button>
        </div>
      </header>

       <div id="optimizador" className="stitch-surface mx-auto max-w-6xl scroll-mt-24 overflow-hidden rounded-xl border shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#23252c]">
        <CvInput value={cvText} onChange={handleCvChange} wide={mode === "scan"} />
        {mode === "optimize" && <JobInput value={jobText} onChange={setJobText} />}
        </div>
       </div>

       <div className="stitch-surface mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-[#23252c] p-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 text-left">
          <span className="size-3 shrink-0 rounded-full bg-[#ff3b30]" />
          <div>
            <p className="stitch-mono text-xs font-bold uppercase tracking-wider text-white">Garantía de cero alucinaciones</p>
            <p className="text-[12px] text-[#8d909d]">Adaptamos tu vocabulario exacto. Si no dominas una tecnología, la señalamos como brecha sin mentir.</p>
          </div>
        </div>
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center w-full sm:w-auto">
          <div className="hidden text-center sm:block sm:text-right">
            <span className="stitch-mono block text-[11px] uppercase text-[#626470]">5 de 5 créditos gratuitos</span>
            <span className="stitch-mono text-xs font-bold text-white">Sin registro obligatorio</span>
          </div>
          <button
            onClick={() => (mode === "scan" ? handleScan() : handleOptimize())}
            disabled={!canSubmit}
            className="stitch-mono w-full rounded-lg bg-[#ff3b30] px-6 py-3.5 text-xs font-extrabold uppercase tracking-widest text-white shadow-lg shadow-[#ff3b30]/20 transition-all hover:scale-[1.02] hover:bg-[#e02e24] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-30 sm:w-auto sm:items-center sm:justify-center sm:flex sm:gap-2"
          >
            {loading ? (
                <span role="status" aria-live="polite" className="inline-flex items-center gap-2">
                <svg
                  className="size-4 motion-safe:animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" className="opacity-25" />
                  <path d="M21 12a9 9 0 0 0-9-9" />
                </svg>
                {mode === "scan" ? "Analizar mi CV" : "Optimizar mi CV"} · Procesando…
              </span>
            ) : mode === "scan" ? (
              "Analizar mi CV →"
            ) : (
              "Optimizar mi CV →"
            )}
           </button>
        </div>
        </div>

       <div className="mx-auto mt-4 max-w-6xl text-center">
         <button
           type="button"
           onClick={useExample}
           className="stitch-mono text-xs text-[#8d909d] underline underline-offset-4 transition-colors hover:text-[#ff3b30]"
         >
           ¿Sin CV a mano? Pruébalo con un ejemplo →
         </button>
       </div>

       {(usage || flash || error) && (
       <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 sm:px-6 lg:px-8 pt-4">
        {usage?.pdf_unlocked && (
          <span className="rounded bg-[#ff3b30] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white">
            {usage.subscribed
              ? "PRO · suscripción activa"
              : usage.cover_letter_unlocked
                ? "Premium activo · PDF + carta"
                : "Plan activo · PDF desbloqueado"}
          </span>
        )}
        {usage && (
          <span className="stitch-mono text-[11px] uppercase text-[#8d909d]">
            {remainingText()}
          </span>
        )}
        {flash && (
          <span role="status" aria-live="polite" className="stitch-mono text-[11px] font-semibold uppercase text-[#ff3b30]">
            {flash}
          </span>
        )}
        {error && (
          <p role="alert" className="text-sm font-medium text-[#ff3b30]">
            {error}
          </p>
        )}
        {showUpgrade && (
          <a href="/planes" className="stitch-mono rounded-lg bg-[#ff3b30] px-5 py-3 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-[#e02e24]">
            Ver planes →
          </a>
        )}
       </div>
       )}

      {mode === "scan" && scanResult && (
        <div ref={resultRef} tabIndex={-1} className="mt-24 scroll-mt-24 space-y-20">
          <span className="sr-only" role="status" aria-live="polite">
            El análisis de tu CV está listo
          </span>
          <ScanResult result={scanResult} />
        </div>
      )}

      {mode === "optimize" && result && (
        <div ref={resultRef} tabIndex={-1} className="mt-24 scroll-mt-24 space-y-20">
          <span className="sr-only" role="status" aria-live="polite">
            Tu CV optimizado está listo
          </span>
           <AtsScore score={result.ats_affinity_score} />
           <div className="border-2 border-black bg-black px-6 py-6 dark:border-[#737373] dark:bg-[#f5f5f5]">
             <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
               <div>
                 <p className="text-[11px] font-semibold uppercase tracking-widest text-[#f87171] dark:text-[#b0000a]">
                   Perfil analizado
                 </p>
                 <p className="mt-2 text-sm text-white dark:text-[#0a0a0a]">
                   Tu CV adaptado está listo para descargar.
                 </p>
               </div>
               <PdfButton cv={result.tailored_cv} sourceText={cvText} locked={pdfLocked} invert />
             </div>
           </div>
           <SkillGaps gaps={result.technical_skill_gaps} />
          <ChangelogTable entries={result.changelog} />
          <CvPreview cv={result.tailored_cv} sourceText={cvText} />
          {coverLetterUnlocked && cvText && jobText && (
            <div className="border-t-2 border-black pt-12 dark:border-[#333]">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
                Carta de presentación
              </p>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-neutral-600 text-pretty dark:text-neutral-400">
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
        <section className="mt-16 border-t-2 border-black pt-12 dark:border-[#333]">
          <div className="flex flex-col items-start gap-8 md:flex-row md:items-baseline md:justify-between">
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
                Planes
              </p>
              <h2 className="mt-4 text-2xl font-bold tracking-tight md:text-3xl text-balance">
                Empieza gratis. Paga solo cuando lo necesites.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 text-pretty dark:text-neutral-400">
                {FREE_LIMIT} optimizaciones gratis, sin cuenta ni tarjeta. Cuando las agotes,
                los planes te dan créditos permanentes, PDF desbloqueado y carta de
                presentación. Conoce los beneficios y precios.
              </p>
            </div>
            <Link
              href="/planes"
              className="shrink-0 bg-black px-8 py-3 text-sm font-semibold uppercase tracking-widest text-white transition-colors hover:bg-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 active:translate-y-px dark:bg-[#f5f5f5] dark:text-[#0a0a0a]"
            >
              Ver planes y beneficios →
            </Link>
          </div>
        </section>
      )}

      <section className="mt-24 border-t-2 border-black pt-12 dark:border-[#333]">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Cómo funciona
        </p>
        <div className="mt-8 grid grid-cols-12 gap-6">
          {[
            ["01", "Pega tu CV", "Texto, PDF o la URL de tu perfil: la IA lee tu experiencia real."],
            ["02", "Pega la vacante", "Incluye el link de LinkedIn o pega la descripción del puesto."],
            ["03", "Optimiza y descarga", "CV adaptado a las palabras clave de ESA vacante, con changelog y score de afinidad."],
          ].map(([num, title, text]) => (
            <div key={num} className="col-span-12 border border-black p-6 md:col-span-4 dark:border-[#333]">
              <span className="text-2xl font-black leading-none tabular-nums text-[#e30613]">{num}</span>
              <h2 className="mt-3 text-xl font-bold tracking-tight">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 border-t-2 border-black pt-12 dark:border-[#333]">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Para qué sirve
        </p>
        <div className="mt-8 grid grid-cols-12 gap-x-6 gap-y-8">
          {[
            ["Un CV para cada vacante", "Dejas de buscar el mismo CV para todas partes: cada postulación recibe la versión que esa empresa busca."],
            ["Sin experiencia inventada", "La IA reescribe sobre tu historial real: no añade tecnologías que no tienes."],
            ["Cada cambio, explicado", "Un changelog te dice qué cambió y por qué: total transparencia."],
            ["Gratis para empezar", `${FREE_LIMIT} CVs adaptados gratis sin cuentas ni tarjetas.`],
          ].map(([title, text]) => (
            <div key={title} className="col-span-12 md:col-span-6">
              <h2 className="text-base font-bold tracking-tight">{title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 border-t-2 border-black pt-12 dark:border-[#333]">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Más herramientas
        </p>
        <div className="mt-8 grid grid-cols-12 gap-6">
          <Link
            href="/vacantes"
            className="group col-span-12 border border-black p-6 transition-colors hover:bg-black hover:text-white md:col-span-6 dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"
          >
            <h2 className="text-xl font-bold tracking-tight">Buscar vacantes →</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-300 dark:group-hover:text-[#0a0a0a]">
              La IA compara tu perfil con las ofertas activas en Panamá y te muestra las más
              afines con un score de compatibilidad.
            </p>
          </Link>
          <Link
            href="/tablero"
            className="group col-span-12 border border-black p-6 transition-colors hover:bg-black hover:text-white md:col-span-6 dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"
          >
             <h2 className="text-xl font-bold tracking-tight">Mis postulaciones →</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600 group-hover:text-neutral-300 dark:text-neutral-400 dark:group-hover:text-[#0a0a0a]">
               Guarda cada oferta y muévela por las etapas de tu búsqueda: Guardado, CV
              Optimizado, Postulado, Entrevista y Rechazado.
            </p>
          </Link>
          <Link
            href="/guia"
            className="group col-span-12 border border-black p-6 transition-colors hover:bg-black hover:text-white md:col-span-6 dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"
          >
            <h2 className="text-xl font-bold tracking-tight">Guías de CV →</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600 group-hover:text-neutral-300 dark:text-neutral-400 dark:group-hover:text-[#0a0a0a]">
              Cómo adaptar tu CV a cada oferta, palabras clave que buscan los
              reclutadores y errores que te descartan antes de una entrevista.
            </p>
          </Link>
        </div>
      </section>

      <section className="mt-20 border-t-2 border-black pt-12 dark:border-[#333]">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Preguntas frecuentes
        </p>
        <div className="mt-8 grid grid-cols-12 gap-6">
          {([
            ["¿Por qué no vale un solo CV para todas las ofertas?", "Cada vacante pide un perfil distinto: las palabras clave, el orden de la experiencia y el énfasis cambian según el puesto. Enviar el mismo CV a todas partes hace que el tuyo no se parezca a lo que cada empresa busca."],
            ["¿Adaptar mi CV cambia mi experiencia real?", "No. La IA reformula tus logros existentes con el lenguaje y las palabras clave de cada vacante. Nunca inventa experiencia, tecnologías o puestos que no estén en tu CV."],
            ["¿Es gratis?", <span key="faq-gratis">Sí: {FREE_LIMIT} CVs adaptados gratis sin cuentas ni tarjetas. Para más, <a href="/planes" className="underline decoration-2 hover:text-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613]">elige un plan desde $5</a>.</span>],
            ["¿De verdad ayuda el filtro de las empresas?", "Muchas empresas usan un filtro ATS que lee tu CV antes que una persona. Adaptarlo a las palabras clave de la oferta es lo que evita que ese filtro te descarte automáticamente."],
            ["¿Funciona para LinkedIn?", "Sí: puedes pegar la URL de una vacante de LinkedIn y la herramienta extrae la descripción automáticamente."],
          ] as const).map(([q, a]) => (
            <details key={q} className="group col-span-12 border border-black transition-colors md:col-span-6 dark:border-[#333]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 bg-white px-6 py-4 text-sm font-semibold uppercase tracking-widest transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-inset [&::-webkit-details-marker]:hidden dark:bg-black dark:hover:bg-neutral-900 dark:focus-visible:ring-[#f5f5f5]">
                <span>{q}</span>
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="size-4 shrink-0 motion-safe:transition-transform motion-safe:duration-200 group-open:rotate-90"
                >
                  <path d="m6 4 6 6-6 6" />
                </svg>
              </summary>
              <p className="border-t border-black px-6 py-4 text-sm leading-relaxed text-neutral-600 dark:border-[#333] dark:text-neutral-400">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="stitch-surface mt-24 flex flex-col gap-4 border-t border-[#23252c] px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-12">
        <div className="flex items-center gap-3">
          <span className="size-2 bg-[#ff3b30]" />
          <span className="font-bold tracking-tight text-white">CVibe Systems</span>
          <span>© 2025 Swiss Grid Spec</span>
        </div>
        <div className="flex items-center gap-6 text-[11px] uppercase">
          <Link href="/guia" className="transition-colors hover:text-white">Guía ATS</Link>
          <span className="transition-colors hover:text-white">Privacidad Cifrada</span>
          <Link href="/planes" className="transition-colors hover:text-white">Precios</Link>
        </div>
      </footer>
    </main>
  );
}
