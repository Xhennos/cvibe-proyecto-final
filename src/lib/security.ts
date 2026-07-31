// Anti-SSRF: block internal/loopback hosts by hostname (literal IPs — MVP).
// DNS-rebinding to internal hostnames is intentionally out of scope for now.
export const BLOCKED_HOSTS =
  /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.|169\.254\.|0\.0\.0\.0|\[?::1\]?)/i;

export function isUrlAllowed(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) return false;
    if (BLOCKED_HOSTS.test(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}
