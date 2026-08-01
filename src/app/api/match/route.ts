import { NextRequest } from "next/server";
import { checkRateLimit } from "@/lib/rateLimit";
import { embedText } from "@/lib/embedding";
import { getPool } from "@/lib/db";
import { MATCH_LIMIT, MatchRow, OfertaRow } from "@/lib/matchTypes";

const MAX_CV = 15000;

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = checkRateLimit(`match:${ip}`);
  if (!rl.allowed) {
    return Response.json({ error: "Demasiadas peticiones. Espera 1 hora." }, { status: 429 });
  }

  let cvText: string;
  try {
    const body = await request.json();
    cvText = typeof body.user_cv_text === "string" ? body.user_cv_text : "";
  } catch {
    return Response.json({ error: "Cuerpo inválido" }, { status: 400 });
  }
  cvText = cvText.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "").replace(/\s+/g, " ").trim();
  if (cvText.length < 20) {
    return Response.json({ error: "El CV es demasiado corto (mínimo 20 caracteres)" }, { status: 400 });
  }
  if (cvText.length > MAX_CV) cvText = cvText.slice(0, MAX_CV);

  try {
    const embedding = await embedText(cvText);
    const db = getPool();
    const result = await db.query(
      `SELECT id, slug, titulo, empresa, ubicacion, resumen, requisitos, url, salario, contrato, publicada,
               round((1 - (embedding <=> $1)) * 100)::int AS affinity
         FROM ofertas
        WHERE embedding IS NOT NULL
        ORDER BY embedding <=> $1
        LIMIT $2`,
      [`[${embedding.join(",")}]`, MATCH_LIMIT]
    );
    const rows = result.rows as unknown as MatchRow[];
    const ofertas: OfertaRow[] = rows.map((r) => ({
      ...r,
      requisitos: Array.isArray(r.requisitos) ? r.requisitos : [],
      affinity: r.affinity ?? 0,
    }));
    console.log(`[match] top=${ofertas.length} best=${ofertas[0]?.affinity ?? 0}`);
    return Response.json({ ofertas });
  } catch (err) {
    console.error(`[match] error: ${err instanceof Error ? err.message : "desconocido"}`);
    return Response.json({ error: "No se pudo completar la búsqueda. Intenta de nuevo." }, { status: 502 });
  }
}
