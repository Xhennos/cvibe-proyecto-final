# 2026-10-02 — Vacantes: implementación visual Stitch

## Status

Implemented — aprobado por encargo explícito del usuario del 02-oct-2026 y gate automatizado completado. Referencia recuperada mediante MCP: `projects/7855381205074690861/screens/110b5cc868d144ed93fab88f3d4c5fab`, HTML y captura consultados. No se marca Verified: falta navegador y dispositivo físico.

## User Outcome

Explorar ofertas públicas reales de Panamá y comparar un CV pegado o extraído de PDF/DOCX con el catálogo de matching, sin presentar afinidad como garantía de contratación.

## Scope

- `/vacantes`, `VacantesClient.tsx` y CSS Module exclusivo. Catálogo público renderizado en servidor, metadata conservada.
- Hero, consola, tabs, resultados reales, grilla editorial de las primeras doce ofertas del catálogo, CTA y footer.
- Matching existente: POST `/api/match`, embeddings y coincidencia de habilidades; mismas acciones de detalle, optimización y seguimiento mediante `useKanban`.
- Extracción existente `CvUploadButton`: PDF/DOCX, máximo 10 MB, imports dinámicos. No OCR. Texto compartido entre pestañas.
- Vacantes actualmente no restaura ni guarda perfiles automáticamente. El optimizador sí guarda el perfil; indicar procesamiento remoto y eliminación del perfil guardado desde Cuenta sin añadir persistencia.

## Non-Goals

- No modificar APIs, auth, DB, precios, schemas, globals, SiteHeader ni componentes compartidos de CV o matching.
- No tocar cambios ajenos en Planes, Tablero u Ofertas; no vault, dependencias, servidor, navegador, subagentes, commit, push o deploy.
- No progreso simulado, datos inventados, categorías inferidas, indexación continua ni privacidad ficticia.

## Acceptance Criteria

- Tokens locales claros/oscuros de la referencia, esquinas rectas, máximo 1280 px, márgenes 16/24/32 px y jerarquía 32/40 (28/36 móvil).
- Consola antes del teaser sin hueco de altura completa; textarea de siete filas, contador real, extracción real y revisión del texto.
- Tabs con `tablist`, selección, paneles identificados y teclado flechas/Home/End; controles de al menos 44 px y focus visible.
- Estados inicial, carga indeterminada, error/reintento, extracción, resultados, guardado y vacío conservados; scores solo de la respuesta real.
- Grilla desktop con spans `[6,6,4,4,4,6,6,3,3,3,3,12]`, una columna móvil y dos tablet. Títulos/empresa/ubicación y enlaces del catálogo, sin slugs fijos.
- Responsive objetivo: 320, 390, 768, 1280 y 1440 px; wrapping y `min-width: 0`, reduced motion y contraste disabled.

## Verification

- QA navegador 07-oct: Edge a 320/390/768/1440 claro/oscuro, sin overflow; contador, texto conservado, tabs con teclado, input PDF/DOCX 10 MB y doce enlaces públicos comprobados. Ver `docs/design/2026-10-07-browser-qa.md`. Pendientes 1280, físico, archivo real y matching/resultados. Toggle flotante compartido superpone parte del texto en móvil; ajuste específico pendiente.

- `npm run check`: primera ejecución detenida en lint por texto JSX `// Registro de mercado`; corregido a expresión de cadena, sin modificar el texto visual. Único reintento justificado, ambos con timeout 180 s.
- Reintento completado: lint sin errores (warning preexistente `USER_AGENT`), 245 tests en 22 archivos y build TypeScript/Turbopack correcto con 214 páginas, incluyendo `/vacantes` estática. Vitest también avisa sobre configuración ESM/CommonJS futura; no se modifica configuración.
- Revisión estática de alcance, accesibilidad y preservación de handlers completada; `git diff --check` sin errores de whitespace.
- Navegador en 320/390/768/1280/1440 claro/oscuro: pendiente. El usuario pidió detener al agente de arranque; esta implementación se acotó a código y gate sin reiniciar el servidor ni ejecutar navegador.
- Teléfono físico: pendiente, incluyendo teclado, extracción/carga, objetivos táctiles y navegación.
- API y contratos sin cambios; no requiere actualizar documentación API.

## Decision Record

La referencia aprobada gobierna los tokens únicamente en esta ruta. No se crea un sistema global ni se cambia arquitectura de producto; no requiere ADR adicional. La memoria compartida queda a cargo del agente principal.
