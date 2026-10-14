import { NextRequest } from "next/server";
import { callGemini } from "@/lib/gemini";
import { COVER_LETTER_SYSTEM_PROMPT, buildCoverLetterUserPrompt } from "@/lib/prompt";
import { cookieHeader } from "@/lib/usage";
import { hasPremium, isSubscribed } from "@/lib/creditsDb";
import { checkRateLimit } from "@/lib/rateLimit";
import { isBodyTooLarge } from "@/lib/request";
import { withCreditIdentity, type CreditContext } from "@/lib/creditIdentity";

const MAX_LEN = 15_000;

function normalizeText(t: unknown): string {
  if (typeof t !== "string") return "";
  return t
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_LEN);
}

export async function POST(request: NextRequest) {
  if (isBodyTooLarge(request, 1_000_000)) {
    return Response.json({ error: "El cuerpo de la solicitud es demasiado grande." }, { status: 413 });
  }
  return withCreditIdentity(request.cookies.get("atscv_usage")?.value, (context) => handleCoverLetter(request, context));
}

async function handleCoverLetter(request: NextRequest, { usage, creditUid }: CreditContext) {
  const { allowed, retryAfterSec } = checkRateLimit(`cover-letter:${creditUid}`, 10);
  if (!allowed) {
    return Response.json(
      { error: "Límite de solicitudes alcanzado. Intenta más tarde." },
      { status: 429, headers: { "Retry-After": String(retryAfterSec ?? 3600) } }
    );
  }
  const subscribed = await isSubscribed(creditUid);
  const premium = await hasPremium(creditUid);

  if (!subscribed && !premium) {
    return Response.json(
      { error: "Necesitas el paquete Premium o la suscripción para generar cartas de presentación." },
      { status: 403, headers: { "Set-Cookie": cookieHeader(usage.token) } }
    );
  }

  let body: { user_cv_text?: unknown; job_description_text?: unknown };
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
    const raw = await callGemini(
      COVER_LETTER_SYSTEM_PROMPT,
      buildCoverLetterUserPrompt(cvText, jobText)
    );
    const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    const parsed = JSON.parse(cleaned);
    if (typeof parsed.cover_letter !== "string" || !parsed.cover_letter.trim()) {
      throw new Error("Respuesta inválida de la IA");
    }
    console.log(`[cover-letter] chars=${parsed.cover_letter.length}`);
    const response = Response.json({ cover_letter: parsed.cover_letter });
    response.headers.set("Set-Cookie", cookieHeader(usage.token));
    return response;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[cover-letter] error:", msg);
    const saturated = /UNAVAILABLE|429|503|saturad/i.test(msg);
    return Response.json(
      {
        error: saturated
          ? "La IA está saturada temporalmente. Reintenta en unos segundos."
          : "Error al generar la carta. Intenta de nuevo.",
      },
      { status: saturated ? 503 : 502 }
    );
  }
}
