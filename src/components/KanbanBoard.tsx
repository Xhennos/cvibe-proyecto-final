"use client";

import Link from "next/link";
import type { FormEvent, ReactNode } from "react";
import { useState } from "react";
import {
  KANBAN_STATUS_ORDER,
  STATUS_LABELS,
  type KanbanItem,
  type KanbanStatus,
  type TrackInput,
  nextStatus,
  prevStatus,
} from "@/lib/kanban";

type SlideHandler = (id: string, dir: "next" | "prev") => void;
type MoveToHandler = (id: string, status: KanbanStatus) => void;

type BoardProps = {
  items: KanbanItem[];
  hydrated: boolean;
  onAdd: (input: TrackInput) => KanbanItem | null;
  onSlide: SlideHandler;
  onMoveTo: MoveToHandler;
  onRemove: (id: string) => void;
  onUpdateNotas: (id: string, notas: string) => void;
  onSetAtsScore: (id: string, score: number) => void;
  onReset: () => void;
};

const HIGHLIGHT_THRESHOLD = 90;

export default function KanbanBoard({
  items,
  hydrated,
  onAdd,
  onSlide,
  onMoveTo,
  onRemove,
  onUpdateNotas,
  onSetAtsScore,
  onReset,
}: BoardProps) {
  const [titulo, setTitulo] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [slug, setSlug] = useState("");
  const [affinity, setAffinity] = useState("");
  const [notas, setNotas] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<KanbanStatus | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const item = onAdd({
      titulo,
      empresa,
      slug: slug.trim() || undefined,
      affinity: affinity ? Number(affinity) : undefined,
      notas: notas.trim() || undefined,
    });
    if (!item) {
      setError("Faltan título y empresa");
      return;
    }
    setTitulo("");
    setEmpresa("");
    setSlug("");
    setAffinity("");
    setNotas("");
  }

  return (
    <section
      id="embudo"
       aria-label="Seguimiento de postulaciones"
      className="mt-24 border-t-2 border-black pt-12 dark:border-[#333]"
    >
      <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
         Seguimiento de postulaciones
      </p>
      <div className="mt-4 grid grid-cols-12 gap-6">
        <div className="col-span-12 md:col-span-8">
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
             Organiza tus postulaciones
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-600 text-pretty dark:text-neutral-400">
            Mueve cada oferta por las etapas — Guardado, CV Optimizado, Postulado,
            Entrevista y Rechazado — para no perder el hilo de tus aplicaciones.
            Se guarda solo en este navegador. No requiere cuenta.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-10 grid grid-cols-12 gap-px border border-black bg-black dark:border-neutral-800 dark:bg-neutral-800"
         aria-label="Añadir oferta al seguimiento"
      >
        <Field className="col-span-12 bg-white p-4 md:col-span-4 dark:bg-neutral-900">
          <label
            htmlFor="kan-titulo"
            className="text-[11px] font-semibold uppercase tracking-widest"
          >
            Título *
          </label>
          <input
            id="kan-titulo"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="p. ej. Backend Engineer (Python)"
            className="mt-2 min-h-11 w-full border-b border-black bg-transparent pb-1 text-sm outline-none focus:ring-2 focus:ring-black dark:border-[#333] dark:focus:ring-[#f5f5f5]"
          />
        </Field>
        <Field className="col-span-12 bg-white p-4 md:col-span-3 dark:bg-neutral-900">
          <label
            htmlFor="kan-empresa"
            className="text-[11px] font-semibold uppercase tracking-widest"
          >
            Empresa *
          </label>
          <input
            id="kan-empresa"
            value={empresa}
            onChange={(e) => setEmpresa(e.target.value)}
            placeholder="p. ej. Nube Corp"
            className="mt-2 min-h-11 w-full border-b border-black bg-transparent pb-1 text-sm outline-none focus:ring-2 focus:ring-black dark:border-[#333] dark:focus:ring-[#f5f5f5]"
          />
        </Field>
        <Field className="col-span-12 bg-white p-4 md:col-span-2 dark:bg-neutral-900">
          <label
            htmlFor="kan-slug"
            className="text-[11px] font-semibold uppercase tracking-widest"
          >
            Slug de oferta
          </label>
          <input
            id="kan-slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="ver-vacante"
            className="mt-2 min-h-11 w-full border-b border-black bg-transparent pb-1 text-sm outline-none focus:ring-2 focus:ring-black dark:border-[#333] dark:focus:ring-[#f5f5f5]"
          />
        </Field>
        <Field className="col-span-12 bg-white p-4 md:col-span-3 dark:bg-neutral-900">
          <label
            htmlFor="kan-affinity"
            className="text-[11px] font-semibold uppercase tracking-widest"
          >
            Afinidad (%)
          </label>
          <input
            id="kan-affinity"
            inputMode="numeric"
            value={affinity}
            onChange={(e) => setAffinity(e.target.value.replace(/[^0-9]/g, ""))}
            placeholder="0–100"
            className="mt-2 min-h-11 w-full border-b border-black bg-transparent pb-1 text-sm tabular-nums outline-none focus:ring-2 focus:ring-black dark:border-[#333] dark:focus:ring-[#f5f5f5]"
          />
        </Field>
        <Field className="col-span-12 bg-white p-4 dark:bg-neutral-900">
          <label
            htmlFor="kan-notas"
            className="text-[11px] font-semibold uppercase tracking-widest"
          >
            Notas
          </label>
          <input
            id="kan-notas"
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            placeholder="Contacto, fecha, recordatorio…"
            className="mt-2 min-h-11 w-full border-b border-black bg-transparent pb-1 text-sm outline-none focus:ring-2 focus:ring-black dark:border-[#333] dark:focus:ring-[#f5f5f5]"
          />
        </Field>
        <div className="col-span-12 flex items-center gap-6 bg-white p-4 dark:bg-neutral-900">
          <button
            type="submit"
            className="bg-black px-8 py-3 text-sm font-semibold uppercase tracking-widest text-white transition-colors hover:bg-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 active:translate-y-px dark:bg-[#f5f5f5] dark:text-[#0a0a0a]"
          >
             Añadir a postulaciones →
          </button>
          {error && <p role="alert" className="text-sm font-medium text-[#e30613]">{error}</p>}
        </div>
      </form>

      {!hydrated ? (
           <p role="status" className="mt-12 text-sm text-neutral-500 dark:text-neutral-400">Cargando tus postulaciones…</p>
      ) : items.length === 0 ? (
        <p className="mt-12 max-w-xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          Aún no tienes ofertas en seguimiento. Añade una arriba o pulsa{" "}
          <span className="font-semibold uppercase tracking-wide">Seguir</span> en{" "}
          <Link href="/vacantes" className="font-semibold text-[#e30613] underline">
            Buscar vacantes
          </Link>{" "}
          para guardar las que te interesen.
        </p>
      ) : (
        <div className="mt-12 grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {KANBAN_STATUS_ORDER.map((status) => (
            <Column
              key={status}
              status={status}
              items={items.filter((it) => it.status === status)}
              onSlide={onSlide}
              onRemove={onRemove}
              onUpdateNotas={onUpdateNotas}
              onSetAtsScore={onSetAtsScore}
              dragId={dragId}
              dragOver={dragOverStatus === status}
              onDragStartCard={setDragId}
              onDragEndCard={() => {
                setDragId(null);
                setDragOverStatus(null);
              }}
              onDragOverCol={(e) => {
                e.preventDefault();
                setDragOverStatus(status);
              }}
              onDragLeaveCol={() => setDragOverStatus(null)}
              onDropCol={(id) => {
                onMoveTo(id, status);
                setDragId(null);
                setDragOverStatus(null);
              }}
            />
          ))}
        </div>
      )}

      {hydrated && items.length > 0 && (
        <div className="mt-6 flex items-center justify-between gap-4">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
            {items.length} {items.length === 1 ? "oferta seguida" : "ofertas seguidas"} · solo en
            este navegador
          </p>
          <button
            type="button"
            onClick={() => {
              if (
                typeof window !== "undefined" &&
                window.confirm("¿Vaciar el seguimiento? No se puede deshacer.")
              ) {
                onReset();
              }
            }}
            className="min-h-11 border border-black px-3 py-1 text-[11px] font-semibold uppercase tracking-widest transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"
          >
             Vaciar seguimiento
          </button>
        </div>
      )}
    </section>
  );
}

function Field({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={className}>{children}</div>;
}

type ColumnProps = {
  status: KanbanStatus;
  items: KanbanItem[];
  onSlide: SlideHandler;
  onRemove: (id: string) => void;
  onUpdateNotas: (id: string, notas: string) => void;
  onSetAtsScore: (id: string, score: number) => void;
  dragId: string | null;
  dragOver: boolean;
  onDragStartCard: (id: string) => void;
  onDragEndCard: () => void;
  onDragOverCol: (e: React.DragEvent) => void;
  onDragLeaveCol: () => void;
  onDropCol: (id: string) => void;
};

function Column({
  status,
  items,
  onSlide,
  onRemove,
  onUpdateNotas,
  onSetAtsScore,
  dragId,
  dragOver,
  onDragStartCard,
  onDragEndCard,
  onDragOverCol,
  onDragLeaveCol,
  onDropCol,
}: ColumnProps) {
  return (
    <div
      onDragOver={onDragOverCol}
      onDragLeave={onDragLeaveCol}
      onDrop={(e) => {
        e.preventDefault();
        const id = e.dataTransfer.getData("text/plain");
        if (id) onDropCol(id);
      }}
      className={`border border-black bg-white p-4 transition-colors dark:border-[#333] dark:bg-neutral-900 ${
        dragOver ? "outline outline-2 outline-[#e30613]" : ""
      }`}
    >
      <header className="flex items-baseline justify-between border-b border-black pb-2 dark:border-[#333]">
        <h3 className="text-[11px] font-semibold uppercase tracking-widest">
          {STATUS_LABELS[status]}
        </h3>
        <span className="text-sm font-bold tabular-nums">{items.length}</span>
      </header>
      {items.length === 0 ? (
        <div className="mt-3 flex h-24 flex-col items-center justify-center gap-1 border border-dashed border-neutral-400 p-3 text-[11px] uppercase tracking-widest text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
          Suelta ofertas aquí
        </div>
      ) : (
        <ul className="mt-3 space-y-3">
          {items.map((it) => (
            <Card
              key={it.id}
              item={it}
              onSlide={onSlide}
              onRemove={onRemove}
              onUpdateNotas={onUpdateNotas}
              onSetAtsScore={onSetAtsScore}
              draggable={true}
              onDragStartCard={() => {
                onDragStartCard(it.id);
              }}
              onDragEndCard={onDragEndCard}
              isDragging={dragId === it.id}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function Card({
  item,
  onSlide,
  onRemove,
  onUpdateNotas,
  onSetAtsScore,
  draggable,
  onDragStartCard,
  onDragEndCard,
  isDragging,
}: {
  item: KanbanItem;
  onSlide: SlideHandler;
  onRemove: (id: string) => void;
  onUpdateNotas: (id: string, notas: string) => void;
  onSetAtsScore: (id: string, score: number) => void;
  draggable: boolean;
  onDragStartCard: () => void;
  onDragEndCard: () => void;
  isDragging: boolean;
}) {
  const [editingNotas, setEditingNotas] = useState(item.notas ?? "");
  const [scoreDraft, setScoreDraft] = useState(item.atsScore?.toString() ?? "");
  const [showNotas, setShowNotas] = useState(item.notas !== undefined);
  const [showScoreInput, setShowScoreInput] = useState(item.atsScore !== undefined);
  const prev = prevStatus(item.status);
  const next = nextStatus(item.status);
  const highlight =
    (item.affinity !== undefined && item.affinity >= HIGHLIGHT_THRESHOLD) ||
    (item.atsScore !== undefined && item.atsScore >= HIGHLIGHT_THRESHOLD);

  function commitScore() {
    const n = Number(scoreDraft);
    onSetAtsScore(item.id, scoreDraft === "" ? NaN : n);
  }

  return (
    <li
      draggable={draggable}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", item.id);
        e.dataTransfer.effectAllowed = "move";
        onDragStartCard();
      }}
      onDragEnd={onDragEndCard}
      className={`border border-black border-l-4 border-l-transparent bg-white p-3 dark:border-[#333] dark:bg-neutral-900 ${
        highlight ? "border-l-[#e30613]" : ""
      } ${isDragging ? "opacity-30" : ""} cursor-grab active:cursor-grabbing`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <h4 className="text-sm font-bold tracking-tight">{item.titulo}</h4>
        {item.affinity !== undefined && (
          <span className="shrink-0 text-lg font-bold tabular-nums text-[#e30613]">
            {Math.round(item.affinity)}%
          </span>
        )}
      </div>
      <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">{item.empresa}</p>

      {item.slug && (
        <Link
          href={`/ofertas/${item.slug}`}
          prefetch={false}
          className="mt-2 inline-block text-[11px] font-semibold uppercase tracking-widest text-[#e30613] hover:underline"
        >
          Ver vacante →
        </Link>
      )}

      {item.atsScore !== undefined && (
        <p className="mt-2 text-[11px] uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
          ATS optimizado:{" "}
          <span className="font-bold tabular-nums">{item.atsScore}/100</span>
        </p>
      )}

      {showNotas && (
        <>
          <label htmlFor={`notas-${item.id}`} className="sr-only">
            Notas de {item.titulo}
          </label>
          <textarea
            id={`notas-${item.id}`}
            value={editingNotas}
            onChange={(e) => setEditingNotas(e.target.value)}
            onBlur={() => {
              if (editingNotas.trim() !== (item.notas ?? "")) onUpdateNotas(item.id, editingNotas);
            }}
            rows={2}
            placeholder="Notas…"
            className="mt-3 w-full resize-y border border-black bg-white p-2 text-xs leading-relaxed text-neutral-700 outline-none focus:ring-2 focus:ring-black dark:border-[#333] dark:bg-[#111111] dark:text-neutral-300 dark:focus:ring-[#f5f5f5]"
          />
        </>
      )}

      {!showNotas && (
        <button
          type="button"
          onClick={() => setShowNotas(true)}
          aria-label={`Añadir nota a "${item.titulo}"`}
          className="mt-3 min-h-11 text-[11px] font-semibold uppercase tracking-widest text-neutral-500 hover:text-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 dark:text-neutral-400"
        >
          + Nota
        </button>
      )}

      {showScoreInput && (
        <div className="mt-2">
          <span className="block text-[11px] font-semibold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
            Score ATS optimizado
          </span>
          <div className="mt-1 flex items-end gap-1.5">
            <input
              id={`score-${item.id}`}
              inputMode="numeric"
              value={scoreDraft}
              onChange={(e) => setScoreDraft(e.target.value.replace(/[^0-9]/g, ""))}
              placeholder={item.atsScore?.toString() ?? "0–100"}
              className="min-h-11 w-full flex-1 border border-black bg-white px-3 py-2 text-sm tabular-nums outline-none focus:ring-2 focus:ring-black dark:border-[#333] dark:bg-[#111111] dark:focus:ring-[#f5f5f5]"
            />
            <button
              type="button"
              onClick={commitScore}
              aria-label={`Guardar score ATS optimizado de "${item.titulo}"`}
              className="shrink-0 min-h-11 border border-black px-3 py-1 text-[11px] font-semibold uppercase tracking-widest transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"
            >
              Guardar
            </button>
          </div>
        </div>
      )}

      {!showScoreInput && (
        <button
          type="button"
          onClick={() => setShowScoreInput(true)}
          aria-label={`Puntuar "${item.titulo}" con un score ATS optimizado`}
          className="mt-2 min-h-11 text-[11px] font-semibold uppercase tracking-widest text-neutral-500 hover:text-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 dark:text-neutral-400"
        >
          + Score ATS
        </button>
      )}

      <div className="mt-3 flex items-center gap-1">
        <button
          type="button"
          onClick={() => prev && onSlide(item.id, "prev")}
          disabled={!prev}
          aria-label={`Mover "${item.titulo}" a ${prev ? STATUS_LABELS[prev] : "ninguna"}`}
          className="min-h-11 border border-black px-3 py-1 text-xs font-semibold transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 disabled:opacity-20 dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => next && onSlide(item.id, "next")}
          disabled={!next}
          aria-label={`Mover "${item.titulo}" a ${next ? STATUS_LABELS[next] : "ninguna"}`}
          className="min-h-11 border border-black px-3 py-1 text-xs font-semibold transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 disabled:opacity-20 dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"
        >
          →
        </button>
        {next === null && (
          <span className="ml-1 text-[10px] uppercase tracking-widest opacity-60">final</span>
        )}
        <button
          type="button"
          onClick={() => onRemove(item.id)}
           aria-label={`Eliminar "${item.titulo}" del seguimiento`}
          className="ml-auto min-h-11 border border-black px-3 py-1 text-[11px] font-semibold uppercase tracking-widest transition-colors hover:bg-[#e30613] hover:text-white focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 dark:border-[#333]"
        >
          Quitar
        </button>
      </div>
    </li>
  );
}
