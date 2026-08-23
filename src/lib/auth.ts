import type { NextRequest } from "next/server";
import { cookieHeader } from "@/lib/usage";
import { createSession, deleteSession, getSession, linkAnonymousData } from "@/lib/authDb";

export const AUTH_COOKIE = "atscv_session";

export function authCookie(token: string): string {
  return `${AUTH_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;
}

export function clearAuthCookie(): string {
  return `${AUTH_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;
}

export async function getCurrentUser(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  return token ? getSession(token) : null;
}

export async function establishSession(request: NextRequest, userId: string): Promise<string> {
  const oldUsage = request.cookies.get("atscv_usage")?.value;
  const sessionToken = await createSession(userId);
  if (oldUsage) {
    const { getUsageState } = await import("@/lib/usage");
    await linkAnonymousData(getUsageState(oldUsage).uid, userId);
  }
  return sessionToken;
}

export async function revokeSession(request: NextRequest): Promise<void> {
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  if (token) await deleteSession(token);
}

export { cookieHeader };
