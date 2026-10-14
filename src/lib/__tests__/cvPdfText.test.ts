import { expect, it, vi } from "vitest";
import { wrapCvPdfText } from "../cvPdfText";

const width = (text: string) => [...text].length;

it("no altera texto, guiones ni separadores cuando los tokens caben", () => {
  const text = "Atención post-venta.\nÁmbito técnico-administrativo, 2023-2025.";
  expect(wrapCvPdfText(text, width, 30)).toBe(text);
});

it("segmenta únicamente tokens demasiado anchos conservando cada carácter y separador original", () => {
  expect(wrapCvPdfText("áéíóú-post-venta", width, 5)).toBe("áéíóú\n-post\n-vent\na");
  expect(wrapCvPdfText("A \tWWWWWWW B\nFIN", width, 3)).toBe("A \n\tWW\nWWW\nWW\n B\nFIN");
  expect(wrapCvPdfText("áé\u00A0íó\u00A0ú", width, 3)).toBe("áé\u00A0\níó\u00A0\nú");
  expect(wrapCvPdfText("12345", width, 5)).toBe("12345");
  expect(wrapCvPdfText("123456", width, 5)).toBe("12345\n6");
});

it("no divide un grafema Unicode ni un acento combinado", () => {
  const token = "a\u0301é👩‍💻z";
  const graphemeWidth = (text: string) => [...new Intl.Segmenter("es", { granularity: "grapheme" }).segment(text)].length;
  expect(wrapCvPdfText(token, graphemeWidth, 2)).toBe("a\u0301é\n👩‍💻z");
});

it("rechaza límites imposibles explícitamente en vez de truncar o reducir fuentes", () => {
  expect(() => wrapCvPdfText("W", width, 0)).toThrow(/ancho/);
  expect(() => wrapCvPdfText("W", () => 20, 10)).toThrow(/no cabe/);
});

it("importa y conserva un CV normal sin Intl.Segmenter, pero rechaza un token demasiado ancho con un error seguro", async () => {
  const originalIntl = globalThis.Intl;
  const originalSegmenter = originalIntl.Segmenter;
  const unsupportedIntl = Object.create(originalIntl);
  Object.defineProperty(unsupportedIntl, "Segmenter", { value: undefined });
  vi.stubGlobal("Intl", unsupportedIntl);
  try {
    vi.resetModules();
    const { wrapCvPdfText: wrapWithoutSegmenter } = await import("../cvPdfText");
    const text = "Atención post-venta.\nÁmbito técnico-administrativo, 2023-2025.";
    expect(wrapWithoutSegmenter(text, width, 30)).toBe(text);
    expect(wrapWithoutSegmenter("12345", width, 5)).toBe("12345");
    expect(() => wrapWithoutSegmenter("a\u0301é👩‍💻z", width, 2)).toThrow("Tu navegador no permite ajustar palabras muy largas de forma segura. Actualízalo o usa otro navegador para descargar este CV en PDF.");
    expect(() => wrapCvPdfText("123456", width, 5)).toThrow(/navegador/);
  } finally {
    vi.unstubAllGlobals();
    vi.resetModules();
  }
  expect(globalThis.Intl).toBe(originalIntl);
  expect(Intl.Segmenter).toBe(originalSegmenter);
  expect(wrapCvPdfText("123456", width, 5)).toBe("12345\n6");
});
