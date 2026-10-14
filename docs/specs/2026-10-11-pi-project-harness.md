# CVibe — Adaptación local a Pi

## Estado y autorización

- Estado: Implemented; gate offline de configuración PASS, activación y piloto reales pendientes.
- Aprobación: usuario, 2026-10-11, conversación actual: «misma configuracion del proyecto en ese harness» y «vuelve a hacerlo».
- Alcance: configuración local de Pi para reutilizar reglas, memoria, roles, modelo, comandos, skills y MCP del proyecto. Adaptación explícita donde no existe equivalencia nativa.
- Exclusiones: producto, configuración global, credenciales, servicios reales, cargos, staging, commit, push y deploy. Todos los cambios preexistentes fuera de `.pi/` se preservan.
- Responsable de implementación: implementer-core; integración, esta nota y memoria: orchestrator. Escritor y revisores finalizados, sin recursos operativos activos.

## Resultado y límites

### PI-TEST-NAME-01 — Approved, 12-oct-2026

Estado del correctivo de nombre: Verified, 12-oct-2026, limitado al rename y referencias; no cambia el estado Implemented del harness completo. Orquestador movió suite conservando bytes y actualizó únicamente dos comandos README; code-reviewer `ses_ecf0ba01affei4O9JRVsncxAf7` dictamen sin bloqueantes del delta. Verifier `ses_ecf04d2f5ffepDZ4U4LRFL1fdY` corroboró ruta antigua ausente, dos referencias nuevas/ninguna antigua y SHA suite idéntico `F2A835448D925CA99022072A6BB5B19B5E234885F1B4CFB878881F9FC21B6A01`; README nuevo `9EB7BEBF5DFE6720CED82BE0A77331ED0AAA88FA54007BF46D9C48CC9F64D28A`. SintaxisPASS y node:test exit0,21PASS/1SKIP1,288s (runtimeSDK omitido sin argumento, fuera del correctivo). DiscoveryVitest ya no recoge suitePi y gateproducto posteriorPASS396tests/30archivos/214páginas; no exclusión ni config cambiada.

Snapshot HEAD0f3c95415dbb6020df38f9168ba082fbf5e05216, WindowsAMD64/Node24.18.0, operación desde12:33:30-05:00. Manifiesto siete rutas QA/Pi antes/después en `C:\Users\Xhennos\AppData\Local\Temp\opencode\FOCUS-CLIP-GUARD-VERIFY-01-resume-manifest.json`; 92statuspreservados/índicevacío/quiescencia. Rename verificado no acredita cargaSDK/trust/IA/MCP ni habilita publicación. La matriz de foco posterior sigue bloqueada por CDP_TIMEOUT y outline:auto no modelado; son checks QA separados, no invalidan identidad del rename.

- Usuario aprobó «lo autorizo» ante propuesta de renombrar la suite Node de Pi y actualizar sus dos referencias README para desbloquear gate/matriz de foco; conversación12oct. Solo `.pi/tests/config.node.test.mjs` → `.pi/tests/config.node-tests.mjs` con contenido idéntico y dos rutas de comandos en `.pi/README.md`. No configuración, comportamiento Pi, producto ni pruebas eliminadas/excluidas.
- Orquestador único escritor de esas rutas y docs/memoria; agentes previos quiescentes, índice vacío/HEAD0f3c954 y trabajo ajeno preservado. Revisor lectura del delta y verifier único dueño posterior gate/.next/browser/3117. Scope QA/matriz previamente aprobado se reanuda solo tras review sin bloqueantes.
- Aceptación: SHA256 suite anterior/posterior idéntico, ruta antigua ausente, referencias operativas actuales sin nombre antiguo; sintaxis y pruebas NodePiPASS sin IA/red/MCP, Vitest no recoge esa suite y gate frescoPASS antes de única matriz. No reutilizar PASS histórico. Manifiesto literal con untracked,HEAD/buildID/entorno; hashes solo suite vieja/nueva y README no sensibles, más cinco rutas QA previamente autorizadas.
- Presupuesto implementación5min/review5min/verifier12min; comandosfocal60s/gate120s/matrix90s supervisor105s concleanup. Primerfallodetiene/sinretryautomático; no commit/publicación. Otros históricos conservan ruta original como evidencia de snapshot anterior, no como instrucciones actuales.

Pi 1.1.0 identifica `gpt-6.1-sol` bajo `openai-codex`. `.pi/settings.json` configura ese modelo y PowerShell. MCP se convierte sin claves: Chrome DevTools stdio, Stitch HTTP con `${STITCH_API_KEY}` y timeouts en segundos. Las skills de `~/.agents/skills` se descubren nativamente; no se copian.

El orchestrator y los roles se leen desde `.opencode/agents/`, sin duplicar sus cuerpos. Los cuatro comandos se trasladan a prompts Pi. La extensión adapta delegación a sesiones SDK en memoria: una llamada activa, sin shell, MCP, discovery, hijos ni reanudación por task_id. Lectores usan read; implementadores read/edit/write con rutas literales. Verifier delegado es lector; committer y release-manager se rechazan operativamente. La configuración no constituye paridad total, sandbox OS, autorización de llamadas IA ni prueba de funcionamiento real del proveedor.

## Criterios y evidencia

1. Configuración, modelo, MCP y prompts compatibles con Pi instalado; sin copiar secretos.
2. Fuentes OpenCode y cambios preexistentes preservados; índice Git sin intervención.
3. Delegación aislada, scope literal, denegaciones, exclusión mutua, timeout/cancelación y cleanup conservador comprobados con pruebas sin IA.
4. Error, aborto, límite o terminal ausente nunca se anuncian como completados.
5. Carga de recursos/extensión con APIs reales, whitespace incluyendo untracked y manifiesto vigente.
6. Activación interactiva/trust, autenticación, conexiones MCP y piloto lector con IA: pendientes; no confundir carga estática con esas pruebas.

2026-10-11: revisión independiente code-reviewer en dos rondas: cerrado defecto de texto parcial anunciado como éxito; ronda final sin bloqueantes del delta. PI-VERIFY-01 independiente PASS: 22/22 pruebas sin IA (2,602 s), sintaxis (62 ms), 30/30 hashes antes/después, whitespace untracked incluido e índice vacío/status idénticos. DefaultResourceLoader y SettingsManager reales en agentDir temporal vacío: 0 extensiones sin trust, 1 tras callback de aprobación controlado, cuatro prompts y APPEND_SYSTEM detectados, sin errores (1,398 s incluyendo cleanup). No se inició sesión/modelo ni MCP. Skills/contexto externos se aislaron; esto no prueba arranque del perfil habitual. Directorio temporal eliminado, sin procesos propios persistentes. Typecheck externo, trust interactivo/persistente, autenticación, MCP y piloto IA permanecen pendientes; no Verified integral. No build Next.js aplicable. La actualización posterior de esta nota registra evidencia y no modifica los 30 contenidos del manifiesto verificado.

## Manifiesto PI-CONFIG-01 final

HEAD: `0f3c95415dbb6020df38f9168ba082fbf5e05216`. Entorno: Windows, PowerShell, Pi 1.1.0 instalado localmente; sin inferencia, MCP o servicios reales. Build ID: no aplica. SHA-256 únicamente de las siguientes rutas no sensibles, expresamente permitidas. `.pi/` es untracked; no se usa solo diff Git como snapshot.

```text
.pi/settings.json d91641b197ce2ef268f9f72db647a3c5818b2361d21a68fd344e4d41df4893ee
.pi/mcp.json cfce6a52b758e694837fa7451512a34b2afa5e933f073c2bd807b94ccffc4530
.pi/APPEND_SYSTEM.md a3fd08a1f148c15ca6dda7110accfb0387f3897f364d4f062a70b8dbb8d9a08d
.pi/extensions/cvibe.ts 134e39a1cb933ca80cafda1305434c5da873341b84f9b4101b9022f7445e0be5
.pi/lib/policy.mjs 3ac697dff1fe9063930cffe74f5a2775a531b6542db2b9b8c6e7f2639e739b2d
.pi/tests/config.node.test.mjs f2a835448d925ca99022072a6bb5b19b5e234885f1b4cfb878881f9fc21b6a01
.pi/README.md 8ce70ab6151e9744cff075bef36576777c9c85a0406cad932e69d233e01b2975
.pi/prompts/team.md 9f6aa5512ec2c7b8eb824771ecaad06aaf14e5ddd89e2e735ded6ce112d23c51
.pi/prompts/review-app.md 44bbeded3d9f82fb04e0f060aaf0ff1a6f3d9e1a51a08b06823d061fc6b0091c
.pi/prompts/commit-reviewed.md f427edd6a469397069dfcd86fa0bfd38e9393fc32b89cc9b0cac06634e6c15bc
.pi/prompts/release-reviewed.md 42f18d8ef8a1267a4f61c36ae43773a5856f8302aa58cbd566836a07d844ed47
.opencode/agents/orchestrator.md bfac244dc99403a4813f2e1ba3f7f7f4d1e064e788a7f8ad1bb11b87eb4b5dcb
.opencode/agents/planner.md 7f8b0a4d60c4a4cacd4f3977b251b21e88615b19f92aa0377136eeef8b051f87
.opencode/agents/implementer-ui.md dedf62510a821c7e72806292e14d7f130904160adf6ea024928308b66e20af3e
.opencode/agents/implementer-core.md 0269846ce2a428c6279fb0f38d6953b395b19d0be769f402e79b2eb6750ea6ea
.opencode/agents/code-reviewer.md 238c5fe201d97e07daebb66b88062dc89d4bca331729cb87dc60f0d9e58da185
.opencode/agents/verifier.md 17813843bbdd04c1dc3dfd1a4318c3a1f957e4e6888a52c5859c83f82617d85b
.opencode/agents/committer.md 327751732c74f95afe23c35f88350221699806f32d3ee8e6b5ad0c67594168df
.opencode/agents/release-manager.md 64ae2341f90934fd0393ecd1b24b2897b146dc96267f36b5cef9a3921915cba5
.opencode/agents/ux-review.md d90a13dedd97d24c6e8a0bd2c0c868d06f94ae6f6678f5c2f82d99ec616373a4
.opencode/agents/seo-review.md 8cb5862408df1dab23b5d2984e1b33f66d3329a0c635c1061a52ebe4aea046cc
.opencode/agents/ai-quality-review.md 541bdb1c6a5c8ca5d500336f29915571790541bbad3c3bd7980f2d445c5294f6
.opencode/agents/payments-security-review.md a885ca5a1bf5125e66d5e88a99775e6171b3aefb9606140855f6ebd06ef837b4
AGENTS.md 9b22fcf0cb12ee7403fa71305752e597b790016dd8f9107f2b6171e076d1bbf3
docs/AGENT-WORKFLOW.md 2b337e42e2a73e49b2168127c8baacf9f78a4503d8e20007951556e833d2df5a
opencode.json 889ead89b77cc0004bddfa21da22c45ff5f8f902be3eb2939bf7d66010389cb1
.opencode/commands/team.md dab6a2d92e0cd62420278797f755d62a658305ba4872371e09049ba13368cd9a
.opencode/commands/review-app.md 5cfcae258e97dcd7a1af1e8759396fab13df82fc4cbc25b2937027a3d38db75a
.opencode/commands/commit-reviewed.md b4e9ed0bfa17404670108764a1f1287e598e24c5f899db58fd6d17ed2e7e3d95
.opencode/commands/release-reviewed.md dd07a12ff42e4563b0bcf55d50ec2cca0d1b1e5c1f7d25612c0dc1a1de949e91
```
