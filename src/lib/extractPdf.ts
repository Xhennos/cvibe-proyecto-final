// Extracción de texto de PDF 100% client-side (pdf.js se carga on-demand)
import { installPdfCompat } from "@/lib/pdfCompat";

export async function extractPdfText(file: File): Promise<string> {
  installPdfCompat();

  const mod = await import("pdfjs-dist").then((m) => m.default ?? m);
  mod.GlobalWorkerOptions.workerSrc = "/pdf.worker.compat.mjs";

  const data = await file.arrayBuffer();
  const doc = await mod.getDocument({ data }).promise;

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

