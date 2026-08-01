export type KanbanStatus =
  | "guardado"
  | "optimizado"
  | "postulado"
  | "entrevista"
  | "rechazado";

export const KANBAN_KEY = "atscv:kanban";

export const KANBAN_STATUS_ORDER: readonly KanbanStatus[] = [
  "guardado",
  "optimizado",
  "postulado",
  "entrevista",
  "rechazado",
] as const;

export const STATUS_LABELS: Record<KanbanStatus, string> = {
  guardado: "Guardado",
  optimizado: "CV Optimizado",
  postulado: "Postulado",
  entrevista: "Entrevista",
  rechazado: "Rechazado",
};

const STATUS_SET: ReadonlySet<string> = new Set(KANBAN_STATUS_ORDER);

export type KanbanItem = {
  id: string;
  titulo: string;
  empresa: string;
  slug?: string;
  url?: string;
  affinity?: number;
  atsScore?: number;
  notas?: string;
  status: KanbanStatus;
  addedAt: string;
  updatedAt: string;
};

export type TrackInput = {
  titulo: string;
  empresa: string;
  slug?: string;
  url?: string;
  affinity?: number;
  atsScore?: number;
  notas?: string;
  status?: KanbanStatus;
};

export function isKanbanStatus(value: unknown): value is KanbanStatus {
  return typeof value === "string" && STATUS_SET.has(value);
}

export function statusIndex(status: KanbanStatus): number {
  return KANBAN_STATUS_ORDER.indexOf(status);
}

export function nextStatus(status: KanbanStatus): KanbanStatus | null {
  const i = statusIndex(status);
  if (i < 0 || i >= KANBAN_STATUS_ORDER.length - 1) return null;
  return KANBAN_STATUS_ORDER[i + 1];
}

export function prevStatus(status: KanbanStatus): KanbanStatus | null {
  const i = statusIndex(status);
  if (i <= 0) return null;
  return KANBAN_STATUS_ORDER[i - 1];
}

export function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `k-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function clampAffinity(value: unknown): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  return Math.max(0, Math.min(100, value));
}

function optString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

export function makeItem(input: TrackInput): KanbanItem | null {
  const titulo = input.titulo?.trim();
  const empresa = input.empresa?.trim();
  if (!titulo || !empresa) return null;
  const now = new Date().toISOString();
  return {
    id: makeId(),
    titulo,
    empresa,
    slug: optString(input.slug),
    url: optString(input.url),
    affinity: clampAffinity(input.affinity),
    atsScore: clampAffinity(input.atsScore),
    notas: input.notas?.trim() || undefined,
    status: input.status && isKanbanStatus(input.status) ? input.status : "guardado",
    addedAt: now,
    updatedAt: now,
  };
}

export function normalizeItem(raw: unknown): KanbanItem | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== "string" || !r.id) return null;
  if (typeof r.titulo !== "string" || !r.titulo.trim()) return null;
  if (typeof r.empresa !== "string" || !r.empresa.trim()) return null;
  if (!isKanbanStatus(r.status)) return null;
  const addedAt =
    typeof r.addedAt === "string" && r.addedAt ? r.addedAt : new Date().toISOString();
  const updatedAt =
    typeof r.updatedAt === "string" && r.updatedAt ? r.updatedAt : addedAt;
  return {
    id: r.id,
    titulo: r.titulo,
    empresa: r.empresa,
    slug: optString(r.slug),
    url: optString(r.url),
    affinity: clampAffinity(r.affinity),
    atsScore: clampAffinity(r.atsScore),
    notas: optString(r.notas),
    status: r.status,
    addedAt,
    updatedAt,
  };
}

export function loadItems(parsed: unknown): KanbanItem[] {
  if (!Array.isArray(parsed)) return [];
  const items: KanbanItem[] = [];
  for (const entry of parsed) {
    const item = normalizeItem(entry);
    if (item) items.push(item);
  }
  return items;
}

export function serializeItems(items: KanbanItem[]): string {
  return JSON.stringify(items);
}