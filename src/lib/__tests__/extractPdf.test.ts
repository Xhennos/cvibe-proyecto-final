import { describe, expect, it } from "vitest";
import { joinPdfPages, pdfTextItemsToText } from "../extractPdf";
import { createCvSourceSnapshot } from "../cvProfile";

function item(str: string, x: number, y: number, width: number, hasEOL = false) {
  return { str, transform: [10, 0, 0, 10, x, y], width, height: 10, hasEOL };
}

describe("extracción PDF sin reconstrucción semántica", () => {
  it("conserva saltos de línea explícitos y fragmentos contiguos de una palabra", () => {
    expect(pdfTextItemsToText([
      item("PERFIL", 40, 700, 50, true),
      item("Type", 40, 680, 20),
      item("Script", 60, 680, 30),
      item("y React", 93, 680, 50, true),
      { type: "endMarkedContent" },
      item("2020", 40, 660, 30, true),
    ])).toBe("PERFIL\nTypeScript y React\n2020");
  });

  it("no aplana líneas cuando hasEOL no está disponible", () => {
    expect(pdfTextItemsToText([item("EXPERIENCIA", 40, 700, 80), item("2020 - 2022", 40, 680, 60), item("EDUCACIÓN", 40, 660, 70)])).toBe("EXPERIENCIA\n2020 - 2022\nEDUCACIÓN");
  });

  it("conserva el orden de extracción en dos columnas y avisa sin asignar fechas a empleos", () => {
    const text = pdfTextItemsToText([
      item("Experiencia", 40, 700, 70),
      item("Educación", 300, 700, 60, true),
      item("2020 - 2022", 40, 680, 70),
      item("2016 - 2020", 300, 680, 60, true),
    ]);
    expect(text).toBe("Experiencia\tEducación\n2020 - 2022\t2016 - 2020");
    expect(createCvSourceSnapshot(text).warnings).toContain("possible_layout_noise");
  });

  it("mantiene páginas, números legítimos y repeticiones", () => {
    const pages = ["EXPERIENCIA\n2020\nTexto repetido", "EDUCACIÓN\n2024\nTexto repetido"];
    expect(joinPdfPages(pages)).toBe(pages.join("\n\n"));
  });

  it.each([[], [""], ["", "  "]])("rechaza PDF imagen sin inventar OCR: %j", (...pages) => {
    expect(() => joinPdfPages(pages)).toThrow(/no hay OCR/);
  });

  it("rechaza importaciones parciales cuando una página no tiene texto", () => {
    expect(() => joinPdfPages(["Página de texto que sí se pudo extraer", ""])).toThrow(/No se importó un CV parcial/);
    expect(() => joinPdfPages(["Página 1"])).toThrow(/insuficiente/);
  });
});
