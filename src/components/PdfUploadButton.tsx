"use client";

import { useRef, useState } from "react";

type Props = {
  onText: (text: string) => void;
  onError?: (msg: string) => void;
  className?: string;
};

export default function PdfUploadButton({ onText, onError, className }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      onError?.("Solo archivos PDF");
      return;
    }
    setBusy(true);
    onError?.("");
    try {
      const { extractPdfText } = await import("@/lib/extractPdf");
      onText(await extractPdfText(file));
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Error al leer el PDF");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        disabled={busy}
        aria-busy={busy}
        className={className}
      >
        {busy ? <span role="status">Leyendo PDF…</span> : "Subir PDF ↑"}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="application/pdf"
        onChange={handleFile}
        className="hidden"
      />
    </>
  );
}
