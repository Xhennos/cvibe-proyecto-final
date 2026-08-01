import { describe, expect, it } from "vitest";
import { computeAffinity, countOverlappingSkills, skillAppearsIn } from "../match";

describe("skillAppearsIn", () => {
  it("detecta la skill con límites de palabra", () => {
    expect(skillAppearsIn("Python", "he usado python en proyectos")).toBe(true);
    expect(skillAppearsIn("Python", "python3 es mi entorno")).toBe(false);
    expect(skillAppearsIn("Node.js", "desarrollo con node.js")).toBe(true);
    expect(skillAppearsIn("SQL", "bases de datos SQL y NoSQL")).toBe(true);
  });

  it("no confunde subcadenas dentro de palabras", () => {
    expect(skillAppearsIn("java", "soy un manganeso de java?")).toBe(true);
    expect(skillAppearsIn("java", "javascript")).toBe(false);
  });

  it("es insensible a mayúsculas y acentos", () => {
    expect(skillAppearsIn("Inglés", "nivel de inglés avanzado")).toBe(true);
  });
});

describe("countOverlappingSkills", () => {
  it("cuenta cuántas skills de la oferta aparecen en el CV", () => {
    const cv = "Ingeniero con experiencia en Node.js, Python y bases de datos SQL";
    expect(countOverlappingSkills(["Node.js", "SQL", "C++"], cv)).toBe(2);
  });

  it("devuelve 0 si no hay coincidencias", () => {
    expect(countOverlappingSkills(["Soldadura", "Montacargas"], "Ingeniero de software")).toBe(0);
  });
});

describe("computeAffinity", () => {
  it("combina vector (60%) y keywords (40%)", () => {
    expect(computeAffinity(0.9, 3)).toBe(Math.round(100 * (0.6 * 0.9 + 0.4 * 1)));
  });

  it("el solapamiento está limitado al cap (3 skills)", () => {
    expect(computeAffinity(0.5, 6)).toBe(Math.round(100 * (0.6 * 0.5 + 0.4)));
    expect(computeAffinity(0.5, 3)).toBe(computeAffinity(0.5, 6));
  });

  it("clampa el coseno a [0,1]", () => {
    expect(computeAffinity(-0.5, 0)).toBe(0);
    expect(computeAffinity(2, 0)).toBe(60);
  });

  it("sin solapamiento la afinidad depende solo del vector", () => {
    expect(computeAffinity(0.7, 0)).toBe(42);
  });
});
