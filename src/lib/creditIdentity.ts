import { getClerkIdentity } from "@/lib/clerk";
import { resolveCreditIdentity } from "@/lib/creditsDb";
import { cookieHeader, encodeToken, getUsageState, type UsageState } from "@/lib/usage";

export type CreditContext = { usage: UsageState; creditUid: string };

export async function getCreditContext(cookie: string | undefined): Promise<CreditContext> {
  const usage = getUsageState(cookie);
  const identity = await getClerkIdentity();
  const resolved = await resolveCreditIdentity(usage.uid, identity?.id, identity?.email);
  if (resolved.usageUid !== usage.uid) {
    usage.uid = resolved.usageUid;
    usage.token = encodeToken({ uid: usage.uid, count: usage.count });
    usage.isNew = true;
  }
  return { usage, creditUid: resolved.creditUid };
}

export async function withCreditIdentity(cookie: string | undefined, handle: (context: CreditContext) => Promise<Response>): Promise<Response> {
  let context: CreditContext;
  try {
    context = await getCreditContext(cookie);
  } catch {
    return Response.json({ error: "No se pudieron verificar tus beneficios. Intenta de nuevo." }, { status: 503, headers: { "Cache-Control": "no-store, max-age=0" } });
  }
  const response = await handle(context);
  if (!response.headers.has("Set-Cookie")) response.headers.set("Set-Cookie", cookieHeader(context.usage.token));
  return response;
}
