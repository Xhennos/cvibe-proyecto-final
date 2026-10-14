# 2026-09-29 — Homogeneidad visual Stitch ↔ CVibe

## Status

Superseded (30-sep-2026) — alcance histórico aprobado para Stitch; el usuario trasladó el diseño a Figma. No autoriza nuevas pantallas ni implementación. Ver ADR-059; una nueva spec deberá definir el alcance vigente.

## User Outcome

Las referencias de Stitch representan fielmente la interfaz actual de CVibe y comparten una identidad visual coherente entre rutas, dispositivos y temas.

## Scope

- Fuente de verdad visual y funcional: implementación actual del repo, especialmente `src/app/globals.css`, `SiteHeader`, Home, Vacantes, Postulaciones, Planes y Cuenta.
- Dirección visual exacta de referencia, confirmada por el usuario: pantalla Stitch `0e1cc016025b414392d365c0a7c904e1` («Buscar Vacantes — Desktop Dark Mode»). Usar su tratamiento compositivo denso: canvas negro, tipografía blanca, superficies y reglas grises, CTA rojos, verde en indicadores positivos, consola de trabajo y tarjetas de resultados rectas.
- Auditar las pantallas visibles de producto del proyecto Stitch `11530830723190377613`; conservar el logo como asset y separar/ignorar conceptos obsoletos o pantallas ocultas no vigentes.
- Definir un sistema visual único basado en la referencia aprobada: dark Swiss como identidad dominante, Inter, negro/blanco, rojo solo en texto corto con significado, verde solo para estados positivos reales; replicar jerarquía, densidad, paneles planos y bordes de `0e1cc…`. Prohibido aplicar overlays, filtros, tintes o rellenos rojos a superficies. Mantener light mode como inversión semántica coherente y preservar contenido/navegación reales.
- Rediseñar o generar referencias coherentes por ruta solo con copy, estados, datos, acciones y enlaces existentes; identificar claramente ejemplos cuando se usen.
- Revisar el detalle `/ofertas/[slug]` como una de las pantallas, respetando su spec específica y el texto original de la fuente.

## Non-Goals

- Cambiar componentes, comportamiento, rutas, APIs, persistencia, autenticación, pagos ni datos del producto.
- Importar HTML/CSS de Stitch directamente al repo.
- Crear features, métricas, créditos visibles, estados de cuenta, cifras, filtros o datos de oferta que la implementación no proporcione.
- Aplicar el sistema visual al asset del logo.

## Acceptance Criteria

- Todas las pantallas seleccionadas emplean tokens de color, tipografía, navegación, controles, bordes, radios y espaciado consistentes entre sí y con la referencia `0e1cc…`.
- Variantes light/dark y desktop/mobile mantienen la misma composición y jerarquía, con reflujo responsivo y sin scroll horizontal a 320/390 px.
- Copy, datos, estados y acciones corresponden a componentes/código vigentes; se excluye contenido inventado o capacidades de la lista Non-Goals.
- Los cambios de Stitch se verifican en el tablero del proyecto tras refrescar; documentar los IDs visibles y coordenadas.
- No se altera ni integra código de la app sin una spec de implementación aprobada aparte.

## Verification

- Comparación visual contra `globals.css`, `SiteHeader.tsx` y las rutas/componentes fuente actuales.
- Inspección de los screenshots y HTML generados; contraste, reflujo 320/390 y existencia real de contenido/acciones.
- Verificación en Stitch mediante `get_project`/`list_screens` después de refrescar y confirmación visual del usuario en el tablero.
- [x] Primera pasada visual desde DESIGN.md (`assets/fbd8da4747a14ea6aab0e300e15e64c7`) aplicada a 22 pantallas visibles Desktop/Mobile, Light/Dark.
- [x] Usuario escogió inicialmente `1324bdc0539f4961815a44f0004df507` como referencia cromática y precisó `0e1cc016025b414392d365c0a7c904e1` como referencia compositiva.
- [x] Se aplicó `CVibe Signal Swiss — Visual Master` (`assets/f5a56a87ee084372a894f2ca9b234812`) con negro/blanco, verde para estados positivos y rojo únicamente textual.
- [ ] Primera ruta Home en revisión. Candidato `efca39aa695f437eb82c1125b41aa325` (instancia visible cerca de x=64) tiene el canvas dark neutral y consola limpia, pero conserva tres tarjetas genéricas/footer no respaldados. Una pasada de eliminación agotó el timeout; no confirmada. Hay otro borrador Home duplicado `f36ac4ad2d9742a5a2a1b18e1c286c8e` cerca de x=1408. Limpiar/revisar en el tablero y obtener aprobación del usuario antes de continuar con Vacantes u otras rutas.
- [ ] Auditoría de fidelity de screenshots/HTML: la generación textual del lote aún describió información de muestra y elementos no presentes en el producto (p. ej. ejemplo de CV/empresa, contador de uso, footer/enlaces); revisar visualmente y corregir antes de aprobar/integrar referencias.
- [ ] Confirmación visual del usuario tras refrescar el tablero y validar 320/390 px.
- [ ] Alternativa Home `c44c2537e1934721952af81102baaf2e` se recupera por `get_screen`, pero aún no aparece en `list_screens`/instancias; salida con Greenhouse/Workday y footer no respaldados. No aprobar hasta limpiar y confirmar asociación al tablero.
- [ ] Variante Home `57ba4c4308c34d8889abbd78ba798a65` añade la marca verde solicitada, pero repite la navegación y conserva contenido/links de pie no reales; tampoco aparece aún en `list_screens`/instancias. No aprobar ni avanzar de ruta hasta tener una sola pantalla veraz y visible.
- Sin cambios de código de producto; `npm run check` no aplica.

## Decision Record

No requiere ADR si se limita a referencias de diseño en Stitch. Toda implementación posterior requiere alcance y spec de implementación aprobados.
