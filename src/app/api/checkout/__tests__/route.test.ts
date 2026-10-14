import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({ create: vi.fn(), identityFailure: false, constructorFailure: false }));
vi.mock("stripe", () => ({ default: class { constructor() { if (mocks.constructorFailure) throw new Error("synthetic-private"); } checkout = { sessions: { create: mocks.create } }; } }));
vi.mock("@/lib/creditIdentity", () => ({ withCreditIdentity: async (_cookie: unknown, handle: (context: unknown) => Promise<Response>) => mocks.identityFailure ? Response.json({ error: "No se pudieron verificar tus beneficios. Intenta de nuevo." }, { status: 503 }) : handle({ usage: { token: "synthetic-token" }, creditUid: "synthetic-uid" }) }));
vi.mock("@/lib/usage", () => ({ cookieHeader: () => "atscv_usage=synthetic-token" }));
vi.mock("@/lib/site", () => ({ getSiteUrl: () => "https://synthetic.invalid" }));
import { POST } from "../route";
const privateMarker = "https://synthetic.invalid/?token=synthetic-private buyer@synthetic.invalid";
const request = (product = "basic") => new NextRequest("https://synthetic.invalid/api/checkout", { method: "POST", body: JSON.stringify({ product }) });
let logs: ReturnType<typeof vi.spyOn>;
let errors: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  vi.resetAllMocks(); mocks.identityFailure = false; mocks.constructorFailure = false;
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_synthetic");
  for (const name of ["STRIPE_BASIC_PRICE_ID", "STRIPE_PREMIUM_PRICE_ID", "STRIPE_SUBSCRIPTION_PRICE_ID"]) vi.stubEnv(name, "");
  logs = vi.spyOn(console, "log").mockImplementation(() => {}); errors = vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.create.mockResolvedValue({ id: "cs_synthetic", url: "https://synthetic.invalid/checkout?private=synthetic" });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });
describe("checkout sanitized responses", () => {
  it.each(["basic", "premium", "subscription"])("retains %s payload and returns URL without logging it", async product => {
    const response = await POST(request(product)); expect(response.status).toBe(200); expect(await response.json()).toEqual({ url: "https://synthetic.invalid/checkout?private=synthetic" });
    expect(response.headers.get("Set-Cookie")).toBe("atscv_usage=synthetic-token");
    expect(mocks.create.mock.calls[0][0]).toMatchObject({ mode: product === "subscription" ? "subscription" : "payment", client_reference_id: "synthetic-uid", metadata: { product } });
    expect(logs.mock.calls).toEqual([["[checkout]", { code: "session_created", product }]]);
    expect(JSON.stringify(logs.mock.calls)).not.toContain("synthetic.invalid"); expect(JSON.stringify(logs.mock.calls)).not.toContain("synthetic-uid");
  });
  it.each([false, true])("sanitizes provider and construction failures, constructor=%s", async constructor => {
    mocks.constructorFailure = constructor; mocks.create.mockRejectedValue(new Error(privateMarker));
    const response = await POST(request()); expect(response.status).toBe(502); expect(await response.json()).toEqual({ error: "No se pudo iniciar el pago." });
    expect(errors.mock.calls).toEqual([["[checkout]", { code: "checkout_failed", product: "basic" }]]); expect(JSON.stringify(errors.mock.calls)).not.toContain(privateMarker);
  });
  it("retains identity DB503 without starting checkout", async () => {
    mocks.identityFailure = true; expect((await POST(request())).status).toBe(503); expect(mocks.create).not.toHaveBeenCalled();
  });
  it("retains missing configuration503 and body limit413", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", ""); expect((await POST(request())).status).toBe(503);
    const large = new NextRequest("https://synthetic.invalid/api/checkout", { method: "POST", headers: { "content-length": "17000" }, body: "synthetic" });
    expect((await POST(large)).status).toBe(413); expect(mocks.create).not.toHaveBeenCalled();
  });
});
