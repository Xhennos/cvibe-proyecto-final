"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  KANBAN_KEY,
  type KanbanItem,
  type KanbanStatus,
  type TrackInput,
  isKanbanStatus,
  loadItems,
  makeItem,
  nextStatus,
  prevStatus,
  serializeItems,
} from "@/lib/kanban";

export type KanbanSnapshot = {
  items: KanbanItem[];
  hydrated: boolean;
  addItem: (input: TrackInput) => KanbanItem | null;
  slide: (id: string, dir: "next" | "prev") => void;
  moveTo: (id: string, status: KanbanStatus) => void;
  remove: (id: string) => void;
  updateNotas: (id: string, notas: string) => void;
  setAtsScore: (id: string, score: number) => void;
  reset: () => void;
};

const EMPTY: KanbanItem[] = [];
const listeners = new Set<() => void>();
let cache: KanbanItem[] | null = null;
let cachedRaw: string | null | undefined = undefined;

function invalidate() {
  cache = null;
  cachedRaw = undefined;
}

function notify() {
  invalidate();
  listeners.forEach((l) => l());
}

function getSnapshot(): KanbanItem[] {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(KANBAN_KEY) : null;
    if (raw === cachedRaw && cache) return cache;
    cachedRaw = raw;
    cache = raw ? loadItems(JSON.parse(raw)) : EMPTY;
    return cache;
  } catch {
    return cache ?? EMPTY;
  }
}

function getServerSnapshot(): KanbanItem[] {
  return EMPTY;
}

function subscribe(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === KANBAN_KEY) notify();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function write(items: KanbanItem[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KANBAN_KEY, serializeItems(items));
  } catch {
    // cuota llena o modo privado: el embudo sigue vivo en memoria de este navegador
  }
  notify();
}

function mutate(fn: (prev: KanbanItem[]) => KanbanItem[]) {
  write(fn(getSnapshot()));
}

const noopSubscribe = () => () => {};
const trueSnapshot = () => true;
const falseSnapshot = () => false;

export function useKanban(): KanbanSnapshot {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(noopSubscribe, trueSnapshot, falseSnapshot);

  const addItem = useCallback((input: TrackInput): KanbanItem | null => {
    const item = makeItem(input);
    if (!item) return null;
    mutate((prev) => {
      if (!item.slug) return [item, ...prev];
      const idx = prev.findIndex((it) => it.slug === item.slug);
      if (idx < 0) return [item, ...prev];
      const merged = prev.slice();
      merged[idx] = {
        ...merged[idx],
        titulo: item.titulo,
        empresa: item.empresa,
        url: item.url ?? merged[idx].url,
        affinity: item.affinity ?? merged[idx].affinity,
        updatedAt: item.updatedAt,
      };
      return merged;
    });
    return item;
  }, []);

  const slide = useCallback((id: string, dir: "next" | "prev") => {
    mutate((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it;
        const target = dir === "next" ? nextStatus(it.status) : prevStatus(it.status);
        if (!target) return it;
        return { ...it, status: target, updatedAt: new Date().toISOString() };
      })
    );
  }, []);

  const moveTo = useCallback(
    (id: string, status: KanbanStatus) => {
      if (!isKanbanStatus(status)) return;
      mutate((prev) =>
        prev.map((it) =>
          it.id === id && it.status !== status
            ? { ...it, status, updatedAt: new Date().toISOString() }
            : it
        )
      );
    },
    []
  );

  const remove = useCallback((id: string) => {
    mutate((prev) => prev.filter((it) => it.id !== id));
  }, []);

  const updateNotas = useCallback((id: string, notas: string) => {
    mutate((prev) =>
      prev.map((it) =>
        it.id === id
          ? { ...it, notas: notas.trim() || undefined, updatedAt: new Date().toISOString() }
          : it
      )
    );
  }, []);

  const setAtsScore = useCallback((id: string, score: number) => {
    mutate((prev) =>
      prev.map((it) =>
        it.id === id
          ? {
              ...it,
              atsScore: Number.isFinite(score)
                ? Math.max(0, Math.min(100, Math.round(score)))
                : undefined,
              updatedAt: new Date().toISOString(),
            }
          : it
      )
    );
  }, []);

  const reset = useCallback(() => mutate(() => []), []);

  return {
    items,
    hydrated,
    addItem,
    slide,
    moveTo,
    remove,
    updateNotas,
    setAtsScore,
    reset,
  };
}