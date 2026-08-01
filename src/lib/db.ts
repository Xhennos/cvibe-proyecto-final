import { Pool } from "pg";

let pool: Pool | null = null;

export function getPool(): Pool {
  if (!pool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL no configurada");
    pool = new Pool({ connectionString: url, max: 2, idleTimeoutMillis: 30000 });
  }
  return pool;
}
