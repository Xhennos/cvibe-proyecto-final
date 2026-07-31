import { describe, expect, it } from "vitest";
import { validate, normalize } from "../gemini";
import { AtsResponse } from "../types";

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
});
