import { NextRequest } from "next/server";
import { parse } from "node-html-parser";
import { checkRateLimit } from "@/lib/rateLimit";

// Anti-SSRF: bloquear hosts internos/loopback (MVP: por hostname literal)
const BLOCKED =
  /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.|169\.254\.|0\.0\.0\.0|\[?::1\]?)/i;

const MAX_HTML = 500_000;
const MAX_TEXT = 12_000;

function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function POST(request: NextRequest) {
  const { allowed, retryAfterSec } = checkRateLimit(`fetch:${getIp(request)}`);
  if (!allowed) {
    return Response.json(
      { error: "Límite de solicitudes alcanzado. Intenta más tarde." },
      { status: 429, headers: { "Retry-After": String(retryAfterSec ?? 3600) } }
    );
  }

  let url: string;
  try {
    const body = await request.json();
    url = typeof body.url === "string" ? body.url.trim() : "";
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
    if (BLOCKED.test(parsed.hostname)) {
      return Response.json({ error: "URL no permitida" }, { status: 400 });
    }
  } catch {
    return Response.json({ error: "URL inválida (debe ser http/https)" }, { status: 400 });
  }

  let html: string;
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(12_000),
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "es-ES,es;q=0.9,en;q=0.8",
      },
    });
    if (!res.ok) {
      return Response.json(
        { error: `La página respondió con error (${res.status}). Posible bloqueo anti-bot.` },
        { status: 502 }
      );
    }
    const ct = res.headers.get("content-type") ?? "";
    if (!ct.includes("text/html") && !ct.includes("application/xhtml")) {
      return Response.json({ error: "La URL no devuelve una página HTML" }, { status: 400 });
    }
    html = (await res.text()).slice(0, MAX_HTML);
  } catch {
    return Response.json(
      { error: "No se pudo acceder a la URL (timeout o red)" },
      { status: 502 }
    );
  }

  const root = parse(html);
  root
    .querySelectorAll("script,style,noscript,svg,iframe,form,button,nav,footer,header")
    .forEach((el) => el.remove());

  const container =
    root.querySelector("main") || root.querySelector("article") || root.querySelector("body");
  const text = (container?.text ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_TEXT);

  if (text.length < 100) {
    return Response.json(
      { error: "Se extrajo muy poco texto. El portal probablemente bloquea el acceso automático — pega el texto manualmente." },
      { status: 422 }
    );
  }

  console.log(`[fetch-job] chars=${text.length}`);
  return Response.json({ text });
}
