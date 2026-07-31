# ATS CV Optimizer

A zero-budget micro-SaaS that **optimizes** existing CVs (it never generates them from scratch) to pass ATS (Applicant Tracking System) filters for a specific job posting. It uses AI to inject the exact keywords from the job description, shows every change in a visual "before/after" changelog, computes an objective ATS affinity score, and exports a downloadable PDF — all client-side.

## Features (Phase 1 MVP)

- **CV input**: paste text or upload a PDF (text is extracted in the browser with pdf.js)
- **Job input**: paste the job description or fetch it from a URL (`/api/fetch-job`)
- **AI optimization** (`POST /api/optimize`): Gemini returns a strict JSON with:
  - `ats_affinity_score` (0–100, keyword coverage — not a hiring probability)
  - `technical_skill_gaps` (required skills missing from the CV)
  - `changelog` (max 5 entries: original phrase → optimized phrase → reason)
  - `tailored_cv` (rewritten summary + experience)
- **Anti-hallucination**: the AI never invents technologies not present in the base CV
- **PDF download**: rendered in the browser with `@react-pdf/renderer` (no server rendering)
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

The authoritative contract (request/response shapes, error codes, rate limits, edge cases) is maintained in `docs/` — see `docs/agent.md` for the agent spec, and the Obsidian memory notes for the API contract (see `AGENTS.md`).

Quick reference:

- `POST /api/optimize` → body: `{ user_cv_text, job_description_text }` → 200: `{ ats_affinity_score, technical_skill_gaps, changelog[], tailored_cv }`; errors: 400/429/502/503
- `POST /api/fetch-job` → body: `{ url }` → 200: `{ text }`; errors: 400 (invalid/SSRF-blocked URL), 422 (anti-bot, too little text), 429, 502

## Security

- API key lives **only** in `.env.local` (gitignored). Never hardcode or log it.
- Logs contain no PII: `[optimize] score=X changelog=Y`, `[fetch-job] chars=N`.
- `fetch-job` blocks internal hosts (SSRF): localhost, 10.x, 172.16–31.x, 192.168.x, 169.254.x, ::1.
- User-provided prompts (CV/job text) are processed as plain text only; embedded instructions are ignored.

## Roadmap

See `docs/Proyecto_CV_AI_Roadmap_V2_SEO.md` for the 4-phase plan: Phase 2 = programmatic SEO (SSG pages per real job posting), Phase 3 = RAG/pgvector + Kanban dashboard + MCP server, Phase 4 = freemium credits + browser extension.
