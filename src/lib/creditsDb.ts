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
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS premium_unlocked BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS premium_source TEXT NOT NULL DEFAULT 'none';
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS subscription_status TEXT NOT NULL DEFAULT 'none';
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS subscription_end_date TIMESTAMPTZ;
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS has_purchased BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS buyer_email TEXT;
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
  endDate: Date | null
): Promise<void> {
  if (!(await ensureTable())) return;
  await getPool().query(
    "INSERT INTO user_credits (uid, subscription_status, subscription_end_date, has_purchased, updated_at) VALUES ($1, $2, $3, true, now()) ON CONFLICT (uid) DO UPDATE SET subscription_status = $2, subscription_end_date = $3, has_purchased = CASE WHEN $2 = 'active' THEN true ELSE user_credits.has_purchased END, premium_unlocked = CASE WHEN $2 IN ('canceled', 'unpaid', 'past_due', 'paused') AND user_credits.premium_source = 'subscription' THEN false ELSE user_credits.premium_unlocked END, premium_source = CASE WHEN $2 IN ('canceled', 'unpaid', 'past_due', 'paused') AND user_credits.premium_source = 'subscription' THEN 'none' ELSE user_credits.premium_source END, updated_at = now()",
    [uid, status, endDate]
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
    "INSERT INTO stripe_events (event_id, status) VALUES ($1, 'processing') ON CONFLICT (event_id) DO UPDATE SET status = 'processing', processed_at = now() WHERE stripe_events.status <> 'processed' RETURNING event_id",
    [eventId]
  );
  return result.rows.length > 0;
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
