import { describe, expect, it, vi, beforeEach } from "vitest";

const { queryMock } = vi.hoisted(() => ({ queryMock: vi.fn() }));

vi.mock("@/lib/db", () => ({
  getPool: () => ({ query: queryMock }),
}));

import {
  CREDITS_PER_PURCHASE,
  PRICE_CENTS,
} from "../credits";
import {
  addCredits,
  consumeCredit,
  getCredits,
} from "../creditsDb";

describe("constants", () => {
  it("CREDITS_PER_PURCHASE is 20", () => {
    expect(CREDITS_PER_PURCHASE).toBe(20);
  });

  it("PRICE_CENTS is 500 ($5.00)", () => {
    expect(PRICE_CENTS).toBe(500);
  });
});

describe("getCredits", () => {
  beforeEach(() => {
    queryMock.mockReset();
  });

  it("returns 0 when user has no row", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    expect(await getCredits("uid-x")).toBe(0);
  });

  it("returns the credit count from the DB", async () => {
    queryMock.mockResolvedValue({ rows: [{ credits: 15 }] });
    expect(await getCredits("uid-x")).toBe(15);
  });

  it("returns 0 when DB throws", async () => {
    queryMock.mockRejectedValue(new Error("connection refused"));
    expect(await getCredits("uid-x")).toBe(0);
  });
});

describe("consumeCredit", () => {
  beforeEach(() => {
    queryMock.mockReset();
  });

  it("returns true when a credit was consumed (RETURNING row exists)", async () => {
    queryMock.mockResolvedValue({ rows: [{ credits: 19 }] });
    expect(await consumeCredit("uid-x")).toBe(true);
  });

  it("returns false when no credits left (no RETURNING row)", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    expect(await consumeCredit("uid-x")).toBe(false);
  });

  it("returns false when DB throws", async () => {
    queryMock.mockRejectedValue(new Error("boom"));
    expect(await consumeCredit("uid-x")).toBe(false);
  });
});

describe("addCredits", () => {
  beforeEach(() => {
    queryMock.mockReset();
  });

  it("resolves when the query succeeds", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    await expect(addCredits("uid-x", 20)).resolves.toBeUndefined();
  });

  it("throws when the query fails", async () => {
    queryMock.mockRejectedValue(new Error("connection refused"));
    await expect(addCredits("uid-x", 20)).rejects.toThrow();
  });
});