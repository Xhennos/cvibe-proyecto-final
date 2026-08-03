"use client";

import { useState } from "react";
import { TailoredCv } from "@/lib/types";

export default function PdfButton({
  cv,
  locked,
}: {
  cv: TailoredCv;
  locked?: boolean;
}) {
  const [generating, setGenerating] = useState(false);

  if (locked) {
    return (
      <div className="flex flex-col gap-3">
        <button
          disabled
          className="cursor-not-allowed border-2 border-neutral-300 px-8 py-3 text-sm font-semibold uppercase tracking-widest text-neutral-400"
        >
          Descargar PDF ↓ (bloqueado)
        </button>
        <p className="text-sm text-neutral-600">
          El PDF se desbloquea al comprar cualquier plan.{" "}
          <a href="#planes" className="font-semibold text-[#e30613] underline">
            Ver planes →
          </a>
        </p>
      </div>
    );
  }

  async function handleDownload() {
    setGenerating(true);
    try {
      const [{ pdf }, { default: CvPdf }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("./CvPdf"),
      ]);
      const blob = await pdf(<CvPdf cv={cv} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "cv-optimizado.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <button
      onClick={handleDownload}
      disabled={generating}
      className="bg-[#e30613] px-8 py-3 text-sm font-semibold uppercase tracking-widest text-white transition-colors hover:bg-black disabled:opacity-40"
    >
      {generating ? "Generando PDF…" : "Descargar PDF ↓"}
    </button>
  );
}