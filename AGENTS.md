<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# ATS CV Optimizer — Agent Guide

## Project memory (read this first)

The project's persistent memory lives in the user's Obsidian vault:

`C:\Users\Xhennos\OneDrive\Documentos\Obsidian Vault\Proyectos\ATS-CV-Optimizer\00-Index.md`

If that path changes, ask the user for the current vault location. Start every working session by reading `00-Index.md` (and `01-Contexto.md`) before touching code.

Memory structure:
- `00-Index.md` — entry hub: status, meta-context (budget $0, model strategy), memory rules
- `01-Contexto.md` — vision, state, key decisions, commands, file map
- `02-Decisiones.md` — ADR log (why each decision was made)
- `03-API.md` — exact API contracts (request/response, errors, rate limits)
- `04-Pendientes.md` — live backlog (checkbox-driven)
- `05-Sesiones/<date>.md` — session diary (template in `Templates/Sesion.md`)

Source docs are also in-repo: `docs/agent.md` (AI agent spec: prompts, JSON schema, rules, edge cases) and `docs/Proyecto_CV_AI_Roadmap_V2_SEO.md` (4-phase roadmap).

## Specification-driven development

- Before changing a product flow, UI surface, API contract, persistence, payments, or authentication, create a concise approved specification in `docs/specs/` using `docs/specs/TEMPLATE.md`.
- The specification defines the user outcome, non-goals, real data/claims, affected routes, acceptance criteria, visual states, and verification matrix. For mobile UI, include a physical-device check when the change affects touch, browser chrome, safe areas, Clerk, upload, or keyboard behavior.
- Implement only the approved scope. Update the spec's verification section, `03-API.md` for API changes, the ADR log for significant decisions, and `04-Pendientes.md` when work closes.
- `docs/agent.md` and `docs/Proyecto_CV_AI_Roadmap_V2_SEO.md` are Phase-1 baselines. The repository, `03-API.md`, ADRs, and approved specs take precedence for current behavior.

## Memory maintenance rules

1. **Start of session**: read `00-Index.md` + `01-Contexto.md`.
2. **End of session**: write/update `05-Sesiones/<date>.md` (use `Templates/Sesion.md`) and update `04-Pendientes.md`.
3. **Every significant decision** → add an ADR entry in `02-Decisiones.md` (template `Templates/Decision.md`).
4. **API changes** → update `03-API.md` the same day.

## Verification gate (run before committing)

```bash
npm run check   # lint + unit tests + production build
```

- `npm run test` — vitest unit tests (pure logic: JSON validation/normalization, rate limiter, SSRF blocklist)
- `npm run test:e2e` — full regression: builds if needed, boots the server, exercises both endpoints (requires `GEMINI_API_KEY` in `.env.local`; costs $0 on the free tier)

Never commit if `npm run check` fails.

Deploying a dirty worktree requires the user's explicit request. Record the deployment URL, custom alias, deployed worktree state, and the follow-up commit/push in the session note and backlog.

## Code conventions

- **No code comments** unless explicitly requested — the code should be self-explanatory.
- TypeScript strict; follow existing patterns in `src/lib` and `src/components`.
- Client-side only libraries (e.g. `@react-pdf/renderer`) are loaded via dynamic import inside event handlers, never with `next/dynamic` + `ssr:false` (breaks Turbopack builds — see ADR-008).
- Keep the API contract stable; update `docs`/Obsidian `03-API.md` on any change.
- Zero-budget constraint: prefer free tiers, no paid services in Phase 1 (no auth/payments/monitoring — see ADR-005).
- UI follows Swiss/International Typographic Style: 12-column grid, Inter, black/white + `#E30613` accent, square corners.

## Security

- `GEMINI_API_KEY` lives only in `.env.local` (gitignored). Never log it, never hardcode it, never commit it.
- Logs must not contain CV text, job text, email, names, secrets, or other PII. Keep only operational aggregates/identifiers permitted by the current handlers and document any new log format.
- `fetch-job` must keep the SSRF blocklist (internal/loopback hosts) — see `03-API.md` and its tests.
- Do not introduce new dependencies without checking cost/necessity first (budget $0).
