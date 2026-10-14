# 2026-10-02 — Implementación y refinamiento visual de Planes

## Referencia y autorización

- Referencia Stitch real: `projects/7855381205074690861/screens/e1051c4d64484ca78036bd3a7ba2afd8`, «04 · Planes y Precios — CVibe». Screenshot y HTML consultados de nuevo desde las URLs MCP actuales.
- El usuario revisó la versión inicial, indicó que faltaban elementos y autorizó el refinamiento. Spec actualizada a Approved antes del código y ahora Implemented, no Verified.

## Diferencias corregidas

- Shell 1280px, márgenes interiores 32px desktop, 24px tablet y 16px móvil; header común alineado mediante reglas locales, sin duplicarlo ni editar su componente.
- Métricas y etiquetas mono 14/20, auxiliares 12/18, labels 14/20, títulos de plan 20/28, headers 32/40, cuerpo 16/24.
- Variables locales oscuro: canvas #0A0A0A, superficie #121212, Premium #201F1F, hover #1A1A1A/#2A2A2A, precio y zebra #0E0E0E, chips #353534, texto #F5F5F5/#A3A3A3 y éxito #4ADE80. Equivalentes semánticos claros, acento #E30613 y éxito #087443.
- Franja p16/mb48 con separadores `/`, estado y créditos reales y chip de acceso.
- Gap24, tres tarjetas desde 768px, min-width0, p32 desktop. Entre 768 y 1023px padding lateral16 para evitar columnas ilegibles; etiquetas/precio/cadencia pueden envolver.
- Badge Premium top0/right0; sin bordes en tarjetas, botones secundarios llenos y Premium rojo con contraste correcto. Sin scale/translate ni sombras de hover. Corrección final: tarjetas y botones rectos, sin elevación Premium; la excepción inicial fue retirada por el principal.
- Comparativa p16, alineación izquierda, sin rejilla, encabezado y zebra diferenciados, columna Premium destacada, ilimitadas/incluidas verdes y hover sutil.
- FAQ vertical p24/gap12, preguntas20/28, detalles nativos y respuestas inset16/24. Callout p32/p48 con botón secundario lleno.
- Footer añadido como landmark fuera de main: año actual, «Un CV para cada oferta», cuadrado rojo, links reales a Guías ATS, Planes activo y Cuenta; targets44px.

## Datos y comportamiento conservados

- 5 gratis, 20 optimizaciones por paquete, precios $5/$7/$9 al mes, beneficios reales existentes.
- Handlers, consulta de uso, estados loading/error, reintento de compra, Stripe, FAQ, metadata/SEO sin cambios funcionales.
- Sin estado Stripe simulado, sellos TLS/PCI, promesas de cifrado, DOCX, garantías, nuevos límites ni enlaces ficticios.
- Sin cambios en globals, Tablero, Ofertas, Vacantes, configuración, SiteHeader o vault compartido.

## Excepción inicial resuelta

La afirmación anterior de radios y elevación presentes quedó obsoleta tras la corrección final del principal. La referencia autorizada prevalece en esta página: `rounded-xl` eliminado, `.recommended` sin sombra y `.purchase`/`.secondary` con radio0. Confirmado estáticamente; medición computed y paridad visual siguen pendientes.

## Verificación real

- Una ejecución de `npm run check` para este refinamiento, 02-oct-2026 11:21, timeout180s, salida0.
- ESLint 0 errores; 22 archivos y 245 tests aprobados; TypeScript/build Next.js16.2.12/Turbopack aprobados; 214 páginas generadas incluida `/planes`.
- Advertencias existentes: `USER_AGENT` no usado en `scripts/probe-portals.mjs` y configuración Vite con ESM cargada como CommonJS.
- Evidencia usuario de la versión anterior: dev Ready701ms, `/planes`200 y `/api/usage`200. Servidor abortado; no relanzado. No representa verificación visual de este refinamiento.
- Gate final secundario después de retirar radios/sombra: una ejecución de `npm run check`, 02-oct-2026 11:26, timeout180s, salida0; ESLint sin errores, 22 archivos/245 pruebas aprobadas, TypeScript/build Next.js16.2.12/Turbopack aprobados y214 páginas incluida `/planes`. Mismas advertencias preexistentes.
- Confirmación estática final: shell max1280/p32 desktop, gap24, tarjetas p32 desktop, tres columnas desde768; badge top0/right0, tarjetas sin radios/sombras y botones radio0. Diff preserva precios $5/$7/$9 al mes, constantes, consulta de uso, POST checkout/body product/redirección URL/error/finally, datos de planes y FAQ. Footer con destinos reales `/guia`, `/planes`, `/cuenta` en código.
- Navegador acotado: 3000 no respondió satisfactoriamente; único launch propio de `next start` en puerto libre3112 alcanzó log Ready, pero `/planes` agotó timeout HTTP3s. Detenido inmediatamente sin reintentos; supervisor duró4045ms y ejecutó cleanup del árbol propio. Edge no llegó a iniciarse; no se tocó servidor ajeno. Script temporal nuevo: `C:\Users\Xhennos\AppData\Local\Temp\opencode\planes-final-bounded.mjs`.
- Referencia MCP Stitch recuperada, pero sin capturas locales ni comparación visual completada. Sin mediciones por viewport/tema ni computed styles: no afirmar ausencia de overflow o paridad visual verificada.
- Pendiente: 320/390/768/1280/1440px claro/oscuro, capturas desktop1280/1440dark y mobile390light, radios/sombras/superficies computed, foco/teclado, wrapping de tarjetas, scroll de tabla, FAQ, footer y estados de uso/checkout; teléfono físico. Estado permanece Implemented, no Verified.
- Sin compra Stripe real, edición de aplicación/configuración, commit, push, despliegue ni actualización del vault por esta verificación secundaria.

## Archivos propios

- `src/components/PlanesClient.tsx`
- `src/components/PlanesClient.module.css`
- `docs/specs/2026-10-02-planes-stitch-visual.md`
- `docs/design/2026-10-02-planes-implementation.md`
