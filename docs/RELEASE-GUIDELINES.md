# Release revisada de CVibe

## Activación y responsabilidades

Una aprobación de implementación/configuración no autoriza staging, commit, tag, push o deployment. La release se activa por una petición puntual que identifica el alcance y las operaciones. Comando disponible tras validar y reiniciar OpenCode:

`/release-reviewed <alcance> --target preview|production [--version vX.Y.Z]`

Esa invocación expresa commit si hace falta, push y despliegue del alcance resuelto, y solo con --version autoriza un tag literal. No constituye permiso permanente ni incluye trabajo ajeno. Target ausente/ambiguo: consultar antes de efectos. Una petición natural equivalente también sirve si sus operaciones/destino quedan explícitos.

- Orchestrator: autorización, contratos, integración, recursos, llamadas y memoria.
- Escritores/revisores: cambios y dictamen sobre contenido estable; no publicación.
- Verifier: gate y criterios del snapshot identificado; no publicación ni mutaciones para probar permisos.
- Committer existente: único staging/commit con índice exclusivo, llamado solo por orchestrator.
- Release-manager: auxiliar de tags/refs/publicación posteriores al commit, sin edición/staging/commits/delegación. Usa herramientas instaladas/autenticadas, no instala o aprovisiona.

## Preparación obligatoria

Antes de delegar resolver:

1. Autorización puntual y spec/contrato vigente; criterios aplicables a preview/producción y pendientes obligatorios. No sustituir QA requerido por una publicación. Si preview se usa para QA aún pendiente, ese alcance de validación debe estar explícito; no equivale a permiso de producción.
2. Archivos literales, HEAD/árbol, huellas de archivos no sensibles incluidos untracked, build/entorno y evidencias de revisión/gate. No hashear secretos o PII. Cambios relevantes invalidan la evidencia afectada.
3. Quiescencia de escritores y herramientas; fallos/timeouts no liberan propiedad. Inspeccionar parciales y transferir recursos antes de sustituir.
4. Índice vacío antes del committer, cambios ajenos preservados y revisión final vigente. Archivos mixtos exigen resolver alcance antes de staging.
5. Remote/ref y rango completo de commits salientes; incluir ahead anteriores, no solo el commit de esta entrega. Si alguno no está revisado/autorizado, bloquear push.
6. Proyecto/equipo/root Vercel efectivos, autenticación preparada sin exponer tokens, efecto de push en CI/integración y mecanismo único de despliegue. No usar npx para instalar CLI ni cambiar integración sin otro alcance aprobado.
7. Directorio limpio o exportación del snapshot exacto preparada, revisada y verificada previamente. Release-manager no construye exportaciones ni despliega dirty por defecto. Trabajo sucio no se elimina para obtener limpieza. Una solicitud excepcional requiere preparación separada; no es autorización implícita del comando.
8. Propiedad secuencial índice para committer, luego refs/tag/push/publicación para release-manager; .next queda del verifier. Presupuesto y condición de parada por fase.

## Versionamiento

Identidad predeterminada de entrega: SHA Git más deployment ID. No había tags ni política SemVer aprobada al configurar este flujo; package.json 0.1.0 no es una secuencia de releases verificada.

--version vX.Y.Z puede crear y publicar exactamente ese tag anotado sobre el SHA autorizado. No calcular automáticamente major/minor/patch, incrementar package.json, mover tags existentes o producir versiones por cada deploy. Un cambio de política SemVer/versión de paquete requiere un alcance aprobado antes de editar y gates actuales. El tag es metadato de release, no una garantía de verificación funcional.

## Orden operativo

1. Orchestrator valida preparación y autorización.
2. Si hay cambios del alcance, orchestrator llama a committer con su contrato vigente; recibe SHA/árbol/rutas y comprueba que son los revisados. Si hook cambió contenido, para y renueva evidencia.
3. Orchestrator entrega a release-manager SHA, directorio exacto, operaciones/refspecs y target autorizados. Consultas remotas/readiness también deben estar acotadas y autorizadas.
4. Release-manager confirma estado y remoto actual. Tag opcional solo si no existe; push de refspecs literales, sin force/--all/--tags. Tag push no debe publicar otros tags.
5. Push puede disparar producción automáticamente. Para preview no se permite empujar a una rama que publique producción sin permiso compatible explícito. Efecto desconocido: bloqueo, no experimento remoto. Una integración Git ya desplegada evita un segundo deploy CLI no autorizado.
6. Por CLI, usar vercel deploy para preview y --prod únicamente para producción autorizada, desde el directorio/proyecto/root exactos. Build remoto no es gate local y no compite por .next. No link/login/env pull/install, secretos en flags o cambios de configuración dentro de esta fase.
7. Capturar ID/URL/SHA/target y comprobar readiness/alias con plazo finito. Alias literal custom exige permiso y target coincidente. No promover, revertir, eliminar ni repetir automáticamente una publicación fallida.

Si se creó un commit/tag/push/deployment y falla otro paso, registrar efecto parcial con identidad y dejar decisión al usuario. No ocultar un deployment ya producido por push aunque falle la operación CLI posterior.

## Cierre y evidencia

Memoria por orchestrator: autorización, alcance/snapshot, SHA/árbol, tag opcional, remote/ref/rango enviado, directorio, mecanismo, target efectivo, deployment ID/URL/aliases, revisión/gate y checks reales, fallos parciales y pendientes. Una página de login/protección no es readiness de la app; acceso protegido usa la skill correspondiente sin imprimir tokens.

Publicado y Verified son ejes distintos. No afirmar ingresos, entrega PDF, teléfono o backend por tener deployment Ready. El usuario no ejecuta los comandos del flujo: el equipo autorizado lo hace; las decisiones y pruebas de dispositivo físico se solicitan cuando corresponden.

## Gate de esta configuración

Revisión independiente de prompts/reglas/comando, parser/carga OpenCode y evaluación sanitizada de permisos/routing/comandos, whitespace de tracked/nuevos y manifiesto de contenidos. Sin build Next, servidor, navegador, staging, refs o servicios remotos para probar la configuración. Reiniciar OpenCode después; carga estática no acredita piloto real de release ni sandbox de permisos.
