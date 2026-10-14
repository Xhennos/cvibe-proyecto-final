import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { proposedResponse, singleColumnCv } from "@/lib/__tests__/fixtures/cvFidelity";
import { createOptimizeSubmission } from "@/lib/cvDocument";
import { buildCvSourcePrompt } from "@/lib/prompt";

vi.mock("@/lib/gemini", () => ({ optimizeCv: vi.fn() }));
vi.mock("@/lib/clerk", () => ({ getClerkIdentity: vi.fn().mockResolvedValue(null) }));
vi.mock("@/lib/rateLimit", () => ({ checkRateLimit: vi.fn().mockReturnValue({ allowed: true }) }));
vi.mock("@/lib/usage", () => ({
  getUsageState: vi.fn().mockReturnValue({ uid: "synthetic", token: "synthetic" }),
  checkUsage: vi.fn().mockReturnValue({ allowed: true, remaining: 5 }),
  incrementToken: vi.fn().mockReturnValue("synthetic-next"),
  cookieHeader: vi.fn().mockReturnValue("atscv_usage=synthetic-next"),
}));
vi.mock("@/lib/creditsDb", () => ({
  resolveCreditIdentity: vi.fn().mockResolvedValue({ creditUid: "synthetic", usageUid: "synthetic" }),
  isSubscribed: vi.fn().mockResolvedValue(false),
  hasPurchased: vi.fn().mockResolvedValue(false),
  hasPremium: vi.fn().mockResolvedValue(false),
  consumeCredit: vi.fn(),
  getCredits: vi.fn(),
  refundCredit: vi.fn(),
}));

const { optimizeCv } = await import("@/lib/gemini");
const { POST } = await import("../route");

function request(body: unknown) {
  return new NextRequest("http://localhost/api/optimize", { method: "POST", body: JSON.stringify(body) });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(optimizeCv).mockResolvedValue(proposedResponse());
  vi.stubGlobal("fetch", vi.fn(() => { throw new Error("Las pruebas no permiten red"); }));
  vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("POST /api/optimize conserva el contrato y separa propuestas", () => {
  it("usa la fuente enviada y devuelve el contrato previo sin campos documentales nuevos", async () => {
    const submission = createOptimizeSubmission(singleColumnCv, "Oferta sintética");
    const response = await POST(request(submission.request));
    expect(response.status).toBe(200);
    expect(optimizeCv).toHaveBeenCalledExactlyOnceWith(buildCvSourcePrompt(submission.source), "Oferta sintética");
    expect(await response.json()).toEqual({ ...proposedResponse(), remaining: 4, pdf_allowed: true, cover_letter_available: false });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("no pierde cifras, líneas repetidas ni fechas por el parser derivado", async () => {
    const cv = "PERFIL\r\nAño  2020\r\nEXPERIENCIA\r\n2021\r\nTexto repetido\r\nTexto repetido\r\nTexto repetido";
    await POST(request({ user_cv_text: cv, job_description_text: "Oferta" }));
    const prompt = vi.mocked(optimizeCv).mock.calls[0][0];
    expect(prompt).toContain("2021\nTexto repetido\nTexto repetido\nTexto repetido");
    expect(prompt).not.toContain("Años de experiencia estimados");
  });

  it.each([null, {}, { user_cv_text: "", job_description_text: "Oferta" }])("rechaza entradas vacías sin invocar el modelo: %j", async (body) => {
    const response = await POST(request(body));
    expect(response.status).toBe(400);
    expect(optimizeCv).not.toHaveBeenCalled();
  });
});
