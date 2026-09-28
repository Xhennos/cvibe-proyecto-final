"use client";

import { useEffect, useRef, useState } from "react";
import { OptimizeResult, ScanResponse } from "@/lib/types";
import { completeOptimizeSubmission, createOptimizeSubmission, cvDocumentText, reviewCvProposal, CV_SOURCE_WARNING_MESSAGES } from "@/lib/cvDocument";
import { normalizeCvSource } from "@/lib/cvProfile";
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
import Icon, { type IconName } from "@/components/Icon";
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
  const [result, setResult] = useState<OptimizeResult | null>(null);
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
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [saveAttempt, setSaveAttempt] = useState(0);

  const resultRef = useRef<HTMLDivElement>(null);
  const resultSubmission = result?.submission;
  const resultDocument = result?.document;

  useEffect(() => {
    refreshUsage();
    restorePendingCv();
  }, []);

  useEffect(() => {
    if (!profileReady || !cvText.trim()) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setSaveState("saving");
      fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source_text: cvText }),
        signal: controller.signal,
      }).then((response) => {
        if (!response.ok) throw new Error("No se pudo guardar");
        if (!controller.signal.aborted) setSaveState("saved");
      }).catch(() => {
        if (!controller.signal.aborted) setSaveState("error");
      });
    }, 800);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [cvText, profileReady, saveAttempt]);

  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => {
      setFlash(null);
      setShowUpgrade(false);
    }, 10000);
    return () => window.clearTimeout(t);
  }, [flash]);

  useEffect(() => {
    if ((!resultSubmission && !scanResult) || loading) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    resultRef.current?.focus({ preventScroll: true });
  }, [resultSubmission, scanResult, loading]);

  useEffect(() => {
    if (!resultDocument) return;
    try {
      localStorage.setItem("atscv_last_cv", cvDocumentText(resultDocument));
    } catch {}
  }, [resultDocument]);

  function handleProposalReview(proposalIndex: number, confirmed: boolean) {
    setResult((current) => current && current.submission === resultSubmission
      ? reviewCvProposal(current, proposalIndex, confirmed)
      : current);
  }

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
    setSaveState("idle");
    try {
      if (value.trim()) localStorage.setItem("atscv_profile_text", value);
      else localStorage.removeItem("atscv_profile_text");
    } catch {
      setSaveState("error");
    }
  }

  async function handleOptimize(cv: string = cvText, job: string = jobText) {
    const submission = createOptimizeSubmission(cv, job);
    setLoading(true);
    setError(null);
    setShowUpgrade(false);
    setResult(null);
    setScanResult(null);
    try {
      const res = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submission.request),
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
      const completed = completeOptimizeSubmission(submission, data);
      setResult(completed);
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
    if (next === mode || loading) return;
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

  function loadExample() {
    handleCvChange(SAMPLE_CV);
    if (mode === "scan") {
      setJobText("");
    } else {
      setJobText(SAMPLE_JOB);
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
    <main aria-busy={loading} className="flex flex-1 flex-col bg-canvas text-content">
      <SiteHeader active="optimizar" />

      <section className="border-b border-ui-border bg-surface px-4 py-10 sm:px-6 lg:px-10 lg:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 inline-flex border border-ui-border px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-content-muted">Optimización de CV para cada oferta</div>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8"><h1 className="max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-5xl lg:text-6xl">Un currículum hecho para cada postulación.</h1></div>
            <div className="flex flex-col gap-6 border-ui-border lg:col-span-4 lg:border-l lg:pl-8">
              <p className="text-base leading-relaxed text-content-muted">Pega tu CV y la oferta para recibir una versión adaptada, un score de afinidad y el detalle de los cambios propuestos.</p>
              <div className="flex flex-wrap gap-3">
                <button type="button" disabled={loading} aria-pressed={mode === "optimize"} onClick={() => switchMode("optimize")} className={`min-h-11 px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider transition-colors disabled:cursor-wait disabled:opacity-50 ${mode === "optimize" ? "bg-content text-surface hover:bg-accent hover:text-on-accent" : "border border-ui-border-strong bg-surface text-content hover:bg-surface-raised"}`}>CV + oferta</button>
                <button type="button" disabled={loading} aria-pressed={mode === "scan"} onClick={() => switchMode("scan")} className={`min-h-11 px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider transition-colors disabled:cursor-wait disabled:opacity-50 ${mode === "scan" ? "bg-content text-surface hover:bg-accent hover:text-on-accent" : "border border-ui-border-strong bg-surface text-content hover:bg-surface-raised"}`}>Analizar solo mi CV</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Input Console */}
      <section className="border-b border-ui-border bg-surface-raised px-4 py-10 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-0 flex flex-col gap-2 border-b border-ui-border-strong pb-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><span className="size-3 bg-content" /><h2 className="font-mono text-xs font-bold uppercase tracking-[0.15em]">{mode === "scan" ? "Análisis de tu CV" : "CV y oferta objetivo"}</h2></div><span className="font-mono text-[11px] uppercase tracking-wider text-content-subtle">Completa los campos para continuar</span></div>
          <div className={`grid grid-cols-1 items-stretch border-x border-b border-ui-border bg-surface ${mode === "optimize" ? "lg:grid-cols-2 lg:divide-x lg:divide-ui-border" : ""}`}>
            <CvInput value={cvText} onChange={handleCvChange} onSample={loadExample} wide={mode === "scan"} />
            {mode === "optimize" && <JobInput value={jobText} onChange={setJobText} />}
          </div>

          {/* CTA Bar */}
          <div className="flex flex-col items-center justify-between gap-5 border-x border-b border-ui-border-strong bg-surface p-5 lg:flex-row lg:p-6">
            <div className="flex items-start gap-3 text-left">
              <span className="mt-1.5 size-2 shrink-0 bg-accent" />
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider">Cambios explicados</p>
                <p className="text-[12px] text-content-muted">Revisa las brechas y los cambios sugeridos antes de usar el CV adaptado.</p>
              </div>
            </div>
            <div className="flex w-full flex-col items-center gap-4 sm:flex-row md:w-auto">
              <div className="text-center sm:text-right">
                <span className="block text-sm text-content-muted">{usage ? remainingText() : "Consultando uso"}</span>
              </div>
              <button
                type="button"
                onClick={() => (mode === "scan" ? handleScan() : handleOptimize())}
                disabled={!canSubmit}
                className="flex min-h-12 w-full items-center justify-center gap-2 bg-accent px-6 py-3.5 font-mono text-xs font-extrabold uppercase tracking-widest text-on-accent transition-colors hover:bg-content disabled:cursor-not-allowed disabled:opacity-30 sm:w-auto"
              >
                {loading ? (
                  <span role="status" aria-live="polite" className="inline-flex items-center gap-2">
                    <span className="size-3.5 animate-spin border-2 border-on-accent border-t-transparent" />
                    <span>{mode === "scan" ? "Analizando" : "Optimizando"}</span>
                  </span>
                ) : (
                  <>
                    <span>{mode === "scan" ? "Analizar mi CV" : "Optimizar mi CV"}</span>
                    <Icon name="arrowRight" className="size-[18px]" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Sample trigger */}
        {cvText.trim() && (
          <div className="mx-auto mt-4 max-w-7xl text-sm">
            <p role="status" aria-live="polite" className={saveState === "error" ? "text-danger" : "text-content-muted"}>
              {saveState === "saved" ? "CV guardado. Puedes borrarlo desde Mi perfil." : saveState === "saving" ? "Guardando tu CV…" : saveState === "error" ? "No se pudo confirmar el guardado de tu CV. Conserva una copia antes de cerrar esta página." : "Cambios pendientes de guardar."}
            </p>
            {saveState === "error" && <button type="button" onClick={() => setSaveAttempt((attempt) => attempt + 1)} className="min-h-11 text-accent underline underline-offset-4">Reintentar guardado</button>}
          </div>
        )}
        <div className="mt-4 text-center">
          <button type="button" onClick={loadExample} className="min-h-11 font-mono text-xs text-content-muted underline decoration-ui-border-strong underline-offset-4 transition-colors hover:text-accent">
            Cargar ejemplo
          </button>
        </div>

        {/* Error / Flash */}
        {(error || flash) && (
          <div className="mt-6 flex flex-col items-start gap-2">
            {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
            {showUpgrade && (
              <Link href="/planes" className="mt-2 inline-block bg-accent px-5 py-3 text-xs font-bold uppercase tracking-wider text-on-accent transition-colors hover:bg-content">
                Ver planes
              </Link>
            )}
            {flash && (
              <span role="status" aria-live="polite" className="text-[11px] font-semibold uppercase tracking-widest text-success">{flash}</span>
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
          <div className="border border-ui-border-strong bg-surface px-6 py-6">
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">Resultado listo</p>
                <p className="mt-2 text-sm text-content-muted">Preview y PDF usan el CV enviado en esta optimización, en un formato ATS nuevo. No reproducen el diseño del archivo original.</p>
                <p className="mt-2 text-sm text-content-muted">Las propuestas solo se incorporan cuando pulsas «Confirmar y aplicar», declarando que conservan tus hechos. Puedes retirarlas para recuperar el texto fuente. Esa confirmación es tuya, no una verificación automática de la IA.</p>
                {normalizeCvSource(cvText) !== result.submission.source.text && <p role="status" className="mt-2 text-sm font-semibold">Has editado el CV. Este resultado y su PDF conservan la versión enviada; vuelve a optimizar para usar tus cambios.</p>}
                {result.submission.source.warnings.length > 0 && (
                  <ul className="mt-3 space-y-2 text-sm text-content-muted">
                    {result.submission.source.warnings.map((warning) => <li key={warning}>{CV_SOURCE_WARNING_MESSAGES[warning]}</li>)}
                  </ul>
                )}
              </div>
              <PdfButton document={result.document} locked={pdfLocked} invert />
            </div>
          </div>
          <SkillGaps gaps={result.technical_skill_gaps} />
          <ChangelogTable entries={result.changelog} decisions={result.document.changes} onReview={handleProposalReview} />
          <CvPreview document={result.document} />
          {coverLetterUnlocked && (
            <div className="border-t border-ui-border-strong pt-12">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">Carta de presentación</p>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-content-muted text-pretty">
                Genera una carta personalizada para esta vacante a partir de tu CV y la descripción del puesto.
              </p>
              <div className="mt-6">
                <CoverLetterButton cvText={result.submission.source.text} jobText={result.submission.request.job_description_text} unlocked={coverLetterUnlocked} />
              </div>
            </div>
          )}
        </div>
      )}

      <section className="border-t border-ui-border bg-surface-raised px-4 py-16 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="border-b border-ui-border-strong pb-4"><p className="font-mono text-[11px] font-bold uppercase tracking-[0.15em] text-accent">Cómo funciona</p><h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">Tres pasos para adaptar tu CV</h2></div>
          <div className="grid border-x border-b border-ui-border bg-surface md:grid-cols-3">
            {([
              ["01", "file", "Añade tu CV", "Sube un PDF o pega el texto de tu currículum."],
              ["02", "link", "Incluye la oferta", "Pega el enlace de la vacante o su descripción."],
              ["03", "zap", "Revisa el resultado", "Consulta el score, los cambios y las brechas identificadas."],
            ] as [string, IconName, string, string][]).map(([num, icon, title, text], index) => (
              <div key={num} className={`flex min-h-64 flex-col justify-between p-6 sm:p-8 ${index < 2 ? "border-b border-ui-border md:border-b-0 md:border-r" : ""}`}>
                <div><span className="font-mono text-4xl font-black tracking-[-0.04em]">{num}</span><div className="mt-8 flex size-10 items-center justify-center border border-ui-border-strong"><Icon name={icon} className="size-5" /></div><h3 className="mt-4 font-mono text-sm font-bold uppercase tracking-wide">{title}</h3><p className="mt-2 text-sm leading-relaxed text-content-muted">{text}</p></div>
                <div className="mt-6 border-t border-ui-border pt-3 font-mono text-[11px] uppercase tracking-wider text-content-subtle">Paso {num}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      {showPricing && (
        <section className="border-t border-ui-border bg-surface px-4 py-16 sm:px-6 lg:px-10" id="planes">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 border border-ui-border-strong p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div><p className="font-mono text-[11px] font-bold uppercase tracking-[0.15em] text-accent">Planes</p><h2 className="mt-2 text-2xl font-bold tracking-[-0.03em]">Continúa cuando necesites más optimizaciones.</h2></div>
            <Link href="/planes" className="inline-flex min-h-12 shrink-0 items-center justify-center bg-content px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-surface transition-colors hover:bg-accent hover:text-on-accent">Ver planes</Link>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="border-t border-ui-border bg-surface px-4 py-16 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-accent">Preguntas frecuentes</p>
          <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em]">Antes de empezar</h2>
          <div className="mt-8 grid grid-cols-1 items-start gap-6 md:grid-cols-2">
            {([
              ["¿Por qué no vale un solo CV para todas las ofertas?", "Cada vacante pide un perfil distinto: las palabras clave, el orden de la experiencia y el énfasis cambian según el puesto. Enviar el mismo CV a todas partes hace que el tuyo no se parezca a lo que cada empresa busca."],
              ["¿Adaptar mi CV cambia mi experiencia real?", "La herramienta propone reformulaciones basadas en el texto de tu CV y la oferta. Revisa el resultado antes de enviarlo."],
              ["¿Es gratis?", `Puedes usar hasta ${FREE_LIMIT} optimizaciones gratuitas. Consulta los planes si necesitas más.`],
              ["¿Qué es un score de afinidad?", "Es una referencia sobre la relación entre el contenido de tu CV y la oferta que proporcionaste. No es una garantía de contratación."],
              ["¿Puedo pegar una URL de vacante?", "Sí. También puedes pegar directamente la descripción del puesto si ya la tienes."],
            ] as const).map(([q, a]) => (
              <details key={q} className="group border border-ui-border transition-colors">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 bg-surface px-5 py-4 font-mono text-xs font-bold uppercase tracking-wider transition-colors hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
                  <span>{q}</span>
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-90">
                    <path d="m6 4 6 6-6 6" />
                  </svg>
                </summary>
                <p className="border-t border-ui-border px-5 py-4 text-sm leading-relaxed text-content-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-ui-border bg-surface px-4 py-8 font-mono text-xs text-content-subtle sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 bg-accent" />
            <span className="font-bold tracking-tight text-content">CVIBE</span>
          </div>
          <div className="flex items-center gap-6 text-[11px] uppercase">
            <Link href="/guia" className="transition-colors hover:text-content">Guía ATS</Link>
            <Link href="/planes" className="transition-colors hover:text-content">Planes</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
