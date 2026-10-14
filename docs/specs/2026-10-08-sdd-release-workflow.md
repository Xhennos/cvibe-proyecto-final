# 2026-10-08 — Refuerzo SDD y fase de release revisada

## Status

Implemented — usuario aprobó el 08-oct-2026 el refuerzo SDD y solicitó configurar coordinación de commits, versionamiento y despliegue después de revisión y verificación. Referencia: mensaje de esta sesión «lo apruebo me gustaria que añadieras algo que haga los commits y se engargue de el versionamiento y despliegue luego de que los demas se aseguren de que todo esta bien». Revisión final sin bloqueantes y gate estático PASS; reinicio/piloto runtime pendientes. No autoriza operaciones de publicación de este worktree ahora.

## User Outcome

El orquestador valida encargos antes de delegar y coordina una release puntual del alcance autorizado, con revisión/gate vigentes y trazabilidad código→versión→deployment, sin pedir al usuario ejecutar comandos ni publicar cambios ajenos.

## Scope

- AGENTS.md, docs/AGENT-WORKFLOW.md, docs/specs/TEMPLATE.md y prompts orchestrator/payments-security-review: preparación, estados/aprobación, snapshot, transferencia tras fallo y escalado.
- Nuevo auxiliar release-manager, comando release-reviewed y docs/RELEASE-GUIDELINES.md.
- Solo orchestrator llama al committer existente; release-manager no edita, hace staging/commit ni delega. Coordina tag/push/deploy únicamente tras autorización puntual y entrega estable del committer.
- Comando: /release-reviewed <alcance> --target preview|production [--version vX.Y.Z]. Destino obligatorio. Autoriza commit/push/deploy puntuales del alcance completo, y tag literal opcional; faltantes de rutas, remote/ref/proyecto y efectos CI se resuelven antes de efectos.
- Identidad por SHA Git y deployment ID por defecto. Sin política SemVer actual (tags vacíos), versión semántica únicamente literal autorizada; sin bumps package.json ni incrementos inferidos.

## Non-Goals

- Ejecutar staging, commit, tag, push, deploy, promoción, rollback o llamadas remotas en este paquete.
- Cambiar producto, precios, auth, API, dependencias, configuración global o MCP.
- Conceder autorización permanente para producción, forzar refs o publicar todo el worktree por aprobación de un paquete.

## Acceptance Criteria

- Lectura/verificación baseline usa contrato vigente identificado; una modificación de producto requiere spec aprobada.
- Encargo incompleto bloqueado antes de operar; autorización/criterios/transiciones claramente definidos.
- Revisión/gate vinculados a archivos literales y huellas de contenido incluidos untracked. No reutilizar evidencias tras cambios relevantes.
- Agenterror no libera propiedad automáticamente: fin de operaciones, inspección de parciales y transferencia explícita antes del sustituto.
- Máximo dos rondas; correctivos escalados quedan registrados y su revisión no se presenta como independiente cuando la hace su escritor.
- Release-manager GPT6.1Sol con permisos restringidos; solo orchestrator permite llamarlo. Comitter mantiene sus límites existentes.
- Revisar todos los commits salientes, incluidos ahead anteriores; conservar índice y trabajo ajeno. Exigir snapshot limpio o exportación exacta previamente preparada/verificada, no deploy sucio implícito. Push puede disparar autodeploy: identificar efectos antes de publicarlo.
- Entrega registra SHA, tag opcional, remote/ref, target efectivo, ID/URL/aliases, verificaciones y fallos parciales. Publicación no equivale a Verified.

## Verification

- Revisión independiente del conjunto aprobado, sin auditoría de producto.
- Único verifier valida parser/agentes afectados/comando/permisos/whitespace y manifiesto de contenidos; salida de configuración cruda no se imprime.
- No build Next, servidor, navegador ni publicación por configuración.
- Reiniciar OpenCode tras cambios; piloto posterior de lectura separado de validación estática. Permisos por patrones no son un sandbox.

### Evidencia 08-oct-2026 — SDD-RELEASE-VERIFY-01

- Paquete A implementado por implementer-core con cinco archivos exclusivos; paquete B y spec por orchestrator con cuatro archivos exclusivos. Sin producto, configuración global/MCP o dependencias.
- Revisión independiente en dos rondas: corregidas denegaciones push -f/-d en primera y posteriores posiciones y referencia explícita de aprobación. Dictamen final sin bloqueantes; no constituye ejecución de release.
- OpenCode1.18.35/Node24.18.0: seis consultas CLI exit0 (versión, config, agent list, orchestrator/payments/release debug). Modelo GPT6.1Sol y release-manager subagent cargados; command release-reviewed en orchestrator, argumentos y routing conservados.
- Cincuenta probes sintéticos sobre reglas resueltas PASS: edición/delegación/staging/commit/force/borrados/tokens deny; operaciones puntuales push/tag/deploy ask, no ejecutadas. Sintaxis/target obligatorios pertenecen al contrato/template, no a un parser de flags probado en runtime.
- Manifiesto SHA256 de nueve rutas no sensibles incluidas untracked, HEAD0f3c95415dbb6020df38f9168ba082fbf5e05216; status idéntico e índice vacío durante gate. Whitespace correcto incluidos archivos nuevos; avisos LF/CRLF. Huellas y comandos registrados en memoria.
- Esta anotación final modifica únicamente evidencia/estado de la spec; requiere comprobación documental final y nueva huella de esa ruta, no repetir parser o build por prosa. Configuración operacional conserva las ocho huellas restantes del gate.
- Sin build/servidor/browser, consultas remotas, staging, commit, tag, push o deploy. Salir y reiniciar OpenCode y piloto de lectura pendientes; no marcar ejecución de release o enforcement runtime como verificados.

## Decision Record

Reutilizar committer y añadir auxiliar release-manager sin autoridad para commits ni producto. El orquestador conserva coordinación, specs y memoria. Registrar decisión en memoria al cerrar.
