import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const SCHEMA = `
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE IF NOT EXISTS ofertas (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  titulo TEXT NOT NULL,
  empresa TEXT NOT NULL,
  ubicacion TEXT NOT NULL DEFAULT '',
  resumen TEXT NOT NULL DEFAULT '',
  requisitos TEXT[] NOT NULL DEFAULT '{}',
  url TEXT NOT NULL DEFAULT '',
  salario TEXT NOT NULL DEFAULT '',
  contrato TEXT NOT NULL DEFAULT '',
  publicada TEXT NOT NULL DEFAULT '',
  actualizada TIMESTAMPTZ NOT NULL DEFAULT now(),
  embedding vector(768)
);
CREATE INDEX IF NOT EXISTS ofertas_embedding_idx ON ofertas USING hnsw (embedding vector_cosine_ops);
`;

async function main() {
  const key = process.env.GEMINI_API_KEY;
  const url = process.env.DATABASE_URL;
  if (!key || !url) {
    console.error("Se requieren GEMINI_API_KEY y DATABASE_URL");
    process.exit(1);
  }

  const raw = JSON.parse(await readFile(path.join(ROOT, "data", "ofertas.json"), "utf8"));
  const ofertas = raw.ofertas;
  if (!Array.isArray(ofertas) || ofertas.length === 0) {
    console.log("[embed] no hay ofertas");
    return;
  }

  const client = new pg.Client({ connectionString: url });
  await client.connect();
  await client.query(SCHEMA);

  for (const o of ofertas) {
    const text = `${o.titulo}. ${o.empresa}. ${o.ubicacion}. ${o.resumen} Requisitos: ${(o.requisitos || []).join(", ")}`.slice(0, 2000);
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ model: "text-embedding-004", content: { parts: [{ text }] } }),
        signal: AbortSignal.timeout(30000),
      }
    );
    if (!res.ok) throw new Error(`embedding HTTP ${res.status} para ${o.id}`);
    const data = await res.json();
    const values = data.embedding?.values;
    if (!values) throw new Error(`embedding vacío para ${o.id}`);

    await client.query(
      `INSERT INTO ofertas (id, slug, titulo, empresa, ubicacion, resumen, requisitos, url, salario, contrato, publicada, embedding)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       ON CONFLICT (id) DO UPDATE SET
         slug=EXCLUDED.slug, titulo=EXCLUDED.titulo, empresa=EXCLUDED.empresa,
         ubicacion=EXCLUDED.ubicacion, resumen=EXCLUDED.resumen, requisitos=EXCLUDED.requisitos,
         url=EXCLUDED.url, salario=EXCLUDED.salario, contrato=EXCLUDED.contrato,
         publicada=EXCLUDED.publicada, actualizada=now(), embedding=EXCLUDED.embedding`,
      [
        o.id, o.slug, o.titulo, o.empresa, o.ubicacion, o.resumen,
        o.requisitos || [], o.url, o.salario || "", o.contrato || "", o.publicada || "",
        `[${values.join(",")}]`,
      ]
    );
  }

  const count = await client.query("SELECT count(*)::int AS n FROM ofertas");
  console.log(`[embed] upserted ${ofertas.length} ofertas (total en DB: ${count.rows[0].n})`);
  await client.end();
}

main().catch((err) => {
  console.error(`[embed] fatal: ${err.message}`);
  process.exit(1);
});
