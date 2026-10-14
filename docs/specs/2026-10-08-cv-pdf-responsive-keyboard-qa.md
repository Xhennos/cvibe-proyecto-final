# 2026-10-08 — QA responsive y teclado de CV/PDF

## Status

Implemented para el alcance general que incluye comprobaciones físicas/asistivas pendientes. **FOCUS-CLOSE-01 Verified local sintético por adjudicación manual independiente, 12-oct-2026 13:16 -05:00**, snapshot/build identificados abajo: seis casos,36estados,24previews y18indicadores nativos visualmente acreditados. El reporte automático conserva FAIL/18inconclusosauto ylegacy; no certificaciónWCAG/teléfono/lector ni producto integralVerified. Historial previo preservado, sin cargos/publicación.

## User Outcome

Obtener evidencia delimitada de layout y controles de adaptación del CV con teclado en seis combinaciones de tamaño/tema; separar defectos observados de checks no realizados. El teléfono físico y el lector de pantalla real no se sustituyen por emulación.

## Scope

- Core escritor exclusivo `scripts/browser-qa.mjs`, `scripts/browser-qa.node-tests.mjs`, `scripts/browser-qa.fixture.mjs`.
- Principal escritor exclusivo de esta spec, `docs/design/2026-10-08-browser-qa-runner.md`, actualización documental de specproducto y memoria.
- Lecturas baseline: specs2026-10-07-applicable-cv-tailoring/2026-10-08-cv-pdf-delivery-qa y runnerdoc, HomeClient/CvTailoringStatus/ChangelogTable/PdfButton/CvInput/JobInput/CvPreview/SiteHeader/ThemeToggle y globals.css, cvDocument/cvTailoring/types y fixture sintético. No escribir src.
- Escenario opt-in matrix, mismos perfil/browser propios y defensa estricta previa a navegación. Dimensiones320×900/390×900/1440×900 y claro/oscuro explícitos, comprobación de tamaño/tema efectivos.
- Fuente/oferta/optimización/errores/autosave/usage sintéticos finitos; validar métodos/origen/cuerpos/orden por caso. Loading mediante respuesta retenida acotada; error reconocido como caso negativo previsto. No pasar APIs al servidor ni sustituir DOM/React.
- Estados loading/error/pending/applied/removed/no-changes con screenshots y comparaciones del documento real en preview. Preservar smoke/delivery y sus controles.
- Variante fijada por orquestador: sin descargas nuevas por viewport; conservar escenario delivery y usar su evidencia delimitada previa. Paridad de preview en matrix no acredita descarga por viewport. PDF/upload físico queda pendiente.
- Propiedad: Core solo scripts; payments-security-review lector de código pagos, sin writes/operaciones. Verifier único dueño temporal .next,localhost3117,Chrome/CDP/perfil/evidencia; no usar browserMCP/personal. Principal memoria/docs; índice intacto.
- Preexistentes HEAD0f3c95415dbb6020df38f9168ba082fbf5e05216 y múltiples cambios de producto/agentes/docs/scriptsuntracked; preservar. No otros escritores activos sobre scripts.

## Non-Goals

- Modificar src, flujos, copy funcional, precios, auth, IA, pagos, beneficios ni persistencia.
- Certificar anuncios asistivos por DOM o ausencia universal de tráfico del servidor/Chromium.
- Activar servicios reales, leer secretos/PII, instalar dependencias, commits/push/deploy.
- Autocorregir defectos de producto encontrados o repetir operaciones fallidas sin causa/alcance aprobado.

## Acceptance Criteria

- Seis casos efectivamente ejecutados, tamaño/tema comprobados y resultados individualizados.
- Medición de overflow página/preview/controles y geometría/hit-testing; screenshots de estados, no solo scrollWidth global.
- Controles reales alcanzables con Tab/Shift+Tab, activación Enter/Space y foco visible/estable; recorrer teclado con entradas CDP, no element.focus como sustituto.
- Observar foco al resultado y tras confirmar/retirar, semántica role/aria-live/aria-busy y mensajes. Diferenciar hallazgos del producto de fallo operacional. No declarar lector real verificado.
- Fuente íntegra en pending/removed/no-changes y solo reformulación confirmada en applied.
- Mockloading/error delimitados, retorno/reintento por control real y sin llamadas operativas; no esconder errores inesperados.
- Reporte y screenshots sanitizados por caso; exclusividad y cleanup de procesos/perfil/puertosIPv4IPv6.
- Smoke/delivery siguen disponibles, aislamiento no se relaja ni se habilitan descargas para matrix innecesariamente.

## Verification

### FOCUS-CLOSE-01 — Approved, 12-oct-2026

Estado del paquete de cierre: **Verified — VERIFIED_LOCAL_SYNTHETIC_MANUAL_ADJUDICATION**, verifier `ses_ecf04d2f5ffepDZ4U4LRFL1fdY`, 12-oct-2026 13:16 -05:00. La aprobación histórica y sus límites se conservan más abajo. No cambia el estado integral del producto ni los checks físicos/asistivos pendientes.

#### Ediciones y revisión del delta

- Core `ses_ecf0e86aaffeJUJaxug0FnCy9r` modificó solo runner/suite: diagnósticos CDP sanitizados/controlados, conteos de comandos/probes, plazos matrix180s con15scleanup, capturaunfocused del mismo nodo y colección de triples. Outline:auto permanece INCONCLUSIVE; visualcandidate no esPASS. Fixture/src/config/Pi intactos.
- Code-reviewer `ses_ecf0ba01affei4O9JRVsncxAf7` ronda1 de este delta sin bloqueantes. Observación low: respuesta `Execution was terminated` puede etiquetarse localsettletimeout antes de consultar prioridaddeadlines; no vía de falsoPASS. Limitación documentada/no corregida en este cierre.

#### Evidencia por criterio — FOCUS-CLOSE-VERIFY-01

- **Regresiones/gate:** verifier12-oct13:04–13:10-05:00 WindowsAMD64/Node24.18.0/Chrome154.0.8037.98/Next16.2.12. Sintaxis ambos scriptsPASS100mscadauno,82/82NodePASS8,773s, ESLintfocalPASS5,733s; único npmcheckfrescoPASS67,125s396/396tests30archivos214páginas. Doswarningslintajenos/avisoVitenobloqueantes. BUILD_ID `C6D2gZzPxDiTtjZqfsPjM`.
- **Cobertura/layout/documento:** una matrix180s/supervisor195s, ejecución100,547s/supervisor101,215s sin timeout/relanzamiento.6/6casos3203901440×900clarooscuro efectivos,36/36estadoscontratosDOMPASS,24/24previewparidad/orden/sininvenciónPASS. Sinoverflowpágina/preview/controles ni hit-testingfallido en36estados.
- **Teclado/semántica/foco:** Tab/ShiftTab/Enter/Space y5roundtrips/casoPASS;3optimizaciones/unautosavesintéticos/caso. Focopending/nochangesresultado/appliedremovedbotón; loadingBODY→Tabrecuperación/errorbotóncontinuaciónalcanzable.180/180muestrasSETTLED/capturadas/bracketsestables, sin scrollinstrumentalintermedio;246PNG/2070evaluaciones/246screenshots/ceroCDPfailure. Clips/exposición/nodo/foco ycapturas contrastadas pororáculo conservador;24legacyregistros preservados.
- **Foco nativo:** exactamente18findingsauto `KEYBOARD_FOCUS_NOT_ACCREDITED` optimize, razón geometríaauto no modelada;todos18VISUAL_REVIEW_CANDIDATE, nuncaPASSautomático. Triples focused/unfocused/restored mismoíndice/tag/presencia/rect/viewport/scroll/focotruefalsetrue/exposición/clipguards/capturasestablescorroborados. UXindependiente `ses_eceaf630dffeO0DkUGv16MPOiI` leyó54/54PNG18/18triples yacreditó18PASS_LOCAL_VISUAL,0inconclusos,0FAIL; detalleliteral abajo. Verifierconsolidó criterio manual sin nuevo runtime ni duplicar revisiónUX.
- **Aislamiento:**25requestspermitidas106bloqueadas48fixtures/invalidApi0cada6casos/targets0/CSP/sindescargas; no llamadasoperativas deAPIs/IA/Clerk/Stripe/DB desdeflujoQA. No firewalluniversal/SSR/consolecompletecertificado.
- **Cleanup/preservación:** runner11464/Next14064/Chrome23776ausentesexternamente,3117/CDP55581libresIPv4IPv6,perfileMqSpqeliminado,procesosQA0. HEAD/cincohuellas/92statuspreservados/índicevacío. Writer/reviewer/verifier/UXquiescentes yrecursosdevueltos. Sin serviciosreales/deps/commit/push/deploy.

#### Snapshot y artefactos inmutables del runtime

HEAD `0f3c95415dbb6020df38f9168ba082fbf5e05216`. Manifiesto literal cinco rutas untracked, SHA256 antes/después corroborados:

- `scripts/browser-qa.mjs`: `3FB8C743EAB4AE7481CEAAF2797D168F7238984F9A9D45D903F499109C83ADDE`.
- `scripts/browser-qa.node-tests.mjs`: `8EF5FD866CE01D68609E6950EDEE641AB0D60D7488E8470602E579713090ABF4`.
- `scripts/browser-qa.fixture.mjs`: `E8D495232C3A53CA830AA0F5B9E031BCF9DEC7542353AE898AB435E097653DB7`.
- Esta spec aloperar: `BEE6776ABD116D97C67F52F1431E252544B6EF219A7265AE2B845C6D601BCA24`.
- `docs/design/2026-10-08-browser-qa-runner.md` aloperar: `AEEEB5185AA807447CD0734E52440070C58190822971F0E63AAE41188C2950A9`.

Base `C:\Users\Xhennos\AppData\Local\Temp\opencode`: `FOCUS-CLOSE-VERIFY-01-manifest.json` (listado92rutascontexto), `FOCUS-CLOSE-VERIFY-01-result.json`, `FOCUS-CLOSE-VERIFY-01-coverage.json`, `FOCUS-CLOSE-VERIFY-01-optimize-triples.json` (54rutasabsolutas), `cvibe-qa-evidence-U0KJ50\report.json`/246capturas. Reportoriginalexit1/FAIL/MATRIX_PRODUCT_FINDINGS y18autoINCONCLUSIVE/24legacy **no modificados**. Dictamenmanual separado abajo, sin convertirautoensolid. Actualización documental posterior registra evidencia pero no renueva hashes del snapshot ni prueba otra versión del producto.

#### Dictamen visual independiente por ID — 12-oct-2026

Raíz literal común `C:\Users\Xhennos\AppData\Local\Temp\opencode\cvibe-qa-evidence-U0KJ50\`. Para cada ID siguiente, los tres archivos literales son `{ID}-focused.png`, `{ID}-unfocused.png`, `{ID}-restored.png`, enumerados absolutamente en triples.json. UXinspeccionó todos54, no muestreo de subset. En todos: contornoefectivamentepintado presente→ausente→presente, cuatro lados visibles/noocluido, contexto/posicióncoherentes,sinmismatch. Unfocusedmuestra focoentextarea anterior coherente con teclado; no fundamentoCSSatributos. Coordenadasaproximadasvisuales, no métricaspíxel/contrasteWCAG.

- `320-light-keyboard-3-optimize`: PASS_LOCAL_VISUAL;contornonegro,x36–269/y425–475.
- `320-light-keyboard-4-optimize`: PASS_LOCAL_VISUAL;contornonegro,x36–269/y679–729.
- `320-light-keyboard-7-optimize`: PASS_LOCAL_VISUAL;contornonegro,x36–269/y679–729.
- `320-dark-keyboard-3-optimize`: PASS_LOCAL_VISUAL;contornoblanco,x36–269/y425–475.
- `320-dark-keyboard-4-optimize`: PASS_LOCAL_VISUAL;contornoblanco,x36–269/y679–729.
- `320-dark-keyboard-7-optimize`: PASS_LOCAL_VISUAL;contornoblanco,x36–269/y679–729.
- `390-light-keyboard-3-optimize`: PASS_LOCAL_VISUAL;contornonegro,x36–339/y425–475.
- `390-light-keyboard-4-optimize`: PASS_LOCAL_VISUAL;contornonegro,x36–339/y661–711.
- `390-light-keyboard-7-optimize`: PASS_LOCAL_VISUAL;contornonegro,x36–339/y661–711.
- `390-dark-keyboard-3-optimize`: PASS_LOCAL_VISUAL;contornoblanco,x36–339/y425–475.
- `390-dark-keyboard-4-optimize`: PASS_LOCAL_VISUAL;contornoblanco,x36–339/y661–711.
- `390-dark-keyboard-7-optimize`: PASS_LOCAL_VISUAL;contornoblanco,x36–339/y661–711.
- `1440-light-keyboard-3-optimize`: PASS_LOCAL_VISUAL;contornonegro,x1127–1329/y425–475.
- `1440-light-keyboard-4-optimize`: PASS_LOCAL_VISUAL;contornonegro,x1127–1329/y425–475.
- `1440-light-keyboard-7-optimize`: PASS_LOCAL_VISUAL;contornonegro,x1127–1329/y425–475.
- `1440-dark-keyboard-3-optimize`: PASS_LOCAL_VISUAL;contornoblanco,x1127–1329/y425–475.
- `1440-dark-keyboard-4-optimize`: PASS_LOCAL_VISUAL;contornoblanco,x1127–1329/y425–475.
- `1440-dark-keyboard-7-optimize`: PASS_LOCAL_VISUAL;contornoblanco,x1127–1329/y425–475.

#### Límites pendientes fuera del cierre local

Teléfono/lectorreal/anuncios reales/WCAG/identidadDOMestricta/ediciónfísica/monetizaciónIAbackendreales no acreditados. Toggle390intersección27×44/hitinteriortheme-toggleconservados, sin interferenciafuncionaldemostrada; su efecto físico pendiente, no inferir correcciónUI. HTTP200tras3probes, sin desglose individual de sus resultados. Causa del timeout histórico no demostrada por ejecutar matrizconpresupuestomayor. AgregadoauxiliarPowerShell del verificador duranteconsolidaciónfalló porarrays;conteosdescartados, dictamen usa evidenciaprevia yUXindependiente. Ningún bloqueo del scope local sintético restante.

- Usuario «cerremos el qa», conversación12oct tras gatePASS/matrix5de6 y diagnóstico CDP/outline:auto, autoriza cierre acotado de herramientas/evidencia. Orquestador delimita antes de editar: solo runner/suite, sin UI/config/pagos/publicación. No elimina hallazgos ni transforma auto en solid. Paquete previo permanece con evidencia parcial histórica.
- Core escritor exclusivo `scripts/browser-qa.mjs` y `scripts/browser-qa.node-tests.mjs`; fixture lectura; padre spec/runnerdoc/memoria. Lecturas baseline HomeClient/globals y report sintético previo n2xfSb. HEAD0f3c954/indexvacío/92entradaspreexistentes preservadas; agentes anteriores quiescentes,3117libre y recursos transferidos expresamente. Reviewer independiente tras escritor, hasta2rondas. Verifier único .next/gate/Chromepropio/puertos/evidencia; UXsolo lectura capturas después de cleanup, sin navegación.
- Instrumentación sanitizada: diagnóstico timeout CDP con método controlado/id/paso/caso/duración, sin params/URLs/texto/errorraw; resultados agregados probes. Distinguir local focus-settle deadline/global work deadline/timeout real sin cambiar fallos aPASS. Ajustar exclusivamente presupuesto finito de matrix: timeout máximo180s, operación180s/supervisor195s con15scleanup; no nuevos arranques automáticos ni reducción de escenarios/capturas. Hipótesis presupuesto75s agotado no causa demostrada sin evidencia.
- Captura unfocused del mismo nodo correlacionada con focused/restored, sin scroll instrumental ni focoDOM/alterartransiciones. Outline:auto permanece geometría no modelada y acreditación automática INCONCLUSIVE. Etiquetar exclusivamente candidato de revisión visual cuando se cumplen identidad/foco/SETTLED/capturasestables/indicadorcontrastado y geometría visible/guard clipping; no saltar clipping/oclusiones/isolation ni adjudicar por CSS. Pares de imágenes completos para evaluación independiente de indicador realmente pintado visible. Raw/legacy preservados.
- Aceptación: regresiones diagnósticos/sanitización/deadlines/negativos native/clipping/unfocused; revisión sinbloqueantes, manifiesto HEAD+rutasuntracked+hashes autorizados yBUILD_ID fresco/correspondiente; matrix6/6casos36/36estados24/24previews con teclado/API/paridad/semántica/overflow ycleanup. VisualUX por cada candidato native con ruta literal/estado/contraste visible/región/capturas sincronizadas; candidato no esPASS y cualquier inconcluso impide acreditar criterio. Verifier consolida evidencia final porcriterio sin nuevo runtime. No WCAGcertificación/teléfono/lector/monetizaciónreal.
- PresupuestoCore15min/review8min≤2rondas/verifier12min/UX8min; comandosfocal60s/gate120s/unamatrix180s/supervisor195s. Primerfalloinespertado detener sin retry; cambiosproducto o causesfueraScope exigen aprobación separada. Hashes permitidos únicamente runner/suite/fixture sintético/esta spec/runnerdoc; no secretos/PII. Fuentesproducto listado literal de contexto, sinhashdeotrosarchivos. Padre no cambia docs hasta operación finalizada.

### FOCUS-CLIP-GUARD-VERIFY-01 reanudado tras PI-TEST-NAME-01 — 12-oct-2026, BLOCKED

- Usuario «lo autorizo» aprobó renamePi+README, registrado en specPi; orquestador conservó bytes suite, reviewer delta sin bloqueantes, todos escritores quiescentes antes del verifier único. Guardia clipping revisada no modificada; no UI/pagos/publicación.
- Verifier `ses_ecf04d2f5ffepDZ4U4LRFL1fdY`, desde12:33:30-05:00 WindowsAMD64/Node24.18.0/Chrome154.0.8037.98/Next16.2.12: sintaxis3scriptsPASS; NodePi21PASS/1SKIP(runtimeSDK sin argumento, no requerido rename)1,288s; QA73/73PASS4,596s; ESLintfocalPASS5,949s. Único npmruncheck fresco tras causa corregidaPASS90,730s,396/396tests30archivos/214páginas, Vitestno recogePi; doswarningslintajenos/avisoVitenobloqueantes. BUILD_ID `KdiYlEFISRJCdx8ZsXG87`.
- Una única matrix `node scripts/browser-qa.mjs --scenario matrix --port 3117 --timeout-ms 90000`, localhost raíz/Ready+HTTP200; FAIL/CDP_TIMEOUT76,412s (supervisor76,966s sin timeout). Tamaño/tema6/6, casoscompletos5/6, estados30/36DOMPASS y20/24previewsparidadPASS.1440dark soloCV/oferta, optimizaciones0 yestados0. Sinrelanzamiento.
- Cinco casos completos: tecladoTab/ShiftTab/Enter/Space real, tresoptimizaciones+unautosavesintéticos/caso. Focused/restoredSETTLED/capturasestables, pero15inconclusosoptimize(3/caso) `INDICATOR_GEOMETRY_UNSUPPORTED_OR_MISSING`; nunca convertir enPASSvisual. Legacy/rawpreservados/clippingparcialexplicado; toggle390intersección27×44/hitinterior theme-toggle, sininterferenciafuncionaldemostrada. Report25requestspermitidas104bloqueadas43fixtures/invalidApi0/targets0/CSP/sindescargas; no firewalluniversal niSSR acreditado.
- Verifier leyó una captura focused por combinación ycorroboró bordeCVvisible/recorteviewport/solapamientotoggle. Outlinebotón observado no sustituye contrastefocused/unfocused ni modelado nativo. Ningún defectoproducto confirmado.
- Manifiesto siete rutas untracked/HEAD0f3c95415dbb6020df38f9168ba082fbf5e05216 antes/después: runner477960102A9C828BE2C7197A81D0EBE53C4A8A9ADDB7993C6F09E6CB91FD5C8A; suiteQA4BD7270AA7C9722B33C0075BF553102C533F7EDCE66B94D031606C6A7BF7AC60; fixtureE8D495232C3A53CA830AA0F5B9E031BCF9DEC7542353AE898AB435E097653DB7; esta spec aloperarE3513A7F2FDDD90283C34AD276531D5D16ACE5D74E141ADF15AEC3CC7258CF18; runnerdocC9902D90D8267253F696AE16EFA81866AA4CDC705439BF6478A453879D6CAB84; suitePi `.pi/tests/config.node-tests.mjs` F2A835448D925CA99022072A6BB5B19B5E234885F1B4CFB878881F9FC21B6A01; README9EB7BEBF5DFE6720CED82BE0A77331ED0AAA88FA54007BF46D9C48CC9F64D28A. Fuentesproducto no hashadas; status92rutasliteralcontexto, no snapshotproducto general porhash. Actualizacionesdocs posteriores no renuevan evidencia.
- Artefactos base `C:\Users\Xhennos\AppData\Local\Temp\opencode`: `FOCUS-CLIP-GUARD-VERIFY-01-resume-manifest.json`, `FOCUS-CLIP-GUARD-VERIFY-01-resume-result.json`, `cvibe-qa-evidence-n2xfSb\report.json` ycapturas. Errorauxiliarquotingnode-electurareport corregidoconPowerShellsinrerunmatrix; wrapperexitcodevacío, FAIL acreditado porreporte no código inventado.
- Cleanupinterno/externoPASS: runner6620/Next8224/Chrome19676ausentes,3117/CDP62707libresIPv4IPv6,perfil4NRrtYeliminado; procesosQA0/HEADhashesstatuspreservados/índicevacío. Recursosdevueltosquiescentes, sindeps/servicios/cargos/commit/publicación.
- Diagnósticolectorposterior sin operaciones: reporte no conserva método/pasoCDP; último caso1440dark conCV/oferta trazados, optimizeausente. Causa concreta no atribuible; código pending387–397 no guardamethod ycatch1353solo código. BotónOptimizefocused/restoredoutlineStyleauto,width1px,offset0,shadow none; unfocusedoutline none,width3px. Medición719–720solo modela solid =>regionsvacías =>inconcluso891–896. Outline:auto no soportado explica15findings; no UIbug demostrado ni tratarauto como sólido paraPASS.
- Escalado dueñoorquestador, scopecorrectivo propuesto NO aprobado: solo runner/suite instrumentaciónsanitizada método/id/paso/caso/duración timeout sinparams/URLs/texto/erroresraw yprobesagregados; etiquetaexplícitaauto no modelado conservandoINCONCLUSIVE/regresiones. Runtime1440darkfinito yacreditaciónvisualnativa requieren contrato posterior, no otroarranqueautomático. Producto/QA siguenImplemented; teléfono/lector/identidadDOM/WCAGpendientes. GatePASS no cierra criterioMatrix6/6 ni foco.

### FOCUS-CLIP-GUARD-01 — Approved, 12-oct-2026

Estado al cierre de esta operación: Implemented; revisión del delta sin bloqueantes, verificación integrada BLOCKED por suite Node preexistente de Pi recogida por Vitest. No Verified ni matriz ejecutada. Registro de aprobación conservado abajo.

- Core `ses_ecf0e86aaffeJUJaxug0FnCy9r` modificó únicamente runner/suite: guard `clipPath`/`webkitClipPath`/`clip` propio/ancestral => `INDICATOR_CLIPPING_UNSUPPORTED`, INCONCLUSIVE incluso con hits positivos; no registra valores/URLs de clipping. Tres regresiones, 73/73NodePASS. Review `ses_ecf0ba01affei4O9JRVsncxAf7`, ronda1 del delta, sin bloqueantes estáticos; bloqueo específico clip-path cerrado, sin reabrir rondas previas.
- FOCUS-CLIP-GUARD-VERIFY-01, verifier `ses_ecf04d2f5ffepDZ4U4LRFL1fdY`, 12-oct2026 12:00:26–12:01:12 -05:00 WindowsAMD64/Node24.18.0/Chrome154.0.8037.98/Next16.2.12 declarado: sintaxisPASS, 73/73NodePASS4,179s y ESLintfocalPASS3,288s. Único npmruncheckFAIL16,052s: 396tests/30archivosproductoPASS, Vitest falla suite `.pi/tests/config.node.test.mjs` «No test suite found». Build no ejecutado; sin BUILD_ID fresco. Dos warnings lint ajenos sin errores.
- Manifiesto literal previo/posterior corroborado en `C:\Users\Xhennos\AppData\Local\Temp\opencode\FOCUS-CLIP-GUARD-VERIFY-01-manifest.json`, HEAD0f3c95415dbb6020df38f9168ba082fbf5e05216, cinco rutas untracked: runner477960102A9C828BE2C7197A81D0EBE53C4A8A9ADDB7993C6F09E6CB91FD5C8A; suite4BD7270AA7C9722B33C0075BF553102C533F7EDCE66B94D031606C6A7BF7AC60; fixtureE8D495232C3A53CA830AA0F5B9E031BCF9DEC7542353AE898AB435E097653DB7; esta spec al operarAB92F150E7F67F87698BDA0B24A7B57B961A5C35B6C6FE4A7D73A6E6AAC9E331; runnerdocDAB5A489D3DD42C352124DE05E76549C92326B985B3B8E482CB2965FF713414C. Actualización documental posterior no renueva evidencia.
- Primer fallo detuvo sin retry/matrix; 92entradasstatus preservadas/índicevacío, puerto3117libreIPv4IPv6/procesosQAausentes; todos quiescentes y sin servidor/browser creado. Todos criterios matriz pendientes. No servicios reales/cargos/publicación.
- Orquestador constató causa de integración: suitePi importa `node:test`, Vitestconfig sin exclusiones específicas; dos referencias literales en `.pi/README.md`. Propuesta pendiente de autorización separada: renombrar suite a `.pi/tests/config.node-tests.mjs` y actualizar únicamente ambos comandos README, sin alterar contenido/tests/config. Tras aprobación, revisión y gate fresco seguido de única matriz. Dueño orquestador; sin bypass del gate ni modificación Pi implícita.

- Usuario aprobó «vale entonces hazlo» tras propuesta explícita de correctivo separado: detectar `clip-path` no modelado como inconcluso, negativo del indicador oculto con interior accesible, revisar únicamente delta y ejecutar una matriz de seis combinaciones si la revisión queda sin bloqueantes. No reinicia las rondas del paquete anterior ni autoriza UI/pagos/publicación.
- Core único escritor de `scripts/browser-qa.mjs` y `scripts/browser-qa.node-tests.mjs`; fixture lectura. Orquestador único docs/memoria. Revisores lectura tras escritor, máximo dos rondas de este delta. Verifier único build/.next/puertos/browser propio después de revisión. Preexistentes preservados, HEAD0f3c954 e índice vacío; puerto3117 libre. Agentes anteriores quiescentes y recursos transferidos expresamente.
- Scope: guard conservador de clipping no soportado propio/ancestral, sin reconstrucción de formas arbitrarias; conservar positivo del perímetro sobre fondo ancestral sin clipping. Añadir negativo `clip-path: inset(0)` con outline exterior totalmente oculto, interior accesible y hits exteriores sobre padre. Conservar raw/legacy, estabilización, teclado, aislamiento, API/paridad y escenarios previos. Geometría no soportada nunca PASS.
- Aceptación: regresiones positivas/negativas, revisión final sin bloqueantes, manifiesto corroborado, seis casos320/390/1440 claro/oscuro con evidencia correlacionada y adjudicación trazable, cleanup IPv4/IPv6. No certificar WCAG/teléfono/lector ni IA/pagos reales. Inconclusos impiden cierre del criterio afectado.
- Presupuesto: Core10min/comandos60s; revisión8min hasta2rondas; verifier12min, una matrix90s/supervisor105s con reserva cleanup. Un único gate `npm run check`120s si correspondencia build no acreditada. Primer fallo inesperado detiene sin relanzamiento. Defecto UI requiere scope aprobado separado.
- Huellas permitidas solo runner/suite/fixture sintético/esta spec/runnerdoc; HEAD/buildID/entorno sin secretos. No hash de credenciales ni PII. Verifier puede registrar manifiesto literal de fuentes no sensibles del build sin leer datos personales; un PASS histórico no acredita snapshot actual. Cambios relevantes invalidan evidencia afectada.

### Retoma FOCUS-SETTLED-01 — 12-oct-2026: Implemented, cierre bloqueado

- Usuario aprobó retomar el alcance existente: «retomemos el cierre acotado del qa de foco». Sin extensión a UI, servicios reales ni publicación. Orquestador docs/memoria; Core exclusivamente runner/suite; revisión independiente en dos rondas y verifier diagnóstico final, todos quiescentes.
- Los scripts preexistentes ya contenían estabilización/adjudicación; se preservaron. Core corrigió sombras transparentes y presencia/foco documental, y después exigió muestras del perímetro del indicador diferenciado con clipping rectangular y oclusión. Raw/legacy conservados, sin cambios en fixture ni src.
- Review ronda1 detectó acreditación por interior visible con outline totalmente recortado; corregido para geometrías soportadas. Ronda2 final mantiene bloqueo medio: `clip-path` propio/ancestral no modelado puede recortar el indicador mientras los hits exteriores sobre el padre permiten acreditar foco. No es defecto confirmado de la UI. Identidad por índice/tag/presencia sigue limitada, sin identidad DOM estricta ni certificación WCAG.
- Escalado al orquestador, sin tercera ronda automática. Scope correctivo pendiente: únicamente `scripts/browser-qa.mjs` y `scripts/browser-qa.node-tests.mjs`, detectar clipping no soportado y clasificar inconcluso; negativo `clip-path: inset(0)` con interior accesible y hits exteriores sobre padre. No reconstruir geometrías arbitrarias ni cambiar producto. Revisión final sin bloqueantes y matriz única siguen pendientes; no ejecutar matrix con oráculo bloqueado.
- FOCUS-SETTLED-DIAG-01, verifier `ses_ecf04d2f5ffepDZ4U4LRFL1fdY`, 12-oct-2026 11:39:46 -05:00: Windows AMD64/Node24.18.0/PowerShell5.1; sintaxis ambos scripts PASS, 70/70 Node PASS en4,351s, whitespace completo tres untracked PASS. Diagnóstico global BLOCKED; sin gate producto/build/browser/matrix.
- HEAD `0f3c95415dbb6020df38f9168ba082fbf5e05216`; runner SHA256 `1BA21AA4CF69DB31C0A031FF7F8B1B2ADF0CBC71429829B3E00EF5B663DA4BC2`; suite `F79E9B7A15558FA2F0033582AF2AAFD00730A85AD2F589F6C74311D4362093DC`; fixture sintético intacto `E8D495232C3A53CA830AA0F5B9E031BCF9DEC7542353AE898AB435E097653DB7`. Verifier corroboró antes/después; 92 entradas status preservadas e índice vacío. Actualización documental posterior no renueva evidencia de producto ni modifica huellas de scripts.
- Puerto3117 sin listeners IPv4/IPv6 y procesos QA ausentes antes/después; ningún servidor/browser creado. Sin servicios, cargos, commit/push/deploy. Teléfono/lector/monetización y evidencia requerida de producto siguen pendientes; no Verified.

### FOCUS-SETTLED-01 — Approved, 08-oct-2026

- Aprobación usuario: «termina lo que hace falta entonces», continuación explícita del correctivo de observabilidad propuesto en FOCUS-SYNC-01. Orquestador registra aprobación antes de edición. Solo herramientas QA sintéticas; no producto/servicios externos/cargos/commit/release.
- Core exclusivo `scripts/browser-qa.mjs` y `scripts/browser-qa.node-tests.mjs`; fixture solo lectura. Principal docs/memoria. Revisores solo lectura tras escritor; verifier único build/browser/puertos propios. Cambios previos y HEAD0f3c954 preservados, índice vacío.
- Esperar estabilización acotada de muestras focused/unfocused/restored antes de medida/captura; comparar geometría/nodo/foco y propiedades efectivamente pintadas por separado, conservando estilos brutos. No desactivar transiciones ni sustituir teclado por focus DOM. Plazo agotado debe resultar inconcluso, no PASS.
- Registrar intersección del toggle y hitpoint interior real de solapamiento. No activar ni mover el toggle como sustituto de evidencia. Screenshot y datos correlacionados sin scroll instrumental intermedio.
- Conservar resultados legacy y los seis históricos. Añadir adjudicación explícita del criterio actual: rect completo dentro del viewport no es requisito de foco visible; clipping por viewport documentado no es por sí solo fallo. Acreditación exige nodo/foco correctos, muestras estables, evidencia de indicador diferenciado efectivamente pintado y porción visible no totalmente ocluida. Superposición parcial sigue registrada y no certifica edición física. No suprimir fallos de aislamiento, API, paridad documental, teclado o semántica. Toda excepción al resultado legacy debe ser explicada en el reporte; no convertir simple hit-testing en conformidad WCAG.
- Aceptación: tests positivos y negativos de estabilización/propiedades no pintadas/oclusiones, seis casos completos con clasificación trazable, legacy preservado, captura estable o inconclusión honesta, cleanup externo. Informe distingue QA local sintético de teléfono/lector/pagos no probados.
- Core15min/review8min máx2rondas/verifier12min; una matrix90s/supervisor105s y cleanup. Primer fallo inesperado detiene sin relanzamiento automático. Reutilizar build solo con correspondencia acreditada, si no un único npmruncheck120s.
- Huellas autorizadas solo dos scripts, fixture sintético, esta spec y runnerdoc; HEAD/buildID/entorno en manifiesto. Evidencia producto previa no se declara renovada por este paquete. Confirmar quiescencia antes de devolución. Defecto UI confirmado exige extensión de spec antes de editar `src`.

### Seguimiento FOCUS-SYNC-01 — Approved, 08-oct-2026

Estado de este paquete al cierre: Implemented. FOCUS-SYNC-VERIFY-01 y UX-FOCUS-SYNC-READ-01 completados; matrix FAIL, no Verified. El encabezado Approved conserva el registro de autorización anterior a las ediciones.

- Usuario aprobó continuar con la recomendación mediante «haz lo que recomiendes». Orquestador delimita esta fase a herramientas y evidencia local sintética; no autoriza cambios de producto, servicios reales, cargos ni publicación.
- Escritor Core exclusivo: `scripts/browser-qa.mjs` y `scripts/browser-qa.node-tests.mjs`. Fixture de solo lectura. Principal exclusivo: esta spec, runnerdoc y memoria. Revisor de código lector después del escritor; verifier único dueño del build, servidor, navegador propio y artefactos tras revisión.
- Añadir rect completo, scroll, visualViewport, intersección visible, hit-testing de múltiples puntos y caretColor; captura focused/restored sincronizada sin scroll instrumental entre medida y screenshot. Observar continuación Tab tras loading/error y geometría del toggle. No borrar los seis hallazgos históricos ni rebajar silenciosamente el oráculo; distinguir clipping, oclusión, indicador y evidencia inconclusa.
- Preservar controles nativos, aislamiento de red, escenarios smoke/delivery, comparaciones CV/PDF y ausencia de descargas nuevas en matrix. Sin `src`, configuración, dependencias, secretos, PII ni índice Git.
- Aceptación: evidencia por seis casos, medición y captura correlacionables, clasificación justificada, pruebas focales y revisión sin bloqueantes; una operación matrix con cleanup IPv4/IPv6. Teléfono/lector/visibilidad física permanecen pendientes.
- Presupuesto: Core 15 minutos, revisión 8 minutos (máximo dos rondas), verifier 12 minutos; operación matrix 90 segundos y supervisor 105 segundos con reserva de cleanup. Primer fallo inesperado obliga a detener y devolver evidencia, sin relanzamiento automático.
- Manifiesto con HEAD, rutas literales incluidas untracked, SHA256 permitido solo de los dos scripts, fixture sintético, esta spec y runnerdoc; build ID/entorno sin secretos. Reutilizar build solo si su correspondencia puede acreditarse; si no, un único gate `npm run check` por verifier. Cambios relevantes invalidan evidencia afectada.
- Servicios reales de monetización quedan para un contrato posterior con entorno y efectos explícitos; esta autorización no implica mutaciones de PostgreSQL/Clerk/Stripe.

### Evidencia posterior FOCUS-SYNC-VERIFY-01 — 08-oct-2026

- Core `ses_ee1b01393ffedXPpvUVOmrNj5c` cambió exclusivamente runner/suite Node; code-reviewer `ses_ee1aa47fdffenJIqQBK8K5IbJE` ronda1 sin bloqueantes estáticos. Verifier `ses_ee1a85a07ffea6e52Q3o6K7OtB` confirmó huellas antes de operar; UX `ses_ee1a321e1ffednz0dZctuysfBo` leyó capturas después de cleanup. Sin cambios de producto.
- HEAD `0f3c95415dbb6020df38f9168ba082fbf5e05216`; Windows x64 / Node24.18.0 / Chrome154.0.8037.98 / Next16.2.12. Una `npm run check` fresca: exit0,42,968s,396/396tests30files/214páginas; BUILD_ID `rDGLrtVE67Sl98aPd4751`. Gate focal47/47Node,sintaxis/lint/whitespacePASS. No reutilizó build anterior sin correspondencia acreditada.
- Manifiesto previo y posterior: runner SHA256 `4DFAB08C33B3DA50E0FD2848910AB6DBE3A416491368B599FA115615551AB885`; suite `36636DDF8950C3F2E86312F32E15007A1B0D4732A7F0238D3814343AEB1E2859`; fixture `E8D495232C3A53CA830AA0F5B9E031BCF9DEC7542353AE898AB435E097653DB7`; esta spec al operar `723B3D086FF2427205A6D99EA19B0B0A391AC2E125ED5A211FAB432BEDD5C32B`; runnerdoc al operar `60C9B62FB0778C81674116617236F8C977AFE0A11FD097355C2B4D8B1C8599FD`. Todas untracked; índice vacío/status mismos. Actualización documental posterior no modifica scripts ni acredita un snapshot nuevo de docs.
- Una matrix23,505s FAIL/MATRIX_PRODUCT_FINDINGS, sin timeout/rearranque: seis casos completos,36/36contratosDOM,24/24previewPASS,Enter/Space y reintento reales. 132capturas bracketed:39estables/93cambiaron exclusivamente estilos; geometría/nodo/foco iguales. No scroll instrumental intermedio, pero evidencia del indicador sigue inconclusa. Findings actuales por caso (inconclusas/no acreditaciones):320light9/5,dark10/4;390light9/5,dark9/5;1440light8/6,dark8/6. No se confunden estos resultados adicionales con los seis históricos.
- Clasificación histórica:390CVlight/dark recty827,391h280bottom1107,391,visible72,609px; centro fuera del viewport y cinco hitpoints visibles positivos, borde/caret observados. Toggle intersección27×44px confirmada visualmente, sin bloqueo funcional demostrado.1440CVbottom934/visible266 y ofertabottom911/visible289 en ambos temas, centro/hitpoints positivos/borde/caret visibles: recorte de viewport no demuestra ausencia de foco. UX no confirma bugCSS de indicador ni infracciónWCAG por rect parcial; no borrar findings ni convertirlos a PASS.
- LoadingBODY→TabCargarEjemplo; error→TabsummaryFAQ; reintentoSpacePASS. Toggle44×44alcanzado naturalmente en seis casos sin activar. Documento visible/hasFocus en esta sesión no acredita ventana física, lector ni teléfono.
- Artefactos sintéticos `C:\Users\Xhennos\AppData\Local\Temp\opencode\cvibe-qa-evidence-CEWyNG`:report.json y capturasfocused/restored/after-tab. Red25permitidas100bloqueadas48fixtures,APIinesperadas0/targets0/CSP; sin descargas nuevas/backendIAClerkStripe operativos. No certificar firewall universal/SSR ni ausencia de consola completa.
- Cleanup interno/externoPASS:Next18760/Chrome15276ausentes,3117/59204libresIPv4IPv6,perfilBdk8THeliminado. Recursos quiescentes devueltos; sincommit/push/deploy.
- Bloqueo escalado al orquestador: observabilidad requiere estabilización acotada y comparación de propiedades efectivamente pintadas, conservando datos/oráculo legacy; muestrear intersección del toggle. Propuesta no implementada, sin segundo arranque automático. Producto permanece Implemented; teléfono/lector/externos pendientes. Monetización real exige contrato de entorno/efectos separado, sin cargos implícitos.

### Historial FIX-IDENTITY-FOCUS-VERIFY-01 y UX-FOCUS-EVIDENCE-01

- Verifier ses_ee35f5b51ffehh6OqzkjqFakZG únicaopmatrix20,490s exit1MATRIX_PRODUCT_FINDINGS, no fallooperacional. HEAD0f3c95415dbb6020df38f9168ba082fbf5e05216/BUILD_IDZxfmsolaRAFj8i6K2TkJl/WindowsNode24.18.0Chrome154.0.8037.98. Gateactual396/396test30files/214páginasPASS y41NodePASS;Bcuentas distinto scopeprobado condependenciasmocks.
- Cobertura6casos320/390/1440×900clarooscuroefectivos,6estadosporcase(loading,errorprevisto,pending,applied,removed,nochanges).320light/darkPASSrunner;390light/dark1findingCVporcase;1440light/dark2findingsCVofertaporcase. No restoomitido.
- Enter/Space/Tab/ShiftTabreales,3POSToptimize1autosavepercase,no duplicados/APIinesperadas.36/36contratosDOMmsgs/pass y24/24previewcomparacionesfuente/applyreformulaciónúnica/fuenterestituida;focresultpending/nochanges ycontrolapplied/removedPASS. Sin overflowpage/preview/controls en36estados, no layoutcontrolfailed.
- CriteriofocoNOacreditadocompleto:6KEYBOARD_FOCUS_NOT_ACCREDITED porrectfullvisiblefalse ycentrohitfalsemobile. Indicadoresestilosdiferenciados/restaurados, no defectoringCSSconfirmado. hasFocus6/6 adquirido,visibilityhiddenpreservado yphysicalWindowVisibilityNOT_VERIFIED; sinlectorreal/físico.
- UXreader ses_ee2612676ffejH4QvzJXKTuRyp sololecturareport/capturas permitidas:4desktopLIKELYmeasurement (fullrectviewportnoequivaleWCAGFocusVisible/NotObscured);2mobileINCONCLUSIVE(centerfueraoobstruidono distinguido). Ringcontrasttokens4,64:1claro/5,58:1oscurocontra backgroundspero no prueba geometría/caret. Capturasinitialsonantesfocus, nosyncconrectguardado. BODYtraserrorobservadoen6cases,noinfracciónWCAGautoconfirmada/retryreachable. Toggleoverlapvisiblesinacciónbloqueada demostrada. NoUIedits autorizados por estosdatos ni findingsborrados.
- EvidenciaTemp/opencode/cvibe-qa-evidence-EKXr8w/report.json y{caso}-initial.png/{caso}-{estado}.png/{caso}-{estado}-preview.png. Verifierleyómuestra6cases/error/adaptación;UXleyóinitialmobile/desktop,pending,error/applied autorizados. Sin nuevasdescargasporviewport.
- Red25permitidas85bloqueadas48fixtures:percaseperfilGET1/usageGET3/autosavePOST1/optimizePOST3,ceroAPIinesperadas/targets0,CSPaplicada,mockedBackendtrue/MCPfalse. No handlersAPIoperativos/backendIApagos enmatrix ni firewalluniversalcertificado.
- Cleanup internoexternoNext4256Chrome12936ausentes,3117/52407IPv4IPv6libres,perfilcF6Ydvremoved. StatusHEADíndicevacío/hashescódigoantesdespuésidénticos;recursosdevueltosquiescentes. FuentehashfinalscriptsspecNative/manifiestocredit-focus,closuredocdespuésnogeneraprobadeotrocode.
- Seguimiento NOejecutado: rect{x,y,w,h,right,bottom},scroll/visualViewport/visibleintersection,multiplehitpoints/caretColor y screenshotfocused/restoredSINscrollinstrumentalintermedio; transicionesCTAloadingerror+Tabcontinuación ytargettoggle. Dueño orquestador prepara alcance de evidenciamínima, UI solo trasconfirmar defecto yscopeapproved/escritorimplementer-ui. Pendientesteléfono/lectorreal/visibilidadfísica/negativosOS, noVerified.

### MATRIX-QA-VERIFY-02 — cobertura parcial y cierre operativo 08-oct-2026

- Autor verifier task ses_ee35f5b51ffehh6OqzkjqFakZG. Gatefocal sintaxis/lintPASS,38/38NodePASSen1,582s/total4,748s. Inspección correctivo Storage con session y flag verdadero tras éxito, no tercera revisión independiente. Código de producto/HEAD/status/BUILD_ID coincidentes con gate01: build4zVQM2MgDf-ZaoY87Hp_6 reutilizado, sin rebuild adicional de producto por cambio soloQA.
- UNA operación02posteriorcausaconfirmada FAIL MATRIX_STATE_NOT_OBSERVED exit1en6,047s. Ready/HTTP200trasdosprobes observados, localhost3117raízsinquery. No timeout delsupervisor.
- Criterio matrix6casos BLOQUEADO: únicamente320×900light tamaño/tema efectivoPASS/storageResetcompletado;320dark/390light/390dark/1440light/1440dark OMITIDOSporparada. No estados ni screenshots, no certificar matrixcompleta.
- Criterio teclado PARCIAL: camposCV/oferta/botónoptimize alcanzados porTab; ShiftTab/Tabrestauración y estilos/hit-testing positivos para targets, pero validaciónvisualnoacreditada. ActivaciónEnterenvióinput sinPOSToptimize observado (contador0), loadingnoobservado. Space, resultados, confirmación/retirada, overflow/semántica y focoresultados PENDIENTES.
- Evidencia Temp/opencode/cvibe-qa-evidence-GEOSOx/report.json leído; solo reporte, sin imágenes/descargas nuevas. Traza hit:false en enlace no basta para defecto; findingsvacíos no sonPASSsinmediciones.
- Aislamiento: CSPaplicada,20requestspermitidas/14bloqueadas/3fixtures,GETperfil1/GETusage1/POSTautosave1/POSToptimize0/ceroAPIinesperadas/extratargets0. Matrixsinallowdownloads/descargas, sinlector/dispositivoreal. No handlersAPIoperativos ni IA/pagos; no firewalluniversalSSR probado.
- CleanupinternoEXTERNOPASSNext5804/Chrome5272ausentes,3117/65262libresIPv4IPv6,perfilvaLRa2eliminado. Recursosdevueltosquiescentes, MCPpersonalintacto, statusHEADíndicevacíoantesdespuésidénticos.
- SnapshotHEAD0f3c95415dbb6020df38f9168ba082fbf5e05216; WindowsNode24.18.0Chrome154.0.8037.98. Cinco rutasuntracked manifiestoSHA256: runnerA4BAE5359A1603E43B6543735CF6DD9D8EFDAFB00F302E890008EBB4006A9FF9; suite31FB76CFB33B1C6505E8E9F5AEB92759F3E0252903463D96A82BDD95785B4068; fixtureE8D495232C3A53CA830AA0F5B9E031BCF9DEC7542353AE898AB435E097653DB7; esta specaloperar6721EA09C63AF845B1D5C0A2C9CF7D35E2B368A4B508DC076A84B558D210A0B8; runnerdocaloperarCA7C5029AB967969907B59E5E4A44D4511A45642B1A7632D60FD24856B89E3D0. Actualización documental posterior no altera scripts ni se confunde con snapshotoperado.
- Bloqueo escalado, dueño orquestador: atribuir Enter sin request antes de nuevo intento. Scope correctivo propuesto (NOimplementado): clienteInput.dispatchKeyEvent, diagnóstico de activación nativa Enter/Space en documento sintético aislado primero, observar botónhabilitado/events sanitizados si imprescindible en app. scripts/browser-qa.mjs:591-595 envía Enter keyDown/keyUp sin text/char; hipótesis de activación incompleta CDP, no causa demostrada. No sustituir Enter por click ni rebajar aceptación. Requiere contrato nuevo y checks focales/diagnóstico/una operación futura; dos rondasreviewsagotadas registradas, sin tercerbucle.

### Escalado MATRIX-CDP-DIAG-01 — 08-oct-2026

- Core terminó tres scripts y38tests, code-reviewer ronda2 final sin bloqueantes tras corregir mensajes/semántica que no afectabanPASS y decoración constante confundida con foco.
- Verifier MATRIX-QA-VERIFY-01: sintaxis/lint/38testsNodePASS y UNA npmruncheckexit0en31,381s,307/307pruebas/214páginas, BUILD_ID4zVQM2MgDf-ZaoY87Hp_6. UNA matrixFAILCDP_COMMAND_FAILED en2,173s antes de requests/estados;320lightINCOMPLETE/restoomitido. Sin defecto de producto demostrado ni relanzamiento.
- Reporte Temp/opencode/cvibe-qa-evidence-FGxdb8/report.json, único artefacto; no screenshots. Cleanup interno/externoPASSNext16820Chrome5704ausentes,3117/54449IPv4IPv6libres,perfilO3EBYPeliminado.
- Diagnóstico interno puntual autorizado porprincipal: UNChromeaboutblank/perfilfresh, sin app/Next/repoedits. MATRIX-CDP-DIAG-01exit0en974ms confirmó Page.navigatepagePASS; Storage.clearDataForOriginbrowserFAILcode-32603; mismocomandoensessionpagePASS. Chrome6528ausente/CDP50199libreIPv4IPv6/perfilcD9pc8eliminado. Evidencia sanitizada en retorno del verifier; no rawerrors.
- Alcance correctivo aprobado pororquestador el08oct dentrotoolsQAusuario: scripts/browser-qa.mjs transmitir sessionexistente en Storage.clearDataForOrigin y marcar syntheticStorageReset:true únicamente tras comando completado (antes false). Dueño exclusivo principal trasdevoluciónquiescenteCore/verifier. No cambiar políticas ni otro comportamiento, src o config. Las dos rondas de revisión están agotadas: escaladoalprincipal sin tercera ronda; checks pendientes de identidad del correctivo y gatefocal porverifier, una operaciónmatrixposterior a causaconfirmada. No presentar inspección del escritor como revisión independiente.
- Autorizar nuevoverifiertrascorrección: gatefocal yUNA matrix90s/105s, buildprevio fresco reutilizable si producto/BUILD_ID trazables; no rebuild necesario por scriptsQA únicamente. Ante siguiente fallo detención y reporte; no bucle de correcciones automáticas.

- Core: sintaxis/testsNode/lint focal, sin build ni browser. Code-reviewer después de escritura; máximo dos rondas. ai-quality-review únicamente si se cambia comparación documental/extractor/oráculo.
- Verifier único tras terminar escritores/revisores: gatefocal y buildtrazable. .nextBUILD_IDprevioS_mRf9S5V_C-XKR7kJTin solo reutilizable con identidad trazable; si faltase, una ejecución npmruncheck<=120s.
- Manifiesto HEAD, rutasliterales3scripts+estaSpec+runnerdoc, SHA256 únicamente esas rutas no sensibles autorizadas, BUILD_ID y Windows/Node/Chrome sin secretos. Hashproducto solo rutascódigo noPII permitidas explícitamente en encargo verifier.
- UNA operaciónmatrix plazo90s/supervisor105s/reserva15scleanup; readiness15s/3probes. No runtime relanzamiento automático; primer fallo inesperado/aislamiento/cleanup detiene. Hallazgos layout/semántica pueden registrarse como resultados de producto sin corregirlo ni fingirPASS.
- Lectura de artefactos porverifier y UXreview de screenshots/report permitida después, sin navegador compartido ni edición. Registrar cobertura real, no Verified si checks requeridos quedan pendientes/bloqueados.
- Gate/config/producto no equivale a teléfono. Entregar recorrido físico concreto al usuario para móvil, descarga/aperturaPDF y lector si corresponde.

## Decision Record

Continuación del QA aprobado; no arquitectura nueva. Monetización en paralelo es lectura baseline sin spec retrospectiva, no autorización de arreglos ni cargos.
