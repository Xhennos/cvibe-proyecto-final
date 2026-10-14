# 2026-10-02 — Planes: composición visual Stitch

## Status

Implemented — refinamiento autorizado explícitamente por el usuario el 02-oct-2026 después de revisar la primera implementación. Aprobación registrada antes del código. Pendiente QA navegador/dispositivo; no Verified.

## User Outcome

Comparar los planes reales y entender el saldo y acceso disponibles en una superficie compacta, legible y consistente en modo claro y oscuro.

## Scope

- Ruta `/planes`; `src/components/PlanesClient.tsx` y estilos locales mediante CSS Module.
- Referencia MCP real: `projects/7855381205074690861/screens/e1051c4d64484ca78036bd3a7ba2afd8`, «04 · Planes y Precios — CVibe». Screenshot y HTML consultados desde las URLs devueltas por `stitch_get_screen`.
- Composición: franja técnica de saldo, tres tarjetas separadas con banda de precio, comparativa con columna Premium destacada, FAQ vertical y CTA final.
- Fuente de verdad: `src/lib/credits.ts` ($5 Básico, $7 Premium, $9/mes Suscripción, 20 créditos por paquete) y `src/lib/usage.ts` (5 optimizaciones gratuitas).
- Mantener beneficios existentes: PDF permanente en paquetes, carta con IA en Premium/Suscripción y optimizaciones ilimitadas durante la suscripción.
- Refinamiento: máxima fidelidad a geometría, tipografía, superficies, hover, badge anclado y footer de la referencia, exclusivamente en los dos archivos de Planes y estos dos documentos.
- Footer con año actual, tagline «Un CV para cada oferta» y enlaces reales `/guia`, `/planes`, `/cuenta`.

## Non-Goals

- No cambios en pagos, API, autenticación, handlers, estado, cookies, precios, metadata o SEO.
- No cambios en SiteHeader, Tablero, Vacantes, Ofertas, tokens globales ni configuración OpenCode.
- No simulación «Stripe OK», sellos TLS/PCI, DOCX, garantías de contratación ni nuevas capacidades.
- Sin dependencias, servidores persistentes, navegador, commit, push o despliegue.

## Acceptance Criteria

- Preservar consulta de uso, saldo real, plan activo, pagos no disponibles, error, redirección checkout y posibilidad de volver a intentar la compra mediante los botones existentes.
- Mantener SiteHeader y FAQ nativo accesible por teclado, sin implementar el JavaScript simulado del mockup.
- Un h1 accesible; foco visible y targets de al menos 44px para los controles de Planes.
- Layout adaptativo previsto para 320/390/768/1280/1440px; scroll horizontal confinado a la comparativa en móvil.
- Claro/oscuro mediante variables locales del CSS Module: superficies oscuras #0A0A0A/#121212/#201F1F, hover #1A1A1A/#2A2A2A, precio/zebra #0E0E0E, chips #353534, texto #F5F5F5/#A3A3A3 y éxito #4ADE80; equivalentes semánticos claros.
- Shell 1280px con padding 32px desktop, 24px tablet, 16px móvil; gap 24px y tres tarjetas desde 768px con wrapping de etiquetas/precio/cadencia.
- Métricas mono 14/20, auxiliares 12/18, labels 14/20, títulos de plan 20/28, headers 32/40 y cuerpos 16/24.
- Badge top:0/right:0; botones secundarios llenos, Premium rojo con contraste accesible; hover sin scale/translate; tabla sin rejilla, Premium destacado, estados incluidos en verde; FAQ p24; footer completo.
- Tarjetas y botones de esquinas rectas, sin elevación de Premium, conforme a la referencia solicitada. Se sustituyen en esta página las adaptaciones históricas de radios/sombras, sin cambiar estilos globales ni otras superficies de pricing.
- Textos de error y FAQ sin cambios; CTAs comerciales y beneficios existentes preservados.

## Verification

- QA navegador 07-oct: Edge a 320/390/768/1440 claro/oscuro, sin overflow de página; tabla con scroll interno, tarjetas rectas sin sombras, botones 48 px, FAQ y enlaces footer comprobados. Ver `docs/design/2026-10-07-browser-qa.md`. Saldo/compra y autenticación no verificados por restricciones locales de Clerk; 1280/físico pendientes. Sustituye las entradas históricas de navegador pendiente/bloqueado.

- Refinamiento revisado estáticamente: handlers y datos conservados, tabla con encabezados de fila/columna, controles de 44/48px, estilos confinados a Planes. CSS Module compilado en build. Tres columnas desde 768px con padding lateral reducido a 16px entre 768 y 1023px para legibilidad; p32 desde 1024px.
- Check del refinamiento ejecutado una sola vez el 02-oct-2026 a las 11:21, timeout 180s, salida 0: 22 archivos de pruebas, 245 tests aprobados; ESLint sin errores; build Next.js 16.2.12/Turbopack y TypeScript aprobados; 214 páginas generadas, `/planes` prerenderizada. Advertencias preexistentes de `USER_AGENT` y configuración Vite/ESM; sin relanzar ni alterar otros archivos.
- Evidencia aportada por usuario sobre la versión anterior: `npm run dev`, Ready 701ms, `/planes` 200 y `/api/usage` 200; servidor abortado por usuario. No equivale a QA visual de este refinamiento.
- Corrección final del principal confirmada estáticamente: ningún `rounded-xl` en las tarjetas, `.recommended` sin `box-shadow`, `.page .purchase` y `.secondary` con `border-radius: 0`; hover/active de compra sin transformación ni sombra. Geometría CSS: shell max1280/p32 desktop, gap24, tarjetas p32 desktop y tres columnas desde768. No equivale a medición computed en navegador.
- Gate final secundario posterior a esa corrección: `npm run check` una sola vez el 02-oct-2026 a las 11:26, timeout180s, salida0. ESLint sin errores, 22 archivos/245 pruebas aprobadas, TypeScript y build Next.js16.2.12/Turbopack aprobados, 214 páginas incluida `/planes`. Persisten únicamente las advertencias existentes de USER_AGENT y Vite/ESM.
- Diff final revisado: `useEffect` de uso, `handlePurchase` (POST `/api/checkout`, body product, redirección URL, error y finally), constantes, datos de planes, precios $5/$7/$9 al mes y FAQ conservados. Ninguna compra real ejecutada.
- Navegador secundario acotado detenido sin relanzamientos: 3000 no respondió satisfactoriamente al probe; único servidor propio `next start` en puerto libre3112 alcanzó log Ready, pero el probe HTTP `/planes` agotó timeout3s antes de iniciar Edge. Supervisor Node terminó en4045ms y ejecutó cleanup del árbol propio; servidor ajeno no detenido. No se obtuvieron capturas, CDP, computed styles ni resultados por viewport/tema. Script temporal: `C:\Users\Xhennos\AppData\Local\Temp\opencode\planes-final-bounded.mjs`.
- Referencia Stitch recuperada mediante `get_screen`; comparación visual screenshot pendiente por indisponibilidad HTTP local. No se afirma paridad visual verificada ni ausencia de overflow medida.
- Revisión estática completada: diff sin cambios en handlers, consulta de uso, constantes, estados checkout, textos de error ni FAQ. `git diff --check` sin errores de whitespace.
- `npm run check` ejecutado una sola vez el 02-oct-2026, timeout 180s, salida 0: ESLint sin errores (warning preexistente `USER_AGENT` en `scripts/probe-portals.mjs`), 22 archivos de pruebas y 245 tests aprobados; build Next.js 16.2.12/Turbopack compilado y TypeScript aprobado; 214 páginas generadas, `/planes` prerenderizada.
- Warning adicional del runner sobre configuración Vite/ESM existente; no bloquea los tests. Sin cambios fuera del alcance para resolver advertencias.
- Pendiente navegador: claro/oscuro a 320/390/768/1280/1440px, overflow, radios/sombras computed, superficies/inset, capturas desktop1280/1440dark y mobile390light, teclado, comparativa, FAQ nativo y links del footer. Footer `/guia`, `/planes`, `/cuenta` confirmado en código; interacción no ejecutada.
- Pendiente teléfono físico: navegación común, targets táctiles, scroll y checkout real.
- Sin cambios de contratos API; no procede actualizar `03-API.md`.
- No declarar Verified sin evidencia de navegador/dispositivo. Vault compartido será actualizado por el principal.

### Adaptaciones de la referencia

- Hero editorial retirado para conservar la composición compacta del screenshot; h1 preservado para lectores de pantalla, y 5 optimizaciones gratuitas visibles en la comparativa.
- Estado y créditos proceden exclusivamente de la consulta de uso existente, no de la simulación HTML de Stitch.
- La primera versión conservaba la adaptación pricing y una columna hasta 1023px. El refinamiento sustituye esa composición por tres columnas desde 768px, superficies de referencia y geometría recta sin sombras. El principal resolvió la restricción histórica de las instrucciones de `ux-impl` para este encargo autorizado.
- FAQ conserva `details/summary` nativo, textos originales y apertura independiente; no se copia el handler del mockup que cierra todas las preguntas.
- Sin sellos TLS/PCI ni «cifrado bancario», sin header duplicado. Se añade footer real con año actual y destinos existentes. CTAs de compra y textos funcionales preservados.

## Decision Record

Refinamiento local autorizado por usuario: la referencia es la autoridad visual para Planes y sustituye aquí radios y elevación de pricing históricos. La regla antigua de `ux-impl` no define la dirección de este encargo. Sin cambio global ni de producto/API.
