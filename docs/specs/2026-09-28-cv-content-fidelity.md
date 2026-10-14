# 2026-09-28 — Fidelidad de contenido en CV, preview y PDF

## Status

Implemented

## User Outcome

La persona recibe un CV ATS en un formato claro que conserva el contenido confirmado de su documento: cabecera, contacto, educación, habilidades, idiomas, proyectos, certificaciones, fechas, enlaces y experiencias. El preview y el PDF muestran la misma versión del resultado.

## Scope

- Capturar una instantánea normalizada del CV enviado a `/api/optimize` y vincular el resultado a ella.
- Separar los datos fuente de las propuestas optimizadas por IA.
- Crear un modelo documental determinista que preserve las secciones fuente en orden y permita aplicar solo propuestas respaldadas tras confirmación explícita de la persona.
- Renderizar preview y PDF desde el mismo modelo documental.
- Conservar campos y líneas que no puedan asociarse a una propuesta; marcar la ambigüedad en vez de inventar o descartar contenido.
- Añadir fixtures anonimizados y pruebas de conservación, paridad y cambios sin respaldo.
- Afecta `src/lib/cvProfile.ts`, `src/lib/types.ts`, `src/lib/prompt.ts`, `src/lib/gemini.ts`, `/api/optimize`, `HomeClient`, `CvPreview`, `CvPdf`, `PdfButton` y sus pruebas.

## Real Behavior and Claims

- El objetivo es fidelidad de contenido confirmado en un formato ATS nuevo, no reproducir visualmente el PDF original.
- PDFs escaneados, dos columnas, tablas o extracción ambigua pueden requerir aviso y revisión; no se reconstruyen relaciones ni datos mediante IA.
- Los años estimados por el parser son derivados y no sustituyen fechas fuente.
- La IA sigue proponiendo redacción; no es fuente de verdad para contacto, empresas, fechas, tecnologías o logros.

## Non-Goals

- OCR, reproducción del diseño original, edición WYSIWYG, importación DOCX adicional o nuevos proveedores.
- Inferir o completar campos faltantes, ordenar cronologías ambiguas o inventar información.
- Cambiar precios, créditos, autenticación, almacenamiento de perfil o el request actual de optimización.

## Acceptance Criteria

- Editar el CV después de optimizar no cambia el preview/PDF de un resultado existente; el resultado usa su instantánea o se invalida visiblemente.
- Cabecera, contacto, educación, habilidades, idiomas, proyectos, certificaciones, enlaces, fechas y líneas fuente se conservan en el modelo documental cuando la extracción los entrega.
- Una propuesta optimizada sin correspondencia con el contenido fuente no reemplaza ni borra el original.
- La persona puede confirmar o retirar una propuesta con correspondencia única; la confirmación declara que revisó sus hechos y no equivale a verificación automática de la IA.
- Preview y PDF se construyen desde el mismo documento ensamblado y conservan secciones, orden, texto y fechas equivalentes.
- El sistema avisa de extracción insuficiente o ambigua, sin afirmar que el PDF es fiel al archivo original.
- Los estados vacío, carga, éxito, error e indisponibilidad de PDF mantienen foco, mensajes y controles coherentes a 320 px, 390 px y escritorio.
- El resultado no introduce datos no presentes en la fuente confirmada.

## Verification

- Fixtures sintéticos sin PII: una columna, dos columnas, PDF ruidoso, PDF imagen, CV multilingüe, secciones incompletas, fechas y cifras legítimas.
- Pruebas unitarias del parser y ensamblador: no pérdida, no duplicación, orden, instantánea estable, propuestas sin respaldo y campos vacíos.
- Prueba local de extracción y paridad de texto entre preview/PDF para documentos de varias páginas.
- `npm run check` y revisión manual de estados vacío, carga, error, éxito y PDF bloqueado.
- Validación física de carga y descarga de PDF en teléfono.
- Actualizar `03-API.md` si el modelo documental se expone como un campo nuevo de respuesta; crear ADR antes de adoptar el modelo transversal.

### Evidencia de producción — 07-oct-2026

- Un envío con CV/vacante ficticios devolvió200en8,423s y preview completa; no añadió idiomas, títulos, empleadores ni tecnologías ajenos.
- Única propuesta rechazada por no corresponder a una línea completa; preview idéntica a la fuente. Confirma salvaguarda negativa, no adaptación positiva ni aplicabilidad general.
- En la prueba de producción el PDF no se descargó. Mejora posterior `2026-10-07-applicable-cv-tailoring.md` aprobada e Implemented: fixture inline, confirmación/retirada y PDFs reales locales verificados con gate307pruebas/214páginas, incluido extremo de palabras/URLs sin pérdida. Descarga web/interacción/teléfono pendientes; no marcar Verified ni afirmar publicación.

## Decision Record

ADR-058. El contrato HTTP de `/api/optimize` se mantuvo estable; la instantánea y el documento ensamblado viven en el cliente. Pendiente de validación visual y física antes de marcar esta spec como Verified.
