import { NextRequest } from "next/server";
import { callGemini } from "@/lib/gemini";
import { CHAT_SYSTEM_PROMPT, buildChatUserPrompt } from "@/lib/prompt";
import { consumeRateLimit } from "@/lib/rateLimit";
import { parseChatMessages, CHAT_FREE_PER_HOUR } from "@/lib/chat";
import { isBodyTooLarge } from "@/lib/request";

function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function POST(request: NextRequest) {
  if (isBodyTooLarge(request, 64_000)) {
    return Response.json({ error: "El cuerpo de la solicitud es demasiado grande." }, { status: 413 });
  }
  const ip = getIp(request);

  let body: { messages?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body JSON inválido" }, { status: 400 });
  }

  const messages = parseChatMessages(body.messages);
  if (!messages) {
    return Response.json(
      { error: "Se requiere un array de mensajes válido (máx. 60)" },
      { status: 400 }
    );
  }
  if (messages[messages.length - 1]?.role !== "user") {
    return Response.json({ error: "El último mensaje debe ser del usuario" }, { status: 400 });
  }

  const limit = consumeRateLimit(`chat:${ip}`, CHAT_FREE_PER_HOUR);
  if (!limit.allowed) {
    return Response.json(
      {
        error:
          "Llegué al límite de preguntas por ahora. Se renueva cada hora; puedes seguir con los botones de opciones, que no tienen límite.",
        remaining: 0,
        retryAfterSec: limit.retryAfterSec,
      },
      { status: 429 }
    );
  }

  try {
    const reply = await callGemini(CHAT_SYSTEM_PROMPT, buildChatUserPrompt(messages), {
      temperature: 0.5,
      maxOutputTokens: 300,
      responseMimeType: undefined,
    });
    console.log(`[chat] chars=${reply.length} remaining=${limit.remaining}`);
    return Response.json({ reply, remaining: limit.remaining });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[chat] error:", msg);
    const saturated = /UNAVAILABLE|429|503|saturad/i.test(msg);
    return Response.json(
      {
        error: saturated
          ? "La IA está saturada temporalmente. Reintenta en unos segundos."
          : "No pude responder ahora. Reintenta o usa las opciones.",
      },
      { status: saturated ? 503 : 502 }
    );
  }
}
