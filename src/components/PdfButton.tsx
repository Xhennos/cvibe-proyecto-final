"use client";

import { useState } from "react";
import type { CvDocument } from "@/lib/types";

export default function PdfButton({
  document: cvDocument,
  locked,
  invert = false,
}: {
  document: CvDocument;
  locked?: boolean;
  invert?: boolean;
}) {
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (cvDocument.pdfUnavailableReason) {
    return (
      <div className="flex min-w-0 flex-col gap-3">
        <button disabled className="min-h-11 cursor-not-allowed border border-ui-border-strong px-4 py-3 text-sm font-semibold text-content-muted">PDF no disponible</button>
        <p role="status" className="max-w-lg text-sm text-content-muted">{cvDocument.pdfUnavailableReason}</p>
      </div>
    );
  }

  if (locked) {
    return (
      <div className="flex flex-col gap-3">
        <button
          disabled
          className="min-h-11 cursor-not-allowed border border-ui-border-strong px-4 py-3 text-sm font-semibold uppercase tracking-widest text-content-muted"
        >
          Descargar PDF ↓ (bloqueado)
        </button>
        <p className={`text-sm ${invert ? "text-content-subtle" : "text-content-muted"}`}>
          El PDF se desbloquea al comprar cualquier plan.{" "}
          <a href="/planes" className="font-semibold text-accent underline">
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
      const blob = await pdf(<CvPdf document={cvDocument} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "cv-optimizado.pdf";
      try {
        document.body.appendChild(a);
        a.click();
      } finally {
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      }
    } catch {
      setError("No se pudo generar el PDF en tu dispositivo; copia el texto desde la vista previa.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="flex min-w-0 flex-col items-start gap-3">
      <button
        onClick={handleDownload}
        disabled={generating}
        aria-busy={generating}
        className={`min-h-11 max-w-full px-4 py-3 text-sm font-semibold uppercase tracking-widest transition-colors focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 disabled:opacity-30 enabled:active:translate-y-px ${
          invert
            ? "bg-surface text-content enabled:hover:bg-accent enabled:hover:text-on-accent"
            : "bg-content text-canvas enabled:hover:bg-accent enabled:hover:text-on-accent"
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
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
