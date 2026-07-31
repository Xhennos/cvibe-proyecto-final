"use client";

import { useState } from "react";
import { TailoredCv } from "@/lib/types";

export default function PdfButton({ cv }: { cv: TailoredCv }) {
  const [generating, setGenerating] = useState(false);

  async function handleDownload() {
    setGenerating(true);
    try {
      // Carga diferida: @react-pdf/renderer solo en el navegador, al hacer clic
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
