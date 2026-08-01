import { NextRequest } from "next/server";
import { optimizeCv } from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rateLimit";
import { OptimizeRequest } from "@/lib/types";
import { checkUsage, cookieHeader, getUsageState, incrementToken } from "@/lib/usage";

const MAX_LEN = 15_000;

function normalizeText(t: unknown): string {
  if (typeof t !== "string") return "";
  return t
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "") // emojis
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_LEN);
}

function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function POST(request: NextRequest) {
  // Freemium: 10 optimizaciones gratis por navegador (cookie firmada HMAC)
  const usage = getUsageState(request.cookies.get("atscv_usage")?.value);
  const usageCheck = checkUsage(usage);
  if (!usageCheck.allowed) {
    return Response.json(
      {
        error: "Has agotado tus 10 optimizaciones gratuitas.",
        remaining: 0,
      },
      {
        status: 402,
        headers: { "Set-Cookie": cookieHeader(usage.token) },
      }
    );
  }

  // Rate limit: 10 req/IP/hora (agent.md §11)
  const { allowed, retryAfterSec } = checkRateLimit(getIp(request));
  if (!allowed) {
    return Response.json(
      { error: "Límite de solicitudes alcanzado. Intenta más tarde." },
      { status: 429, headers: { "Retry-After": String(retryAfterSec ?? 3600) } }
    );
  }

  let body: OptimizeRequest;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body JSON inválido" }, { status: 400 });
  }

  const cvText = normalizeText(body.user_cv_text);
  const jobText = normalizeText(body.job_description_text);

  if (!cvText || !jobText) {
    return Response.json(
      { error: "Se requieren user_cv_text y job_description_text no vacíos" },
      { status: 400 }
    );
  }

  try {
    const result = await optimizeCv(cvText, jobText);
    const nextToken = incrementToken(usage);
    console.log(`[optimize] score=${result.ats_affinity_score} changelog=${result.changelog.length} remaining=${usageCheck.remaining - 1}`);
    const response = Response.json({ ...result, remaining: usageCheck.remaining - 1 });
    response.headers.set("Set-Cookie", cookieHeader(nextToken));
    return response;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[optimize] error:", msg);
    const saturated = /UNAVAILABLE|429|503|saturad/i.test(msg);
    return Response.json(
      {
        error: saturated
          ? "La IA está saturada temporalmente (alta demanda en Google). Reintenta en unos segundos."
          : "Error al procesar la optimización. Intenta de nuevo.",
      },
      { status: saturated ? 503 : 502 }
    );
  }
}
