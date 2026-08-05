import { describe, expect, it } from "vitest";
import { checkRateLimit } from "../rateLimit";

describe("checkRateLimit", () => {
  it("allows the first request", () => {
    const ip = `ip-first-${Date.now()}`;
    expect(checkRateLimit(ip)).toEqual({ allowed: true });
  });

  it("allows up to 10 requests per IP", () => {
    const ip = `ip-limit-${Date.now()}`;
    for (let i = 0; i < 10; i++) {
      expect(checkRateLimit(ip).allowed).toBe(true);
    }
  });

  it("blocks the 11th request and returns retryAfterSec", () => {
    const ip = `ip-block-${Date.now()}`;
    for (let i = 0; i < 10; i++) checkRateLimit(ip);
    const blocked = checkRateLimit(ip);
    expect(blocked.allowed).toBe(false);
    expect(typeof blocked.retryAfterSec).toBe("number");
    expect(blocked.retryAfterSec!).toBeGreaterThan(0);
    expect(blocked.retryAfterSec!).toBeLessThanOrEqual(3600);
  });

  it("keeps buckets independent per IP", () => {
    const ipA = `ip-a-${Date.now()}`;
    const ipB = `ip-b-${Date.now()}`;
    for (let i = 0; i < 10; i++) checkRateLimit(ipA);
    expect(checkRateLimit(ipA).allowed).toBe(false);
    expect(checkRateLimit(ipB).allowed).toBe(true);
  });

  it("treats different buckets (prefixes) independently", () => {
    const ip = `ip-x-${Date.now()}`;
    for (let i = 0; i < 10; i++) checkRateLimit(ip);
    expect(checkRateLimit(`fetch:${ip}`).allowed).toBe(true);
  });

  it("respects a higher maxRequests when provided", () => {
    const ip = `ip-high-${Date.now()}`;
    for (let i = 0; i < 60; i++) {
      expect(checkRateLimit(ip, 60).allowed).toBe(true);
    }
    const blocked = checkRateLimit(ip, 60);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec!).toBeGreaterThan(0);
  });

  it("uses default maxRequests=10 when omitted", () => {
    const ip = `ip-default-${Date.now()}`;
    for (let i = 0; i < 10; i++) expect(checkRateLimit(ip).allowed).toBe(true);
    expect(checkRateLimit(ip).allowed).toBe(false);
  });

  it("applies the limit per bucket key, not globally", () => {
    const key = `sub:uid-${Date.now()}`;
    for (let i = 0; i < 60; i++) checkRateLimit(key, 60);
    expect(checkRateLimit(key, 60).allowed).toBe(false);
    expect(checkRateLimit(`sub:other-${Date.now()}`, 60).allowed).toBe(true);
  });
});
