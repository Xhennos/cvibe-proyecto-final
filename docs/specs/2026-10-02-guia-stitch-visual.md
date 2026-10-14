# 2026-10-02 — Hub Guías ATS: referencia Stitch

## Status

Implemented — aprobado por solicitud explícita del usuario del 02-oct-2026 antes de implementar. No Verified: QA visual y física pendiente.

## User Outcome

Explorar las ocho guías reales por categoría y acceder a cada artículo o al optimizador en una biblioteca editorial fiel a la referencia Stitch.

## Scope

- Solo `/guia`, componente local de filtros y tarjetas, CSS Module y documentación de implementación.
- Referencia: `projects/7855381205074690861/screens/810fbe25705c49baaf879c16d69c3994`, HTML y captura recuperados mediante MCP y webfetch.
- Datos: títulos, descripciones, slugs y fechas de `src/lib/guia.ts` sin modificaciones. Categorías explícitas: adaptar CV (1), escribir con IA (2), sistemas ATS (4), palabras clave (1). Conteos derivados del catálogo recibido.
- Hero, metodología editorial, filtros, tarjeta destacada, recomendaciones de formato, CTA y footer. Geometría suiza cuadrada, Inter, rojo y superficies neutrales, paleta local clara/oscura; contenedor 1280px autorizado para esta referencia.
- Copy educativo nuevo limitado a recomendaciones prudentes de estructura, habilidades reales y extracción de texto. Sin certificaciones, descargables, tiempos de lectura inventados ni promesas de selección/inmediatez.
- CTA real `/#optimizador`; aviso de guardado automático y eliminación desde Cuenta conserva el comportamiento descrito en el hub actual y Vacantes. Sin tarjeta para el acceso gratuito inicial, sin prometer uso ilimitado.

## Non-Goals

- Artículos `/guia/[slug]`, contenido fuente, metadata y helpers SEO, SiteHeader, CSS global, API, precios, autenticación, persistencia y otras pantallas.
- Sin dependencias, comentarios en código, navegador, servidores, subagentes, commit, push ni despliegue. No actualizar el vault compartido; lo hará el agente principal.

## Acceptance Criteria

- Todos los artículos se prerenderizan con el filtro Todos inicial, conservando ocho enlaces, títulos y extractos; metadata, canonical y BreadcrumbList siguen en el Server Component.
- Filtros locales con `aria-pressed`, objetivos de 44px, foco visible y conteo anunciado mediante `role=status`. No peticiones, cookies ni persistencia. Todos restablece el catálogo.
- Categorías vacías muestran mensaje y botón para restablecer; loading/error de red no aplican al catálogo estático.
- Grilla de una/dos/cuatro columnas, destacado de dos columnas y última tarjeta expandida en tablet solo con Todos; subconjuntos compactos sin espacios reservados.
- Responsive objetivo 320/390/768/1280/1440px: etiquetas, toolbar y pies envuelven; sin ancho mínimo que fuerce desbordes.
- Un único SiteHeader existente con `active="guia"`, alineado mediante CSS local, sin alterar navegación o Clerk. Tema heredado, foco visible y movimiento reducido respetado.

## Verification

- QA navegador 07-oct: Edge a 320/390/768/1440 claro/oscuro, sin overflow; filtros reales 8/1/2/4/1, aria-pressed, anuncio de conteo y restablecimiento Todos comprobados. Capturas inspeccionadas frente a Stitch. Ver `docs/design/2026-10-07-browser-qa.md`; 1280 y dispositivo físico pendientes. Sustituye las entradas históricas de navegador pendiente.

- `npm run check`: aprobado en una única ejecución con timeout 180s. ESLint sin errores, 245 tests en 22 archivos, TypeScript y build Next.js 16.2.12 correctos; 214 páginas generadas, `/guia` estática y los ocho artículos SSG.
- Avisos existentes: USER_AGENT no usado en `scripts/probe-portals.mjs` y configuración ESM/CommonJS de Vitest. Sin cambios fuera de scope para silenciarlos.
- `git diff --check`: sin errores de whitespace. Revisión estática de scope, estado inicial Todos, ocho resúmenes originales, mapping 1/2/4/1, enlaces y atributos accesibles completada.
- Intento complementario de contar etiquetas en el HTML generado con `rg` no ejecutado: ejecutable no disponible en PATH. No se declara una comprobación automatizada adicional del DOM ni de la interacción; prerender inicial sustentado por código y build estático.
- QA visual en 320/390/768/1280/1440px, claro/oscuro: pendiente; esta tarea se acotó a implementación y gate, sin nuevos intentos de servidor o navegador.
- Dispositivo físico: pendiente para touch, filtros y navegación; no declarar Verified sin evidencia.
- No cambios API ni documentación de contratos.

Handoff: `docs/design/2026-10-02-guia-implementation.md`.

## Decision Record

Aplicación local de referencia explícitamente aprobada, no un nuevo sistema global. Se mantienen la identidad suiza y las fronteras de ruta; no requiere ADR adicional. Claims de la referencia se sustituyen por contenido verificable.
