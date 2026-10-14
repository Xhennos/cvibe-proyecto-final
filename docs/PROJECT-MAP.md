# CVibe — Mapa de producto y paquetes de trabajo

Estado: mapa de planificación (30-sep-2026). Describe lo que existe en el repositorio y lo que todavía es propuesta; no aprueba cambios de producto, no crea agentes ni reorganiza carpetas. Para comportamiento vigente mandan el código, `docs/specs/README.md`, `03-API.md` del vault y las specs Approved/Verified.

## Producto en una frase

La persona aporta un CV, lo analiza o adapta a una oferta y revisa las propuestas antes de descargarlo; también puede encontrar vacantes afines, abrir la fuente y llevar el seguimiento de postulaciones.

## Áreas de producto existentes

### 1. Perfil CV e identidad

- **Resultado:** capturar, recuperar, editar y borrar el CV fuente. Persistencia en `user_profiles` (Neon) según identidad Clerk o cookie del navegador; borrador local en Home. No equivale a sincronización del Tablero.
- **Superficies:** `/`, `/cuenta`, `/login`; `/api/profile`, `/api/auth/me`.
- **Archivos principales:** `src/lib/profileDb.ts`, `cvProfile.ts`, `clerk.ts`, `src/components/HomeClient.tsx`, `AccountClient.tsx`, `CvInput.tsx`, `CvUploadButton.tsx`.
- **Límite del área:** no decidir matching, permisos de pago ni asegurar que todos los dispositivos recuperen el mismo perfil anónimo. Toda alteración de guardado/identidad requiere spec y revisión de privacidad/copy.

### 2. Optimización, análisis y documento final

- **Resultado:** `/api/optimize` adapta el CV a una oferta y `/api/scan` analiza el CV sin oferta. La persona revisa propuestas; preview y PDF se construyen desde la misma instantánea de documento. Carta opcional según beneficio.
- **Superficies:** Home `/` y sus resultados; `/api/optimize`, `/api/scan`, `/api/fetch-job`, `/api/cover-letter`.
- **Archivos principales:** `src/lib/gemini.ts`, `prompt.ts`, `cvDocument.ts`, `extractPdf.ts`, `types.ts`; `HomeClient`, `JobInput`, `CvPreview`, `CvPdf`, `PdfButton`, `ScanResult`, `ChangelogTable`.
- **Límite del área:** no cambiar precios, fuentes de vacantes o perfil guardado incidentalmente. Validar fidelidad de contenido y carga/descarga en teléfono antes de marcar el flujo Verified.

### 3. Ingesta y catálogo de empleos

- **Resultado:** encontrar ofertas accesibles, normalizar datos, deduplicar, conservar vigencia, obtener embeddings y publicar un catálogo con ficha y URL original. Actualmente solo hay conector para Computrabajo Panamá; la ingesta GitHub Actions es periódica.
- **Superficies/datos:** `data/ofertas.json`, Neon `ofertas`, `/ofertas/[slug]`, `sitemap.xml`, `JobPosting` JSON-LD.
- **Archivos principales:** `scripts/scrape.mjs`, `scripts/scrape/portals/`, `scripts/scrape/normalize.mjs`, `scripts/scrape/activeOffers.mjs`, `scripts/embed.mjs`, `.github/workflows/scrape.yml`, `src/lib/data.ts`, `src/lib/seo.ts`.
- **Límite del área:** `publicada` es texto relativo y `actualizada` es refresco, no fecha confirmada de publicación. La DB puede adelantarse a las fichas estáticas: toda nueva fuente/fecha y toda publicación requieren validar cobertura, coste $0, permisos de acceso y coherencia de snapshot. No prometer «todos los empleos de la web».

### 4. Descubrimiento personalizado de vacantes

- **Resultado actual:** `/vacantes` pide CV en esa página y muestra diez coincidencias tras un clic; `/api/match` puntúa 60 candidatas vectoriales con score híbrido y devuelve diez. La página pública incluye un teaser adicional de doce ofertas del catálogo.
- **Archivos principales:** `src/components/MatchJobs.tsx`, `VacantesClient.tsx`, `src/app/vacantes/page.tsx`, `src/app/api/match/route.ts`, `src/lib/embedding.ts`, `match.ts`, `matchTypes.ts`.
- **Límite del área:** el score es afinidad orientativa, no probabilidad de contratación. No usar un catálogo diferente del que tiene fichas publicadas ni mostrar fechas inferidas como reales.
- **Propuesta Draft:** `docs/specs/2026-09-30-regional-job-discovery.md`: reutilizar CV guardado, mostrar todas las ofertas activas descubiertas en Panamá con paginación, filtrar después sobre el conjunto completo e incorporar nuevas fuentes verificadas por etapas. No implementada ni aprobada todavía.

### 5. Seguimiento de postulaciones

- **Resultado:** guardar, mover entre cinco etapas y anotar ofertas. Persistencia local en el navegador actual, sin sincronización con Neon o Clerk.
- **Superficies:** `/tablero`, acciones «Guardar» en Vacantes y detalle de oferta.
- **Archivos principales:** `src/hooks/useKanban.ts`, `src/lib/kanban.ts`, `src/components/KanbanBoard.tsx`, `TableroClient.tsx`, `SaveOfferButton.tsx`.
- **Límite del área:** no declarar postulaciones enviadas al empleador automáticamente ni recuperación multidispositivo. La integración con búsqueda debe conservar enlaces y slugs tras cambios del catálogo.

### 6. Beneficios, identidad de pago y acceso

- **Resultado:** cinco usos gratuitos, créditos/planes de Stripe, permisos de PDF/carta y suscripción. Clerk vincula cuenta y compras; uso anónimo existe.
- **Superficies:** `/planes`, `/cuenta`, `/login`; `/api/usage`, `/api/checkout`, `/api/webhook`, `/api/auth/me`.
- **Archivos principales:** `src/lib/usage.ts`, `credits.ts`, `creditsDb.ts`, `clerk.ts`, `src/components/PlanesClient.tsx`, `HeaderAccount.tsx`.
- **Límite del área:** no mezclar el ranking de vacantes con cobros/consumo de optimizaciones sin decisión explícita. Mantener idempotencia del webhook y contratos de compra.

### 7. Navegación, confianza, contenido y distribución

- **Resultado:** navegación accesible, información veraz, guías/SEO y distribución de la app. Complementos MCP/extension existen como canales separados, no como motor de búsqueda multiplaforma.
- **Superficies:** `SiteHeader`, `/guia`, `/guia/[slug]`, metadata, `robots.txt`, sitemap, `mcp-server/`, `extension/`.
- **Archivos principales:** `src/app/globals.css`, `src/components/SiteHeader.tsx`, `src/lib/guia.ts`, `seo.ts`, `site.ts`.
- **Límite del área:** distinguir marketing de capacidades verificadas; no usar diseños históricos de Stitch como requisitos vigentes. La arquitectura `/optimizar` sigue Draft.

### 8. Plataforma, calidad y publicación

- **Resultado:** seguridad, presupuesto $0, CI, pruebas y despliegues reproducibles; trazabilidad repo ↔ GitHub ↔ Vercel ↔ Neon.
- **Archivos principales:** `AGENTS.md`, `package.json`, `.github/workflows/`, `src/lib/db.ts`, `security.ts`, `rateLimit.ts`, `scripts/e2e*.mjs`, `docs/specs/`, vault Obsidian.
- **Límite del área:** secretos fuera del repo; logs sin CV, ofertas completas ni PII; SSRF protegido. `npm run check` antes de commits; desplegar árbol sucio solo por solicitud explícita. El catálogo publicado y Neon deben pertenecer al mismo snapshot.

## Dependencias entre áreas

1. Ingesta/catálogo **(3)** produce vacantes; descubrimiento **(4)** las consulta; navegación/SEO **(7)** publica fichas. El fallo de sincronización entre estas áreas causó 404 en producción el 30-sep; el snapshot se reparó, pero el proceso futuro sigue pendiente.
2. Perfil **(1)** aporta el CV; optimización **(2)** y descubrimiento **(4)** lo usan con propósitos distintos. No persistir o enviar el CV a fuentes de empleo por efecto lateral.
3. Descubrimiento **(4)** y ficha de catálogo **(3)** entregan slugs a postulaciones **(5)**. Si una vacante expira, el tablero debe manejar un enlace no disponible con claridad; no borrar postulaciones históricas al limpiar ofertas.
4. Beneficios **(6)** controla el acceso a PDF/carta en **(2)**; búsqueda de empleo **(4)** no consume créditos de optimización hoy.
5. Plataforma **(8)** cruza todas las áreas; contratos HTTP en `03-API.md` y specs aprobadas mandan sobre cualquier plan de agentes.

## Paquetes de trabajo SDD para el buscador Panamá

Cada paquete puede revisarse por separado, pero su integración respeta las dependencias. Referencia detallada: `docs/specs/2026-09-30-regional-job-discovery.md` (Draft).

- **P0 · Snapshot y contrato:** decidir cómo impedir que Neon exponga slugs sin ficha publicada; especificar respuesta paginada y política de total/orden. Depende de áreas 3, 4 y 8. Entregable: spec Approved, ADR para arquitectura y contrato en `03-API.md` cuando cambie. Puerta: ningún resultado sin destino válido tras ingesta.
- **P1 · CV guardado → lista completa:** conectar perfil existente con Vacantes, listar todas las ofertas activas de Panamá sin umbral de score, con paginación y estado sin embedding. Depende de P0 y áreas 1/4/7. Puerta: perfil reconocido en cuenta y navegador, sin recarga de PDF y sin duplicar el teaser público.
- **P2 · Filtros verificables:** localidad/texto; fecha solo después de normalizar `posted_at` con evidencia y corregir JSON-LD. Depende de P1 y áreas 3/4/7. Puerta: filtro se aplica al conjunto completo antes de paginar; fecha desconocida no se presenta como reciente.
- **P3 · Segunda fuente:** investigar fuentes viables, elegir una con la persona, implementar un conector y deduplicar. Depende de P0–P2 y área 3. Puerta: cobertura adicional neta, procedencia y URL original verificables, coste $0.
- **P4 · Operación:** correr dos ingestas con pruebas de altas, bajas y fuente fallida; observar sincronización con despliegue y pruebas de diez enlaces por muestra. Depende de P0–P3 y área 8. Puerta: despliegue y verificación documentados, sin 404 inducidos por catálogo.

## Coordinación de agentes: diseño de proceso, no runtime implementado

- **Orquestador (hoy: agente principal):** lee `00-Index.md` y `01-Contexto.md`, el código, este mapa y la spec de la entrega. Propone alcance, pide aprobación, coordina paquetes, revisa diffs, tests, API/ADR y cierra verificación. El PRD de visión global es opcional; este mapa no sustituye una spec Approved.
- **Router (todavía no construido):** si se decide crearlo, clasificaría cada paquete por área/risgo/dependencias y daría a un worker una misión acotada con archivos permitidos, fuentes, criterios de aceptación y salida esperada. Ser «especialista permanente» describe una configuración reutilizable; **la ejecución** concreta sigue siendo efímera y no es fuente de verdad.
- **Trabajos delegables de solo lectura:** matriz de fuentes de Panamá; auditoría de fechas reales; propuesta de contrato/paginación; revisión de accesibilidad. Sus conclusiones requieren contraste del orquestador antes de entrar en la spec.
- **Trabajos de implementación separables tras aprobar la spec:** normalizador/conector de catálogo, consulta de ranking/paginación, UI de Vacantes, suite de pruebas/validación. Evitar dos workers editando `src/app/api/match/route.ts`, `src/components/MatchJobs.tsx` o el mismo contrato a la vez; integrar una frontera por vez.
- **Salida obligatoria de cada trabajo:** decisión o diff, evidencia de pruebas, riesgos pendientes y enlaces a la spec/ADR/contrato afectado. El orquestador verifica `npm run check` y recorrido real antes de marcar Verified. No se crean workers ni se modifica su configuración al redactar este mapa.

## Siguiente decisión

Confirmar si P0 + P1 son la primera entrega aprobable: Panamá con fuente actual, CV recuperado automáticamente, catálogo completo paginado (20 por página propuesto), ofertas sin embedding visibles sin score y sin nuevos filtros/portales hasta P2/P3. Después cerrar la spec, decidir contrato y comenzar código.
