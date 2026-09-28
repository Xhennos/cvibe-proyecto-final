import { AtsResponse, ScanResponse } from "./types";
import {
  SYSTEM_PROMPT,
  buildUserPrompt,
  REPAIR_PROMPT,
  SCAN_SYSTEM_PROMPT,
  buildScanUserPrompt,
} from "./prompt";

const API_KEY = process.env.GEMINI_API_KEY;

// Cadena de fallback: si un modelo está saturado (UNAVAILABLE/429), se prueba el siguiente
const MODELS = [
  ...new Set([
    process.env.GEMINI_MODEL || "gemini-3.5-flash",
    "gemini-3.6-flash",
    "gemini-3.1-flash-lite",
    "gemini-2.0-flash",
  ]),
];

class GeminiTransientError extends Error {}

interface GeminiCandidate {
  content?: { parts?: { text?: string }[] };
}

export interface CallConfig {
  temperature?: number;
  maxOutputTokens?: number;
  responseMimeType?: string;
}

async function callGeminiModel(
  model: string,
  systemPrompt: string,
  userPrompt: string,
  config: CallConfig = {}
): Promise<string> {
  if (!API_KEY) throw new Error("GEMINI_API_KEY no configurada");

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const generationConfig: Record<string, unknown> = {
    temperature: config.temperature ?? 0,
    maxOutputTokens: config.maxOutputTokens ?? 8192,
  };
  if (config.responseMimeType !== undefined) {
    generationConfig.responseMimeType = config.responseMimeType;
  }
  const res = await fetch(`${endpoint}?key=${API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig,
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    // 429 (rate limit) y 503 (alta demanda) son transitorios → fallback al siguiente modelo
    if (res.status === 429 || res.status === 503) {
      throw new GeminiTransientError(`${model}: HTTP ${res.status}`);
    }
    throw new Error(`Gemini API error ${res.status}: ${detail.slice(0, 300)}`);
  }

  const data = await res.json();
  const candidates: GeminiCandidate[] = data.candidates ?? [];
  const text = candidates[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  if (!text) throw new GeminiTransientError(`${model}: respuesta vacía`);
  return text;
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function callGemini(
  systemPrompt: string,
  userPrompt: string,
  config?: CallConfig
): Promise<string> {
  let lastError: Error | null = null;
  let delayMs = 1000;
  for (const model of MODELS) {
    try {
      return await callGeminiModel(model, systemPrompt, userPrompt, config);
    } catch (err) {
      if (err instanceof GeminiTransientError) {
        console.warn(`[gemini] ${err.message} → esperando ${delayMs}ms antes del siguiente modelo`);
        await sleep(delayMs);
        delayMs = Math.min(delayMs * 2, 8000);
        lastError = err;
        continue;
      }
      throw err;
    }
  }
  throw lastError ?? new Error("Todos los modelos de IA fallaron");
}

function tryParse(text: string): AtsResponse | null {
  // Limpieza defensiva: quitar fences de markdown si el modelo los incluyó
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  try {
    const parsed = JSON.parse(cleaned);
    return validate(parsed) ? normalize(parsed) : null;
  } catch {
    return null;
  }
}

export function validate(v: unknown): v is AtsResponse {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.ats_affinity_score === "number" &&
    Array.isArray(o.technical_skill_gaps) &&
    Array.isArray(o.changelog) &&
    !!o.tailored_cv &&
    typeof o.tailored_cv === "object"
  );
}

export function normalize(v: AtsResponse): AtsResponse {
  const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
  const str = (x: unknown) => (typeof x === "string" ? x : String(x ?? ""));
  return {
    ats_affinity_score: clamp(v.ats_affinity_score),
    technical_skill_gaps: (v.technical_skill_gaps ?? []).map(str),
    changelog: (v.changelog ?? []).slice(0, 5).map((c) => ({
      original_phrase: str(c?.original_phrase),
      optimized_phrase: str(c?.optimized_phrase),
      reason: str(c?.reason),
    })),
    tailored_cv: {
      professional_summary: typeof v.tailored_cv?.professional_summary === "string" ? v.tailored_cv.professional_summary : "",
      optimized_experience: (Array.isArray(v.tailored_cv?.optimized_experience) ? v.tailored_cv.optimized_experience : []).map((e) => ({
        company: str(e?.company),
        role: str(e?.role),
        bullet_points: Array.isArray(e?.bullet_points) ? e.bullet_points.map(str) : [],
      })),
    },
  };
}

export function validateScan(v: unknown): v is ScanResponse {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.ats_score === "number" &&
    Array.isArray(o.structure_issues) &&
    Array.isArray(o.parse_warnings) &&
    Array.isArray(o.keyword_suggestions) &&
    Array.isArray(o.strengths) &&
    Array.isArray(o.changelog) &&
    typeof o.scan_summary === "string"
  );
}

export function normalizeScan(v: ScanResponse): ScanResponse {
  const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
  const str = (x: unknown) => (typeof x === "string" ? x : String(x ?? ""));
  return {
    ats_score: clamp(v.ats_score),
    structure_issues: (v.structure_issues ?? []).slice(0, 5).map(str),
    parse_warnings: (v.parse_warnings ?? []).slice(0, 3).map(str),
    keyword_suggestions: (v.keyword_suggestions ?? []).slice(0, 8).map(str),
    strengths: (v.strengths ?? []).slice(0, 5).map(str),
    changelog: (v.changelog ?? []).slice(0, 5).map((c) => ({
      original_phrase: str(c?.original_phrase),
      optimized_phrase: str(c?.optimized_phrase),
      reason: str(c?.reason),
    })),
    scan_summary: str(v.scan_summary),
  };
}

function tryParseScan(text: string): ScanResponse | null {
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  try {
    const parsed = JSON.parse(cleaned);
    return validateScan(parsed) ? normalizeScan(parsed) : null;
  } catch {
    return null;
  }
}

export async function scanCv(cvText: string): Promise<ScanResponse> {
  const first = tryParseScan(
    await callGemini(SCAN_SYSTEM_PROMPT, buildScanUserPrompt(cvText))
  );
  if (first) return first;

  const repaired = tryParseScan(
    await callGemini(SCAN_SYSTEM_PROMPT, REPAIR_PROMPT("La respuesta anterior fue inválida. Repite el análisis y devuelve solo JSON válido."))
  );
  if (repaired) return repaired;

  throw new Error("La IA no devolvió un JSON válido tras reintento");
}

export async function optimizeCv(cvText: string, jobText: string): Promise<AtsResponse> {
  const userPrompt = buildUserPrompt(cvText, jobText);
  const first = tryParse(await callGemini(SYSTEM_PROMPT, userPrompt));
  if (first) return first;

  const repaired = tryParse(await callGemini(SYSTEM_PROMPT, `${userPrompt}\n\nLa respuesta anterior fue inválida. Repite el análisis usando únicamente estas entradas y devuelve solo JSON válido.`));
  if (repaired) return repaired;

  throw new Error("La IA no devolvió un JSON válido tras reintento");
}
