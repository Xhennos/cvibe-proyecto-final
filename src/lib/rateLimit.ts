const WINDOW_MS = 60 * 60 * 1000; // 1 hora
const MAX_REQUESTS = 10;

interface Entry {
  count: number;
  resetAt: number;
}

const store = new Map<string, Entry>();

// Limpieza periódica para evitar crecimiento infinito del Map en memoria
let lastCleanup = Date.now();
function cleanup() {
  const now = Date.now();
  if (now - lastCleanup < WINDOW_MS) return;
  lastCleanup = now;
  for (const [key, entry] of store) {
    if (entry.resetAt <= now) store.delete(key);
  }
}

export function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  cleanup();
  const now = Date.now();
  const entry = store.get(ip);

  if (!entry || entry.resetAt <= now) {
    store.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true };
  }

  if (entry.count >= MAX_REQUESTS) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }

  entry.count += 1;
  return { allowed: true };
}
