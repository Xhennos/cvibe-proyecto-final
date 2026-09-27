import { getPool } from "@/lib/db";
import type { CvProfile } from "@/lib/cvProfile";

const PROFILE_TABLE = `
CREATE TABLE IF NOT EXISTS user_profiles (
  uid TEXT PRIMARY KEY,
  source_text TEXT NOT NULL,
  profile JSONB NOT NULL,
  user_id TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS user_id TEXT;
`;

let tableReady = false;

export function _resetForTesting() {
  tableReady = false;
}

async function ensureTable(): Promise<boolean> {
  if (tableReady) return true;
  try {
    await getPool().query(PROFILE_TABLE);
    tableReady = true;
    return true;
  } catch {
    return false;
  }
}

export async function getProfile(uid: string, userId?: string): Promise<{ sourceText: string; profile: CvProfile } | null> {
  if (!(await ensureTable())) throw new Error("DB no disponible");
  const result = await getPool().query(
    "SELECT source_text, profile FROM user_profiles WHERE uid = $1 OR user_id = $2 ORDER BY CASE WHEN user_id = $2 THEN 0 ELSE 1 END LIMIT 1",
    [uid, userId ?? null]
  );
  if (result.rows.length === 0) return null;
  return { sourceText: result.rows[0].source_text, profile: result.rows[0].profile as CvProfile };
}

export async function saveProfile(uid: string, sourceText: string, profile: CvProfile, userId?: string): Promise<void> {
  if (!(await ensureTable())) throw new Error("DB no disponible");
  if (userId) {
    const updated = await getPool().query(
      "UPDATE user_profiles SET source_text = $2, profile = $3::jsonb, updated_at = now() WHERE user_id = $1",
      [userId, sourceText, JSON.stringify(profile)]
    );
    if (updated.rowCount && updated.rowCount > 0) return;
  }
  await getPool().query(
    `INSERT INTO user_profiles (uid, source_text, profile, user_id, updated_at)
     VALUES ($1, $2, $3::jsonb, $4, now())
     ON CONFLICT (uid) DO UPDATE SET source_text = $2, profile = $3::jsonb, user_id = COALESCE($4, user_profiles.user_id), updated_at = now()`,
    [uid, sourceText, JSON.stringify(profile), userId ?? null]
  );
}

export async function deleteProfile(uid: string, userId?: string): Promise<void> {
  if (!(await ensureTable())) throw new Error("DB no disponible");
  await getPool().query("DELETE FROM user_profiles WHERE uid = $1 OR user_id = $2", [uid, userId ?? null]);
}
