import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseListing, parseDetail, computrabajo } from "../scrape/portals/computrabajo.mjs";

const FIXTURES = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");

const listingHtml = readFileSync(path.join(FIXTURES, "ct-listing.html"), "utf8");
const detailHtml = readFileSync(path.join(FIXTURES, "ct-detail.html"), "utf8");

describe("computrabajo.parseListing", () => {
  it("parses job cards with canonical fields", () => {
    const items = parseListing(listingHtml);
    expect(items.length).toBeGreaterThanOrEqual(3);
    const first = items[0];
    expect(first.id).toMatch(/^computrabajo:[0-9A-F]{32}$/);
    expect(first.portal).toBe("computrabajo");
    expect(first.url).toMatch(/^https:\/\/www\.computrabajo\.com\.pa\/ofertas-de-trabajo\//);
    expect(first.titulo.length).toBeGreaterThan(2);
    expect(first.empresa.length).toBeGreaterThan(0);
    expect(first.ubicacion).toContain("Panamá");
  });

  it("strips the URL fragment (#lc=...) from offer links", () => {
    const [first] = parseListing(listingHtml);
    expect(first.url).not.toContain("#");
  });

  it("produces unique ids", () => {
    const items = parseListing(listingHtml);
    const ids = new Set(items.map((i) => i.id));
    expect(ids.size).toBe(items.length);
  });
});

describe("computrabajo.parseDetail", () => {
  it("extracts title, company, location, salary and contract", () => {
    const item = { ...parseListing(listingHtml)[0] };
    parseDetail(detailHtml, item);
    expect(item.titulo).toBe("Ingeniero Civil");
    expect(item.empresa.length).toBeGreaterThan(0);
    expect(item.ubicacion).toContain("Panamá");
    expect(item.salario).toBe("A convenir");
    expect(item.contrato).toBe("Contrato por tiempo indefinido");
  });

  it("extracts a clean description without section header or tags", () => {
    const item = { ...parseListing(listingHtml)[0] };
    parseDetail(detailHtml, item);
    expect(item.resumen).not.toContain("Descripción de la oferta");
    expect(item.resumen).not.toContain("A convenir");
    expect(item.resumen.length).toBeGreaterThan(50);
  });

  it("extracts the employer profile url when present", () => {
    const item = { ...parseListing(listingHtml)[0] };
    parseDetail(detailHtml, item);
    expect(item.empresa_url).toMatch(/^https:\/\/pa\.computrabajo\.com\/empresas\/ofertas-de-trabajo-de-constructora-nacional-/);
  });

  it("assigns a stable slug derived from title and id", () => {
    const item = { ...parseListing(listingHtml)[0] };
    parseDetail(detailHtml, item);
    expect(item.slug).toBe("ingeniero-civil-5c82bd01");
  });

  it("keeps requisitos as an array", () => {
    const item = { ...parseListing(listingHtml)[0] };
    parseDetail(detailHtml, item);
    expect(Array.isArray(item.requisitos)).toBe(true);
  });
});

describe("computrabajo config", () => {
  it("crawl paths are not blocked by the portal robots.txt rules", () => {
    for (const p of computrabajo.crawlPaths) {
      expect(p).toMatch(/^\/(empleos-en-panama|ofertas-de-trabajo\/)/);
    }
  });
});
