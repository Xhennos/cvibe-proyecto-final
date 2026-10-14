# 2026-09-29 — Sistema visual y componentes CVibe

## Status

Superseded (30-sep-2026) — autorización histórica de referencias en Stitch; el usuario trasladó el diseño a Figma. No autoriza continuar generando allí ni implica aprobación visual de las láminas. Ver ADR-059; el sistema futuro requiere alcance vigente aprobado.

## User Outcome

Contar con una referencia visual única y verificable para todas las futuras pantallas de CVibe, con componentes legibles y consistentes entre dispositivos y temas.

## Scope

- Proyecto Stitch existente `11530830723190377613`, sin instancias visibles al iniciar esta entrega.
- Fuente de diseño: `docs/design/DESIGN.md`, «CVibe — Swiss Product».
- Crear y vincular un único sistema nuevo, con paleta semántica neutral dark/light, Inter, mono puntual, geometría recta y CTA neutro.
- Lámina desktop dark inicial y variantes desktop light/mobile dark/mobile light, usando explícitamente el mismo sistema.
- Contenido: paleta, tipografía, navegación, botones, inputs, selector de modos, carga de CV, tarjeta de vacante y feedback inicial/carga/vacío/éxito/error/restricción.
- Muestras de ofertas, contadores o estados deben estar rotuladas «Ejemplo visual»; no representar capacidades, cifras o telemetría como datos reales.
- Navegación de ejemplo usa destinos actuales; separación de Home y `/optimizar` sigue pendiente de aprobación en la spec de arquitectura.

## Non-Goals

- No diseñar Home ni otras páginas completas en esta entrega.
- No modificar código de producto, rutas, API, persistencia, Clerk, Stripe ni catálogo.
- No aplicar sistemas anteriores, generar duplicados por timeout ni dar referencias por aprobadas sin revisión.

## Acceptance Criteria

- Sistema nuevo único, explícitamente vinculado a sus láminas.
- Fondos neutros sin velo rojo, filtros, degradados, glow o sombras de color.
- Rojo textual discreto, verde solo en estados positivos rotulados; selección y CTA principal neutrales.
- Inter para lectura/UI, JetBrains Mono solo en cifras/metadatos; texto/input 16 px, metadatos 14 px.
- Geometría recta 0 px en paneles, botones e inputs, aunque la herramienta use un enum de roundness sin cero; DESIGN.md prevalece.
- Controles con etiquetas, variantes primary/secondary/tertiary/destructive/disabled/loading y foco visible.
- Estados de formulario default/focus/error y estados de módulos empty/loading/success/error/locked representados con texto explícito.
- Móvil a 390 px, reflujo previsto a 320/375 px sin scroll horizontal de página; desktop 1440 px.
- Paridad móvil solicitada explícitamente por el usuario: dark y light comparten orden de secciones, contenido de muestra, navegación, estructura de paneles, padding, tipografía, dimensiones de controles y preview; solo varían tokens de tema. Referencia compositiva para corregir la Light visible `d2630abf…`: Dark nativa `a4123223…`.
- Tokens con contraste AA; revisar pares reales y reconocimiento de controles, no solo la paleta.
- Instancias confirmadas en el tablero después de generar. Inspeccionar screenshots y HTML antes de presentar la entrega.

## Verification

- [x] Alcance de sistema/componentes solicitado explícitamente por el usuario.
- [x] Contrastes principales de tokens calculados en `docs/design/DESIGN.md`.
- [x] Sistema creado y vinculado: `assets/2008057244117875013`; instancia de sistema confirmada en `get_project`.
- [x] Cuatro candidatas recuperables generadas (desktop dark/light y mobile dark/light); inventario en `docs/design/STITCH-REFERENCES.md`.
- [x] Inspección inicial de screenshots/HTML y pasada de corrección de contenido/legibilidad.
- [x] Mobile Dark final aparece en `list_screens` como MOBILE tras la consulta final.
- [x] Candidata Light de paridad `afdba161…` y Dark `a4123223…` confirmadas como MOBILE/780 px físicos en `list_screens`.
- [x] Comparación inicial de composición: seis paneles, estructura de main/header/nav/footer, rejilla de swatches y escala/control/preview alineados en la Light de paridad.
- [ ] Confirmar en UI los últimos ajustes DOM de `afdba161…` y aprobación visual del par dark/light; no se afirma paridad píxel a píxel.
- [ ] Cerrar QA de divisor dark, tipografía/mono, enlaces móviles, bordes y reflujo. Última edición móvil terminó en timeout; no se afirma aplicación.
- [ ] Confirmar en UI las operaciones DOM devueltas para Desktop Light; HTML descargable aún refleja la versión anterior.
- [ ] Revisión y aprobación visual del usuario antes de Home.
- Sin código de app en esta entrega: `npm run check` y pruebas de teléfono físico corresponden a la futura integración; no afirmar validación interactiva desde screenshots.

## Decision Record

Registrar el sistema y referencias generadas en el diario y backlog. La futura aprobación final de tokens para implementación y de arquitectura de rutas requiere su decisión documentada.

El alcance está aprobado; esta spec todavía no pasa a Implemented/Verified porque quedan sincronización de instancias, correcciones y aprobación visual pendientes.
