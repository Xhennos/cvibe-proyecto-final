# 2026-10-07 — QA de navegador del rediseño Stitch

## Alcance y ejecución

- Agente `general`: Edge real sobre el build de producción local aprobado, en una ejecución finita con servidor y navegador supervisados.
- Servidor listo en 839 ms; primer GET `/guia` HTTP 200 en 988 ms.
- Rutas `/tablero`, `/planes`, `/vacantes`, `/guia`: 320, 390, 768 y 1440 px, claro y oscuro (32 combinaciones).
- Capturas locales inspeccionadas y contrastadas con las cuatro referencias recuperadas por MCP Stitch. La composición principal corresponde a las referencias con las adaptaciones documentadas de datos y acciones reales.
- Procesos propios cerrados en `finally`; no quedó un servidor persistente. No se ejecutó compra ni matching remoto.

## Evidencia

Directorio temporal: `C:\Users\Xhennos\AppData\Local\Temp\opencode\cvibe-qa-3114-1791391345329\`.

- `report.json`, `server.stdout.log`, `server.stderr.log`.
- Capturas `planes-1440-dark.png`, `planes-390-light.png`, `vacantes-1440-dark.png`, `vacantes-390-light.png`, `guia-1440-dark.png`, `guia-390-light.png`, `tablero-1440-dark.png`, `tablero-1440-dark-populated.png`, `tablero-390-light.png`.
- Referencias `reference-planes.png`, `reference-vacantes.png`, `reference-guia.png`, `reference-tablero.png`.

## Comprobaciones completadas

- Sin desborde horizontal de página en las 32 combinaciones. La tabla de Planes conserva desplazamiento interno.
- Un único h1 en cada ruta.
- Planes: tres tarjetas alineadas en escritorio, radios 0 px, sombras none, superficies oscuras correctas, botones de 48 px. FAQ abre y enlaces del footer reales con targets de 44 px.
- Vacantes: contador real, búsqueda deshabilitada para texto corto, ArrowRight selecciona/enfoca upload, PDF/DOCX y límite 10 MB, texto conservado entre tabs y doce enlaces públicos.
- Guías: filtros 8/1/2/4/1, aria-pressed y anuncio de conteo; Todos restablece ocho.
- Tablero con registros sintéticos en perfil temporal: foco inicial en Empresa, Escape cierra y devuelve foco, validación de formulario vacío, alta, avance a CV Optimizado, notas al salir del campo, persistencia tras recarga, movimiento a Entrevista y eliminación. Contadores correctos, una columna móvil/tablet y cinco desktop.

## Hallazgos y verificación pendiente

- Clerk rechaza localhost con claves de producción: `Production Keys are only allowed for domain "cvibe.online"`. Autenticación pendiente; no impidió las interacciones locales comprobadas.
- Estado/saldo de Planes capturado como consultando/cargando; compra y saldo real no verificados. No se determinó que fuera un estado permanente.
- Script de Analytics devuelve 404 local. Sin excepciones JS de aplicación detectadas; errores capturados corresponden a Clerk.
- Observación menor: toggle flotante compartido de tema superpone parte del texto informativo de Vacantes en móvil. Pendiente ajuste específico.
- Pendientes: 1280 px, teléfono físico, extracción efectiva de archivo, matching/resultados, checkout, drag-and-drop, score ATS, vaciado confirmado y selector móvil interactivo.
- Las specs conservan estado Implemented, sin afirmar verificación completa de las capacidades anteriores.

## Gate automático

`npm run check` aprobado sobre el código actual: lint sin errores, 245 pruebas en 22 archivos, TypeScript y build con 214 páginas. No se repitió el gate durante este QA porque no hubo cambios de código posteriores.
