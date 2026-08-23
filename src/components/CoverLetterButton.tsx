"use client";

import { useState } from "react";

export default function CoverLetterButton({
  cvText,
  jobText,
  unlocked,
}: {
  cvText: string;
  jobText: string;
  unlocked: boolean;
}) {
  const [letter, setLetter] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!unlocked) return null;

  async function handleGenerate() {
    setLoading(true);
    setError(null);
    setLetter(null);
    try {
      const res = await fetch("/api/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_cv_text: cvText,
          job_description_text: jobText,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error desconocido");
      setLetter(data.cover_letter);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexión");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!letter) return;
    setCopied(false);
    setError(null);
    try {
      await navigator.clipboard.writeText(letter);
      setCopied(true);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = letter;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      textarea.remove();
      if (!ok) {
        setError("No se pudo copiar el texto. Selecciónalo y copia manualmente.");
        return;
      }
      setCopied(true);
    }
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="space-y-4">
      <button
        onClick={handleGenerate}
        disabled={loading}
        aria-busy={loading}
        className="border border-black px-8 py-3 text-sm font-semibold uppercase tracking-widest transition-colors hover:bg-black hover:text-white disabled:opacity-30 dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"
      >
        {loading ? <span role="status">Generando…</span> : "Generar carta de presentación →"}
      </button>
      {error && <p role="alert" className="text-sm font-medium text-[#e30613]">{error}</p>}
      {letter && (
        <div className="space-y-3">
          <div className="border border-black p-6 dark:border-[#333]">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
              {letter}
            </pre>
          </div>
          <button
            onClick={handleCopy}
            className="min-h-11 border border-black px-3 py-1 text-[11px] font-semibold uppercase tracking-widest transition-colors hover:bg-black hover:text-white dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"
          >
            Copiar texto
          </button>
          {copied && (
            <span role="status" aria-live="polite" className="text-sm font-medium text-[#e30613]">
              ¡Copiado!
            </span>
          )}
        </div>
      )}
    </div>
  );
}
