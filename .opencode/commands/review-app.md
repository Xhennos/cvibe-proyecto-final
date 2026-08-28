---
description: Ejecuta una auditoría completa de UI, UX, SEO y riesgos técnicos de la aplicación.
agent: heavy
---

Realiza una auditoría completa de esta aplicación sin modificar código.

## Plan de operación

1. Lee `AGENTS.md`, la memoria de Obsidian del proyecto, `docs/agent.md` y el estado actual de Git.
2. Inspecciona arquitectura, rutas, APIs, seguridad, tests, build y riesgos técnicos. Reporta estos hallazgos directamente.
3. Delega una auditoría visual y de experiencia a `ux-review`.
4. Delega una auditoría de SEO técnico y contenido a `seo-review`.
5. Integra los resultados sin duplicar hallazgos.
6. Clasifica cada hallazgo como crítico, alto, medio o bajo, indicando archivo/línea, impacto, evidencia y corrección propuesta.
7. Cierra con un plan ordenado por fases: correcciones bloqueantes, mejoras de conversión, mejoras SEO y deuda técnica.

## Restricciones

- No edites archivos, no hagas commits y no despliegues.
- Si una verificación requiere producción, indica la URL y el comando o herramienta exactos.
- No conviertas opiniones visuales en defectos sin evidencia heurística o WCAG.
- Respeta el dominio y la marca actuales del proyecto.

## Formato final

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
