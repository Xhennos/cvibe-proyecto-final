# 2026-09-29 — Consistencia entre coincidencias y detalle de ofertas

## Status

Verified (30-sep-2026) — catálogo publicado sincronizado con la muestra de coincidencias; repetir tras futuras ingestas automáticas.

## User Outcome

Cada oferta devuelta por la búsqueda de coincidencias abre su detalle público. La persona no recibe resultados obsoletos que terminan en una página 404.

## Scope

- Mantener Neon sincronizado con el conjunto activo de `data/ofertas.json` al terminar una ingesta correcta.
- Eliminar de Neon las ofertas que ya no figuran en el JSON activo antes de que `/api/match` pueda devolverlas.
- Conservar el contrato actual de `POST /api/match` y la generación estática de `/ofertas/[slug]`.
- Añadir pruebas deterministas de la sincronización de IDs activos y de que una coincidencia no puede referir a un slug ausente del catálogo.

## Non-Goals

- Consultar Neon desde páginas públicas, crear detalle dinámico, cambiar SEO/SSG, añadir borrado manual o recuperar ofertas expiradas.
- Cambiar el scraping, los criterios de expiración, el ranking de afinidad o el formato HTTP de `/api/match`.

## Acceptance Criteria

- Tras un scrape y embed correctos, Neon contiene solo IDs presentes en `data/ofertas.json`.
- Una oferta que ya no pertenece al catálogo activo deja de aparecer en `/api/match`.
- Cada slug enviado en una respuesta de match existe en el JSON que genera `/ofertas/[slug]`.
- Si falla el scrape o el embed, el workflow no elimina datos de Neon ni publica un JSON parcial.
- El detalle individual conserva sus estados actuales; este cambio evita el 404 causado por una coincidencia obsoleta.

## Verification

- Pruebas unitarias para conjuntos de IDs activos, vacíos y desactualizados.
- Ejecución controlada del script de embed contra una base de prueba o consultas simuladas, sin secretos ni producción.
- `npm run check`.
- Tras deploy, probar una coincidencia y abrir cada detalle devuelto, además del slug reportado `ing-de-desarrollo-de-software-con-experiencia-2c721722` que hoy devuelve 404 por desincronización histórica.
- [x] Producción 30-sep-2026: antes de publicar, `POST /api/match` 200 con diez ofertas; nueve fichas 200 y `analista-de-datos-ventas-569f53f2` 404 ante sitemap antiguo de 527. Catálogo GitHub generado el 30-sep: 178 ofertas; workflow Scrape `36700566182` completó Embed (178 filas, tres expiradas eliminadas).
- [x] Publicado desde worktree limpio del commit `3be4324` en deployment `dpl_H56EVtDWHC6wjmmMufey1posBVk4` (`ats-cv-optimizer-isrv-i837erhzh-xhennos-projects.vercel.app`), Ready. `cvibe.online` y `www.cvibe.online` reasignados explícitamente. Check en ese commit: 245 tests y build de 214 páginas (178 fichas), 0 errores de lint.
- [x] Después de publicar: sitemap público 200 con 178 ofertas; `/ofertas/analista-de-datos-ventas-569f53f2` 200; `POST /api/match` 200 con diez slugs y cada uno aparece en sitemap y abre ficha 200. `www.cvibe.online/` responde 200. El slug histórico `ing-de-desarrollo-de-software-con-experiencia-2c721722` no figura en el catálogo vigente: su ficha 404 es correcta; no apareció en la muestra de match antes del deploy. Esta prueba es una muestra de diez ofertas, no una garantía de coherencia frente a scrapes futuros.
- [ ] Seguimiento de infraestructura separado: comprobar que cada nuevo scrape que actualiza Neon también publica una versión estática del mismo catálogo; en esta ocasión el sitemap quedó antiguo hasta el deploy manual. No cambia el contrato HTTP ni invalida la verificación del snapshot actual.

## Decision Record

No requiere ADR: alinea dos réplicas existentes de la misma fuente sin cambiar producto, contrato ni proveedor. El workflow Scrape/Embed y el despliegue del catálogo están verificados para el snapshot del 30-sep; automatizar su coordinación requiere una decisión y alcance separados.
