---
description: Solicita commit, versionado opcional, push y despliegue de un alcance revisado y verificado con destino explícito.
---

Solicitud puntual del usuario: $ARGUMENTS

Sintaxis: /release-reviewed <alcance> --target preview|production [--version vX.Y.Z]. Alcance y destino obligatorios; --version autoriza únicamente ese tag literal. Esta invocación solicita commit si hace falta, push y despliegue del alcance completo identificado, no todos los cambios locales ni un permiso permanente para publicar. Configurar este comando no lo ejecuta.

Lee AGENTS.md, memoria inicial, docs/AGENT-WORKFLOW.md y docs/RELEASE-GUIDELINES.md. Antes de efectos resuelve archivos literales, snapshot/huellas, aprobación, revisión/gate actuales, pendientes obligatorios del destino, todos los commits salientes, remote/ref, proyecto/equipo/root, efecto CI/autodeploy y mecanismo único de despliegue. Si falta una decisión o preview implicaría push productivo, consulta primero. No publiques árbol sucio ni commits ajenos.

Solo tú llamas al committer existente para el commit autorizado, con índice exclusivo y contrato completo. Tras resultado estable, comprueba SHA/árbol y gate vigente; luego llama a release-manager para operaciones autorizadas, con refs/publicación exclusivas, presupuesto y parada. No delegues committer desde release-manager o planner.

Sin --version, usa SHA Git más deployment ID; no incrementes SemVer ni package.json automáticamente. Si tag ya existe o hay efecto parcial fallido, detén y registra; no fuerces, borres ni repares por tu cuenta. Si release-manager no está cargado, pide reiniciar OpenCode; no uses CLI/SDK para simular delegación.

Recibe resultado real, escribe memoria con SHA/tag opcional/remote/ref/target/ID/URL/aliases/verificaciones y pendientes. Distingue publicación de Verified y preview de producción. No traslades al usuario la ejecución de comandos: el equipo ejecuta las operaciones autorizadas y el usuario aporta decisiones/dispositivo físico cuando se necesitan.

Adaptación Pi prevalente: committer y release-manager están bloqueados. Conserva petición/target/precondiciones, pero escala sin staging, refs, push, deploy ni shell/CLI/SDK sustitutivo. Reiniciar OpenCode no resuelve este bloqueo. Gate de configuración Pi, no Next. Aplica .pi/APPEND_SYSTEM.md.
