# 2026-10-08 — QA aislado de entrega CV/PDF

## Status

Verified — exclusivamente el alcance de QA sintético de esta spec, por verifier el 08-oct-2026 en DELIVER-QA-VERIFY-02. Usuario, 08-oct-2026, respuesta «confirmo» a la autorización explícita de ampliar exclusivamente QA con datos sintéticos, sin tocar producto, pagos ni publicación. Implementación, dos rondas de revisión, corrección de empaquetado, gate fresco y una ejecución delivery aprobados. No convierte la spec de producto en Verified ni acredita matriz responsive/teléfono, IA real o beneficios comerciales. Esta aprobación no autoriza cambios en src, IA/backend real, commits ni release.

## User Outcome

Demostrar si los controles reales del navegador confirman y retiran una reformulación segura, y si los PDFs descargados conservan el documento correspondiente. La respuesta de optimización y los beneficios son simulados; no se certifica la IA ni derechos comerciales.

## Scope

- Escritura Core exclusiva inicial: `scripts/browser-qa.mjs`, `scripts/browser-qa.test.mjs`, `scripts/browser-qa.fixture.mjs` (nuevo).
- Corrección de empaquetado aprobada por el orquestador el 08-oct dentro de la autorización de herramientas QA del usuario: renombrar únicamente `scripts/browser-qa.test.mjs` a `scripts/browser-qa.node-tests.mjs`, contenido idéntico. Dueño exclusivo del movimiento: orquestador, tras devolución quiescente de Core y verifier. No editar Vitest, package.json ni producto. Motivo: Vitest descubre *.test.mjs pero la suite usa node:test; mantener ambas suites y sus ejecutores, sin ocultar ni eliminar pruebas. Actualizar comandos de documentación y manifiesto.
- Escritura del orquestador: esta spec, `docs/design/2026-10-08-browser-qa-runner.md` y memoria de Obsidian.
- Lectura baseline: `docs/specs/2026-10-07-applicable-cv-tailoring.md`, `docs/specs/2026-10-08-controlled-browser-qa.md`, componentes HomeClient, PdfButton, CvTailoringStatus, ChangelogTable, CvPreview y CvPdf; cvDocument, tipos y fixture de cvTailoring.
- Preservar smoke actual. Añadir escenario opt-in de entrega con fixture administrativo sintético; entrada y controles DOM reales, sin sustituir nodos ni estado React.
- Interceptar exclusivamente POST de optimización esperado y autosave de perfil sintético; GET perfil/usage coherentes y declarados. Ninguna API pasa al servidor. Validar método/origen/ruta/cuerpo esperado, sin permitir POST genéricamente.
- Habilitar `allow-downloads` solo para este escenario. Mantener bloqueo de terceros, nuevas ventanas, frames y workers; no relajar por anticipación.
- Directorio propio para descargas y comprobación de contenido de PDFs pendiente/aplicado/retirado. Se permite extracción local con dependencia ya instalada; no visor PDF de Chrome ni dependencias nuevas.
- Estado preexistente: HEAD `0f3c95415dbb6020df38f9168ba082fbf5e05216`, múltiples cambios tracked/untracked de producto/config/docs; scripts QA y fixture de producto untracked. No sobrescribir trabajo ajeno.
- Core no posee índice, memoria, build ni navegador. Único verifier posee temporalmente .next, servidor, puerto 3117 y Chrome propio durante gate/ejecución. Orquestador mantiene documentación/memoria.

## Non-Goals

- Cambiar src, prompts, precios, créditos, Clerk, Stripe o persistencia real.
- Llamadas IA, cargos, tráfico API operativo, producción, commit/push/deploy.
- Certificar teléfono, lector ATS externo, accesibilidad asistiva o matriz responsive completa con un único escenario desktop.
- Relanzamientos automáticos ante fallo o relajación silenciosa de defensas.

## Acceptance Criteria

- Smoke anterior sigue disponible y conserva aislamiento.
- Fixture se introduce por entradas reales y la app construye su propia instantánea/documento; no inyectar documentos preensamblados.
- Se observan estados pendiente, confirmado y retirado mediante controles reales; fuente y reformulación únicas, sin hechos inventados de tailored_cv.
- Tres descargas completadas y leídas: pendiente/retirado conservan fuente, aplicado contiene solo reformulación confirmada. Comparación con documento esperado y orden; no basta cabecera PDF o botón habilitado.
- Reporte sanitizado identifica escenario, mocks, checks, artefactos sintéticos, fallos y cleanup. No guardar datos reales, tokens ni logs crudos.
- Cierre y limpieza de procesos propios, puertos IPv4/IPv6 y perfil, sin tocar browser MCP/personal.
- Plazo de ejecución 90s, supervisor 105s y reserva 15s cleanup; readiness máximo15s/3 probes. Detenerse al primer fallo sin relanzar.

## Verification

### DELIVER-QA-VERIFY-02 — evidencia final 08-oct-2026

- Autor: verifier, task `ses_ee35f5b51ffehh6OqzkjqFakZG`. Entorno Windows/Node24.18.0/Chrome154.0.8037.98/Next16.2.12; URL localhost:3117 raíz sin query. HEAD `0f3c95415dbb6020df38f9168ba082fbf5e05216`, BUILD_ID fresco `S_mRf9S5V_C-XKR7kJTin`.
- Gate focal PASS: sintaxis tres scripts y ESLint --max-warnings0; 28/28 testsNode en1,600s, total4,817s. UNA ejecución npm run check exit0 en32,008s: 307/307 pruebas26/26archivos, 214/214páginas. Avisos existentes USER_AGENT/Vite sin errores. Renombrar la suite resolvió descubrimiento cruzado sin modificar su contenido.
- UNA ejecución delivery exit0/PASS en4,916s, supervisor105s/plazo90s. Ready y HTTP200 trasdosprobes observados separadamente.
- Criterio smoke preservado PASS: escenario default y políticas cubiertos por tests, sin segundo smoke dinámico. Criterio entrada/documento PASS: entradas y clicks reales, aplicación construye documento sin inyección de DOM/React ni submission/document prefabricado.
- Criterio estados PASS: pendiente→confirmado→retirado, controles y previews observados; retirado recupera fuente. Screenshots pending/applied/removed leídos por verifier, desktop oscuro; no matrix responsive certificada.
- Criterio descargas/paridad PASS: pending.pdf2031bytes/1página fuente, applied.pdf2050bytes/1página reformulaciónúnica, removed.pdf2031bytes/1página fuente. Tres eventos completed, extracción conservadora/paridad completa con preview/orden/ausenciahechosinventados PASS. Verifier también abrió y leyó cada PDF.
- Criterio reporte/aislamiento PASS delimitado: mockedBackend:true/mcpIntegration:false/pdfAllowedSynthetic. GETperfil1/GETusage2/POSTautosave1/POSToptimize1, ceroAPIinesperadas. 24requestspermitidas/17bloqueadas/5fixtures, CSP aplicada, cero extra targets. Sin handlersAPIoperativos. Lectura root/auxiliares/SDKClerk no demuestra firewallSSR universal ni ausencia absoluta tráficoChromium; no auditoría completa consola/red.
- Criterio limpieza/plazo PASS: NextPID17772/ChromePID23652 ausentes externo, puertos3117/49230libres porbindIPv4IPv6, perfilcvibe-qa-profile-9monpzeliminado. Sin procesos propios restantes; evidencia conservada. No relanzamientos anteFAIL anterior: operación02posterior a causa concreta corregida.
- Evidencia `C:\Users\Xhennos\AppData\Local\Temp\opencode\cvibe-qa-evidence-6pk6nY\`: report.json, pending.png/applied.png/removed.png, synthetic-downloads-BjVbe1/pending.pdf/applied.pdf/removed.pdf.
- Manifiesto antes/después idéntico: runnerSHA256 `3814586B3DD56326A1FC1BA84D93E230C9EC02A9560A3935566D9604D6CB327E`; suite scripts/browser-qa.node-tests.mjs `F6C062D28F431CDEFC31EFD6AC3312014B2B6950074863527CBF5D891D02488F`; fixture `E252010EADF4EF48A18B7591E996DCE12BFD2681EF8AF0FAC55B9C8E6C66115F`; esta spec al operar `AD67CEBC056AFF5454E6328B2277154BD88E6A1DAA1B4E8EE7220C59F87BBAAA`; runnerdoc al operar `065121DAEED9E0C9CBB2DBDA36ECAEFD9BFE80D5E7D115963D5255E6CE9DF344`. Cinco rutas untracked identificadas, suiteoldausente. Actualización documental de cierre posterior no altera los tres scripts verificados; nuevos hashesdocumentales no son hashes del snapshot operado.
- Status/HEAD/índice vacío preservados durante gate. Solo build/evidencia autorizados; no src/config/producto edits, IA real, cargos, commit/push/deploy. Recursos devueltos al padre.
- Pendientes fuera del alcance verificado: 320/390/1440 claro/oscuro, teclado/foco/lector real, teléfono, negativos targets/popups/señales OS de la infraestructura, IA/backend/beneficios/pagos/producción. Se conservan como pendientes en specs originales.

### DELIVER-QA-VERIFY-01 — 08-oct-2026

- Core implementó escenario delivery y fixture; corrección del oráculo tras hallazgo de espacios inventados entre elementos pdf.js. Reconstrucción conservadora por geometría, límites ambiguos fallan, sin colapsar whitespace/trim.
- code-reviewer y ai-quality-review: segunda ronda final sin bloqueantes sobre contenido completo; sin atribuir autoría histórica de los untracked. No tercera ronda de código. Movimiento correctivo posterior conserva contenido y requiere comprobar identidad/hash y descubrir correctamente suites en gate.
- Snapshot revisado: HEAD `0f3c95415dbb6020df38f9168ba082fbf5e05216`; SHA256 runner `3814586B3DD56326A1FC1BA84D93E230C9EC02A9560A3935566D9604D6CB327E`, suite `F6C062D28F431CDEFC31EFD6AC3312014B2B6950074863527CBF5D891D02488F`, fixture `E252010EADF4EF48A18B7591E996DCE12BFD2681EF8AF0FAC55B9C8E6C66115F`. Spec en revisión: `B73C5684E807AB9F90524E6E5FA3C0362A6B110902B61E2F28C61E2DCF71E36B`; actualización documental posterior no altera código revisado.
- Verifier independiente: sintaxis y lint scripts PASS, 28/28 tests Node PASS en1,577s; gate focal total4,766s.
- UNA ejecución `npm run check`: FAIL exit1 en12,808s. Lint sin errores/aviso USER_AGENT existente; 307 pruebas de producto PASS pero suite Node detectada por Vitest falla con No test suite found. Build no ejecutado; BUILD_ID previo eAPKGqlQy6fulK1fxNfmi no acreditado como vigente.
- Entorno Windows/Node24.18.0/Chrome154.0.8037.98 instalado, no arrancado. No servidor/browser/descargas nuevos ni delivery. Status e índice vacío preservados; puerto3117 libre IPv4/IPv6, procesos de gate terminados. Recursos devueltos al padre.
- Bloqueo escalado: dueño orquestador, scope correctivo solo movimiento de suite y comandos documentales; checks pendientes: identidad de contenido, descubrimiento de suites, gate/build fresco y UNA ejecución delivery si pasan. Nuevo intento autorizado internamente tras causa concreta corregida, no relanzamiento automático del fallo anterior.

- Core: sintaxis, pruebas focalizadas y lint de scripts, sin servidor/browser/build.
- Revisión independiente focalizada de aislamiento y correspondencia de fixture; máximo dos rondas. Autor de cambios no acredita revisión independiente.
- Verifier único: gate focal de herramientas, vincular revisión/gate a HEAD, rutas literales incluidas untracked y hashes permitidos exclusivamente de los tres scripts y esta spec (no secretos/PII). Build ID y entorno Node/Windows/Chrome sanitizados.
- Corresponder build a producto actual mediante gate `npm run check` antes de operar si no existe evidencia trazable del build vigente. No editar producto para superar un fallo.
- Una ejecución integrada del escenario entrega, lectura de artefactos y cleanup externo. Un fallo bloquea y exige hipótesis/alcance correctivo antes de otro intento.
- Evidencia por criterio, fecha, snapshot/entorno y autor pendiente. No marcar Verified con checks requeridos pendientes. Matriz320/390/1440 claro/oscuro, teclado/lector real y teléfono de la spec de producto permanecen separados.

## Decision Record

Extensión puntual de herramientas de QA autorizada por el usuario; mantiene fidelidad de CV y aislamiento del runner existente. No nueva arquitectura de producto ni autorización de publicación.
