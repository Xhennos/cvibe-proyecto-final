const MODEL = "gemini-embedding-2";
const DIMS = 768;
const API = "https://generativelanguage.googleapis.com/v1beta/models";

export async function embedText(text: string): Promise<number[]> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY no configurada");
  const res = await fetch(`${API}/${MODEL}:embedContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      model: MODEL,
      outputDimensionality: DIMS,
      content: { parts: [{ text }] },
    }),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`embedding HTTP ${res.status}`);
  const data = (await res.json()) as { embedding?: { values?: number[] } };
  const values = data.embedding?.values;
  if (!values || values.length === 0) throw new Error("embedding vacío");
  return values;
}

export async function embedTexts(texts: string[]): Promise<number[][]> {
  const out: number[][] = [];
  for (const t of texts) {
    out.push(await embedText(t));
  }
  return out;
}
