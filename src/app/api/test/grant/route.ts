import { NextRequest } from "next/server";
import { getUsageState } from "@/lib/usage";
import { addCredits, setPremium, setSubscription } from "@/lib/creditsDb";
import { CREDITS_PER_PURCHASE } from "@/lib/credits";
import { isBodyTooLarge } from "@/lib/request";

export async function POST(request: NextRequest) {
  if (isBodyTooLarge(request, 16_000)) {
    return Response.json({ error: "El cuerpo de la solicitud es demasiado grande." }, { status: 413 });
  }
  if (process.env.VERCEL_ENV === "production" || process.env.ALLOW_TEST_GRANT !== "true") {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  const secret = process.env.TEST_GRANT_KEY;
  if (!secret) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  if (request.headers.get("x-test-key") !== secret) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const usage = getUsageState(request.cookies.get("atscv_usage")?.value);
  const uid = usage.uid;

  let pack: string;
  try {
    const body = await request.json();
    pack = body?.pack;
  } catch {
    return Response.json({ error: "Invalid body" }, { status: 400 });
  }

  if (pack === "subscription") {
    await setSubscription(uid, "active", new Date(Date.now() + 30 * 86400000));
    await setPremium(uid, true);
  } else if (pack === "premium") {
    await addCredits(uid, CREDITS_PER_PURCHASE);
    await setPremium(uid, true);
  } else if (pack === "basic") {
    await addCredits(uid, CREDITS_PER_PURCHASE);
  } else {
    return Response.json({ error: "Invalid pack" }, { status: 400 });
  }

  console.log(`[test-grant] pack=${pack} uid=${uid}`);
  return Response.json({ ok: true, pack, uid });
}
