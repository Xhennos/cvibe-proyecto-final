// Import type-only so Turbopack never runs/bundles pdfjs (cargado como script classic en runtime).
import type * as PdfJsLibWindow from "pdfjs-dist";

type PdfJsModule = typeof PdfJsLibWindow;

let libPromise: Promise<PdfJsModule> | null = null;

function loadPdfJs(): Promise<PdfJsModule> {
  if (libPromise) return libPromise;
  if (typeof document === "undefined" || typeof window === "undefined") {
    return Promise.reject(new Error("pdf.js solo disponible en el navegador"));
  }
  libPromise = new Promise((resolve, reject) => {
    const existing = (window as { pdfjsLib?: PdfJsModule }).pdfjsLib;
    if (existing) {
      resolve(existing);
      return;
    }
    const script = document.createElement("script");
    script.src = "/pdf.min.js";
    script.onload = () => {
      const lib = (window as { pdfjsLib?: PdfJsModule }).pdfjsLib;
      if (lib) {
        resolve(lib);
      } else {
        libPromise = null;
        reject(new Error("El script de pdf.js no expuso pdfjsLib"));
      }
    };
    script.onerror = () => {
      libPromise = null;
      reject(new Error("No se pudo cargar el script de pdf.js"));
    };
    document.head.appendChild(script);
  });
  return libPromise;
}

export async function extractPdfText(file: File): Promise<string> {
  const pdfjs = await loadPdfJs();
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";

  const data = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data }).promise;

  let out = "";
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const line = content.items
      .map((it) => ("str" in it ? it.str : ""))
      .join(" ");
    out += line + "\n\n";
  }

  const text = out.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  if (text.length < 20) {
    throw new Error("No se pudo extraer texto (¿PDF escaneado como imagen?)");
  }
  return text;
}