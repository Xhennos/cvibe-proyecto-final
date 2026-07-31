import { describe, expect, it } from "vitest";
import { getAllOfertas, getOfertaBySlug } from "../data";

describe("data (data/ofertas.json)", () => {
  it("loads real scraped offers from the committed JSON", () => {
    const ofertas = getAllOfertas();
    expect(ofertas.length).toBeGreaterThan(0);
  });

  it("every offer has a unique slug and required fields", () => {
    const ofertas = getAllOfertas();
    const slugs = new Set(ofertas.map((o) => o.slug));
    expect(slugs.size).toBe(ofertas.length);
    for (const o of ofertas) {
      expect(o.titulo.length).toBeGreaterThan(0);
      expect(o.empresa.length).toBeGreaterThan(0);
      expect(Array.isArray(o.requisitos)).toBe(true);
    }
  });

  it("looks offers up by slug", () => {
    const ofertas = getAllOfertas();
    const first = ofertas[0];
    expect(getOfertaBySlug(first.slug)?.slug).toBe(first.slug);
    expect(getOfertaBySlug("no-existe")).toBeUndefined();
  });
});
