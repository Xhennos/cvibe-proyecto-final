import { getPool } from "@/lib/db";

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
CREATE TABLE IF NOT EXISTS stripe_grants (
  event_id TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  product TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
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
    "INSERT INTO user_credits (uid, premium_unlocked, premium_source, has_purchased, updated_at) VALUES ($1, $2, $3, true, now()) ON CONFLICT (uid) DO UPDATE SET premium_unlocked = $2, premium_source = $3, has_purchased = CASE WHEN $2 THEN true ELSE user_credits.has_purchased END, updated_at = now()",
    [uid, unlocked, source]
  );
  console.log(`[credits] premium ${unlocked ? "unlocked" : "locked"} for ${uid}`);
}

export async function hasPremium(uid: string): Promise<boolean> {
  try {
    if (!(await ensureTable())) return false;
    const res = await getPool().query(
      "SELECT premium_unlocked FROM user_credits WHERE uid = $1",
      [uid]
    );
    return res.rows.length > 0 ? Boolean(res.rows[0].premium_unlocked) : false;
  } catch {
    return false;
  }
}

export async function setSubscription(
  uid: string,
  status: string,
  endDate: Date | null,
  eventCreated = 0,
): Promise<void> {
  if (!(await ensureTable())) return;
  await getPool().query(
    "INSERT INTO user_credits (uid, subscription_status, subscription_end_date, subscription_event_created, has_purchased, updated_at) VALUES ($1, $2, $3, $4, true, now()) ON CONFLICT (uid) DO UPDATE SET subscription_status = $2, subscription_end_date = $3, subscription_event_created = $4, has_purchased = CASE WHEN $2 = 'active' THEN true ELSE user_credits.has_purchased END, premium_unlocked = CASE WHEN $2 IN ('canceled', 'unpaid', 'past_due', 'paused') AND user_credits.premium_source = 'subscription' THEN false ELSE user_credits.premium_unlocked END, premium_source = CASE WHEN $2 IN ('canceled', 'unpaid', 'past_due', 'paused') AND user_credits.premium_source = 'subscription' THEN 'none' ELSE user_credits.premium_source END, updated_at = now() WHERE user_credits.subscription_event_created <= $4",
    [uid, status, endDate, eventCreated]
  );
  console.log(`[credits] subscription ${status} for ${uid} until ${endDate?.toISOString() ?? "none"}`);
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
    if (row.subscription_end_date && new Date(row.subscription_end_date) < new Date()) {
      return false;
    }
    return true;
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

export async function claimStripeEvent(eventId: string): Promise<boolean> {
  if (!(await ensureTable())) throw new Error("DB no disponible");
  const result = await getPool().query(
    "INSERT INTO stripe_events (event_id, status) VALUES ($1, 'processing') ON CONFLICT (event_id) DO UPDATE SET status = 'processing', processed_at = now() WHERE stripe_events.status = 'failed' OR (stripe_events.status = 'processing' AND stripe_events.processed_at < now() - interval '5 minutes') RETURNING event_id",
    [eventId]
  );
  return result.rows.length > 0;
}

export async function resolveCreditUid(uid: string, userId?: string, email?: string): Promise<string> {
  if (!userId) return uid;
  try {
    if (!(await ensureTable())) return uid;
    const linked = await getPool().query(
      "SELECT uid FROM user_credits WHERE user_id = $1 OR ($2 IS NOT NULL AND buyer_email = $2) ORDER BY CASE WHEN user_id = $1 THEN 0 ELSE 1 END LIMIT 1",
      [userId, email ?? null],
    );
    if (linked.rows.length > 0) return String(linked.rows[0].uid);
    await getPool().query(
      "INSERT INTO user_credits (uid, user_id, buyer_email, updated_at) VALUES ($1, $2, $3, now()) ON CONFLICT (uid) DO UPDATE SET user_id = COALESCE(user_credits.user_id, $2), buyer_email = COALESCE(user_credits.buyer_email, $3), updated_at = now()",
      [uid, userId, email ?? null],
    );
  } catch {
    return uid;
  }
  return uid;
}

export async function applyStripeCheckout(
  eventId: string,
  uid: string,
  product: "basic" | "premium" | "subscription",
  email: string | undefined,
  subscriptionEndDate: Date | null,
  eventCreated: number,
): Promise<void> {
  if (!(await ensureTable())) throw new Error("DB no disponible");
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const grant = await client.query(
      "INSERT INTO stripe_grants (event_id, uid, product) VALUES ($1, $2, $3) ON CONFLICT (event_id) DO NOTHING RETURNING event_id",
      [eventId, uid, product],
    );
    if (grant.rows.length > 0) {
      await client.query(
        "INSERT INTO user_credits (uid, credits, has_purchased, buyer_email, updated_at) VALUES ($1, $2, true, $3, now()) ON CONFLICT (uid) DO UPDATE SET credits = user_credits.credits + $2, has_purchased = true, buyer_email = COALESCE($3, user_credits.buyer_email), updated_at = now()",
        [uid, product === "subscription" ? 0 : 20, email ?? null],
      );
      if (product === "premium") {
        await client.query(
          "UPDATE user_credits SET premium_unlocked = true, premium_source = 'purchase', updated_at = now() WHERE uid = $1",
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
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function completeStripeEvent(eventId: string): Promise<void> {
  if (!(await ensureTable())) throw new Error("DB no disponible");
  await getPool().query("UPDATE stripe_events SET status = 'processed', processed_at = now() WHERE event_id = $1", [eventId]);
}

export async function failStripeEvent(eventId: string): Promise<void> {
  if (!(await ensureTable())) throw new Error("DB no disponible");
  await getPool().query("UPDATE stripe_events SET status = 'failed', processed_at = now() WHERE event_id = $1", [eventId]);
}

export async function refundCredit(uid: string): Promise<void> {
  if (!(await ensureTable())) throw new Error("DB no disponible");
  await getPool().query(
    "UPDATE user_credits SET credits = credits + 1, updated_at = now() WHERE uid = $1",
    [uid]
  );
}
