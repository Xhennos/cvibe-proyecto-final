export const sourceCv = 'Perfil de prueba QA, asistente administrativo. Experiencia: Empresa ficticia Alfa, asistente administrativo, enero2023 a diciembre2025. Registro y revisión de facturas en Excel, actualización de inventario, atención telefónica y coordinación de agendas. Educación: bachillerato comercial completado2022. Habilidades: Excel intermedio, organización documental, comunicación en español. Idiomas: español nativo.';
export const jobText = 'Empresa ficticia Beta busca asistente administrativo en Panamá. Requisitos: bachillerato, dos años de experiencia, Excel intermedio, registro de facturas y control de inventario, organización y atención telefónica. Funciones: mantener registros, apoyar agendas y elaborar reportes mensuales. No requiere inglés ni programación.';
export const sourceDuty = 'Registro y revisión de facturas en Excel, actualización de inventario, atención telefónica y coordinación de agendas.';
export const appliedDuty = 'Registro y revisión de facturas utilizando Excel, actualización de inventario, atención telefónica y apoyo en la coordinación de agendas.';
export const appliedCv = sourceCv.replace(sourceDuty, appliedDuty);
export const forbiddenFacts = ['reportes mensuales', 'inglés', 'programación', 'Empresa ficticia Beta'];

export function optimizeResponse() {
  return {
    ats_affinity_score: 85,
    technical_skill_gaps: [],
    changelog: [{ original_phrase: sourceDuty, optimized_phrase: appliedDuty, reason: 'Reformulación sintética de funciones ya presentes, pendiente de revisión humana.' }],
    tailored_cv: {
      professional_summary: 'Propuesta sintética ajena a la fuente: inglés y programación.',
      optimized_experience: [{ company: 'Empresa ficticia Beta', role: 'Analista', bullet_points: ['Elaboración de reportes mensuales.'] }],
    },
    remaining: 4,
    pdf_allowed: true,
    cover_letter_available: false,
  };
}

export function expectedCv(state) {
  if (!['pending', 'applied', 'removed'].includes(state)) throw new Error('INVALID_DELIVERY_STATE');
  return state === 'applied' ? appliedCv : sourceCv;
}

export function normalizedText(text) {
  return text.replace(/\r\n?/gu, '\n').replace(/\n/gu, ' ').normalize('NFC');
}

export function checkDocumentText(text, state) {
  const normalized = normalizedText(text);
  if (forbiddenFacts.some((fact) => normalized.toLowerCase().includes(fact.toLowerCase()))) throw new Error('INVENTED_FACT_IN_DOCUMENT');
  if (normalized !== normalizedText(expectedCv(state))) throw new Error('DOCUMENT_PARITY_FAILED');
  return { parity: true, order: true, noInventedFacts: true };
}

export function matchesJsonBody(raw, expected) {
  if (typeof raw !== 'string' || raw.length > 4096) return false;
  try {
    const body = JSON.parse(raw);
    return body !== null && typeof body === 'object' && !Array.isArray(body)
      && Object.keys(body).length === Object.keys(expected).length
      && Object.entries(expected).every(([key, value]) => Object.hasOwn(body, key) && body[key] === value);
  } catch { return false; }
}

export const matrixError = 'Error sintético QA previsto. Reintenta con los mismos datos.';

export const matrixMessages = Object.freeze({
  pending: '1 propuesta pendiente de tu confirmación. Ninguna adaptación aplicada: la vista previa y el PDF aún conservan el texto del CV enviado.',
  applied: 'La vista previa y el PDF incorporan solo las propuestas que has confirmado.',
  noChanges: 'No hay propuestas pendientes que puedas confirmar. La vista previa y el PDF conservan el texto del CV enviado, sin adaptaciones aplicadas.',
  proposalPending: 'Propuesta 1. No aplicada: revisa si la reformulación conserva tus hechos antes de confirmarla. No se puede verificar automáticamente su significado.',
  proposalApplied: 'Propuesta 1. Aplicada por tu confirmación en la vista previa y el PDF. La conservación de los hechos no ha sido verificada automáticamente.',
});

export function matrixResponse(variant) {
  if (variant === 'error') return { action: 'hold', code: 503, body: { error: matrixError } };
  if (!['tailored', 'no-changes'].includes(variant)) throw new Error('INVALID_MATRIX_VARIANT');
  const body = optimizeResponse();
  body.remaining = variant === 'tailored' ? 4 : 3;
  if (variant === 'no-changes') body.changelog = [];
  return { action: 'fixture', code: 200, body };
}
