<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# ATS CV Optimizer — Agent Guide

## Default Codex workflow

For every session in this repository, automatically use the SDD workflow in `docs/CODEX-SDD.md`. Read it after the initial project memory and before planning, editing or delegating. The user does not need to repeat this instruction or invoke a command.

The main agent acts as orchestrator and selects the necessary project roles and relevant available skills automatically. Delegate implementation, independent review and lengthy verification according to the workflow; keep small tasks direct. Require an approved specification before product changes, preserve exclusive file/resource ownership, and distinguish completed implementation from verified behavior. Commit, push and deployment still require the user's explicit request. If native custom roles are unavailable, pass their instructions and the task contract to available subagents and report the limitation accurately.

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
- Before operating or delegating, validate the task contract: approved scope or identified baseline for read-only verification, literal files, preexisting changes, owners/resources, acceptance criteria, evidence, budget and stop condition. Block incomplete assignments. Reading or verifying existing behavior does not require a retroactive spec; changing it does. Approve scope extensions before extra edits.
- Record who approved the spec, when and what scope was approved. Draft is not authorization; Approved permits only that implementation, Implemented records completed edits, and Verified requires dated evidence for every required criterion on the identified snapshot/environment. Missing device or external evidence remains pending; publication is not verification.

## Memory maintenance rules

1. **Start of session**: read `00-Index.md` + `01-Contexto.md`.
2. **End of session**: write/update `05-Sesiones/<date>.md` (use `Templates/Sesion.md`) and update `04-Pendientes.md`.
3. **Every significant decision** → add an ADR entry in `02-Decisiones.md` (template `Templates/Decision.md`).
4. **API changes** → update `03-API.md` the same day.

## Verification gate (run before committing)

### Adaptive multi-agent work

- In Codex, follow `docs/CODEX-SDD.md` as the runtime-specific adaptation of `docs/AGENT-WORKFLOW.md`. The main chat is orchestrator; project roles live in `.codex/agents/*.toml`. Delegate through the tools available in the current session; if native role discovery is unavailable, pass the role instructions and task contract explicitly without claiming native loading. Subagents inherit session permissions; role restrictions are instructions, not separate sandboxes. OpenCode parser gates and slash commands apply only to OpenCode; use Codex TOML/schema validation and a separately identified runtime pilot for Codex agent-only changes.
- The user authorizes planning, implementation and review delegation. Follow `docs/AGENT-WORKFLOW.md`; use direct work for small tasks and at most two implementers for independent file-owned packages.
- The five-role core is `orchestrator`, `implementer-ui`, `implementer-core`, `code-reviewer` and `verifier`, not a mandatory five-step pipeline. `implementer-ui` is the sole delegated UI writer, including visual polish; hidden `ux-impl` only returns a legacy handoff to its parent, without work or delegation.
- `planner`, `committer`, `release-manager` and UX/SEO reviewers are conditional auxiliaries. Route read-only `ai-quality-review` and `payments-security-review` by the risks in the workflow, not for every package. SEO review requires an explicit user request, including `/review-app`; indexable content changes alone do not activate it. `job-data-review` is deferred, not created.
- The primary agent owns integration and memory. Assign exclusive files and browser/build resources; never duplicate delegated work or run simultaneous builds on `.next`.
- Delegate reviews after the assigned writer finishes. If nested task calls are unavailable, the primary performs the calls directly. Results return to the calling parent; do not promise background execution or sibling messaging.
- Limit review to two rounds per package and escalate remaining blockers with owner, corrective scope and pending checks recorded. A writer's self-check is not independent review. Use agents for independent roles/permissions and skills for reusable guidance within a role. Project agents explicitly use `openai/gpt-6.1-sol`; global profiles/configuration remain separate. Quit and restart OpenCode after configuration changes; static loading is not a real delegation pilot.
- An agent error or timeout does not release ownership: confirm quiescence, inspect partial edits/processes/index/artifacts and explicitly transfer resources before assigning a substitute. Never assume a failed call stopped its operations.
- A single verifier runs the integrated gate after all writers and reviewers finish. Bind review/gate evidence to a manifest of literal files, including untracked files, content fingerprints, HEAD, build identity when applicable and environment without secrets. Hash only explicitly allowed nonsensitive files; never hash credentials or personal data. Relevant changes invalidate the affected evidence. Agent/configuration-only changes use OpenCode parser/agent validation rather than rebuilding the product.
- When the user explicitly requests a commit, the primary delegates to `committer` only after final review and the applicable gate pass for the current contents. Assign exclusive Git-index ownership and literal file paths; preserve unrelated work. Configuring the agent or approving implementation does not authorize commits, push, or deployment. Use `/commit-reviewed <scope>` to request the commit phase.
- Only orchestrator calls committer, then the conditional release-manager for a separately authorized release. `/release-reviewed <scope> --target preview|production [--version vX.Y.Z]` explicitly requests scoped commit/push/deploy and the optional literal tag; target is mandatory. Resolve literal files, snapshot, remote/ref/project and push-triggered CI/autodeploy effects before effects. Follow `docs/RELEASE-GUIDELINES.md`; release-manager never stages, commits, edits or delegates. Default identity is Git SHA plus deployment ID, without automatic SemVer or package.json bumps.

### Delegated verification and responsiveness

- If context or authorization is ambiguous, read the allowed task context first, then return concrete clarification questions to the calling parent rather than only a generic blocker. State the missing fact, why it matters and useful options or a recommendation. Group related questions; never ask for secrets or repeat answers already available.
- The orchestrator resolves facts and internal coordination it can establish, and relays only unresolved user decisions or authorization questions to the user in Spanish. Subagents do not promise a direct user channel or sibling messaging. Pause dependent operations safely; do not infer authorization from ambiguity. Resume the same task with an updated contract after answers, respecting resource ownership and stop conditions.

- The user authorizes secondary agents for potentially lengthy verification, browser checks, server startup, and stalled-command diagnosis. Delegate these tasks so the primary agent can focus on conversation and steering.
- Set a narrow scope, time budget, evidence requirements, and stop condition. Use a bounded supervisor when a task stalls; never an open-ended monitoring loop.
- Check persistent server readiness via logs and a bounded HTTP probe. Do not wait for `next start` or `next dev` to finish. On timeout, inspect process/port state before any retry and report the blocker promptly.
- Separate completed checks from pending browser/device verification. Do not claim asynchronous availability when the harness only supports synchronous delegation.

```bash
npm run check   # lint + unit tests + production build
```

- `npm run test` — vitest unit tests (pure logic: JSON validation/normalization, rate limiter, SSRF blocklist)
- `npm run test:e2e` — full regression: builds if needed, boots the server, exercises both endpoints (requires `GEMINI_API_KEY` in `.env.local`; costs $0 on the free tier)

For product changes, never commit if `npm run check` fails. Agent/configuration-only packages use the configuration gate above, not a Next.js build.

The release workflow requires a clean tree or an exact export prepared, reviewed and verified before deployment; never implicitly deploy a dirty worktree. Review every outgoing commit, including previously ahead commits, before push. Record SHA, optional tag, remote/ref, effective target, deployment ID/URL/aliases, verification and partial failures in memory. Historical dirty deployments are not authorization for a new release.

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
