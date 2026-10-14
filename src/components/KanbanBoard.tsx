"use client";

import Link from "next/link";
import type { DragEvent, FormEvent } from "react";
import { useRef, useState } from "react";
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
const dateFormatter = new Intl.DateTimeFormat("es", { day: "2-digit", month: "short", year: "numeric" });
const controlClass = "min-h-11 bg-surface-raised px-3 font-mono text-[11px] uppercase tracking-wide text-content transition-colors hover:bg-ui-border";
const fieldClass = "mt-2 min-h-12 w-full border border-ui-border-strong bg-surface-raised px-3 text-sm text-content placeholder:text-content-subtle";

export default function KanbanBoard({
  items, hydrated, onAdd, onSlide, onMoveTo, onRemove, onUpdateNotas, onSetAtsScore, onReset,
}: BoardProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [titulo, setTitulo] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [slug, setSlug] = useState("");
  const [affinity, setAffinity] = useState("");
  const [notas, setNotas] = useState("");
  const [initialStatus, setInitialStatus] = useState<KanbanStatus>("guardado");
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [activeStatus, setActiveStatus] = useState<KanbanStatus>("guardado");
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<KanbanStatus | null>(null);
  const grouped = Object.fromEntries(KANBAN_STATUS_ORDER.map((status) => [status, items.filter((item) => item.status === status)])) as Record<KanbanStatus, KanbanItem[]>;

  function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const item = onAdd({
      titulo, empresa, slug: slug.trim() || undefined,
      affinity: affinity ? Number(affinity) : undefined,
      notas: notas.trim() || undefined, status: initialStatus,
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
    setInitialStatus("guardado");
    setActiveStatus(initialStatus);
    setAnnouncement("Postulación añadida al tablero.");
    dialogRef.current?.close();
  }

  function moveTo(id: string, status: KanbanStatus) {
    onMoveTo(id, status);
    setAnnouncement(`Postulación movida a ${STATUS_LABELS[status]}.`);
  }

  function slide(id: string, direction: "next" | "prev") {
    const item = items.find((entry) => entry.id === id);
    const target = item && (direction === "next" ? nextStatus(item.status) : prevStatus(item.status));
    onSlide(id, direction);
    if (target) setAnnouncement(`Postulación movida a ${STATUS_LABELS[target]}.`);
  }

  function remove(id: string) {
    onRemove(id);
    setAnnouncement("Postulación eliminada del tablero.");
  }

  function resetBoard() {
    if (window.confirm("¿Vaciar el tablero? Esta acción no se puede deshacer.")) {
      onReset();
      setAnnouncement("Tablero vacío.");
    }
  }

  function endDrag() {
    setDragId(null);
    setDragOverStatus(null);
  }

  const actions = { onSlide: slide, onMoveTo: moveTo, onRemove: remove, onUpdateNotas, onSetAtsScore };

  return (
    <section aria-label="Tablero de postulaciones">
      <div className="flex flex-col justify-between gap-6 bg-surface p-5 sm:p-8 xl:flex-row xl:items-end">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-widest text-content-muted">Gestión de candidaturas</p>
          <h1 className="mt-2 text-[28px] font-bold uppercase leading-tight tracking-tight sm:text-[32px]">Seguimiento de tus postulaciones</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-content-muted sm:text-base">
            Organiza tus ofertas en cinco etapas. El tablero se guarda solo en este navegador y no se sincroniza con tu cuenta ni otros dispositivos.
          </p>
        </div>
        <button type="button" disabled={!hydrated} onClick={() => { setError(null); dialogRef.current?.showModal(); }} className="flex min-h-12 shrink-0 items-center justify-center gap-2 bg-accent px-5 text-sm font-semibold uppercase tracking-wide text-on-accent transition-opacity hover:opacity-85 disabled:opacity-50">
          <span aria-hidden="true" className="text-xl">+</span> Agregar postulación
        </button>
      </div>

      <dl aria-label="Resumen por etapa" className="my-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {KANBAN_STATUS_ORDER.map((status, index) => (
          <div key={status} className={`min-w-0 bg-surface-raised p-4 ${index === 4 ? "col-span-2 sm:col-span-1" : ""}`}>
            <dt className={`font-mono text-[11px] uppercase tracking-wide ${status === "entrevista" ? "text-accent" : "text-content-muted"}`}>{STATUS_LABELS[status]}</dt>
            <dd className={`mt-1 font-mono text-xl font-medium tabular-nums ${status === "entrevista" ? "text-accent" : "text-content"}`}>{hydrated ? grouped[status].length : "—"}</dd>
          </div>
        ))}
      </dl>

      {!hydrated ? (
        <p role="status" className="bg-surface px-5 py-12 text-sm text-content-muted">Cargando tus postulaciones…</p>
      ) : (
        <>
          {items.length === 0 && <EmptyState />}
          <label className="mb-3 block lg:hidden">
            <span className="font-mono text-xs uppercase tracking-wide text-content-muted">Ver etapa</span>
            <select value={activeStatus} onChange={(event) => setActiveStatus(event.target.value as KanbanStatus)} className={fieldClass}>
              {KANBAN_STATUS_ORDER.map((status) => <option key={status} value={status}>{STATUS_LABELS[status]} ({grouped[status].length})</option>)}
            </select>
          </label>
          <div className="hidden overflow-x-auto pb-6 lg:block" role="region" aria-label="Columnas de postulaciones, desplazamiento horizontal" tabIndex={0}>
            <div className="grid min-w-[1120px] grid-cols-5 items-start gap-3">
              {KANBAN_STATUS_ORDER.map((status) => (
                <Column key={status} status={status} items={grouped[status]} {...actions} dragId={dragId} dragOver={dragOverStatus === status} onDragStart={setDragId} onDragEnd={endDrag} onDragOver={(event) => { event.preventDefault(); setDragOverStatus(status); }} onDragLeave={() => setDragOverStatus(null)} onDrop={(id) => { moveTo(id, status); endDrag(); }} />
              ))}
            </div>
          </div>
          <div className="lg:hidden">
            <Column key={activeStatus} status={activeStatus} items={grouped[activeStatus]} {...actions} dragId={null} dragOver={false} onDragStart={setDragId} onDragEnd={endDrag} onDragOver={() => {}} onDragLeave={() => {}} onDrop={() => {}} />
          </div>
        </>
      )}

      <div className="mt-6 flex flex-col justify-between gap-5 bg-surface p-5 sm:p-6 lg:flex-row lg:items-center">
        <div className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center bg-surface-raised text-content-muted" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-5"><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v7c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12v7c0 1.7 3.6 3 8 3s8-1.3 8-3v-7" /></svg>
          </span>
          <div>
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wide">Almacenamiento local</h2>
            <p className="mt-1 text-sm leading-relaxed text-content-muted">Las postulaciones se almacenan en este navegador. Si borras sus datos, también se elimina el tablero.</p>
            <p className="mt-2 text-xs leading-relaxed text-content-muted">La afinidad es orientativa; no representa una probabilidad de contratación.</p>
          </div>
        </div>
        <button type="button" onClick={resetBoard} disabled={!hydrated || items.length === 0} className="min-h-11 shrink-0 px-4 font-mono text-xs uppercase tracking-wide text-danger transition-colors hover:bg-surface-raised disabled:opacity-50">Limpiar tablero</button>
      </div>
      <p role="status" aria-live="polite" className="sr-only">{announcement}</p>

      <dialog ref={dialogRef} aria-labelledby="add-application-title" className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto border border-ui-border bg-surface p-5 text-content sm:p-8">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id="add-application-title" className="flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-wide"><span className="size-2 shrink-0 bg-accent" aria-hidden="true" />Nueva postulación</h2>
          <button type="button" onClick={() => dialogRef.current?.close()} aria-label="Cerrar formulario" className={`${controlClass} min-w-11 text-lg`}>×</button>
        </div>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Input label="Empresa *" value={empresa} onChange={setEmpresa} placeholder="Ej. Empresa" required autoFocus />
          <Input label="Título del puesto *" value={titulo} onChange={setTitulo} placeholder="Ej. Analista de datos" required />
          <label><span className="font-mono text-xs uppercase text-content-muted">Etapa inicial</span><select value={initialStatus} onChange={(event) => setInitialStatus(event.target.value as KanbanStatus)} className={fieldClass}>{KANBAN_STATUS_ORDER.map((status) => <option key={status} value={status}>{STATUS_LABELS[status]}</option>)}</select></label>
          <Input label="Afinidad (%) · opcional" value={affinity} onChange={setAffinity} placeholder="0–100" numeric />
          <div className="sm:col-span-2"><Input label="Slug de vacante · opcional" value={slug} onChange={setSlug} placeholder="Identificador de una oferta de CVibe" /><p className="mt-1 text-xs leading-relaxed text-content-muted">El texto que aparece después de /ofertas/ en el enlace.</p></div>
          <label className="sm:col-span-2"><span className="font-mono text-xs uppercase text-content-muted">Notas · opcional</span><textarea value={notas} onChange={(event) => setNotas(event.target.value)} rows={3} placeholder="Contacto, fecha o recordatorio" className={`${fieldClass} py-3`} /></label>
          {error && <p role="alert" className="text-sm text-danger sm:col-span-2">{error}</p>}
          <div className="mt-2 flex flex-wrap justify-end gap-3 sm:col-span-2">
            <button type="button" onClick={() => dialogRef.current?.close()} className={controlClass}>Cancelar</button>
            <button type="submit" className="min-h-12 bg-accent px-5 text-sm font-semibold uppercase tracking-wide text-on-accent hover:opacity-85">Guardar postulación</button>
          </div>
        </form>
      </dialog>
    </section>
  );
}

function Input({ label, value, onChange, placeholder, numeric, required, autoFocus }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; numeric?: boolean; required?: boolean; autoFocus?: boolean }) {
  return <label className="block"><span className="font-mono text-xs uppercase text-content-muted">{label}</span><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} type={numeric ? "number" : "text"} min={numeric ? 0 : undefined} max={numeric ? 100 : undefined} inputMode={numeric ? "numeric" : undefined} required={required} autoFocus={autoFocus} className={fieldClass} /></label>;
}

function EmptyState() {
  return <div className="mb-4 border border-dashed border-ui-border-strong bg-surface px-5 py-8 text-center"><h2 className="text-base font-semibold text-content">Tu próxima oportunidad empieza aquí</h2><p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-content-muted">Agrega una postulación o encuentra una oferta para seguir su progreso.</p><Link href="/vacantes" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">Buscar vacantes <span aria-hidden="true" className="ml-2">→</span></Link></div>;
}

type CardActions = Pick<BoardProps, "onSlide" | "onMoveTo" | "onRemove" | "onUpdateNotas" | "onSetAtsScore">;
type ColumnProps = CardActions & { status: KanbanStatus; items: KanbanItem[]; dragId: string | null; dragOver: boolean; onDragStart: (id: string) => void; onDragEnd: () => void; onDragOver: (event: DragEvent<HTMLDivElement>) => void; onDragLeave: () => void; onDrop: (id: string) => void };

function Column({ status, items, dragId, dragOver, onDragStart, onDragEnd, onDragOver, onDragLeave, onDrop, ...actions }: ColumnProps) {
  const interview = status === "entrevista";
  return (
    <div onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={(event) => { event.preventDefault(); const id = event.dataTransfer.getData("text/plain"); if (id) onDrop(id); }} className={`min-h-64 min-w-0 p-2 lg:min-h-[400px] ${dragOver ? "bg-surface-raised outline-2 outline-accent" : "bg-canvas"}`}>
      <header className="flex min-h-12 items-center justify-between gap-2 bg-surface px-3 py-3">
        <h2 className="flex min-w-0 items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wide"><span aria-hidden="true" className={`size-1.5 shrink-0 ${interview ? "bg-accent" : "bg-content-muted"}`} />{KANBAN_STATUS_ORDER.indexOf(status) + 1}. {STATUS_LABELS[status]}</h2>
        <span className="bg-surface-raised px-2 py-0.5 font-mono text-xs tabular-nums text-content-muted">{items.length}</span>
      </header>
      {items.length === 0 ? <p className="mt-2 border border-dashed border-ui-border px-3 py-8 text-center text-xs text-content-muted">Sin ofertas en esta etapa</p> : (
        <ul className="mt-2 space-y-2">{items.map((item) => <Card key={item.id} item={item} {...actions} isDragging={dragId === item.id} onDragStart={() => onDragStart(item.id)} onDragEnd={onDragEnd} />)}</ul>
      )}
    </div>
  );
}

function Card({ item, onSlide, onMoveTo, onRemove, onUpdateNotas, onSetAtsScore, isDragging, onDragStart, onDragEnd }: CardActions & { item: KanbanItem; isDragging: boolean; onDragStart: () => void; onDragEnd: () => void }) {
  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState(item.notas ?? "");
  const [score, setScore] = useState(item.atsScore?.toString() ?? "");
  const next = nextStatus(item.status);
  const prev = prevStatus(item.status);
  const highlight = (item.affinity ?? 0) >= HIGHLIGHT_THRESHOLD || (item.atsScore ?? 0) >= HIGHLIGHT_THRESHOLD;
  const date = new Date(item.addedAt);

  return (
    <li draggable onDragStart={(event) => { event.dataTransfer.setData("text/plain", item.id); event.dataTransfer.effectAllowed = "move"; onDragStart(); }} onDragEnd={onDragEnd} className={`min-w-0 bg-surface p-4 transition-colors hover:bg-surface-raised ${isDragging ? "opacity-30" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="min-w-0 break-words font-mono text-[11px] uppercase leading-relaxed text-content-muted">{item.empresa}</p>
        {item.affinity !== undefined && <span className={`shrink-0 bg-surface-raised px-1.5 py-1 font-mono text-[10px] ${highlight ? "text-success" : "text-content-muted"}`}>{Math.round(item.affinity)}% afinidad</span>}
      </div>
      <h3 className="mt-2 break-words text-sm font-semibold leading-snug text-content">{item.titulo}</h3>
      <p className="mt-3 font-mono text-[10px] uppercase text-content-muted">Registro: {Number.isNaN(date.getTime()) ? "Sin fecha" : dateFormatter.format(date)}</p>
      {item.atsScore !== undefined && <p className="mt-2 font-mono text-[11px] text-content-muted">Score ATS: <span className={item.atsScore >= HIGHLIGHT_THRESHOLD ? "text-success" : "text-content"}>{item.atsScore}/100</span></p>}
      {item.notas && !notesOpen && <p className="mt-3 whitespace-pre-wrap break-words bg-surface-raised p-2 text-xs leading-relaxed text-content-muted">{item.notas}</p>}
      {item.slug && <Link href={`/ofertas/${item.slug}`} prefetch={false} className="mt-1 inline-flex min-h-11 items-center gap-1 text-xs text-content hover:text-accent">Ver oferta <span aria-hidden="true">↗</span></Link>}
      {notesOpen && <label className="mt-3 block"><span className="text-xs text-content-muted">Notas de {item.titulo}</span><textarea value={notes} onChange={(event) => setNotes(event.target.value)} onBlur={() => onUpdateNotas(item.id, notes)} rows={3} className="mt-2 w-full border border-ui-border-strong bg-canvas p-2 text-sm text-content" /><span className="text-[11px] text-content-muted">Se guardan al salir del campo.</span></label>}
      <div className="mt-3 flex items-center justify-between gap-2 bg-surface-raised px-1">
        <button type="button" aria-expanded={notesOpen} aria-label={`${notesOpen ? "Cerrar" : "Editar"} notas de ${item.titulo}`} onClick={() => { if (!notesOpen) setNotes(item.notas ?? ""); setNotesOpen((open) => !open); }} className="min-h-11 px-2 font-mono text-[10px] uppercase text-content hover:text-accent">{notesOpen ? "Cerrar notas" : "Notas"}</button>
        <div className="flex items-center gap-1">
          {prev && <button type="button" onClick={() => onSlide(item.id, "prev")} aria-label={`Mover ${item.titulo} a ${STATUS_LABELS[prev]}`} className="min-h-11 min-w-11 text-content-muted hover:text-content">←</button>}
          {next && <button type="button" onClick={() => onSlide(item.id, "next")} aria-label={`Mover ${item.titulo} a ${STATUS_LABELS[next]}`} className="min-h-11 min-w-11 text-content hover:text-accent">→</button>}
        </div>
      </div>
      <details className="mt-2">
        <summary className="flex min-h-11 cursor-pointer items-center justify-between font-mono text-[10px] uppercase tracking-wide text-content-muted hover:text-content">Gestionar postulación <span aria-hidden="true">+</span></summary>
        <div className="space-y-3 border-t border-ui-border pt-3">
          <label className="block"><span className="text-xs text-content-muted">Mover a etapa</span><select aria-label={`Etapa de ${item.titulo}`} value={item.status} onChange={(event) => onMoveTo(item.id, event.target.value as KanbanStatus)} className="mt-2 min-h-11 w-full min-w-0 border border-ui-border-strong bg-canvas px-2 text-xs text-content">{KANBAN_STATUS_ORDER.map((status) => <option key={status} value={status}>{STATUS_LABELS[status]}</option>)}</select></label>
          <label className="block"><span className="text-xs text-content-muted">Score ATS (0–100)</span><input aria-label={`Score ATS de ${item.titulo}`} value={score} onChange={(event) => setScore(event.target.value)} type="number" min={0} max={100} inputMode="numeric" className="mt-2 min-h-11 w-full min-w-0 border border-ui-border-strong bg-canvas px-2 text-sm text-content" /></label>
          <button type="button" onClick={() => onSetAtsScore(item.id, score === "" ? NaN : Number(score))} className={`${controlClass} w-full`}>Guardar score</button>
          <button type="button" onClick={() => onRemove(item.id)} aria-label={`Eliminar ${item.titulo} del tablero`} className="min-h-11 w-full text-xs text-danger hover:bg-surface-raised">Eliminar postulación</button>
        </div>
      </details>
    </li>
  );
}
