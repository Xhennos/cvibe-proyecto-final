# Runner finito de QA visible local

Implementación de `docs/specs/2026-10-08-controlled-browser-qa.md`. Revisión inicial cerrada e infraestructura/smoke local PASS en HARNESS-VERIFY-03. No se arrancó servidor ni navegador durante la implementación; ejecuciones operativas a cargo del único verifier.

## Uso por el único verifier

### FOCUS-CLOSE-01 (12-oct-2026): cierre local sintético verificado

Matrix admite presupuesto finito hasta180s (defaultmatrix180s, smoke/delivery90s),15sreservacleanup. Añadidos diagnósticosCDPsanitizados/aggregateprobes ycapturasunfocusedcorrelacionadas; tripleauto nativo candidato requiere guardas/capturasestables, nuncaPASSautomático.82NodeQA/396productotests/214páginasPASS, BUILD_ID `C6D2gZzPxDiTtjZqfsPjM`.

Única matrix100,547s:6/6casos36/36estados24/24previewsPASS/teclado completo/180muestrasSETTLED/cleanupinternoexternoPASS, sin timeout niotrosfindingsactuales. ReportconservaFAILpor18optimizeautoINCONCLUSIVE. UXindependiente inspeccionó54PNG18triples yacreditó18PASS_LOCAL_VISUAL (contorno negroclaro/blancooscuro presente→ausente→presente/sinoclusiones); verifierconsolidó `VERIFIED_LOCAL_SYNTHETIC_MANUAL_ADJUDICATION`,13:16-05:00. No cambio del reporte/oráculoauto/legacy niotraoperación.

Specresponsive contiene criteriosfechados/manifiesto/18IDs ydictamenmanual; artefactosTemp/opencode/FOCUS-CLOSE-VERIFY-01-* ycvibe-qa-evidence-U0KJ50. Teléfono/lector/WCAG/identidadDOMestricta/efectofísicotogglependientesfueraalcance; noVerifiedproducto integral ni publicaciones. Código conserva observaciónlowprioridaddeadlines de timeoutresponse, no falsoPASS. Usar cierre combinado automático+dictamenmanual de este snapshot, no exit0delrunner inexistente.

### Verificación posterior al rename Pi (12-oct-2026): gate PASS, matriz parcial

ColisiónPi corregida/revisada sin cambiar tests:73QA PASS y npmcheck396tests/214páginasPASS, BUILD_ID `KdiYlEFISRJCdx8ZsXG87`. Una matrix76,412sFAIL/CDP_TIMEOUT,5/6casos30/36estados20/24previewsPASS;1440dark incompleto.15inconclusosoptimize por outline nativo `auto` no modelado (solo sólido/ring admitidos); nunca sustituirauto por sólido paraPASS. Report no conserva métodoCDP causante; instrumentaciónsanitizada requiere scope posterior. ArtefactosTemp/opencode/cvibe-qa-evidence-n2xfSb ymanifiesto resume, specresponsive detalla snapshot/criterios. CleanupinternoexternoPASS, sin procesosQA/puertos propios activos. No relanzar automáticamente ni declarar Verified por gate.

### FOCUS-CLIP-GUARD-01 (12-oct-2026): delta revisado, gate bloqueado por integración Pi

Guard de clip-path/clip propio/ancestral no soportado devuelve inconcluso; revisión focal independiente sin bloqueantes y73NodePASS corroborados. Único npmruncheck falla porque Vitest recoge suiteNode `.pi/tests/config.node.test.mjs`, aunque396pruebasproductoPASS; no build fresco ni matrix ejecutada. No ejecutar con build histórico ni excluir pruebas ad hoc. Correctivo de nombre suitePi/referencias README requiere autorización separada. Ver manifiesto y evidencia en specresponsive; procesos quiescentes/puerto3117libre, sin browser creado.

### Retoma FOCUS-SETTLED-01 (12-oct-2026): ejecución bloqueada

Estabilización y adjudicación actual/legacy preexistentes preservadas; corregidos estilos transparentes y acreditación por perímetro para clipping rectangular soportado. Dos rondas independientes dejaron un bloqueo del oráculo: `clip-path` no modelado puede producir falso PASS. No ejecutar matrix ni declarar cierre hasta corregir y obtener revisión final sin bloqueantes. Scope correctivo pendiente limitado a runner/suite; no tocar UI.

FOCUS-SETTLED-DIAG-01 corroboró HEAD/huellas y 70/70 tests Node, sintaxis y whitespace PASS el12-oct; índice/status preservados, puerto3117 libre IPv4/IPv6 y procesos QA ausentes. Sin build, servidor ni navegador. Resultado global BLOCKED; manifiesto y dueño/checks pendientes en specresponsive. Muestreo finito no certifica píxeles/WCAG ni identidad DOM estricta.

### Seguimiento FOCUS-SYNC-01 (08-oct-2026)

Runner/suite incorporan rect completo, scroll, visualViewport, clipping ancestral, puntos de hit-testing visibles, caretColor y geometría del toggle. Capturas focused/restored tienen medidas before/after sin scroll instrumental intermedio; `BRACKETED_STABLE` no afirma atomicidad ni visibilidad física. La continuación Tab tras loading/error se captura antes del scroll de inspección. El oráculo legacy permanece y los diagnósticos suplementarios no certifican WCAG.

47 tests Node y revisión estática PASS. FOCUS-SYNC-VERIFY-01: gate396tests/214páginasPASS, build `rDGLrtVE67Sl98aPd4751`, única matrix23,505sFAILcon seis casos completos y39/132brackets estables;93cambiaron solo estilos. Los seis findings históricos tienen explicación por clipping; toggle390superpone27×44px sin interferencia funcional demostrada. Ver specresponsive para manifiesto/capturas/cleanup. No relanzar automáticamente: estabilización de estilos y muestreo de solapamiento requieren paquete correctivo delimitado. Teléfono/lector y servicios reales siguen pendientes.

Desde la raíz del repositorio, en Windows con Node 24 y Chrome instalado:

```powershell
node scripts/browser-qa.mjs --help
node --check scripts/browser-qa.mjs
node --test scripts/browser-qa.node-tests.mjs
node scripts/browser-qa.mjs --port 3117 --timeout-ms 90000
```

La última orden es **una sola ejecución foreground**. Asignar al comando supervisor un timeout de 105 segundos para que el runner pueda cumplir su propio plazo de 90 segundos y devolver el informe. No iniciar Next ni Chrome por separado. No ejecutar builds simultáneos. Se requiere `.next/BUILD_ID` y la instalación local de Next; el runner no reconstruye ni certifica que el build corresponda al árbol actual. El verifier debe confirmar esa correspondencia antes de la prueba.

Opcional: `--chrome "C:\ruta\chrome.exe"`; sin esta opción usa Chrome de `%LOCALAPPDATA%\Google\Chrome\Application`. Puerto por defecto 3117; plazo configurable entre 20000 y 90000 ms. No acepta URL remota ni ruta de producto alternativa.

## Qué comprueba

- Preflight de build, ejecutable y directorio temporal existentes; bind de puerto libre IPv4 e IPv6, sin matar procesos ajenos.
- `next start -H localhost -p 3117` como hijo propio, sin detached/unref ni procesos OpenCode. Ready y HTTP200 son datos distintos. Readiness tiene máximo tres probes GET cancelables, cuatro segundos por probe y techo de quince segundos.
- Chrome visible nuevo con perfil temporal único, CDP de puerto dinámico ligado a 127.0.0.1 y una sola página inicial `about:blank`. Se descubre y adjunta esa página, sin crear tabs/ventanas adicionales. Los listeners de Next y CDP deben pertenecer a sus PIDs y ser loopback IPv4/IPv6.
- Fetch interception habilitada **antes** de navegar al origen localhost. Solo permite GET de `/`, assets `/_next/static/` y tres iconos conocidos. Todo lo demás se bloquea o se sirve como fixture. GET `/api/profile` devuelve únicamente `{ exists: false }`. GET `/api/usage` devuelve cinco usos sintéticos, sin suscripción, créditos pagados ni desbloqueos. No pasa ninguna API al servidor.
- Autoattach de targets con `waitForDebuggerOnStart` instalado en el browser y recursivamente en la primera página antes de navegación. Solo esa página se reanuda, después de instalar las defensas. Targets adicionales (páginas, iframes separados, workers y otros targets adjuntables) reciben intercepción denegatoria y cierre sin `Runtime.runIfWaitingForDebugger` ni detach. Su aparición invalida el smoke aunque se cierren correctamente. Un fallo de cierre deja el target pausado y fuerza FAIL/cleanup del browser propio.
- La respuesta HTML raíz recibe una CSP adicional mediante Fetch de respuesta: `sandbox allow-scripts allow-same-origin; frame-src 'none'; worker-src 'none'; object-src 'none'`. Sin permiso de popups ni navegación superior externa; scripts React y mismo origen siguen habilitados. Esto previene popups de la página y cargas de frames/workers antes de que su navegación inicial pueda evadir la sesión principal. Se exige confirmación del comando de aplicación de CSP para PASS. No se modifica el HTML ni se simula estado React.
- Bloqueo adicional de URLs WebSocket mediante Network y de constructores WebSocket/Worker/SharedWorker/registro service worker antes de scripts de aplicación; perfil fresco, bypass de service workers, resolución de hosts externos deshabilitada y servicios Chrome de background reducidos. No se alteran nodos DOM ni estado React para simular éxito.
- Screenshot `before.png`, click con `Input.dispatchMouseEvent` en el botón real «Analizar solo mi CV», observación de `aria-pressed`, desaparición del input de oferta y aparición del encabezado «Análisis de tu CV», luego `after.png`. No carga ejemplo, CV, archivos ni envía formulario. Una UI no hidratada o click que no cambie React no pasa.
- Cierre Chrome por CDP y, si sigue activo, taskkill limitado al PID hijo propio con su árbol; cierre Next del mismo modo. Verifica salida de hijos, ambos puertos libres en IPv4/IPv6 y eliminación del perfil. Cleanup incompleto o plazo excedido convierte el resultado en FAIL.

## Evidencia y seguridad

La salida JSON y `report.json` incluyen únicamente status, códigos controlados de fallo, tiempos, PIDs propios, HTTP200, contadores de red, booleanos de interacción/cleanup y declaración de mocks. No se guardan logs crudos, URLs de solicitudes, HTML, contenido de formularios, tokens, CVs ni datos personales. Los streams de hijos se consumen y descartan; solo se detecta el anuncio Ready. No se leen `.env` ni configuración global. Next carga su entorno de la forma normal: no es un sandbox del proceso servidor.

Evidencia en `%LOCALAPPDATA%\Temp\opencode\cvibe-qa-evidence-*`, separada de `cvibe-qa-profile-*`. El perfil se elimina, la evidencia se conserva. Exit0 solo significa PASS del smoke y cleanup; exit1 significa fallo. Si hay FAIL, no relanzar automáticamente: devolver código/cleanup y causa concreta al padre. La eliminación de perfil puede fallar por locks; nunca se declara PASS en ese caso. Una terminación forzosa del supervisor/OS no garantiza ejecución de finally: no usarla como flujo normal ni afirmar limpieza sin reporte.

## Límites explícitos

Este runner controla la página propia mediante CDP nativo de Node, **no integra Chrome DevTools MCP** ni toca su pipe/perfil/proceso. Las fixtures no verifican Clerk, perfil persistido, beneficios, pagos ni backend real. El bloqueo de terceros puede impedir hidratación; eso es FAIL/bloqueo, no prueba de defecto del producto ni razón para habilitar servicios reales.

No es una certificación CV/PDF, IA, ingresos, producción, teléfono o recorrido completo. No constituye un firewall universal: controla solicitudes de la página y reduce tráfico propio de Chrome, pero no intercepta conexiones SSR de Next ni garantiza ausencia de todo tráfico interno de Chromium. El alcance navega únicamente raíz y assets estáticos, con perfil vacío y sin mutaciones. Si el build raíz introduce acceso backend SSR, nuevas ventanas o mecanismos de red no cubiertos, parar y pedir alcance separado; no ampliar el allowlist silenciosamente.

El deadline reserva quince segundos para cleanup. CDP/connect tiene límites de cuatro segundos; evaluación de DOM dos segundos; estado inicial/final quince segundos; mensajes CDP y screenshots tienen límites de tamaño. Operaciones de filesystem y creación de procesos dependen del OS: si éste se bloquea, el supervisor es la última cota y el resultado no debe atribuirse PASS. SIGINT/SIGTERM marcan interrupción y llevan a cleanup en el siguiente punto acotado. Se recomprueba la interrupción al terminar cleanup y antes de escribir el reporte final pequeño, de forma síncrona, y devolver el exit code. Señal durante cleanup produce FAIL/INTERRUPTED; cleanup fallido conserva prioridad CLEANUP_FAILED y añade `interrupted: true`, sin ocultar el error de limpieza.

## Inyecciones negativas propuestas al verifier

Solo en el Chrome/CDP propio de una ejecución y sin editar producto, comprobar que `window.open` de un documento inocuo con intento de GET `/api/chat` es rechazado por sandbox, sin nueva ventana ni solicitud backend. Para probar autoattach independientemente del sandbox, crear un target adicional `about:blank` mediante CDP propio y comprobar `EXTRA_TARGET_BLOCKED`, que no se reanuda y cleanup correcto; no abrir URL operativa. La revisión debe confirmar en la traza de comandos propia que no existe `Runtime.runIfWaitingForDebugger` para la sesión extra. No usar Chrome MCP/personal ni habilitar APIs reales para demostrar el negativo.

Para la señal, inyectar SIGINT/SIGTERM al runner durante cleanup (no terminarlo con taskkill). Windows puede no entregar señales como Unix: la prueba focalizada usa el mismo observador con EventEmitter; una prueba integrada requiere mecanismo de señal soportado por el supervisor, sin cambiar producto. Confirmar FAIL/INTERRUPTED y booleanos de cleanup; si éste falla, exigir CLEANUP_FAILED con `interrupted: true`. No afirmar verificación OS si solo se ejecutó el test de eventos.

## Verificación realizada en implementación

La segunda ejecución mostró interacción React real y liberación externa de ambos puertos/PIDs/perfil, pero falló en el check de Chrome. Correctivo de cierre: esperar el evento de salida del hijo antes de interpretar un código no cero de taskkill; Browser.close puede cerrar el PID antes de que taskkill lo encuentre y antes de que llegue el evento de salida a Node. La regresión prueba ese orden de eventos, sin aceptar un proceso que sigue vivo. Los errores de cleanup ahora incluyen códigos operativos controlados para diagnóstico. HARNESS-VERIFY-03 aprobó el smoke posterior y cleanup interno/externo.

Correctivo tras diagnóstico CDP: el navegador crea targets de UI interna antes de navegar. El baseline permite una única página vacía y targets `browser_ui` con esquema `chrome:` identificados; cualquier background page, worker, página extra u origen desconocido falla. Se deshabilitan componentes con páginas de background, sin asumir que el flag funciona hasta comprobarlo. El filtro de autoattach excluye UI nativa, no workers/páginas/frames de aplicación; descubrimiento vigila cambios o UI no identificada. El reporte incorpora puerto CDP y resumen sanitizado tipo/esquema de baseline y bloqueos. No se guardan URLs completas.

Gate focal final: sintaxis PASS; quince pruebas PASS; ESLint focalizado con `--max-warnings 0` PASS; whitespace PASS (avisos LF/CRLF). Smoke HARNESS-VERIFY-03 exit0 en2687ms: navegación real, click/cambio React y dos screenshots, cleanup comprobado también externamente. Evidencia en Temp/opencode/cvibe-qa-evidence-keluJp. Negativos de targets/popups y señal OS pendientes; no acreditados por tests EventEmitter. No producto, config, build nuevo, IA/backend real, commit o deploy.

## Extensión de entrega sintética — 08-oct-2026

Scope aprobado: `docs/specs/2026-10-08-cv-pdf-delivery-qa.md`. Ejecutar únicamente por el verifier asignado:

```powershell
node scripts/browser-qa.mjs --scenario delivery --port 3117 --timeout-ms 90000
```

Conservar supervisor105s/reserva15s para cleanup. Smoke continúa predeterminado. Delivery introduce CV/oferta sintéticos mediante entradas reales, simula optimización y autosave con cuerpos/origen/método exactos, confirma y retira mediante controles reales y exige tres descargas PDF completadas/leídas/paridad con preview. pdf_allowed es sintético, no acredita créditos o pagos. Solo este escenario añade allow-downloads; permanecen bloqueos de terceros, frames, workers y targets adicionales. El documento se construye por la aplicación, no por inyección de estado React.

La extracción PDF reconstruye fragmentos mediante geometría; no agrega espacios por item ni colapsa whitespace para hacer pasar comparación. Límites ambiguos fallan. Primera verificación independiente pasó28tests Node/sintaxis/lint, pero npm run check detectó la suite Node bajo Vitest y detuvo el build. Se renombró únicamente la suite a browser-qa.node-tests.mjs conservando contenido, para separar descubrimiento sin editar configuración ni quitar pruebas. Revisiones finales de código/oráculo sin bloqueantes; gate actualizado y recorrido navegador pendientes. No interpretar pruebas locales o archivos PDF sintéticos como descargas web hasta disponer de evidencia operativa.

Actualización final DELIVER-QA-VERIFY-02: gateNode28/28 y npm run check307/307pruebas/214páginasPASS; BUILD_IDS_mRf9S5V_C-XKR7kJTin. Una ejecución delivery exit0/PASS4,916s: tres descargas navegador completed/leídas, pendiente2031bytes/aplicado2050bytes/retirado2031bytes, todas1página y paridadconpreview. CeroAPIinesperadas, cincofixtures, CSPaplicada; Next17772/Chrome23652cerrados,3117/49230libresIPv4IPv6 y perfil9monpzeliminado interno/externo. Evidencia Temp/opencode/cvibe-qa-evidence-6pk6nY. Ver spec de QA para manifiesto/evidencia/criterios. No acredita teléfono, matrizresponsive, IA/backend/beneficios/pagos ni negativosOS históricos; no se publicaron cambios.

## Matrix responsive/teclado — implementado, bloqueado 08-oct

Scope `docs/specs/2026-10-08-cv-pdf-responsive-keyboard-qa.md`. Opción `--scenario matrix` mantiene plazo90s/supervisor105s/reserva15cleanup. Seis casos320×900/390×900/1440×900clarooscuro, sin nuevasdescargas/allow-downloads. Estadosloading/error/pending/applied/removed/no-changes ytecladoTabShiftTabEnterSpace, mensajes/DOMsemántica y mediciones foco/overflow. No DOMfocus/inyecciónReact para simular controles; hallazgos de producto afectan resultado y no se convierten enPASS. AnnouncementsNOT_VERIFIED/accessibilityCertificationfalse.

Snapshotactual FIX-IDENTITY-FOCUS-VERIFY-01: EnterkeyDownincluyetextCR confirmadoendiagnósticonativo,precondiciónfocounaPage.bringToFront porcaso/esperahasFocusbounded yscreenshotinitial. Sin focus emulado niwindowvisibilityclaim(hiddenregistrado/physicalWindowVisibilityNOT_VERIFIED).41testsNodePASS/gateproducto396/214PASSbuildZxfmsolaRAFj8i6K2TkJl. UNA matrix20,490s6cases/36states/24previews/keyboardEnterSpace completados,nooverflowmedido,pero6KEYBOARD_FOCUS_NOT_ACCREDITED mantienenFAIL. UXreaderindependiente4desktoplikelymetric(fulltextareaenviewportexigido)/2mobileinconclusive(centerhit sinrect exacto). No bajarcriterios/quitarfindings ni modificarUIporintuición. Se necesitanrectscroll/intersección/screenshotfocusedexacto yobservacióntransiciónerror;BODYtraserror ytoggleoverlap se registran sinWCAGviolación/autoblockaction confirmado. EvidenciaTemp/opencode/cvibe-qa-evidence-EKXr8w;cleanup4256/12936,3117/52407IPv4IPv6/profilecF6YdvPASS. Mantenerhistorialdeintentosanteriores abajo,no confundirlosconestadoactual.

Sintaxis/lint38testsNodePASS; gateproducto307pruebas/214páginasPASS(build4zVQM2MgDf-ZaoY87Hp_6). Code-reviewer dosrondasfinalsinbloqueantes. Operación01fallópreapp: Storage.clearDataForOrigin enbrowserroot. DiagnósticoChromeaboutblank confirmórootFAIL-32603/pagePASS; principaldueñodelcorrectivo escalado agregósessionexistente y flagstorageResettraséxito, sintercerreview. Operación02FAILMATRIX_STATE_NOT_OBSERVED6,047s:320light cargó, inputs/botónalcanzados por teclado y autosavesintético, pero Enter no produjoPOSToptimize. Solo reporte Temp/opencode/cvibe-qa-evidence-GEOSOx; sin screenshots ni matrixcertificada. CleanupinternoexternoPASS, sinprocesospropios. No relanzar sin atribuir activaciónEnter; hipótesisdispatcherCDP no demostrada, no defecto de producto atribuido. Teléfono/lector ydescarga porviewport pendientes; evidencia deliveryprevia pertenece a su snapshot/alcance.
