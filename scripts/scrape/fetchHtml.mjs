export const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

function decodeHtml(buf) {
  const utf8 = new TextDecoder("utf-8").decode(buf);
  const win1252 = new TextDecoder("windows-1252").decode(buf);
  const countFffd = (s) => (s.match(/\uFFFD/g) || []).length;
  return countFffd(utf8) <= countFffd(win1252) ? utf8 : win1252;
}

export async function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export function politeDelay(minMs = 1200, maxMs = 2000) {
  return wait(minMs + Math.random() * (maxMs - minMs));
}

export async function fetchWithRetry(url, { retries = 2, timeoutMs = 15000 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT, Accept: "text/html,application/xhtml+xml" },
        signal: AbortSignal.timeout(timeoutMs),
        redirect: "follow",
      });
      if (res.status === 429 || res.status >= 500) {
        lastErr = new Error(`HTTP ${res.status} for ${url}`);
        await wait(2000 * (attempt + 1));
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      const buf = await res.arrayBuffer();
      return decodeHtml(buf);
    } catch (err) {
      lastErr = err;
      if (attempt < retries) await wait(2000 * (attempt + 1));
    }
  }
  throw lastErr;
}

function matchesDisallow(path, pattern) {
  if (!pattern) return false;
  if (pattern.includes("*")) {
    const re = new RegExp("^" + pattern.split("*").map((p) => p.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*"));
    return re.test(path);
  }
  return path.startsWith(pattern);
}

export async function robotsAllowed(baseUrl, paths) {
  try {
    const robots = await fetchWithRetry(`${baseUrl}/robots.txt`, { retries: 0, timeoutMs: 8000 });
    const disallows = [];
    for (const line of robots.split(/\r?\n/)) {
      const m = line.match(/^\s*Disallow:\s*(\S+)?\s*$/i);
      if (m) disallows.push(m[1] || "");
    }
    if (disallows.length === 0) return true;
    for (const path of paths) {
      const blocked = disallows.some((d) => matchesDisallow(path, d));
      if (blocked) {
        console.log(`[robots] disallowed: ${baseUrl}${path}`);
        return false;
      }
    }
    return true;
  } catch {
    console.log(`[robots] no robots.txt at ${baseUrl}, assuming allowed`);
    return true;
  }
}
