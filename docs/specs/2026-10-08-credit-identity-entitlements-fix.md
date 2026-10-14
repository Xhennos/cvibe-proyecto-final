# 2026-10-08 — Aislamiento de cuentas y beneficios permanentes/temporales

## Status

Implemented — usuario08-oct2026 «vale haz los cambios que hacen falta» y posterior «las apruebo» a las dos políticas propuestas: exigir sesión de la cuenta propietaria para beneficios vinculados (también tras cerrar sesión), anónimos nunca vinculados intactos; preservar filas y saldos sin fusionarlos, restaurar carta permanente solo con evidencia inequívoca Premium y dejar ambiguos para reconciliación. Implementación, revisión final independiente y gate local del snapshot aprobados; concurrencia/migración PostgreSQL real y servicios externos pendientes, no Verified integral. No se ejecutaron migraciones reales, cargos ni publicación.

## User Outcome

Una cuenta no recibe saldo o beneficios de otra; la carta por suscripción expira con la suscripción y una compra Premium permanente no se pierde al suscribirse/cancelar. Preservar saldos y compras legítimas.

## Scope

- Plan FIX-PLAN-02 paqueteB, lectura baselinePAYMENT-READINESS-02. EscrituraCore exclusiva src/lib/creditsDb.ts,src/lib/clerk.ts, nuevo src/lib/creditIdentity.ts,src/lib/__tests__/credits.test.ts y nuevas suites clerk.test.ts/creditIdentity.test.ts/creditEntitlements.test.ts/creditConsumers.test.ts en src/lib/__tests__.
- Ampliación correctiva de pruebas aprobada porprincipal08oct tras primera entregaquiescente: src/app/api/optimize/__tests__/route.test.ts, mismo dueñoCoreB. Únicamente adaptar el mock de resolución de identidad al nuevo coordinador, conservando las cinco regresiones/expectativas de fidelidad existentes. Motivo confirmado: suite legacy mockeaba resolveCreditUid pero no resolveCreditIdentity y devolvía503 antesIA. No es autorización de cambiar criterios de fidelidad o producto.
- Ampliación correctiva aprobada pororquestador08oct ANTESedits, tras reviewronda1B-01/B-SEC-01: src/app/api/profile/route.ts ysrc/app/api/auth/me/route.ts, dueñoCoreB; tests dentro src/lib/__tests__/creditConsumers.test.ts. Solo manejar rechazo del helperClerk compartido enprofilePOST/DELETE yauthmeGET con503JSONgenérico antespersistencia, no anonfallback ni authenticated:false antefalloSDK; conservar éxito/logoutgenuino/GETperfilactual. No alterarprofileDb ni propiedadCV ni otras reglas de persistencia, no cerrar auditoría deperfil. Esta corrección de integración es necesaria por cambiofailclosedidentity aprobado; no nueva política comercial.
- Ampliación técnica aprobada pororquestador08oct antesedits dentro políticas yfixes aprobados usuario: src/app/api/usage/route.ts,src/app/api/checkout/route.ts,src/app/api/optimize/route.ts,src/app/api/scan/route.ts,src/app/api/cover-letter/route.ts. Necesaria para resolución explícita de UID/token seguro, rotación de cookieajena conservando count y errores503sanitizados. No cambiar esquemas de éxito ni prompts/proveedores/flujo de optimización.
- Lectura webhook,usage/credits/db/request/types/site ytests, perfil/profileDb únicamentepara advertir dependencias, sin escribir perfil/persistenciaCV. Preservar trabajo ajeno src/prompt/cvDocument/UI.
- Principal único specs/ADR/03API/memoria; Core sinservicios/DBreal/Stripe/cargos. Tests conClockcontrolado/SQL/Clerk/Stripe/IA simulados; concurrenciaPostgresreal separada.
- Identidadcorreo recuperable únicamente verificado yfila elegible vinculada atómicamente; no devolver UIDajeno ante cookiecompartida/conflicto/errorDB. Anónimosnuncavinculados conservan flujo actual.
- Separar UID de cookie/perfil del UID de créditos recuperado; no copiar UID de cuenta recuperada a cookie que podría recuperar perfilCVincidentalmente. Rotar cookieajena/logout cuando corresponda, conservarcount y saldo de filas intactas. Si la resolución falla, HTTP503genérico sinStripe/IA/consumo/reembolso posteriores, no fallbackUIDinseguro. Emitir token resuelto en respuestas posteriores/cualquier incremento gratuito; documentar nuevo casoerror503sinPII.
- Cartaperpetua porPremium compra ytemporal porsuscripciónactiva/confecha futura; preservarcomprapermanentealactivar/cancelarsubscripción yfronteraexpiración.
- Restricción baseline03-APIvigente: pdf_unlocked true tras CUALQUIER compra incluyendo subscription. No cambiar ni revocar PDFpermanente, no reinterpretar has_purchased como solocompraúnica. La propuesta inicial deplan PDFsoloactivasubscripciónfue descartada porcontratoexistente.
- Preexistentes HEAD0f3c95415dbb6020df38f9168ba082fbf5e05216; rutaspagoscleanbaseline; cambiossrc/UI/agentes/docs/scriptsajenos preservados.

## Non-Goals

- Reintentos/claimACK, loggingraw, idempotenciaporsesión yordenempates (riesgosmedios) quedan scopes posteriores.
- Cambiar precios/créditosporproducto/live/config/services; merge automático/mover/borrar filas o saldos; migracionesmanualesreales/cargos/commit/push/deploy.
- Dar acceso permanente nuevo por datos ambiguos sin política aprobada o revocar beneficios legítimos sin evidencia.

## Acceptance Criteria

- FixturesA/Bcookiecompartida,correo verificado/noverificado yfilaajena: no acceso/crédito/compra/reembolsoUIDdeotro.
- Atomicclaim/uniquenesscarreras/failureDB no devuelven candidatoajeno; saldos se conservan ynoescoger arbitrariamente variasfilasporcorreo.
- Carta de suscripción vencida/fechaigualnow/nula/inválida no activa derecho temporal.
- Premium→subscription→cancel ysubscription→Premium→cancel conservan derecho permanente de compra.
- Carta permanente en columna aditivaindependiente, nueva concesiónPremiumexplicita o grantPremiumhistórico inequívoco; premium_sourcepurchase histórico yhas_purchased no son evidencia suficiente. Backfill solo grantsPremium idempotente, sin borrar registros ni tocarPDF/saldos. Ambiguos preservadospara reconciliación.
- PDFpermanente de todosproductos sinregresión,20créditos/precios/firmacontratosintactos.
- Consumidoresusage/optimize/scan/cover-letter coinciden en derechos; pruebas completas con dependenciasoperativassimulated.

## Verification

### FIX-IDENTITY-FOCUS-VERIFY-01 — 08-oct-2026

- Autor verifier ses_ee35f5b51ffehh6OqzkjqFakZG. Code-reviewer y payments-security-review rondas2 finales sin bloqueantes; cierre del único hallazgo de integración del helperClerk enprofilePOST/DELETE/authmeGET. PaqueteAcontrolfoco reviewronda1sinbloqueantes, sin tocarUI ni emular foco.
- UNA npmruncheck exit0en34,605s:396/396pruebas30/30archivos, TypeScriptPASS,214/214páginas. AvisosUSER_AGENT/Viteexistentes, sinerrores. Selección independienteB7suites126/126PASS1,583s; autoreporteanterior137tests fue otra selección, no confundir conteos ni reemplazargatecompleto.
- GatesherramientasQA syntax/lintPASS,41/41Nodeen2,384s,total5,783s. EntornoWindowsNode24.18.0Chrome154.0.8037.98Next16.2.12. HEAD0f3c95415dbb6020df38f9168ba082fbf5e05216, BUILD_IDnuevoZxfmsolaRAFj8i6K2TkJl.
- Criterioaislamiento/count/token PASSlocal: A/Bcookiecompartida/logout,anonymousnuncavinculado,ownaccountotherdevice,Uidcreditseparadodelperfil/countpreservado/saldossinmerge. Correo primario verificado/identidadcoherente/ambigüedadclaim/racesunique/boundedretry/failclosed cubiertos conSDK/SQLsimulados.
- Criterioerrores503sinoperacionesposteriores PASSlocal: cincohandlerscréditos ysharedprofile/authme,erroresgenéricos/ceroStripeIAconsumoreembolso/persistencia, éxitos/logoutconservados.
- Criterioderechos PASSlocal: Premiumpurchasepermanentegrantinequívoco/concesiónexplícita,ambiguousnofalsegrant; temporalestadoactivefechaestrictafutura,fechaigual/pasada/nula/inválidarechazada;Premium↔subscription→cancelconservacarta. PDFpermanenteBasic/Premium/Subscription y20créditos/precios/successschemasintactos.
- Evidencia manifestliteral `docs/specs/2026-10-08-credit-focus-review-manifest.md`:16rutasB incl5altas código/tests,3scriptsQA/2specs/runnerdoc/manifest conhuellascomprobadasantesdespués. Aloperar specBshaE77A18EC64F78763D860DFDB210EBB6750606E7FBD2D28DFE736DEC03053521A/manifest47D190A51BF37E772CC9447F432E5EEA51466C6656E80284AAB902201C803DFD. Cierredocumentalposteriornoalteracódigooperado/hashesde16rutas, no presentarhashdocsanteriorcomoactual.
- Matrixactualmocks(NOejecuciónBhandlersreal) completó6casos/36estados/24previews/EnterSpace/conteosporcase3POSToptimize1autosavecorrectos,sinAPIinesperadas/layoutoverflow. FAILMATRIX_PRODUCT_FINDINGS6foconoacreditados; no bloquea gateBunit/build ni acredita pagos reales. Detalle/UXpend en specmatrix.
- CleanupinternoexternoPASSNext4256Chrome12936ausentes,3117/52407libresIPv4IPv6,perfilcF6Ydvremoved;status/HEADíndicevacíopreservados,ningúnprocesoownactivo. No DB/StripeClerkIA reales, staging/push/deploy.
- Pendientes externos: migración/backfilllazyenDBreal,locks/rollback/concurrenciaPostgresreal,ClerkStripeexternos,legacyambiguoreconciliación. RiesgosmediosclaimACK/logsraw/idempotenciasesión/orden ypropiedadprofileDb permanecen fuerascope, no certificados. SpecpermaneceImplemented, no seguridadtotal ni readinessliveVerified.

- Políticas aprobadas: (1)requireloginparaaccederfila vinculada inclusoal cerrar sesión, (2)legacyambiguosinmerge,solo recuperación permanente por evidencia inequívoca ycasosdudososreconciliación. Revalidar plan de rutas/contratos concretos antes de escrituras, no cambiar consumidores fuera de scopeliteral.
- Revisión code-reviewer/payments-security-review porriesgo, máximo2rondas despuésescritor; única verificaciónintegrada porverifier traswriters yreviews.
- Manifest HEAD/rutasliteralrealmenteeditadas incluntracked/hashessolocódigo/docsnosensibles/buildID/entorno; nohashsecrets/PII. Gatesfocus+productonpmruncheck; no DBStripe/Clerkreal.
- SpecnoVerifiedcon concurrenciaSQLreal/externalchecks requeridos pendientes. Registrar evidencia porcriteriofechada yseparar tests mocks de operaciones reales.

## Decision Record

Políticas aprobadas porusuario08oct «las apruebo»; registrar ADR al implementar. Conservar contratoPDFexistente. Cambios de esquema solo aditivos e idempotentes en código, sin ejecutar migraciones ni acceder a DB real; preservar registros, saldos y grants. Plan de implementación debe fijar identidad segura/legacy sin cambios comerciales adicionales.
