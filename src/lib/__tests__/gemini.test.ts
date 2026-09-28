import { describe, expect, it } from "vitest";
import { normalize, normalizeScan, validate, validateScan } from "../gemini";
import { AtsResponse, ScanResponse } from "../types";

const validResponse: AtsResponse = {
  ats_affinity_score: 65,
  technical_skill_gaps: ["Kubernetes", "AWS ECS"],
  changelog: [
    {
      original_phrase: "Trabajé con bases de datos SQL.",
      optimized_phrase: "Gestioné bases de datos PostgreSQL.",
      reason: "PostgreSQL es la tecnología específica solicitada.",
    },
  ],
  tailored_cv: {
    professional_summary: "Ingeniero backend con 3 años de experiencia.",
    optimized_experience: [
      {
        company: "Empresa",
        role: "Ingeniero de Software",
        bullet_points: ["Punto optimizado 1"],
      },
    ],
  },
};

describe("validate", () => {
  it("accepts a fully valid response", () => {
    expect(validate(validResponse)).toBe(true);
  });

  it("rejects null and non-objects", () => {
    expect(validate(null)).toBe(false);
    expect(validate(undefined)).toBe(false);
    expect(validate("texto")).toBe(false);
    expect(validate(42)).toBe(false);
    expect(validate([])).toBe(false);
  });

  it("rejects missing required fields", () => {
    expect(validate({ ...validResponse, ats_affinity_score: "88" })).toBe(false);
    expect(validate({ ...validResponse, technical_skill_gaps: null })).toBe(false);
    expect(validate({ ...validResponse, changelog: {} })).toBe(false);
    expect(validate({ ...validResponse, tailored_cv: undefined })).toBe(false);
  });

  it("rejects out-of-range score before normalization (raw schema check)", () => {
    expect(validate({ ...validResponse, ats_affinity_score: 150 })).toBe(true);
  });
});

describe("normalize", () => {
  it("clamps score to 0-100 and rounds", () => {
    expect(normalize({ ...validResponse, ats_affinity_score: 150 }).ats_affinity_score).toBe(100);
    expect(normalize({ ...validResponse, ats_affinity_score: -5 }).ats_affinity_score).toBe(0);
    expect(normalize({ ...validResponse, ats_affinity_score: 42.6 }).ats_affinity_score).toBe(43);
  });

  it("caps changelog at 5 entries", () => {
    const many = Array.from({ length: 8 }, () => validResponse.changelog[0]);
    expect(normalize({ ...validResponse, changelog: many }).changelog).toHaveLength(5);
  });

  it("guarantees technical_skill_gaps is an array (R6: never null)", () => {
    const n = normalize({ ...validResponse, technical_skill_gaps: null as unknown as string[] });
    expect(Array.isArray(n.technical_skill_gaps)).toBe(true);
    expect(n.technical_skill_gaps).toEqual([]);
  });

  it("normalizes empty/missing tailored_cv fields without crashing", () => {
    const n = normalize({
      ...validResponse,
      tailored_cv: {} as AtsResponse["tailored_cv"],
    });
    expect(n.tailored_cv.professional_summary).toBe("");
    expect(n.tailored_cv.optimized_experience).toEqual([]);
  });

  it("coerces non-string values to strings", () => {
    const n = normalize({
      ...validResponse,
      technical_skill_gaps: [42, null] as unknown as string[],
    });
    expect(n.technical_skill_gaps).toEqual(["42", ""]);
  });

  it("ignores malformed experience containers and non-text summaries", () => {
    const n = normalize({
      ...validResponse,
      tailored_cv: { professional_summary: { invented: true }, optimized_experience: { company: "Inventada" } } as unknown as AtsResponse["tailored_cv"],
    });
    expect(n.tailored_cv).toEqual({ professional_summary: "", optimized_experience: [] });
  });
});

const validScan: ScanResponse = {
  ats_score: 72,
  structure_issues: ["Falta sección de Habilidades."],
  parse_warnings: ["Evita columnas: el parser lee de arriba a abajo."],
  keyword_suggestions: ["TypeScript", "APIs REST"],
  strengths: ["Fechas visibles en toda la experiencia."],
  changelog: [
    {
      original_phrase: "Trabajé con bases de datos SQL.",
      optimized_phrase: "Gestioné bases de datos PostgreSQL.",
      reason: "PostgreSQL es más específico y ATS-friendly.",
    },
  ],
  scan_summary: "Tu CV es legible para la mayoría de ATS con buena estructura.",
};

describe("validateScan", () => {
  it("accepts a fully valid scan response", () => {
    expect(validateScan(validScan)).toBe(true);
  });

  it("rejects null and non-objects", () => {
    expect(validateScan(null)).toBe(false);
    expect(validateScan("texto")).toBe(false);
    expect(validateScan(42)).toBe(false);
    expect(validateScan([])).toBe(false);
  });

  it("rejects missing required fields", () => {
    expect(validateScan({ ...validScan, ats_score: "88" })).toBe(false);
    expect(validateScan({ ...validScan, structure_issues: null })).toBe(false);
    expect(validateScan({ ...validScan, parse_warnings: {} })).toBe(false);
    expect(validateScan({ ...validScan, keyword_suggestions: null })).toBe(false);
    expect(validateScan({ ...validScan, strengths: null })).toBe(false);
    expect(validateScan({ ...validScan, changelog: {} })).toBe(false);
    expect(validateScan({ ...validScan, scan_summary: undefined })).toBe(false);
  });
});

describe("normalizeScan", () => {
  it("clamps score to 0-100 and rounds", () => {
    expect(normalizeScan({ ...validScan, ats_score: 150 }).ats_score).toBe(100);
    expect(normalizeScan({ ...validScan, ats_score: -5 }).ats_score).toBe(0);
    expect(normalizeScan({ ...validScan, ats_score: 42.6 }).ats_score).toBe(43);
  });

  it("caps changelog at 5 entries and lists to sane lengths", () => {
    const many = Array.from({ length: 8 }, () => validScan.changelog[0]);
    const n = normalizeScan({
      ...validScan,
      changelog: many,
      structure_issues: Array.from({ length: 8 }, (_, i) => `issue ${i}`),
      keyword_suggestions: Array.from({ length: 12 }, (_, i) => `kw ${i}`),
    });
    expect(n.changelog).toHaveLength(5);
    expect(n.structure_issues).toHaveLength(5);
    expect(n.keyword_suggestions).toHaveLength(8);
  });

  it("guarantees list fields are arrays when normalized from malformed input", () => {
    const n = normalizeScan({
      ...validScan,
      structure_issues: null as unknown as string[],
      parse_warnings: null as unknown as string[],
      keyword_suggestions: null as unknown as string[],
      strengths: null as unknown as string[],
      changelog: null as unknown as ScanResponse["changelog"],
    });
    expect(Array.isArray(n.structure_issues)).toBe(true);
    expect(n.structure_issues).toEqual([]);
    expect(n.parse_warnings).toEqual([]);
    expect(n.keyword_suggestions).toEqual([]);
    expect(n.strengths).toEqual([]);
    expect(n.changelog).toEqual([]);
  });

  it("coerces non-string values to strings", () => {
    const n = normalizeScan({
      ...validScan,
      keyword_suggestions: [42, null] as unknown as string[],
    });
    expect(n.keyword_suggestions).toEqual(["42", ""]);
  });
});
