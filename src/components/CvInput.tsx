"use client";

import { useState } from "react";
import PdfUploadButton from "@/components/PdfUploadButton";

interface Props {
  value: string;
  onChange: (v: string) => void;
  wide?: boolean;
}

export default function CvInput({ value, onChange, wide }: Props) {
  const [error, setError] = useState<string | null>(null);

  return (
    <div className={wide ? "col-span-12 flex flex-col gap-3" : "col-span-12 md:col-span-7 flex flex-col gap-3"}>
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-[11px] font-semibold uppercase tracking-widest">
          01 — Tu CV
        </span>
        <PdfUploadButton
          onText={onChange}
          onError={setError}
          className="min-h-11 border border-black px-3 py-1 text-[11px] font-semibold uppercase tracking-widest transition-colors hover:bg-black hover:text-white focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:opacity-30 dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a] dark:focus-visible:ring-[#f5f5f5] dark:focus-visible:ring-offset-[#0a0a0a]"
        />
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Contenido de tu CV"
        placeholder="Pega aquí el contenido de tu CV o súbelo en PDF…"
        rows={14}
        className="border border-black bg-white p-4 text-sm leading-relaxed placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-black resize-y dark:border-[#333] dark:bg-[#111111] dark:placeholder-neutral-500 dark:focus:ring-[#f5f5f5]"
      />
      {error && <p role="status" aria-live="polite" className="text-sm font-medium text-[#e30613]">{error}</p>}
    </div>
  );
}