import { describe, expect, it } from "vitest";
import {
  FREE_LIMIT,
  USAGE_COOKIE,
  checkUsage,
  cookieHeader,
  decodeToken,
  encodeToken,
  getUsageState,
  incrementToken,
} from "../usage";

describe("encodeToken / decodeToken", () => {
  it("roundtrip: encode → decode devuelve el mismo token", () => {
    const token = encodeToken({ uid: "abc-123", count: 5 });
    const decoded = decodeToken(token);
    expect(decoded).toEqual({ uid: "abc-123", count: 5 });
  });

  it("rechaza tokens manipulados (payload alterado)", () => {
    const token = encodeToken({ uid: "abc", count: 0 });
    const [, sig] = token.split(".");
    const tampered = `${Buffer.from(JSON.stringify({ uid: "abc", count: 99 })).toString("base64url")}.${sig}`;
    expect(decodeToken(tampered)).toBeNull();
  });

  it("rechaza tokens con firma inválida", () => {
    const token = encodeToken({ uid: "abc", count: 0 });
    const [payload] = token.split(".");
    expect(decodeToken(`${payload}.invalid-signature`)).toBeNull();
  });

  it("rechaza cadenas no-token", () => {
    expect(decodeToken("")).toBeNull();
    expect(decodeToken("nada")).toBeNull();
    expect(decodeToken("a.b.c")).toBeNull();
    expect(decodeToken("sin-separador")).toBeNull();
  });

  it("rechaza payloads JSON inválidos", () => {
    const fakePayload = Buffer.from("{{{not json}}}").toString("base64url");
    const token = encodeToken({ uid: "x", count: 0 });
    const [, sig] = token.split(".");
    expect(decodeToken(`${fakePayload}.${sig}`)).toBeNull();
  });
});

describe("getUsageState", () => {
  it("crea un token nuevo cuando no hay cookie", () => {
    const state = getUsageState(null);
    expect(state.isNew).toBe(true);
    expect(state.count).toBe(0);
    expect(state.uid).toHaveLength(36);
    expect(decodeToken(state.token)).toEqual({ uid: state.uid, count: 0 });
  });

  it("decodifica una cookie existente", () => {
    const existing = encodeToken({ uid: "existing-uid", count: 7 });
    const state = getUsageState(existing);
    expect(state.isNew).toBe(false);
    expect(state.uid).toBe("existing-uid");
    expect(state.count).toBe(7);
  });

  it("trata cookie corrupta como nueva", () => {
    const state = getUsageState("garbage.value");
    expect(state.isNew).toBe(true);
    expect(state.count).toBe(0);
  });
});

describe("checkUsage", () => {
  it("permite cuando count < FREE_LIMIT", () => {
    expect(checkUsage({ uid: "x", count: 0, token: "", isNew: false }).allowed).toBe(true);
    expect(checkUsage({ uid: "x", count: 9, token: "", isNew: false }).allowed).toBe(true);
    expect(checkUsage({ uid: "x", count: 9, token: "", isNew: false }).remaining).toBe(1);
  });

  it("bloquea cuando count >= FREE_LIMIT", () => {
    const state = { uid: "x", count: FREE_LIMIT, token: "", isNew: false };
    expect(checkUsage(state).allowed).toBe(false);
    expect(checkUsage(state).remaining).toBe(0);
  });

  it("remaining nunca es negativo", () => {
    const state = { uid: "x", count: 99, token: "", isNew: false };
    expect(checkUsage(state).remaining).toBe(0);
  });
});

describe("incrementToken", () => {
  it("incrementa count en 1 y mantiene uid", () => {
    const state = getUsageState(encodeToken({ uid: "inc-uid", count: 3 }));
    const next = incrementToken(state);
    const decoded = decodeToken(next);
    expect(decoded).toEqual({ uid: "inc-uid", count: 4 });
  });
});

describe("cookieHeader", () => {
  it("incluye nombre, valor y flags de seguridad", () => {
    const token = encodeToken({ uid: "x", count: 0 });
    const header = cookieHeader(token);
    expect(header).toContain(`${USAGE_COOKIE}=${token}`);
    expect(header).toContain("HttpOnly");
    expect(header).toContain("SameSite=Lax");
    expect(header).toContain("Max-Age=31536000");
  });
});