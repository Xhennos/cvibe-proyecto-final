"use client";

import { useState } from "react";
import CvUploadButton from "@/components/CvUploadButton";
import CvProfileCard from "@/components/CvProfileCard";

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
        <CvUploadButton
          onText={onChange}
          onError={setError}
          compact
        />
      </div>
      {value ? (
        <CvProfileCard text={value} onClear={() => onChange("")} />
      ) : (
        <p className="border border-dashed border-black p-6 text-sm text-neutral-600 dark:border-[#737373] dark:text-neutral-400">
          Sube tu CV para crear tu perfil. También puedes pegar el texto manualmente.
        </p>
      )}
      <details className="border-b border-black pb-3 dark:border-[#737373]">
        <summary className="flex min-h-11 cursor-pointer items-center pt-2 text-[11px] font-semibold uppercase tracking-widest focus-visible:outline-2 focus-visible:outline-[#e30613]">
          {value ? "Editar texto del CV" : "Pegar texto manualmente"}
        </summary>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Contenido de tu CV"
          placeholder="Pega aquí el contenido de tu CV…"
          rows={8}
          className="mt-3 w-full resize-y border border-black bg-white p-4 text-sm leading-relaxed placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-black dark:border-[#737373] dark:bg-[#111111] dark:placeholder-neutral-500 dark:focus:ring-[#f5f5f5]"
        />
      </details>
      {error && <p role="alert" className="text-sm font-medium text-[#e30613]">{error}</p>}
    </div>
  );
}
