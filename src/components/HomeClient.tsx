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
    <main aria-busy={loading} className="flex flex-1 flex-col">
      <SiteHeader />

      {/* Status Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-border bg-brand-surface/60 px-6 py-1.5 font-mono text-[11px] text-brand-textMuted lg:px-12">
        <div className="flex items-center gap-2.5">
          <span className="font-bold text-brand-accent">● ENGINE V2.4 DARK</span>
          <span className="hidden text-brand-textSubtle sm:inline">|</span>
          <span className="hidden uppercase sm:inline">SWISS-ATS-STRICT SPECIFICATION</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1 font-medium text-emerald-400">
            <span className="material-symbols-outlined text-[14px]">shield_check</span> ZERO-HALLUCINATION LOCK
          </span>
          <span className="hidden text-brand-textSubtle md:inline">LATENCY: ~380ms</span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="w-full px-4 pb-8 pt-10 text-center sm:px-6 lg:px-8">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-surface px-3 py-1">
          <span className="h-2 w-2 animate-pulse rounded-full bg-brand-accent" />
          <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-brand-textMuted">[ MOTOR DE ADAPTACIÓN SEMÁNTICA ATS ]</span>
        </div>
        <h1 className="mx-auto mb-5 max-w-4xl text-3xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
          Un currículum hecho para cada postulación, <span className="underline decoration-brand-border underline-offset-8 text-[#FF3B30]">en 30 segundos.</span>
        </h1>
        <p className="mx-auto mb-8 max-w-2xl text-base font-normal leading-relaxed text-brand-textMuted sm:text-lg">
          Pega tu CV y la oferta: reescribimos tu currículum con las palabras clave de esa vacante concreta, te explicamos cada cambio y te damos tu score de afinidad. <strong className="font-medium text-white">Gratis y sin inventar experiencia falsa.</strong>
        </p>

        {/* Mode Tabs */}
        <div className="mb-8 inline-flex rounded-lg border border-brand-border bg-brand-surface p-1">
          <button type="button" onClick={() => switchMode("optimize")} className={`rounded px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-all ${mode === "optimize" ? "bg-white text-brand-black shadow-sm" : "text-brand-textMuted hover:text-white"}`}>
            Optimizar mi CV (CV + Oferta)
          </button>
          <button type="button" onClick={() => switchMode("scan")} className={`rounded px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-all ${mode === "scan" ? "bg-white text-brand-black shadow-sm" : "text-brand-textMuted hover:text-white"}`}>
            Auditoría Solo CV
          </button>
        </div>
      </section>

      {/* Input Console */}
      <section className="w-full px-4 pb-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-xl border border-brand-border bg-brand-surface shadow-2xl">
          <div className="grid grid-cols-1 divide-y lg:grid-cols-2 lg:divide-y-0 lg:divide-x divide-brand-border">
            <CvInput value={cvText} onChange={handleCvChange} onSample={useExample} />
            {mode === "optimize" && <JobInput value={jobText} onChange={setJobText} />}
          </div>

          {/* CTA Bar */}
          <div className="flex flex-col items-center justify-between gap-4 border-t border-brand-border bg-brand-surface p-4 sm:px-6 lg:px-8 md:flex-row">
            <div className="flex items-start gap-3 text-left">
              <span className="h-3 w-3 shrink-0 rounded-full bg-brand-accent" />
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-white">GARANTÍA DE CERO ALUCINACIONES</p>
                <p className="text-[12px] text-brand-textMuted">Adaptamos tu vocabulario exacto. Si no dominas una tecnología, la señalamos como brecha sin mentir.</p>
              </div>
            </div>
            <div className="flex w-full flex-col items-center gap-4 sm:flex-row md:w-auto">
              <div className="hidden text-center sm:block sm:text-right">
                <span className="block font-mono text-[11px] uppercase text-brand-textSubtle">{usage ? remainingText() : "5 de 5 créditos gratuitos"}</span>
                <span className="font-mono text-xs font-bold text-white">Sin registro obligatorio</span>
              </div>
              <button
                type="button"
                onClick={() => (mode === "scan" ? handleScan() : handleOptimize())}
                disabled={!canSubmit}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-accent px-6 py-3.5 font-mono text-xs font-extrabold uppercase tracking-widest text-white shadow-lg shadow-brand-accent/20 transition-all hover:bg-brand-accentHover hover:scale-[1.02] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-30 sm:w-auto"
              >
                {loading ? (
                  <span role="status" aria-live="polite" className="inline-flex items-center gap-2">
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>{mode === "scan" ? "ANALIZANDO" : "OPTIMIZANDO CV"} · Procesando…</span>
                  </span>
                ) : (
                  <>
                    <span>{mode === "scan" ? "ANALIZAR MI CV" : "OPTIMIZAR MI CV AHORA"}</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Sample trigger */}
        <div className="mt-4 text-center">
          <button type="button" onClick={useExample} className="font-mono text-xs text-brand-textMuted underline decoration-4 underline-offset-4 transition-colors hover:text-brand-accent">
            ¿Sin CV a mano? Haz una prueba instantánea con un perfil Senior →
          </button>
        </div>

        {/* Error / Flash */}
        {(error || flash) && (
          <div className="mt-6 flex flex-col items-start gap-2">
            {error && <p role="alert" className="text-sm font-medium text-brand-accent">{error}</p>}
            {showUpgrade && (
              <Link href="/planes" className="mt-2 inline-block rounded bg-brand-accent px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-brand-accentHover">
                Ver planes →
              </Link>
            )}
            {flash && (
              <span role="status" aria-live="polite" className="text-[11px] font-semibold uppercase tracking-widest text-brand-accent">{flash}</span>
            )}
          </div>
        )}
      </section>

      {/* Results — Scan */}
      {mode === "scan" && scanResult && (
        <div ref={resultRef} tabIndex={-1} className="scroll-mt-24 space-y-20 px-4 pb-20 sm:px-6 lg:px-8">
          <span className="sr-only" role="status" aria-live="polite">El análisis de tu CV está listo</span>
          <ScanResult result={scanResult} />
        </div>
      )}

      {/* Results — Optimize */}
      {mode === "optimize" && result && (
        <div ref={resultRef} tabIndex={-1} className="scroll-mt-24 space-y-20 px-4 pb-20 sm:px-6 lg:px-8">
          <span className="sr-only" role="status" aria-live="polite">Tu CV optimizado está listo</span>
          <AtsScore score={result.ats_affinity_score} />
          <div className="rounded-xl border border-brand-border bg-brand-surface px-6 py-6">
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-brand-accent">Perfil analizado</p>
                <p className="mt-2 text-sm text-white">Tu CV adaptado está listo para descargar.</p>
              </div>
              <PdfButton cv={result.tailored_cv} sourceText={cvText} locked={pdfLocked} invert />
            </div>
          </div>
          <SkillGaps gaps={result.technical_skill_gaps} />
          <ChangelogTable entries={result.changelog} />
          <CvPreview cv={result.tailored_cv} sourceText={cvText} />
          {coverLetterUnlocked && cvText && jobText && (
            <div className="border-t border-brand-border pt-12">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-brand-accent">Carta de presentación</p>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-brand-textMuted text-pretty">
                Genera una carta personalizada para esta vacante basada en tu CV. La IA conecta tus logros con los requisitos del puesto.
              </p>
              <div className="mt-6">
                <CoverLetterButton cvText={cvText} jobText={jobText} unlocked={coverLetterUnlocked} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* How It Works */}
      <section className="border-t border-brand-border bg-brand-black px-6 py-20 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <span className="font-mono text-[11px] font-bold uppercase text-brand-accent">[ FLUJO DIRECTO EN 3 PASOS ]</span>
            <h2 className="mt-2 mb-3 text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl">Cómo Funciona CVibe</h2>
            <p className="text-sm leading-relaxed text-brand-textMuted">Sin formularios interminables. Diseñado como una navaja suiza de alta precisión para acelerar tus postulaciones técnicas.</p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              ["01", "description", "Ingresa tu Experiencia", "Sube tu PDF o pega el texto de tu currículum base. El parser extrae tus métricas reales y tecnologías dominadas."],
              ["02", "link", "Pega la Oferta Objetivo", "Ingresa el link de LinkedIn/Greenhouse o el texto de la vacante. El motor extrae los filtros obligatorios del reclutador."],
              ["03", "bolt", "Optimiza y Postula", "Recibe en segundos tu score ATS, justificación de cambios y un PDF pulido listo para enviar sin inventar nada."],
            ].map(([num, icon, title, text]) => (
              <div key={num} className="relative rounded-xl border border-brand-border bg-brand-card p-6">
                <span className="absolute right-5 top-4 text-4xl font-black font-mono text-brand-border">{num}</span>
                <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-brand-border bg-brand-surface ${icon === "bolt" ? "text-brand-accent" : "text-white"}`}>
                  <span className="material-symbols-outlined text-[20px]">{icon}</span>
                </div>
                <h3 className="mb-2 font-mono text-base font-bold uppercase text-white">{title}</h3>
                <p className="text-xs leading-relaxed text-brand-textMuted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      {showPricing && (
        <section className="border-t border-brand-border bg-brand-surface/50 px-4 py-20 sm:px-6 lg:px-8" id="planes">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto mb-16 max-w-2xl text-center">
              <span className="font-mono text-[11px] font-bold uppercase text-brand-accent">[ TARIFAS TRANSPARENTES ]</span>
              <h2 className="mt-2 mb-3 text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl">Elige Tu Plan. Sin Letra Pequeña.</h2>
              <p className="text-sm leading-relaxed text-brand-textMuted">Sin suscripciones trampa. Paga sólo cuando estés aplicando activamente o desbloquea optimizaciones ilimitadas.</p>
            </div>
            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
              <div className="flex flex-col justify-between rounded-xl border border-brand-border bg-brand-card p-6 sm:p-8">
                <div>
                  <span className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-brand-textSubtle">01 / INDIVIDUAL</span>
                  <h3 className="font-mono text-lg font-bold uppercase text-white">Pack Básico</h3>
                  <div className="my-5 flex items-baseline gap-1 border-b border-brand-border pb-5">
                    <span className="font-mono text-4xl font-black text-white">$5</span>
                    <span className="font-mono text-xs text-brand-textSubtle">/ pago único</span>
                  </div>
                  <p className="mb-6 text-xs text-brand-textMuted">Ideal para adaptar tu CV a 1 o 2 vacantes inmediatas de alta prioridad.</p>
                </div>
                <Link href="/planes" className="mt-6 w-full rounded-lg border border-brand-border bg-brand-surface py-3 text-center font-mono text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-brand-cardLight">
                  Elegir Básico ($5)
                </Link>
              </div>
              <div className="relative flex flex-col justify-between rounded-xl border-2 border-brand-accent bg-brand-card p-6 shadow-xl shadow-brand-accent/10 sm:p-8">
                <div className="absolute -top-3 right-6 rounded bg-brand-accent px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-white">RECOMENDADO</div>
                <div>
                  <span className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-brand-accent">02 / ENTREVISTAS ACTIVAS</span>
                  <h3 className="font-mono text-lg font-bold uppercase text-white">Pack Premium</h3>
                  <div className="my-5 flex items-baseline gap-1 border-b border-brand-border pb-5">
                    <span className="font-mono text-4xl font-black text-white">$7</span>
                    <span className="font-mono text-xs text-brand-textSubtle">/ pago único</span>
                  </div>
                  <p className="mb-6 text-xs text-brand-textMuted">El balance perfecto para postular a un lote de 5 a 10 empresas la misma semana.</p>
                </div>
                <Link href="/planes" className="mt-6 w-full rounded-lg bg-brand-accent py-3 text-center font-mono text-xs font-bold uppercase tracking-wider text-white shadow-md transition-colors hover:bg-brand-accentHover">
                  Adquirir Premium ($7)
                </Link>
              </div>
              <div className="flex flex-col justify-between rounded-xl border border-brand-border bg-brand-card p-6 sm:p-8">
                <div>
                  <span className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-brand-textSubtle">03 / BÚSQUEDA MASIVA</span>
                  <h3 className="font-mono text-lg font-bold uppercase text-white">Suscripción Pro</h3>
                  <div className="my-5 flex items-baseline gap-1 border-b border-brand-border pb-5">
                    <span className="font-mono text-4xl font-black text-white">$9</span>
                    <span className="font-mono text-xs text-brand-textSubtle">/ mes</span>
                  </div>
                  <p className="mb-6 text-xs text-brand-textMuted">Para ingenieros aplicando intensivamente a vacantes remotas en el exterior.</p>
                </div>
                <Link href="/planes" className="mt-6 w-full rounded-lg border border-brand-border bg-brand-surface py-3 text-center font-mono text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-brand-cardLight">
                  Suscribirme por $9/mes
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="border-t border-brand-border px-6 py-20 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-brand-accent">Preguntas frecuentes</p>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {([
              ["¿Por qué no vale un solo CV para todas las ofertas?", "Cada vacante pide un perfil distinto: las palabras clave, el orden de la experiencia y el énfasis cambian según el puesto. Enviar el mismo CV a todas partes hace que el tuyo no se parezca a lo que cada empresa busca."],
              ["¿Adaptar mi CV cambia mi experiencia real?", "No. La IA reformula tus logros existentes con el lenguaje y las palabras clave de cada vacante. Nunca inventa experiencia, tecnologías o puestos que no estén en tu CV."],
              ["¿Es gratis?", `Sí: ${FREE_LIMIT} CVs adaptados gratis sin cuentas ni tarjetas. Para más, elige un plan desde $5.`],
              ["¿De verdad ayuda el filtro de las empresas?", "Muchas empresas usan un filtro ATS que lee tu CV antes que una persona. Adaptarlo a las palabras clave de la oferta es lo que evita que ese filtro te descarte automáticamente."],
              ["¿Funciona para LinkedIn?", "Sí: puedes pegar la URL de una vacante de LinkedIn y la herramienta extrae la descripción automáticamente."],
            ] as const).map(([q, a]) => (
              <details key={q} className="group rounded-xl border border-brand-border transition-colors">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 bg-brand-card px-6 py-4 font-mono text-xs font-bold uppercase tracking-widest transition-colors hover:bg-brand-cardLight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
                  <span>{q}</span>
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-90">
                    <path d="m6 4 6 6-6 6" />
                  </svg>
                </summary>
                <p className="border-t border-brand-border px-6 py-4 text-sm leading-relaxed text-brand-textMuted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-brand-border bg-brand-black px-6 py-8 font-mono text-xs text-brand-textSubtle lg:px-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 bg-brand-accent" />
            <span className="font-bold tracking-tight text-white">CVIBE SYSTEMS</span>
            <span>© 2025 SWISS GRID SPEC</span>
          </div>
          <div className="flex items-center gap-6 text-[11px] uppercase">
            <Link href="/guia" className="transition-colors hover:text-white">Guía ATS</Link>
            <Link href="#" className="transition-colors hover:text-white">Privacidad Cifrada</Link>
            <Link href="#planes" className="transition-colors hover:text-white">Precios</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
