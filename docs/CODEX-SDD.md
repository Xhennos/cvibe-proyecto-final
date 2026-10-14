# SDD multiagente en Codex — CVibe

## Entrada y autoridad

Este flujo se aplica por defecto a cada sesión del repositorio mediante AGENTS.md, por instrucción del usuario14oct «quiero que sepa por default». No requiere repetir un prompt ni invocar comandos. El principal selecciona roles/skills pertinentes automáticamente dentro del alcance autorizado; aprobaciones de producto, commit y release siguen vigentes.

Codex es el entorno principal elegido por el usuario el 14-oct-2026: «voy a trabajar full con codex ahora pero necesito el flujo de agentes para el sdd con el que estoy trabajando». Autoriza adaptar el flujo de agentes; no aprueba la spec Draft de pagos ni commits/releases.

El agente principal de la conversación asume orchestrator: conversación, alcance, integración y memoria. Lee primero 00-Index.md y 01-Contexto.md del vault indicado en AGENTS.md. Contrasta memoria con HEAD/status actuales; no reutilices snapshots históricos.

Configuración nativa local: `.codex/config.toml` y once roles en `.codex/agents/*.toml`. La configuración no cambia permisos, proveedor, MCP ni perfil global. El modelo local es `gpt-6.1-sol`, equivalente al nombre de proveedor `openai/gpt-6.1-sol` de OpenCode. Su disponibilidad efectiva depende de la sesión/cuenta.

Fuente de formato: [documentación oficial de subagentes](https://learn.chatgpt.com/docs/agent-configuration/subagents), consultada 14-oct-2026. Los agentes heredan sandbox/aprobaciones; las restricciones de lectura, archivos exclusivos y efectos son instrucciones del proyecto, no aislamiento técnico adicional. No copies YAML ni permission.task de OpenCode como TOML.

## Ciclo de trabajo

1. **Contexto:** principal lee memoria, spec/baseline, archivos y cambios previos; define objetivo y condición de cierre.
2. **Especificación:** principal prepara `docs/specs/` con TEMPLATE.md; planner lector solo si la complejidad lo justifica. Producto requiere aprobación del usuario con fecha, referencia y alcance exacto. Lectura baseline no necesita spec retroactiva.
3. **Implementación:** Approved permite únicamente sus archivos y comportamiento. Tarea pequeña directa; paquetes independientes con hasta dos escritores: implementer-ui y/o implementer-core. Cada archivo tiene un dueño. Dependencias compartidas se resuelven en secuencia.
4. **Revisión independiente:** después de terminar el escritor, code-reviewer revisa el delta. Especialistas por riesgo; máximo dos rondas por paquete. El principal escala bloqueantes restantes con dueño, correctivo y checks pendientes.
5. **Verificación integrada:** después de todos los escritores/revisores, un verifier controla gate, .next, puerto y navegador. Producto: `npm run check` y matriz de la spec. Configuración de agentes: TOML/esquema/piloto, sin reconstruir Next.js. Checks físicos o externos pendientes impiden Verified integral.
6. **Cierre:** principal actualiza spec, backlog, diario y ADR cuando corresponda; 03-API.md solo si cambia API. Implemented y Verified se distinguen con evidencia fechada.
7. **Commit/release condicionales:** solo por petición explícita del usuario, revisión/gate vigentes y archivos estables. Principal llama committer con índice exclusivo y luego release-manager solo con release autorizado y target. Sigue RELEASE-GUIDELINES.md.

## Roles y activación

- **Principal/orchestrator:** integra y coordina; no se crea un segundo principal como subagente.
- **planner:** lector para plan complejo, sin aprobar ni ejecutar.
- **implementer-ui:** único escritor delegado UI y pulido visual.
- **implementer-core:** lógica, API, persistencia y herramientas.
- **code-reviewer:** dictamen independiente, sin editar ni ejecutar QA.
- **verifier:** gate integrado/QA/diagnóstico acotado, sin editar el repo.
- **ai-quality-review:** prompts, modelos/fallback, schema, scoring, fidelidad CV/PDF.
- **payments-security-review:** pagos, auth, créditos/beneficios, persistencia/PII, SSRF y límites.
- **ux-review:** visual/accesibilidad si el paquete lo necesita; browser solo con recurso transferido.
- **seo-review:** únicamente por petición SEO expresa.
- **committer / release-manager:** auxiliares de efectos puntuales autorizados.

No se migra ux-impl ni se crea job-data-review. Las definiciones OpenCode/Pi se conservan como compatibilidad histórica; sus opciones de ejecución no gobiernan Codex.

## Contrato y recursos

Cada encargo incluye ID, objetivo, spec Approved o baseline lector, autoridad/referencia, rutas literales de lectura/escritura, cambios previos/exclusiones, dueño, dependencias, recursos, criterios, evidencia, presupuesto/timeout/parada y formato de retorno. Un dato faltante se resuelve por lectura permitida o preguntas concretas al padre antes de efectos dependientes.

El principal llama directamente a los roles: flujo plano, sin delegación de hijos. Configuración limita a tres hilos hijos; runtime puede imponer otro límite. Máximo dos escritores es una regla de coordinación. No ejecutar gate/build/browser del mismo recurso en paralelo. Memoria e índice son exclusivos del principal y committer respectivamente.

Timeout/error no libera propiedad: confirmar cese, procesos/puertos, cambios parciales, índice y artefactos antes de transferir. Ready no acredita HTTP. Readiness limitado a 15 s y tres probes secuenciales cancelables; no esperar fin de next start/dev. Comunicar resultados/bloqueos y limpiar operaciones propias, sin bucles abiertos.

Revisión/gate identifican HEAD, rutas literales incluidas untracked, huellas solo de archivos no sensibles autorizados, entorno y build cuando aplique. Cambios relevantes invalidan evidencia afectada. Nunca abrir/hashar credenciales, CVs o PII para el manifiesto.

## Skills dentro de cada rol

Usar solo skills disponibles y pertinentes, leyéndolas antes de aplicarlas. UI/core: Next.js y React; ai-sdk/ai-gateway solo si la tecnología del paquete las requiere. Verifier: metodología verification y herramientas browser disponibles. Especialistas: guías de dominio pertinentes, sin ampliar permisos o autorizar servicios. OpenAI Docs para configuración/funcionamiento de Codex.

Agentes aportan responsabilidad y contexto independiente; skills aportan metodología. No se instala ni copia todo el catálogo, ni se supone que Chrome/Stitch de OpenCode esté conectado en Codex. Si falta una herramienta, informar alternativa compatible al principal.

## Uso en conversación

Desde una sesión nueva en la raíz:

> Trabaja con el flujo SDD de docs/CODEX-SDD.md. Objetivo: [objetivo]. Prepara la spec antes de implementar y utiliza los agentes necesarios.

> Apruebo la spec [ruta] para el alcance [alcance]. Implementa, revisa y verifica con el flujo SDD.

> Revisa [alcance] sin editar. Usa code-reviewer y el especialista de riesgo que corresponda.

> Haz commit únicamente de [alcance/archivos] tras revisión y gate vigentes.

> Publica [alcance] en preview [o production] siguiendo el flujo de release.

Son peticiones en lenguaje natural. `/team`, `/review-app`, `/commit-reviewed` y `/release-reviewed` son comandos históricos de OpenCode/Pi, no comandos nativos instalados en Codex por estos archivos.

## Validación y activación

TOML parseable y revisión estática no prueban autodiscovery, enforcement, modelo efectivo ni MCP. Abrir una sesión nueva para probar carga de roles según cliente; no prometer que esta conversación recarga configuraciones.

Piloto de carga requerido: pedir al planner nativo una lectura de esta guía, sin cambios ni comandos operativos, y comprobar identidad/resultado devuelto. Un subagente genérico que recibe el rol mediante el prompt prueba delegación y retorno, pero no descubrimiento nativo de TOML. Registrar ambas evidencias por separado. Si el cliente no expone roles nativos, el principal transmite el contrato/instrucciones al subagente disponible, sin simular registro nativo.
