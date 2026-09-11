"use client";

import { useState } from "react";
import { TailoredCv } from "@/lib/types";

export default function PdfButton({
  cv,
  sourceText = "",
  locked,
  invert = false,
}: {
    cv: TailoredCv;
    sourceText?: string;
  locked?: boolean;
  invert?: boolean;
}) {
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (locked) {
    return (
      <div className="flex flex-col gap-3">
        <button
          disabled
          className="cursor-not-allowed border border-neutral-500 px-8 py-3 text-sm font-semibold uppercase tracking-widest text-neutral-500 dark:text-neutral-400"
        >
          Descargar PDF ↓ (bloqueado)
        </button>
        <p className={`text-sm ${invert ? "text-neutral-400 dark:text-neutral-600" : "text-neutral-600 dark:text-neutral-400"}`}>
          El PDF se desbloquea al comprar cualquier plan.{" "}
          <a href="/planes" className={`font-semibold underline ${invert ? "text-[#ff5a52]" : "text-[#b0000a] dark:text-[#ff3b30]"}`}>
            Ver planes →
          </a>
        </p>
      </div>
    );
  }

  async function handleDownload() {
    setGenerating(true);
    setError(null);
    try {
      const [{ pdf }, { default: CvPdf }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("./CvPdf"),
      ]);
       const blob = await pdf(<CvPdf cv={cv} sourceText={sourceText} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "cv-optimizado.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("No se pudo generar el PDF en tu dispositivo; copia el texto desde la vista previa.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <button
        onClick={handleDownload}
        disabled={generating}
        aria-busy={generating}
        className={`px-8 py-3 text-sm font-semibold uppercase tracking-widest transition-colors focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 disabled:opacity-30 enabled:active:translate-y-px ${
          invert
            ? "bg-white text-black enabled:hover:bg-[#e30613] enabled:hover:text-white dark:bg-black dark:text-[#f5f5f5]"
            : "bg-black text-white enabled:hover:bg-[#e30613] dark:bg-[#f5f5f5] dark:text-[#0a0a0a]"
        }`}
      >
          {generating ? (
          <span role="status" className="inline-flex items-center gap-2">
            <svg
              className="size-4 motion-safe:animate-spin"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" className="opacity-25" />
              <path d="M21 12a9 9 0 0 0-9-9" />
            </svg>
            Generando PDF…
          </span>
        ) : (
          "Descargar PDF ↓"
        )}
      </button>
      {error && (
        <p role="alert" className="text-sm font-medium text-[#e30613]">
          {error}
        </p>
      )}
    </div>
  );
}
