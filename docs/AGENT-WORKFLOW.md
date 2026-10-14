# Trabajo multiagente de CVibe

## Codex como entorno principal — 14-oct-2026

Para Codex, seguir `docs/CODEX-SDD.md` y `.codex/agents/*.toml`. El agente principal de la conversación coordina directamente los roles. Las secciones siguientes conservan el protocolo SDD y la configuración/evidencia histórica de OpenCode; sus permisos, parser, profundidad y comandos slash no son configuración ni validación de Codex.

## Activación y alcance

Configuración de proyecto: `opencode.json`, `.opencode/agents/` y `.opencode/commands/` (`/team`, `/review-app`, `/commit-reviewed` y `/release-reviewed`). `orchestrator` es el agente principal por defecto. Todos los agentes locales declaran `model: openai/gpt-6.1-sol`; esto no cambia la configuración global ni sus perfiles. Sal y reinicia OpenCode tras cambiar estos archivos; la conversación ya abierta conserva las herramientas y los agentes cargados al inicio.

`subagent_depth: 3` permite hasta tres niveles de hijos: planeador, implementador y revisor. No garantiza ejecución en segundo plano ni concurrencia. La CLI instalada 1.18.35 acepta esta propiedad. Una prueba de carga de configuración no demuestra todavía que la cadena completa haya ejecutado tareas.

## Roles y retorno de resultados

Núcleo de cinco: orchestrator, implementer-ui, implementer-core, code-reviewer y verifier. Son responsabilidades disponibles, no cinco llamadas obligatorias en cada tarea. Elige solo lo necesario; planner, committer y release-manager no pertenecen al núcleo.

- `orchestrator`: objetivo, conversación, alcance aprobado, integración, memoria y estado final.
- `planner`: plan de paquetes y, solo por autorización explícita del padre, coordinación de ejecución; lectura sin ediciones.
- `implementer-ui`: único escritor UI delegado, incluidas recomendaciones y pulido visual antes atendidos por ux-impl; pruebas focalizadas dentro de archivos asignados.
- `implementer-core`: lógica/API/herramientas y pruebas focalizadas dentro de archivos asignados.
- `code-reviewer`: revisión independiente delimitada; lectura y comandos Git de inspección.
- `verifier`: comprobación integrada, build, navegador o diagnóstico acotado; sin editar el repo.
- `committer`: staging y commit de archivos literales después de revisión/gate, únicamente cuando el usuario lo pide; único dueño temporal del índice Git, sin editar producto/memoria ni hacer push/deploy. Modelo fijado a `openai/gpt-6.1-sol`.
- `release-manager`: auxiliar condicional invocado solo por orchestrator tras entrega estable del committer y autorización puntual de release; tag/push/deploy delimitados, sin edición, staging, commit ni delegación. Modelo `openai/gpt-6.1-sol`; sigue `docs/RELEASE-GUIDELINES.md`.
- `ux-review`: auxiliar de revisión visual/interactiva delimitada; no es un paso obligatorio para cambios sin UI.
- `seo-review`: auxiliar solo por petición explícita del usuario de revisión SEO. Cambios indexables o `/review-app` general sin petición SEO no lo activan.
- `ai-quality-review` y `payments-security-review`: especialistas de solo lectura, sin ejecución operativa, edición ni delegación; reciben un paquete/riesgo delimitado, no una auditoría general por defecto.
- `ux-impl`: nombre legacy conservado con `hidden: true` y permisos operativos denegados. Solo devuelve al padre un encargo para implementer-ui a partir del contexto recibido, sin trabajo real ni auto delegación. Fuera de allowlists habituales; ocultarlo no es por sí solo una medida de seguridad.
- `general`, `explore`, `light`, `standard`, `heavy` y especialistas globales siguen disponibles como auxiliares existentes; no se modifica su configuración ni se los usa como un segundo escritor UI.

La cadena profunda es orquestador → planeador → implementador → revisor. Cada respuesta vuelve al padre que hizo la llamada; el resultado asciende por esas respuestas hasta el orquestador. No existe mensajería automática entre hermanos. `general` es un auxiliar, no un segundo orquestador obligatorio.

### Routing por riesgo y modalidad visual

- IA: prompts, modelos y fallback, schema/validación de salida, scoring y fidelidad de adaptación/CV/PDF → ai-quality-review. No demuestra calidad real de salidas sin evidencia dinámica del verifier ni autoriza llamadas IA reales.
- Pagos/seguridad: checkout, Stripe/webhooks, idempotencia, créditos y beneficios, auth, persistencia/PII, secretos, SSRF y límites → payments-security-review. No autoriza cargos, mutaciones ni pruebas reales de servicios.
- Core/UI pueden proponer estos especialistas al padre e invocarlos con alcance de revisión asignado cuando sus permisos/harness lo permitan. Selecciona según riesgo; no son obligatorios para todos los paquetes. No amplíes el scope ni repitas una auditoría completa.
- SEO exige petición explícita del usuario, transmitida en el encargo. `/review-app SEO <alcance>` puede expresarla; `/review-app` sin esa petición no la contiene. La sección SEO se omite cuando no fue solicitada, sin declararla verificada.
- `job-data-review` queda diferido: no se crea ni se incorpora a allowlists. La revisión actual de datos de vacantes sigue dentro del paquete autorizado y code-reviewer; un rol futuro necesita otro alcance.

En pulido visual, implementer-ui lee globals.css, DESIGN.md de la raíz y specs vigentes: tokens y geometría Swiss actuales, no hardcodes históricos ni excepción de Planes naranja/rounded/elevación. Sin scope aprobado explícito no cambia handlers, fetch, cookies, estado, precios, API ni copy funcional. Declara cualquier copy visual autorizado y entrega cambios por archivo, recomendaciones implementadas/modificadas/descartadas con motivo y verificaciones pendientes.

Crea un agente cuando se necesita identidad estable, permisos diferentes o dictamen independiente con retorno al padre; usa una skill para metodología/guías reutilizables dentro de un agente. Una skill no crea otro escritor, autoriza producto ni demuestra ejecución. Esta consolidación no añade tools, dependencias ni campos top-level de configuración.

## Elegir la forma más eficiente

- Tarea pequeña: trabajo directo o un único auxiliar, sin planeador obligatorio.
- Dos paquetes independientes: hasta dos implementadores con archivos exclusivos; llamadas paralelas solo si el harness las soporta.
- Trabajo dependiente o sobre los mismos archivos: en secuencia.
- Harness sin task anidado o agentes nuevos aún no cargados: el principal recibe el plan y hace las llamadas directas a los agentes disponibles, incluyendo las revisiones.
- No crear subprocesos OpenCode/SDK para saltarse una limitación de task. No prometer diálogo concurrente durante una llamada síncrona.

El máximo de dos implementadores y dos rondas de revisión es un protocolo de instrucciones, no un semáforo implementado por el runtime. `permission.task` restringe los agentes invocables y `subagent_depth` restringe la profundidad.

## Contrato de encargo

Cada tarea especifica:

1. Identificador, objetivo y si requiere investigar o editar.
2. Scope aprobado y spec con quién aprobó, fecha y referencia, cuando corresponda; para lectura/verificación baseline, contrato vigente y fuente identificados.
3. Rutas literales de escritura exclusivas y de lectura; cambios preexistentes y exclusiones.
4. Dependencias y propiedad de recursos compartidos.
5. Criterios de aceptación y comprobaciones focalizadas.
6. Presupuesto de tiempo, timeout de comandos y condición de parada.
7. Revisión requerida o motivo para omitirla en cambios pequeños.
8. Entrega al padre: archivos realmente cambiados, evidencia, resultado de revisión y pendientes/bloqueos.

La aprobación de una jerarquía de agentes no aprueba automáticamente scopes de producto. El planeador devuelve al orquestador las decisiones que requieren al usuario.

El orquestador valida el contrato antes de operar o delegar; un encargo incompleto se bloquea, no se completa mediante supuestos del escritor. Leer/verificar comportamiento existente no exige una spec retroactiva; modificarlo sí requiere aprobación. Si aparecen necesidades fuera del scope, actualiza y aprueba el alcance antes de nuevas ediciones.

### Aclaraciones y preguntas al usuario

Antes de bloquear por contexto insuficiente, contrasta el encargo con las fuentes de lectura autorizadas. Si persiste una ambigüedad relevante, devuelve al padre una sección **Preguntas de aclaración**, no únicamente «falta contexto». Formula preguntas concretas agrupadas: dato o decisión faltante, impacto sobre la tarea y opciones/recomendación cuando ayuden. No solicites secretos ni repitas respuestas disponibles. Si existe una sola interpretación segura dentro del contrato, explícitala; no inventes aprobación ni scope.

Los subagentes preguntan mediante su retorno al padre. El orquestador resuelve datos verificables y coordinación interna (quiescencia, asignaciones, herramientas disponibles); solo traslada al usuario las decisiones, preferencias o autorizaciones que no pueda resolver. Una herramienta ausente se comunica con una alternativa propuesta compatible, sin eludir permisos ni imponer al usuario diagnóstico técnico. No se garantiza canal directo al usuario, background ni mensajes entre hermanos.

Pausa únicamente las acciones dependientes de la respuesta; otras lecturas o comprobaciones independientes pueden continuar dentro del contrato y presupuesto. Si el contrato operativo está incompleto, no ejecutes sus efectos. Antes de devolver el encargo, deja operaciones propias detenidas o declara recursos aún activos; no prolongues servidores esperando respuestas. El padre registra la respuesta, actualiza el contrato y reanuda con el mismo task_id cuando esté disponible, transfiriendo recursos explícitamente. Una pregunta no sustituye aprobación de scope ni autorización de commit/release.

### Estados SDD y evidencia vigente

- Draft: propuesta sin autorización de implementación. Approved: autoridad/usuario, fecha, referencia y alcance exacto registrados; solo ese scope está autorizado.
- Implemented: ediciones terminadas; no acredita QA completo, publicación ni éxito de servicios externos.
- Verified: todos los criterios requeridos cuentan con resultado y evidencia fechada, autor/verifier, snapshot y entorno identificados. Teléfono o checks externos requeridos sin evidencia permanecen pendientes; publicar no convierte la spec en Verified.
- El manifiesto de revisión/gate identifica HEAD, rutas literales incluidas untracked, huellas de contenido, build ID cuando aplique y entorno/target sin secretos. Hashes solo de archivos no sensibles explícitamente permitidos; nunca credenciales, CVs ni PII. Un diff Git por sí solo omite untracked y no fija el snapshot.
- Cambios relevantes de contenidos, baseline/HEAD, build o entorno invalidan la evidencia afectada; registra qué revisión/check debe repetirse antes de commit/release. No reutilices un PASS de otro snapshot.

## Propiedad y concurrencia

Un único agente escribe cada archivo en una oleada. Si dos paquetes necesitan el mismo contrato, se resuelve primero con un único dueño o se serializan. No se toca el trabajo asignado a otro agente; los cambios ajenos se preservan. Los permisos de edición generales no son aislamiento por archivo: la exclusividad se expresa en cada encargo.

Un único verificador controla `.next`, el gate global, el puerto del servidor y las páginas de navegador asignadas. No lanzar builds, npm run check ni navegaciones sobre la misma página desde varios agentes. Revisar un paquete solo cuando haya terminado de escribir. La memoria la actualiza el orquestador.

Error/timeout de un agente no libera sus archivos ni recursos. Antes de sustituirlo, confirma quiescencia (operaciones terminadas), inspecciona cambios parciales, procesos/puertos propios, índice y artefactos; preserva trabajo ajeno y registra transferencia explícita de dueño y recursos. Si no puedes confirmar el cese, bloquea y escala, sin suponer que el fallo de task detuvo la operación.

Solo el orquestador puede delegar a committer. Su fase es secuencial tras todos los escritores/revisores/verifier, con dueño exclusivo del índice y archivos estables. Planner no lo invoca. No se comparte staging con otros agentes; un índice previamente no vacío o archivos que mezclan tareas requiere resolución por el padre, no reset ni staging interactivo.

Solo el orquestador invoca release-manager, después del committer, sin transferirle autoridad de staging/commit. No lo llama un planeador, escritor ni revisor; las autorizaciones de configuración y de implementación no autorizan operaciones de release.

## Revisión y cierre

Los implementadores ejecutan pruebas focalizadas necesarias y entregan a revisión cuando el padre la solicita. Si no pueden llamar al revisor, devuelven el encargo preparado al principal. Máximo dos rondas; registra y escala bloqueos restantes con dueño, alcance correctivo y checks pendientes, sin bucle indefinido. La auto revisión de un escritor no es revisión independiente.

Cuando todos los escritores y revisores terminaron, el orquestador solicita una única verificación integrada vinculada al manifiesto vigente. Producto: `npm run check` según el gate del proyecto. Configuración/documentación de agentes: validación del parser de OpenCode, agentes cargados, permisos resueltos y whitespace incluidos archivos nuevos; no reconstruir Next.js por configuración sola. No imprimir configuración cruda con credenciales.

### Fase de commit solicitada

- Orden: implementación → revisión final → gate correspondiente → committer → resultado/memoria por orquestador. No es una fase automática: exige petición explícita de commit con alcance, incluida la invocación de `/commit-reviewed <alcance>`.
- Encargo: autorización del usuario, lista literal de archivos, exclusiones preexistentes, revisión sin bloqueantes, evidencia del gate para esos contenidos, índice exclusivo, presupuesto y parada. Si algo falta, committer devuelve un bloqueo, sin ejecutar un gate propio.
- Inspección obligatoria de status/diff/log antes de staging, revisión de archivos nuevos, staging solo de rutas explícitas, inspección de diff staged y comprobación de la lista exacta. No `git add .`, `-A`, comodines, secretos o archivos ajenos.
- Sin cambios de Git config, hooks eludidos, commit vacío, amend, push o deploy. Un fallo/hook que modifica contenidos detiene la fase; otro intento autorizado necesita revisión/gate actualizado y nunca se amenda el intento fallido.
- Tras aprobar el diff staged, committer registra HEAD y árbol exacto con `git write-tree`. Después compara árbol, padre, rutas y diff completo del commit, incluso si los hooks terminaron con éxito. Si difieren, informa el SHA ya creado como incidencia bloqueada, sin rollback/amend; esa comprobación detecta cambios de hooks, no garantiza impedirlos.
- Entrega: SHA/mensaje/contenido y estado con cambios excluidos conservados, o bloqueo y staging propio pendiente. El orquestador escribe memoria; el commit no implica despliegue ni spec Verified.
- Estos controles combinan permisos por patrones e instrucciones; no son un sandbox de rutas o un semáforo automático. Un comando aprobado no autoriza su uso fuera del encargo.

Ready del servidor no prueba disponibilidad HTTP. El verificador limita readiness a 15s y tres peticiones secuenciales, con cancelación efectiva. Si falla, captura logs/PID/puerto y detiene los procesos propios; un nuevo intento exige una hipótesis basada en evidencia. Teléfono físico, producción y flujos externos se distinguen del QA automatizado.

### Fase de release solicitada

- `/release-reviewed <alcance> --target preview|production [--version vX.Y.Z]` es petición expresa de commit/push/deploy puntuales del alcance y del tag literal opcional. Target obligatorio; faltantes de rutas, snapshot, remote/ref/proyecto y efectos CI/autodeploy se resuelven antes de cualquier efecto. `/commit-reviewed` sigue siendo solo commit.
- Orden: implementación → revisión final → gate vigente → committer llamado por orchestrator → entrega estable → release-manager llamado por orchestrator → resultado/memoria. Sigue `docs/RELEASE-GUIDELINES.md`; configurar agente/comando no inicia esa secuencia.
- Revisa TODOS los commits salientes, incluidos ahead anteriores, aunque no pertenezcan al nuevo commit. Identifica y autoriza antes de push cualquier CI/autodeploy y su destino efectivo; una petición preview no autoriza un autodeploy production no resuelto.
- Exige árbol limpio o exportación exacta previamente preparada, revisada y verificada. Nunca desplegar implícitamente el worktree sucio ni trabajo ajeno. Divergencias o efectos parciales bloquean la continuación; no hacer rollback, force-push, promoción o reintentos automáticos.
- Identidad por SHA Git más deployment ID por defecto; versión/tag solo literal autorizado. Sin incrementos SemVer inferidos ni bumps package.json. Release-manager no edita, hace staging/commit ni delega.
- Entrega y memoria: SHA, tag opcional, remote/ref, target efectivo, deployment ID/URL/aliases, evidencia/checks y fallos parciales. No confundir publicación con Verified ni con QA físico/servicios externos pendientes.

## Uso

Tras reiniciar, el proyecto abre con `orchestrator`. También puedes seleccionarlo con Tab o ejecutar `/team <objetivo>`.

Ejemplo de objetivo inicial: `/team diagnosticar por qué el servidor local anuncia Ready pero no responde a /guia; solo diagnóstico, sin cambiar producto`.

Ejemplo de petición de commit: `/commit-reviewed corrección de adaptación de CV y PDF`. El orquestador debe concretar los archivos y comprobar revisión/gate antes de llamar al committer; el ejemplo no autoriza un commit hasta que el usuario lo invoque.

Ejemplo de petición de release: `/release-reviewed configuración SDD --target preview`. El ejemplo no ejecuta ni autoriza publicación; solo la invocación del usuario abre el encargo puntual y las precondiciones anteriores siguen vigentes.

El orquestador elige la estructura adecuada y comunica el resultado. Commit, push y deployment requieren petición explícita del usuario.

## Validación de configuración — 07-oct-2026

- OpenCode 1.18.35: `opencode --pure debug config` acepta `default_agent: orchestrator`, `subagent_depth: 3` y `/team` con `$ARGUMENTS`.
- `opencode --pure agent list` carga los seis roles nuevos y los tres agentes de especialidad actualizados; `opencode --pure debug agent orchestrator` confirma las reglas de delegación resueltas.
- Revisión independiente estática sin bloqueantes y `git diff --check` sin errores. Esta validación no ejecuta modelos ni la aplicación.
- Pendiente tras reiniciar: piloto acotado de delegación real y retorno al padre, usando un encargo de solo lectura. No dar por probado el paralelismo o la cadena completa con la validación del parser.

## Piloto y diagnóstico real — 07-oct-2026

- Comprobado retorno directo de `explore` en un encargo de solo lectura y de `verifier` en diagnóstico; reanudación de `verifier` mediante `task_id` correcta. Los roles nuevos están disponibles en esta sesión. No se comprobó cadena anidada ni paralelismo.
- Usuario requiere `openai/gpt-6.1-sol`; contexto de ejecución del principal y del verificador lo confirma. La configuración global aún declara `openai/gpt-6-sol` y no se modificó; no confundir selección efectiva de sesión con persistencia del modelo.
- Una reproducción finita en 127.0.0.1:3117: Ready430ms, `/file.svg`200 en958ms, `/guia` sin cabeceras al timeout efectivo de4016ms; 1818 entradas TCP ESTABLISHED (endpoints, no necesariamente conexiones distintas). Cleanup de servidor confirmado y puerto libre. Sin build ni QA visual nuevos.
- Lectura estática: Next invoca el proxy Node directamente; una rewrite tratada como destino externo puede pasar por `proxyRequest`, pero no se demostró que ocurriera. Causa raíz pendiente; no atribuir el bloqueo a Clerk o Next sin instrumentación. Próxima prueba propuesta: preload temporal que capture y aborte el primer reenvío loopback, sin editar producto ni reconstruir; no ejecutada.

### Instrumentación autorizada — DIAG-READY-02

- Usuario autorizó una prueba adicional acotada. Verifier confirmó `openai/gpt-6.1-sol`; preload en memoria validó cinco APIs salientes y un único arranque instrumentado terminó en4,707s con cleanup.
- `/file.svg`200; entrada por `127.0.0.1:3117/guia` interceptó el primer `http.request` a `localhost:3117/guia` antes de conectar. Caller real: `http-proxy` de Next → `proxy-request.js:112` → `router-server.js:377`. El500 observado fue provocado por el aborto diagnóstico, no representa respuesta normal del servidor.
- Código: Next normaliza loopback a localhost; Clerk transforma continuación en rewrite al URL de petición; comparación literal de origen considera distintos localhost y127.0.0.1 y conserva destino absoluto. Reenvío al mismo puerto/path demostrado; bucle completo fuertemente sustentado pero segunda vuelta no observada por diseño. No se demuestra afectación de producción.
- Servidor propio cerrado y puerto3117 libre; ningún archivo de producto/config/temporales escrito ni build. Pendiente, solo con autorización adicional: comparar entrada por `http://localhost:3117/guia` con interceptor para verificar si desaparece el reenvío. No considerar esa alternativa verificada ni implementar corrección permanente sin alcance aprobado.

### Comparación de entrada autorizada — DIAG-READY-03

- Un arranque con escucha127.0.0.1 y mismo interceptor; probes usando URL/Host localhost y family4, conexión efectiva127.0.0.1. Ready563ms, asset200en1232ms; `/guia` volvió a interceptar `http.request` hacia localhost:3117/guia, contador1 y mismo stack Next.500diagnóstico en143ms, no resultado sin instrumentación.
- Cambiar solo la URL del cliente no elimina el reenvío. Next construye initURL con hostname/puerto de arranque (`next-server.js:1266`, `resolve-routes.js:117`), que siguieron en127.0.0.1; la hipótesis relevante es discrepancia con ese origen interno, no solo Host del cliente.
- Duración2,763s, servidor cerrado y puerto libre, sin archivos escritos. Las pruebas autorizadas quedan cerradas; disponibilidad local sigue sin resolver. Cambiar únicamente hostname de arranque a localhost sería otro aislamiento no autorizado/no ejecutado. No presentar URLlocalhost como workaround verificado, ni atribuir afectación a producción.

### Paquete final autorizado — DIAG-READY-04: bloqueado

- Usuario autorizó máximo dos arranques/cinco minutos: A con escucha localhost e interceptor; B sin interceptor y tres rutas solo si A pasa. Verifier confirmó GPT6.1Sol.
- A arrancó `next start -H localhost -p 3117`, Ready599ms, pero el supervisor devolvió `UNEXPECTED_LISTENER` antes de probes. Su inspección `netstat -ano -p tcp` no cubrió adecuadamente posible listener IPv6: error del diagnóstico, no fallo HTTP demostrado de Next.
- Ninguna petición HTTP en A; ausencia de interceptación no prueba ausencia de reenvío. B omitida y sin reintentos. Hipótesis de alineación del hostname de arranque sin verificar; no hay comando local alternativo verificado.
- Operación1,429s; servidor14788cerrado con taskkill/T/Fstatus0; bind posterior confirmó puerto libre en127.0.0.1 y::1. Ningún archivo escrito/build/producto/config modificado. Paquete detenido y cerrado como bloqueado; no nueva tanda automática. Corregir cobertura IPv4/IPv6 del supervisor sería prerequisito si se autoriza retomar diagnóstico, no una corrección del producto.

### Verificación de producto posterior — VERIFY-TAILOR-02

- Equipo ejecutado con paquetes Core/UI de archivos exclusivos, revisión focal y un único verifier; tareas reanudadas tras corte de cuota de OpenCode, sin perder archivos. Modelo GPT6.1Sol confirmado. Gate final307pruebas/214páginas y PDFs reales aprobados; spec continúa Implemented por QA pendiente.
- En una operación finita de QA local, escucha localhost creó listenerIPv6`[::1]:3117` y raízHTTP200en589ms. Esto supera el bloqueo del supervisor de DIAG-READY-04 para esa comprobación; no prueba `/guia` ni todos los flujos.
- Edge headless no logró enviar la optimización en el perfil aislado; ocho scripts externos bloqueados por el harness y timeout de resultado. No atribuirlo a fallo de producto/Clerk ni relanzar bucles. Descarga e interacción pendientes.
- Servidor/browser propios cerrados, puerto libre enIPv4/IPv6, perfil temporal eliminado y ninguna ventana visible nueva. Sin publicación, cargos o mutaciones reales de backend durante QA local.

## Validación de committer — 07-oct-2026

- OpenCode1.18.35: `--pure debug config`, `--pure agent list` y `--pure debug agent committer/orchestrator/planner` terminaron conexit0. Salida bruta de configuración capturada en memoria, sin imprimir credenciales.
- Committer carga como subagent con modelo `openai/gpt-6.1-sol`; permisos resueltos niegan edición, delegación, web/MCP y bash por defecto, con comandos Git delimitados. Orchestrator permite llamarlo; planner no. `/commit-reviewed` carga para orchestrator con `$ARGUMENTS` y precondiciones explícitas.
- Revisión independiente en dos rondas: cerrado el control de hooks exitosos que modifican contenido. Whitespace de tracked y archivos nuevos correcto; índice vacío y status iguales antes/después de la validación.
- No se ejecutó staging, write-tree, commit, hooks, push, deploy ni build de producto. Reinicio de OpenCode requerido; piloto real de committer pendiente de una petición explícita de commit con alcance. Parser/permisos no equivalen a enforcement probado ni a un sandbox de archivos.

## Consolidación y revisores especializados — 08-oct-2026

- Usuario aprobó aplicar la recomendación: núcleo de cinco, escritor UI único, auxiliares condicionales y dos revisores de riesgo. Se añadieron ai-quality-review y payments-security-review; job-data-review permanece diferido. ux-impl se conserva oculto e inerte como puente legacy.
- Revisión independiente común sin bloqueantes. Gate TEAM-CONFIG-VERIFY-01 en OpenCode 1.18.35: versión, debug config, agent list y debug agent de los doce agentes, quince comandos con exit 0 en aproximadamente 28,5 segundos acumulados de CLI.
- Los doce modelos configurados resuelven a openai/gpt-6.1-sol; orchestrator es primary/predeterminado con profundidad 3, y los demás subagent. Los tres comandos cargan para orchestrator con sus argumentos; SEO manual y precondiciones de commit conservadas.
- Evaluador en memoria de reglas efectivas confirmó deny operativo de los nuevos revisores, deny completo de ux-impl y allowlists de routing. Probes sintéticos comprobaron acceso a las notas iniciales del vault con separadores Windows y slash, denegación externa ajena, read-deny de rutas sensibles y skills seleccionadas. No se abrieron secretos ni se invocaron herramientas de los agentes.
- Whitespace tracked y doce archivos nuevos del paquete correcto; índice vacío y status iguales antes/después del gate. Sin producto, configuración global, MCP, backend, cargos, staging, commit, push, deploy, servidor, navegador o build. La salida bruta de configuración se mantuvo exclusivamente en memoria.
- Sal y reinicia OpenCode para activar. Carga/uso de skills, enforcement operativo y piloto real de los especialistas siguen pendientes; parser y evaluación de patrones no son un sandbox ni prueban delegación, cadena anidada o paralelismo. Los límites de búsqueda frente a secretos siguen explícitamente instructivos.
