import type { AtsResponse } from "../../types";

export const singleColumnCv = [
  "CANDIDATURA SINTÉTICA A",
  "cv-a@example.invalid",
  "https://example.invalid/portfolio",
  "",
  "PERFIL",
  "Desarrollo de interfaces con React y TypeScript.",
  "EXPERIENCIA",
  "Organización de prueba A — Desarrollo frontend",
  "Ene 2020 - Dic 2022",
  "- Mantuve 3 módulos con React para 40.000 usuarios.",
  "- No utilicé Kubernetes en producción.",
  "Organización de prueba B — Soporte",
  "2023 - presente",
  "- Resolví incidencias con SQL básico.",
  "EDUCACIÓN",
  "Instituto de prueba — Programa de sistemas",
  "2016",
  "2020",
  "HABILIDADES",
  "React, TypeScript, SQL básico",
  "IDIOMAS",
  "Español nativo; English B2",
  "PROYECTOS",
  "Catálogo de prueba — https://example.invalid/catalogo",
  "CERTIFICACIONES",
  "Curso sintético, 2021, 120 horas",
  "VOLUNTARIADO Y OTROS DATOS",
  "Contenido no clasificable que también debe conservarse.",
  "CONTACTO",
  "Zona de prueba",
].join("\n");

export const fidelityFixtures = {
  singleColumn: singleColumnCv,
  twoColumns: "CANDIDATURA B\nEXPERIENCIA    EDUCACIÓN\nOrganización A\tInstituto B\n2020 - 2022 | 2016 - 2020\nReact | English B2",
  noisyPdf: "CANDIDATURA C\nPágina 1 de 3\nEXPERIENCIA\n2020\n- Revisé 25 casos.\nTexto repetido\nPágina 2 de 3\nTexto repetido\n___\nPágina 3 de 3\nTexto repetido\n2024\n\uFFFD",
  imagePdf: "",
  multilingual: "CANDIDATURE D\nSummary\nDéveloppement web, français et español.\nEducation\nInstitut de test, 2018–2020\nLanguages\nFrançais C1; English B2\nProjects\nCatálogo público\n中文项目",
  incompleteSections: "CANDIDATURA E\nPERFIL\nEDUCACIÓN\n2020\nHABILIDADES\nIDIOMAS\nPROYECTOS\nCERTIFICACIONES",
  legitimateNumbers: "CANDIDATURA F\nEXPERIENCIA\n2019\n2021\n- Reduje el tiempo un 25%, de 40 a 30 ms.\n- Gestioné $1.500 y 3,5 jornadas.\n3\n3\n3\nEDUCACIÓN\n2022",
};

export function proposedResponse(): AtsResponse {
  return {
    ats_affinity_score: 65,
    technical_skill_gaps: ["Kubernetes"],
    changelog: [],
    tailored_cv: {
      professional_summary: "Resumen IA sin respaldo: especialista con 20 años.",
      optimized_experience: [{ company: "Empresa inventada", role: "CTO", bullet_points: ["Migré a Kubernetes y ahorré $50.000."] }],
    },
  };
}
