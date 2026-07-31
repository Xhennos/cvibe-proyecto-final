"use client";

import { useState } from "react";
import { AtsResponse } from "@/lib/types";
import AtsScore from "@/components/AtsScore";
import ChangelogTable from "@/components/ChangelogTable";
import SkillGaps from "@/components/SkillGaps";
import CvPreview from "@/components/CvPreview";
import PdfButton from "@/components/PdfButton";
import CvInput from "@/components/CvInput";
import JobInput from "@/components/JobInput";

export default function Home() {
  const [cvText, setCvText] = useState("");
  const [jobText, setJobText] = useState("");
  const [result, setResult] = useState<AtsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleOptimize() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_cv_text: cvText, job_description_text: jobText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error desconocido");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexión");
    } finally {
      setLoading(false);
    }
  }

  const canSubmit = cvText.trim().length > 0 && jobText.trim().length > 0 && !loading;

  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-24">
      {/* Barra superior */}
      <div className="flex items-baseline justify-between border-b border-black py-3 text-[11px] font-semibold uppercase tracking-widest">
        <span>ATS CV Optimizer</span>
        <span>Fase 1 — MVP</span>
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
    </main>
  );
}
