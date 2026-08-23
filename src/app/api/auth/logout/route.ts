import { NextRequest } from "next/server";
import { clearAuthCookie, revokeSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    await revokeSession(request);
  } catch {
    return Response.json({ error: "No se pudo cerrar la sesión" }, { status: 503 });
  }
  const response = Response.json({ ok: true });
  response.headers.set("Set-Cookie", clearAuthCookie());
  return response;
}
