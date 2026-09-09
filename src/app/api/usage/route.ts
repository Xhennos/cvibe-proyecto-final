import { NextRequest } from "next/server";
import { FREE_LIMIT, checkUsage, cookieHeader, getUsageState } from "@/lib/usage";
import { getCredits, hasPurchased, hasPremium, isSubscribed, resolveCreditUid } from "@/lib/creditsDb";
import { getClerkIdentity } from "@/lib/clerk";

export async function GET(request: NextRequest) {
  const usage = getUsageState(request.cookies.get("atscv_usage")?.value);
  const identity = await getClerkIdentity();
  const creditUid = await resolveCreditUid(usage.uid, identity?.id, identity?.email);
  const { remaining: freeRemaining } = checkUsage(usage);
  const paidCredits = await getCredits(creditUid);
  const subscribed = await isSubscribed(creditUid);
  const purchased = await hasPurchased(creditUid);
  const premium = await hasPremium(creditUid);

  const remaining = subscribed ? -1 : freeRemaining + paidCredits;

  const response = Response.json({
    count: usage.count,
    remaining,
    limit: FREE_LIMIT,
    paidCredits,
    subscribed,
    pdf_unlocked: purchased || subscribed,
    cover_letter_unlocked: premium || subscribed,
    purchasable: Boolean(process.env.STRIPE_SECRET_KEY),
  });
  response.headers.set("Cache-Control", "no-store, max-age=0");
  if (usage.token) {
    response.headers.set("Set-Cookie", cookieHeader(usage.token));
  }
  return response;
}
