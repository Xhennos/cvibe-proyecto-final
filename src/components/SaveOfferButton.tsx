"use client";

import { useState } from "react";
import { useKanban } from "@/hooks/useKanban";

export default function SaveOfferButton({
  titulo,
  empresa,
  slug,
}: {
  titulo: string;
  empresa: string;
  slug: string;
}) {
  const { items, addItem, hydrated } = useKanban();
  const [justSaved, setJustSaved] = useState(false);

  const alreadyTracked = items.some((it) => it.slug === slug);
  const showSaved = justSaved || alreadyTracked;

  function handleClick() {
    const item = addItem({ titulo, empresa, slug });
    if (item) setJustSaved(true);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!hydrated || showSaved}
      aria-live="polite"
      className="mt-3 flex min-h-12 w-full items-center justify-center border border-ui-border bg-surface px-4 py-3 text-center text-sm font-semibold text-content transition-colors hover:border-ui-border-strong hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:cursor-default disabled:opacity-50 disabled:hover:border-ui-border disabled:hover:bg-surface"
    >
      {!hydrated ? "Cargando…" : showSaved ? "En postulaciones ✓" : "Guardar en postulaciones"}
    </button>
  );
}
