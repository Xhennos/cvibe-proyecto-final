import { getPool } from "@/lib/db";

const CREDITS_TABLE = `
CREATE TABLE IF NOT EXISTS user_credits (
  uid TEXT PRIMARY KEY,
  credits INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
`;

let tableReady = false;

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
    "INSERT INTO user_credits (uid, credits, updated_at) VALUES ($1, $2, now()) ON CONFLICT (uid) DO UPDATE SET credits = user_credits.credits + $2, updated_at = now()",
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