import { describe, expect, it } from "vitest";
import { extractSkills, slugify, ofertaSlug, deriveSeniority, mergeOfertas } from "../scrape/normalize.mjs";

describe("slugify", () => {
  it("lowercases, strips accents and spaces", () => {
    expect(slugify("Ingeniero Civil Senior (Panamá)")).toBe("ingeniero-civil-senior-panama");
  });
  it("handles empty and edge input", () => {
    expect(slugify("")).toBe("");
    expect(slugify("!!!")).toBe("");
  });
});

describe("ofertaSlug", () => {
  it("appends the id hash to keep slugs unique", () => {
    const slug = ofertaSlug({ id: "computrabajo:DD6A4F3D13FF3FB561373E686DCF3405", titulo: "Ingeniero Civil" });
    expect(slug).toBe("ingeniero-civil-dd6a4f3d");
  });
});

describe("extractSkills", () => {
  it("finds technical skills in a description", () => {
    const skills = extractSkills("Requisitos: Python, Docker y Kubernetes. Trabajo en equipo.");
    expect(skills).toContain("Python");
    expect(skills).toContain("Docker");
    expect(skills).toContain("Kubernetes");
    expect(skills).toContain("trabajo en equipo");
  });

  it("is boundary-aware and does not match inside words", () => {
    expect(extractSkills("soy excelente en ventas")).not.toContain("excel");
    expect(extractSkills("soy excelente en ventas")).toContain("ventas");
    expect(extractSkills("desarrollador de software")).not.toContain("desarrollo de software");
    expect(extractSkills("Desarrollo de software y aplicaciones web")).toContain("desarrollo de software");
  });

  it("deduplicates and returns unique skills", () => {
    const skills = extractSkills("Python, PYTHON, python");
    expect(skills.filter((s) => s === "Python")).toHaveLength(1);
  });

  it("returns empty array for null/empty input", () => {
    expect(extractSkills(null)).toEqual([]);
    expect(extractSkills("")).toEqual([]);
  });
});

describe("deriveSeniority", () => {
  it("detects seniority levels from title", () => {
    expect(deriveSeniority("Senior Backend Engineer")).toBe("Senior");
    expect(deriveSeniority("Jr. Analista de Datos")).toBe("Junior");
    expect(deriveSeniority("Pasantía en Marketing")).toBe("Trainee");
    expect(deriveSeniority("Contador General")).toBe("");
  });
});

describe("mergeOfertas", () => {
  const base = {
    id: "computrabajo:AAAA",
    portal: "computrabajo",
    url: "https://www.computrabajo.com.pa/x-AAAA",
    titulo: "A",
    empresa: "E",
    ubicacion: "U",
    resumen: "R",
    requisitos: [],
  };

  it("keeps existing offers that reappear and resets missingCount", () => {
    const prev = [{ ...base, missingCount: 1 }];
    const merged = mergeOfertas(prev, [{ ...base }]);
    expect(merged).toHaveLength(1);
    expect(merged[0].missingCount).toBe(0);
  });

  it("expires offers missing from 2 consecutive runs", () => {
    const prev = [{ ...base, missingCount: 1 }];
    expect(mergeOfertas(prev, [])).toHaveLength(0);
    expect(mergeOfertas(prev, []).length).toBe(0);
  });

  it("keeps offers missing for only one run", () => {
    const prev = [{ ...base, missingCount: 0 }];
    expect(mergeOfertas(prev, [])).toHaveLength(1);
    expect(mergeOfertas(prev, [])[0].missingCount).toBe(1);
  });

  it("keeps offers seen in the listing even if not enriched", () => {
    const prev = [{ ...base, missingCount: 1, resumen: "R" }];
    const seen = [{ id: base.id, portal: "computrabajo", url: base.url, titulo: "A", empresa: "E", ubicacion: "U", requisitos: [], resumen: "" }];
    const merged = mergeOfertas(prev, [], seen);
    expect(merged).toHaveLength(1);
    expect(merged[0].missingCount).toBe(0);
    expect(merged[0].resumen).toBe("R");
  });

  it("adds new offers and timestamps them", () => {
    const merged = mergeOfertas([], [{ ...base }]);
    expect(merged).toHaveLength(1);
    expect(merged[0].missingCount).toBe(0);
    expect(Number.isNaN(Date.parse(merged[0].actualizada))).toBe(false);
  });

  it("deduplicates by id when merging", () => {
    const merged = mergeOfertas([{ ...base }], [{ ...base }]);
    expect(merged.filter((o) => o.id === base.id)).toHaveLength(1);
  });
});
