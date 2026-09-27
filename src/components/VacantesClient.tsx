"use client";

import MatchJobs from "@/components/MatchJobs";
import SiteHeader from "@/components/SiteHeader";

export default function VacantesClient() {
  return (
    <main className="min-h-screen bg-canvas text-content">
      <SiteHeader active="vacantes" />

      <div className="mx-auto w-full max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-10 lg:pb-20">
        <div className="border-b border-ui-border py-6 sm:py-9 lg:py-12">
          <p className="inline-flex items-center gap-2 border border-ui-border bg-surface px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-accent sm:text-[11px]">
            <span className="h-3 w-1 bg-accent" />
            Explorador de vacantes
          </p>
          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="max-w-4xl text-3xl font-extrabold uppercase leading-[0.98] tracking-[-0.04em] sm:text-5xl">
                Busca vacantes para tu CV
              </h1>
              <p className="mt-3 max-w-3xl text-xs leading-relaxed text-content-muted sm:text-sm">
                CVibe compara tu currículum con ofertas laborales activas y calcula una afinidad léxica orientativa basada en requisitos técnicos. No constituye una probabilidad de contratación ni garantiza entrevistas de empleo.
              </p>
            </div>
            <p className="shrink-0 border border-ui-border bg-surface px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-content-muted sm:text-[11px]">
              <span className="font-bold text-accent">Modo:</span> afinidad ATS
            </p>
          </div>
        </div>

        <MatchJobs />
      </div>
    </main>
  );
}
