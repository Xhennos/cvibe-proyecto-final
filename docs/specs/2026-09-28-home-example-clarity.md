# 2026-09-28 — Ejemplo de Home sin consumo implícito

## Status

Verified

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

- Revisión de interacción completada: cargar ejemplo solo rellena los campos; el CTA conserva la ejecución explícita.
- `npm run check` correcto: 170 tests y build de 469 páginas.
- Validación en escritorio y teléfono físico completada por el usuario en ambos modos.

## Decision Record

ADR-057. Aprobada como corrección de claridad de una interacción existente; no requiere ADR adicional.
