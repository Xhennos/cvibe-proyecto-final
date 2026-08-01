import { NextRequest } from "next/server";
import { FREE_LIMIT, checkUsage, cookieHeader, getUsageState } from "@/lib/usage";
import { getCredits } from "@/lib/creditsDb";

export async function GET(request: NextRequest) {
  const usage = getUsageState(request.cookies.get("atscv_usage")?.value);
  const { remaining: freeRemaining } = checkUsage(usage);
  const paidCredits = await getCredits(usage.uid);

  const response = Response.json({
    count: usage.count,
    remaining: freeRemaining + paidCredits,
    limit: FREE_LIMIT,
    paidCredits,
    purchasable: Boolean(process.env.STRIPE_SECRET_KEY),
  });
  if (usage.token) {
    response.headers.set("Set-Cookie", cookieHeader(usage.token));
  }
  return response;
}