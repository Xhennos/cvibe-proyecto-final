import { afterEach, describe, expect, it, vi } from "vitest";

const connect = vi.fn();
const query = vi.fn();
vi.mock("@/lib/db", () => ({ getPool: () => ({ query, connect }) }));

const { isDemoMode, resolveCreditIdentity, _resetForTesting } = await import("@/lib/creditsDb");

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
  _resetForTesting();
});

describe("demo mode", () => {
  it("is enabled only with DEMO_MODE=true and no DATABASE_URL", () => {
    vi.stubEnv("DEMO_MODE", "true");
    vi.stubEnv("DATABASE_URL", "");
    expect(isDemoMode()).toBe(true);
    vi.stubEnv("DATABASE_URL", "postgresql://example");
    expect(isDemoMode()).toBe(false);
    vi.stubEnv("DEMO_MODE", "");
    vi.stubEnv("DATABASE_URL", "");
    expect(isDemoMode()).toBe(false);
  });

  it("resolves anonymous identity without touching the database", async () => {
    vi.stubEnv("DEMO_MODE", "true");
    vi.stubEnv("DATABASE_URL", "");
    await expect(resolveCreditIdentity("anon-1")).resolves.toEqual({ creditUid: "anon-1", usageUid: "anon-1" });
    expect(query).not.toHaveBeenCalled();
    expect(connect).not.toHaveBeenCalled();
  });

  it("keeps failing closed outside demo mode when the database is unavailable", async () => {
    vi.stubEnv("DEMO_MODE", "");
    query.mockRejectedValueOnce(new Error("down"));
    await expect(resolveCreditIdentity("anon-1")).rejects.toThrow();
  });
});
