import { NextRequest } from "next/server";
import { createMagicLink } from "@/lib/authDb";
import { getSiteUrl } from "@/lib/site";

function validEmail(value: unknown): value is string {
  return typeof value === "string" && value.trim().length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export async function POST(request: NextRequest) {
  let body: { email?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body JSON inválido" }, { status: 400 });
  }
  if (!validEmail(body.email)) return Response.json({ error: "Introduce un email válido" }, { status: 400 });
  if (!process.env.RESEND_API_KEY || !process.env.AUTH_FROM_EMAIL) {
    return Response.json({ error: "El acceso por email todavía no está configurado" }, { status: 503 });
  }

  try {
    const email = body.email.trim().toLowerCase();
    const { token } = await createMagicLink(email);
    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.AUTH_FROM_EMAIL,
        to: [email],
        subject: "Tu enlace de acceso a CVibe",
        html: `<p>Entra a CVibe con este enlace:</p><p><a href="${getSiteUrl()}/api/auth/verify?token=${token}">Acceder a mi perfil</a></p><p>El enlace caduca en 15 minutos.</p>`,
      }),
    });
    if (!result.ok) throw new Error("Email provider rejected request");
    return Response.json({ ok: true, message: "Si el email está disponible, recibirás un enlace de acceso." });
  } catch {
    return Response.json({ error: "No se pudo enviar el enlace de acceso" }, { status: 503 });
  }
}
