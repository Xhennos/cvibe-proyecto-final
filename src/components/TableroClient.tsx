"use client";

import KanbanBoard from "@/components/KanbanBoard";
import SiteHeader from "@/components/SiteHeader";
import { useKanban } from "@/hooks/useKanban";

export default function TableroClient() {
  const kanban = useKanban();

  return (
    <main className="min-h-screen bg-canvas text-content">
      <SiteHeader active="postulaciones" />
      <div className="border-y border-ui-border bg-surface px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-content-muted sm:px-6 lg:px-10">
        <span className="inline-flex items-center gap-2 text-content">
          <span className="h-1.5 w-1.5 bg-accent" />
          Tablero local activo
        </span>
        <span className="mx-3 text-content-subtle">/</span>
        Los cambios se guardan en este navegador
      </div>
      <section className="border-b border-ui-border bg-surface px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
        <div className="flex max-w-4xl flex-col gap-3">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
            Gestión privada de candidaturas
          </p>
          <h1 className="max-w-3xl text-3xl font-extrabold uppercase leading-[0.95] tracking-[-0.045em] sm:text-5xl lg:text-[40px]">
            Seguimiento de tus postulaciones
          </h1>
          <p className="max-w-2xl border border-ui-border bg-surface-raised p-3 text-xs leading-relaxed text-content-muted sm:border-0 sm:bg-transparent sm:p-0 sm:text-sm">
            Organiza tus ofertas en cinco etapas. El tablero se guarda solo en este navegador y no se sincroniza con tu cuenta ni otros dispositivos.
          </p>
        </div>
      </section>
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
