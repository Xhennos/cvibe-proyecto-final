import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { extractSkills } from "./scrape/normalize.mjs";
import { activeOfferIds, removeStaleOffers } from "./scrape/activeOffers.mjs";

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
  skills TEXT[] NOT NULL DEFAULT '{}',
  url TEXT NOT NULL DEFAULT '',
  salario TEXT NOT NULL DEFAULT '',
  contrato TEXT NOT NULL DEFAULT '',
  publicada TEXT NOT NULL DEFAULT '',
  actualizada TIMESTAMPTZ NOT NULL DEFAULT now(),
  embedding vector(768)
);
CREATE INDEX IF NOT EXISTS ofertas_embedding_idx ON ofertas USING hnsw (embedding vector_cosine_ops);
ALTER TABLE ofertas ADD COLUMN IF NOT EXISTS skills TEXT[] NOT NULL DEFAULT '{}';
`;

async function embedBatch(texts) {
  for (let attempt = 1; attempt <= 6; attempt++) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-2:batchEmbedContents`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
        body: JSON.stringify({
          requests: texts.map((text) => ({
            model: "models/gemini-embedding-2",
            outputDimensionality: 768,
            content: { parts: [{ text }] },
          })),
        }),
        signal: AbortSignal.timeout(60000),
      }
    );
    if (res.ok) {
      const data = await res.json();
      return data.embeddings.map((e) => e.values);
    }
    if (res.status === 429 || res.status >= 500) {
      const wait = Math.min(2000 * 2 ** attempt, 30000);
      console.log(`[embed] HTTP ${res.status}, reintento en ${wait / 1000}s (intento ${attempt})`);
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    throw new Error(`embedding HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  throw new Error("embedding: límite de reintentos agotado");
}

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
  const activeIds = activeOfferIds(ofertas);

  const client = new pg.Client({ connectionString: url });
  await client.connect();
  await client.query(SCHEMA);

  const CHUNK = 50;
  for (let i = 0; i < ofertas.length; i += CHUNK) {
    const chunk = ofertas.slice(i, i + CHUNK);
    const texts = chunk.map(
      (o) => `${o.titulo}. ${o.empresa}. ${o.ubicacion}. ${o.resumen} Requisitos: ${(o.requisitos || []).join(", ")}`.slice(0, 2000)
    );
    const vectors = await embedBatch(texts);

    for (let k = 0; k < chunk.length; k++) {
      const o = chunk[k];
      const values = vectors[k];
      if (!values) throw new Error(`embedding vacío para ${o.id}`);
      const skills = extractSkills(`${o.titulo} ${o.resumen} ${(o.requisitos || []).join(" ")}`);

      await client.query(
        `INSERT INTO ofertas (id, slug, titulo, empresa, ubicacion, resumen, requisitos, skills, url, salario, contrato, publicada, embedding)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
         ON CONFLICT (id) DO UPDATE SET
           slug=EXCLUDED.slug, titulo=EXCLUDED.titulo, empresa=EXCLUDED.empresa,
           ubicacion=EXCLUDED.ubicacion, resumen=EXCLUDED.resumen, requisitos=EXCLUDED.requisitos,
           skills=EXCLUDED.skills,
           url=EXCLUDED.url, salario=EXCLUDED.salario, contrato=EXCLUDED.contrato,
           publicada=EXCLUDED.publicada, actualizada=now(), embedding=EXCLUDED.embedding`,
        [
          o.id, o.slug, o.titulo, o.empresa, o.ubicacion, o.resumen,
          o.requisitos || [], skills, o.url, o.salario || "", o.contrato || "", o.publicada || "",
          `[${values.join(",")}]`,
        ]
      );
    }
    console.log(`[embed] procesadas ${i + chunk.length}/${ofertas.length}`);
  }

  const removed = await removeStaleOffers(client.query.bind(client), activeIds);
  const count = await client.query("SELECT count(*)::int AS n FROM ofertas");
  const withVec = await client.query("SELECT count(*)::int AS n FROM ofertas WHERE embedding IS NOT NULL");
  console.log(`[embed] total en DB: ${count.rows[0].n} (con embedding: ${withVec.rows[0].n}), ${removed} expiradas eliminadas`);
  await client.end();
}

main().catch((err) => {
  console.error(`[embed] fatal: ${err.message}`);
  process.exit(1);
});
