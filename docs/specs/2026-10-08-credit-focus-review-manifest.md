# Manifiesto de revisión — identidad/beneficios y control de foco

Fecha08-oct-2026. HEAD0f3c95415dbb6020df38f9168ba082fbf5e05216. Entorno previsto Windows/Node24.18.0/Chrome154.0.8037.98. Build previo no válido como gate del producto cambiado; requiere build integrado nuevo tras revisiones.

PaqueteB aprobado `2026-10-08-credit-identity-entitlements-fix.md`, política usuario «las apruebo». Principal calculó SHA256 exclusivamente de código/docs no sensibles enumerados. Ningún secreto/PII ni salida de configuración. WriterB quiescente; escritorA quiescente. Índice vacío. Cambios ajenos UI/prompts/agentes/config/docs anteriores excluidos del dictamen.

## Rutas literales B y SHA256 inicial

- src/lib/creditsDb.ts — 51D760202161E2B7250B8E8D3898D6D327D03FA200B24565042CFA4D8FB5DC02
- src/lib/clerk.ts — 77055F4E351BA733A17ED8CBF3AAC98FA828912129A7AE67AB295BE6643545C7
- src/lib/creditIdentity.ts (nuevo/untracked) — 4B71967DE4AE3F2A832669BBFF1C4822CFD73CE913ED30AA93A29892AFF377D1
- src/app/api/usage/route.ts — 416074002E0F62CA04E588A92B9C58FC8E5FAD9A4CF30CB1BE3864BF3B25A3F1
- src/app/api/checkout/route.ts — 0F363B323B434AF5AC5573130D7A0734D784C7815E193E12692552AC4C7A0E12
- src/app/api/optimize/route.ts — AA3CDC33DE58D172B68FDBDFD08C1F172C49DA2E03037A145F5A30196A2DF249
- src/app/api/scan/route.ts — A60C8A787A43E0EB07FD65BC0EB49133640E26E8EB9592ECD3EC3BE89D28BF3E
- src/app/api/cover-letter/route.ts — C9FA24B6D09FA95ADDE88C82689191D6FFF466A779E5EDA98768FFCE642E6E06
- src/lib/__tests__/credits.test.ts — EC334CC11B5C6AEBA893108479067424D7F502FE97B21593FB81DF1ACF36D294
- src/lib/__tests__/clerk.test.ts (nuevo/untracked) — 177F656F8AEF42472CD31CFD85FDD82C1D10F2BF47ADB7C23018F0798D57CB7E
- src/lib/__tests__/creditIdentity.test.ts (nuevo/untracked) — 0823B392622F1E3BCE73AEFDBF5BF72889F29BA69107E63F26315705FD2F332E
- src/lib/__tests__/creditEntitlements.test.ts (nuevo/untracked) — 37D5A289D7DA83C38ABAB5EF1F423729FB6E17BE857C31C51B47743CE4C24725
- src/lib/__tests__/creditConsumers.test.ts (nuevo/untracked) — 61B49E52220D5EC8FF67E92EF154C00411D71E5FA5CB93E4316C5F886EF10984
- src/app/api/optimize/__tests__/route.test.ts — 828D7000A0442EE2C394B5BE1C6F6AE17CB686B229BFD495944EB6E4C84060E0
- docs/specs/2026-10-08-credit-identity-entitlements-fix.md (untracked) — 418BA6928DF3B7BBD551B16B1D37F7FA49D199BDB6375D8AC93729FE7A60884C

## Delta tracked sanitizado identificado por principal

Las nueve rutas tracked B estaban limpias antes del paquete. `git diff --stat` frenteHEAD:100inserciones/81eliminaciones. Esto no incluye seisaltas código/spec untracked; revisar altas íntegramente, no omitirlas por diffGit.

- Cincohandlers: sustituyen import directo getUsageState/getClerkIdentity/resolveCreditUid por withCreditIdentity+CreditContext; POST conserva check413 primero y llama coordinador concookie, extrayendo handleCheckout/handleOptimize/handleScan/handleCoverLetter; GETusage llama handleUsage. Lógica interna comercial/IA/logs antiguos intacta. Nuevocoordinador aplica503genérico/tokenrotación; alta completa en archivo nuevo.
- Mockoptimize5regresiones: única sustitución resolveCreditUid mocked synthetic por resolveCreditIdentity mocked {creditUid:synthetic,usageUid:synthetic}, sin otras expectativas.
- credits.test: hasPremium fixtures cambianpremium_unlocked porpermanent_premium; elimina dos tests legacy resolveCreditUid (retornar ownuid/anon sinDB) trasladados/reformulados en nueva creditIdentity.test conmodelo seguro. No eliminar cobertura de saldo/compras ni claims heredados.
- clerk.ts: ausenciaAMBASconfig→null, parcial→Errorcontrolado; authuser sinid→null; exige currentUser.id coincide, usa correoPRIMARYverified, capturaerror→Errorcontrolado ynoanonfallback.
- creditsDb: import randomUUID; ALTERaditivo permanent_premiumfalse; backfilltrue únicamenteEXISTSstripe_grants productpremium. setPremium agrega permanente OR explicitunlockedpurchase. hasPremium consulta permanent_premium. isSubscribed active+enddatevalidfuturestrict>now. resolveCreditUid wrapper resolveCreditIdentity; nueva transaccióncookieFORUPDATE, rotateifforeign, ownrowprioridad, correo candidatosFORUPDATE yrechazoambiguidad, claimconditionalNULLorownRETURNING, COMMIT,ROLLBACK ysingle23505retry/releases. applyStripeCheckoutPremiumgrant actualiza permanent_premiumtrue. FuncionesclaimStripeEvent/complete/fail,logsraw,orden/idempotenciaevento excluidos sin cambios deliberados.

El especialista puede revisar el estado completo actual contra criterios de spec y baseline leído anteriormente en PAYMENT-READINESS-02; no depende de ejecutar Git denegado. Estas descripciones son contexto de delta, no prueba dinámica ni atribución de cambios ajenos. Revisores no recalcularán hashes si sus permisos lo prohíben; verifier sí comprobará manifiesto final.

## Actualización B para ronda2FINAL — 08-oct

Amplióscopeantesedits porbloqueanteconsensuadoB-01/B-SEC-01, mismospropietariosquiescentes. B ahora16rutas código/tests:14iniciales+profile/authme. Se sustituyen estas huellas delmanifiestoinicial:

- src/lib/__tests__/creditConsumers.test.ts — 104C42FB0DFAA859D3754B747B453F70D69FE3DC807D767688A77854E71F2FB0
- docs/specs/2026-10-08-credit-identity-entitlements-fix.md — E77A18EC64F78763D860DFDB210EBB6750606E7FBD2D28DFE736DEC03053521A
- src/app/api/profile/route.ts (nuevoenpaquete, trackedbaseline) — 9F1D2E6B92148B136E669C988761098240643285617F4E676391F33E546D009E
- src/app/api/auth/me/route.ts (nuevoenpaquete, trackedbaseline) — 9045F39C7DD5A983C2F88563BC3A72DCE1A83949AD4C9F5719C43A4F9F151D63

Delta correctivo sanitizado: captura del rechazo de getClerkIdentity únicamente en profilePOST/DELETE yauthmeGET, antespersistencia. JSON503genérico; profileGET/mutationsproperty/profileDb/cookiereglas/schemaséxito intactos. Authme no degrada a authenticated:false anteSDKfallo; logoutauténticoconservado. Mensajes error: No se pudo guardar tu perfil / No se pudo borrar tu perfil / No se pudo verificar tu sesión. Tests18nuevos para configuraciónparcial/SDK/incoherencia yno calls reading/saving/deleting despuésfallo máséxitos/logout.

AutoreporteB137testsPASSsietesuites/lint/types0,noindependenttests ni build/DBreal. DemáshuellasB/Ainitialidénticas esperadas; verifierfinalrecalcularáespecíficamentetodaslasrutascódigo ydocspermitidas. Revisiónronda2FINALsin tercerloop, codeAreadonly nochanges desde ronda1sinbloqueantes.

## Paquete A control de foco

- scripts/browser-qa.mjs — F7BF4549DDA23BA7ACCC04312473864A61A5234EE1E4BBCB78816DE35A44AF90
- scripts/browser-qa.node-tests.mjs — 8EDE704E549B5DA308C604F3593E053538433A0EB61C2BFFC8BBCF47D707E34A
- scripts/browser-qa.fixture.mjs (readonly sin cambio) — E8D495232C3A53CA830AA0F5B9E031BCF9DEC7542353AE898AB435E097653DB7
- docs/specs/2026-10-08-native-keyboard-qa-fix.md — 480E7E0F4EC75FD961DD29A27DD310754BCF0ED57D69CFBEF354B9DAF94B8AF8

Scripts/specuntracked: estado completo, historia anterior no atribuida al delta. CambiosAidentificados: screenshotinicialporcaso antesTab, Page.bringToFrontuna vezsessionpropia, observaciónboundedhasFocus yvisibilityhiddenconservada; keyboardtraceshasFocus/visibility; regressiontests3nuevos. Medida de precondición/observabilidad, no causa de fallo48TabBODYdemostrada. Sin focus emulado ni element.focus ni mousefallback;deadlinepreservado. Autor41testsNodePASS no prueba dinámicamatrix.
