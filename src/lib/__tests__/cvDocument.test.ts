import { describe, expect, it } from "vitest";
import { assembleCvDocument, canReviewCvChange, completeOptimizeSubmission, createOptimizeSubmission, cvDocumentText, reviewCvProposal } from "../cvDocument";
import { createCvSourceSnapshot, normalizeCvSource } from "../cvProfile";
import { buildCvSourcePrompt, buildUserPrompt, SYSTEM_PROMPT } from "../prompt";
import type { ChangelogEntry, CvDocument } from "../types";
import { fidelityFixtures, proposedResponse, singleColumnCv } from "./fixtures/cvFidelity";
import { getCvTailoringUnits } from "../cvTailoring";
import { administrativeJob, inlineAdministrativeCv, originalAdministrativeDuties } from "./fixtures/cvTailoring";

function proposal(original_phrase: string, optimized_phrase: string): ChangelogEntry {
  return { original_phrase, optimized_phrase, reason: "Propuesta sintética" };
}

function allLines(document: CvDocument) {
  return document.sections.flatMap((section) => [...(section.heading ? [section.heading] : []), ...section.lines]);
}

describe("documento fuente sin pérdida", () => {
  it.each(Object.entries(fidelityFixtures))("preserva líneas, duplicados legítimos y orden: %s", (_, raw) => {
    const source = createCvSourceSnapshot(raw);
    const document = assembleCvDocument(source, []);
    expect(cvDocumentText(document)).toBe(normalizeCvSource(raw));
    expect(allLines(document).map((line) => line.text)).toEqual(source.text ? source.text.split("\n") : []);
    expect(new Set(allLines(document).map((line) => line.id)).size).toBe(allLines(document).length);
    expect(document.source).toBe(source);
  });

  it("conserva encabezados originales, secciones repetidas y vacías sin inventar títulos", () => {
    const source = createCvSourceSnapshot("Education:\n2020\nEXPERIENCIA\nEXPERIENCIA\nLanguages");
    expect(source.sections.map((section) => section.heading?.text)).toEqual(["Education:", "EXPERIENCIA", "EXPERIENCIA", "Languages"]);
    expect(new Set(source.sections.map((section) => section.id)).size).toBe(4);
    expect(source.warnings).toContain("uncertain_structure");
    expect(source.sections[1].lines).toEqual([]);
  });

  it("normaliza CRLF y espacios sin quitar números, Unicode, repeticiones ni texto largo", () => {
    const raw = "  PERFIL\r\nAño 2020  y  C++  \r\n你好\r\n" + "Contenido conservado.\n".repeat(900) + "FINAL";
    const source = createCvSourceSnapshot(raw);
    expect(source.text).toContain("Año 2020 y C++\n你好");
    expect(source.text.endsWith("FINAL")).toBe(true);
    expect(source.warnings).toContain("analysis_truncated");
    expect(cvDocumentText(assembleCvDocument(source, []))).toBe(source.text);
    expect(buildCvSourcePrompt(source)).not.toContain("FINAL");
  });

  it("avisa de extracción insuficiente, ruido y columnas sin arreglar ni descartar datos", () => {
    expect(createCvSourceSnapshot("").warnings).toContain("insufficient_text");
    expect(createCvSourceSnapshot(fidelityFixtures.twoColumns).warnings).toContain("possible_layout_noise");
    expect(createCvSourceSnapshot(fidelityFixtures.noisyPdf).warnings).toContain("possible_layout_noise");
    expect(createCvSourceSnapshot("Texto sin secciones reconocibles").warnings).toContain("uncertain_structure");
    expect(createCvSourceSnapshot(null).text).toBe("");
  });

  it("el prompt usa exclusivamente texto fuente, no estimaciones del perfil", () => {
    const source = createCvSourceSnapshot(singleColumnCv);
    expect(buildCvSourcePrompt(source)).toContain(source.text);
    expect(buildCvSourcePrompt(source)).not.toContain("Años de experiencia estimados");
    expect(buildCvSourcePrompt(source)).not.toContain("Skills detectadas");
  });

  it("prompt y ensamblador comparten unidades literales, sin habilitar la línea mixta completa", () => {
    const source = createCvSourceSnapshot(inlineAdministrativeCv);
    const units = getCvTailoringUnits(source).filter((unit) => unit.editable && unit.unique);
    expect(units.map((unit) => unit.text)).toEqual([originalAdministrativeDuties]);
    expect(units[0]).toMatchObject({ kind: "inline_experience", sourceLineId: "line-0" });
    expect(source.sections[0].lines[0].text.slice(units[0].start, units[0].end)).toBe(originalAdministrativeDuties);
    const prompt = buildCvSourcePrompt(source);
    expect(prompt).toContain(source.text);
    expect(JSON.parse(prompt.split("\n").at(-1)!)).toEqual([originalAdministrativeDuties]);
    expect(SYSTEM_PROMPT).toContain("Jamás inventes tecnologías, lenguajes o experiencia");
    expect(SYSTEM_PROMPT).toContain("El CV fuente es la única evidencia");
    expect(SYSTEM_PROMPT).toContain("tailored_cv y changelog son propuestas");
    expect(SYSTEM_PROMPT).toContain("No uses fragmentos");
    expect(buildUserPrompt(prompt, administrativeJob)).toContain("No añadas funciones, reportes, idiomas ni programación");
  });

  it("no anuncia unidades ambiguas ni unidades incompletas fuera del límite de análisis", () => {
    const duplicate = createCvSourceSnapshot("PERFIL\nDesarrollo web.\nDesarrollo web.");
    expect(JSON.parse(buildCvSourcePrompt(duplicate).split("\n").at(-1)!)).toEqual([]);
    const boundary = createCvSourceSnapshot("X".repeat(14_800) + "\n" + inlineAdministrativeCv);
    const unit = getCvTailoringUnits(boundary).find((item) => item.kind === "inline_experience")!;
    expect(unit.sourceEnd).toBeGreaterThan(15_000);
    expect(unit.sourceEnd - unit.text.length).toBeLessThan(15_000);
    expect(JSON.parse(buildCvSourcePrompt(boundary).split("\n").at(-1)!)).toEqual([]);
    expect(cvDocumentText(assembleCvDocument(boundary, []))).toBe(boundary.text);
  });

  it("mantiene la vía de líneas completas elegibles en el prompt", () => {
    const prompt = buildCvSourcePrompt(createCvSourceSnapshot(singleColumnCv));
    const units: string[] = JSON.parse(prompt.split("\n").at(-1)!);
    expect(units).toContain("Desarrollo de interfaces con React y TypeScript.");
    expect(units).toContain("- Mantuve 3 módulos con React para 40.000 usuarios.");
    expect(units).not.toContain("Ene 2020 - Dic 2022");
    expect(units).not.toContain("React, TypeScript, SQL básico");
  });
});

describe("correspondencia y verificación conservadora", () => {
  it("aplica un cambio de viñeta a una única línea sin perder hechos ni duplicar contenido", () => {
    const source = createCvSourceSnapshot(singleColumnCv);
    const original = "- Mantuve 3 módulos con React para 40.000 usuarios.";
    const optimized = "• Mantuve 3 módulos con React para 40.000 usuarios.";
    const document = assembleCvDocument(source, [proposal(original, optimized)], [0]);
    expect(document.changes[0].status).toBe("user_applied");
    const changed = allLines(document).find((line) => line.id === document.changes[0].sourceLineId);
    expect(changed).toMatchObject({ text: optimized, sourceText: original, proposalIndex: 0 });
    expect(cvDocumentText(document)).toBe(source.text.replace(original, optimized));
    expect(source.text).toContain(original);
  });

  it.each([
    ["No existe en el CV", "Otra frase", "unmatched"],
    ["React", "Kubernetes", "unmatched"],
    ["", "Texto inventado", "unmatched"],
    ["- Mantuve 3 módulos con React para 40.000 usuarios.", "", "invalid"],
    ["- Mantuve 3 módulos con React para 40.000 usuarios.", "- Mantuve 8 módulos con React para 40.000 usuarios.", "unverified"],
    ["- Mantuve 3 módulos con React para 40.000 usuarios.", "- Mantuve 3 módulos con Kubernetes para 40.000 usuarios.", "unverified"],
    ["- No utilicé Kubernetes en producción.", "- Utilicé Kubernetes en producción.", "unverified"],
    ["- Resolví incidencias con SQL básico.", "- Lideré incidencias con SQL básico.", "unverified"],
    ["- Resolví incidencias con SQL básico.", "- Resolví incidencias con SQL avanzado.", "unverified"],
    ["cv-a@example.invalid", "cv-b@example.invalid", "protected"],
    ["Ene 2020 - Dic 2022", "Ene 2020 - Dic 2025", "protected"],
    ["Organización de prueba A — Desarrollo frontend", "• Organización de prueba A — Desarrollo frontend", "protected"],
    ["EXPERIENCIA", "Experiencia profesional", "protected"],
  ])("no aplica cambios sin respaldo: %s", (original, optimized, status) => {
    const source = createCvSourceSnapshot(singleColumnCv);
    const document = assembleCvDocument(source, [proposal(original, optimized)]);
    expect(document.changes[0].status).toBe(status);
    expect(cvDocumentText(document)).toBe(source.text);
  });

  it("no mueve hechos entre empleos ni aplica frases multilínea", () => {
    const source = createCvSourceSnapshot("EXPERIENCIA\n- Usé React en A.\n- Usé SQL en B.");
    const document = assembleCvDocument(source, [proposal("- Usé React en A.", "- Usé SQL en A."), proposal("- Usé React en A.\n- Usé SQL en B.", "- Usé React y SQL en A.")]);
    expect(document.changes.map((change) => change.status)).toEqual(["unverified", "unmatched"]);
    expect(cvDocumentText(document)).toBe(source.text);
  });

  it("no confunde números negativos con viñetas", () => {
    const source = createCvSourceSnapshot("PERFIL\n- 5 grados\n-5 grados");
    const document = assembleCvDocument(source, [proposal("- 5 grados", "5 grados"), proposal("-5 grados", "5 grados")]);
    expect(document.changes.every((change) => change.status === "unverified")).toBe(true);
    expect(cvDocumentText(document)).toBe(source.text);
  });

  it("no acepta saltos de línea escondidos detrás de una viñeta", () => {
    const source = createCvSourceSnapshot("PERFIL\nDesarrollo web.");
    const document = assembleCvDocument(source, [proposal("Desarrollo web.", "•\nDesarrollo web.")]);
    expect(document.changes[0].status).toBe("invalid");
    expect(cvDocumentText(document)).toBe(source.text);
  });

  it("rechaza correspondencias ambiguas y conserva cada aparición", () => {
    const source = createCvSourceSnapshot("EXPERIENCIA\n- Usé React.\nEMPRESA B\n- Usé React.");
    const document = assembleCvDocument(source, [proposal("Usé React.", "• Usé React.")]);
    expect(document.changes[0]).toMatchObject({ status: "ambiguous", sourceLineId: null });
    expect(cvDocumentText(document)).toBe(source.text);
  });

  it("rechaza propuestas en conflicto sin favorecer el orden de la IA", () => {
    const source = createCvSourceSnapshot("EXPERIENCIA\n- Usé React.");
    const proposals = [proposal("Usé React.", "• Usé React."), proposal("- Usé React.", "* Usé React.")];
    const document = assembleCvDocument(source, proposals);
    expect(document.changes.map((change) => change.status)).toEqual(["conflict", "conflict"]);
    expect(cvDocumentText(document)).toBe(source.text);
    expect(cvDocumentText(assembleCvDocument(source, proposals.toReversed()))).toBe(source.text);
  });

  it("un no-op no se presenta como cambio aplicado", () => {
    const source = createCvSourceSnapshot("PERFIL\nDesarrollo web.");
    expect(assembleCvDocument(source, [proposal("Desarrollo web.", "Desarrollo web.")]).changes[0].status).toBe("unchanged");
  });
});

describe("revisión explícita de propuestas", () => {
  const original = "- Mantuve 3 módulos con React para 40.000 usuarios.";
  const optimized = "- Realicé el mantenimiento de 3 módulos con React para 40.000 usuarios.";

  function resultWithProposals() {
    return completeOptimizeSubmission(createOptimizeSubmission(singleColumnCv, "Oferta sintética"), {
      ...proposedResponse(),
      changelog: [
        proposal(original, optimized),
        proposal("Desarrollo de interfaces con React y TypeScript.", "Desarrollo de interfaces usando React y TypeScript."),
      ],
    });
  }

  it("no aplica siquiera cambios de formato sin selección explícita", () => {
    const source = createCvSourceSnapshot(singleColumnCv);
    const document = assembleCvDocument(source, [proposal(original, original.replace("-", "•"))]);
    expect(document.changes[0].status).toBe("verified");
    expect(canReviewCvChange(document.changes[0])).toBe(true);
    expect(cvDocumentText(document)).toBe(source.text);
  });

  it("aplica una reformulación semántica solo tras confirmarla y al retirarla recupera exactamente la fuente", () => {
    const result = resultWithProposals();
    expect(result.document.changes[0].status).toBe("unverified");
    expect(cvDocumentText(result.document)).toBe(singleColumnCv);
    const applied = reviewCvProposal(result, 0, true);
    expect(applied.document.changes[0].status).toBe("user_applied");
    expect(cvDocumentText(applied.document)).toBe(singleColumnCv.replace(original, optimized));
    expect(allLines(applied.document).find((line) => line.id === applied.document.changes[0].sourceLineId)).toMatchObject({
      text: optimized, sourceText: original, proposalIndex: 0,
    });
    expect(applied.submission).toBe(result.submission);
    expect(applied.document.source).toBe(result.document.source);
    expect(allLines(applied.document).map((line) => line.id)).toEqual(allLines(result.document).map((line) => line.id));
    expect(applied.submission.request.user_cv_text).toBe(singleColumnCv);
    expect(cvDocumentText(result.document)).toBe(singleColumnCv);
    const withdrawn = reviewCvProposal(applied, 0, false);
    expect(withdrawn.document).toEqual(result.document);
    expect(cvDocumentText(withdrawn.document)).toBe(singleColumnCv);
  });

  it("cada selección es independiente y se retira sin modificar otras decisiones", () => {
    const result = resultWithProposals();
    const both = reviewCvProposal(reviewCvProposal(result, 0, true), 1, true);
    expect(both.document.changes.map((change) => change.status)).toEqual(["user_applied", "user_applied"]);
    const justSecond = reviewCvProposal(both, 0, false);
    expect(justSecond.document).toEqual(reviewCvProposal(result, 1, true).document);
    expect(reviewCvProposal(justSecond, 1, false).document).toEqual(result.document);
    expect(reviewCvProposal(reviewCvProposal(result, 1, true), 0, true).document).toEqual(both.document);
  });

  it.each([
    ["sin correspondencia", "PERFIL\nDesarrollo web.", [proposal("Otra línea.", "Nueva redacción.")], "unmatched"],
    ["ambigua", "PERFIL\nDesarrollo web.\nDesarrollo web.", [proposal("Desarrollo web.", "Desarrollo de interfaces web.")], "ambiguous"],
    ["en conflicto", "PERFIL\nDesarrollo web.", [proposal("Desarrollo web.", "Desarrollo de interfaces web."), proposal("Desarrollo web.", "Desarrollo de sitios web.")], "conflict"],
    ["protegida", "CONTACTO\ncv-a@example.invalid", [proposal("cv-a@example.invalid", "cv-b@example.invalid")], "protected"],
    ["cabecera protegida", "PERFIL\nDesarrollo web.", [proposal("PERFIL", "Resumen")], "protected"],
    ["fecha protegida", "EXPERIENCIA\n2020 - 2024", [proposal("2020 - 2024", "2020 - 2026")], "protected"],
    ["sin cambios", "PERFIL\nDesarrollo web.", [proposal("Desarrollo web.", "Desarrollo web.")], "unchanged"],
    ["vacía", "PERFIL\nDesarrollo web.", [proposal("Desarrollo web.", "  ")], "invalid"],
    ["solo viñeta", "PERFIL\nDesarrollo web.", [proposal("Desarrollo web.", "•")], "invalid"],
    ["multilínea", "PERFIL\nDesarrollo web.", [proposal("Desarrollo web.", "Desarrollo web.\nEXPERIENCIA")], "invalid"],
  ] as const)("no puede forzarse una propuesta no elegible: %s", (_, raw, proposals, status) => {
    const source = createCvSourceSnapshot(raw);
    const forced = assembleCvDocument(source, proposals, [0, 1, -1, 100]);
    expect(forced.changes[0].status).toBe(status);
    expect(forced.changes.every((change) => !canReviewCvChange(change))).toBe(true);
    expect(cvDocumentText(forced)).toBe(source.text);
    const result = completeOptimizeSubmission(createOptimizeSubmission(raw, "Oferta"), { ...proposedResponse(), changelog: [...proposals] });
    expect(reviewCvProposal(result, 0, true)).toBe(result);
  });

  it("ignora índices inválidos y decisiones repetidas", () => {
    const result = resultWithProposals();
    for (const index of [-1, 999, NaN, 0.5]) expect(reviewCvProposal(result, index, true)).toBe(result);
    expect(reviewCvProposal(result, 0, false)).toBe(result);
    const applied = reviewCvProposal(result, 0, true);
    expect(reviewCvProposal(applied, 0, true)).toBe(applied);
  });

  it("una nueva optimización no hereda confirmaciones aunque coincidan los índices", () => {
    const applied = reviewCvProposal(resultWithProposals(), 0, true);
    const next = resultWithProposals();
    expect(next.document.changes.every((change) => change.status !== "user_applied")).toBe(true);
    expect(next.submission).not.toBe(applied.submission);
    expect(cvDocumentText(next.document)).toBe(singleColumnCv);
  });

  it("congela las propuestas recibidas para no confirmar una versión mutada que el usuario no revisó", () => {
    const response = { ...proposedResponse(), changelog: [proposal(original, optimized)] };
    const result = completeOptimizeSubmission(createOptimizeSubmission(singleColumnCv, "Oferta"), response);
    response.changelog[0].optimized_phrase = "Otra propuesta que no se mostró";
    expect(Object.isFrozen(result.changelog[0])).toBe(true);
    expect(Object.isFrozen(result.changelog)).toBe(true);
    expect(cvDocumentText(reviewCvProposal(result, 0, true).document)).toBe(singleColumnCv.replace(original, optimized));
  });
});

describe("instantánea y renderizado", () => {
  it("el resultado usa la instantánea enviada aunque el formulario cambie durante o después de la petición", async () => {
    let formCv = singleColumnCv;
    let formJob = "Oferta sintética A";
    const submission = createOptimizeSubmission(formCv, formJob);
    const requestBody = JSON.stringify(submission.request);
    formCv = "CV nuevo";
    formJob = "Oferta nueva";
    const response = await Promise.resolve(proposedResponse());
    const result = completeOptimizeSubmission(submission, response);
    expect(JSON.parse(requestBody).user_cv_text).toBe(result.document.source.text);
    expect(result.submission.request.job_description_text).toBe("Oferta sintética A");
    expect(cvDocumentText(result.document)).toBe(singleColumnCv);
    expect(cvDocumentText(result.document)).not.toContain(formCv);
    expect(result.submission.request.job_description_text).not.toBe(formJob);
    expect(cvDocumentText(result.document)).not.toContain("Empresa inventada");
    expect(cvDocumentText(result.document)).not.toContain("20 años");
    expect(Object.isFrozen(submission.source.sections[0].lines)).toBe(true);
    expect(Object.isFrozen(submission.source.sections[0].lines[0])).toBe(true);
    expect(Object.isFrozen(result.document.sections)).toBe(true);
  });

  it("no cambia un documento ensamblado cuando se muta la respuesta IA", () => {
    const response = proposedResponse();
    response.changelog = [proposal("Desarrollo de interfaces con React y TypeScript.", "• Desarrollo de interfaces con React y TypeScript.")];
    const result = completeOptimizeSubmission(createOptimizeSubmission(singleColumnCv, "Oferta"), response);
    const before = cvDocumentText(result.document);
    response.changelog[0].optimized_phrase = "Contenido nuevo";
    expect(cvDocumentText(result.document)).toBe(before);
  });

  it("bloquea PDF vacío o con glifos no representables, conservando el texto en preview", () => {
    expect(assembleCvDocument(createCvSourceSnapshot(""), []).pdfUnavailableReason).toBeTruthy();
    const document = assembleCvDocument(createCvSourceSnapshot(fidelityFixtures.multilingual), []);
    expect(document.pdfUnavailableReason).toBeTruthy();
    expect(cvDocumentText(document)).toContain("中文项目");
    expect(assembleCvDocument(createCvSourceSnapshot(singleColumnCv), []).pdfUnavailableReason).toBeNull();
  });
});
