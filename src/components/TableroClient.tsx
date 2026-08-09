"use client";

import { useKanban } from "@/hooks/useKanban";
import KanbanBoard from "@/components/KanbanBoard";
import Link from "next/link";

export default function TableroClient() {
  const kanban = useKanban();

  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-24">
      <div className="sticky top-0 z-40 flex flex-wrap items-baseline justify-between gap-6 border-b border-black bg-[var(--background)] py-3 text-[11px] font-semibold uppercase tracking-widest dark:border-[#333]">
        <Link href="/" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2">
          ATS CV Optimizer
        </Link>
        <div className="flex gap-6">
          <Link href="/vacantes" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2">
            Buscar vacantes
          </Link>
          <span>Mi embudo</span>
          <Link href="/planes" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline focus-visible:decoration-2">
            Planes
          </Link>
        </div>
      </div>

      <header className="grid grid-cols-12 gap-6 py-16">
        <div className="col-span-12 md:col-span-8">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
            Tablero
          </p>
          <h1 className="mt-4 text-5xl font-bold leading-[0.95] tracking-tighter md:text-7xl text-balance">
            Tu embudo de contratación
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            Arrastra las ofertas entre columnas para moverlas por el embudo, o usa
            las flechas. Todo se guarda en este navegador — sin cuentas, sin
            servidores.
          </p>
        </div>
      </header>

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
    </main>
  );
}