# CVibe en Pi — PI-CONFIG-01

Harness local autorizado el 2026-10-11, correctivo SDK incluido. No modifica producto, fuentes OpenCode, configuración global ni credenciales. Padre dueño de memoria/spec/evidencia. Sin commit/push/deploy por configurar este paquete.

## Inicio PowerShell

```powershell
Set-Location -LiteralPath "C:\Users\Xhennos\Documents\GitHub\ats-cv-optimizer"
pi
```

Revisa archivos antes de aceptar project trust; `/trust` guarda decisión, `--approve` autoriza una ejecución. `/reload` recarga. Autenticación por el usuario mediante `/login`, nunca pegando secretos ni copiando auth.json. Para no conectar MCP, `pi --no-mcp`.

Los MCP habilitados conectan tras trust aunque su exposure sea deferred. Chrome puede ejecutar npx/descargar servidor; Stitch necesita STITCH_API_KEY ya disponible. No se conectaron durante implementación. `pi mcp list` conecta: no es prueba offline. Deferred permite tool_search, no autoriza sus efectos.

## Paridad documentada

- Modelo OpenCode `openai/gpt-6.1-sol` mapeado a Pi `openai-codex/gpt-6.1-sol`, thinking medium.
- Orchestrator dinámico desde fuente única `.opencode/agents/orchestrator.md`; APPEND_SYSTEM prevalece sobre referencias OpenCode. Una autodetección de extensión, sin registro duplicado en settings.
- Cuatro prompts conservan cuerpo/argumentos, eliminan agent y añaden adaptación.
- MCP conserva command/args/URL; timeout convertido 60/300 segundos, oauth false, `${STITCH_API_KEY}` literal. Sin credenciales.
- Skills `~/.agents/skills` nativas solo padre; no copiadas. Ningún discovery de skills/contexto/prompts/extensiones en hijos.

## Delegación SDK plana

Subagent funciona mediante createAgentSession y SessionManager.inMemory, SettingsManager.inMemory, resourceLoader explícito sin discovery (patrón full-control del SDK). No usa procesos Pi/OpenCode, shell, MCP, hijos, task_id, resume, background ni mensajería entre hermanos.

Modelo resuelto por ModelRuntime.getModel del catálogo normal SDK. En Pi 1.1.0 AuthStorage no es una clase pública de este SDK; ModelRegistry es fachada de compatibilidad de ModelRuntime. No se inventan APIs antiguas ni se leen valores auth: ModelRuntime.create se llama únicamente al ejecutar el usuario un encargo, con refreshOnCreate/allowModelNetwork false; auth normal SDK en ejecución. Ningún runtime/modelo real fue iniciado durante tests.

Roles: planner, code-reviewer, verifier, UX/SEO y especialistas solo **read**. Implementer-ui/core **read/edit/write**, sin powershell ni find/grep/ls. Checks operativos vuelven al padre; verifier delegado no puede build/server/browser. MCP solo padre con recursos exclusivos. Committer/release-manager bloqueados; no sustituirlos por shell. UX-impl/globales no invocables. SEO requiere petición explícita.

Contrato obligatorio: objective, approvedScope (autoridad/fecha/ref o baseline), exclusivePaths, readPaths, preexistingChanges, dependencies, acceptanceCriteria, checks, budget, stopCondition, returnFormat, timeoutSeconds entero **1–300**. Sin cwd/model/agentScope. readPaths incluye literalmente AGENTS.md, docs/AGENT-WORKFLOW.md y .opencode/agents/<rol>.md; editar requiere también lectura literal de ese archivo. Padres existentes para archivos nuevos, sin creación de directorios automática. Memoria inicial asignada explícitamente; external_directory del rol puede impedirla y debe escalarse, no relajarse.

Operaciones de herramientas SDK restringidas a rutas exactas, deny sensibles y patrones read-deny del rol; realpath de padre y archivo rechaza symlinks, fuera de repo jamás se escribe. Lecturas externas solo allow específico de external_directory. Archivos máximo 64 KiB. Permisos desconocidos failclosed. tools sin shell/MCP/task y carga aislada estrechan permisos: no equivalencia plena de reglas OpenCode. No se traducen shell allow/ask, skills allowlist o profundidad; esas capacidades están ausentes. Máximo cuatro peticiones con maxTokens4096, salida observada/final 16000 caracteres, sin retry ni compaction. Son límites, **no garantía de precio $0** ni medición de coste.

Una llamada activa total desde creación hasta abort → waitForIdle → dispose. Timeout/cancelación/shutdown revocan operaciones. Cleanup máximo cinco segundos; si no confirma idle, lock queda retenido y se bloquean encargos posteriores. No se libera propiedad por error. No hay árbol Windows que limpiar al no crear procesos. Una sesión SDK atascada aún requiere inspección por el padre; no se acredita quiescencia por el mero timeout.

Guardas no son aislamiento OS: existe carrera filesystem entre realpath y operación, y otros procesos/extensiones del usuario pueden cambiar archivos. El padre mantiene permisos shell/MCP del usuario; su filtro reader no es sandbox ni filtro general de comandos. Scope/no-publicación son además instrucciones. No usar shell para eludirlas. La carga Jiti estática no prueba autodiscovery/trust de sesión real.

## Verificación sin IA/red

```powershell
node --test ".pi/tests/config.node-tests.mjs"
node ".pi/tests/config.node-tests.mjs" "C:/Users/Xhennos/.pi/agent/install/releases/1.1.0/node_modules/@earendil-works/pi-coding-agent/dist/index.js"
```

La ruta versionada es argumento de prueba del runtime observado, no dependencia de ejecución. Jiti sin caché en disco. Tests de dispatcher/symlinks usan mocks y no escriben fuera del paquete ni inician modelos. Carga estática usa exports reales y valida fuentes. No dependencias nuevas. Gate configuración Pi, no Next/npm check. LSP del producto no resuelve módulos de runtime Pi; no se cambia tsconfig/package.json.

Pendientes padre: revisión independiente, manifiesto actual, autodiscovery/trust real y piloto IA lector explícitamente autorizado. Delegación plana probada estáticamente y con mocks; éxito modelo real, coste/latencia y checks operativos no acreditados. Ninguna llamada IA/MCP hoy.
