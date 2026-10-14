import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { query, connect } = vi.hoisted(() => ({ query: vi.fn(), connect: vi.fn() }));
vi.mock("@/lib/db", () => ({ getPool: () => ({ query, connect }) }));
import { _resetForTesting, applyStripeCheckout, hasPremium, hasPurchased, isSubscribed, setPremium, setSubscription } from "../creditsDb";

beforeEach(() => {
  vi.resetAllMocks();
  _resetForTesting();
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-10-08T12:00:00Z"));
});
afterEach(() => vi.useRealTimers());

describe("temporary subscription entitlement", () => {
  it.each([
    ["active", "2026-10-08T12:00:01Z", true],
    ["active", "2026-10-08T12:00:00Z", false],
    ["active", "2026-10-08T11:59:59Z", false],
    ["active", null, false],
    ["active", "invalid-date", false],
    ["canceled", "2026-11-08T12:00:00Z", false],
    ["past_due", "2026-11-08T12:00:00Z", false],
  ])("status=%s end=%s yields %s", async (status, end, expected) => {
    query.mockResolvedValue({ rows: [{ subscription_status: status, subscription_end_date: end }] });
    expect(await isSubscribed("synthetic-uid")).toBe(expected);
  });
});

describe("permanent purchase entitlement", () => {
  it("ignores ambiguous legacy flags rather than inferring a Premium purchase", async () => {
    query.mockResolvedValue({ rows: [{ permanent_premium: false, premium_unlocked: true, premium_source: "purchase", has_purchased: true }] });
    expect(await hasPremium("legacy")).toBe(false);
    expect(await hasPurchased("legacy")).toBe(true);
  });
  it("adds an idempotent column and restores only unequivocal Premium grants", async () => {
    query.mockResolvedValue({ rows: [] });
    await hasPremium("legacy");
    const schema = query.mock.calls[0][0] as string;
    expect(schema).toContain("ADD COLUMN IF NOT EXISTS permanent_premium BOOLEAN NOT NULL DEFAULT false");
    const restoration = schema.split("\n").find((line) => line.startsWith("UPDATE user_credits SET permanent_premium"))!;
    expect(restoration).toContain("permanent_premium = false AND EXISTS");
    expect(restoration).toContain("stripe_grants.uid = user_credits.uid AND stripe_grants.product = 'premium'");
    expect(restoration).not.toMatch(/premium_source|has_purchased|credits =|DELETE/);
  });
  it.each([false, true])("retains permanent Premium across subscription/cancel, reverse order=%s", async (reverse) => {
    let permanent = false;
    let purchased = false;
    let status = "none";
    let end: Date | null = null;
    const grantIds = new Set<string>();
    query.mockImplementation(async (sql: string, args: unknown[] = []) => {
      if (sql.startsWith("SELECT")) return { rows: [{ permanent_premium: permanent, has_purchased: purchased, subscription_status: status, subscription_end_date: end }] };
      if (sql.startsWith("INSERT INTO user_credits") && sql.includes("subscription_status")) {
        expect(sql).not.toContain("permanent_premium");
        status = args[1] as string;
        end = args[2] as Date | null;
      }
      return { rows: [] };
    });
    const clientQuery = vi.fn(async (sql: string, args: unknown[] = []) => {
      if (sql.startsWith("SELECT event_id") || sql.startsWith("UPDATE stripe_events")) return { rows: [{ event_id: args[0] }] };
      if (sql.startsWith("INSERT INTO stripe_grants")) {
        const id = args[0] as string;
        if (grantIds.has(id)) return { rows: [] };
        grantIds.add(id);
        return { rows: [{ event_id: id }] };
      }
      if (sql.startsWith("UPDATE user_credits")) {
        expect(sql).toContain("permanent_premium = true");
        permanent = true;
      }
      if (sql.startsWith("INSERT INTO user_credits")) {
        purchased = true;
        if (sql.includes("subscription_status")) {
          expect(sql).not.toContain("permanent_premium");
          status = "active";
          end = args[1] as Date;
        }
      }
      return { rows: [] };
    });
    connect.mockResolvedValue({ query: clientQuery, release: vi.fn() });
    const premium = () => applyStripeCheckout("premium-grant", "synthetic", "premium", undefined, null, 10, "cs_premium", "token");
    const subscription = () => applyStripeCheckout("subscription-grant", "synthetic", "subscription", undefined, new Date("2026-11-08"), 11, "cs_subscription", "token");
    if (reverse) { await subscription(); await premium(); }
    else { await premium(); await subscription(); }
    expect(await hasPremium("synthetic")).toBe(true);
    expect(await isSubscribed("synthetic")).toBe(true);
    await setSubscription("synthetic", "canceled", null, 12);
    expect(await hasPremium("synthetic")).toBe(true);
    expect(await isSubscribed("synthetic")).toBe(false);
    expect(await hasPurchased("synthetic")).toBe(true);
    await premium();
    expect(grantIds.size).toBe(2);
    expect(clientQuery).toHaveBeenLastCalledWith("COMMIT");
  });
  it.each(["basic", "premium", "subscription"] as const)("every %s purchase permanently unlocks PDF", async (product) => {
    query.mockResolvedValue({ rows: [{ has_purchased: true }] });
    const clientQuery = vi.fn<(sql: string, args?: unknown[]) => Promise<{ rows: { event_id: string }[] }>>(async (sql) => ({ rows: sql.startsWith("SELECT event_id") || sql.startsWith("UPDATE stripe_events") || sql.startsWith("INSERT INTO stripe_grants") ? [{ event_id: "grant" }] : [] }));
    connect.mockResolvedValue({ query: clientQuery, release: vi.fn() });
    await applyStripeCheckout("grant", "synthetic", product, undefined, null, 10, "cs_premium", "token");
    const creditInsert = clientQuery.mock.calls.find(([sql]) => sql.startsWith("INSERT INTO user_credits"));
    expect(creditInsert?.[0]).toContain("has_purchased = true");
    expect(creditInsert?.[1]?.[1]).toBe(product === "subscription" ? 0 : 20);
    await setSubscription("synthetic", "canceled", null, 11);
    expect(await hasPurchased("synthetic")).toBe(true);
  });
  it("explicit setPremium purchases use monotonic permanent entitlement, not subscription legacy", async () => {
    query.mockResolvedValue({ rows: [] });
    await setPremium("synthetic", true, "purchase");
    const purchase = query.mock.calls[1];
    expect(purchase[0]).toContain("permanent_premium = user_credits.permanent_premium OR ($2 AND $3 = 'purchase')");
    expect(purchase[1]).toEqual(["synthetic", true, "purchase"]);
    await setPremium("synthetic", true, "subscription");
    expect(query.mock.calls[2][1]).toEqual(["synthetic", true, "subscription"]);
  });
});
