import { isIP } from "node:net";

export const BLOCKED_HOSTS =
  /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.|169\.254\.|0\.0\.0\.0|\[?::1\]?|\[?(fc|fd|fe8|fe9|fea|feb)[0-9a-f]*:)/i;

export function isPrivateIp(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (isIP(host) === 4) {
    const octets = host.split(".").map(Number);
    return (
      octets[0] === 0 ||
      octets[0] === 10 ||
      octets[0] === 127 ||
      (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) ||
      (octets[0] === 192 && octets[1] === 168) ||
      (octets[0] === 169 && octets[1] === 254)
    );
  }
  if (isIP(host) === 6) {
    return host === "::" || host === "::1" || /^(fc|fd|fe[89ab])/.test(host);
  }
  return false;
}

export function isUrlAllowed(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) return false;
    if (BLOCKED_HOSTS.test(parsed.hostname) || isPrivateIp(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}
