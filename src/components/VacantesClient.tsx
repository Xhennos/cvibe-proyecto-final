"use client";

import Link from "next/link";
import MatchJobs from "@/components/MatchJobs";

export default function VacantesClient() {
  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-24">
      <div className="sticky top-0 z-40 flex flex-wrap items-baseline justify-between gap-6 border-b border-black bg-[var(--background)] py-3 text-[11px] font-semibold uppercase tracking-widest dark:border-[#333]">
        <Link href="/" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2">
          ATS CV Optimizer
        </Link>
        <div className="flex gap-6">
          <span>Buscar vacantes</span>
          <Link href="/tablero" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2">
            Mi embudo
          </Link>
          <Link href="/planes" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2">
            Planes
          </Link>
        </div>
      </div>

      <header className="grid grid-cols-12 gap-6 py-16">
        <div className="col-span-12 md:col-span-8">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
            Vacantes
          </p>
          <h1 className="mt-4 text-5xl font-bold leading-[0.95] tracking-tighter md:text-7xl text-balance">
            Busca vacantes para tu CV
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-neutral-600 text-pretty dark:text-neutral-400">
            La IA compara tu perfil con las ofertas activas en Panamá y te muestra las más
            afines con un score de compatibilidad. Pega tu CV o súbelo en PDF y busca
            las veces que quieras.
          </p>
        </div>
      </header>

      <MatchJobs />
    </main>
  );
}