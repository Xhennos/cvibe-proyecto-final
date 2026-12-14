import { getPool } from "@/lib/db";
import { randomUUID } from "node:crypto";

const CREDITS_TABLE = `
CREATE TABLE IF NOT EXISTS user_credits (
  uid TEXT PRIMARY KEY,
  credits INTEGER NOT NULL DEFAULT 0,
  premium_unlocked BOOLEAN NOT NULL DEFAULT false,
  premium_source TEXT NOT NULL DEFAULT 'none',
  subscription_status TEXT NOT NULL DEFAULT 'none',
  subscription_end_date TIMESTAMPTZ,
  has_purchased BOOLEAN NOT NULL DEFAULT false,
  buyer_email TEXT,
  user_id TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS premium_unlocked BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS permanent_premium BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS premium_source TEXT NOT NULL DEFAULT 'none';
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS subscription_status TEXT NOT NULL DEFAULT 'none';
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS subscription_end_date TIMESTAMPTZ;
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS has_purchased BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS buyer_email TEXT;
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS user_id TEXT;
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS subscription_event_created BIGINT NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX IF NOT EXISTS user_credits_user_id_idx ON user_credits (user_id) WHERE user_id IS NOT NULL;
UPDATE user_credits SET premium_source = CASE WHEN subscription_status = 'active' THEN 'subscription' ELSE 'purchase' END WHERE premium_unlocked = true AND premium_source = 'none';
CREATE TABLE IF NOT EXISTS stripe_events (
  event_id TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'processing',
  processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE stripe_events ADD COLUMN IF NOT EXISTS status TEXT;
UPDATE stripe_events SET status = 'processed' WHERE status IS NULL;
ALTER TABLE stripe_events ALTER COLUMN status SET DEFAULT 'processing';
ALTER TABLE stripe_events ALTER COLUMN status SET NOT NULL;
ALTER TABLE stripe_events ADD COLUMN IF NOT EXISTS claim_token TEXT;
ALTER TABLE stripe_events ADD COLUMN IF NOT EXISTS lease_expires_at TIMESTAMPTZ;
CREATE TABLE IF NOT EXISTS stripe_grants (
  event_id TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  product TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE stripe_grants ADD COLUMN IF NOT EXISTS session_id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS stripe_grants_session_id_idx ON stripe_grants (session_id) WHERE session_id IS NOT NULL;
UPDATE user_credits SET permanent_premium = true WHERE permanent_premium = false AND EXISTS (SELECT 1 FROM stripe_grants WHERE stripe_grants.uid = user_credits.uid AND stripe_grants.product = 'premium');
`;

let tableReady = false;

export function _resetForTesting() {
  tableReady = false;
}

async function ensureTable(): Promise<boolean> {
  if (tableReady) return true;
  try {
    await getPool().query(CREDITS_TABLE);
    tableReady = true;
    return true;
  } catch {
    return false;
  }
}

export async function setBuyerEmail(uid: string, email: string): Promise<void> {
  if (!(await ensureTable())) return;
  await getPool().query(
    "UPDATE user_credits SET buyer_email = $2, updated_at = now() WHERE uid = $1",
    [uid, email]
  );
}

export async function getCredits(uid: string): Promise<number> {
  try {
    if (!(await ensureTable())) return 0;
    const res = await getPool().query(
      "SELECT credits FROM user_credits WHERE uid = $1",
      [uid]
    );
    return res.rows.length > 0 ? Number(res.rows[0].credits) : 0;
  } catch {
    return 0;
  }
}

export async function addCredits(uid: string, amount: number): Promise<void> {
  if (!(await ensureTable())) throw new Error("DB no disponible");
  await getPool().query(
    "INSERT INTO user_credits (uid, credits, has_purchased, updated_at) VALUES ($1, $2, true, now()) ON CONFLICT (uid) DO UPDATE SET credits = user_credits.credits + $2, has_purchased = true, updated_at = now()",
    [uid, amount]
  );
  console.log(`[credits] added ${amount} to ${uid}`);
}

export async function consumeCredit(uid: string): Promise<boolean> {
  try {
    if (!(await ensureTable())) return false;
    const res = await getPool().query(
      "UPDATE user_credits SET credits = credits - 1, updated_at = now() WHERE uid = $1 AND credits > 0 RETURNING credits",
      [uid]
    );
    if (res.rows.length > 0) {
      console.log(`[credits] consumed 1 from ${uid}, remaining ${res.rows[0].credits}`);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function setPremium(uid: string, unlocked: boolean, source: "purchase" | "subscription" | "none" = unlocked ? "purchase" : "none"): Promise<void> {
  if (!(await ensureTable())) return;
  await getPool().query(
    "INSERT INTO user_credits (uid, premium_unlocked, premium_source, permanent_premium, has_purchased, updated_at) VALUES ($1, $2, $3, $2 AND $3 = 'purchase', true, now()) ON CONFLICT (uid) DO UPDATE SET premium_unlocked = $2, premium_source = $3, permanent_premium = user_credits.permanent_premium OR ($2 AND $3 = 'purchase'), has_purchased = CASE WHEN $2 THEN true ELSE user_credits.has_purchased END, updated_at = now()",
    [uid, unlocked, source]
  );
  console.log(`[credits] premium ${unlocked ? "unlocked" : "locked"} for ${uid}`);
}

export async function hasPremium(uid: string): Promise<boolean> {
  try {
    if (!(await ensureTable())) return false;
    const res = await getPool().query(
      "SELECT permanent_premium FROM user_credits WHERE uid = $1",
      [uid]
    );
    return res.rows.length > 0 ? Boolean(res.rows[0].permanent_premium) : false;
  } catch {
    return false;
  }
}

export async function setSubscription(
  uid: string,
  status: string,
  endDate: Date | null,
  eventCreated = 0,
  owner?: StripeEventOwner,
): Promise<void> {
  if (!(await ensureTable())) {
    if (owner) throw new Error("DB unavailable");
    return;
  }
  const client = owner ? await getPool().connect() : null;
  try {
    if (client && owner) {
      await client.query("BEGIN");
      await lockStripeEvent(client, owner);
    }
    await (client ?? getPool()).query(
      "INSERT INTO user_credits (uid, subscription_status, subscription_end_date, subscription_event_created, has_purchased, updated_at) VALUES ($1, $2, $3, $4, true, now()) ON CONFLICT (uid) DO UPDATE SET subscription_status = $2, subscription_end_date = $3, subscription_event_created = $4, has_purchased = CASE WHEN $2 = 'active' THEN true ELSE user_credits.has_purchased END, premium_unlocked = CASE WHEN $2 IN ('canceled', 'unpaid', 'past_due', 'paused') AND user_credits.premium_source = 'subscription' THEN false ELSE user_credits.premium_unlocked END, premium_source = CASE WHEN $2 IN ('canceled', 'unpaid', 'past_due', 'paused') AND user_credits.premium_source = 'subscription' THEN 'none' ELSE user_credits.premium_source END, updated_at = now() WHERE user_credits.subscription_event_created <= $4",
      [uid, status, endDate, eventCreated]
    );
    if (client && owner) {
      await finishStripeEvent(client, owner);
      await client.query("COMMIT");
    }
  } catch (error) {
    if (client) await client.query("ROLLBACK");
    throw error;
  } finally {
    client?.release();
  }
}

export async function isSubscribed(uid: string): Promise<boolean> {
  try {
    if (!(await ensureTable())) return false;
    const res = await getPool().query(
      "SELECT subscription_status, subscription_end_date FROM user_credits WHERE uid = $1",
      [uid]
    );
    if (res.rows.length === 0) return false;
    const row = res.rows[0];
    if (row.subscription_status !== "active") return false;
    if (!row.subscription_end_date) return false;
    const end = new Date(row.subscription_end_date).getTime();
    return Number.isFinite(end) && end > Date.now();
  } catch {
    return false;
  }
}

export async function hasPurchased(uid: string): Promise<boolean> {
  try {
    if (!(await ensureTable())) return false;
    const res = await getPool().query(
      "SELECT has_purchased FROM user_credits WHERE uid = $1",
      [uid]
    );
    return res.rows.length > 0 ? Boolean(res.rows[0].has_purchased) : false;
  } catch {
    return false;
  }
}

export type StripeEventClaim = { status: "claimed"; token: string } | { status: "processed" } | { status: "processing" };
export type StripeEventOwner = { eventId: string; token: string };

export async function claimStripeEvent(eventId: string): Promise<StripeEventClaim> {
  if (!(await ensureTable())) throw new Error("DB unavailable");
  const token = randomUUID();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(
      "INSERT INTO stripe_events (event_id, status, claim_token, lease_expires_at) VALUES ($1, 'processing', $2, clock_timestamp() + interval '5 minutes') ON CONFLICT (event_id) DO UPDATE SET status = 'processing', claim_token = $2, processed_at = now(), lease_expires_at = clock_timestamp() + interval '5 minutes' WHERE stripe_events.status = 'failed' OR (stripe_events.status = 'processing' AND COALESCE(stripe_events.lease_expires_at, stripe_events.processed_at + interval '5 minutes') <= clock_timestamp()) RETURNING event_id",
      [eventId, token],
    );
    const state = result.rows.length ? "claimed" : (await client.query("SELECT status FROM stripe_events WHERE event_id = $1", [eventId])).rows[0]?.status;
    if (state !== "claimed" && state !== "processed" && state !== "processing") throw new Error("Invalid event state");
    await client.query("COMMIT");
    return state === "claimed" ? { status: "claimed", token } : { status: state };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function lockStripeEvent(client: { query: import("pg").PoolClient["query"] }, owner: StripeEventOwner) {
  const result = await client.query("SELECT event_id FROM stripe_events WHERE event_id = $1 AND claim_token = $2 AND status = 'processing' AND lease_expires_at > clock_timestamp() FOR UPDATE", [owner.eventId, owner.token]);
  if (result.rows.length !== 1) throw new Error("Event ownership unavailable");
}

async function finishStripeEvent(client: { query: import("pg").PoolClient["query"] }, owner: StripeEventOwner) {
  const result = await client.query("UPDATE stripe_events SET status = 'processed', processed_at = now(), lease_expires_at = NULL WHERE event_id = $1 AND claim_token = $2 AND status = 'processing' AND lease_expires_at > clock_timestamp() RETURNING event_id", [owner.eventId, owner.token]);
  if (result.rows.length !== 1) throw new Error("Event ownership unavailable");
}

export async function resolveCreditUid(uid: string, userId?: string, email?: string): Promise<string> {
  return (await resolveCreditIdentity(uid, userId, email)).creditUid;
}

export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true" && !process.env.DATABASE_URL;
}

export async function resolveCreditIdentity(uid: string, userId?: string, email?: string, retry = true): Promise<{ creditUid: string; usageUid: string }> {
  if (isDemoMode() && !userId) return { creditUid: uid, usageUid: uid };
  if (!(await ensureTable())) throw new Error("Identidad no disponible");
  const client = await getPool().connect();
  let clientReleasedForRetry = false;
  try {
    await client.query("BEGIN");
    const cookie = await client.query(
      "SELECT uid, user_id FROM user_credits WHERE uid = $1 FOR UPDATE",
      [uid],
    );
    const owner = cookie.rows[0]?.user_id;
    const usageUid = owner && owner !== userId ? randomUUID() : uid;
    let creditUid = usageUid;
    if (userId) {
      const own = await client.query("SELECT uid FROM user_credits WHERE user_id = $1", [userId]);
      if (own.rows.length > 0) {
        creditUid = String(own.rows[0].uid);
      } else {
        let candidate = usageUid;
        if (email) {
          const candidates = await client.query("SELECT uid, user_id FROM user_credits WHERE buyer_email = $1 FOR UPDATE", [email]);
          if (candidates.rows.length > 1) throw new Error("Identidad no disponible");
          const match = candidates.rows[0];
          if (match && (!match.user_id || match.user_id === userId)) candidate = String(match.uid);
        }
        const claimed = await client.query(
          "INSERT INTO user_credits (uid, user_id, buyer_email, updated_at) VALUES ($1, $2, $3, now()) ON CONFLICT (uid) DO UPDATE SET user_id = $2, buyer_email = COALESCE(user_credits.buyer_email, $3), updated_at = now() WHERE user_credits.user_id IS NULL OR user_credits.user_id = $2 RETURNING uid",
          [candidate, userId, email || null],
        );
        if (claimed.rows.length !== 1) throw new Error("Identidad no disponible");
        creditUid = String(claimed.rows[0].uid);
      }
    }
    await client.query("COMMIT");
    return { creditUid, usageUid };
  } catch (error) {
    await client.query("ROLLBACK");
    if (retry && typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      client.release();
      clientReleasedForRetry = true;
      return resolveCreditIdentity(uid, userId, email, false);
    }
    throw new Error("Identidad no disponible");
  } finally {
    if (!clientReleasedForRetry) client.release();
  }
}

export async function applyStripeCheckout(
  eventId: string,
  uid: string,
  product: "basic" | "premium" | "subscription",
  email: string | undefined,
  subscriptionEndDate: Date | null,
  eventCreated: number,
  sessionId: string,
  token: string,
): Promise<void> {
  if (!(await ensureTable())) throw new Error("DB no disponible");
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) throw new Error("Invalid checkout session");
  const owner = { eventId, token };
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await lockStripeEvent(client, owner);
    const grant = await client.query(
      "INSERT INTO stripe_grants (event_id, uid, product, session_id) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING RETURNING event_id",
      [eventId, uid, product, sessionId],
    );
    if (grant.rows.length > 0) {
      await client.query(
        "INSERT INTO user_credits (uid, credits, has_purchased, buyer_email, updated_at) VALUES ($1, $2, true, $3, now()) ON CONFLICT (uid) DO UPDATE SET credits = user_credits.credits + $2, has_purchased = true, buyer_email = COALESCE($3, user_credits.buyer_email), updated_at = now()",
        [uid, product === "subscription" ? 0 : 20, email ?? null],
      );
      if (product === "premium") {
        await client.query(
          "UPDATE user_credits SET premium_unlocked = true, premium_source = 'purchase', permanent_premium = true, updated_at = now() WHERE uid = $1",
          [uid],
        );
      }
      if (product === "subscription") {
        await client.query(
          "INSERT INTO user_credits (uid, subscription_status, subscription_end_date, subscription_event_created, premium_unlocked, premium_source, has_purchased, updated_at) VALUES ($1, 'active', $2, $3, true, 'subscription', true, now()) ON CONFLICT (uid) DO UPDATE SET subscription_status = 'active', subscription_end_date = $2, subscription_event_created = $3, premium_unlocked = true, premium_source = 'subscription', has_purchased = true, updated_at = now() WHERE user_credits.subscription_event_created <= $3",
          [uid, subscriptionEndDate, eventCreated],
        );
      }
    }
    await finishStripeEvent(client, owner);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function completeStripeEvent(eventId: string, token: string): Promise<void> {
  if (!(await ensureTable())) throw new Error("DB unavailable");
  await finishStripeEvent(getPool(), { eventId, token });
}

export async function failStripeEvent(eventId: string, token: string): Promise<void> {
  if (!(await ensureTable())) throw new Error("DB unavailable");
  const result = await getPool().query("UPDATE stripe_events SET status = 'failed', processed_at = now(), lease_expires_at = NULL WHERE event_id = $1 AND claim_token = $2 AND status = 'processing' AND lease_expires_at > clock_timestamp() RETURNING event_id", [eventId, token]);
  if (result.rows.length !== 1) throw new Error("Event ownership unavailable");
}

export async function refundCredit(uid: string): Promise<void> {
  if (!(await ensureTable())) throw new Error("DB no disponible");
  await getPool().query(
    "UPDATE user_credits SET credits = credits + 1, updated_at = now() WHERE uid = $1",
    [uid]
  );
}
