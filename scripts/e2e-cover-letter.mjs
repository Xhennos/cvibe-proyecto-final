// E2E: test-grant (pack:premium) → /api/cover-letter full pipeline.
// Usage: npm run test:e2e:cover-letter   (requires GEMINI_API_KEY + TEST_GRANT_KEY + DATABASE_URL in .env.local)
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PORT = 3198;
const BASE = `http://localhost:${PORT}`;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NEXT_BIN = path.join(ROOT, "node_modules", "next", "dist", "bin", "next");
const BUILD_ID = path.join(ROOT, ".next", "BUILD_ID");

const SAMPLE_CV = "Ingeniero de software con 3 años de experiencia. Desarrollé scripts de automatización en Python e implementé contenedores Docker. Trabajé con PostgreSQL y APIs REST. Lideré un equipo de 2 personas en proyectos ágiles.";
const SAMPLE_JOB = "Buscamos Backend Developer. Requisitos: Python, Docker, Kubernetes, PostgreSQL, liderazgo técnico, metodologías ágiles (Scrum).";

let server = null;
let failures = 0;

function run(cmd, args, label) {
  return new Promise((resolve, reject) => {
    console.log(`> ${label}`);
    const child = spawn(cmd, args, { cwd: ROOT, stdio: "inherit" });
    child.on("error", reject);
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${label} failed (exit ${code})`))));
  });
}

function startServer() {
  return new Promise((resolve) => {
    server = spawn(process.execPath, [NEXT_BIN, "start", "-p", String(PORT)], { cwd: ROOT, stdio: "ignore" });
    resolve();
  });
}

async function waitForServer(timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(BASE, { signal: AbortSignal.timeout(5_000) });
      if (res.ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 1_000));
  }
  throw new Error("Server did not become ready in time");
}

function check(cond, label) {
  if (cond) {
    console.log(`  ✓ ${label}`);
  } else {
    console.error(`  ✗ ${label}`);
    failures++;
  }
}

async function getFreshCookie() {
  const res = await fetch(`${BASE}/api/usage`, { signal: AbortSignal.timeout(15_000) });
  const setCookie = res.headers.get("set-cookie") ?? "";
  const match = setCookie.match(/atscv_usage=([^;]+)/);
  if (!match) throw new Error("No usage cookie set by /api/usage");
  return match[1];
}

async function post(path, body, cookie, expectStatus, extraHeaders = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { Cookie: `atscv_usage=${cookie}` } : {}),
      ...extraHeaders,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(120_000),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status !== expectStatus) {
    throw new Error(`${path}: expected ${expectStatus}, got ${res.status} (${JSON.stringify(data).slice(0, 200)})`);
  }
  return data;
}

async function main() {
  const grantKey = process.env.TEST_GRANT_KEY;
  if (!grantKey) {
    console.error("Missing TEST_GRANT_KEY in .env.local.");
    process.exit(1);
  }
  if (!existsSync(path.join(ROOT, ".env.local"))) {
    console.error("Missing .env.local — set GEMINI_API_KEY, DATABASE_URL and TEST_GRANT_KEY first.");
    process.exit(1);
  }

  if (!existsSync(BUILD_ID)) {
    await run(process.execPath, [NEXT_BIN, "build"], "build");
  }

  await startServer();
  await waitForServer();
  console.log(`\nServer up: ${BASE}\n`);

  try {
    // 1. Fresh user without premium must be rejected (403)
    const freshCookie = await getFreshCookie();
    const denied = await post("/api/cover-letter", { user_cv_text: SAMPLE_CV, job_description_text: SAMPLE_JOB }, freshCookie, 403);
    check(denied.error, "cover-letter rejects fresh user without premium (403)");

    // 2. test-grant premium for that uid
    const granted = await post("/api/test/grant", { pack: "premium" }, freshCookie, 200, { "x-test-key": grantKey });
    check(granted.ok === true && granted.pack === "premium", `test-grant premium ok (uid ${granted.uid})`);

    // 3. cover-letter now allowed, full pipeline with real Gemini
    const result = await post("/api/cover-letter", { user_cv_text: SAMPLE_CV, job_description_text: SAMPLE_JOB }, freshCookie, 200);
    check(typeof result.cover_letter === "string" && result.cover_letter.trim().length > 100, `cover_letter generated (${result.cover_letter?.trim().length ?? 0} chars)`);

    // 4. Empty input still 400 even with premium
    await post("/api/cover-letter", { user_cv_text: "", job_description_text: "" }, freshCookie, 400);
    check(true, "cover-letter rejects empty inputs even with premium (400)");

    // 5. Wrong test-grant key → 401
    const badKey = await fetch(`${BASE}/api/test/grant`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-test-key": "wrong-key", Cookie: `atscv_usage=${freshCookie}` },
      body: JSON.stringify({ pack: "premium" }),
      signal: AbortSignal.timeout(15_000),
    });
    check(badKey.status === 401, "test-grant with wrong key (401)");
  } finally {
    if (server) server.kill();
  }

  console.log(`\n${failures === 0 ? "ALL CHECKS PASSED" : `${failures} CHECK(S) FAILED`}`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(err.message);
  if (server) server.kill();
  process.exit(1);
});
