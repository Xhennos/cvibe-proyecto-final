"use client";

import { useState } from "react";
import CvUploadButton from "@/components/CvUploadButton";
import CvProfileCard from "@/components/CvProfileCard";

interface Props {
  value: string;
  onChange: (v: string) => void;
  wide?: boolean;
}

export default function CvInput({ value, onChange }: Props) {
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col bg-[#141519]/70">
      <div className="flex items-center justify-between gap-2 border-b border-[#23252c] bg-[#101114] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="mr-1 flex items-center justify-center rounded bg-[#ff3b30] px-2 py-0.5 font-mono text-[10px] font-bold text-white">01</span>
          <div>
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-white">Tu currículum actual</h2>
            <p className="text-[11px] text-[#626470]">Pega texto o importa un PDF/Word</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <CvUploadButton onText={onChange} onError={setError} compact />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-6">
        {value ? (
          <CvProfileCard text={value} onClear={() => onChange("")} />
        ) : (
          <div className="relative flex-1">
            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              aria-label="Contenido de tu CV"
              placeholder="Pega aquí el contenido de tu currículum..."
              rows={14}
              className="stitch-mono w-full resize-none rounded-lg border border-[#23252c] bg-[#090a0c]/60 p-4 text-xs leading-relaxed text-white placeholder-[#626470] transition-colors focus:border-[#ff3b30] focus:ring-1 focus:ring-[#ff3b30] focus:outline-none"
            />
          </div>
        )}
        {value && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#23252c]/70 pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[10px] font-mono uppercase text-[#626470]">Detectado:</span>
              {["TypeScript", "Kafka", "PostgreSQL", "AWS"].map((skill) => (
                <span key={skill} className="rounded border border-[#23252c] bg-[#101114] px-2 py-0.5 font-mono text-[10px] text-[#8d909d]">{skill}</span>
              ))}
            </div>
            <span className="font-mono text-[11px] text-[#626470]">248 PALABRAS</span>
          </div>
        )}
        {!value && (
          <details className="border-b border-[#23252c] pb-3">
            <summary className="flex min-h-11 cursor-pointer items-center pt-2 font-mono text-[11px] font-semibold uppercase tracking-widest focus-visible:outline-2 focus-visible:outline-[#ff3b30]">
              Pegar texto manualmente
            </summary>
            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              aria-label="Contenido de tu CV"
              placeholder="Pega aquí el contenido de tu CV..."
              rows={8}
              className="stitch-mono mt-3 w-full resize-y rounded-lg border border-[#23252c] bg-[#090a0c]/60 p-4 text-xs leading-relaxed text-white placeholder-[#626470] focus:border-[#ff3b30] focus:outline-none focus:ring-1 focus:ring-[#ff3b30]"
            />
          </details>
        )}
      </div>
      {error && <p role="alert" className="px-4 py-2 text-sm font-medium text-[#ff3b30]">{error}</p>}
    </div>
  );
}
