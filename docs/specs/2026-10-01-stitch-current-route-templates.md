# 2026-10-01 — Referencias base de todas las rutas actuales en Stitch

## Status

Approved — paused at user request (1-oct-2026). El usuario pidió todas las pantallas existentes en `projects/7855381205074690861` sin duplicar registros de BD y eligió **estilo actual CVibe** y **solo escritorio primero**. Tras dos candidatas, pidió detener las generaciones: él eliminará la pantalla antigua `a6fef8f20159496b991841ee53985acd` y entregará un `DESIGN.md` extraído del frontend a Stitch. No continuar con las otras siete pantallas hasta nueva indicación. Ninguna referencia ha sido aprobada visualmente.

## User Outcome

Disponer en un único tablero Stitch de referencias visuales comparables para todas las superficies que CVibe ya tiene, sin que el diseño afirme capacidades, cifras o datos de usuario que la aplicación no proporciona.

## Scope

- Proyecto Stitch «CVibe — Rediseño integral 2026» (`7855381205074690861`). Tiene un sistema de diseño visible `assets/7138926324083341709` («Confianza Clara», warm light, radios de 4 px) y una Home desktop existente `5fc04635bf574b10991eed9c5a9849a8`. Su HTML contiene promesas y datos incorrectos (p. ej. 5 usos **al mes**, límite 5 MB, exportar texto, borrar cuenta/servicio y footer con rutas inexistentes); no está aprobado como base funcional y requiere editarse o sustituirse sin dejar dos Home vigentes.
- **Nueve plantillas de ruta:** (1) `/` Home + optimizador en estado inicial CV/oferta; el modo scan es un control en la misma pantalla; (2) `/vacantes` entrada/estado inicial, con teaser de ofertas reales, sin resultados ficticios; (3) `/ofertas/[slug]` una ficha genérica de oferta con campos condicionales y acciones reales, sin crear una pantalla por slug; (4) `/tablero` embudo vacío de cinco etapas, guardado local; (5) `/planes` los tres productos reales; (6) `/cuenta` perfil vacío/estado de cuenta, sin email/CV o saldo inventados; (7) `/login` acceso de Clerk como referencia visual, sin proveedor o simulación de sesión inventados; (8) `/guia` hub con ocho guías reales; (9) `/guia/[slug]` una plantilla de artículo con tipografía, contenido y CTA de ejemplo rotulado, sin generar ocho páginas.
- Los destinos reales del header: `/` Optimizar CV, `/vacantes`, `/tablero`, `/guia`, `/planes`, `/cuenta`; los enlaces a artículos y ofertas existen solo para el catálogo visible. `/optimizar` y `/ofertas` **no son rutas actuales**.
- Un único sistema visual **nuevo** para este set, basado en el producto actual: dark neutral `#0A0A0A` canvas, `#101114` superficie, `#1B1C22` superficie alta, `#FFFFFF` texto, `#A3A3A3` secundario, `#262626` bordes, `#FF3B30` acento con texto oscuro y verde `#4ADE80` para éxito real; Inter y mono puntual, esquinas de 0 px según `src/app/globals.css`. El sistema existente «Confianza Clara» light/4px se conserva como histórico del proyecto, no se usa para las nueve candidatas. Revisar la asociación real `designSystem` de cada pantalla devuelta, no inferirla solo del prompt.
- Solo dispositivos DESKTOP, artboard solicitado 1440 px CSS de ancho. No generar variante móvil en esta entrega; una futura spec definirá esos reflows.
- Cada plantilla es un **diseño estático**: representar controles y estados rotulados, no integrar datos de producción ni interpretar el HTML de Stitch como código listo para copiar.

## Non-Goals

- No crear páginas por cada oferta, artículo, usuario, compra, CV o estado de la base. Sin ejemplos de nombres, empresas o salarios inventados.
- No construir nuevas rutas/features ni modificar la app, API, pagos, Clerk, SEO o persistencia en esta entrega.
- No generar snapshots en masa sin confirmar que la pantalla anterior aparece en `list_screens` y `get_project.screenInstances`; los timeouts no autorizan reintentos duplicados.
- No dar por aprobado ni integrar el Home anterior solo porque esté en el tablero.

## Acceptance Criteria

- Tablero con exactamente una **candidata vigente desktop dark** por ruta, identificada por source ID, instance ID, ancho real, dispositivo y sistema aplicado. El Home light anterior `5fc04635…` queda histórico; intentar editarlo como candidata antes de generar un duplicado y registrar claramente si Stitch lo reemplaza o crea otra instancia. No borrar/ocultar trabajo del usuario sin confirmación.
- Todas las plantillas muestran solo capacidades reales y enlaces existentes. Pricing: Básico USD 5 pago único / Premium USD 7 pago único / Suscripción USD 9 por mes; cinco usos iniciales sin afirmar renovación mensual. Perfil CV se guarda y puede borrarse desde Cuenta; postulaciones solo en el navegador actual. Afinidad orientativa, no probabilidad de empleo.
- Vista inicial de `/vacantes` no inventa resultados de matching ni filtros aún no implementados. Plantillas dinámicas de oferta/guía representan una sola estructura con campos ausentes posibles y fuente/CTA reales, no registros ficticios de la DB.
- Navegación, jerarquía, tipografía, color, geometría, estados iniciales/error/vacío y targets táctiles ≥44 px son consistentes entre superficies y dispositivos incluidos en el alcance.
- No prometer PDF gratis permanente, sincronización de postulaciones, DOCX exportable, checkout simulado, verificación ATS o enlaces legales inexistentes.

## Verification

- [x] Antes de generar: usuario eligió proyecto `7855381205074690861`, tema visual actual CVibe dark, solo nueve desktop base; inventario previo no equivale a aprobación visual de ninguna pantalla.
- [x] Sistema `assets/1432103218382261497` creado/vinculado como Swiss Dark en el proyecto, conservando `assets/7138926324083341709` «Confianza Clara» histórico. El servicio derivó metadatos automáticos ROUND_EIGHT/Public Sans pese a solicitar esquinas rectas/JetBrains Mono; el CSS de las pantallas requiere QA y `DESIGN.md` raíz prevalece como referencia declarativa.
- [x] Dos candidatas DARK DESKTOP recuperadas: Home `a331b275d3fb411fafc53725bab8a49d` y Vacantes `d9a6115fe51b40cf8ed65d82eb871f62`. Ambas figuran en `list_screens` tras demora; el Home anterior `a6fef8f20159496b991841ee53985acd` también permanece visible hasta que el usuario lo retire. El HTML de Vacantes añadió una promesa de no compartir CV con terceros y «catálogo sincronizado en tiempo real» que no están respaldadas: candidato Draft, no aprobar ni integrar.
- [x] `DESIGN.md` creado en la raíz desde `globals.css` y componentes actuales para importación manual por el usuario. Sin subida de archivo ni generaciones adicionales por el agente tras su instrucción.
- Tras cada pantalla: `get_screen`, screenshot y HTML, `list_screens` + `get_project` tras refresco; documentar ID y tamaño real. Revisar copy, rutas, datos y estados contra componentes/API actuales.
- QA conjunto de las nueve rutas: un solo header/footer coherente, ausencia de claims ficticios y una plantilla por ruta dinámica. Si se incluyen móviles, verificar reflujo 320/375/390 y no tomar un viewport desktop con franja de 390 como variante móvil válida.
- Solo referencias Stitch; `npm run check` y teléfono físico corresponden a una futura integración de código, no a esta generación.

## Decision Record

ADR-060 registra la reactivación de Stitch en este proyecto y la posterior pausa a favor del handoff de `DESIGN.md` por el usuario. La arquitectura `/optimizar` continúa Draft; ninguna ruta nueva se aprueba aquí.
