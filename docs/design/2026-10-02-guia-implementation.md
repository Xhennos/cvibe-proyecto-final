# 2026-10-02 — Implementación Guías ATS

## Entrega y referencia

- Implementado solo el hub `/guia` siguiendo la pantalla real `projects/7855381205074690861/screens/810fbe25705c49baaf879c16d69c3994`. MCP get_screen, HTML y screenshot recuperados por webfetch antes de escribir código; no se generaron pantallas ni se usaron stubs.
- Spec: `docs/specs/2026-10-02-guia-stitch-visual.md`, Approved antes del código y ahora Implemented, no Verified.
- Hero 12 columnas con bloque editorial y metodología, toolbar de filtros, biblioteca 1/2/4 columnas, destacado doble, recomendaciones en tres bloques, CTA con acento lateral y footer.
- CSS Module propio con paleta light/dark local, contenedor 1280px, geometría cuadrada, sin sombras, radii ni escalado de tarjetas. Fuentes existentes y SVG inline, sin dependencias.

## Datos, filtros y SEO

- `src/lib/guia.ts` intacto. Los títulos, descripciones, orden y permalinks de los ocho artículos se pasan desde la página servidor; el cliente recibe solo slug, título y descripción, no cuerpos completos.
- Mapping explícito: `como-adaptar-cv-a-cada-oferta` → Adaptar CV; `mejorar-cv-con-ia`, `generador-resumen-profesional-ia` → Escribir con IA; `palabras-clave-ats-panama` → Palabras clave; `que-es-un-ats`, `como-optimizar-cv-para-ats`, `errores-cv-descartados-por-ats`, `ejemplo-cv-optimizado-ats` → Sistemas ATS.
- Conteos derivados del catálogo: Todos 08, Adaptar CV 01, IA 02, ATS 04, Palabras clave 01. Filtro inicial Todos determinista, sin efecto de montaje ni acceso a browser APIs: los ocho artículos se prerenderizan, no esperan a hidratación.
- Nuevo estado exclusivamente local de filtro, sin API, red, cookies ni persistencia. `aria-pressed`, grupo de botones, foco visible, objetivos mínimos 44px, conteo anunciado y estado vacío con reset.
- Metadata/canonical/OpenGraph/Twitter y BreadcrumbList originales conservados en el Server Component; artículos y helpers SEO intactos. `/guia` sigue estática en el build.

## Desviaciones conscientes

- No se copian catálogo V2.6, ISO-ATS, sello verified ni precisión profesional: no hay evidencia para esos claims. Se usa lectura libre, icono editorial y recomendaciones de estructura/formato.
- La fecha se deriva del campo `updated` más reciente del catálogo (2026-08-09); el año del footer se calcula en el render/build.
- Checklist destacado: palabras clave, perfil profesional, logros cuantificados y revisión final, presentes en el artículo. No anuncia descarga ni métricas ficticias.
- Pies de tarjetas dicen Guía paso a paso / Lectura libre en lugar de tiempos inventados o casos reales no documentados. Títulos y extractos no fueron reescritos.
- Se atenúan afirmaciones universales de OCR, descarte por sinónimos y fallo de todos los CV. Las recomendaciones señalan riesgos posibles y revisión humana.
- Acceso gratuito inicial y Sin tarjeta de crédito, sin prometer uso ilimitado, resultado inmediato o tiempo real. Copy original de guardado automático y borrado desde Cuenta conservado.
- SiteHeader existente único, sticky y con navegación responsive/Clerk intactos. Solo su superficie y alineación se ajustan mediante selector local; no se recrea el header fijo de la maqueta.
- Subconjuntos usan dos columnas en escritorio sin reservar posiciones del catálogo entero; última tarjeta se expande en tablet solo en Todos.
- No se copió el color blanco forzado del footer: enlace actual usa el acento y hereda el tema.

## Verificación completada

- Una ejecución `npm run check`, timeout 180s: PASS. ESLint 0 errores; 245 tests / 22 archivos; TypeScript correcto; build Turbopack Next.js 16.2.12 correcto, 214 páginas generadas.
- Avisos preexistentes de USER_AGENT no usado y configuración Vitest ESM/CommonJS. No se alteraron archivos ajenos para corregirlos.
- `git diff --check` correcto. Revisión de estructura React: boundary cliente limitada a filtros/tarjetas, props mínimos serializables, sin efectos, fetches, hooks condicionales ni estado derivado duplicado.
- Revisión estática de conteos, enlaces, nombres accesibles, foco, wrapping y movimiento reducido. Conteo adicional de etiquetas del HTML con `rg` bloqueado porque no está instalado en PATH; no se declara ese chequeo como aprobado.
- Cambios preexistentes de Tablero, Planes, Vacantes, Ofertas, globals, configuración y documentación preservados.

## QA pendiente

- Comparación visual claro/oscuro en 320, 390, 768, 1280 y 1440px, especialmente wrapping de filtros, badge destacado, pies y header compartido.
- Interacción en navegador: conteos 8/1/2/4/1, reset Todos, recorrido Tab, activación Enter/Espacio y anuncio con lector de pantalla.
- Dispositivo físico: touch de filtros/enlaces, navegación responsive, browser chrome y zoom.
- No servidores, navegador, subagentes, commit, push ni despliegue por instrucción expresa. Vault compartido sin actualizar: responsabilidad del agente principal.

## Archivos de esta entrega

- `src/app/guia/page.tsx`
- `src/components/GuiaLibrary.tsx`
- `src/components/GuiaHub.module.css`
- `docs/specs/2026-10-02-guia-stitch-visual.md`
- `docs/design/2026-10-02-guia-implementation.md`
