import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export const FREE_LIMIT = 5;
export const USAGE_COOKIE = "atscv_usage";

type UsageToken = {
  uid: string;
  count: number;
};

function getSecret(): string {
  const secret = process.env.USAGE_COOKIE_SECRET ?? process.env.GEMINI_API_KEY;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("USAGE_COOKIE_SECRET no configurado");
  }
  return "dev-fallback-secret";
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

export function encodeToken(token: UsageToken): string {
  const payload = Buffer.from(JSON.stringify(token)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function decodeToken(raw: string): UsageToken | null {
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;
  try {
    if (sig.length !== sign(payload).length) return null;
    if (!timingSafeEqual(Buffer.from(sig), Buffer.from(sign(payload)))) return null;
  } catch {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (
      typeof parsed.uid !== "string" ||
      !parsed.uid ||
      typeof parsed.count !== "number" ||
      !Number.isInteger(parsed.count) ||
      parsed.count < 0
    ) return null;
    return parsed as UsageToken;
  } catch {
    return null;
  }
}

export type UsageState = {
  uid: string;
  count: number;
  token: string;
  isNew: boolean;
};

export function getUsageState(cookie: string | null | undefined): UsageState {
  if (cookie) {
    const decoded = decodeToken(cookie);
    if (decoded) return { ...decoded, token: cookie, isNew: false };
  }
  const token: UsageToken = { uid: randomUUID(), count: 0 };
  return { ...token, token: encodeToken(token), isNew: true };
}

export function checkUsage(state: UsageState): { allowed: boolean; remaining: number } {
  const remaining = Math.max(0, FREE_LIMIT - state.count);
  return { allowed: state.count < FREE_LIMIT, remaining };
}

export function incrementToken(state: UsageState): string {
  return encodeToken({ uid: state.uid, count: state.count + 1 });
}

export function cookieHeader(token: string): string {
  return `${USAGE_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000`;
}
