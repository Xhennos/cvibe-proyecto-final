"use client";

import KanbanBoard from "@/components/KanbanBoard";
import SiteHeader from "@/components/SiteHeader";
import { useKanban } from "@/hooks/useKanban";
import Link from "next/link";

export default function TableroClient() {
  const kanban = useKanban();

  return (
    <div className="application-board min-h-screen bg-canvas text-content">
      <SiteHeader active="postulaciones" />
      <main className="mx-auto max-w-[1344px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase leading-relaxed tracking-wider">
          <p className="flex items-start gap-2 text-success">
            <span className="mt-1.5 size-2 shrink-0 bg-success" aria-hidden="true" />
            Tablero local · Los cambios se guardan en este navegador
          </p>
          <span className="text-content-muted">
            {kanban.hydrated ? `${kanban.items.length} en seguimiento` : "Cargando tablero"}
          </span>
        </div>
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
      <footer className="mt-8 bg-surface">
        <div className="mx-auto flex max-w-[1344px] flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="flex items-center gap-2 font-mono text-xs text-content-muted">
            <span className="size-2 bg-accent" aria-hidden="true" />
            CVIBE · Un CV para cada oferta
          </p>
          <nav aria-label="Enlaces del pie de página" className="flex flex-wrap gap-x-6 text-sm text-content-muted">
            <Link href="/guia" className="inline-flex min-h-11 items-center hover:text-content">Guías ATS</Link>
            <Link href="/planes" className="inline-flex min-h-11 items-center hover:text-content">Planes</Link>
            <Link href="/cuenta" className="inline-flex min-h-11 items-center hover:text-content">Cuenta</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
