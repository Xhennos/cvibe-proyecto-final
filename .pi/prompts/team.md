---
description: Resuelve un objetivo con orquestación adaptativa y hasta dos implementadores, respetando specs y límites del harness.
---

Objetivo del usuario: $ARGUMENTS

Lee AGENTS.md, memoria inicial y docs/AGENT-WORKFLOW.md. Si no se especificó objetivo, reconstruye los pendientes vigentes y consulta al usuario antes de elegir un cambio de producto.

Elige trabajo directo, delegación plana o planeador con ejecución anidada según tamaño, independencia y herramientas disponibles. Crea encargos con archivos exclusivos y criterios de aceptación; no actives toda la jerarquía por rutina.

Usa el núcleo de cinco según necesidad: orchestrator, implementer-ui (único escritor UI, también pulido), implementer-core, code-reviewer y verifier. Planner y committer son condicionales; no encargues trabajo a ux-impl. Máximo dos implementadores y dos rondas de revisión. Enruta especialistas IA/pagos-seguridad por los riesgos de docs/AGENT-WORKFLOW.md, sin auditorías generales por defecto. SEO solo si el usuario lo pide explícitamente; una petición general no lo activa.

No implementes scopes de producto Draft. Un único dueño ejecuta la verificación final y mantiene la memoria. No publiques ni hagas commit salvo petición explícita.

Si el objetivo incluye explícitamente un commit, tras revisión y gate delega a committer con archivos literales y propiedad exclusiva del índice. Sin esa petición, termina sin staging ni commit.

Adaptación Pi: solo padre orchestrator, sin ejecución anidada ni task_id. Subagent ejecuta sesiones SDK en memoria con rutas literales, una llamada activa y timeoutSeconds 1–300. Lectores solo read; escritores read/edit/write sin shell; checks operativos vuelven al padre. Aplica .pi/APPEND_SYSTEM.md. Gate de configuración Pi, no OpenCode/Next. Committer y release-manager bloqueados: escala sin staging ni shell sustitutivo.
