---
description: Solicita un commit de un alcance revisado y verificado, preservando cambios ajenos; no hace push ni deploy.
---

Solicitud explícita de commit del usuario: $ARGUMENTS

Lee AGENTS.md, memoria inicial y docs/AGENT-WORKFLOW.md. Esta invocación autoriza un commit solo del alcance descrito, no todos los cambios locales. Si falta el alcance, la lista exacta de archivos o una decisión necesaria, consulta antes de hacer staging.

Confirma que escritores y revisores terminaron, que no hay bloqueantes y que el gate corresponde a los contenidos actuales: npm run check para producto, validación OpenCode y git diff --check para configuración de agentes. No confundas pendientes de QA físico o navegador con comprobaciones completadas; reporta los pendientes al usuario sin marcar la spec Verified.

Delega al agente committer con autorización, rutas literales, cambios preexistentes excluidos, revisión y evidencia del gate, dueño exclusivo del índice, presupuesto y condición de parada. Si aún no está disponible tras configurar el agente, solicita reiniciar OpenCode; no uses CLI/SDK para simular una delegación.

Recibe el SHA y contenido del commit o el bloqueo, actualiza tú la memoria y comunica los cambios conservados fuera del commit. No autoriza push, deploy, amend ni elusión de hooks.

Adaptación Pi prevalente: committer está bloqueado operativamente. Conserva la petición y prepara precondiciones, pero devuelve bloqueo sin staging, commit, shell sustitutivo ni petición de reinicio OpenCode. Configuración Pi requiere su propio parser/política/whitespace, no build de Next. Aplica .pi/APPEND_SYSTEM.md.
