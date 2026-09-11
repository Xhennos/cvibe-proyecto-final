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
      className="mt-4 inline-block self-start border border-black px-8 py-3 text-sm font-semibold uppercase tracking-widest transition-colors hover:bg-black hover:text-white disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-black dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a] dark:disabled:hover:bg-transparent dark:disabled:hover:text-[#f5f5f5]"
    >
      {!hydrated ? "Cargando…" : showSaved ? "En postulaciones ✓" : "Guardar en postulaciones"}
    </button>
  );
}
