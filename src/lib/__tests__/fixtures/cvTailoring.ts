import type { AtsResponse, ChangelogEntry } from "../../types";

export const inlineAdministrativeCv = "Perfil de prueba QA, asistente administrativo. Experiencia: Empresa ficticia Alfa, asistente administrativo, enero2023 a diciembre2025. Registro y revisión de facturas en Excel, actualización de inventario, atención telefónica y coordinación de agendas. Educación: bachillerato comercial completado2022. Habilidades: Excel intermedio, organización documental, comunicación en español. Idiomas: español nativo.";

export const administrativeJob = "Empresa ficticia Beta busca asistente administrativo en Panamá. Requisitos: bachillerato, dos años de experiencia, Excel intermedio, registro de facturas y control de inventario, organización y atención telefónica. Funciones: mantener registros, apoyar agendas y elaborar reportes mensuales. No requiere inglés ni programación.";

export const originalAdministrativeDuties = "Registro y revisión de facturas en Excel, actualización de inventario, atención telefónica y coordinación de agendas.";
export const optimizedAdministrativeDuties = "Registro y revisión de facturas utilizando Excel, actualización de inventario, atención telefónica y apoyo en la coordinación de agendas.";

export const syntheticAdministrativeProposal: ChangelogEntry = {
  original_phrase: originalAdministrativeDuties,
  optimized_phrase: optimizedAdministrativeDuties,
  reason: "Reformulación sintética de funciones ya presentes, pendiente de revisión humana.",
};

export function syntheticAdministrativeResponse(): AtsResponse {
  return {
    ats_affinity_score: 85,
    technical_skill_gaps: [],
    changelog: [{ ...syntheticAdministrativeProposal }],
    tailored_cv: {
      professional_summary: "Propuesta sintética ajena a la fuente: inglés y programación.",
      optimized_experience: [{ company: "Empresa ficticia Beta", role: "Analista", bullet_points: ["Elaboración de reportes mensuales."] }],
    },
  };
}
