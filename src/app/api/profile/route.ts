import { NextRequest } from "next/server";
import { buildCvProfile } from "@/lib/cvProfile";
import { cookieHeader, getUsageState } from "@/lib/usage";
import { deleteProfile, getProfile, saveProfile } from "@/lib/profileDb";
import { normalizeText } from "@/lib/text";
import { getClerkIdentity } from "@/lib/clerk";
import { isBodyTooLarge } from "@/lib/request";

const MAX_PROFILE_TEXT = 15_000;

export async function GET(request: NextRequest) {
  const usage = getUsageState(request.cookies.get("atscv_usage")?.value);
  try {
    const user = await getClerkIdentity();
    const profile = await getProfile(usage.uid, user?.id);
    const response = Response.json(profile ? { exists: true, ...profile } : { exists: false });
    response.headers.set("Set-Cookie", cookieHeader(usage.token));
    return response;
  } catch {
    return Response.json({ error: "No se pudo cargar tu perfil" }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  if (isBodyTooLarge(request, 1_000_000)) {
    return Response.json({ error: "El cuerpo de la solicitud es demasiado grande." }, { status: 413 });
  }
  const usage = getUsageState(request.cookies.get("atscv_usage")?.value);
  let user: Awaited<ReturnType<typeof getClerkIdentity>>;
  try {
    user = await getClerkIdentity();
  } catch {
    return Response.json({ error: "No se pudo guardar tu perfil" }, { status: 503 });
  }
  let body: { source_text?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body JSON inválido" }, { status: 400 });
  }
  const sourceText = normalizeText(body.source_text);
  if (sourceText.length < 20) {
    return Response.json({ error: "El CV es demasiado corto (mínimo 20 caracteres)" }, { status: 400 });
  }
  if (sourceText.length > MAX_PROFILE_TEXT) {
    return Response.json({ error: "El CV no puede superar 15.000 caracteres" }, { status: 400 });
  }

  try {
    const profile = buildCvProfile(sourceText);
    await saveProfile(usage.uid, sourceText, profile, user?.id);
    const response = Response.json({ ok: true, profile });
    response.headers.set("Set-Cookie", cookieHeader(usage.token));
    return response;
  } catch {
    return Response.json({ error: "No se pudo guardar tu perfil" }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest) {
  const usage = getUsageState(request.cookies.get("atscv_usage")?.value);
  try {
    const user = await getClerkIdentity();
    await deleteProfile(usage.uid, user?.id);
    const response = Response.json({ ok: true });
    response.headers.set("Set-Cookie", cookieHeader(usage.token));
    return response;
  } catch {
    return Response.json({ error: "No se pudo borrar tu perfil" }, { status: 503 });
  }
}
