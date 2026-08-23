import { getPool } from "@/lib/db";
import type { CvProfile } from "@/lib/cvProfile";

const PROFILE_TABLE = `
CREATE TABLE IF NOT EXISTS user_profiles (
  uid TEXT PRIMARY KEY,
  source_text TEXT NOT NULL,
  profile JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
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

export async function getProfile(uid: string): Promise<{ sourceText: string; profile: CvProfile } | null> {
  if (!(await ensureTable())) return null;
  const result = await getPool().query(
    "SELECT source_text, profile FROM user_profiles WHERE uid = $1",
    [uid]
  );
  if (result.rows.length === 0) return null;
  return { sourceText: result.rows[0].source_text, profile: result.rows[0].profile as CvProfile };
}

export async function saveProfile(uid: string, sourceText: string, profile: CvProfile): Promise<void> {
  if (!(await ensureTable())) throw new Error("DB no disponible");
  await getPool().query(
    `INSERT INTO user_profiles (uid, source_text, profile, updated_at)
     VALUES ($1, $2, $3::jsonb, now())
     ON CONFLICT (uid) DO UPDATE SET source_text = $2, profile = $3::jsonb, updated_at = now()`,
    [uid, sourceText, JSON.stringify(profile)]
  );
}

export async function deleteProfile(uid: string): Promise<void> {
  if (!(await ensureTable())) throw new Error("DB no disponible");
  await getPool().query("DELETE FROM user_profiles WHERE uid = $1", [uid]);
}
