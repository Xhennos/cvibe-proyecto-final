import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Font, renderToBuffer } from "@react-pdf/renderer";
import { getDocument } from "pdfjs-dist";
import { parse } from "node-html-parser";
import CvPreview from "@/components/CvPreview";
import CvPdf from "@/components/CvPdf";
import { assembleCvDocument, completeOptimizeSubmission, createOptimizeSubmission, cvDocumentText, reviewCvProposal } from "../cvDocument";
import { createCvSourceSnapshot } from "../cvProfile";
import { joinPdfPages, pdfTextItemsToText } from "../extractPdf";
import { administrativeJob, inlineAdministrativeCv, optimizedAdministrativeDuties, originalAdministrativeDuties, syntheticAdministrativeResponse } from "./fixtures/cvTailoring";

function normalizeRenderedText(text: string): string {
  return text.replace(/\s+/g, " ").trim().normalize("NFC");
}

describe("PDF real de experiencia inline sin servidor ni red", () => {
  it.each(["pending", "applied", "removed"] as const)("extrae bytes PDF reales y compara con preview y fuente: %s", async (state) => {
    const pending = completeOptimizeSubmission(createOptimizeSubmission(inlineAdministrativeCv, administrativeJob), syntheticAdministrativeResponse());
    const applied = reviewCvProposal(pending, 0, true);
    const removed = reviewCvProposal(applied, 0, false);
    const result = state === "applied" ? applied : state === "removed" ? removed : pending;
    const expected = state === "applied" ? inlineAdministrativeCv.replace(originalAdministrativeDuties, optimizedAdministrativeDuties) : inlineAdministrativeCv;
    const document = result.document;
    expect(document.pdfUnavailableReason).toBeNull();
    expect(cvDocumentText(document)).toBe(expected);
    const preview = parse(renderToStaticMarkup(<CvPreview document={document} />));
    const previewText = preview.querySelectorAll("article h3, article p").map((node) => node.textContent).join("\n");
    expect(previewText).toBe(expected);
    const buffer = await renderToBuffer(<CvPdf document={document} />);
    expect(buffer.length).toBeGreaterThan(1_000);
    expect(buffer.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    const pdf = await getDocument({ data: new Uint8Array(buffer), useSystemFonts: true, isEvalSupported: false }).promise;
    try {
      const pages: string[] = [];
      for (let page = 1; page <= pdf.numPages; page++) {
        pages.push(pdfTextItemsToText((await (await pdf.getPage(page)).getTextContent()).items));
      }
      const text = normalizeRenderedText(joinPdfPages(pages));
      console.info(`[cv-tailoring-pdf] state=${state} bytes=${buffer.length} pages=${pdf.numPages} parity=${text === normalizeRenderedText(previewText) ? "ok" : "mismatch"}`);
      expect(text).toBe(normalizeRenderedText(previewText));
      expect(text).toBe(normalizeRenderedText(expected));
      expect(text).not.toMatch(/reportes mensuales|inglés|programación|Empresa ficticia Beta/);
    } finally {
      await pdf.destroy();
    }
  }, 20_000);

  it("conserva 380 W, URL completa y guiones en tokens mayores que el ancho A4", async () => {
    const token = "W".repeat(180);
    const url = "https://example.invalid/" + "W".repeat(200) + "/post-venta";
    expect(url).toHaveLength(235);
    const font = Font.getFont({ fontFamily: "Helvetica" }).data!;
    expect(font.layout(token).advanceWidth * 10 / font.unitsPerEm).toBeGreaterThan(515.28);
    expect(font.layout(url).advanceWidth * 10 / font.unitsPerEm).toBeGreaterThan(515.28);
    const source = [
      "CANDIDATURA SINTÉTICA QA", "PERFIL",
      "Procesos técnico-administrativos y post-venta, período 2023-2025.",
      "EXPERIENCIA", token, url,
      ...Array.from({ length: 100 }, (_, index) => `Registro ${index + 1}: seguimiento técnico-administrativo, coordinación de agendas y revisión de documentación.`),
      "EDUCACIÓN", "Instituto Sintético Técnico-Profesional, 2022.",
    ].join("\n");
    const document = assembleCvDocument(createCvSourceSnapshot(source), []);
    const preview = parse(renderToStaticMarkup(<CvPreview document={document} />));
    const previewText = preview.querySelectorAll("article h3, article p").map((node) => node.textContent).join("\n");
    expect(previewText).toBe(source);
    const buffer = await renderToBuffer(<CvPdf document={document} />);
    expect(buffer.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    const pdf = await getDocument({ data: new Uint8Array(buffer), useSystemFonts: true, isEvalSupported: false }).promise;
    try {
      const pages: string[] = [];
      let maxX = 0;
      let minY = Infinity;
      let maxY = 0;
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();
        const viewport = page.getViewport({ scale: 1 });
        for (const item of content.items) {
          if (!("str" in item) || !item.str.trim()) continue;
          expect(item.transform[4]).toBeGreaterThanOrEqual(39.5);
          expect(item.transform[4] + item.width).toBeLessThanOrEqual(viewport.width - 39.5);
          const fontStyle = content.styles[item.fontName];
          const bottom = item.transform[5] + item.height * fontStyle.descent;
          const top = item.transform[5] + item.height * fontStyle.ascent;
          expect(bottom).toBeGreaterThanOrEqual(39.5);
          expect(top).toBeLessThanOrEqual(viewport.height - 39.5);
          maxX = Math.max(maxX, item.transform[4] + item.width);
          minY = Math.min(minY, bottom);
          maxY = Math.max(maxY, top);
        }
        pages.push(pdfTextItemsToText(content.items));
      }
      const extracted = joinPdfPages(pages);
      expect(extracted.match(/W/g)).toHaveLength(380);
      const tokenPattern = new RegExp([...token].join("\\n*"));
      const urlPattern = new RegExp([...url].map((character) => character.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\n*"));
      expect(extracted).toMatch(tokenPattern);
      expect(extracted).toMatch(urlPattern);
      const restored = extracted.replace(tokenPattern, token).replace(urlPattern, url);
      expect(normalizeRenderedText(restored)).toBe(normalizeRenderedText(source));
      expect(cvDocumentText(document)).toBe(source);
      expect(pdf.numPages).toBeGreaterThan(1);
      console.info(`[cv-tailoring-pdf] state=extreme bytes=${buffer.length} pages=${pdf.numPages} W=380 parity=ok bounds=ok maxX=${maxX.toFixed(2)} minY=${minY.toFixed(2)} maxY=${maxY.toFixed(2)}`);
    } finally {
      await pdf.destroy();
    }
  }, 20_000);

  it("ajusta un token acentuado dentro de una línea sin perder separadores, prefijo ni sufijo", async () => {
    const token = "ÁÉÍÓÚ".repeat(50);
    const source = "PERFIL\nInicio ágil. Antes " + token + " después post-venta y técnico-administrativo.\nEDUCACIÓN\nFinal confirmado.";
    const document = assembleCvDocument(createCvSourceSnapshot(source), []);
    const originalCallback = Font.getHyphenationCallback();
    const buffer = await renderToBuffer(<CvPdf document={document} />);
    expect(Font.getHyphenationCallback()).toBe(originalCallback);
    const pdf = await getDocument({ data: new Uint8Array(buffer), useSystemFonts: true, isEvalSupported: false }).promise;
    try {
      const pages: string[] = [];
      for (let index = 1; index <= pdf.numPages; index++) {
        const page = await pdf.getPage(index);
        const content = await page.getTextContent();
        for (const item of content.items) {
          if (!("str" in item) || !item.str.trim()) continue;
          expect(item.transform[4] + item.width).toBeLessThanOrEqual(page.getViewport({ scale: 1 }).width - 39.5);
        }
        pages.push(pdfTextItemsToText(content.items));
      }
      const extracted = joinPdfPages(pages);
      const pattern = new RegExp([...token].join("\\n*"));
      expect(extracted.match(/[ÁÉÍÓÚ]/g)).toHaveLength(251);
      expect(extracted).toMatch(pattern);
      expect(normalizeRenderedText(extracted.replace(pattern, token))).toBe(normalizeRenderedText(source));
      expect(cvDocumentText(document)).toBe(source);
    } finally {
      await pdf.destroy();
    }
  }, 20_000);

  it("conserva guiones auténticos, nombres largos, ajuste y orden multipágina sin desbordar", async () => {
    const longName = "Organización Sintética Internacional de Coordinación Administrativa y Documentación Empresarial";
    const longWord = "AdministraciónDocumentalInterdepartamentalMultidisciplinariaInternacional";
    const lines = [
      "CANDIDATURA SINTÉTICA QA",
      "PERFIL",
      "Coordinación de procesos técnico-administrativos y atención post-venta, período 2023-2025.",
      "EXPERIENCIA",
      longName,
      longWord,
      "enero2023 - diciembre2025",
      ...Array.from({ length: 100 }, (_, index) => `Registro ${index + 1}: seguimiento técnico-administrativo, coordinación de agendas y revisión de documentación.`),
      "EDUCACIÓN",
      "Instituto Sintético de Formación Técnico-Profesional, 2022.",
    ];
    const source = lines.join("\n");
    const document = assembleCvDocument(createCvSourceSnapshot(source), []);
    const preview = parse(renderToStaticMarkup(<CvPreview document={document} />));
    const previewText = preview.querySelectorAll("article h3, article p").map((node) => node.textContent).join("\n");
    expect(previewText).toBe(source);
    const buffer = await renderToBuffer(<CvPdf document={document} />);
    expect(buffer.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    const pdf = await getDocument({ data: new Uint8Array(buffer), useSystemFonts: true, isEvalSupported: false }).promise;
    try {
      expect(pdf.numPages).toBeGreaterThan(1);
      const pages: string[] = [];
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();
        const viewport = page.getViewport({ scale: 1 });
        for (const item of content.items) {
          if (!("str" in item) || !item.str.trim()) continue;
          expect(item.transform[4]).toBeGreaterThanOrEqual(39.5);
          expect(item.transform[4] + item.width).toBeLessThanOrEqual(viewport.width - 39.5);
        }
        pages.push(pdfTextItemsToText(content.items));
      }
      const text = normalizeRenderedText(joinPdfPages(pages));
      expect(text).toBe(normalizeRenderedText(previewText));
      expect(text).toContain("técnico-administrativos");
      expect(text).toContain("post-venta");
      expect(text).toContain("2023-2025");
      expect(text).toContain("Técnico-Profesional");
      expect(text).toContain(longWord);
      console.info(`[cv-tailoring-pdf] state=hyphens-long-name bytes=${buffer.length} pages=${pdf.numPages} parity=ok bounds=ok`);
    } finally {
      await pdf.destroy();
    }
  }, 20_000);
});
