# 2026-10-12 — Entrega de compras, reintentos y errores seguros

## Status

Implemented — ediciones terminadas14-oct-2026; revisión final/gate integrado se registran abajo, comprobaciones externas pendientes impiden Verified integral.

Approved by: usuario, 14-oct-2026, respuesta «hazlo» a la lista priorizada y recomendación explícita de completar1→2→3: comprobación Codex, aprobación de esta spec e implementación/revisión/gate local del primer paquete de pagos. Alcance exacto: recuperación/fencing de eventos, idempotencia adicional por CheckoutSession y sanitización checkout/webhook, pruebas sintéticas/esquema aditivo modelado localmente y documentación. No autoriza servicios/DB reales, cargos, migraciones reales, precios, orden de suscripciones, commit/push/deploy.

## User Outcome

Una compra recibe sus créditos/beneficios una sola vez y un reintento no abandona un evento pendiente. Fallos de proveedores generan mensajes controlados sin exponer URLs de pago ni contenido privado en logs/respuestas.

## Baseline y riesgos delimitados

Fuentes: AGENTS/workflow, contrato03-API258–305, spec2026-10-08-credit-identity-entitlements-fixImplemented yPAYMENT-READINESS-03 lector12oct `ses_ece15da82ffeGOOOAcwbrwnGAY`. SnapshotHEAD0f3c954 más contenidos locales, no códigoHEADsolamente. `claimStripeEvent` devuelvefalse para processed yprocessingreciente yhandlerresponde200; grants únicos por event_id no session_id; checkoutlogURL/detailerror ywebhooklograw. Son riesgos estáticos, no incidenteslive acreditados. Guardas identidad/beneficios previas no se reauditan ni revierten.

## Scope propuesto

- Rutas `/api/checkout`, `/api/webhook`; persistencia `stripe_events` ygrants de compra encreditsDb. Un solo implementer-core dueño exclusivo `src/app/api/checkout/route.ts`, `src/app/api/webhook/route.ts`, `src/lib/creditsDb.ts`, `src/lib/__tests__/credits.test.ts`, `src/lib/__tests__/creditEntitlements.test.ts`, nuevas `src/app/api/checkout/__tests__/route.test.ts`, `src/app/api/webhook/__tests__/route.test.ts`, `src/lib/__tests__/stripeDelivery.test.ts`.
- Padre exclusivo esta spec/docs yObsidian03API/ADR/memoria; especialistas/code-reviewer lectores tras escritor; verifier único gate/.next. Rutas nuevas incluidas enmanifiesto. Antesdelegación confirmar archivos nuevos ausentes/nootrosdueños, no compartir índice.
- Baseline operativo14oct: HEAD9020efd8f08d06dc85b04d023178881a29fece81. Cambios previos de configuración SDD: AGENTS.md, docs/AGENT-WORKFLOW.md, docs/CODEX-SDD.md y .codex/, ajenos al paquete de pagos y preservados; índice vacío. Los ocho archivos de producto/tests asignados están sin cambios previos y las tres suites nuevas no existen. No usar PASSQA/config para acreditar pagos. El snapshot0f3c954/92entradas fue baseline histórico12oct, no el actual.
- Diferenciar processed/processing/failed; respuesta200 de duplicado solo para estado consolidado, processing sinfinalización confirmada respuesta reintentable. Fencing/propiedad del intento ylease recuperable deben impedir que trabajador vencido marque éxito/fallo del sucesor. Consolidación/grant/estado final transaccionales donde corresponda; erroresDB no se tratan como éxito.
- Idempotencia compra adicional por CheckoutSession validada, conservando deduplicación por event_id. Misma transacción yunicidad persistente, no chequeo previo sinconstraint. Evento distinto misma sesión no incrementa saldo dos veces. No borrar/reducir saldos/grants históricos ni inferirsession IDs antiguos.
- Cambios de esquema exclusivamente aditivos/modelados localmente; filas históricas sinsessionID se conservan explícitamente, no backfill implícito/no mutaciónDBreal. Riesgo de reentrega de sesiones históricas sinmap debe permanecer pendiente de reconciliación antesde certificaroperaciónreal. Si la solución requiere alteración noaditiva/otroservicio/filas reales, devolver decisión al padre antesedit.
- Errores públicos genéricos conservando statuscontrolados; logs solo allowlist operativa de códigos/identificadores permitidos, nunca URLscheckout/objetos de error/mensajesexternos/email/CV/secrets. No testconPIIreal; marcadoresprivados sintéticos.

## Non-Goals

- Resolver empates/orden/activaciónforzada de suscripciones: pendiente separado. Preservar políticasPDFpermanente/Premiumpermanente/cartasuscripciónvigente ysaldo sinmerge aprobadas08oct.
- Cambiar precios/planesUI, autenticación/perfil, scoringIA, catálogo, marketing.
- Leer secretos/consultarStripeDBreal/crearCheckoutreal/cobrar/cancelarsuscripciones/migrarbackfillreal. Modos/preciosefectivosStripeUNKNOWN no pueden cerrarse con mocks.
- Dependencias/servicios de pago, commit/push/deploy. No afirmar ingresos/readinessproducción por tests.

## Acceptance Criteria

1. Duplicadoprocessed devuelve200 sinotra entrega; duplicadoprocessing devuelve estado reintentable sinACKdefinitivo; failed/leasevencido recuperables conpropiedad del nuevo intento, trabajadorantiguo no consolida/falla ajeno.
2. Falla antesgrant/entregrantyfinalización se revierte o queda reintentable; recuperación termina processed conexactamenteuna concesión. Errores fuera tratamiento no dejan éxito falso.
3. Un event repetido ydos eventIDs para mismaCheckoutSessionBasic/Premium: saldo0→20 no40;unicidad/beneficios/estadofinal atómicos. Firmainválida rechazada antesclaim;metadata/mode/paid guardas intactas. Unprocessed distinto ignorado no bloquea beneficioreal posterior.
4. Histórico/saldos/Premiumpermanente/PDFpermanente/fechassuscripción conservados;fixturesrepresentanconcesioneshoy e históricosnoidentificables, sinpromesa de reconciliaciónreal.
5. Error externo sintético conURL/token/emailmarker no aparece enJSONniarglogs;checkout502/webhook500/DB503 relevantes conservados. Contrato03APIactualizado para respuestareintentable/bodygenérico yformatologallowlist.
6. Revisiónfinalcode/securitysinbloqueantes ygatecorrespondiente al snapshot actual; evidenciafechada porcriterio sinclaimSQLconcurrenciareal con mocks. Sin UI cambiada, físicoteclado no aplican al delta.

## Verification propuesta

- Unit/handlers con Stripe/SQL/clock simulados, firma válida/alterada/eventsintéticos;capturalogs sinsecretos. Modelar propiedad delclaim/lease/eventvssession/rollback ymarcadoresraw. Complejidad SQLconcurrente requierepruebaPostgreSQLaislado conautorizaciónseparada;si no existe permanece pending, noVerifiedintegral de pagos.
- Máximo2rondas por paquete, reviewerfocal ypayments-security-review. Verifierúnico final node/Vitestfocal +npmruncheck120s; ningún runtimepagoreal. Presupuesto implementador20min/review8min/verifier12min; primerfallotimeout confirmarquiescencia/partials/índice/artefactos antestransferir; no bucleretry.
- Manifiesto literal incluntracked yhuellasSHA256 soloarchivoscódigo/testssintéticos/spec expresamentepermitidos al contrato, HEAD/buildID/entornosinsecretos. Fuentesde credenciales/PIIjamáshashadas. Actualizaciones relevantes invalidan evidencia.
- Checks externos separados: desplieguesnapshot/modeStripe/Price IDsimporteUSDrecurrencia/configwebhook, PostgreSQLaislado yprocesoreconciliaciónhistórica; no autorizados por estaDraftni implantaciónmock. Compra/cargo autorizado requiereimporte/entorno/efectosexpresos.

## Decision Record

ADR-07014oct en Obsidian02-Decisiones: claim propietario/lease y clave adicional por compra, transacciones y errores/logs seguros. Ninguna decisión de precios/pagoslive/autodeploy inferida.

## Verification execution — 14-oct-2026

- Escritor PAY-DELIVERY-IMPL-01: ocho rutas completadas;5suites100testsPASS, luego testdelta01 añade2regresiones de UID/producto discordantes y suiteStripeDelivery30/30PASS. No equivale a revisión independiente.
- Code-reviewerR1/R2 y payments-security-reviewR1/R2 finales sinbloqueantes; R2 delta test y otros7hashes código estables. Observación colisiónUID/producto cubierta por dosregresiones y documentada en03API; señales/reconciliación pendientes aparte, sin nueva concesión. Sin tercera ronda.
- Implementación: tokenUUID/lease5min con clock_timestamp y reclaim<=vsvalidación>, lockfila evento; grant/beneficios/processed atómicos, setSubscription con owner opcional para webhook conservando callers previos. session_id nullable/indexúnico parcial; históricos preservados sin inferencia ni backfill. Logs code/product enum, checkout502 genérico sin detail; HTTP503RetryAfter60 para processing.
- PAY-DELIVERY-VERIFY-01, verifier independiente,14oct10:45:27–10:46:55−05:00: PASS_LOCAL_SYNTHETIC. Una focal5suites102testsPASS y un npmruncheck exit0 en37.725s (límite120s): lint0errores,33suites455testsPASS, TypeScript/build214páginasPASS, BUILD_IDlwYK7OwyY7Gp3GZX-hA_W. Advertencias previas .pi/extensions/cvibe.ts20/scripts/probe-portals.mjs1 y cargadorVite, sin cambiar esos archivos.
- Criterio1 PASS sintético: processedACK200/processing503RetryAfter60, reclaimfailed/expired/cutoffexacto y ocho casos de intento sustituido/vencido.
- Criterio2 PASS sintético: cinco puntos rollback/reintento, expiración dentrotx, COMMITambiguo, finalización suscripción y fallos esquema; atomicidad/concurrenciaPostgreSQLreal PENDING.
- Criterio3 PASS sintético: Basic/Premium20una sola vez por evento/sesión, firmaantesclaim/metadata/mode/paid/session, unpaidignorado noreserva sesión; UID/producto discordantes preservan original.
- Criterio4 PASS sintético: histórico27créditos/grantnullable, Premiumpermanente ambosórdenes/PDFpermanente3productos, estados/fechas/cancelación preservados.
- Criterio5 PASS sintético/documental: 502/500/503 y erroresconstructor/proveedor/registrogenéricos, logsallowlist y03API coincidente leídos por verifier.
- Criterio6 PASS local: reviewsfinales ygate enlazados a8huellas código antes/después iguales, spec de ejecución identificada, HEAD9020efd8f08d06dc85b04d023178881a29fece81/índicevacío/statuspreservados. Whitespace/nuevassuitesPASS. Entorno Windows/PowerShell Node24.18/npm11.16/pnpm11.12/Vitest4.1.10/Next16.2.12Turbopack. PIDs propios24892/11232 terminados, sinservidor/browser/servicios/retries.
- Manifiesto completo de9rutas y actualización final de huella documental: Obsidian05-Sesiones/2026-10-14-payment-delivery.md. Al cerrar se añade solo evidencia documental a esta spec; ocho fuentes/tests revisados ybuild no cambian. SpecImplemented por checks externos pendientes, noVerified integral ni publicada.
- Contrato03API actualizado el14oct por principal; API pública y formato de logs arriba documentados exactamente. Sin UI, dispositivo físico no aplicable a este delta.
- Pendientes externos: PostgreSQL aislado/concurrencia real, esquema/migración real y reconciliación histórica (incluidas sesiones sinmap), Stripe/modo/precios/webhook y beneficios reales. No realizados ni autorizados por este paquete. Orden/estado recuperado de suscripciones y señales de conflicto sesión son scopes posteriores.
- Configuración Codex: CODEX-NATIVE-01 lector confirma CLI0.162.1/ayuda/herramientas declaradas; interfaz sinselector nativo TOML y diagnósticooffline no acreditado. Encargos explícitos y retorno sí comprobados; native discovery/modelo efectivo/ChromeStitch reales pendientes sesión nueva, no bloquear localcode por ello.
