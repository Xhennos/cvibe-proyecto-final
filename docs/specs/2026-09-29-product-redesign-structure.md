# 2026-09-29 — Estructura del rediseño integral de CVibe

## Status

Draft — el usuario informa que ya borró las pantallas y pide sentar las bases del diseño. Arquitectura, nueva ruta y dirección detallada todavía requieren aprobación.

## User Outcome

La persona entiende qué ofrece CVibe, encuentra la herramienta adecuada y completa el recorrido cargar CV → analizar/adaptar → revisar → descargar, o buscar vacantes → revisar oferta → adaptar CV → seguir postulación, con navegación y estados coherentes.

## Scope

### Arquitectura propuesta

- `/`: Home pública con propuesta de valor, accesos a las herramientas, explicación del recorrido, ejemplo rotulado, resumen de planes reales y preguntas frecuentes. CTA principal «Adaptar mi CV» y secundario «Buscar vacantes».
- `/optimizar`: ruta nueva propuesta para el espacio de trabajo hoy alojado en Home. Dos modos dentro de la misma herramienta: adaptar con una oferta y analizar solo el CV. Entrada, procesamiento, revisión de propuestas, preview, PDF y carta son estados del flujo, no páginas independientes.
- `/vacantes`: búsqueda de ofertas afines al CV, resultados y estados de carga, vacío y error, con las acciones existentes de detalle y seguimiento.
- `/ofertas/[slug]`: ficha con datos de la fuente, descripción legible, enlace al portal y acciones reales de adaptar CV y guardar para seguimiento.
- `/tablero`: Postulaciones, con las cinco etapas existentes y transición accesible en móvil; explicar el almacenamiento en el navegador actual.
- `/planes`: comparación de Básico $5, Premium $7 y Suscripción $9/mes, beneficios comprobados, saldo cuando exista y checkout real.
- `/cuenta`: identidad, plan/créditos y perfil CV guardado con edición/borrado según la implementación; no presentar el perfil como un gestor de versiones de CV.
- `/login`: acceso Clerk y retorno al destino previsto, con estados reales de autenticación.
- `/guia` y `/guia/[slug]`: hub y artículos existentes con lectura responsive, SEO y enlaces a herramientas pertinentes.

### Navegación propuesta

- Logo lleva a Home.
- Navegación principal: «Adaptar CV», «Vacantes», «Postulaciones» y «Guías».
- Accesos de utilidad: «Planes», «Mi cuenta»/acceso y selector de tema coherente con el comportamiento actual.
- Un único header global con estado de página activa; en móvil, menú accesible con los mismos destinos.
- Footer único con enlaces a rutas y contenidos reales. No inventar páginas legales, redes sociales ni capacidades.
- Cuenta puede tener navegación contextual sin repetir todos los enlaces del header.

### Sistema y orden de diseño

- Conservar como punto de partida la dirección aprobada de `0e1cc016025b414392d365c0a7c904e1`: dark neutral, paneles planos, Inter, bordes rectos, rojo moderado y verde reservado a éxito real. Confirmar su vigencia al aprobar esta spec.
- Definir tokens light/dark, rejilla, escala tipográfica, espaciado, botones, formularios, tarjetas y feedback antes de diseñar las rutas.
- Bases propuestas en `docs/design/DESIGN.md` («CVibe — Swiss Product»): dark neutral y variante light, CTA neutro de alto contraste, rojo textual discreto, verde semántico, paneles rectos y densidad adaptada a herramientas/lectura. Primera referencia: lámina de componentes y estados antes de Home.
- Orden de aprobación: arquitectura → sistema y shell → Home → herramienta de CV y resultados → Vacantes y detalle → Postulaciones → Planes → Cuenta y Login → Guías.
- Una propuesta vigente por superficie, con escritorio y móvil; ejemplos explícitamente rotulados y estados basados en capacidades existentes.
- Revisar screenshots y HTML de Stitch, confirmar presencia en el tablero y obtener aprobación antes de avanzar.
- El usuario informa del borrado. Consulta del 29-sep a `get_project` confirma que todas las instancias devueltas están ocultas, incluidas las de sistemas de diseño; el proyecto `11530830723190377613` sigue accesible. No reutilizar las variantes antiguas como propuestas vigentes.

## Non-Goals

- Esta spec no autoriza borrar proyectos/pantallas, código, datos o historial de Git, ni realizar despliegues.
- No cambia contratos API, créditos, pagos, proveedor de autenticación ni almacenamiento.
- No añade filtros de vacantes, telemetría, sincronización de postulaciones, exportaciones, historial de CV o métricas inexistentes.
- No integra automáticamente HTML de Stitch. La implementación requiere aprobación de alcance y comprobación de enlaces, prefill y compatibilidad de la nueva ruta.

## Acceptance Criteria

- Home explica el producto y dirige a las herramientas; el trabajo de CV tiene un destino dedicado y una secuencia visible de entrada, revisión y descarga.
- Cada ruta tiene un propósito y un CTA principal contextual, con navegación global consistente.
- El diseño contempla sin datos, datos guardados, carga, éxito, error y bloqueo por créditos/beneficios donde el producto tenga esos estados.
- Se preservan los modos con/sin oferta, upload PDF/DOCX, revisión de reformulaciones, preview, PDF y carta según los permisos reales.
- La futura migración a `/optimizar` preserva enlaces existentes, parámetros de prefill, enlaces desde ofertas y guías y acceso a resultados.
- Persistencia, privacidad, afinidad orientativa, precios y disponibilidad de PDF/carta se explican según el comportamiento comprobado.
- Desktop 1440 px y móvil 320/375/390 px mantienen jerarquía legible y no desbordan horizontalmente.
- Controles accesibles por teclado, foco visible, labels, estados anunciados y objetivos táctiles de al menos 44 px.

## Verification

- [x] Navegación y rutas actuales inspeccionadas; `/optimizar` es una propuesta nueva, no una ruta implementada.
- [x] Reinicio reportado por el usuario; tablero sin instancias visibles confirmado por API.
- [x] Bases documentadas y contraste calculado de pares principales de color; ver `docs/design/DESIGN.md`.
- [ ] Usuario aprueba arquitectura y bases visuales antes de crear el nuevo sistema y su lámina de componentes.
- [ ] Inventario de contenido/acciones reales por superficie antes de sus prompts.
- [ ] QA de screenshots/HTML y presencia en el tablero para cada referencia.
- [ ] Aprobación de escritorio/móvil y light/dark por superficie.
- [ ] Al implementar: `npm run check` y comprobación de enlaces/prefill y recorridos completos en navegador.
- [ ] Al implementar: teléfono físico Safari iOS para navegación, teclado/login, safe areas, carga y descarga; registrar dispositivo, resultado y fecha.
- Contratos API sin cambios en esta propuesta; documentar cualquier cambio posterior en su propia spec y `03-API.md`.

## Decision Record

Propuesta pendiente. Si se aprueba separar Home y herramienta de CV, registrar ADR por el cambio de arquitectura de información y actualizar las specs previas afectadas.
