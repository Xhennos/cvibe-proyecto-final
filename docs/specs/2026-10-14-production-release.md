# 2026-10-14 — Publicación de mejoras útiles en producción

## Status

Approved por el usuario14-oct-2026: «apliquemos los cambios llevemos todo lo que sirve a produccion». Autoriza preparar/revisar/verificar snapshot exacto, corregir tipos de tests, commit y push a master para despliegue de producción mediante integración GitHub→Vercel. Sin tag, incremento de versión ni segunda publicación CLI. No nuevas funciones, Docker, cargos o provisión de servicios.

## User Outcome

Publicar las mejoras ya implementadas de navegación/diseño, adaptación fiel y PDF, aislamiento de créditos/beneficios y entrega de compras recuperable. Mantener las ofertas actualizadas de la rama de producción.

## Scope

- Exportación de cambios útiles desde HEAD local9020efd8f08d06dc85b04d023178881a29fece81 y24rutas dirty seleccionadas sobre producción87b1941e5cea6b430d297db7a0f6d0bba1139726. Worktree exclusivo: C:/Users/Xhennos/Documents/GitHub/ats-cv-optimizer-release-20261014, rama release/production-2026-10-14. Fuente original y28cambios previos preservados.
- Lista literal única: docs/release/2026-10-14-production-files.json. Incluye cambios de los ocho commits locales completos (UI, créditos, CV/PDF, herramientas existentes y documentación), paquete de pagos y configuración Codex. Se aplican como snapshot nuevo sobre master; los commits originales permanecen intactos en su rama.
- Remoto único https://github.com/Xhennos/ats-cv-optimizer.git, ref destino refs/heads/master. Los cambios remotos desde el ancestro3be4324 hasta87b1941 solo actualizan data/ofertas.json; no se sobrescribe ese archivo con la copia local antigua.
- Destino Vercel ats-cv-optimizer-isrv/prj_c3U4KTG85KzWPscdO0na5HZWNel3, equipo team_oIGngDYCNr7tlWsU9dRLjy2i, dominio cvibe.online. Evidencia vigente GitHub: deployment7075911139 Production success del SHA87b1941, Vercel6e78ga9x7qwSdXfTJCU5wJhLtAun; historial de integración para master. Única app Next en raíz. Revalidar remoto y deployment antes del push, detener divergencia sin force/rebase/reintento automático.
- Principal prepara exportación/docs/memoria; implementer-core único escritor de src/lib/__tests__/creditEntitlements.test.ts y src/lib/__tests__/stripeDelivery.test.ts dentro del worktree (tipos únicamente, sin cambiar expectativas o producto). Revisores leen snapshot estable; verifier único .next/gate; committer único índice; release-manager único push/publicación tras commit.

## Efectos y límites

- Los cambios de créditos tienen inicialización lazy aditiva: columnas/índices de beneficios, token/lease/session y restauración de Premium basada en grants inequívocos. Publicar activa ese código en el primer uso; no se presenta como una release sin efectos de persistencia. No borrar filas/saldos ni ejecutar backfill manual, deducir sesiones antiguas o acceder a credenciales/filas de DB mediante herramientas.
- Pruebas SQL concurrentes, reconciliación de sesiones históricas sinmap, modo/precios Stripe, compra real, móvil físico y lector siguen pendientes explícitos. No son defectos demostrados ni se convierten en Verified por publicar. Esta release admite esos límites de evidencia con controles locales aprobados, sin afirmar ingresos/privacidad integral/idempotencia histórica.
- Observabilidad/reconciliación de sesiones discordantes, orden de suscripciones, perfilCV y otros flujos permanecen fuera del cambio. No modificar precios, auth comercial o catálogo durante preparación.
- Codex/OpenCode/Pi y herramientas de QA versionadas no son servicios runtime de producción. Configuración Codex se conserva por utilidad para el proyecto; carga nativa no acreditada y no requisito para publicar app.

## Non-Goals

- Excluir de snapshot: docs/specs/2026-10-14-postgres-payment-isolation.md y scripts/qa/payment-postgres.mjs/config.mjs/integration.ts. No borrar estos archivos de la fuente original ni ejecutar Docker.
- No copiar .env, credenciales, CV/PII, .vercel/config privada, node_modules o artefactos de build al commit. Dependencias existentes reutilizadas localmente mediante junction ignorada; sin nueva instalación.
- No cambios Gitconfig, hooks omitidos, force-push, tag, package bump, rollback/promoción o repetición automática ante efectos parciales.

## Acceptance Criteria

1. Snapshot reproduce cambios de producto/local útiles y ofertas remotas recientes; exclusiones Docker ausentes y fuente original preservada.
2. Cuatro diagnósticos de tipos de tests resueltos sin cambiar conducta, expectativas ni datos. TypeScript completo sin errores.
3. Revisión independiente del rango completo/delta y especialistas de pagos/IA según riesgo sin bloqueantes; gate npmruncheck y manifiesto exacto vigentes, nuevas rutas incluidas. ConfigTOML validada por separado.
4. Commit contiene exactamente las rutas del manifiesto, índice exclusivo; SHA/árbol/padre y contenido posthooks coinciden con snapshot revisado. No incluir trabajo ajeno ni secretos.
5. Push fast-forward del SHA exacto a master, integración genera una publicación Production identificada. CI y estado de Vercel comprobados con plazo finito, sin duplicar deployment.
6. GET públicos de home/guía/vacantes/planes/tablero y comprobación de CSS/recursos responden correctamente tras despliegue. GETusage anónimo opcional puede inicializar esquema aditivo ya descrito; sin cookies reales, compras, IA o consulta de filas personales. Distinguir checks públicos de QA de usuario autenticado/dispositivo.

## Verification

- Gate local en worktree estable: npm run check≤120s y TypeScript sin incremental≤60s; no .next simultánea. Pruebas focalizadas de tipos/entitlements y configuración. Revisión máximo2rondas por paquete; blockers restantes escalados con dueño/correctivo/checks.
- Hashes solo para rutas no sensibles enumeradas en manifiesto (incluidos manifiesto/spec), nunca secretos/datos de usuarios. HEAD base, snapshot/buildID/Node/entorno y fuentes originales documentados; cualquier cambio relevante invalida evidencia afectada.
- Commit solo después de revisores y verifier terminados. Publicación a cargo de release-manager mediante Gitpush, con presupuesto10min y consultas de estado finitas≤30s por llamada. Timeout/carrera/fallo detiene, registra efectos parciales y deja recursos propios quiescentes.
- No nuevo deployCLI si push ya generó Vercel. Estado Ready/Publicado no implica Verified de specs de producto con externos pendientes.
- Resultados por criterio y manifiesto se registran en memoria05-Sesiones/2026-10-14-production-release.md; evidencia pública y commit/deployment exactos al cierre. Solo metadatos de publicación después del commit, no cambiar contenido ya revisado.

## Decision Record

ADR-072: volver al objetivo producto/producción, conservar ofertas recientes y excluir experimento Docker. Autorización puntual de producción explícita; no es autorización permanente de futuras releases.
