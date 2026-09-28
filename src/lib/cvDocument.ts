import { createCvSourceSnapshot, normalizeCvSource } from "./cvProfile";
import type { AtsResponse, ChangelogEntry, CvChangeDecision, CvChangeStatus, CvDocument, CvDocumentSection, CvSourceSnapshot, CvSourceWarning, OptimizeResult, OptimizeSubmission } from "./types";

export const CV_SOURCE_WARNING_MESSAGES: Record<CvSourceWarning, string> = {
  insufficient_text: "El texto fuente es insuficiente. Revisa la extracción o pega el contenido completo; no se han completado datos faltantes.",
  uncertain_structure: "No se puede confirmar la estructura de las secciones. Se conserva el orden del texto enviado, sin reconstruir relaciones.",
  possible_layout_noise: "Puede haber columnas, tablas, números de página o líneas repetidas. Se conservan sin descartar contenido; revisa el texto extraído.",
  analysis_truncated: "La IA solo analiza los primeros 15.000 caracteres. El documento conserva también el resto del texto enviado.",
};

export const CV_CHANGE_STATUS_MESSAGES: Record<CvChangeStatus, string> = {
  verified: "No aplicada: cambio de formato con contenido idéntico, pendiente de tu confirmación.",
  user_applied: "Aplicada por tu confirmación en la vista previa y el PDF. La conservación de los hechos no ha sido verificada automáticamente.",
  unchanged: "Sin cambios: el texto ya coincide con la fuente.",
  unmatched: "No aplicada: no coincide con una línea completa del CV enviado.",
  ambiguous: "No aplicada: la frase aparece más de una vez; no se puede determinar a cuál corresponde.",
  conflict: "No aplicada: hay varias propuestas para la misma línea.",
  protected: "No aplicada: se conserva este dato o sección fuente sin reinterpretarlo.",
  unverified: "No aplicada: revisa si la reformulación conserva tus hechos antes de confirmarla. No se puede verificar automáticamente su significado.",
  invalid: "No aplicada: la propuesta está vacía o contiene varias líneas. No se puede sustituir una línea fuente con ella.",
};

export function canReviewCvChange(change: CvChangeDecision): boolean {
  return change.status === "verified" || change.status === "unverified" || change.status === "user_applied";
}

function phraseText(text: string): string {
  return normalizeCvSource(text).replace(/^[•·*\-–—] +(?=\p{L})/u, "");
}

function pdfUnavailableReason(sections: readonly CvDocumentSection[]): string | null {
  const text = sections.flatMap((section) => [section.heading?.text ?? "", ...section.lines.map((line) => line.text)]).join("\n");
  if (!text.trim()) return "No hay texto fuente para generar el PDF. Pega el contenido completo de tu CV.";
  if (/[^\n\x20-\x7E\u00A0-\u00FF€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]/u.test(text)) {
    return "El PDF no está disponible porque la fuente actual no puede representar todos los caracteres de tu CV. Copia el texto de la vista previa para conservarlos.";
  }
  return null;
}

export function assembleCvDocument(source: CvSourceSnapshot, proposals: readonly ChangelogEntry[], confirmedProposalIndices: readonly number[] = []): CvDocument {
  const confirmed = new Set(confirmedProposalIndices);
  const sourceLines = source.sections.flatMap((section) => [
    ...(section.heading ? [{ line: section.heading, section, isHeading: true }] : []),
    ...section.lines.map((line) => ({ line, section, isHeading: false })),
  ]);
  const matches = proposals.map((proposal) => {
    const original = phraseText(proposal.original_phrase);
    return original ? sourceLines.filter(({ line }) => phraseText(line.text) === original) : [];
  });
  const changes: CvChangeDecision[] = proposals.map((proposal, proposalIndex) => {
    const candidates = matches[proposalIndex];
    const candidate = candidates.length === 1 ? candidates[0] : null;
    let status: CvChangeStatus;
    if (!candidate) {
      status = candidates.length ? "ambiguous" : "unmatched";
    } else if (matches.filter((items) => items.length === 1 && items[0].line.id === candidate.line.id).length > 1) {
      status = "conflict";
    } else if (candidate.isHeading || !["summary", "experience"].includes(candidate.section.kind) || (candidate.section.kind === "experience" && !/^[•·*\-–—]\s+\p{L}/u.test(candidate.line.text))) {
      status = "protected";
    } else if (!/[\p{L}\p{N}]/u.test(proposal.optimized_phrase) || /[\n\u2028\u2029]/u.test(normalizeCvSource(proposal.optimized_phrase))) {
      status = "invalid";
    } else if (phraseText(proposal.optimized_phrase) !== phraseText(candidate.line.text)) {
      status = "unverified";
    } else {
      status = normalizeCvSource(proposal.optimized_phrase) === candidate.line.text ? "unchanged" : "verified";
    }
    if (confirmed.has(proposalIndex) && (status === "verified" || status === "unverified")) status = "user_applied";
    return Object.freeze({ proposalIndex, sourceLineId: candidate?.line.id ?? null, status });
  });
  const applied = new Map(changes.filter((change) => change.status === "user_applied").map((change) => [change.sourceLineId, change.proposalIndex]));
  const sections = source.sections.map((section) => Object.freeze({
    ...section,
    lines: Object.freeze(section.lines.map((line) => {
      const proposalIndex = applied.get(line.id) ?? null;
      return Object.freeze({
        id: line.id,
        text: proposalIndex === null ? line.text : normalizeCvSource(proposals[proposalIndex].optimized_phrase),
        sourceText: line.text,
        proposalIndex,
      });
    })),
  }));
  return Object.freeze({ source, sections: Object.freeze(sections), changes: Object.freeze(changes), pdfUnavailableReason: pdfUnavailableReason(sections) });
}

export function cvDocumentText(document: CvDocument): string {
  return document.sections.flatMap((section) => [
    ...(section.heading ? [section.heading.text] : []),
    ...section.lines.map((line) => line.text),
  ]).join("\n");
}

export function createOptimizeSubmission(cvText: string, jobText: string): OptimizeSubmission {
  const source = createCvSourceSnapshot(cvText);
  return Object.freeze({ source, request: Object.freeze({ user_cv_text: source.text, job_description_text: jobText }) });
}

export function completeOptimizeSubmission<T extends AtsResponse>(submission: OptimizeSubmission, response: T) {
  const changelog = Object.freeze(response.changelog.map((proposal) => Object.freeze({ ...proposal })));
  return { ...response, changelog, submission, document: assembleCvDocument(submission.source, changelog) };
}

export function reviewCvProposal(result: OptimizeResult, proposalIndex: number, confirmed: boolean): OptimizeResult {
  const decision = result.document.changes.find((change) => change.proposalIndex === proposalIndex);
  if (!decision || !canReviewCvChange(decision) || (decision.status === "user_applied") === confirmed) return result;
  const confirmedIndices = result.document.changes
    .filter((change) => change.status === "user_applied" && change.proposalIndex !== proposalIndex)
    .map((change) => change.proposalIndex);
  if (confirmed) confirmedIndices.push(proposalIndex);
  return { ...result, document: assembleCvDocument(result.submission.source, result.changelog, confirmedIndices) };
}
