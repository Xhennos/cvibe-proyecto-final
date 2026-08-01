import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/embedding", () => ({
  embedText: vi.fn().mockResolvedValue([0.1, 0.2, 0.3]),
}));

const fakeRows = [
  {
    id: "1",
    slug: "dev-backend",
    titulo: "Desarrollador Backend",
    empresa: "Acme",
    ubicacion: "Panamá",
    resumen: "API con Node",
    requisitos: ["Node.js", "SQL"],
    skills: ["Node.js", "SQL"],
    url: "https://example.com",
    salario: "USD 2,500",
    contrato: "Tiempo completo",
    publicada: "2026-07-01",
    cos: 0.9,
  },
  {
    id: "2",
    slug: "cajero-recepcionista",
    titulo: "Cajero Recepcionista",
    empresa: "Otra",
    ubicacion: "Panamá",
    resumen: "Atención al cliente",
    requisitos: ["Bilingüe"],
    skills: ["Bilingüe"],
    url: "https://example.com",
    salario: "",
    contrato: "Tiempo completo",
    publicada: "2026-07-01",
    cos: 0.7,
  },
];

const fakeDb = { query: vi.fn() };

vi.mock("@/lib/db", () => ({
  getPool: vi.fn(() => fakeDb),
}));

const { embedText } = await import("@/lib/embedding");
const { getPool } = await import("@/lib/db");
const { POST } = await import("../route");

function makeRequest(body: unknown): NextRequest {
  return new NextRequest("http://localhost/api/match", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  fakeDb.query.mockResolvedValue({ rows: fakeRows });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("POST /api/match", () => {
  it("devuelve 400 con CV demasiado corto", async () => {
    const res = await POST(makeRequest({ user_cv_text: "corto" }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBeTruthy();
  });

  it("devuelve 400 con cuerpo inválido", async () => {
    const res = await POST(makeRequest(null));
    expect(res.status).toBe(400);
  });

  it("devuelve 200 con ofertas reordenadas por afinidad híbrida", async () => {
    const res = await POST(
      makeRequest({ user_cv_text: "Ingeniero de software con 3 años de experiencia en Node.js y SQL" })
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ofertas).toHaveLength(2);
    expect(body.ofertas[0].slug).toBe("dev-backend");
    expect(body.ofertas[0].affinity).toBe(81);
    expect(body.ofertas[1].slug).toBe("cajero-recepcionista");
    expect(embedText).toHaveBeenCalledTimes(1);
    expect(getPool).toHaveBeenCalledTimes(1);
    expect(fakeDb.query.mock.calls[0][1][1]).toBe(60);
  });

  it("quita emojis y colapsa espacios del CV antes de enviarlo", async () => {
    await POST(
      makeRequest({ user_cv_text: "Ingeniero de software 🚀 con   mucha    experiencia en Node.js y SQL" })
    );
    expect(embedText).toHaveBeenCalledWith(
      "Ingeniero de software con mucha experiencia en Node.js y SQL"
    );
  });

  it("devuelve 429 al superar el límite de peticiones", async () => {
    const ip = `192.0.2.${Date.now() % 100}`;
    const req = makeRequest({ user_cv_text: "Ingeniero de software con 3 años de experiencia en Node.js" });
    Object.defineProperty(req, "headers", {
      value: new Headers({ "x-forwarded-for": ip }),
    });
    let blocked = false;
    for (let i = 0; i < 11; i++) {
      const res = await POST(req);
      if (res.status === 429) blocked = true;
    }
    expect(blocked).toBe(true);
  });

  it("devuelve 502 cuando falla la base de datos", async () => {
    fakeDb.query.mockRejectedValue(new Error("boom"));
    const res = await POST(
      makeRequest({ user_cv_text: "Ingeniero de software con 3 años de experiencia en Node.js y SQL" })
    );
    expect(res.status).toBe(502);
    const body = await res.json();
    expect(body.error).toBeTruthy();
  });
});
