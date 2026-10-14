---
description: Revisa la aplicación sin editar, con UX y especialistas por riesgo; SEO solo por petición explícita.
---

Realiza una auditoría completa de esta aplicación sin modificar código.

Alcance y petición del usuario: $ARGUMENTS

Si los argumentos delimitan un paquete, revisa solo ese alcance. Una invocación general sin petición SEO no autoriza SEO. Mantén revisiones de especialistas focalizadas por riesgo y no actives todos por rutina.

## Plan de operación

1. Lee `AGENTS.md`, la memoria de Obsidian del proyecto, `docs/agent.md` y el estado actual de Git.
2. Inspecciona arquitectura, rutas, APIs, seguridad, tests, build y riesgos técnicos. Reporta estos hallazgos directamente.
3. Delega a `ux-review` las superficies visuales/interactivas incluidas en el alcance; omítelo si el paquete delimitado no contiene UI.
4. Delega a `seo-review` únicamente si el usuario solicita explícitamente SEO en los argumentos o en su petición. Si no, omite esa revisión y su sección; no la presentes como ejecutada ni como gate obligatorio pendiente. Enruta a `ai-quality-review` o `payments-security-review` solo los riesgos correspondientes de `docs/AGENT-WORKFLOW.md`.
5. Integra los resultados sin duplicar hallazgos.
6. Clasifica cada hallazgo como crítico, alto, medio o bajo, indicando archivo/línea, impacto, evidencia y corrección propuesta.
7. Cierra con un plan ordenado por fases aplicables: correcciones bloqueantes, mejoras de conversión, mejoras SEO solo si fueron solicitadas y deuda técnica.

## Restricciones

- No edites archivos, no hagas commits y no despliegues.
- Si una verificación requiere producción, indica la URL y el comando o herramienta exactos.
- No conviertas opiniones visuales en defectos sin evidencia heurística o WCAG.
- Respeta el dominio y la marca actuales del proyecto.
- Lee `docs/AGENT-WORKFLOW.md`; cada resultado vuelve al padre. Si faltan task/agentes cargados, devuelve los encargos pendientes sin simular ejecución. No ejecutes build, servidor o navegador por rutina: una comprobación dinámica autorizada pertenece a un único `verifier`.

## Formato final

Omite las secciones de especialidad no solicitadas o no aplicables, incluida SEO cuando no hubo petición explícita.

```markdown
# Auditoría CVibe

## Resumen ejecutivo

## Hallazgos críticos y altos

## Hallazgos UX/UI

## Hallazgos SEO

## Hallazgos técnicos

## Plan de corrección priorizado

## Verificaciones manuales pendientes
```

Adaptación Pi: subagent permite lectores SDK aislados, solo read de rutas literales con timeoutSeconds 1–300. Sin descendientes; resultados al padre. MCP solo en padre con encargo verifier y recursos exclusivos; lectores UX/SEO reciben evidencia sanitizada. Checks operativos del verifier delegado siguen pendientes del padre. No servidor/build/browser por rutina. Aplica .pi/APPEND_SYSTEM.md.
