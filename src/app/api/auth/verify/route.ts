import { NextRequest, NextResponse } from "next/server";
import { consumeMagicLink } from "@/lib/authDb";
import { authCookie, establishSession } from "@/lib/auth";
import { getSiteUrl } from "@/lib/site";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  if (!token || token.length > 100) return NextResponse.redirect(`${getSiteUrl()}/?auth=invalid`);
  try {
    const user = await consumeMagicLink(token);
    if (!user) return NextResponse.redirect(`${getSiteUrl()}/?auth=invalid`);
    const sessionToken = await establishSession(request, user.id);
    const response = NextResponse.redirect(`${getSiteUrl()}/?auth=success`);
    response.headers.append("Set-Cookie", authCookie(sessionToken));
    return response;
  } catch {
    return NextResponse.redirect(`${getSiteUrl()}/?auth=error`);
  }
}
