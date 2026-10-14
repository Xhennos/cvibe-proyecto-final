# 2026-10-08 — Ejecución controlada de QA local visible

## Status

Implemented — usuario autorizó el 08-oct hacer lo necesario exclusivamente para resolver servidor/navegador de pruebas. Ejecutor integrado y smoke visible PASS en HARNESS-VERIFY-03; negativos de targets/popups y señales OS pendientes. Sin cambios de producto, pagos, publicación o configuración global.

## User Outcome

El agente puede demostrar una interacción visible en CVibe local con servidor y navegador propios controlados, sin dejar ventanas o puertos de prueba abandonados ni atribuir un test sintético a integración real.

## Evidence

VERIFY-DELIVERY-03 pasó 307 pruebas/214 páginas y raíz HTTP200, pero el arranque separado agotó timeout y desapareció antes de la llamada MCP posterior. HARNESS-QA-04 demostró control MCP sobre una página data sin red; Chrome existente usa pipe, no endpoint CDP TCP externo. La causa exacta de terminación del servidor y de dos ventanas históricas no está demostrada.

## Scope

- Un ejecutor QA local finito en scripts, sin dependencias nuevas, con pruebas focalizadas y documentación de uso.
- Arranque, readiness, navegador visible de perfil temporal propio, navegación/interacción segura, evidencias y cleanup en una misma operación supervisada.
- Preferir CDP nativo con Node24/WebSocket y Chrome instalado si viable, sin cambiar MCP/OpenCode ni tocar su navegador compartido.
- Permitir un único navegador nuevo propio para la ejecución integrada; reutilizar su primera página y cerrarlo al acabar. No tocar Chrome personal ni procesos existentes del MCP.
- Bloquear servicios externos y API operativa antes de navegar; cualquier respuesta de perfil/usage usada para la interfaz debe ser sintética y declarada.

## Non-Goals

- Modificar src, precios, créditos, auth, persistencia, prompts o PDF.
- Enviar CV/IA reales, Stripe, datos personales o mutar backend.
- Certificar recorrido completo CV/PDF, teléfono o producción mediante este smoke.
- Instalar dependencias, cambiar configuración global, commit/push/deploy.

## Acceptance Criteria

- Una ejecución limitada por plazo global y comandos con timeouts; sin bucles de relanzamiento.
- Preflight de build existente, Chrome y puerto libre sin matar procesos ajenos.
- Readiness HTTP máximo15s y tres probes cancelables, distinguiendo Ready de HTTP200.
- La app real local se muestra y una interacción inocua cambia su estado; screenshot y reporte verificables, no página data ni DOM sustituido.
- Intercepción de red antes de cargar: API simulada o bloqueada y externos bloqueados; no tráfico operativo backend/IA.
- Cierre de procesos propios, puerto libre IPv4/IPv6 y eliminación del perfil temporal; evidencia preservada aparte del perfil.
- Errores de readiness, CDP o cleanup fallan explícitamente y no marcan QA PASS.

## Verification

- Pruebas focalizadas sin arrancar servidor durante implementación; revisión independiente del ejecutor.
- Único verifier dueño de .next/puerto/browser ejecuta smoke integrado al acabar los escritores; una ronda adicional solo con causa concreta corregida y revisión actualizada.
- Gate de producto previo actual307pruebas/214páginas no cambia al no editar producto; validar lint/pruebas del ejecutor y whitespace. Si cambian archivos incluidos en gate, verificar su gate aplicable.
- Implementación en scripts/browser-qa.mjs, scripts/browser-qa.test.mjs y documentación de uso. Revisión independiente en dos rondas cerró protección de targets y señales; correctivos posteriores delimitados de clasificación y cierre escalados/revisados por el padre.
- HARNESS-VERIFY-01 falló antes de navegación por confundir targets internos preexistentes con aplicación. Diagnóstico único Chrome confirmó una página, dos browser_ui internos y componentes background/serviceworker. El correctivo suprime componentes y acepta únicamente UI Chrome identificada; workers/background desconocidos siguen bloqueados. El implementador dejó cambios antes de un error de conexión API; padre inspeccionó y completó tests/documentación, sin relanzamiento del escritor.
- HARNESS-VERIFY-02 confirmó navegación/click React y screenshots, pero FAIL de cierre Chrome aunque recursos externos estaban libres. Se corrigió el orden de comprobación: esperar evento de salida antes de interpretar taskkill no cero; proceso vivo sigue rechazado y errores cleanup incluyen códigos sanitizados.
- HARNESS-VERIFY-03: una ejecución exit0/PASS en2687ms; HTTP200 tras2probes, app local en oscuro y click real Analizar solo mi CV. Cambiaron aria-pressed, input oferta y encabezado análisis. CSP aplicada;20solicitudes permitidas/14bloqueadas/2fixturesGET perfilusage. No CV/formulario ni API operativa habilitada en página.
- Gate focal actual: sintaxis/lintPASS,15/15tests (incluye orden de salida), whitespacePASS. No nuevo build ni cambios src; gate producto previo307/214 no sustituye tests operativos.
- Evidencia: C:\Users\Xhennos\AppData\Local\Temp\opencode\cvibe-qa-evidence-keluJp\report.json, before.png y after.png, leídos por verifier.
- Cleanup interno y externoPASS: Next12080/Chrome24640ausentes,puertos3117/51027libresIPv4IPv6,perfilU9xpjweliminado. BrowserMCP/personalpreservados,índicevacío/statusprevio preservado.
- Pendientes explícitos: negativos controlados targets/popups y señales OSWindows. No certifica matriz responsive, CV/PDF, teléfono, backend/IA/pagos/producción. No se marca Verified integral por esos negativos pendientes.

## Decision Record

Paquete operativo limitado para eliminar la separación entre ciclo de vida shell y browser. No cambia arquitectura de producto ni configuración OpenCode; si fuera necesario ampliar, parar y proponerlo.
