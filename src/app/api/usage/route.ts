import { NextRequest } from "next/server";
import { FREE_LIMIT, checkUsage, cookieHeader, getUsageState } from "@/lib/usage";
import { getCredits, hasPurchased, hasPremium, isSubscribed } from "@/lib/creditsDb";

export async function GET(request: NextRequest) {
  const usage = getUsageState(request.cookies.get("atscv_usage")?.value);
  const { remaining: freeRemaining } = checkUsage(usage);
  const paidCredits = await getCredits(usage.uid);
  const subscribed = await isSubscribed(usage.uid);
  const purchased = await hasPurchased(usage.uid);
  const premium = await hasPremium(usage.uid);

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
  if (usage.token) {
    response.headers.set("Set-Cookie", cookieHeader(usage.token));
  }
  return response;
}