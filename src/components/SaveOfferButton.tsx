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
      className="mt-4 inline-block self-start border border-black px-6 py-3 text-sm font-semibold uppercase tracking-widest transition-colors hover:bg-black hover:text-white disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-black"
    >
      {!hydrated ? "Cargando…" : showSaved ? "En tu embudo ✓" : "Guardar en mi embudo"}
    </button>
  );
}