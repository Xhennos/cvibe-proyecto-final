import { fetchWithRetry, robotsAllowed, USER_AGENT } from "./scrape/fetchHtml.mjs";

const TARGETS = [
  { name: "tecoloco", base: "https://www.tecoloco.com.pa", paths: ["/empleos", "/"] },
  { name: "trabajo.gob.pa", base: "https://trabajo.gob.pa", paths: ["/", "/ofertas"] },
  { name: "zoniaclick", base: "https://www.zoniaclick.com", paths: ["/empleos.html"] },
  { name: "encontraruncv", base: "https://www.encontraruncv.com", paths: ["/"] },
];

for (const t of TARGETS) {
  console.log(`\n=== ${t.name} ===`);
  try {
    const html = await fetchWithRetry(t.base + t.paths[0], { retries: 1, timeoutMs: 12000 });
    const title = html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() || "(sin title)";
    const links = (html.match(/href=/g) || []).length;
    const scripts = (html.match(/<script/g) || []).length;
    const spa = /opacity:\s*0/.test(html) || html.includes("__NEXT_DATA__") || /id="root"|id="app"/.test(html);
    const jobLinks = (html.match(/href="[^"]*(empleo|oferta|vacante|job)[^"]*"/gi) || []).slice(0, 3);
    console.log(`fetch: OK | ${html.length} chars | links: ${links} | scripts: ${scripts} | spa-shell: ${spa}`);
    console.log(`title: ${title}`);
    console.log(`job-ish links: ${jobLinks.join(" | ") || "ninguno"}`);
    const allowed = await robotsAllowed(t.base, t.paths);
    console.log(`robots: ${allowed ? "ALLOWED" : "BLOCKED"}`);
  } catch (err) {
    console.log(`FAILED: ${err.message} (cause: ${err.cause?.code || err.cause?.message || "desconocido"})`);
  }
}
