# 2026-09-29 — Consistencia entre coincidencias y detalle de ofertas

## Status

Implemented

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

## Decision Record

No requiere ADR: alinea dos réplicas existentes de la misma fuente sin cambiar producto, contrato ni proveedor. Pendiente de publicar y ejecutar el workflow Scrape para retirar los registros históricos de Neon y verificar el slug reportado en producción.
