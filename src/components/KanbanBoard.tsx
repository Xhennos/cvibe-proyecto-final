"use client";

import Link from "next/link";
import type { DragEvent, FormEvent } from "react";
import { useState } from "react";
import {
  KANBAN_STATUS_ORDER,
  nextStatus,
  prevStatus,
  STATUS_LABELS,
  type KanbanItem,
  type KanbanStatus,
  type TrackInput,
} from "@/lib/kanban";

type BoardProps = {
  items: KanbanItem[];
  hydrated: boolean;
  onAdd: (input: TrackInput) => KanbanItem | null;
  onSlide: (id: string, dir: "next" | "prev") => void;
  onMoveTo: (id: string, status: KanbanStatus) => void;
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
  const [formOpen, setFormOpen] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [slug, setSlug] = useState("");
  const [affinity, setAffinity] = useState("");
  const [notas, setNotas] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [activeStatus, setActiveStatus] = useState<KanbanStatus>(KANBAN_STATUS_ORDER[0]);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<KanbanStatus | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const item = onAdd({
      titulo,
      empresa,
      slug: slug.trim() || undefined,
      affinity: affinity ? Number(affinity) : undefined,
      notas: notas.trim() || undefined,
    });
    if (!item) {
      setError("Indica el título y la empresa.");
      return;
    }
    setTitulo("");
    setEmpresa("");
    setSlug("");
    setAffinity("");
    setNotas("");
    setFormOpen(false);
  }

  function resetBoard() {
    if (window.confirm("¿Vaciar el tablero? Esta acción no se puede deshacer.")) onReset();
  }

  return (
    <section aria-label="Tablero de postulaciones" className="px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
      <div className="flex flex-col gap-3 border border-ui-border bg-surface p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-content-muted">
          {hydrated ? `${items.length} ofertas en seguimiento` : "Cargando postulaciones"}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => setFormOpen((open) => !open)} className="min-h-11 flex-1 bg-content px-4 font-mono text-[10px] font-bold uppercase tracking-widest text-on-accent transition-colors hover:bg-accent sm:flex-none">
            {formOpen ? "Cerrar" : "+ Agregar postulación"}
          </button>
          {items.length > 0 && <button type="button" onClick={resetBoard} className="min-h-11 border border-ui-border-strong bg-surface px-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-content transition-colors hover:bg-accent hover:text-on-accent">Vaciar</button>}
        </div>
      </div>

      {formOpen && (
        <form onSubmit={submit} className="mt-3 grid gap-px border border-ui-border bg-ui-border sm:grid-cols-2 lg:grid-cols-4" aria-label="Añadir postulación">
          <Input label="Título *" value={titulo} onChange={setTitulo} placeholder="Ej. Analista de datos" />
          <Input label="Empresa *" value={empresa} onChange={setEmpresa} placeholder="Ej. Empresa" />
          <Input label="Slug de vacante" value={slug} onChange={setSlug} placeholder="ver-vacante" />
          <Input label="Afinidad (%)" value={affinity} onChange={(value) => setAffinity(value.replace(/[^0-9]/g, ""))} placeholder="0-100" inputMode="numeric" />
          <label className="bg-surface p-3 sm:col-span-2 lg:col-span-3">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-content-muted">Notas</span>
            <input value={notas} onChange={(event) => setNotas(event.target.value)} placeholder="Contacto, fecha o recordatorio" className="mt-2 min-h-10 w-full border-b border-ui-border bg-transparent pb-1 text-sm text-content outline-none placeholder:text-content-subtle focus:border-accent" />
          </label>
          <div className="flex items-end gap-3 bg-surface p-3">
            <button type="submit" className="min-h-10 w-full bg-accent px-3 font-mono text-[10px] font-bold uppercase tracking-widest text-on-accent transition-colors hover:bg-content">Guardar</button>
          </div>
          {error && <p role="alert" className="bg-surface px-3 pb-3 font-mono text-xs text-danger sm:col-span-2 lg:col-span-4">{error}</p>}
        </form>
      )}

      {!hydrated ? <p role="status" className="py-12 text-sm text-content-muted">Cargando tus postulaciones...</p> : items.length === 0 ? <EmptyState /> : <>
        <div className="mt-5 flex gap-1 overflow-x-auto pb-2 lg:hidden">
          {KANBAN_STATUS_ORDER.map((status) => <button key={status} type="button" aria-pressed={activeStatus === status} onClick={() => setActiveStatus(status)} className={`min-h-11 shrink-0 border px-3 text-sm font-semibold ${activeStatus === status ? "border-content bg-content text-canvas" : "border-ui-border bg-surface text-content-muted"}`}>{STATUS_LABELS[status]} <span className="ml-1 tabular-nums">{items.filter((item) => item.status === status).length}</span></button>)}
        </div>
        <div className="hidden overflow-x-auto lg:block" role="region" aria-label="Columnas de postulaciones, desplazamiento horizontal" tabIndex={0}>
        <div className="mt-3 hidden min-w-[1100px] grid-cols-5 border border-ui-border-strong bg-ui-border lg:grid">
          {KANBAN_STATUS_ORDER.map((status) => <Column key={status} status={status} items={items.filter((item) => item.status === status)} onSlide={onSlide} onMoveTo={onMoveTo} onRemove={onRemove} onUpdateNotas={onUpdateNotas} onSetAtsScore={onSetAtsScore} dragId={dragId} dragOver={dragOverStatus === status} onDragStart={setDragId} onDragEnd={() => { setDragId(null); setDragOverStatus(null); }} onDragOver={(event) => { event.preventDefault(); setDragOverStatus(status); }} onDragLeave={() => setDragOverStatus(null)} onDrop={(id) => { onMoveTo(id, status); setDragId(null); setDragOverStatus(null); }} />)}
        </div>
        </div>
        <div className="mt-3 lg:hidden"><Column status={activeStatus} items={items.filter((item) => item.status === activeStatus)} onSlide={onSlide} onMoveTo={onMoveTo} onRemove={onRemove} onUpdateNotas={onUpdateNotas} onSetAtsScore={onSetAtsScore} dragId={dragId} dragOver={false} onDragStart={setDragId} onDragEnd={() => setDragId(null)} onDragOver={() => {}} onDragLeave={() => {}} onDrop={() => {}} /></div>
      </>}
      <p className="mt-5 text-center font-mono text-[10px] uppercase tracking-widest text-content-subtle">{hydrated ? `${items.length} ${items.length === 1 ? "oferta seguida" : "ofertas seguidas"}` : ""} · solo en este navegador</p>
    </section>
  );
}

function Input({ label, value, onChange, placeholder, inputMode }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; inputMode?: "numeric" }) {
  return <label className="bg-surface p-3"><span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-content-muted">{label}</span><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} inputMode={inputMode} className="mt-2 min-h-10 w-full border-b border-ui-border bg-transparent pb-1 text-sm text-content outline-none placeholder:text-content-subtle focus:border-accent" /></label>;
}

function EmptyState() {
  return <div className="mt-5 border border-dashed border-ui-border-strong bg-surface px-5 py-12 text-center"><p className="font-mono text-xs font-semibold uppercase tracking-widest text-content">Sin ofertas en seguimiento</p><p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-content-muted">Añade una postulación o usa <Link href="/vacantes" className="text-accent underline">Buscar vacantes</Link> para seguir una oferta.</p></div>;
}

type ColumnProps = Omit<BoardProps, "items" | "hydrated" | "onAdd" | "onReset"> & { status: KanbanStatus; items: KanbanItem[]; dragId: string | null; dragOver: boolean; onDragStart: (id: string) => void; onDragEnd: () => void; onDragOver: (event: DragEvent<HTMLDivElement>) => void; onDragLeave: () => void; onDrop: (id: string) => void };

function Column({ status, items, onSlide, onMoveTo, onRemove, onUpdateNotas, onSetAtsScore, dragId, dragOver, onDragStart, onDragEnd, onDragOver, onDragLeave, onDrop }: ColumnProps) {
  const interview = status === "entrevista";
  return <div onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={(event) => { event.preventDefault(); const id = event.dataTransfer.getData("text/plain"); if (id) onDrop(id); }} className={`min-h-96 p-2 ${dragOver ? "bg-surface-raised" : "bg-canvas"}`}><header className={`flex items-center justify-between border-b px-2 py-3 ${interview ? "border-accent bg-surface-raised" : "border-ui-border-strong bg-surface"}`}><h2 className={`font-mono text-[10px] font-bold uppercase tracking-wider ${interview ? "text-accent" : "text-content"}`}>{String(KANBAN_STATUS_ORDER.indexOf(status) + 1).padStart(2, "0")}. {STATUS_LABELS[status]}</h2><span className={`border px-1.5 py-0.5 font-mono text-[10px] ${interview ? "border-accent bg-accent text-on-accent" : "border-ui-border-strong bg-surface-raised text-content"}`}>{items.length.toString().padStart(2, "0")}</span></header>{items.length === 0 ? <p className="m-2 border border-dashed border-ui-border p-5 text-center font-mono text-[10px] uppercase tracking-wider text-content-subtle">Sin ofertas en esta etapa</p> : <ul className="space-y-2 p-2">{items.map((item) => <Card key={item.id} item={item} onSlide={onSlide} onMoveTo={onMoveTo} onRemove={onRemove} onUpdateNotas={onUpdateNotas} onSetAtsScore={onSetAtsScore} isDragging={dragId === item.id} onDragStart={() => onDragStart(item.id)} onDragEnd={onDragEnd} />)}</ul>}</div>;
}

function Card({ item, onSlide, onMoveTo, onRemove, onUpdateNotas, onSetAtsScore, isDragging, onDragStart, onDragEnd }: { item: KanbanItem; onSlide: BoardProps["onSlide"]; onMoveTo: BoardProps["onMoveTo"]; onRemove: BoardProps["onRemove"]; onUpdateNotas: BoardProps["onUpdateNotas"]; onSetAtsScore: BoardProps["onSetAtsScore"]; isDragging: boolean; onDragStart: () => void; onDragEnd: () => void }) {
  const [notesOpen, setNotesOpen] = useState(item.notas !== undefined);
  const [scoreOpen, setScoreOpen] = useState(item.atsScore !== undefined);
  const [notes, setNotes] = useState(item.notas ?? "");
  const [score, setScore] = useState(item.atsScore?.toString() ?? "");
  const next = nextStatus(item.status);
  const prev = prevStatus(item.status);
  const highlight = (item.affinity ?? 0) >= HIGHLIGHT_THRESHOLD || (item.atsScore ?? 0) >= HIGHLIGHT_THRESHOLD;

  return <li draggable onDragStart={(event) => { event.dataTransfer.setData("text/plain", item.id); event.dataTransfer.effectAllowed = "move"; onDragStart(); }} onDragEnd={onDragEnd} className={`border bg-surface p-3 ${highlight ? "border-accent" : "border-ui-border-strong"} ${isDragging ? "opacity-30" : ""}`}><div className="flex items-start justify-between gap-2"><p className="font-mono text-[9px] uppercase tracking-wider text-content-subtle">Etapa {String(KANBAN_STATUS_ORDER.indexOf(item.status) + 1).padStart(2, "0")}</p>{item.affinity !== undefined && <span className={`border px-1.5 py-0.5 font-mono text-[10px] font-bold ${highlight ? "border-accent bg-accent text-on-accent" : "border-ui-border-strong bg-surface-raised text-content"}`}>MATCH {Math.round(item.affinity)}%</span>}</div><h3 className="mt-2 text-sm font-bold leading-tight text-content">{item.titulo}</h3><p className="mt-1 text-xs text-content-muted">{item.empresa}</p>{item.slug && <Link href={`/ofertas/${item.slug}`} prefetch={false} className="mt-2 inline-block font-mono text-[10px] uppercase tracking-wider text-accent hover:underline">Ver vacante</Link>}{notesOpen && <textarea value={notes} onChange={(event) => setNotes(event.target.value)} onBlur={() => onUpdateNotas(item.id, notes)} rows={2} placeholder="Notas" className="mt-3 w-full border border-ui-border bg-canvas p-2 text-xs text-content outline-none placeholder:text-content-subtle focus:border-accent" />}{scoreOpen && <div className="mt-2 flex gap-1"><input value={score} onChange={(event) => setScore(event.target.value.replace(/[^0-9]/g, ""))} inputMode="numeric" placeholder="Score ATS" className="min-h-9 min-w-0 flex-1 border border-ui-border bg-canvas px-2 font-mono text-xs text-content outline-none placeholder:text-content-subtle focus:border-accent" /><button type="button" onClick={() => onSetAtsScore(item.id, score === "" ? NaN : Number(score))} className="border border-ui-border-strong px-2 font-mono text-[9px] uppercase text-content transition-colors hover:bg-content hover:text-on-accent">Guardar</button></div>}<div className="mt-3 grid grid-cols-2 gap-1 border-t border-ui-border pt-2"><button type="button" onClick={() => setNotesOpen((open) => !open)} className="min-h-9 border border-ui-border-strong px-2 font-mono text-[9px] uppercase text-content transition-colors hover:bg-surface-raised">{notesOpen ? "Ocultar notas" : "Notas"}</button><button type="button" onClick={() => setScoreOpen((open) => !open)} className="min-h-9 border border-ui-border-strong px-2 font-mono text-[9px] uppercase text-content transition-colors hover:bg-surface-raised">{scoreOpen ? "Ocultar score" : "Score ATS"}</button>{prev && <button type="button" onClick={() => onSlide(item.id, "prev")} className="min-h-9 border border-ui-border px-2 font-mono text-[9px] uppercase text-content-muted transition-colors hover:border-ui-border-strong hover:text-content">Anterior</button>}{next && <button type="button" onClick={() => onSlide(item.id, "next")} className="min-h-9 bg-content px-2 font-mono text-[9px] uppercase text-on-accent transition-colors hover:bg-accent">Siguiente</button>}{!next && <button type="button" onClick={() => onMoveTo(item.id, KANBAN_STATUS_ORDER[0])} className="min-h-9 border border-ui-border px-2 font-mono text-[9px] uppercase text-content-muted transition-colors hover:border-ui-border-strong hover:text-content">Reabrir</button>}</div><button type="button" onClick={() => onRemove(item.id)} className="mt-2 font-mono text-[9px] uppercase tracking-wider text-content-muted underline transition-colors hover:text-danger">Eliminar</button></li>;
}
