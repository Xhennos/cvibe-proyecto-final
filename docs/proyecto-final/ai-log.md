# AI Development Log

Registro de cómo se usó IA generativa en cada fase. Fuente completa: 71 notas de sesión y 67 ADRs en la memoria Obsidian del proyecto (`05-Sesiones/`, `02-Decisiones.md`), resumidas aquí.

## Resumen
| Métrica | Valor |
|---|---|
| Período | 31-jul-2026 → 13-dic-2026 |
| Sesiones registradas | 71 |
| Decisiones (ADR) | 67 |
| Specs por funcionalidad | 27 (`docs/specs/`) |
| Commits (sin datos del scraper) | 111 |
| Tests unitarios | 455 en 33 suites |
| Agentes definidos | 13 roles |
| MCP | Google Stitch, Chrome DevTools |

## Línea de tiempo por fase

| Fase | Fechas | Agentes / IA | Resultado | Intervención humana |
|---|---|---|---|---|
| Idea y descubrimiento | 31-jul | LLM en chat para roadmap y spec del agente (`docs/agent.md`) | Roadmap 4 fases, esquema JSON | Definí nicho, presupuesto $0, stack |
| MVP | 31-jul – 02-ago | OpenCode (modelos gratis) implementa `/optimize`, PDF, `fetch-job` | Fases 1–3 completas | ADR-001…012; rechacé `next/dynamic ssr:false` (ADR-008) |
| SEO y posicionamiento | 06 – 13-ago | Agentes de refactor y observador solo-lectura (ADR-030) | Guías SSG, scan, chat guiado, CV estructurado | Giro a "un CV para cada oferta" (ADR-043) |
| Auth, pagos, deploy | 23-ago – 07-sep | Agentes de implementación + revisión de seguridad | Clerk, Stripe, webhook, Vercel | Aprobé precios y planes |
| UX/UI | 09-sep – 02-oct | `ux-review`, `ux-impl` + **MCP Stitch** para diseño | Dark mode, responsive, rediseño Stitch | Elegí referencias de diseño |
| SDD y equipo multiagente | 28-sep – 08-oct | orchestrator, planner, implementers, reviewers, verifier, committer, release-manager | Workflow SDD, 13 roles, release reglada | Aprobé reglas: nada se publica sin mí |
| Calidad y QA | 07 – 12-oct | verifier + **MCP Chrome DevTools**, `ai-quality-review` | QA navegador, paridad PDF sin datos inventados | Adjudiqué resultados inconclusos |
| Pagos endurecidos | 12 – 14-oct | `payments-security-review`, implementer-core | Webhook idempotente, aislamiento de créditos | Aprobé políticas de beneficios (ADR-067, 070) |
| Release | 14-oct | committer, release-manager | Producción `cvibe.online`, CI verde Node 20/24 | Autoricé push y deploy |
| Entrega académica | 13-dic | Antigravity (Claude): auditoría vs guía, copia aislada, docs, issues, PRs | Este repositorio | Aprobé alcance; reviso y mergeo PRs |

## Casos destacados

| # | Situación | Qué hizo la IA | Qué se corrigió / aprendió |
|---|---|---|---|
| 1 | Build de Turbopack roto | Agente propuso `next/dynamic` con `ssr:false` para `@react-pdf` | Regla: import dinámico dentro del handler (ADR-008) |
| 2 | Modelo Gemini no disponible | Errores 404 en cuentas nuevas | Cadena fallback de 4 modelos (ADR-010) |
| 3 | JSON inválido del LLM | Respuestas truncadas o malformadas | Validación + normalización + retry de reparación (ADR-002) |
| 4 | Alucinación en CV | `ai-quality-review` detectó riesgo de inventar experiencia | Spec de fidelidad + QA de paridad del PDF |
| 5 | Créditos entre cuentas | `payments-security-review` detectó mezcla de saldos al cerrar sesión | Aislamiento por propietario (ADR-067) |
| 6 | Webhook duplicado | Revisión detectó doble aplicación posible | Lease + token + transacción (ADR-070) |
| 7 | "Verificado" sin evidencia | Agentes declaraban éxito sin prueba | Estados Draft/Approved/Implemented/Verified y verifier único |
| 8 | Secreto en historial | Auditoría de esta entrega encontró una clave de test de Clerk en un commit antiguo | Redactada en esta copia antes de publicar; rotar la clave |

## Lecciones
1. Los agentes aceleran mucho la implementación, pero sin spec aprobada tienden a ampliar el alcance.
2. La revisión debe ser de un agente distinto al que escribió; la autoevaluación no cuenta.
3. Un solo verificador por recurso (build, navegador) evita conflictos.
4. El humano conserva las decisiones con efecto externo: merge, push, deploy, pagos.
