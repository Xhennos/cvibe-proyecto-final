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