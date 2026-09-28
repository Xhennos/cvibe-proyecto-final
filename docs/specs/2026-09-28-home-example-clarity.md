# 2026-09-28 — Ejemplo de Home sin consumo implícito

## Status

Implemented — verification pending

## User Outcome

La persona puede cargar datos de ejemplo para entender el producto sin gastar una optimización o análisis; la única acción que consume uso es el CTA explícito de IA.

## Scope

- `/`: cambiar los disparadores «Ejemplo» y «Probar con un ejemplo» por un copy que indica que solo carga datos.
- Separar la carga de `SAMPLE_CV`/`SAMPLE_JOB` de `handleOptimize` y `handleScan`.
- Después de cargar un ejemplo, mantener el modo actual y habilitar el CTA correspondiente; la persona decide cuándo ejecutar la acción.
- Actualizar cualquier texto de ayuda que sugiera que el ejemplo ya generó un resultado.

## Non-Goals

- Cambiar el límite freemium, créditos, rate limits, modelos o el resultado de optimización/análisis.
- Crear una simulación de resultado, un modo demo independiente o datos persistentes.
- Cambiar las entradas manuales de CV, PDF/DOCX, URL o vacante.

## Acceptance Criteria

- Pulsar cualquier disparador de ejemplo no hace solicitudes a `/api/optimize` ni `/api/scan`.
- En modo optimizar, carga CV y vacante de ejemplo; en modo análisis, carga solo el CV y limpia la vacante previa.
- El CTA muestra «Optimizar mi CV» o «Analizar mi CV» y queda habilitado tras cargar el ejemplo.
- El copy indica «Cargar ejemplo» o equivalente, sin prometer un resultado ya calculado.
- Teclado, lector de pantalla y móvil conservan el acceso a los disparadores y al CTA.

## Verification

- Prueba de componente o de interacción que confirma cero `fetch` al cargar ejemplo y una llamada solo tras el CTA.
- `npm run check`.
- Revisión en escritorio y móvil 320/375/390 px, incluido el estado de ambos modos.

## Decision Record

Pendiente de aprobación. No requiere ADR si se aprueba como corrección de claridad de una interacción existente.
