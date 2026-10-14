export function wrapCvPdfText(text: string, measureWidth: (text: string) => number, maxWidth: number): string {
  if (!Number.isFinite(maxWidth) || maxWidth <= 0) throw new Error("El ancho disponible del PDF no es válido.");
  let graphemeSegmenter: Intl.Segmenter | null = null;
  return text.replace(/[^ \n]+/gu, (token, offset: number) => {
    if (measureWidth(token) <= maxWidth) return token;
    if (typeof Intl === "undefined" || typeof Intl.Segmenter !== "function") {
      throw new Error("Tu navegador no permite ajustar palabras muy largas de forma segura. Actualízalo o usa otro navegador para descargar este CV en PDF.");
    }
    graphemeSegmenter ??= new Intl.Segmenter("es", { granularity: "grapheme" });
    const chunks: string[] = [];
    let chunk = "";
    for (const { segment } of graphemeSegmenter.segment(token)) {
      if (measureWidth(segment) > maxWidth) throw new Error("Un carácter del CV no cabe en el ancho disponible del PDF.");
      if (chunk && measureWidth(chunk + segment) > maxWidth) {
        chunks.push(chunk);
        chunk = "";
      }
      chunk += segment;
    }
    if (chunk) chunks.push(chunk);
    const prefix = offset > 0 && text[offset - 1] !== "\n" ? "\n" : "";
    const end = offset + token.length;
    const suffix = end < text.length && text[end] !== "\n" ? "\n" : "";
    return prefix + chunks.join("\n") + suffix;
  });
}
