const WINDOW_MS = 60 * 60 * 1000; // 1 hora
const DEFAULT_MAX_REQUESTS = 10;

interface Entry {
  count: number;
  resetAt: number;
  max: number;
}

const store = new Map<string, Entry>();

let lastCleanup = Date.now();
function cleanup() {
  const now = Date.now();
  if (now - lastCleanup < WINDOW_MS) return;
  lastCleanup = now;
  for (const [key, entry] of store) {
    if (entry.resetAt <= now) store.delete(key);
  }
}

export function checkRateLimit(
  key: string,
  maxRequests: number = DEFAULT_MAX_REQUESTS
): { allowed: boolean; retryAfterSec?: number } {
  cleanup();
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + WINDOW_MS, max: maxRequests });
    return { allowed: true };
  }

  if (entry.count >= entry.max) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }

  entry.count += 1;
  return { allowed: true };
}

export function consumeRateLimit(
  key: string,
  maxRequests: number = DEFAULT_MAX_REQUESTS
): { allowed: boolean; remaining: number; retryAfterSec?: number } {
  cleanup();
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + WINDOW_MS, max: maxRequests });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (entry.count >= entry.max) {
    return { allowed: false, remaining: 0, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }

  entry.count += 1;
  return { allowed: true, remaining: entry.max - entry.count };
}
