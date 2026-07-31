// E2E regression: builds if needed, boots the production server, exercises both API endpoints.
// Usage: npm run test:e2e   (requires GEMINI_API_KEY in .env.local)
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PORT = 3199;
const BASE = `http://localhost:${PORT}`;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NEXT_BIN = path.join(ROOT, "node_modules", "next", "dist", "bin", "next");
const BUILD_ID = path.join(ROOT, ".next", "BUILD_ID");

const SAMPLE_CV = "Ingeniero de software con 3 años de experiencia. Desarrollé scripts de automatización e implementé contenedores. Trabajé con bases de datos SQL y APIs REST. Lideré un equipo de 2 personas en proyectos ágiles.";
const SAMPLE_JOB = "Buscamos Backend Developer. Requisitos: Python, Docker, Kubernetes, AWS ECS, PostgreSQL, liderazgo técnico, metodologías ágiles (Scrum).";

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

async function post(path, body, expectStatus) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(120_000),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status !== expectStatus) {
    throw new Error(`${path}: expected ${expectStatus}, got ${res.status} (${JSON.stringify(data).slice(0, 200)})`);
  }
  return data;
}

function check(cond, label) {
  if (cond) {
    console.log(`  ✓ ${label}`);
  } else {
    console.error(`  ✗ ${label}`);
    failures++;
  }
}

async function main() {
  if (!existsSync(path.join(ROOT, ".env.local"))) {
    console.error("Missing .env.local — copy .env.example and set GEMINI_API_KEY first.");
    process.exit(1);
  }

  if (!existsSync(BUILD_ID)) {
    await run(process.execPath, [NEXT_BIN, "build"], "build");
  }

  await startServer();
  await waitForServer();
  console.log(`\nServer up: ${BASE}\n`);

  try {
    // 1. fetch-job: real extraction
    const job = await post("/api/fetch-job", { url: "https://example.com" }, 200);
    check(typeof job.text === "string" && job.text.length > 50, `fetch-job extracts text (${job.text?.length ?? 0} chars)`);

    // 2. fetch-job: SSRF block
    await post("/api/fetch-job", { url: `http://localhost:${PORT}` }, 400);
    check(true, "fetch-job blocks loopback URL (400)");

    // 3. optimize: full pipeline
    const result = await post("/api/optimize", { user_cv_text: SAMPLE_CV, job_description_text: SAMPLE_JOB }, 200);
    check(Number.isInteger(result.ats_affinity_score) && result.ats_affinity_score >= 0 && result.ats_affinity_score <= 100, `ats_affinity_score in 0-100 (${result.ats_affinity_score})`);
    check(Array.isArray(result.technical_skill_gaps), "technical_skill_gaps is an array");
    check(Array.isArray(result.changelog) && result.changelog.length <= 5, `changelog is an array ≤ 5 (${result.changelog?.length ?? 0})`);
    check(typeof result.tailored_cv?.professional_summary === "string" && result.tailored_cv.professional_summary.length > 0, "tailored_cv.professional_summary is non-empty");
    check(Array.isArray(result.tailored_cv?.optimized_experience), "tailored_cv.optimized_experience is an array");

    // 4. optimize: validation
    await post("/api/optimize", { user_cv_text: "", job_description_text: "" }, 400);
    check(true, "optimize rejects empty inputs (400)");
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
