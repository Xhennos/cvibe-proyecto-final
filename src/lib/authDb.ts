import { createHash, randomUUID } from "node:crypto";
import { getPool } from "@/lib/db";

const AUTH_TABLES = `
CREATE TABLE IF NOT EXISTS app_users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS auth_magic_links (
  token_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ
);
CREATE TABLE IF NOT EXISTS auth_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS user_profiles (
  uid TEXT PRIMARY KEY,
  source_text TEXT NOT NULL DEFAULT '',
  profile JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS user_credits (
  uid TEXT PRIMARY KEY,
  credits INTEGER NOT NULL DEFAULT 0,
  premium_unlocked BOOLEAN NOT NULL DEFAULT false,
  subscription_status TEXT NOT NULL DEFAULT 'none',
  subscription_end_date TIMESTAMPTZ,
  has_purchased BOOLEAN NOT NULL DEFAULT false,
  buyer_email TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS user_id TEXT REFERENCES app_users(id) ON DELETE CASCADE;
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS user_id TEXT REFERENCES app_users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS auth_sessions_user_idx ON auth_sessions(user_id);
CREATE INDEX IF NOT EXISTS user_profiles_account_idx ON user_profiles(user_id);
`;

let tableReady = false;

export function _resetForTesting() {
  tableReady = false;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

async function ensureTables(): Promise<void> {
  if (tableReady) return;
  await getPool().query(AUTH_TABLES);
  tableReady = true;
}

export async function createMagicLink(email: string): Promise<{ token: string; expiresAt: Date }> {
  await ensureTables();
  const token = randomUUID() + randomUUID();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await getPool().query(
    "INSERT INTO auth_magic_links (token_hash, email, expires_at) VALUES ($1, $2, $3)",
    [hashToken(token), email, expiresAt]
  );
  return { token, expiresAt };
}

export async function consumeMagicLink(token: string): Promise<{ id: string; email: string } | null> {
  await ensureTables();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(
      "SELECT email FROM auth_magic_links WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now() FOR UPDATE",
      [hashToken(token)]
    );
    if (result.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }
    const email = result.rows[0].email as string;
    const userResult = await client.query(
      `INSERT INTO app_users (id, email) VALUES ($1, $2)
       ON CONFLICT (email) DO UPDATE SET updated_at = now()
       RETURNING id, email`,
      [randomUUID(), email]
    );
    await client.query("UPDATE auth_magic_links SET used_at = now() WHERE token_hash = $1", [hashToken(token)]);
    await client.query("COMMIT");
    return { id: userResult.rows[0].id as string, email: userResult.rows[0].email as string };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function createSession(userId: string): Promise<string> {
  await ensureTables();
  const token = randomUUID() + randomUUID();
  await getPool().query(
    "INSERT INTO auth_sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)",
    [hashToken(token), userId, new Date(Date.now() + 30 * 86400000)]
  );
  return token;
}

export async function getSession(token: string): Promise<{ id: string; email: string } | null> {
  await ensureTables();
  const result = await getPool().query(
    `SELECT u.id, u.email FROM auth_sessions s JOIN app_users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [hashToken(token)]
  );
  return result.rows[0] ? { id: result.rows[0].id, email: result.rows[0].email } : null;
}

export async function deleteSession(token: string): Promise<void> {
  await ensureTables();
  await getPool().query("DELETE FROM auth_sessions WHERE token_hash = $1", [hashToken(token)]);
}

export async function linkAnonymousData(uid: string, userId: string): Promise<void> {
  await ensureTables();
  await getPool().query("UPDATE user_profiles SET user_id = $2, updated_at = now() WHERE uid = $1", [uid, userId]);
  await getPool().query("UPDATE user_credits SET user_id = $2, updated_at = now() WHERE uid = $1", [uid, userId]);
}
