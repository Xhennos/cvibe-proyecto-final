# 2026-09-30 — Vacantes sin hueco vacío antes del catálogo

## Status

Implemented (1-oct-2026) — corrección solicitada por el usuario aplicada localmente; queda comprobación física móvil y revisión tras publicar antes de Verified.

## User Outcome

Sin CV ni resultados, la persona ve el formulario y, a continuación, las ofertas públicas disponibles sin un tramo de pantalla vacío entre ambos.

## Scope

- `/vacantes`: eliminar la altura mínima forzada del contenedor del buscador y reducir la separación vertical antes del listado público que ya existe.
- Mantener header, modos pegar/subir PDF, búsqueda, estados, las doce ofertas públicas del teaser y enlaces originales.
- Preservar el comportamiento en ambos temas y tamaños móvil/escritorio sin mostrar resultados de matching no calculados.

## Non-Goals

- No integrar aún el CV guardado, filtros, ranking completo ni otros portales de la spec regional Draft.
- No cambiar contratos API, Neon, scraping, SEO, planes o persistencia.

## Acceptance Criteria

- El espacio bajo el formulario en estado inicial responde al contenido real; la sección «Ofertas de empleo activas en Panamá» sigue visible justo después con separación intencional, no al término de un `min-height: 100vh` artificial.
- Los doce enlaces siguen apuntando a fichas existentes y el CTA de optimización conserva su destino.
- No se produce desbordamiento horizontal a 320/390 px; escritorio y móvil mantienen accesibilidad/contraste de ambos temas.

## Verification

- `npm run check`; revisar HTML y capturas locales a 1440/390/320 px, claro/oscuro si se dispone de navegador.
- Comprobar que teaser y formulario son accesibles sin CV, que no se envía `/api/match` automáticamente y que las ofertas enlazan a fichas.
- [x] `npm run check` 1-oct: 245 tests y build 214 páginas, lint sin errores con warning preexistente.
- [x] Capturas Edge/CDP de `/vacantes` en 390 claro y 1440 oscuro: teaser público aparece inmediatamente tras formulario, a y≈828 y y≈781 respectivamente en viewport, sin la altura mínima artificial. A 390 px `scrollWidth=innerWidth=390`; el HTML sigue mostrando la sección pública y los doce links siguen derivando de `getAllOfertas().slice(0, 12)` (mismo conjunto de slugs que `generateStaticParams`).
- [ ] Comprobar visualmente a 320 px y ambos temas en teléfono físico, más interacción real de upload/búsqueda; no se hizo deploy ni prueba de producción de esta composición.

## Decision Record

Sin ADR adicional: corrección de composición de una ruta existente, sin cambio de datos ni contratos.
