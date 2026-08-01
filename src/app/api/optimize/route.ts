import { NextRequest } from "next/server";
import { optimizeCv } from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rateLimit";
import { OptimizeRequest } from "@/lib/types";
import { checkUsage, cookieHeader, getUsageState, incrementToken } from "@/lib/usage";
import { consumeCredit, getCredits } from "@/lib/creditsDb";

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
  const usage = getUsageState(request.cookies.get("atscv_usage")?.value);
  const usageCheck = checkUsage(usage);

  const usingFree = usageCheck.allowed;
  let usingPaid = false;

  if (!usingFree) {
    const paidCredits = await getCredits(usage.uid);
    if (paidCredits > 0) {
      const consumed = await consumeCredit(usage.uid);
      if (consumed) {
        usingPaid = true;
      }
    }
  }

  if (!usingFree && !usingPaid) {
    return Response.json(
      {
        error: "Has agotado tus optimizaciones gratuitas.",
        remaining: 0,
        purchasable: Boolean(process.env.STRIPE_SECRET_KEY),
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
    let nextRemaining = usageCheck.remaining - 1;
    const headers: Record<string, string> = {};

    if (usingFree) {
      const nextToken = incrementToken(usage);
      headers["Set-Cookie"] = cookieHeader(nextToken);
    } else {
      const paidCredits = await getCredits(usage.uid);
      nextRemaining = paidCredits;
      headers["Set-Cookie"] = cookieHeader(usage.token);
    }

    console.log(`[optimize] score=${result.ats_affinity_score} changelog=${result.changelog.length} remaining=${nextRemaining} paid=${usingPaid}`);
    const response = Response.json({ ...result, remaining: nextRemaining });
    for (const [k, v] of Object.entries(headers)) response.headers.set(k, v);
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
