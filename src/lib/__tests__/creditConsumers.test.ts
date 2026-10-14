import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({
  identity: vi.fn(), resolve: vi.fn(), credits: vi.fn(), premium: vi.fn(), purchased: vi.fn(), subscribed: vi.fn(),
  consume: vi.fn(), refund: vi.fn(), optimize: vi.fn(), scan: vi.fn(), letter: vi.fn(), stripe: vi.fn(),
  getProfile: vi.fn(), saveProfile: vi.fn(), deleteProfile: vi.fn(),
}));
vi.mock("@/lib/clerk", () => ({ getClerkIdentity: mocks.identity }));
vi.mock("@/lib/profileDb", () => ({ getProfile: mocks.getProfile, saveProfile: mocks.saveProfile, deleteProfile: mocks.deleteProfile }));
vi.mock("@/lib/creditsDb", () => ({
  resolveCreditIdentity: mocks.resolve, getCredits: mocks.credits, hasPremium: mocks.premium, hasPurchased: mocks.purchased,
  isSubscribed: mocks.subscribed, consumeCredit: mocks.consume, refundCredit: mocks.refund,
}));
vi.mock("@/lib/gemini", () => ({ optimizeCv: mocks.optimize, scanCv: mocks.scan, callGemini: mocks.letter }));
vi.mock("@/lib/rateLimit", () => ({ checkRateLimit: () => ({ allowed: true }) }));
vi.mock("stripe", () => ({ default: class { checkout = { sessions: { create: mocks.stripe } }; } }));

import { GET as usage } from "../../app/api/usage/route";
import { POST as checkout } from "../../app/api/checkout/route";
import { POST as optimize } from "../../app/api/optimize/route";
import { POST as scan } from "../../app/api/scan/route";
import { POST as letter } from "../../app/api/cover-letter/route";
import { decodeToken, encodeToken } from "../usage";
import { GET as authMe } from "../../app/api/auth/me/route";
import { GET as profileGet, POST as profilePost, DELETE as profileDelete } from "../../app/api/profile/route";
import { buildCvProfile } from "../cvProfile";

type Entitlement = { credits: number; premium: boolean; purchased: boolean; subscribed: boolean };
let entitlements: Record<string, Entitlement>;
const handlers = { usage, checkout, optimize, scan, letter };
type Route = keyof typeof handlers;

function request(route: Route, uid = "uid-a", count = 5) {
  return new NextRequest(`https://example.test/api/${route}`, {
    method: route === "usage" ? "GET" : "POST",
    headers: { cookie: `atscv_usage=${encodeToken({ uid, count })}`, "Content-Type": "application/json" },
    ...(route === "usage" ? {} : { body: JSON.stringify({ user_cv_text: "Experiencia sintética: administración de registros y reportes.", job_description_text: "Administración de reportes sintéticos.", product: "basic" }) }),
  });
}

function responseToken(response: Response) {
  const token = response.headers.get("Set-Cookie")?.split(";")[0].split("=")[1];
  expect(token).toBeTruthy();
  return decodeToken(token!);
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("USAGE_COOKIE_SECRET", "synthetic-secret");
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_synthetic_only");
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  entitlements = {
    "uid-a": { credits: 17, premium: true, purchased: true, subscribed: true },
    "uid-b": { credits: 9, premium: false, purchased: true, subscribed: false },
    anon: { credits: 3, premium: true, purchased: true, subscribed: false },
  };
  mocks.identity.mockResolvedValue({ id: "account-b", email: "" });
  mocks.resolve.mockImplementation(async (uid: string, id?: string) => ({
    usageUid: uid === "uid-a" && id !== "account-a" ? "rotated-cookie" : uid,
    creditUid: id === "account-a" ? "uid-a" : id === "account-b" ? "uid-b" : uid === "uid-a" ? "rotated-cookie" : uid,
  }));
  mocks.credits.mockImplementation(async (uid: string) => entitlements[uid]?.credits ?? 0);
  mocks.premium.mockImplementation(async (uid: string) => entitlements[uid]?.premium ?? false);
  mocks.purchased.mockImplementation(async (uid: string) => entitlements[uid]?.purchased ?? false);
  mocks.subscribed.mockImplementation(async (uid: string) => entitlements[uid]?.subscribed ?? false);
  mocks.consume.mockImplementation(async (uid: string) => { if (!entitlements[uid]?.credits) return false; entitlements[uid].credits--; return true; });
  mocks.refund.mockImplementation(async (uid: string) => { entitlements[uid].credits++; });
  mocks.optimize.mockResolvedValue({ ats_affinity_score: 70, changelog: [], tailored_cv: "synthetic" });
  mocks.scan.mockResolvedValue({ ats_score: 70, changelog: [], improved_cv: "synthetic" });
  mocks.letter.mockResolvedValue(JSON.stringify({ cover_letter: "Carta sintética." }));
  mocks.stripe.mockResolvedValue({ id: "synthetic-session", url: "https://example.test/checkout" });
});

describe("shared Clerk helper failures in profile and auth consumers", () => {
  const profileSource = "Experiencia sintética: administración de registros y reportes.";
  const profileRequest = (method: string) => new NextRequest("https://example.test/api/profile", {
    method,
    headers: { cookie: `atscv_usage=${encodeToken({ uid: "device-cookie", count: 3 })}`, "Content-Type": "application/json" },
    ...(method === "POST" ? { body: JSON.stringify({ source_text: profileSource }) } : {}),
  });
  const consumers = [
    { name: "profile POST", invoke: () => profilePost(profileRequest("POST")), error: "No se pudo guardar tu perfil" },
    { name: "profile DELETE", invoke: () => profileDelete(profileRequest("DELETE")), error: "No se pudo borrar tu perfil" },
    { name: "profile GET", invoke: () => profileGet(profileRequest("GET")), error: "No se pudo cargar tu perfil" },
    { name: "auth me GET", invoke: () => authMe(), error: "No se pudo verificar tu sesión" },
  ];

  for (const consumer of consumers) {
    it.each(["partial configuration", "SDK failure", "incoherent user"])(`${consumer.name} returns sanitized JSON 503 before persistence on %s`, async (failure) => {
      mocks.identity.mockRejectedValue(new Error(`synthetic private ${failure}`));
      const response = await consumer.invoke();
      expect(response.status).toBe(503);
      expect(response.headers.get("Content-Type")).toContain("application/json");
      expect(await response.json()).toEqual({ error: consumer.error });
      expect(mocks.getProfile).not.toHaveBeenCalled();
      expect(mocks.saveProfile).not.toHaveBeenCalled();
      expect(mocks.deleteProfile).not.toHaveBeenCalled();
      expect(response.headers.has("Set-Cookie")).toBe(false);
      expect(console.error).not.toHaveBeenCalled();
    });
  }

  it.each([true, false])("auth me preserves success/logout schema, authenticated=%s", async (authenticated) => {
    mocks.identity.mockResolvedValue(authenticated ? { id: "account-b", email: "verified@example.test" } : null);
    const response = await authMe();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(authenticated ? { authenticated: true, email: "verified@example.test" } : { authenticated: false });
  });

  it.each([true, false])("profile POST preserves success and cookie behavior, authenticated=%s", async (authenticated) => {
    mocks.identity.mockResolvedValue(authenticated ? { id: "account-b", email: "" } : null);
    const response = await profilePost(profileRequest("POST"));
    const profile = buildCvProfile(profileSource);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, profile });
    expect(mocks.saveProfile).toHaveBeenCalledExactlyOnceWith("device-cookie", profileSource, profile, authenticated ? "account-b" : undefined);
    expect(responseToken(response)).toEqual({ uid: "device-cookie", count: 3 });
  });

  it.each([true, false])("profile DELETE preserves success and cookie behavior, authenticated=%s", async (authenticated) => {
    mocks.identity.mockResolvedValue(authenticated ? { id: "account-b", email: "" } : null);
    const response = await profileDelete(profileRequest("DELETE"));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(mocks.deleteProfile).toHaveBeenCalledExactlyOnceWith("device-cookie", authenticated ? "account-b" : undefined);
    expect(responseToken(response)).toEqual({ uid: "device-cookie", count: 3 });
  });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

describe("resolved identities across all credit consumers", () => {
  it.each(Object.keys(handlers) as Route[])("%s isolates A/B shared cookies and emits rotated count-preserving signed tokens", async (route) => {
    const response = await handlers[route](request(route));
    expect(response.status).toBe(route === "letter" ? 403 : 200);
    expect(responseToken(response)).toEqual({ uid: "rotated-cookie", count: 5 });
    for (const mock of [mocks.credits, mocks.premium, mocks.purchased, mocks.subscribed, mocks.consume, mocks.refund]) {
      expect(mock.mock.calls.every(([uid]) => uid === "uid-b")).toBe(true);
    }
    expect(entitlements["uid-a"].credits).toBe(17);
    if (route === "checkout") expect(mocks.stripe.mock.calls[0][0].client_reference_id).toBe("uid-b");
    if (route === "usage") expect(await response.json()).toMatchObject({ paidCredits: 9, subscribed: false, pdf_unlocked: true, cover_letter_unlocked: false });
    if (route === "optimize" || route === "scan") expect(await response.json()).toMatchObject({ remaining: 8, pdf_allowed: true, cover_letter_available: false });
    if (route === "letter") expect(mocks.letter).not.toHaveBeenCalled();
  });
  it.each(Object.keys(handlers) as Route[])("%s requires account login after logout, without resetting free count", async (route) => {
    mocks.identity.mockResolvedValue(null);
    const response = await handlers[route](request(route));
    expect(response.status).toBe(route === "letter" ? 403 : route === "optimize" || route === "scan" ? 402 : 200);
    expect(responseToken(response)).toEqual({ uid: "rotated-cookie", count: 5 });
    expect(mocks.consume).not.toHaveBeenCalled();
    expect(mocks.refund).not.toHaveBeenCalled();
    expect(mocks.optimize).not.toHaveBeenCalled();
    expect(mocks.scan).not.toHaveBeenCalled();
    expect(mocks.letter).not.toHaveBeenCalled();
    if (route === "usage") expect(await response.json()).toMatchObject({ paidCredits: 0, remaining: 0, pdf_unlocked: false, cover_letter_unlocked: false });
    if (route === "checkout") expect(mocks.stripe.mock.calls[0][0].client_reference_id).toBe("rotated-cookie");
  });
  it.each(Object.keys(handlers) as Route[])("%s restores own-account benefits on another device without transferring profile UID", async (route) => {
    mocks.identity.mockResolvedValue({ id: "account-a", email: "" });
    const response = await handlers[route](request(route, "new-device", 3));
    expect(response.status).toBe(200);
    expect(responseToken(response)).toEqual({ uid: "new-device", count: 3 });
    if (route === "usage") expect(await response.json()).toMatchObject({ remaining: -1, subscribed: true, cover_letter_unlocked: true });
    if (route === "optimize" || route === "scan") expect(await response.json()).toMatchObject({ remaining: -1, cover_letter_available: true });
    expect(mocks.consume).not.toHaveBeenCalled();
  });
  it.each(["optimize", "scan"] as const)("%s free use increments the rotated UID and retains count history", async (route) => {
    mocks.identity.mockResolvedValue(null);
    const response = await handlers[route](request(route, "uid-a", 4));
    expect(response.status).toBe(200);
    expect(responseToken(response)).toEqual({ uid: "rotated-cookie", count: 5 });
    expect(await response.json()).toMatchObject({ remaining: 0, pdf_allowed: false, cover_letter_available: false });
    expect(mocks.consume).not.toHaveBeenCalled();
    expect(entitlements["uid-a"].credits).toBe(17);
  });
  it.each(["optimize", "scan"] as const)("%s refunds only the resolved account on simulated AI failure", async (route) => {
    mocks[route].mockRejectedValue(new Error("synthetic AI failure"));
    const response = await handlers[route](request(route));
    expect(response.status).toBe(502);
    expect(mocks.consume).toHaveBeenCalledWith("uid-b");
    expect(mocks.refund).toHaveBeenCalledWith("uid-b");
    expect(entitlements["uid-b"].credits).toBe(9);
    expect(entitlements["uid-a"].credits).toBe(17);
    expect(responseToken(response)).toEqual({ uid: "rotated-cookie", count: 5 });
  });
  it.each(Object.keys(handlers) as Route[])("%s preserves never-linked anonymous purchases", async (route) => {
    mocks.identity.mockResolvedValue(null);
    const response = await handlers[route](request(route, "anon", 5));
    expect(response.status).toBe(200);
    expect(responseToken(response)).toEqual({ uid: "anon", count: 5 });
    if (route === "usage") expect(await response.json()).toMatchObject({ paidCredits: 3, cover_letter_unlocked: true, pdf_unlocked: true });
  });
  it.each(Object.keys(handlers) as Route[])("%s resolution failure returns generic 503 before Stripe/AI/credit/refund calls", async (route) => {
    mocks.resolve.mockRejectedValue(new Error("synthetic private database failure"));
    const response = await handlers[route](request(route));
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "No se pudieron verificar tus beneficios. Intenta de nuevo." });
    for (const mock of [mocks.stripe, mocks.optimize, mocks.scan, mocks.letter, mocks.credits, mocks.premium, mocks.purchased, mocks.subscribed, mocks.consume, mocks.refund]) expect(mock).not.toHaveBeenCalled();
    expect(response.headers.has("Set-Cookie")).toBe(false);
    expect(console.error).not.toHaveBeenCalled();
  });
  it.each(Object.keys(handlers) as Route[])("%s auth failure cannot silently become anonymous", async (route) => {
    mocks.identity.mockRejectedValue(new Error("synthetic private SDK failure"));
    const response = await handlers[route](request(route));
    expect(response.status).toBe(503);
    expect(mocks.resolve).not.toHaveBeenCalled();
    expect(mocks.stripe).not.toHaveBeenCalled();
    expect(mocks.optimize).not.toHaveBeenCalled();
    expect(mocks.scan).not.toHaveBeenCalled();
    expect(mocks.letter).not.toHaveBeenCalled();
  });
});
