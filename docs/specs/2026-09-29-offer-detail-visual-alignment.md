# 2026-09-29 — Alinear la ficha de oferta con el diseño de CVibe

## Status

Implemented (1-oct-2026) — corrección aprobada por el usuario y aplicada localmente a `/ofertas/[slug]`; pendiente de comprobación física en teléfono y revisión tras publicar, por lo que no es Verified.

## User Outcome

La persona puede leer una oferta individual sin texto comprimido, espacio vacío excesivo ni desborde horizontal, y usar las acciones reales para abrir la fuente, optimizar su CV o guardarla en el tablero.

## Scope

- Alinear **solo las fichas individuales** `/ofertas/[slug]` con el sistema que ya usan Home y Vacantes: shell de ancho completo para `SiteHeader`, contenido centrado bajo él, tokens `ui-*`, tipografía Inter para lectura, superficies planas, divisores y acento coherentes en ambos temas.
- Reducir el espacio vacío del hero; ubicar la descripción de la oferta en un ancho de lectura razonable bajo el encabezado, no en la columna lateral de tres columnas que hoy la comprime. Permitir texto largo sin desborde; conservar el texto fuente, sin inventar párrafos o requisitos.
- Reorganizar empresa, requisitos reales, CTA y «Más vacantes en Panamá» con jerarquía, espaciado y componentes coherentes con las otras páginas. Cuando una oferta solo tenga un requisito, no mostrarlo como una barra arbitraria de media cuadrícula.
- Corregir afirmaciones categóricas no verificables como «un ATS lo descarta antes de que un humano lo lea»; presentar la optimización como ayuda para revisar y adaptar el CV, no garantía de descarte/entrevista.
- Conservar JSON-LD, metadata, SSG, fuente original, perfil de empresa, requisitos, optimización precargada y guardado local en tablero.
- Eliminar el desborde horizontal reportado a 390 px, comprobar 320/375/390 y escritorio.

## Non-Goals

- Crear `/ofertas` como listado (esa ruta no existe y responde 404), cambiar scraping, datos de Neon, match, catálogo de Vacantes, contratos API o SEO de datos estructurados; estos últimos tienen pendiente propio.
- Inventar resumen editorial, filtros, salarios, métricas, historial, sincronización o acciones de postulación.

## Acceptance Criteria

- `SiteHeader` ocupa el viewport como en `/vacantes` y no queda encerrado en el contenedor de la ficha. La sección principal comparte alineación, tokens, escalas tipográficas y tratamiento de botones con el producto vigente.
- Escritorio usa una jerarquía legible sin columna de descripción estrecha ni espacio vacío injustificado; descripción y metadatos refluían aunque título/empresa/resumen sean largos.
- Móvil a 320 px y 390 px no tiene scroll horizontal, texto cortado ni acciones fuera de viewport.
- La descripción conserva exactamente el texto extraído y se presenta con encabezado, ancho de lectura adecuado y separaciones visuales honestas; no inventar subtítulos ni interpretar campos ausentes.
- Metadatos solo muestran campos disponibles; los requisitos y enlaces conservan sus destinos reales.
- Acciones "Ver oferta original", "Optimiza tu CV para esta vacante" y "Guardar en postulaciones" siguen operativas, accesibles por teclado y con foco visible.
- Tema claro y oscuro usan los tokens existentes y conservan contraste suficiente. Ninguna CTA o lista exige leer texto minúsculo, depende de hover para entenderse o parece tener una acción ficticia.

## Verification

- Pruebas de build/SSG y `npm run check`.
- Capturas de preview para la oferta larga reportada `desarrollador-de-software-senior-net-01da3407`, la ficha de `operario-eventual-con-experiencia-en-limpieza-9b494228` mostrada por el usuario y una oferta con datos escasos, a 1440, 390 y 320 px, en ambos temas.
- Comprobación física en teléfono de lectura, enlaces, guardado y CTA de optimización.
- Comparar visualmente header, botones, tipografía y ancho con Home/Vacantes vigentes; no usar HTML ni aprobaciones históricas de Stitch como fuente de verdad.
- [x] `npm run check` 1-oct: lint sin errores (un warning preexistente), 245 tests, build Next 16.2.12 exitoso con 178 fichas/214 páginas.
- [x] Edge/CDP local para `operario-eventual-con-experiencia-en-limpieza-9b494228`: 320 claro, 390 claro/oscuro y 1440 claro/oscuro; ancho de documento igual al viewport móvil (320/390), header ancho completo y descripción en panel de 288/358 px, no en columna estrecha. Capturas inspeccionadas; no hay scroll horizontal medido. HTTP 200 y CTA presente en HTML.
- [x] `SiteHeader` permanece global, ahora con «Buscar vacantes» activo en el detalle. Link de prefill conserva `/?oferta=<slug>` y el guardado conserva `SaveOfferButton`; JSON-LD/metadata y SSG sin cambios.
- [ ] Comprobar oferta larga y oferta con campos escasos a 320/390/1440 en ambos temas; teléfono físico con menú, CTA externo, prefill, guardado y scroll. No se hizo deploy ni validación en producción de la nueva composición.

## Decision Record

No requiere ADR: es una migración visual de una ruta aislada, sin alterar contratos ni datos.
