# 2026-10-08 — Preguntas accionables ante ambigüedad

## Status

Implemented — usuario, 08-oct-2026, petición «haz que los agentes me hagan preguntas si consideran que no tienen suficiente contexto o algo similar si cree que hay ambiguedad». Alcance: instrucciones compartidas y prompts de orchestrator/verifier; no cambios de permisos, producto ni publicación. Revisión estática sin bloqueantes; gate CLI bloqueado por error del comparador de verificación, no Verified.

## User Outcome

Las ambigüedades relevantes producen preguntas concretas que llegan al usuario por el orquestador, sin obligarlo a repetir contexto disponible ni tomar decisiones técnicas internas.

## Scope

- Dueño único de escritura: orquestador. Rutas: AGENTS.md, docs/AGENT-WORKFLOW.md, .opencode/agents/orchestrator.md, .opencode/agents/verifier.md y esta spec.
- Cambios previos en esas rutas preservados; restantes archivos de producto/configuración excluidos. Todos los agentes que leen AGENTS/workflow reciben el protocolo común.
- Subagentes devuelven preguntas al padre; el principal responde lo comprobable y consulta al usuario decisiones o autorización faltantes. No se promete canal directo ni comunicación concurrente.

## Non-Goals

- Nuevas herramientas, permisos question/edit, agentes o acceso operativo; corregir producto o ejecutar QA CV/PDF, commit/push/deploy.
- Convertir contexto ambiguo en autorización tácita o relanzar agentes detenidos automáticamente.

## Acceptance Criteria

- Consultar contexto autorizado antes de preguntar, sin buscar secretos ni ampliar alcance.
- Preguntas agrupadas, concretas, con dato faltante, impacto y opciones/recomendación cuando útiles.
- Distinguir decisiones del usuario de coordinación y limitaciones técnicas que resuelve el padre.
- Pausar solo lo dependiente, mantener parada segura y no asumir autorización.
- Reanudar el mismo task_id con contrato corregido después de respuesta y transferencia segura de recursos.

## Verification

- Revisión independiente delimitada y gate OpenCode parser/agentes/permisos/whitespace, manifiesto de las cinco rutas no sensibles y HEAD. Sin build Next.
- Piloto real de preguntas posterior al reinicio pendiente; configuración estática no lo acredita.
- 08-oct-2026: CLARIFY-REVIEW-01, code-reviewer ses_ee36caa16ffeHqNk1Ze0J8oL10, ronda 1 sin bloqueantes sobre las adiciones; hashes no obtenidos por ese revisor.
- CLARIFY-VERIFY-01/02, verifier ses_ee36f02afffeX2W4RfkvMQ4511: primer intento falló por quoting antes de ejecutar; único correctivo autorizado produjo FRONTMATTER_BASELINE_MISMATCH en comparador antes de CLI, exit1 en119ms (17:36:45 UTC). No demuestra defecto OpenCode ni cambios de permisos; sin tercera ronda. Parser/carga/permisos resueltos y estabilidad posterior pendientes. Dueño de diagnóstico del comparador: orquestador, futuro scope correctivo acotado, no relanzamiento automático.
- Whitespace completo de cinco rutas PASS incluidos untracked. HEAD inicial 0f3c95415dbb6020df38f9168ba082fbf5e05216; Windows/Node24.18.0, build no aplicable. Huellas iniciales de cuatro contenidos revisados: AGENTS.md 9b22fcf0cb12ee7403fa71305752e597b790016dd8f9107f2b6171e076d1bbf3; docs/AGENT-WORKFLOW.md 2b337e42e2a73e49b2168127c8baacf9f78a4503d8e20007951556e833d2df5a; .opencode/agents/orchestrator.md bfac244dc99403a4813f2e1ba3f7f7f4d1e064e788a7f8ad1bb11b87eb4b5dcb; .opencode/agents/verifier.md 17813843bbdd04c1dc3dfd1a4318c3a1f957e4e6888a52c5859c83f82617d85b. Spec tenía 1e5faefa04810f90b35bf4beb0ade39d6a8ef30da55133e31f0fdc747e9d8f7f antes de registrar evidencia; huella invalidada por este cierre documental. Ninguna huella acredita gate completo.

## Decision Record

Refinamiento del contrato de comunicación existente; no modifica arquitectura ni autoridad del ADR-066.
