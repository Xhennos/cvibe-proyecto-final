import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { getDocument } from "pdfjs-dist";
import { parse } from "node-html-parser";
import CvPreview from "@/components/CvPreview";
import CvPdf from "@/components/CvPdf";
import PdfButton from "@/components/PdfButton";
import ChangelogTable from "@/components/ChangelogTable";
import { assembleCvDocument, completeOptimizeSubmission, createOptimizeSubmission, cvDocumentText, reviewCvProposal } from "../cvDocument";
import { createCvSourceSnapshot } from "../cvProfile";
import { joinPdfPages, pdfTextItemsToText } from "../extractPdf";
import { fidelityFixtures, proposedResponse, singleColumnCv } from "./fixtures/cvFidelity";

function normalizeRenderedText(text: string) {
  return text.replace(/\s+/g, " ").trim().normalize("NFC");
}

describe("paridad preview y PDF sin DOM ni red", () => {
  it("renderiza y vuelve a extraer un PDF multipágina con todo el texto del mismo modelo", async () => {
    const raw = singleColumnCv + "\n" + Array.from({ length: 110 }, (_, index) => `Registro sintético ${index + 1}: revisión de datos, 2020–2024, sin información personal.`).join("\n");
    const source = createCvSourceSnapshot(raw);
    const original = "- Mantuve 3 módulos con React para 40.000 usuarios.";
    const document = assembleCvDocument(source, [{ original_phrase: original, optimized_phrase: original.replace("-", "•"), reason: "Formato" }], [0]);
    const markup = parse(renderToStaticMarkup(<CvPreview document={document} />));
    const previewLines = markup.querySelectorAll("article h3, article p").map((node) => node.textContent);
    expect(previewLines).toEqual(cvDocumentText(document).split("\n"));

    const buffer = await renderToBuffer(<CvPdf document={document} />);
    const pdf = await getDocument({ data: new Uint8Array(buffer), useSystemFonts: true, isEvalSupported: false }).promise;
    try {
      expect(pdf.numPages).toBeGreaterThan(1);
      const pages: string[] = [];
      for (let index = 1; index <= pdf.numPages; index++) {
        const content = await (await pdf.getPage(index)).getTextContent();
        pages.push(pdfTextItemsToText(content.items));
      }
      expect(normalizeRenderedText(joinPdfPages(pages))).toBe(normalizeRenderedText(previewLines.join("\n")));
      expect(normalizeRenderedText(joinPdfPages(pages))).toBe(normalizeRenderedText(cvDocumentText(document)));
    } finally {
      await pdf.destroy();
    }
  }, 20_000);

  it("mantiene Unicode en preview y bloquea un PDF que perdería glifos", () => {
    const document = assembleCvDocument(createCvSourceSnapshot(fidelityFixtures.multilingual), []);
    const preview = renderToStaticMarkup(<CvPreview document={document} />);
    expect(preview).toContain("中文项目");
    const button = parse(renderToStaticMarkup(<PdfButton document={document} />));
    expect(button.querySelector("button")?.hasAttribute("disabled")).toBe(true);
    expect(button.textContent).toContain("no puede representar todos los caracteres");
    expect(() => CvPdf({ document })).toThrow(/no puede representar/);
  });

  it("mantiene estados vacío, disponible y bloqueo por plan diferenciados", () => {
    const empty = assembleCvDocument(createCvSourceSnapshot(""), []);
    expect(renderToStaticMarkup(<CvPreview document={empty} />)).toContain("No hay texto fuente");
    expect(renderToStaticMarkup(<PdfButton document={empty} />)).toContain("PDF no disponible");
    const document = assembleCvDocument(createCvSourceSnapshot(singleColumnCv), []);
    const unlocked = parse(renderToStaticMarkup(<PdfButton document={document} />));
    expect(unlocked.querySelector("button")?.hasAttribute("disabled")).toBe(false);
    const locked = parse(renderToStaticMarkup(<PdfButton document={document} locked />));
    expect(locked.querySelector("button")?.hasAttribute("disabled")).toBe(true);
    expect(locked.querySelector("a")?.getAttribute("href")).toBe("/planes");
  });

  it("no muestra propuestas rechazadas como cambios aplicados", () => {
    const entries = [{ original_phrase: "Desarrollo de interfaces con React y TypeScript.", optimized_phrase: "Liderazgo de equipos de Kubernetes.", reason: "Propuesta IA" }];
    const document = assembleCvDocument(createCvSourceSnapshot(singleColumnCv), entries);
    const markup = renderToStaticMarkup(<ChangelogTable entries={entries} decisions={document.changes} />);
    expect(markup).toContain("No aplicada:");
    expect(markup).toContain("hechos no verificados automáticamente");
    expect(markup).not.toContain("line-through");
  });

  it("preview y PDF incorporan la selección semántica y recuperan la fuente al retirarla", async () => {
    const original = "Desarrollo de interfaces con React y TypeScript.";
    const optimized = "Desarrollo de interfaces usando React y TypeScript.";
    const response = { ...proposedResponse(), changelog: [{ original_phrase: original, optimized_phrase: optimized, reason: "Redacción" }] };
    const result = completeOptimizeSubmission(createOptimizeSubmission(singleColumnCv, "Oferta"), response);
    const applied = reviewCvProposal(result, 0, true);
    const withdrawn = reviewCvProposal(applied, 0, false);
    for (const reviewed of [applied, withdrawn]) {
      const document = reviewed.document;
      const expected = reviewed === applied ? singleColumnCv.replace(original, optimized) : singleColumnCv;
      expect(cvDocumentText(document)).toBe(expected);
      const preview = parse(renderToStaticMarkup(<CvPreview document={document} />));
      expect(preview.querySelectorAll("article h3, article p").map((node) => node.textContent).join("\n")).toBe(expected);
      const buffer = await renderToBuffer(<CvPdf document={document} />);
      const pdf = await getDocument({ data: new Uint8Array(buffer), useSystemFonts: true, isEvalSupported: false }).promise;
      try {
        const pages: string[] = [];
        for (let index = 1; index <= pdf.numPages; index++) {
          pages.push(pdfTextItemsToText((await (await pdf.getPage(index)).getTextContent()).items));
        }
        expect(normalizeRenderedText(joinPdfPages(pages))).toBe(normalizeRenderedText(expected));
      } finally {
        await pdf.destroy();
      }
    }
  }, 20_000);

  it("expone acciones de confirmar y retirar con explicación accesible y estado anunciado", () => {
    const response = { ...proposedResponse(), changelog: [{ original_phrase: "Desarrollo de interfaces con React y TypeScript.", optimized_phrase: "Desarrollo de interfaces usando React y TypeScript.", reason: "Redacción" }] };
    const result = completeOptimizeSubmission(createOptimizeSubmission(singleColumnCv, "Oferta"), response);
    const applied = reviewCvProposal(result, 0, true);
    const withdrawn = reviewCvProposal(applied, 0, false);
    const onReview = vi.fn();
    for (const reviewed of [result, applied, withdrawn]) {
      const root = parse(renderToStaticMarkup(<ChangelogTable entries={reviewed.changelog} decisions={reviewed.document.changes} onReview={onReview} />));
      const button = root.querySelector("button");
      expect(button?.getAttribute("type")).toBe("button");
      expect(button?.textContent).toBe(reviewed === applied ? "Retirar propuesta 1" : "Confirmar y aplicar propuesta 1");
      const descriptionIds = button!.getAttribute("aria-describedby")!.split(" ");
      expect(descriptionIds).toHaveLength(2);
      const confirmation = root.querySelector(`[id="${descriptionIds[0]}"]`);
      expect(confirmation?.textContent).toContain("confirmas que esta reformulación conserva tus hechos");
      const status = root.querySelector(`[id="${descriptionIds[1]}"]`);
      expect(status?.getAttribute("role")).toBe("status");
      expect(status?.getAttribute("aria-live")).toBe("polite");
      expect(status?.textContent).toContain(reviewed === applied ? "Aplicada por tu confirmación" : "No aplicada:");
    }
    expect(onReview).not.toHaveBeenCalled();
  });

  it("no ofrece controles de aplicación para propuestas bloqueadas ni para un análisis sin revisión", () => {
    const entries = [
      { original_phrase: "cv-a@example.invalid", optimized_phrase: "cv-b@example.invalid", reason: "Contacto" },
      { original_phrase: "Frase ausente", optimized_phrase: "Nueva redacción", reason: "Sin fuente" },
      { original_phrase: "Desarrollo de interfaces con React y TypeScript.", optimized_phrase: "", reason: "Vacía" },
    ];
    const document = assembleCvDocument(createCvSourceSnapshot(singleColumnCv), entries);
    const reviewed = parse(renderToStaticMarkup(<ChangelogTable entries={entries} decisions={document.changes} onReview={vi.fn()} />));
    expect(reviewed.querySelectorAll("button")).toHaveLength(0);
    const scan = parse(renderToStaticMarkup(<ChangelogTable entries={entries} />));
    expect(scan.querySelectorAll("button")).toHaveLength(0);
  });
});
