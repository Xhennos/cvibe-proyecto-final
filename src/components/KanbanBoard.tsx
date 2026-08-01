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

type BoardProps = {
  items: KanbanItem[];
  hydrated: boolean;
  onAdd: (input: TrackInput) => KanbanItem | null;
  onSlide: SlideHandler;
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
      aria-label="Embudo de búsqueda"
      className="mt-24 border-t-2 border-black pt-12"
    >
      <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
        Embudo de búsqueda
      </p>
      <div className="mt-4 grid grid-cols-12 gap-6">
        <div className="col-span-12 md:col-span-8">
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
            Tu tablero de embudo de contratación
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-600">
            Mueve cada oferta por las etapas — Guardado, CV Optimizado, Postulado,
            Entrevista y Rechazado — para no perder el hilo de tus aplicaciones.
            Se guarda solo en este navegador. No requiere cuenta.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-10 grid grid-cols-12 gap-px border border-black bg-black"
        aria-label="Añadir oferta al embudo"
      >
        <Field className="col-span-12 bg-white p-4 md:col-span-4">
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
            className="mt-2 w-full border-b border-black bg-transparent pb-1 text-sm outline-none focus:border-[#e30613]"
          />
        </Field>
        <Field className="col-span-12 bg-white p-4 md:col-span-3">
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
            className="mt-2 w-full border-b border-black bg-transparent pb-1 text-sm outline-none focus:border-[#e30613]"
          />
        </Field>
        <Field className="col-span-12 bg-white p-4 md:col-span-2">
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
            className="mt-2 w-full border-b border-black bg-transparent pb-1 text-sm outline-none focus:border-[#e30613]"
          />
        </Field>
        <Field className="col-span-12 bg-white p-4 md:col-span-3">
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
            className="mt-2 w-full border-b border-black bg-transparent pb-1 text-sm tabular-nums outline-none focus:border-[#e30613]"
          />
        </Field>
        <Field className="col-span-12 bg-white p-4">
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
            className="mt-2 w-full border-b border-black bg-transparent pb-1 text-sm outline-none focus:border-[#e30613]"
          />
        </Field>
        <div className="col-span-12 flex items-center gap-6 bg-white p-4">
          <button
            type="submit"
            className="bg-black px-8 py-3 text-sm font-semibold uppercase tracking-widest text-white transition-colors hover:bg-[#e30613]"
          >
            Añadir al embudo →
          </button>
          {error && <p className="text-sm font-medium text-[#e30613]">{error}</p>}
        </div>
      </form>

      {!hydrated ? (
        <p className="mt-12 text-sm text-neutral-500">Cargando tu embudo…</p>
      ) : items.length === 0 ? (
        <p className="mt-12 max-w-xl text-sm leading-relaxed text-neutral-600">
          Aún no tienes ofertas en seguimiento. Añade una arriba o pulsa{" "}
          <span className="font-semibold uppercase tracking-wide">Seguir</span> en las vacantes
          afines que encuentres más abajo.
        </p>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-px border border-black bg-black sm:grid-cols-2 lg:grid-cols-5">
          {KANBAN_STATUS_ORDER.map((status) => (
            <Column
              key={status}
              status={status}
              items={items.filter((it) => it.status === status)}
              onSlide={onSlide}
              onRemove={onRemove}
              onUpdateNotas={onUpdateNotas}
              onSetAtsScore={onSetAtsScore}
            />
          ))}
        </div>
      )}

      {hydrated && items.length > 0 && (
        <div className="mt-6 flex items-center justify-between gap-4">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-500">
            {items.length} {items.length === 1 ? "oferta seguida" : "ofertas seguidas"} · solo en
            este navegador
          </p>
          <button
            type="button"
            onClick={() => {
              if (
                typeof window !== "undefined" &&
                window.confirm("¿Vaciar el embudo? No se puede deshacer.")
              ) {
                onReset();
              }
            }}
            className="border border-black px-3 py-1 text-[11px] font-semibold uppercase tracking-widest transition-colors hover:bg-black hover:text-white"
          >
            Vaciar embudo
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
};

function Column({
  status,
  items,
  onSlide,
  onRemove,
  onUpdateNotas,
  onSetAtsScore,
}: ColumnProps) {
  return (
    <div className="bg-white p-4">
      <header className="flex items-baseline justify-between border-b border-black pb-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-widest">
          {STATUS_LABELS[status]}
        </h3>
        <span className="text-sm font-bold tabular-nums">{items.length}</span>
      </header>
      {items.length === 0 ? (
        <p className="mt-3 text-xs text-neutral-300">—</p>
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
}: {
  item: KanbanItem;
  onSlide: SlideHandler;
  onRemove: (id: string) => void;
  onUpdateNotas: (id: string, notas: string) => void;
  onSetAtsScore: (id: string, score: number) => void;
}) {
  const [editingNotas, setEditingNotas] = useState(item.notas ?? "");
  const [scoreDraft, setScoreDraft] = useState(item.atsScore?.toString() ?? "");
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
    <li className={`border border-black p-3 ${highlight ? "bg-[#e30613] text-white" : "bg-white"}`}>
      <div className="flex items-baseline justify-between gap-2">
        <h4 className="text-sm font-bold tracking-tight">{item.titulo}</h4>
        {item.affinity !== undefined && (
          <span className="shrink-0 text-lg font-bold tabular-nums">
            {Math.round(item.affinity)}%
          </span>
        )}
      </div>
      <p className={`mt-0.5 text-xs ${highlight ? "text-white/80" : "text-neutral-600"}`}>
        {item.empresa}
      </p>

      {item.slug && (
        <Link
          href={`/ofertas/${item.slug}`}
          prefetch={false}
          className={`mt-2 inline-block text-[11px] font-semibold uppercase tracking-widest ${
            highlight ? "underline" : "text-[#e30613] hover:underline"
          }`}
        >
          Ver vacante →
        </Link>
      )}

      {item.atsScore !== undefined && (
        <p className={`mt-2 text-[11px] uppercase tracking-widest ${highlight ? "text-white" : "text-neutral-500"}`}>
          ATS optimizado:{" "}
          <span className="font-bold tabular-nums">{item.atsScore}/100</span>
        </p>
      )}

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
        className="mt-3 w-full resize-y border border-black bg-white p-2 text-xs leading-relaxed text-neutral-700 outline-none focus:border-[#e30613]"
      />

      <label
        htmlFor={`score-${item.id}`}
        className={`mt-2 block text-[10px] font-semibold uppercase tracking-widest ${
          highlight ? "text-white" : "text-neutral-500"
        }`}
      >
        Score ATS optimizado
        <input
          id={`score-${item.id}`}
          inputMode="numeric"
          value={scoreDraft}
          onChange={(e) => setScoreDraft(e.target.value.replace(/[^0-9]/g, ""))}
          placeholder={item.atsScore?.toString() ?? "0–100"}
          className="mt-1 block w-full border-b border-black bg-transparent pb-0.5 text-sm tabular-nums outline-none focus:border-[#e30613]"
        />
      </label>

      <div className="mt-3 flex items-center gap-1">
        <button
          type="button"
          onClick={() => prev && onSlide(item.id, "prev")}
          disabled={!prev}
          aria-label={`Mover "${item.titulo}" a ${prev ? STATUS_LABELS[prev] : "ninguna"}`}
          className="border border-black px-2 py-1 text-xs font-semibold transition-colors hover:bg-black hover:text-white disabled:opacity-20"
        >
          ←
        </button>
        <button
          type="button"
          onClick={commitScore}
          aria-label="Guardar score ATS optimizado"
          className="border border-black px-2 py-1 text-[10px] font-semibold uppercase tracking-wide transition-colors hover:bg-black hover:text-white"
        >
          Guardar
        </button>
        <button
          type="button"
          onClick={() => next && onSlide(item.id, "next")}
          disabled={!next}
          aria-label={`Mover "${item.titulo}" a ${next ? STATUS_LABELS[next] : "ninguna"}`}
          className="border border-black px-2 py-1 text-xs font-semibold transition-colors hover:bg-black hover:text-white disabled:opacity-20"
        >
          →
        </button>
        {next === null && (
          <span className="ml-1 text-[10px] uppercase tracking-widest opacity-60">final</span>
        )}
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          aria-label={`Eliminar "${item.titulo}" del embudo`}
          className="ml-auto border border-black px-2 py-1 text-[10px] font-semibold uppercase tracking-wide transition-colors hover:bg-[#e30613] hover:text-white"
        >
          Quitar
        </button>
      </div>
    </li>
  );
}