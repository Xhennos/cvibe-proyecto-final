"use client";

import { useRef, useState } from "react";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

type Props = {
  onText: (text: string) => void;
  onError?: (message: string) => void;
  compact?: boolean;
};

export default function CvUploadButton({ onText, onError, compact = false }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState("");

  async function readFile(file: File) {
    const name = file.name.toLowerCase();
    const isPdf = file.type === "application/pdf" || name.endsWith(".pdf");
    const isDocx =
      file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      name.endsWith(".docx");

    if (!isPdf && !isDocx) {
      onError?.("Solo se admiten archivos PDF o DOCX.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      onError?.("El archivo no puede superar los 10 MB.");
      return;
    }

    setBusy(true);
    onError?.("");
    try {
      let text: string;
      if (isPdf) {
        const { extractPdfText } = await import("@/lib/extractPdf");
        text = await extractPdfText(file);
      } else {
        const mammoth = await import("mammoth");
        const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
        text = result.value.trim();
        if (text.length < 20) throw new Error("No se pudo extraer texto del documento Word.");
      }
      setFileName(file.name);
      onText(text);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "No se pudo leer el CV.");
    } finally {
      setBusy(false);
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) void readFile(file);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) void readFile(file);
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      aria-busy={busy}
      className={`${compact ? "flex items-center gap-3 border border-dashed px-3 py-2" : "border-2 border-dashed p-5"} transition-colors dark:border-[#333] ${
        dragging ? "border-[#e30613] bg-red-50 dark:border-[#ff3b30] dark:bg-[#1a0a0a]" : "border-black"
      }`}
    >
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={handleChange}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        disabled={busy}
        className={`${compact ? "min-h-9 shrink-0 px-2 text-[10px]" : "min-h-11 w-full px-4 py-2 text-sm"} border border-black font-semibold uppercase tracking-widest transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-30 dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]`}
      >
          {busy ? <span role="status">Leyendo…</span> : fileName ? "Reemplazar" : "Adjuntar CV"}
        </button>
      <p className={`${compact ? "text-[10px]" : "mt-3 text-center text-sm"} text-neutral-600 dark:text-neutral-400`}>
        {compact ? "o arrástralo aquí · PDF/DOCX · 10 MB" : "Arrastra aquí tu archivo o selecciónalo. PDF o DOCX, máximo 10 MB."}
      </p>
      {fileName && (
        <p role="status" className={`${compact ? "max-w-32" : "mt-2 text-center"} truncate text-xs font-semibold`} title={fileName}>
          CV cargado: {fileName}
        </p>
      )}
    </div>
  );
}
