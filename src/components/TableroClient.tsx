"use client";

import { useKanban } from "@/hooks/useKanban";
import KanbanBoard from "@/components/KanbanBoard";
import SiteHeader from "@/components/SiteHeader";

export default function TableroClient() {
  const kanban = useKanban();

  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-24">
      <SiteHeader active="postulaciones" />

      <header className="grid grid-cols-12 gap-6 py-16">
        <div className="col-span-12 md:col-span-8">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
            Tablero
          </p>
          <h1 className="mt-4 text-5xl font-bold leading-[0.95] tracking-tighter md:text-7xl text-balance">
             Seguimiento de tus postulaciones
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
             Arrastra las ofertas entre columnas para actualizar su etapa, o usa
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
