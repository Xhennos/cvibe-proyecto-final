# Proyecto Final — IA + multiagentes para acelerar el ciclo DevSoft

Tópicos Especiales II · U.T.P. – F.I.S.C. · 1GS-242 · II 2026 · Prof. Regis Rivera

**Proyecto:** CVibe (ATS CV Optimizer) — micro-SaaS que adapta un CV a cada vacante con IA generativa.
**Producción:** https://cvibe.online · **Este repositorio:** copia aislada para la entrega académica (modo demo local con solo `GEMINI_API_KEY`).

## Mapa de entregables

| Entregable | Dónde |
|---|---|
| Repositorio Git con ramas | `master` + ramas `docs/*`, `feat/*` (ver PRs) |
| Issues | GitHub Issues del repo |
| Commits identificables humano / agente | Commits de agente llevan prefijo `[agent]` y trailer `Co-authored-by: Antigravity Agent` — ver [agents.md](agents.md) |
| PRs | Abiertos por el agente, revisados y mergeados por el director (humano) |
| Pruebas automatizadas | [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) — lint + tests + build en Node 20 y 24 |
| Pruebas unitarias | `src/**/__tests__` (Vitest) — `pnpm test` |
| Historial de cambios | [CHANGELOG.md](../../CHANGELOG.md) + `git log` |
| Modelo de datos | [data-model.md](data-model.md) |
| Diagrama de arquitectura (original + final) | [architecture.md](architecture.md) |
| README | [README.md](../../README.md) |
| AI Development Log | [ai-log.md](ai-log.md) |
| Specs | [outcome](outcome.md) · [architecture](architecture.md) · [business-rules](business-rules.md) · [api](api.md) · [acceptance-criteria](acceptance-criteria.md) · [ai-log](ai-log.md) · [agents](agents.md) · specs por funcionalidad en [`docs/specs/`](../specs/) |

## Ejecutar en modo demo

```bash
pnpm install
cp .env.example .env.local   # completar GEMINI_API_KEY y USAGE_COOKIE_SECRET
pnpm dev                     # http://localhost:3000
pnpm check                   # lint + tests + build
```

Sin `DATABASE_URL`, Clerk ni Stripe: optimizar CV, scan, carta y PDF funcionan; login, compras, perfil guardado y matching vectorial quedan desactivados.
