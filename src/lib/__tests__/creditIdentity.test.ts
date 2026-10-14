import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { poolQuery, connect, identity } = vi.hoisted(() => ({ poolQuery: vi.fn(), connect: vi.fn(), identity: vi.fn() }));
vi.mock("@/lib/db", () => ({ getPool: () => ({ query: poolQuery, connect }) }));
vi.mock("@/lib/clerk", () => ({ getClerkIdentity: identity }));
import { _resetForTesting, resolveCreditIdentity, resolveCreditUid } from "../creditsDb";
import { getCreditContext, withCreditIdentity } from "../creditIdentity";
import { decodeToken, encodeToken } from "../usage";

type Row = { uid: string; user_id: string | null; buyer_email?: string; credits: number };
type SqlQuery = (sql: string, args?: unknown[]) => Promise<{ rows: Partial<Row>[] }>;
let rows: Row[];
let query: ReturnType<typeof vi.fn<SqlQuery>>;
let release: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.resetAllMocks();
  _resetForTesting();
  vi.stubEnv("USAGE_COOKIE_SECRET", "synthetic-cookie-secret");
  rows = [
    { uid: "uid-a", user_id: "account-a", buyer_email: "shared@example.test", credits: 17 },
    { uid: "uid-b", user_id: "account-b", credits: 9 },
    { uid: "anon", user_id: null, credits: 6 },
  ];
  poolQuery.mockResolvedValue({ rows: [] });
  identity.mockResolvedValue(null);
  release = vi.fn();
  query = vi.fn(async (sql: string, args: unknown[] = []) => {
    if (["BEGIN", "COMMIT", "ROLLBACK"].includes(sql)) return { rows: [] };
    if (sql.startsWith("SELECT uid, user_id") && sql.includes("WHERE uid")) return { rows: rows.filter((row) => row.uid === args[0]).map((row) => ({ ...row })) };
    if (sql.startsWith("SELECT uid FROM")) return { rows: rows.filter((row) => row.user_id === args[0]).map((row) => ({ ...row })) };
    if (sql.includes("WHERE buyer_email")) return { rows: rows.filter((row) => row.buyer_email === args[0]).map((row) => ({ ...row })) };
    if (sql.startsWith("INSERT INTO user_credits")) {
      const [uid, userId, email] = args as [string, string, string];
      const row = rows.find((item) => item.uid === uid);
      if (row?.user_id && row.user_id !== userId) return { rows: [] };
      if (rows.some((item) => item.user_id === userId && item.uid !== uid)) throw Object.assign(new Error("unique"), { code: "23505" });
      if (row) row.user_id = userId;
      else rows.push({ uid, user_id: userId, buyer_email: email, credits: 0 });
      return { rows: [{ uid }] };
    }
    throw new Error("Unexpected mocked SQL");
  });
  connect.mockImplementation(async () => ({ query, release }));
});
afterEach(() => vi.unstubAllEnvs());

describe("credit identity isolation", () => {
  it("restores account B, rotates account A's cookie and preserves signed free count", async () => {
    identity.mockResolvedValue({ id: "account-b", email: "shared@example.test" });
    const context = await getCreditContext(encodeToken({ uid: "uid-a", count: 4 }));
    expect(context.creditUid).toBe("uid-b");
    expect(context.usage.uid).not.toBe("uid-a");
    expect(context.usage.uid).not.toBe("uid-b");
    expect(decodeToken(context.usage.token)).toEqual({ uid: context.usage.uid, count: 4 });
    expect(rows.map((row) => row.credits)).toEqual([17, 9, 6]);
  });
  it("logout cannot read linked benefits and does not reset free count", async () => {
    const context = await getCreditContext(encodeToken({ uid: "uid-a", count: 5 }));
    expect(context.creditUid).not.toBe("uid-a");
    expect(context.creditUid).toBe(context.usage.uid);
    expect(decodeToken(context.usage.token)?.count).toBe(5);
    expect(rows[0]).toMatchObject({ user_id: "account-a", credits: 17 });
  });
  it("recovers own credits without copying account UID into a new-device profile cookie", async () => {
    identity.mockResolvedValue({ id: "account-a", email: "" });
    const context = await getCreditContext(encodeToken({ uid: "new-device", count: 2 }));
    expect(context.creditUid).toBe("uid-a");
    expect(context.usage.uid).toBe("new-device");
    expect(decodeToken(context.usage.token)).toEqual({ uid: "new-device", count: 2 });
  });
  it("retains never-linked anonymous balances and leaves another balance separate", async () => {
    expect(await resolveCreditUid("anon")).toBe("anon");
    const before = rows.map((row) => ({ ...row }));
    expect(await resolveCreditIdentity("anon", "account-a")).toEqual({ creditUid: "uid-a", usageUid: "anon" });
    expect(rows).toEqual(before);
  });
  it("claims only an unowned verified-email candidate, with conditional RETURNING", async () => {
    rows.push({ uid: "recover", user_id: null, buyer_email: "verified@example.test", credits: 20 });
    expect(await resolveCreditUid("device", "account-c", "verified@example.test")).toBe("recover");
    expect(rows.find((row) => row.uid === "recover")).toMatchObject({ user_id: "account-c", credits: 20 });
    const claim = query.mock.calls.find(([sql]) => sql.startsWith("INSERT"));
    expect(claim?.[0]).toContain("WHERE user_credits.user_id IS NULL OR user_credits.user_id = $2 RETURNING uid");
    expect(query).toHaveBeenLastCalledWith("COMMIT");
  });
  it("does not recover a third party's matching email", async () => {
    const uid = await resolveCreditUid("device-c", "account-c", "shared@example.test");
    expect(uid).toBe("device-c");
    expect(rows[0]).toMatchObject({ uid: "uid-a", user_id: "account-a", credits: 17 });
  });
  it("does not arbitrarily claim multiple email candidates", async () => {
    rows.push(...["first", "second"].map((uid) => ({ uid, user_id: null, buyer_email: "duplicate@example.test", credits: 20 })));
    await expect(resolveCreditUid("device-c", "account-c", "duplicate@example.test")).rejects.toThrow();
    expect(rows.slice(-2).every((row) => row.user_id === null)).toBe(true);
    expect(query).toHaveBeenLastCalledWith("ROLLBACK");
    expect(release).toHaveBeenCalledOnce();
  });
  it("fails closed when the conditional claim loses ownership before RETURNING", async () => {
    rows.push({ uid: "recover", user_id: null, buyer_email: "verified@example.test", credits: 20 });
    const original = query.getMockImplementation()!;
    query.mockImplementation(async (sql: string, args: unknown[] = []) => {
      if (sql.startsWith("INSERT")) rows.find((row) => row.uid === "recover")!.user_id = "winner";
      return original(sql, args);
    });
    await expect(resolveCreditUid("device", "loser", "verified@example.test")).rejects.toThrow();
    expect(rows.find((row) => row.uid === "recover")).toMatchObject({ user_id: "winner", credits: 20 });
    expect(query).toHaveBeenLastCalledWith("ROLLBACK");
  });
  it("rereads the own-account winner after a unique account race, never returns losing candidate", async () => {
    const original = query.getMockImplementation()!;
    let raced = false;
    query.mockImplementation(async (sql: string, args: unknown[] = []) => {
      if (sql.startsWith("INSERT") && !raced) {
        raced = true;
        rows.push({ uid: "winner-device", user_id: "account-c", credits: 11 });
        throw Object.assign(new Error("unique"), { code: "23505" });
      }
      return original(sql, args);
    });
    expect(await resolveCreditUid("losing-device", "account-c")).toBe("winner-device");
    expect(rows.some((row) => row.uid === "losing-device")).toBe(false);
    expect(release).toHaveBeenCalledTimes(2);
  });
  it("coordinates two concurrent devices with a barrier and one unique account winner", async () => {
    const original = query.getMockImplementation()!;
    let arrivals = 0;
    let openBarrier!: () => void;
    const barrier = new Promise<void>((resolve) => { openBarrier = resolve; });
    query.mockImplementation(async (sql: string, args: unknown[] = []) => {
      if (sql.startsWith("SELECT uid FROM") && arrivals < 2) {
        const snapshot = await original(sql, args);
        arrivals++;
        if (arrivals === 2) openBarrier();
        await barrier;
        return snapshot;
      }
      return original(sql, args);
    });
    const result = await Promise.all([
      resolveCreditUid("device-one", "account-c"),
      resolveCreditUid("device-two", "account-c"),
    ]);
    expect(result[0]).toBe(result[1]);
    expect(rows.filter((row) => row.user_id === "account-c")).toHaveLength(1);
    expect(rows.slice(0, 3).map((row) => row.credits)).toEqual([17, 9, 6]);
    expect(query.mock.calls.some(([sql]) => sql === "ROLLBACK")).toBe(true);
    expect(release).toHaveBeenCalledTimes(3);
  });
  it.each(["ddl", "connect", "select", "claim"])("fails closed for %s database failure with generic 503 and no downstream action", async (step) => {
    identity.mockResolvedValue({ id: "account-c", email: "" });
    if (step === "ddl") poolQuery.mockRejectedValue(new Error("synthetic private failure"));
    if (step === "connect") connect.mockRejectedValue(new Error("synthetic private failure"));
    if (step === "select") query.mockRejectedValue(new Error("synthetic private failure"));
    if (step === "claim") {
      const original = query.getMockImplementation()!;
      query.mockImplementation((sql: string, args: unknown[] = []) => sql.startsWith("INSERT") ? Promise.reject(new Error("synthetic private failure")) : original(sql, args));
    }
    const handle = vi.fn();
    const response = await withCreditIdentity(encodeToken({ uid: "uid-a", count: 5 }), handle);
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("private");
    expect(handle).not.toHaveBeenCalled();
    expect(response.headers.has("Set-Cookie")).toBe(false);
  });
});
