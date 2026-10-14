import { beforeEach, describe, expect, it, vi } from "vitest";

const { query, connect } = vi.hoisted(() => ({ query: vi.fn(), connect: vi.fn() }));
vi.mock("@/lib/db", () => ({ getPool: () => ({ query, connect }) }));
import { _resetForTesting, applyStripeCheckout, claimStripeEvent, completeStripeEvent, failStripeEvent, setSubscription } from "../creditsDb";

type EventState = { status: string; token: string | null; expires: number };
type Grant = { event: string; session: string | null; uid: string; product: string };
type Account = { credits: number; permanent: boolean; purchased: boolean; email: string | null };
let events: Map<string, EventState>;
let grants: Grant[];
let accounts: Map<string, Account>;
let credits: number;
let permanent: boolean;
let purchased: boolean;
let time: number;
let failure: string | null;
type SqlQuery = (sql: string, args?: unknown[]) => Promise<{ rows: { event_id?: string; status?: string }[] }>;
let clientQuery: ReturnType<typeof vi.fn<SqlQuery>>;
let release: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.resetAllMocks();
  _resetForTesting();
  events = new Map(); grants = []; accounts = new Map(); credits = 0; permanent = false; purchased = false; time = 100; failure = null;
  let snapshot: { events: Map<string, EventState>; grants: Grant[]; accounts: Map<string, Account>; credits: number; permanent: boolean; purchased: boolean } | null = null;
  const run = async (sql: string, args: unknown[] = []) => {
    if (sql === "BEGIN") snapshot = { events: new Map([...events].map(([id, e]) => [id, { ...e }])), grants: grants.map(g => ({ ...g })), accounts: new Map([...accounts].map(([uid, account]) => [uid, { ...account }])), credits, permanent, purchased };
    if (sql === "ROLLBACK" && snapshot) { events = snapshot.events; grants = snapshot.grants; accounts = snapshot.accounts; credits = snapshot.credits; permanent = snapshot.permanent; purchased = snapshot.purchased; }
    if (failure && sql.startsWith(failure)) throw new Error("synthetic database failure");
    const id = String(args[0]);
    const row = events.get(id);
    if (sql.startsWith("INSERT INTO stripe_events")) {
      expect(sql).toContain("COALESCE(stripe_events.lease_expires_at");
      if (row && (row.status === "processed" || (row.status === "processing" && row.expires > time))) return { rows: [] };
      events.set(id, { status: "processing", token: String(args[1]), expires: time + 300 });
      return { rows: [{ event_id: id }] };
    }
    if (sql.startsWith("SELECT status FROM stripe_events")) return { rows: row ? [{ status: row.status }] : [] };
    if (sql.startsWith("SELECT event_id") || sql.startsWith("UPDATE stripe_events")) {
      expect(sql).toContain("claim_token = $2");
      expect(sql).toContain("lease_expires_at > clock_timestamp()");
      if (!row || row.status !== "processing" || row.token !== args[1] || row.expires <= time) return { rows: [] };
      if (sql.startsWith("SELECT")) expect(sql).toContain("FOR UPDATE");
      else row.status = sql.includes("'processed'") ? "processed" : "failed";
      return { rows: [{ event_id: id }] };
    }
    if (sql.startsWith("INSERT INTO stripe_grants")) {
      expect(sql).toContain("ON CONFLICT DO NOTHING");
      if (grants.some(g => g.event === id || g.session === args[3])) return { rows: [] };
      grants.push({ event: id, session: String(args[3]), uid: String(args[1]), product: String(args[2]) });
      return { rows: [{ event_id: id }] };
    }
    if (sql.startsWith("INSERT INTO user_credits") && sql.includes("credits, has_purchased")) {
      credits += Number(args[1]); purchased = true;
      const account = accounts.get(id) ?? { credits: 0, permanent: false, purchased: false, email: null };
      account.credits += Number(args[1]); account.purchased = true;
      account.email = args[2] == null ? account.email : String(args[2]);
      accounts.set(id, account);
    }
    if (sql.startsWith("UPDATE user_credits") && sql.includes("permanent_premium = true")) {
      permanent = true;
      const account = accounts.get(id);
      if (account) account.permanent = true;
    }
    return { rows: [] };
  };
  query.mockImplementation(run);
  clientQuery = vi.fn(run); release = vi.fn();
  connect.mockResolvedValue({ query: clientQuery, release });
});

async function owner(id: string) {
  const claim = await claimStripeEvent(id);
  expect(claim.status).toBe("claimed");
  if (claim.status !== "claimed") throw new Error("claim required");
  return claim.token;
}
const deliver = (id: string, token: string, session = "cs_synthetic", product: "basic" | "premium" = "basic") => applyStripeCheckout(id, "synthetic", product, undefined, null, 10, session, token);

describe("recoverable delivery model", () => {
  it("distinguishes recent processing and processed, and recovers failed and expired attempts", async () => {
    const first = await owner("event");
    expect(await claimStripeEvent("event")).toEqual({ status: "processing" });
    await failStripeEvent("event", first);
    const second = await owner("event");
    expect(second).not.toBe(first);
    time += 301;
    const third = await owner("event");
    expect(third).not.toBe(second);
    await deliver("event", third);
    expect(await claimStripeEvent("event")).toEqual({ status: "processed" });
    expect(credits).toBe(20);
  });
  it("recovers at the exact lease cutoff and rejects the expired token", async () => {
    const old = await owner("event"); time += 300;
    const current = await owner("event");
    await expect(completeStripeEvent("event", old)).rejects.toThrow("ownership");
    await deliver("event", current); expect(credits).toBe(20);
  });
  it("rolls back grants and benefits if the lease expires inside the transaction", async () => {
    const token = await owner("event");
    const run = clientQuery.getMockImplementation()!;
    clientQuery.mockImplementation(async (sql: string, args: unknown[] = []) => {
      const result = await run(sql, args);
      if (sql.startsWith("INSERT INTO user_credits")) time += 300;
      return result;
    });
    await expect(deliver("event", token, "cs_synthetic", "premium")).rejects.toThrow("ownership");
    expect(credits).toBe(0); expect(grants).toHaveLength(0); expect(permanent).toBe(false);
    expect(events.get("event")?.status).toBe("processing");
    expect(clientQuery).toHaveBeenLastCalledWith("ROLLBACK");
  });
  it("an ambiguous commit error cannot fail a transaction already consolidated", async () => {
    const token = await owner("event");
    const run = clientQuery.getMockImplementation()!;
    clientQuery.mockImplementation(async (sql: string, args: unknown[] = []) => {
      if (sql === "ROLLBACK") return { rows: [] };
      const result = await run(sql, args);
      if (sql === "COMMIT") throw new Error("synthetic connection lost after commit");
      return result;
    });
    await expect(deliver("event", token)).rejects.toThrow();
    expect(events.get("event")?.status).toBe("processed"); expect(credits).toBe(20);
    await expect(failStripeEvent("event", token)).rejects.toThrow("ownership");
    clientQuery.mockImplementation(run);
    expect(await claimStripeEvent("event")).toEqual({ status: "processed" });
  });
  it.each(["complete", "fail", "checkout", "subscription"])("a replaced worker cannot perform %s", async operation => {
    const old = await owner("event"); time += 301;
    const current = await owner("event");
    const work = operation === "complete" ? completeStripeEvent("event", old) : operation === "fail" ? failStripeEvent("event", old) : operation === "checkout" ? deliver("event", old) : setSubscription("synthetic", "active", null, 10, { eventId: "event", token: old });
    await expect(work).rejects.toThrow("ownership");
    expect(events.get("event")).toMatchObject({ status: "processing", token: current });
    expect(grants).toHaveLength(0); expect(credits).toBe(0);
  });
  it.each(["complete", "fail", "checkout", "subscription"])("an expired worker without successor cannot perform %s", async operation => {
    const token = await owner("event"); time += 301;
    await expect(operation === "complete" ? completeStripeEvent("event", token) : operation === "fail" ? failStripeEvent("event", token) : operation === "checkout" ? deliver("event", token) : setSubscription("synthetic", "canceled", null, 10, { eventId: "event", token })).rejects.toThrow();
    expect(events.get("event")?.status).toBe("processing"); expect(grants).toHaveLength(0);
  });
  it.each(["INSERT INTO stripe_grants", "INSERT INTO user_credits", "UPDATE user_credits", "UPDATE stripe_events", "COMMIT"])("rolls back failures at %s and retries once", async point => {
    const token = await owner("event"); failure = point;
    await expect(deliver("event", token, "cs_synthetic", "premium")).rejects.toThrow();
    expect(grants).toHaveLength(0); expect(credits).toBe(0); expect(permanent).toBe(false); expect(purchased).toBe(false);
    expect(events.get("event")?.status).toBe("processing");
    expect(clientQuery).toHaveBeenLastCalledWith("ROLLBACK");
    failure = null; await failStripeEvent("event", token);
    await deliver("event", await owner("event"), "cs_synthetic", "premium");
    expect(grants).toHaveLength(1); expect(credits).toBe(20); expect(permanent).toBe(true); expect(purchased).toBe(true);
  });
  it.each(["basic", "premium"] as const)("two %s events for one session deliver twenty credits once", async product => {
    await deliver("first", await owner("first"), "cs_shared", product);
    await deliver("second", await owner("second"), "cs_shared", product);
    expect(credits).toBe(20); expect(grants).toHaveLength(1);
    expect(events.get("first")?.status).toBe("processed"); expect(events.get("second")?.status).toBe("processed");
    expect(permanent).toBe(product === "premium"); expect(purchased).toBe(true);
  });
  it.each([
    ["synthetic-other", "basic"],
    ["synthetic-original", "premium"],
  ] as const)("duplicate session with uid=%s product=%s preserves the original owner and entitlement", async (duplicateUid, duplicateProduct) => {
    await applyStripeCheckout("original", "synthetic-original", "basic", "original@synthetic.invalid", null, 10, "cs_conflict", await owner("original"));
    const originalAccount = { credits: 20, permanent: false, purchased: true, email: "original@synthetic.invalid" };
    expect(accounts.get("synthetic-original")).toEqual(originalAccount);
    const duplicateToken = await owner("duplicate");
    clientQuery.mockClear();
    await expect(applyStripeCheckout("duplicate", duplicateUid, duplicateProduct, "duplicate@synthetic.invalid", null, 11, "cs_conflict", duplicateToken)).resolves.toBeUndefined();
    expect(grants).toEqual([{ event: "original", session: "cs_conflict", uid: "synthetic-original", product: "basic" }]);
    expect(accounts).toEqual(new Map([["synthetic-original", originalAccount]]));
    expect(credits).toBe(20); expect(permanent).toBe(false); expect(purchased).toBe(true);
    expect(clientQuery.mock.calls.some(([sql]) => sql.startsWith("INSERT INTO user_credits") || sql.startsWith("UPDATE user_credits"))).toBe(false);
    expect(events.get("original")?.status).toBe("processed");
    expect(events.get("duplicate")?.status).toBe("processed");
    expect(await claimStripeEvent("duplicate")).toEqual({ status: "processed" });
  });
  it("keeps historical grants and credits without inventing session mapping", async () => {
    grants.push({ event: "historical", session: null, uid: "synthetic", product: "premium" }); credits = 27; permanent = true; purchased = true;
    await deliver("historical", await owner("historical"), "cs_old");
    expect(grants).toEqual([{ event: "historical", session: null, uid: "synthetic", product: "premium" }]); expect(credits).toBe(27); expect(permanent).toBe(true);
    const schema = query.mock.calls[0][0] as string;
    expect(schema).toContain("ADD COLUMN IF NOT EXISTS session_id TEXT");
    expect(schema).toContain("UNIQUE INDEX IF NOT EXISTS stripe_grants_session_id_idx");
    expect(schema).toContain("WHERE session_id IS NOT NULL");
    expect(schema).not.toMatch(/UPDATE stripe_grants|DELETE FROM stripe_grants/);
  });
  it("an ignored unpaid event cannot reserve the session of the paid event", async () => {
    await completeStripeEvent("unpaid", await owner("unpaid"));
    await deliver("paid", await owner("paid"));
    expect(credits).toBe(20); expect(grants).toHaveLength(1);
  });
  it("subscription updates finalize atomically and rollback if finalization fails", async () => {
    const token = await owner("subscription"); failure = "UPDATE stripe_events";
    await expect(setSubscription("synthetic", "canceled", null, 10, { eventId: "subscription", token })).rejects.toThrow();
    expect(clientQuery).toHaveBeenLastCalledWith("ROLLBACK");
    expect(events.get("subscription")?.status).toBe("processing");
    failure = null;
    await setSubscription("synthetic", "canceled", null, 10, { eventId: "subscription", token });
    expect(events.get("subscription")?.status).toBe("processed");
  });
  it.each(["claim", "complete", "fail", "checkout", "subscription"])("schema failure cannot produce false success for %s", async operation => {
    query.mockRejectedValue(new Error("synthetic schema failure"));
    const work = operation === "claim" ? claimStripeEvent("event") : operation === "complete" ? completeStripeEvent("event", "token") : operation === "fail" ? failStripeEvent("event", "token") : operation === "checkout" ? deliver("event", "token") : setSubscription("synthetic", "active", null, 10, { eventId: "event", token: "token" });
    await expect(work).rejects.toThrow(); expect(connect).not.toHaveBeenCalled();
  });
  it("rejects invalid session IDs before grant transaction", async () => {
    await expect(deliver("event", "token", "synthetic-invalid")).rejects.toThrow("Invalid checkout session");
    expect(connect).not.toHaveBeenCalled();
  });
});
