import { describe, expect, it } from "vitest";
import { assembleCvDocument, canReviewCvChange, completeOptimizeSubmission, createOptimizeSubmission, CV_CHANGE_STATUS_MESSAGES, cvDocumentText, reviewCvProposal } from "../cvDocument";
import { createCvSourceSnapshot } from "../cvProfile";
import { administrativeJob, inlineAdministrativeCv, optimizedAdministrativeDuties, originalAdministrativeDuties, syntheticAdministrativeProposal, syntheticAdministrativeResponse } from "./fixtures/cvTailoring";

describe("adaptación de experiencia inline con fuente literal", () => {
  it("conserva el fixture de una sola línea clasificado como header y requiere confirmación", () => {
    expect(inlineAdministrativeCv.split("\n")).toHaveLength(1);
    const source = createCvSourceSnapshot(inlineAdministrativeCv);
    expect(source.sections).toHaveLength(1);
    expect(source.sections[0].kind).toBe("header");
    const document = assembleCvDocument(source, [syntheticAdministrativeProposal]);
    expect(document.changes[0]).toMatchObject({ status: "unverified", sourceLineId: "line-0" });
    expect(cvDocumentText(document)).toBe(inlineAdministrativeCv);
  });

  it("aplica solo la oración completa y retirar restaura exactamente fuente, orden e identificadores", () => {
    const submission = createOptimizeSubmission(inlineAdministrativeCv, administrativeJob);
    const result = completeOptimizeSubmission(submission, syntheticAdministrativeResponse());
    const applied = reviewCvProposal(result, 0, true);
    expect(applied.document.changes[0].status).toBe("user_applied");
    const start = inlineAdministrativeCv.indexOf(originalAdministrativeDuties);
    const end = start + originalAdministrativeDuties.length;
    const expected = inlineAdministrativeCv.slice(0, start) + optimizedAdministrativeDuties + inlineAdministrativeCv.slice(end);
    expect(cvDocumentText(applied.document)).toBe(expected);
    expect(applied.document.sections[0].lines[0]).toEqual({ id: "line-0", text: expected, sourceText: inlineAdministrativeCv, proposalIndex: 0 });
    expect(applied.document.source).toBe(submission.source);
    expect(submission.request.user_cv_text).toBe(inlineAdministrativeCv);
    expect(applied.changelog[0].original_phrase).toBe(originalAdministrativeDuties);
    expect(cvDocumentText(applied.document)).not.toMatch(/reportes mensuales|inglés|programación|Empresa ficticia Beta/);
    expect(reviewCvProposal(applied, 0, true)).toBe(applied);
    const removed = reviewCvProposal(applied, 0, false);
    expect(removed.document).toEqual(result.document);
    expect(cvDocumentText(removed.document)).toBe(inlineAdministrativeCv);
    expect(reviewCvProposal(removed, 0, false)).toBe(removed);
  });

  it.each([
    "actualización de inventario, atención telefónica y coordinación de agendas",
    "actualización de inventario, atención telefónica y coordinación de agendas.",
    originalAdministrativeDuties.slice(0, -1),
    "Registro y revisión de facturas en Excel",
    "Empresa ficticia Alfa, asistente administrativo, enero2023 a diciembre2025.",
    "asistente administrativo",
    "enero2023 a diciembre2025",
    "Educación: bachillerato comercial completado2022.",
    "Habilidades: Excel intermedio, organización documental, comunicación en español.",
    "Idiomas: español nativo.",
    "coordinación de agendas. Educación: bachillerato comercial completado2022.",
    originalAdministrativeDuties + " Educación: bachillerato comercial completado2022.",
  ])("rechaza incluso con confirmación forzada originales parciales, protegidos o cruzados: %s", (original) => {
    const entries = [{ ...syntheticAdministrativeProposal, original_phrase: original }];
    const document = assembleCvDocument(createCvSourceSnapshot(inlineAdministrativeCv), entries, [0]);
    expect(canReviewCvChange(document.changes[0])).toBe(false);
    expect(cvDocumentText(document)).toBe(inlineAdministrativeCv);
  });

  it("no hace editable la línea mixta completa", () => {
    const document = assembleCvDocument(createCvSourceSnapshot(inlineAdministrativeCv), [{ ...syntheticAdministrativeProposal, original_phrase: inlineAdministrativeCv }], [0]);
    expect(document.changes[0].status).toBe("protected");
    expect(cvDocumentText(document)).toBe(inlineAdministrativeCv);
  });

  it.each([
    inlineAdministrativeCv.replace("Experiencia:", "Trayectoria no delimitada"),
    inlineAdministrativeCv.replace("diciembre2025.", "diciembre2025;"),
    inlineAdministrativeCv.replace("asistente administrativo, enero2023", "enero2023"),
    inlineAdministrativeCv.replace("Empresa ficticia Alfa", "Empresa ficticia S.A."),
    inlineAdministrativeCv.replace("Educación:", "Notas sin sección:"),
    inlineAdministrativeCv.replace("Educación:", "Educación"),
    "HABILIDADES\n" + inlineAdministrativeCv,
  ])("bloquea contexto sin límites inequívocos y no infiere empleos", (raw) => {
    const document = assembleCvDocument(createCvSourceSnapshot(raw), [syntheticAdministrativeProposal], [0]);
    expect(canReviewCvChange(document.changes[0])).toBe(false);
    expect(cvDocumentText(document)).toBe(raw);
  });

  it.each([
    "Registro de 20 facturas en Excel.",
    "Registro de facturas en https://example.invalid.",
    "Registro de facturas para Sr. García.",
    "Registro de facturas en Excel, etc.",
    "Registro de facturas en Excel. Actualización de inventario.",
    "Registro de facturas en Excel; actualización de inventario.",
  ])("no expone como unidad editable cifras, enlaces, abreviaturas ni segmentación incierta", (duties) => {
    const raw = inlineAdministrativeCv.replace(originalAdministrativeDuties, duties);
    const entries = [{ ...syntheticAdministrativeProposal, original_phrase: duties }];
    const document = assembleCvDocument(createCvSourceSnapshot(raw), entries, [0]);
    expect(canReviewCvChange(document.changes[0])).toBe(false);
    expect(cvDocumentText(document)).toBe(raw);
  });

  it("rechaza repeticiones literales dentro de una misma línea y entre líneas", () => {
    for (const raw of [inlineAdministrativeCv + " " + inlineAdministrativeCv, inlineAdministrativeCv + "\n" + inlineAdministrativeCv, inlineAdministrativeCv + "\nHABILIDADES\n" + originalAdministrativeDuties]) {
      const document = assembleCvDocument(createCvSourceSnapshot(raw), [syntheticAdministrativeProposal], [0]);
      expect(document.changes[0].status).toBe("ambiguous");
      expect(cvDocumentText(document)).toBe(raw);
    }
  });

  it("bloquea todas las propuestas sobre la misma línea sin favorecer el orden", () => {
    const entries = [syntheticAdministrativeProposal, { ...syntheticAdministrativeProposal, optimized_phrase: "Registro y revisión de facturas usando Excel, actualización de inventario, atención telefónica y coordinación de agendas." }];
    for (const proposals of [entries, entries.toReversed()]) {
      const document = assembleCvDocument(createCvSourceSnapshot(inlineAdministrativeCv), proposals, [0, 1]);
      expect(document.changes.map((change) => change.status)).toEqual(["conflict", "conflict"]);
      expect(cvDocumentText(document)).toBe(inlineAdministrativeCv);
    }
  });

  it.each(["", "•", optimizedAdministrativeDuties + "\nEducación", optimizedAdministrativeDuties + " Inglés nativo.", "Registro de 30 facturas.", "Registro: nueva empresa.", "Registro de facturas", "Registro en https://example.invalid."])("bloquea sustituciones que no son una oración inline segura", (optimized) => {
    const entries = [{ ...syntheticAdministrativeProposal, optimized_phrase: optimized }];
    const document = assembleCvDocument(createCvSourceSnapshot(inlineAdministrativeCv), entries, [0]);
    expect(document.changes[0].status).toBe("invalid");
    expect(cvDocumentText(document)).toBe(inlineAdministrativeCv);
  });

  it.each(["Registro de 30 facturas.", "Registro de facturas"])("explica el rechazo por formato aunque la propuesta tenga contenido en una sola línea: %s", (optimized) => {
    const document = assembleCvDocument(createCvSourceSnapshot(inlineAdministrativeCv), [{ ...syntheticAdministrativeProposal, optimized_phrase: optimized }], [0]);
    const change = document.changes[0];
    expect(change.status).toBe("invalid");
    expect(CV_CHANGE_STATUS_MESSAGES[change.status]).toContain("o no cumple el formato requerido para sustituir una unidad fuente completa y segura");
    expect(CV_CHANGE_STATUS_MESSAGES[change.status]).toContain("Se conserva el texto original.");
    expect(canReviewCvChange(change)).toBe(false);
    expect(cvDocumentText(document)).toBe(inlineAdministrativeCv);
  });
});
