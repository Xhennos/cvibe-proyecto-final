import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchWithRetry, politeDelay, robotsAllowed } from "./scrape/fetchHtml.mjs";
import { PORTALS } from "./scrape/portals/index.mjs";
import { mergeOfertas } from "./scrape/normalize.mjs";
import { validateOfertas } from "./scrape/schema.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_FILE = path.join(ROOT, "data", "ofertas.json");
const MAX_DETAILS = 150;
const MIN_ITEMS_PER_PAGE = 5;

async function loadPrev() {
  try {
    const raw = JSON.parse(await readFile(DATA_FILE, "utf8"));
    return Array.isArray(raw.ofertas) ? raw.ofertas : [];
  } catch {
    return [];
  }
}

async function scrapePortal(portal) {
  const items = [];
  for (let page = 1; page <= portal.maxPages; page++) {
    const html = await fetchWithRetry(portal.listingUrl(page));
    const parsed = portal.parseListing(html);
    if (parsed.length === 0) break;
    items.push(...parsed);
    if (parsed.length < MIN_ITEMS_PER_PAGE) break;
    await politeDelay();
  }
  return items;
}

async function enrichWithDetails(portal, items) {
  const out = [];
  for (const item of items) {
    if (out.length >= MAX_DETAILS) break;
    try {
      const html = await fetchWithRetry(item.url);
      portal.parseDetail(html, item);
      out.push(item);
    } catch (err) {
      console.log(`[${portal.name}] detail failed: ${item.url} — ${err.message}`);
    }
    await politeDelay();
  }
  return out;
}

async function main() {
  const prev = await loadPrev();
  const fresh = [];
  const seen = [];
  for (const portal of PORTALS) {
    try {
      const allowed = await robotsAllowed(portal.baseUrl, portal.crawlPaths);
      if (!allowed) {
        console.log(`[${portal.name}] skipped: blocked by robots.txt`);
        continue;
      }
      const listed = await scrapePortal(portal);
      console.log(`[${portal.name}] listed ${listed.length} offers`);
      seen.push(...listed);
      const details = await enrichWithDetails(portal, listed);
      console.log(`[${portal.name}] fetched details for ${details.length}`);
      fresh.push(...details);
    } catch (err) {
      console.log(`[${portal.name}] FAILED: ${err.message}`);
    }
  }

  const merged = mergeOfertas(prev, fresh, seen);
  const errors = validateOfertas(merged);
  if (errors.length > 0) {
    console.error(`[scrape] schema errors (${errors.length}), not writing:`);
    for (const e of errors.slice(0, 10)) console.error(`  - ${e}`);
    process.exit(1);
  }

  await mkdir(path.dirname(DATA_FILE), { recursive: true });
  const payload = { generado: new Date().toISOString(), ofertas: merged };
  await writeFile(DATA_FILE, JSON.stringify(payload, null, 2) + "\n", "utf8");

  const seenIds = new Set(seen.map((s) => s.id));
  const created = fresh.filter((f) => !prev.some((p) => p.id === f.id)).length;
  const expired = prev.filter((p) => !seenIds.has(p.id) && (p.missingCount ?? 0) + 1 >= 2).length;
  console.log(`[scrape] wrote ${merged.length} ofertas (${created} new, ${expired} expired)`);
}

main().catch((err) => {
  console.error(`[scrape] fatal: ${err.message}`);
  process.exit(1);
});
