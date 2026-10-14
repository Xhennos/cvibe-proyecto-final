import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({ construct: vi.fn(), retrieve: vi.fn(), claim: vi.fn(), complete: vi.fn(), fail: vi.fn(), apply: vi.fn(), subscription: vi.fn() }));
vi.mock("stripe", () => ({ default: class { webhooks = { constructEventAsync: mocks.construct }; subscriptions = { retrieve: mocks.retrieve }; } }));
vi.mock("@/lib/creditsDb", () => ({ claimStripeEvent: mocks.claim, completeStripeEvent: mocks.complete, failStripeEvent: mocks.fail, applyStripeCheckout: mocks.apply, setSubscription: mocks.subscription }));
import { POST } from "../route";

const privateMarker = "https://synthetic.invalid/?token=synthetic-private buyer@synthetic.invalid";
const session = () => ({ id: "cs_synthetic", client_reference_id: "synthetic-uid", payment_status: "paid", mode: "payment", metadata: { product: "basic" }, customer_details: { email: "buyer@synthetic.invalid" } });
let event: { id: string; created: number; type: string; data: { object: Record<string, unknown> } };
const request = (signature = true) => new NextRequest("https://synthetic.invalid/api/webhook", { method: "POST", body: "synthetic-raw-payload", headers: signature ? { "stripe-signature": "synthetic-signature" } : {} });
let logs: ReturnType<typeof vi.spyOn>;
let errors: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  vi.resetAllMocks(); vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_synthetic"); vi.stubEnv("STRIPE_WEBHOOK_SECRET", "synthetic-secret");
  event = { id: "evt_synthetic", created: 10, type: "checkout.session.completed", data: { object: session() } };
  mocks.construct.mockImplementation(async () => event);
  mocks.claim.mockResolvedValue({ status: "claimed", token: "synthetic-owner" });
  logs = vi.spyOn(console, "log").mockImplementation(() => {}); errors = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

describe("webhook retry and guarded delivery", () => {
  it.each([false, true])("rejects missing/altered signature before claiming, altered=%s", async altered => {
    if (altered) mocks.construct.mockRejectedValue(new Error(privateMarker));
    expect((await POST(request(altered))).status).toBe(400);
    expect(mocks.claim).not.toHaveBeenCalled(); expect(JSON.stringify(errors.mock.calls)).not.toContain(privateMarker);
  });
  it("verifies the exact raw payload before claim", async () => {
    await POST(request());
    expect(mocks.construct).toHaveBeenCalledWith("synthetic-raw-payload", "synthetic-signature", "synthetic-secret");
    expect(mocks.construct.mock.invocationCallOrder[0]).toBeLessThan(mocks.claim.mock.invocationCallOrder[0]);
  });
  it("acknowledges only a consolidated duplicate", async () => {
    mocks.claim.mockResolvedValue({ status: "processed" });
    const response = await POST(request()); expect(response.status).toBe(200); expect(await response.json()).toEqual({ received: true });
    expect(mocks.apply).not.toHaveBeenCalled(); expect(mocks.complete).not.toHaveBeenCalled();
  });
  it("returns retryable 503 with Retry-After for processing", async () => {
    mocks.claim.mockResolvedValue({ status: "processing" });
    const response = await POST(request()); expect(response.status).toBe(503); expect(response.headers.get("Retry-After")).toBe("60");
    expect(await response.json()).toEqual({ error: "Event processing; retry later" }); expect(mocks.apply).not.toHaveBeenCalled(); expect(mocks.fail).not.toHaveBeenCalled();
  });
  it("returns controlled DB unavailable on claim error", async () => {
    mocks.claim.mockRejectedValue(new Error(privateMarker));
    const response = await POST(request()); expect(response.status).toBe(503); expect(await response.json()).toEqual({ error: "Database unavailable" });
    expect(JSON.stringify(errors.mock.calls)).not.toContain(privateMarker);
  });
  it.each(["basic", "premium", "subscription"])("passes validated %s session and claim into atomic delivery", async product => {
    Object.assign(event.data.object, { metadata: { product }, mode: product === "subscription" ? "subscription" : "payment" });
    expect((await POST(request())).status).toBe(200);
    expect(mocks.apply).toHaveBeenCalledWith("evt_synthetic", "synthetic-uid", product, "buyer@synthetic.invalid", null, 10, "cs_synthetic", "synthetic-owner");
    expect(mocks.complete).not.toHaveBeenCalled();
    expect(logs).toHaveBeenCalledWith("[webhook]", { code: "checkout_processed" });
  });
  it("finalizes unpaid with token and no grant", async () => {
    event.data.object.payment_status = "unpaid";
    expect((await POST(request())).status).toBe(200); expect(mocks.apply).not.toHaveBeenCalled();
    expect(mocks.complete).toHaveBeenCalledWith("evt_synthetic", "synthetic-owner");
  });
  it.each([
    [{ client_reference_id: null }, "Missing uid"],
    [{ metadata: { product: "invalid" } }, "Invalid product"],
    [{ mode: "subscription" }, "Product and payment mode mismatch"],
    [{ id: "synthetic-invalid" }, "Invalid checkout session"],
  ])("keeps session guards for %j", async (patch, message) => {
    Object.assign(event.data.object, patch);
    const response = await POST(request()); expect(response.status).toBe(400); expect(await response.json()).toEqual({ error: message });
    expect(mocks.apply).not.toHaveBeenCalled(); expect(mocks.fail).toHaveBeenCalledWith("evt_synthetic", "synthetic-owner");
  });
  it.each(["apply", "retrieve", "complete", "validation", "subscription"])("catches %s failure and sanitizes even failure recording errors", async operation => {
    mocks.fail.mockRejectedValue(new Error(privateMarker));
    if (operation === "apply") mocks.apply.mockRejectedValue(new Error(privateMarker));
    if (operation === "retrieve") { event.data.object.subscription = "sub_synthetic"; mocks.retrieve.mockRejectedValue(new Error(privateMarker)); }
    if (operation === "complete") { event.type = "synthetic.ignored"; mocks.complete.mockRejectedValue(new Error(privateMarker)); }
    if (operation === "validation") event.data.object.client_reference_id = null;
    if (operation === "subscription") { event.type = "customer.subscription.updated"; event.data.object = { metadata: { uid: "synthetic-uid" }, status: "active", items: { data: [] } }; mocks.subscription.mockRejectedValue(new Error(privateMarker)); }
    const response = await POST(request()); expect(response.status).toBe(500); expect(await response.json()).toEqual({ error: "Failed to process" });
    expect(mocks.fail).toHaveBeenCalledWith("evt_synthetic", "synthetic-owner");
    const output = JSON.stringify([...logs.mock.calls, ...errors.mock.calls]); expect(output).not.toContain(privateMarker); expect(output).not.toContain("synthetic-uid");
    expect(errors).toHaveBeenCalledWith("[webhook]", { code: "failure_record_failed" });
  });
  it.each(["updated", "deleted"])("fences subscription %s and retains date/status semantics", async kind => {
    event.type = `customer.subscription.${kind}`;
    event.data.object = { metadata: { uid: "synthetic-uid" }, status: "past_due", items: { data: [{ current_period_end: 2000000000 }] } };
    expect((await POST(request())).status).toBe(200);
    expect(mocks.subscription).toHaveBeenCalledWith("synthetic-uid", kind === "deleted" ? "canceled" : "past_due", new Date(2000000000000), 10, { eventId: "evt_synthetic", token: "synthetic-owner" });
    expect(mocks.complete).not.toHaveBeenCalled();
  });
  it("fences subscription without uid as ignored", async () => {
    event.type = "customer.subscription.updated"; event.data.object = { metadata: {} };
    expect((await POST(request())).status).toBe(200); expect(mocks.subscription).not.toHaveBeenCalled(); expect(mocks.complete).toHaveBeenCalledWith("evt_synthetic", "synthetic-owner");
  });
});
