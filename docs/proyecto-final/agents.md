# Equipo de agentes

El humano es el director: aprueba specs, revisa y mergea PRs y autoriza deploy. Los agentes trabajan por rol.

| Agente | Rol | Fase del ciclo |
|---|---|---|
| orchestrator | Coordina, asigna archivos exclusivos, integra | Todas |
| planner | Convierte ideas en specs y paquetes | Requerimientos, backlog |
| implementer-ui | Único escritor de UI | UX/UI, desarrollo |
| implementer-core | Lógica, API, persistencia | Desarrollo |
| code-reviewer | Revisión independiente (máx. 2 rondas) | Code review |
| verifier | Gate `check`, QA en navegador | Testing |
| ai-quality-review | Fidelidad de la IA, prompts, alucinaciones | Code review (riesgo IA) |
| payments-security-review | Pagos, créditos, seguridad | Code review (riesgo pagos) |
| ux-review / seo-review | Auditoría UX / SEO bajo demanda | Feedback, mejoras |
| committer | Commit tras review + gate | Deployment |
| release-manager | Push/deploy autorizado | Deployment |

Definiciones: [`.opencode/agents/`](../../.opencode/agents/), [`.codex/agents/`](../../.codex/agents/) (si presente), [`.pi/`](../../.pi/). Protocolo: [`docs/AGENT-WORKFLOW.md`](../AGENT-WORKFLOW.md), reglas: [`AGENTS.md`](../../AGENTS.md).

## Herramientas
- **LLMs desarrollo:** OpenAI GPT-6 Sol / Luna / Astra por nivel de esfuerzo, DeepSeek V4 Flash (gratis), Claude (Antigravity) para la entrega final.
- **LLM producto:** Google Gemini (generación + embeddings).
- **MCP:** Google Stitch (diseño), Chrome DevTools (QA navegador) — `opencode.json`.
- **Skills / Markdown:** `AGENTS.md`, `docs/agent.md`, `docs/AGENT-WORKFLOW.md`, `docs/RELEASE-GUIDELINES.md`, `docs/specs/TEMPLATE.md`.
- **Esquema:** IA en la nube.

## Identificación de commits
- **Humano:** autor `Xhennos`, sin trailer.
- **Agente de IA:** prefijo `[agent]` en el asunto y trailer `Co-authored-by: Antigravity Agent <agent@cvibe.local>`.
- **Bot de automatización (no IA):** autor `ats-bot` (scraper programado).
- Commits históricos anteriores a esta convención fueron hechos por el humano con asistencia de agentes de OpenCode/Codex; el detalle por sesión está en [ai-log.md](ai-log.md).
