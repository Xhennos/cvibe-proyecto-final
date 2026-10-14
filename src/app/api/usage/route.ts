import { NextRequest } from "next/server";
import { FREE_LIMIT, checkUsage, cookieHeader } from "@/lib/usage";
import { getCredits, hasPurchased, hasPremium, isSubscribed } from "@/lib/creditsDb";
import { withCreditIdentity, type CreditContext } from "@/lib/creditIdentity";

export async function GET(request: NextRequest) {
  return withCreditIdentity(request.cookies.get("atscv_usage")?.value, handleUsage);
}

async function handleUsage({ usage, creditUid }: CreditContext) {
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
