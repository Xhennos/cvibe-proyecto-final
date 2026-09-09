import { describe, expect, it, vi, beforeEach } from "vitest";

const { queryMock, connectMock } = vi.hoisted(() => ({
  queryMock: vi.fn(),
  connectMock: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  getPool: () => ({ query: queryMock, connect: connectMock }),
}));

import {
  CREDITS_PER_PURCHASE,
  BASIC_PRICE_CENTS,
  PREMIUM_PRICE_CENTS,
  SUBSCRIPTION_PRICE_CENTS,
} from "../credits";
import {
  addCredits,
  applyStripeCheckout,
  consumeCredit,
  getCredits,
  hasPremium,
  hasPurchased,
  isSubscribed,
  setPremium,
  setSubscription,
  _resetForTesting,
} from "../creditsDb";

describe("constants", () => {
  it("CREDITS_PER_PURCHASE is 20", () => {
    expect(CREDITS_PER_PURCHASE).toBe(20);
  });
  it("BASIC_PRICE_CENTS is 500 ($5.00)", () => {
    expect(BASIC_PRICE_CENTS).toBe(500);
  });
  it("PREMIUM_PRICE_CENTS is 700 ($7.00)", () => {
    expect(PREMIUM_PRICE_CENTS).toBe(700);
  });
  it("SUBSCRIPTION_PRICE_CENTS is 900 ($9.00)", () => {
    expect(SUBSCRIPTION_PRICE_CENTS).toBe(900);
  });
});

describe("getCredits", () => {
  beforeEach(() => { queryMock.mockReset(); _resetForTesting(); });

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
    await expect(getCredits("uid-x")).resolves.toBe(0);
  });
});

describe("consumeCredit", () => {
  beforeEach(() => { queryMock.mockReset(); _resetForTesting(); });

  it("returns true when a credit was consumed", async () => {
    queryMock.mockResolvedValue({ rows: [{ credits: 19 }] });
    expect(await consumeCredit("uid-x")).toBe(true);
  });

  it("returns false when no credits left", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    expect(await consumeCredit("uid-x")).toBe(false);
  });

  it("returns false when DB throws", async () => {
    queryMock.mockRejectedValue(new Error("boom"));
    await expect(consumeCredit("uid-x")).resolves.toBe(false);
  });
});

describe("addCredits", () => {
  beforeEach(() => { queryMock.mockReset(); _resetForTesting(); });

  it("resolves when the query succeeds", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    await expect(addCredits("uid-x", 20)).resolves.toBeUndefined();
  });

  it("throws when the query fails", async () => {
    queryMock.mockRejectedValue(new Error("connection refused"));
    await expect(addCredits("uid-x", 20)).rejects.toThrow();
  });
});

describe("hasPremium", () => {
  beforeEach(() => { queryMock.mockReset(); _resetForTesting(); });

  it("returns true when premium_unlocked is true", async () => {
    queryMock.mockResolvedValue({ rows: [{ premium_unlocked: true }] });
    expect(await hasPremium("uid-x")).toBe(true);
  });

  it("returns false when premium_unlocked is false", async () => {
    queryMock.mockResolvedValue({ rows: [{ premium_unlocked: false }] });
    expect(await hasPremium("uid-x")).toBe(false);
  });

  it("returns false when user has no row", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    expect(await hasPremium("uid-x")).toBe(false);
  });

  it("returns false when DB throws", async () => {
    queryMock.mockRejectedValue(new Error("boom"));
    await expect(hasPremium("uid-x")).resolves.toBe(false);
  });
});

describe("isSubscribed", () => {
  beforeEach(() => { queryMock.mockReset(); _resetForTesting(); });

  it("returns true when status is active and not expired", async () => {
    const future = new Date(Date.now() + 86400000);
    queryMock.mockResolvedValue({
      rows: [{ subscription_status: "active", subscription_end_date: future }],
    });
    expect(await isSubscribed("uid-x")).toBe(true);
  });

  it("returns false when status is not active", async () => {
    queryMock.mockResolvedValue({
      rows: [{ subscription_status: "canceled", subscription_end_date: null }],
    });
    expect(await isSubscribed("uid-x")).toBe(false);
  });

  it("returns false when subscription has expired", async () => {
    const past = new Date(Date.now() - 86400000);
    queryMock.mockResolvedValue({
      rows: [{ subscription_status: "active", subscription_end_date: past }],
    });
    expect(await isSubscribed("uid-x")).toBe(false);
  });

  it("returns false when user has no row", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    expect(await isSubscribed("uid-x")).toBe(false);
  });

  it("returns false when DB throws", async () => {
    queryMock.mockRejectedValue(new Error("boom"));
    await expect(isSubscribed("uid-x")).resolves.toBe(false);
  });
});

describe("hasPurchased", () => {
  beforeEach(() => { queryMock.mockReset(); _resetForTesting(); });

  it("returns true when has_purchased is true", async () => {
    queryMock.mockResolvedValue({
      rows: [{ has_purchased: true }],
    });
    expect(await hasPurchased("uid-x")).toBe(true);
  });

  it("returns false when has_purchased is false", async () => {
    queryMock.mockResolvedValue({
      rows: [{ has_purchased: false }],
    });
    expect(await hasPurchased("uid-x")).toBe(false);
  });

  it("returns false when user has no row", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    expect(await hasPurchased("uid-x")).toBe(false);
  });
});

describe("setPremium", () => {
  beforeEach(() => { queryMock.mockReset(); _resetForTesting(); });

  it("resolves when the query succeeds", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    await expect(setPremium("uid-x", true)).resolves.toBeUndefined();
  });
});

describe("setSubscription", () => {
  beforeEach(() => { queryMock.mockReset(); _resetForTesting(); });

  it("resolves with a date", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    const future = new Date(Date.now() + 86400000);
    await expect(setSubscription("uid-x", "active", future)).resolves.toBeUndefined();
  });

  it("resolves with null date", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    await expect(setSubscription("uid-x", "canceled", null)).resolves.toBeUndefined();
  });
});

describe("applyStripeCheckout", () => {
  beforeEach(() => {
    queryMock.mockReset();
    connectMock.mockReset();
    _resetForTesting();
  });

  it("applies a grant inside a transaction", async () => {
    const clientQuery = vi.fn()
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ event_id: "evt-1" }] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] });
    const release = vi.fn();
    connectMock.mockResolvedValue({ query: clientQuery, release });
    queryMock.mockResolvedValue({ rows: [] });

    await applyStripeCheckout("evt-1", "uid-x", "basic", "buyer@example.com", null, 123);

    expect(clientQuery).toHaveBeenNthCalledWith(1, "BEGIN");
    expect(clientQuery).toHaveBeenLastCalledWith("COMMIT");
    expect(release).toHaveBeenCalledOnce();
  });
});

describe("resolveCreditUid", () => {
  beforeEach(() => {
    queryMock.mockReset();
    _resetForTesting();
  });

  it("returns the linked account uid when a user signs in on a new device", async () => {
    queryMock
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ uid: "original-uid" }] });

    const { resolveCreditUid } = await import("../creditsDb");
    await expect(resolveCreditUid("new-device-uid", "clerk-user", "buyer@example.com")).resolves.toBe("original-uid");
  });

  it("keeps anonymous users on their cookie uid", async () => {
    const { resolveCreditUid } = await import("../creditsDb");
    await expect(resolveCreditUid("anonymous-uid")).resolves.toBe("anonymous-uid");
    expect(queryMock).not.toHaveBeenCalled();
  });
});
