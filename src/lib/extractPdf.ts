// Import type-only so Turbopack never runs/bundles pdfjs (cargado como script classic en runtime).
import type * as PdfJsLibWindow from "pdfjs-dist";

type PdfJsModule = typeof PdfJsLibWindow;

let libPromise: Promise<PdfJsModule> | null = null;

function loadScript(src: string, globalKey: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const existing = (window as unknown as Record<string, unknown>)[globalKey];
    if (existing) {
      resolve(existing);
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = () =>
      resolve((window as unknown as Record<string, unknown>)[globalKey]);
    script.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    document.head.appendChild(script);
  });
}

function loadPdfJs(): Promise<PdfJsModule> {
  if (libPromise) return libPromise;
  if (typeof document === "undefined" || typeof window === "undefined") {
    return Promise.reject(new Error("pdf.js solo disponible en el navegador"));
  }
  libPromise = loadScript("/pdf.min.js", "pdfjsLib").then((lib) => {
    const pdfjs = lib as PdfJsModule;
    if (!pdfjs) throw new Error("El script de pdf.js no expuso pdfjsLib");
    return pdfjs;
  });
  libPromise.catch(() => {
    libPromise = null;
  });
  return libPromise;
}

async function ensureWorkerGlobal(): Promise<void> {
  type WorkerGlobal = { WorkerMessageHandler?: unknown };
  const existing = (window as unknown as Record<string, WorkerGlobal>)
    .pdfjsWorker;
  if (existing?.WorkerMessageHandler) return;
  await loadScript("/pdf.worker.min.js", "pdfjsWorker");
}

export async function extractPdfText(file: File): Promise<string> {
  const pdfjs = await loadPdfJs();
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";
  await ensureWorkerGlobal();

  const data = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data }).promise;

  try {
    const pages: string[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      pages.push(pdfTextItemsToText(content.items));
    }
    return joinPdfPages(pages);
  } finally {
    await doc.destroy();
  }
}

type PdfTextItem = {
  str: string;
  hasEOL?: boolean;
  transform?: number[];
  width?: number;
  height?: number;
};

export function pdfTextItemsToText(items: readonly (PdfTextItem | { type: string })[]): string {
  let text = "";
  let previous: PdfTextItem | null = null;
  for (const item of items) {
    if (!("str" in item)) continue;
    if (item.str) {
      let separator = "";
      if (previous && !text.endsWith("\n")) {
        if (previous.transform && item.transform) {
          const differentBaseline = Math.abs(previous.transform[5] - item.transform[5]) > 2;
          const gap = item.transform[4] - previous.transform[4] - (previous.width ?? 0);
          separator = differentBaseline ? "\n" : gap > Math.max(20, (item.height ?? 10) * 2) ? "\t" : gap > 0.5 ? " " : "";
        } else {
          separator = " ";
        }
      }
      text += separator + item.str;
      previous = item;
    }
    if (item.hasEOL) {
      text += "\n";
      previous = null;
    }
  }
  return text.trim();
}

export function joinPdfPages(pages: readonly string[]): string {
  if (pages.length === 0 || pages.every((page) => !page.trim())) {
    throw new Error("No se pudo extraer texto. El PDF puede ser una imagen; no hay OCR. Pega el contenido de tu CV.");
  }
  if (pages.some((page) => !page.trim())) {
    throw new Error("Hay páginas sin texto extraíble. No se importó un CV parcial; revisa el PDF o pega su contenido completo.");
  }
  const text = pages.join("\n\n").trim();
  if (text.length < 20) throw new Error("El texto extraído es insuficiente. Revisa el PDF o pega el contenido completo de tu CV.");
  return text;
}
