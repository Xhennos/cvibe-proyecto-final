import { NextRequest } from "next/server";
import { optimizeCv } from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rateLimit";
import { OptimizeRequest } from "@/lib/types";
import { checkUsage, cookieHeader, incrementToken } from "@/lib/usage";
import { consumeCredit, getCredits, hasPurchased, hasPremium, isSubscribed, refundCredit } from "@/lib/creditsDb";
import { createCvSourceSnapshot } from "@/lib/cvProfile";
import { buildCvSourcePrompt } from "@/lib/prompt";
import { normalizeText } from "@/lib/text";
import { isBodyTooLarge } from "@/lib/request";
import { withCreditIdentity, type CreditContext } from "@/lib/creditIdentity";

function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function POST(request: NextRequest) {
  if (isBodyTooLarge(request, 1_000_000)) {
    return Response.json({ error: "El cuerpo de la solicitud es demasiado grande." }, { status: 413 });
  }
  return withCreditIdentity(request.cookies.get("atscv_usage")?.value, (context) => handleOptimize(request, context));
}

async function handleOptimize(request: NextRequest, { usage, creditUid }: CreditContext) {
  const usageCheck = checkUsage(usage);

  const subscribed = await isSubscribed(creditUid);
  const usingFree = usageCheck.allowed && !subscribed;
  let usingPaid = false;

  const rlKey = usingFree
    ? getIp(request)
    : subscribed
      ? `sub:${creditUid}`
      : null;
  if (rlKey) {
    const rlMax = subscribed ? 60 : 10;
    const { allowed, retryAfterSec } = checkRateLimit(rlKey, rlMax);
    if (!allowed) {
      return Response.json(
        { error: "Límite de solicitudes alcanzado. Intenta más tarde." },
        { status: 429, headers: { "Retry-After": String(retryAfterSec ?? 3600) } }
      );
    }
  }

  let body: OptimizeRequest;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body JSON inválido" }, { status: 400 });
  }

  const source = createCvSourceSnapshot(body?.user_cv_text);
  const jobText = normalizeText(body?.job_description_text);

  if (!source.text || !jobText) {
    return Response.json(
      { error: "Se requieren user_cv_text y job_description_text no vacíos" },
      { status: 400 }
    );
  }

  if (!usingFree && !subscribed) {
    const paidCredits = await getCredits(creditUid);
    if (paidCredits > 0) {
      const consumed = await consumeCredit(creditUid);
      if (consumed) usingPaid = true;
    }
  }

  if (!usingFree && !usingPaid && !subscribed) {
    return Response.json(
      {
        error: "Has agotado tus optimizaciones gratuitas.",
        remaining: 0,
        purchasable: Boolean(process.env.STRIPE_SECRET_KEY),
      },
      { status: 402, headers: { "Set-Cookie": cookieHeader(usage.token) } }
    );
  }

  try {
    const result = await optimizeCv(buildCvSourcePrompt(source), jobText);
    let nextRemaining: number;
    const headers: Record<string, string> = {};

    if (subscribed) {
      nextRemaining = -1;
      headers["Set-Cookie"] = cookieHeader(usage.token);
    } else if (usingFree) {
      const nextToken = incrementToken(usage);
      headers["Set-Cookie"] = cookieHeader(nextToken);
      nextRemaining = usageCheck.remaining - 1;
    } else {
      const paidCredits = await getCredits(creditUid);
      nextRemaining = paidCredits;
      headers["Set-Cookie"] = cookieHeader(usage.token);
    }

    const purchased = await hasPurchased(creditUid);
    const premium = await hasPremium(creditUid);
    const pdfAllowed = nextRemaining > 0 || purchased || subscribed;
    const coverLetterAvailable = premium || subscribed;

    console.log(`[optimize] score=${result.ats_affinity_score} changelog=${result.changelog.length} remaining=${nextRemaining} paid=${usingPaid} sub=${subscribed} pdf=${pdfAllowed} cl=${coverLetterAvailable}`);
    const response = Response.json({
      ...result,
      remaining: nextRemaining,
      pdf_allowed: pdfAllowed,
      cover_letter_available: coverLetterAvailable,
    });
    for (const [k, v] of Object.entries(headers)) response.headers.set(k, v);
    return response;
  } catch (err) {
    if (usingPaid) {
      try {
        await refundCredit(creditUid);
      } catch {
        console.error("[optimize] failed to refund credit");
      }
    }
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[optimize] error:", msg);
    const saturated = /UNAVAILABLE|429|503|saturad/i.test(msg);
    const retryAfter = saturated ? 30 : 60;
    return Response.json(
      {
        error: saturated
          ? "La IA está saturada temporalmente (alta demanda en Google). Reintenta en unos segundos."
          : "Error al procesar la optimización. Intenta de nuevo.",
      },
      { status: saturated ? 503 : 502, headers: { "Retry-After": String(retryAfter) } }
    );
  }
}
