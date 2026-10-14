# 2026-10-07 — Adaptación aplicable del CV sin perder fidelidad

## Status

Implemented — aprobación del usuario el07-oct-2026; Core/UI/PDF implementados y revisados. Gatefresco08oct396pruebas/214páginasPASS incluye correccionescuentasdeotraspec. EntregaPDFsintéticadesktopyaPASS;matrixactual6casos/36estados/24previewsconfirmaciónretiradaEnterSpaceconservaciónPASS,pero6observacionesfoco noacreditado(4probablemente medición/2inconclusas) impidenPASSintegral. PDFextremoNodeverificado. Evidenciafocus sincronizada, lector real/teléfono pendientes; noVerifiedintegral ni publicado. No precios/cargos autorizados.

## User Outcome

La persona puede revisar y aplicar reformulaciones útiles para una oferta cuando corresponden de forma única a contenido real de su CV. Si no hay cambios seguros, entiende que obtuvo análisis y no una versión adaptada; el contenido original permanece intacto.

## Evidence

- Prueba de producción 07-oct con un CV y una vacante ficticios: `/api/optimize`200 en8,423s, score85, una propuesta y una brecha, cupo5→4.
- La propuesta no coincidió con una línea completa del CV; la UI la rechazó y la preview quedó idéntica al original. Esta salvaguarda cumple la spec de fidelidad; no demuestra un defecto general del optimizador.
- Causa localizada en la representación: fuente inline de una línea clasificada como header protegido, sin unidades elegibles compartidas para la oración de funciones. No se conoce el JSON literal de la respuesta histórica ni se garantiza una propuesta aplicable en toda ejecución de IA.
- La prueba de producción no descargó PDF ni realizó pagos; la implementación local posterior sí generó y abrió archivos PDF reales, sin desplegar ni repetir IA de producción.

## Scope

- Investigar la correspondencia fuente→propuesta en `/` y `/api/optimize` usando el fixture sintético reproducido, sin PII.
- Si se confirma un defecto de generación o asociación, corregirlo dentro de la representación existente para conservar unidades fuente completas y correspondencia única.
- Plan aceptado dentro del alcance: unidades internas literales con límites inequívocos en experiencia inline, compartidas por prompt y ensamblador; fuente y contratos públicos intactos. No convertir toda una línea mixta en editable. Datos protegidos y contexto ambiguo permanecen bloqueados; varias propuestas sobre una misma línea se bloquean conservadoramente.
- Conservar confirmación explícita de cambios y ensamblado compartido de preview/PDF establecidos en `2026-09-28-cv-content-fidelity.md`.
- Hacer explícito el estado de análisis sin adaptaciones aplicadas, sin prometer cambios que no aparecen en el documento.
- Superficies potenciales: generación/normalización de propuestas, modelo documental, HomeClient y vista de propuestas; fijar archivos exclusivos tras localizar la causa. No cambiar contrato público sin una ampliación aprobada.
- Paquete Core: `cvTailoring.ts`, `cvDocument.ts`, `prompt.ts` y pruebas/fixture focalizados. Paquete UI: `HomeClient.tsx`, `CvTailoringStatus.tsx` y prueba de estados; ningún archivo compartido de escritura.
- Ajuste PDF dentro de la fidelidad aprobada: `CvPdf.tsx`, `cvPdfText.ts` y pruebas de métricas, grafemas y conservación. Los saltos de presentación de tokens demasiado largos no alteran la fuente; no garantizan reensambladura universal por ATS externos.

## Non-Goals

- Aplicar propuestas ambiguas, usar coincidencia difusa indiscriminada, completar hechos o forzar que la IA siempre cambie el CV.
- Cambiar precios, créditos, autenticación, almacenamiento, Stripe, proveedores o el presupuesto$0.
- Rediseñar páginas, añadir rutas, publicar, realizar compras o gastar en publicidad.
- Resolver el servidor local como requisito previo de esta mejora.

## Acceptance Criteria

- Un fixture determinista de reformulación de funciones acreditadas conserva una unidad fuente completa y permite confirmarla/retirarla con correspondencia única.
- Datos ajenos, origen parcial ambiguo y propuestas sin respaldo siguen rechazados; no se pierden ni duplican hechos/secciones.
- El fixture de producción de asistente administrativo se conserva como regresión; no se depende de una respuesta idéntica de IA para la prueba unitaria.
- La preview refleja solamente cambios confirmados y el PDF reproduce el mismo documento.
- Si se aplican cero cambios, el resultado indica claramente análisis sin adaptación aplicada; no anuncia una versión modificada inexistente.
- Estados carga, error, cambios pendientes, cambios confirmados y cero cambios mantienen foco, navegación por teclado y legibilidad a320/390/1440px.

## Verification

### Evidencia focalizada — 07-oct-2026

- Limitación reproducida: fixture inline de una línea se clasifica como header protegido. Unidades literales delimitadas dentro de experiencia explícita permiten reformular la oración completa de funciones, sin volver editable la línea mixta ni sus datos protegidos.
- Core y PDF: 120 pruebas pasaron antes del último ajuste menor; este ajuste añadió dos pruebas y la ejecución focalizada de correspondencia pasó93pruebas. UI:7pruebas de estados pasaron; lint focalizado sin errores.
- PDF real por renderToBuffer y extracción pdf.js: pending/removed2024bytes, applied2042bytes, una página y paridad; regresión con guiones auténticos y textos largos5638bytes/cuatro páginas. Silabificación del renderer deshabilitada solo por Text del CV, sin estado global ni eliminación de guiones en comparación.
- Revisión independiente: primera ronda sin bloqueantes y una explicación invalid incompleta; segunda revisión confirma cierre tras ampliar mensaje, sin relajar validación. QA interactivo, PDF extremo mayor que ancho útil y descarga desde navegador siguen pendientes.
- Ningún contrato público, precio, pago, auth, autosave o proveedor cambiado. Ninguna publicación ni petición adicional a IA de producción durante implementación.

### Verificación integrada final — VERIFY-TAILOR-02

- Retoma tras agotarse la cuota diaria de OpenCode. Código preservado; modelo efectivo de implementador, revisor y verifier confirmado como `openai/gpt-6.1-sol`.
- Primera verificación integrada: 300 pruebas/build verde, pero detectó pérdida de texto en tokens mayores que el ancho A4 útil. Se corrigió con métricas reales de Helvetica y saltos locales por grafemas, sin añadir guiones, reducir fuente ni modificar la instantánea.
- Revisión PDF focal: detectó dependencia de `Intl.Segmenter` al importar; corregida mediante disponibilidad/inicialización diferida solo cuando hace falta dividir un token. Sin API, texto normal funciona y extremo falla explícitamente sin truncar. Segunda revisión cerró el bloqueante. `PdfButton` conserva su mensaje genérico de error y opción de copiar preview.
- Gate posterior a cambios, una ejecución: `npm run check` exit0 en37,087s; lint0errores/aviso existenteUSER_AGENT, 307/307pruebas en26archivos, build214/214páginas. `git diff --check` sin errores; avisos LF/CRLF y Vite existentes.
- Artefactos en `C:\Users\Xhennos\AppData\Local\Temp\opencode\`: `VERIFY-TAILOR-02-FINAL-zero-pending.pdf` y `...-removed.pdf`2024bytes/una página; `...-applied.pdf`2042bytes/una página; `...-extreme-token-url.pdf`5580bytes/cuatro páginas. Guardados y reabiertos con pdf.js; paridad, orden y guiones auténticos conservados.
- Extremo: token180W medía1699,20pt y URL235caracteres2039,18pt frente515,28pt útiles; 380/380W y URL completas. Cero violaciones x/y (máximo derecho551,78pt). Solo se restauran saltos de presentación dentro de esos tokens conocidos para comparar; no se borran guiones ni espacios indiscriminadamente.
- Una operación local/headless: `next start -H localhost -p 3117`, listener `[::1]:3117`, raízHTTP200en589ms. Navegador no llegó a enviar `/api/optimize`; el harness bloqueó ocho scripts externos y expiró esperando resultado. No demuestra defecto del producto ni causa atribuible a Clerk; sin nueva ronda de arranques.
- Pendientes: matriz320/390/1440claro/oscuro, teclado/foco/anuncios, confirmar/retirar en navegador y descarga real desde `PdfButton`. PDFs Node no acreditan descarga web. Teléfono físico y lector real no comprobados.
- Next y Edge propios cerrados; puerto libre IPv4/IPv6 y perfil temporal eliminado. Sin ventanas visibles nuevas, IA, compras ni mutaciones de perfil/backend. Informe temporal `VERIFY-TAILOR-02-FINAL-browser-report.json` conservado.

- Pruebas focalizadas de correspondencia, ambigüedad, conservación y paridad preview/PDF; revisión de código y UX después del escritor.
- Un único verifier ejecuta `npm run check` al terminar todos los cambios de producto; no builds simultáneos.
- Comprobar navegador y descarga de archivoPDF real con fixture sintético, no solo botón habilitado. Teléfono físico para descarga/upload permanece una comprobación separada obligatoria si se afectan esos comportamientos.
- Producción/IA real y publicación requieren alcance y permisos explícitos; no certificar la implementación local como desplegada.
- Si la causa exige un contrato API diferente o cambios fuera del alcance, parar y actualizar la propuesta antes de implementar.

## Decision Record

### Evidencia adicional de entrega — 08-oct-2026

DELIVER-QA-VERIFY-02, verifier task ses_ee35f5b51ffehh6OqzkjqFakZG, scope de herramientas aprobado en `2026-10-08-cv-pdf-delivery-qa.md`: una ejecución local Chrome real escritorio oscuro, CV/oferta y respuestas sintéticos, sin API/IA/pagos operativos. La app recibió entradas reales y construyó el documento; confirmó y retiró propuesta mediante controles reales. PDFpendiente2031bytes/fuente, aplicado2050bytes/reformulaciónúnica, retirado2031bytes/fuente; todos1página/paridadconpreview/orden/ausenciainvención. Report/screenshot/PDF leídos por verifier. HEAD0f3c95415dbb6020df38f9168ba082fbf5e05216, BUILD_IDfrescoS_mRf9S5V_C-XKR7kJTin, WindowsNode24.18.0Chrome154.0.8037.98. Evidencia Temp/opencode/cvibe-qa-evidence-6pk6nY. Gates28testsNode y307pruebasproducto/214páginasPASS; run4,916s y cleanupinternoexternoPASS. No publicación ni cambio de producto en esta sesión.

Esta evidencia cierra confirmación/retirada y descarga web únicamente para el fixture sintético desktop. No sustituye matrix320/390/1440clarooscuro, teclado/foco/anuncios/lector ni teléfono físico; la spec permanece Implemented por esos checks requeridos pendientes. IA/backend/beneficios comerciales siguen separados.

Mantener ADR-058 y la spec de fidelidad como restricciones. Aprobación del usuario registrada para este alcance; no nueva decisión de arquitectura.
