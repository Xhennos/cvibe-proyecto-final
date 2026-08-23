import { describe, expect, it } from "vitest";
import { buildCvProfile } from "../cvProfile";

describe("buildCvProfile secciones", () => {
  const cv = [
    "Juan Pérez",
    "Ingeniero de software",
    "EXPERIENCIA",
    "2018 - 2021  Acme  Desarrollador Backend",
    "EDUCACIÓN",
    "Ingeniería en Sistemas - Universidad",
    "HABILIDADES",
    "Node.js, SQL, Docker",
  ].join("\n");

  it("detecta secciones y sus cuerpos", () => {
    const p = buildCvProfile(cv, new Date(2026, 0, 1));
    expect(p.sections.map((s) => s.title)).toEqual([
      "Datos generales",
      "Experiencia laboral",
      "Educación",
      "Habilidades",
    ]);
    expect(p.sections[0].body).toContain("Juan Pérez");
    expect(p.sections[1].body[0]).toContain("2018 - 2021");
  });

  it("extrae skills de la sección Habilidades", () => {
    const p = buildCvProfile(cv, new Date(2026, 0, 1));
    expect(p.skills).toContain("Node.js");
    expect(p.skills).toContain("SQL");
    expect(p.skills).toContain("Docker");
  });

  it("dedupe skills sin importar mayúsculas", () => {
    const p = buildCvProfile("HABILIDADES\nPython, python, Git, git");
    expect(p.skills.filter((s) => s.toLowerCase() === "python")).toHaveLength(1);
  });

  it("searchText excluye secciones no profesionales (educación)", () => {
    const p = buildCvProfile(cv, new Date(2026, 0, 1));
    expect(p.searchText).toContain("Desarrollador Backend");
    expect(p.searchText).toContain("Node.js");
    expect(p.searchText).not.toContain("Ingeniería en Sistemas");
  });

  it("promptText incluye el digest estructurado", () => {
    const p = buildCvProfile(cv, new Date(2026, 0, 1));
    expect(p.promptText).toContain("PERFIL ESTRUCTURADO DEL CV");
    expect(p.promptText).toContain("- Años de experiencia estimados: 3");
    expect(p.promptText).toContain("- Skills detectadas:");
    expect(p.promptText).toContain("## Experiencia laboral");
    expect(p.promptText).toContain("## Habilidades");
  });
});

describe("buildCvProfile años de experiencia", () => {
  it("calcula años desde rango año-año", () => {
    expect(buildCvProfile("EXPERIENCIA\n2018 - 2021 Acme").experienceYears).toBe(3);
  });

  it("calcula con separador 'al'", () => {
    expect(buildCvProfile("EXPERIENCIA\n2019 al 2021 Acme").experienceYears).toBe(2);
  });

  it("calcula con precisión de meses", () => {
    const p = buildCvProfile("EXPERIENCIA\nMar 2020 - Sep 2022 Acme");
    expect(p.experienceYears).toBe(2.5);
  });

  it("usa la fecha de referencia para rangos abiertos", () => {
    const p = buildCvProfile("EXPERIENCIA\nEne 2019 - Presente", new Date(2026, 0, 1));
    expect(p.experienceYears).toBe(7);
  });

  it("ignora fechas de educación y contactos", () => {
    const cv = [
      "EDUCACIÓN",
      "Ingeniería en Sistemas 2016 - 2020",
      "EXPERIENCIA",
      "2021 - 2024 Backend",
    ].join("\n");
    expect(buildCvProfile(cv).experienceYears).toBe(3);
  });

  it("usa el fallback de 'N años de experiencia' sin rangos", () => {
    expect(buildCvProfile("Ingeniero con 5 años de experiencia en desarrollo web").experienceYears).toBe(5);
  });
});

describe("buildCvProfile limpieza de ruido", () => {
  it("quita números de página y marcadores 'Página X de Y'", () => {
    const cv = [
      "Juan Pérez",
      "1",
      "Página 1 de 2",
      "Página 2 de 2",
      "EXPERIENCIA",
      "2019 - 2021 Desarrollador",
    ].join("\n");
    const p = buildCvProfile(cv);
    expect(p.searchText).not.toMatch(/^1$/m);
    expect(p.searchText).not.toContain("Página");
  });

  it("dedupe líneas repetidas de pie de página", () => {
    const cv = [
      "Curriculum Vitae - Juan",
      "EXPERIENCIA",
      "2019 - 2021 Desarrollador en Acme",
      "Curriculum Vitae - Juan",
      "Curriculum Vitae - Juan",
    ].join("\n");
    const p = buildCvProfile(cv);
    const occurrences = p.searchText.split("Curriculum Vitae").length - 1;
    expect(occurrences).toBe(1);
  });
});

describe("buildCvProfile sin sección de skills", () => {
  it("usa fallback de tokens del texto profesional", () => {
    const p = buildCvProfile("EXPERIENCIA\nDesarrollador Node.js y SQL en Acme");
    expect(p.skills).toContain("Node.js");
    expect(p.skills).toContain("SQL");
  });
});

describe("buildCvProfile conserva secciones complementarias", () => {
  it("mantiene contacto, idiomas, proyectos y certificaciones", () => {
    const p = buildCvProfile([
      "María López | maria@example.com | +507 6000-0000",
      "PERFIL PROFESIONAL",
      "Diseñadora con experiencia en productos digitales.",
      "EXPERIENCIA",
      "2020 - 2024 Acme Diseñadora UX",
      "EDUCACIÓN",
      "Licenciatura en Diseño - Universidad de Panamá",
      "IDIOMAS",
      "Español nativo, Inglés B2",
      "PROYECTOS",
      "Rediseño de la plataforma de atención al cliente.",
      "CERTIFICACIONES",
      "Google UX Design Certificate",
    ].join("\n"));

    expect(p.sections.map((section) => section.title)).toEqual([
      "Datos generales",
      "Perfil",
      "Experiencia laboral",
      "Educación",
      "Idiomas",
      "Proyectos",
      "Certificaciones",
    ]);
    expect(p.sections.find((section) => section.title === "Datos generales")?.body[0]).toContain("maria@example.com");
    expect(p.sections.find((section) => section.title === "Educación")?.body[0]).toContain("Universidad de Panamá");
    expect(p.sections.find((section) => section.title === "Idiomas")?.body[0]).toContain("Inglés B2");
    expect(p.sections.find((section) => section.title === "Proyectos")?.body[0]).toContain("Rediseño");
    expect(p.sections.find((section) => section.title === "Certificaciones")?.body[0]).toContain("Google UX");
  });
});

describe("buildCvProfile lineas simples", () => {
  it("conserva el texto si es una sola línea (compat con match)", () => {
    const p = buildCvProfile("Ingeniero de software con 3 años de experiencia en Node.js y SQL");
    expect(p.searchText).toBe("Ingeniero de software con 3 años de experiencia en Node.js y SQL");
    expect(p.experienceYears).toBe(3);
  });
});
