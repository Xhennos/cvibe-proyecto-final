import { NextRequest } from "next/server";
import { FREE_LIMIT, checkUsage, cookieHeader, getUsageState } from "@/lib/usage";

export async function GET(request: NextRequest) {
  const usage = getUsageState(request.cookies.get("atscv_usage")?.value);
  const { remaining } = checkUsage(usage);
  const response = Response.json({
    count: usage.count,
    remaining,
    limit: FREE_LIMIT,
  });
  if (usage.token) {
    response.headers.set("Set-Cookie", cookieHeader(usage.token));
  }
  return response;
}