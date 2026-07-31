<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# ATS CV Optimizer — Memoria del proyecto

## Índice de contexto (leer primero)

La memoria persistente del proyecto vive en el vault de Obsidian del usuario:

`C:\Users\Xhennos\OneDrive\Documentos\Obsidian Vault\Proyectos\ATS-CV-Optimizer\00-Index.md`

Notas enlazadas desde ese índice (este es el archivo de Windows; si la ruta cambia, pedir al usuario la ubicación actual del vault):

- `01-Contexto.md` — visión, estado, decisiones clave, comandos, mapa de archivos
- `02-Decisiones.md` — registro ADR (por qué de cada decisión)
- `03-API.md` — contratos de `POST /api/optimize` y `POST /api/fetch-job`
- `04-Pendientes.md` — backlog vivo (regenerar API key, tests, SEO Fase 2, commit)
- `05-Sesiones/` — diario de sesiones cronológico

## Reglas de memoria para agentes

1. Al iniciar una sesión de trabajo sobre este repo, leer `00-Index.md` (y `01-Contexto.md`) antes de escribir código.
2. Al terminar la sesión, actualizar `05-Sesiones/<fecha>.md` con la plantilla `Templates/Sesion.md` y ajustar `04-Pendientes.md`.
3. Toda decisión relevante se registra en `02-Decisiones.md` (plantilla `Templates/Decision.md`).
4. Cambios en endpoints se reflejan en `03-API.md` el mismo día.

## Docs fuente (dentro del repo)

- `docs/agent.md` — spec del agente de IA (prompts, schema JSON, reglas, edge cases)
- `docs/Proyecto_CV_AI_Roadmap_V2_SEO.md` — roadmap maestro de 4 fases

## Seguridad

- La API key de Gemini vive SOLO en `.env.local` (gitignored). Nunca loguear ni hardcodear.
- Logs sin PII: solo `[optimize] score=X changelog=Y` y `[fetch-job] chars=N`.
