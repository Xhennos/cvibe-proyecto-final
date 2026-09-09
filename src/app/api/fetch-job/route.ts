import { NextRequest } from "next/server";
import { lookup } from "node:dns/promises";
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { parse } from "node-html-parser";
import { checkRateLimit } from "@/lib/rateLimit";
import { isPrivateIp, isUrlAllowed } from "@/lib/security";
import { isBodyTooLarge } from "@/lib/request";

// Anti-SSRF: bloqueo de hosts internos en src/lib/security.ts (testeado)

const MAX_HTML = 500_000;
const MAX_TEXT = 12_000;
const MAX_REDIRECTS = 3;

async function requestHtml(url: string): Promise<{ status: number; location: string | null; contentType: string; body: string }> {
  const parsed = new URL(url);
  const addresses = await lookup(parsed.hostname, { all: true, verbatim: true });
  if (addresses.length === 0 || addresses.some(({ address }) => isPrivateIp(address))) {
    throw new Error("private address");
  }
  const address = addresses[0];
  const request = parsed.protocol === "https:" ? httpsRequest : httpRequest;

  return new Promise((resolve, reject) => {
    const req = request(
      {
        protocol: parsed.protocol,
        hostname: address.address,
        port: parsed.port || undefined,
        path: `${parsed.pathname}${parsed.search}`,
        method: "GET",
        headers: {
          Host: parsed.host,
          Accept: "text/html,application/xhtml+xml",
          "Accept-Language": "es-ES,es;q=0.9,en;q=0.8",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36",
          "Accept-Encoding": "identity",
        },
        ...(parsed.protocol === "https:"
          ? { servername: parsed.hostname.replace(/^\[|\]$/g, "") }
          : {}),
      },
      (res) => {
        const chunks: Buffer[] = [];
        let size = 0;
        res.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size <= MAX_HTML) chunks.push(chunk);
          else req.destroy(new Error("response too large"));
        });
        res.on("end", () => resolve({
          status: res.statusCode ?? 0,
          location: res.headers.location ?? null,
          contentType: res.headers["content-type"] ?? "",
          body: Buffer.concat(chunks).toString("utf8").slice(0, MAX_HTML),
        }));
        res.on("error", reject);
      },
    );
    req.setTimeout(12_000, () => req.destroy(new Error("timeout")));
    req.on("error", reject);
    req.end();
  });
}

async function fetchHtml(url: string): Promise<string> {
  let currentUrl = url;
  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects += 1) {
    if (!isUrlAllowed(currentUrl)) throw new Error("invalid redirect");
    const res = await requestHtml(currentUrl);
    if (res.status >= 300 && res.status < 400) {
      const location = res.location;
      if (!location || redirects === MAX_REDIRECTS) throw new Error("too many redirects");
      currentUrl = new URL(location, currentUrl).toString();
      continue;
    }
    if (res.status < 200 || res.status >= 300) throw new Error(`http ${res.status}`);
    const ct = res.contentType;
    if (!ct.includes("text/html") && !ct.includes("application/xhtml")) throw new Error("not html");
    return res.body;
  }
  throw new Error("too many redirects");
}

function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function POST(request: NextRequest) {
  if (isBodyTooLarge(request, 16_000)) {
    return Response.json({ error: "El cuerpo de la solicitud es demasiado grande." }, { status: 413 });
  }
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
    if (!isUrlAllowed(url)) {
      return Response.json({ error: "URL inválida (debe ser http/https pública)" }, { status: 400 });
    }
  } catch {
    return Response.json({ error: "URL inválida (debe ser http/https)" }, { status: 400 });
  }

  let html: string;
  try {
    html = await fetchHtml(url);
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message === "not html") {
      return Response.json({ error: "La URL no devuelve una página HTML" }, { status: 400 });
    }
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
