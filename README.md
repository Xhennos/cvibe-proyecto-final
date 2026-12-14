# ATS CV Optimizer

> **Proyecto Final — Tópicos Especiales II (UTP, 1GS-242):** IA generativa + multiagentes para acelerar el ciclo de desarrollo.
> Entregables (specs, arquitectura, modelo de datos, AI Development Log, equipo de agentes): [`docs/proyecto-final/`](docs/proyecto-final/README.md) · Historial: [`CHANGELOG.md`](CHANGELOG.md).
> Modo demo: solo requiere `GEMINI_API_KEY` y `USAGE_COOKIE_SECRET` en `.env.local`.

A zero-budget micro-SaaS that **optimizes** existing CVs (it never generates them from scratch) to pass ATS (Applicant Tracking System) filters for a specific job posting. It uses AI to inject the exact keywords from the job description, shows every change in a visual "before/after" changelog, computes an objective ATS affinity score, and exports a downloadable PDF — all client-side.

## Features

- **CV input**: paste text or upload a PDF (text is extracted in the browser with pdf.js)
- **Job input**: paste the job description or fetch it from a URL (`/api/fetch-job`)
- **AI optimization** (`POST /api/optimize`): Gemini returns a strict JSON with:
  - `ats_affinity_score` (0–100, keyword coverage — not a hiring probability)
  - `technical_skill_gaps` (required skills missing from the CV)
  - `changelog` (max 5 entries: original phrase → optimized phrase → reason)
  - `tailored_cv` (rewritten summary + experience)
- **Anti-hallucination**: the AI never invents technologies not present in the base CV
- **PDF download**: rendered in the browser with `@react-pdf/renderer` (no server rendering)
- **CV-only scan**: evaluates CV structure without a job posting (`POST /api/scan`)
- **Job matching**: returns up to 10 real job postings using Gemini embeddings, pgvector, and skill overlap (`POST /api/match`)
- **Application board**: five-stage Kanban stored only in the current browser
- **Account and credits**: optional Clerk account, persisted CV profile, Stripe Basic ($5), Premium ($7), and Subscription ($9/month)
- **SEO guides and job pages**: static guide hub and job detail pages with structured data
- **Swiss / International Typographic Style UI**: 12-column grid, Inter, black/white + red `#E30613`, square corners
- **Resilience**: automatic model fallback chain when Gemini is saturated, rate limiting, retry with JSON repair

## Stack

| Layer | Tool |
|---|---|
| Frontend + API | Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4 |
| AI engine | Google Gemini API (`gemini-3.5-flash` default; fallback: `3.6-flash` → `3.1-flash-lite` → `2.0-flash`) |
| PDF generation | `@react-pdf/renderer` (client-side, dynamic import) |
| PDF text extraction | `pdfjs-dist` (client-side, worker served from `/public`) |
| URL text extraction | `node-html-parser` (server-side) |
| Data | Neon Postgres + pgvector |
| Payments and account | Stripe + Clerk (optional) |

## Getting started

**Prerequisites**: Node.js ≥ 20, npm.

```bash
# 1. Install dependencies
npm install

# 2. Create your environment file
cp .env.example .env.local
#    → set GEMINI_API_KEY (free tier from https://aistudio.google.com/apikey)
#    → optionally set GEMINI_MODEL

# 3. Run the dev server
npm run dev          # http://localhost:3000
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run test` | Unit tests (vitest) |
| `npm run test:e2e` | End-to-end regression: builds if needed, starts the server, tests both API endpoints |
| `npm run check` | **The verification gate**: lint + tests + build. Run this before committing. |

## Project structure

```
src/
├── app/
│   ├── api/optimize/route.ts   # POST /api/optimize — AI optimization
│   ├── api/fetch-job/route.ts  # POST /api/fetch-job — extract text from job URL
│   ├── page.tsx                # Main UI (client component)
│   ├── layout.tsx              # Root layout (Inter font, metadata)
│   └── globals.css             # Tailwind + Swiss-style theme
├── components/                 # UI components (AtsScore, ChangelogTable, CvInput, ...)
└── lib/
    ├── gemini.ts               # Gemini client: fallback chain, JSON validation/normalization, repair retry
    ├── prompt.ts               # System + user prompts (agent spec §6)
    ├── rateLimit.ts            # In-memory rate limiting (10 req/IP/h)
    ├── types.ts                # Shared TypeScript types (API contract)
    └── extractPdf.ts           # Client-side PDF text extraction (pdf.js)
docs/                           # Source docs: agent.md (agent spec), Proyecto_CV_AI_Roadmap_V2_SEO.md (roadmap)
scripts/e2e.mjs                 # E2E regression script
```

## API contract

The authoritative contract (request/response shapes, error codes, rate limits, edge cases) is maintained in the Obsidian vault at `03-API.md` (see `AGENTS.md`). `docs/agent.md` and the roadmap are Phase-1 baselines, not the current API contract.

Quick reference:

- `POST /api/optimize` → body: `{ user_cv_text, job_description_text }` → 200: `{ ats_affinity_score, technical_skill_gaps, changelog[], tailored_cv }`; errors: 400/429/502/503
- `POST /api/fetch-job` → body: `{ url }` → 200: `{ text }`; errors: 400 (invalid/SSRF-blocked URL), 422 (anti-bot, too little text), 429, 502
- `POST /api/scan` → evaluates a CV without a job posting
- `POST /api/match` → returns up to 10 matching job postings
- `GET /api/usage`, `POST /api/checkout`, `POST /api/cover-letter`, `POST /api/profile` → account, credits, checkout, letters, and saved CV profile

## Security

- API key lives **only** in `.env.local` (gitignored). Never hardcode or log it.
- Logs contain no CV text, job text, email, name, secrets, or other PII.
- `fetch-job` blocks internal hosts (SSRF): localhost, 10.x, 172.16–31.x, 192.168.x, 169.254.x, ::1.
- User-provided prompts (CV/job text) are processed as plain text only; embedded instructions are ignored.

## Roadmap

See `docs/Proyecto_CV_AI_Roadmap_V2_SEO.md` for the original Phase-1 to Phase-4 roadmap. Current work is planned through approved specifications in `docs/specs/`.
