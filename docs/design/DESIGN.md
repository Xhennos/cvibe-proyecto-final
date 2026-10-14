# CVibe — Swiss Product

> Esta nota conserva una propuesta histórica. Para entregar a Stitch los tokens, rutas y capacidades extraídos del frontend vigente usa el `DESIGN.md` de la **raíz del repo** (`../../DESIGN.md`), creado el 1-oct-2026; no mezclar ambos documentos como un único sistema aprobado.

Estado (30-sep-2026): propuesta visual histórica; la autorización para producir láminas en Stitch quedó sustituida por el cambio a Figma (ADR-059). Sus tokens no están aprobados para una nueva implementación; confirmar la dirección visual mediante una spec vigente.

Sistema creado: `assets/2008057244117875013`. Referencias, QA y estado del servicio en `STITCH-REFERENCES.md`.

## 1. Propósito y personalidad

CVibe ayuda a preparar un CV para cada oferta, encontrar vacantes afines y seguir postulaciones. La interfaz debe transmitir claridad, control y confianza, sin prometer contratación ni presentar un score como probabilidad de éxito.

- Clara: una tarea y una acción principal identificables por contexto.
- Precisa: rejilla, alineación, jerarquía y datos con significado.
- Cercana: lenguaje directo en español y tipografía legible; no simular una terminal o un centro de telemetría.
- Sobria: acentos escasos y feedback útil; sin ornamentación que compita con el CV.
- Viva: estados, respuesta de controles y progresión del flujo; no animación decorativa permanente.

## 2. Arquitectura y navegación

Propuesta de arquitectura en `../specs/2026-09-29-product-redesign-structure.md`, todavía pendiente de aprobación.

- Home pública presenta el producto; herramienta propuesta `/optimizar` concentra entrada y resultados del CV.
- Vacantes y detalle forman el flujo de descubrimiento; Postulaciones concentra el seguimiento.
- Planes explica compra/beneficios; Cuenta gestiona perfil CV y saldo; Login y Guías comparten identidad visual.
- Un header global: logo a Home; Adaptar CV, Vacantes, Postulaciones y Guías; utilidades Planes, cuenta/acceso y tema.
- Menú móvil con los mismos destinos, sin duplicar navegación ni añadir barras persistentes que resten espacio al teclado.
- Footer compartido con destinos reales; versión compacta en herramientas y completa en superficies editoriales.
- La disponibilidad de cuenta/beneficios se representa según estado real, sin convertir la navegación en un panel de métricas.

## 3. Color por función

Dark como presentación inicial del diseño; light como variante de igual calidad. Esto no decide el tema por defecto de la app.

### Dark

- Canvas: `#0A0A0A`.
- Superficie: `#121212`.
- Superficie elevada/hover: `#1A1A1A`.
- Texto principal: `#F5F5F5`.
- Texto secundario: `#A3A3A3`.
- Divisor decorativo: `#2B2B2B`.
- Borde de control cuando sea necesario para identificarlo: `#737373`.
- Acento de marca/enlace destacado: `#FF3B30`.
- Éxito: `#4ADE80`.
- Error: `#FF6B63` con icono/texto explícito.

### Light

- Canvas: `#F9F9F9`.
- Superficie: `#FFFFFF`.
- Superficie elevada/hover: `#F3F3F3`.
- Texto principal: `#0A0A0A`.
- Texto secundario: `#5F5F5F`.
- Divisor decorativo: `#D4D4D4`.
- Borde de control cuando sea necesario para identificarlo: `#737373`.
- Acento de marca/enlace destacado: `#E30613`.
- Éxito: `#087443`.
- Error: `#B0000A` con icono/texto explícito.

### Reglas

- Fondos y paneles neutros: sin velo rojo, glow, degradados ni filtros de color.
- Rojo para marca y énfasis textual puntual, no para cada título, botón, score o borde.
- CTA principal neutro de alto contraste: fondo claro/texto oscuro en dark; fondo oscuro/texto claro en light.
- Verde solo para una condición positiva comprobada: carga completada, guardado confirmado o beneficio disponible. No implica oferta verificada, contratación probable o servicio online.
- Selección, foco y navegación activa son neutrales, no estados de éxito.
- Colores semánticos siempre acompañados por texto o iconos. No usar semáforos inventados para scores.
- Divisores sutiles no bastan como único límite de un input. Foco y controles deben conservar contraste y reconocimiento.

## 4. Tipografía

- Inter para títulos, navegación, botones, formularios y contenido.
- JetBrains Mono solo para métricas reales y metadatos breves que se beneficien de alineación; números tabulares donde proceda.
- Titular Home: 56/60 px desktop, 36/40 px móvil, peso 700; reflujo natural sin cortes rígidos.
- Título de página/h2: 32/40 px desktop, 28/36 px móvil, peso 600–700.
- Título de módulo/h3: 20/28 px, peso 600.
- Texto y formularios: 16/24 px; artículos 16/28 px.
- Metadatos/labels: 14/20 px; notas auxiliares 12/18 px sin contener información esencial o instrucciones principales.
- Mayúsculas solo en pequeñas etiquetas ocasionales; botones y navegación en caja normal.
- Texto de lectura limitado a 65–75 caracteres por línea. No reducir fuente para acomodar contenido largo.

## 5. Rejilla y espacio

- Contenedor estándar centrado, máximo 1280 px; tablero puede usar ancho mayor si sus etapas lo requieren.
- Desktop: 12 columnas, gutter 24 px, márgenes mínimos 32 px.
- Tablet: 6 columnas, gutter 16 px, márgenes 24 px.
- Móvil: 4 columnas, gutter 12 px, márgenes 16 px; formularios y lectura apilados a ancho completo.
- Escala: 4, 8, 12, 16, 24, 32, 48, 64, 96 px.
- Páginas informativas: separación entre secciones 64–96 px desktop y 40–56 px móvil.
- Herramientas: módulos separados 24–32 px; padding 24 px desktop y 16 px móvil.
- No añadir rejilla visible decorativa. Bordes separan grupos con sentido; no encerrar cada texto en una tarjeta.
- Evitar hero gigante y espacio residual en páginas funcionales. No reservar una columna vacía si no hay contenido útil.

## 6. Componentes compartidos

- Geometría recta, radio 0 px en paneles, botones, inputs, menús y badges; avatares pueden ser circulares. Preservar semántica nativa de controles de selección.
- Paneles planos, bordes de 1 px y superficies opacas; sin sombras de color ni glassmorphism.
- Botón primario: relleno neutro invertido, Inter 600, altura 48 px; una acción dominante por contexto de tarea.
- Botón secundario: outline neutro; terciario: texto con affordance visible. Altura táctil mínima 44 px.
- Acción destructiva: label inequívoco y tratamiento semántico de error, no el mismo aspecto que el CTA principal.
- Hover: cambio tonal o de borde en 120–180 ms; sin escalado que mueva elementos. Reduced motion desactiva transiciones no esenciales.
- Foco: outline visible de 2 px con offset de 2 px y contraste mínimo 3:1 contra fondos adyacentes.
- Inputs: label persistente, texto 16 px, ayuda contextual y error asociado; placeholder nunca sustituye al label.
- Tabs/modos: selección visible y anunciada; no recolorear de verde la opción activa.
- Cards de vacante: misma jerarquía y orden de campos en todos los contextos; títulos largos y datos ausentes admitidos sin inventarlos.
- Badges: texto descriptivo breve, neutros por defecto; éxito/error solo cuando corresponde.
- Preview CV: superficie tipo papel independiente del tema de la app, conservando texto oscuro y legibilidad; no aplicarle el tema oscuro al documento exportable.
- Menús/dialogs: fondo opaco, borde reconocible y foco gestionado; revisar componentes Clerk con sus estados reales.

## 7. Flujos y estados

- CV: cargar/pegar → adaptar o analizar → revisar propuestas → preview y descarga. No mostrar avances porcentuales ficticios; describir la operación en curso.
- Vacantes: CV disponible → matching → resultados → detalle → adaptar/guardar seguimiento. Enlace al portal distingue postulación externa de seguimiento local.
- Diferenciar información original del CV, sugerencias pendientes y cambios aceptados mediante labels, estructura y controles, no solo color.
- Diseñar estado inicial, carga, éxito, error/reintento, vacío y restricciones por créditos/beneficios cuando existan.
- Mantener datos y contexto tras errores; evitar CTA sin explicación cuando falte CV, oferta o permiso.
- Explicar persistencia con precisión: perfil CV y postulaciones pueden tener mecanismos diferentes; no afirmar sincronización o privacidad que no estén comprobadas.

## 8. Contenido y responsive

- Copy español directo: «Adaptar mi CV», «Buscar vacantes», «Guardar postulación», «Revisar cambios» y «Descargar PDF» donde proceda.
- Ejemplos explícitamente rotulados; no logos de empresas, testimonios, contadores, salarios, partners, garantías o enlaces ficticios.
- Mostrar precios/beneficios solo tras comprobarlos contra las fuentes vigentes.
- Diseñar a 1440 px y 390 px; verificar reflujo a 320/375 px y tablet 768 px.
- Sin scroll horizontal de página. Si Kanban necesita scroll interno, hacerlo explícito y ofrecer transición de etapa sin arrastrar.
- Respetar teclado, zoom, safe areas y browser chrome; no depender de hover para acciones importantes.
- WCAG AA: texto normal 4.5:1, texto grande 3:1 y controles/foco 3:1. Comprobar combinaciones reales, incluyendo hover, overlays y errores.

## 9. Primera entrega y control de consistencia

1. Aprobar esta dirección y la arquitectura de producto.
2. Crear un único sistema en Stitch a partir de este documento.
3. Generar lámina de fundamentos: paleta por función, escala tipográfica, botones, campos, tabs, panel de carga de CV, tarjeta de vacante y feedback; variantes dark/light y desktop/mobile.
4. Revisar jerarquía, contraste, estados y fidelidad de contenido antes de Home.
5. Usar el mismo sistema explícitamente en cada generación posterior, una superficie a la vez; nombre consistente por ruta, dispositivo, tema y estado.
6. Mantener una propuesta vigente por superficie y registrar sus IDs de instancia/fuente y aprobación. No aplicar sistemas antiguos ni mezclar drafts con referencias aprobadas.

## 10. Verificación de esta propuesta

- Contrastes calculados sobre superficie dark `#121212`: texto 17.18:1, secundario 7.43:1, rojo 5.28:1, verde 10.75:1 y borde de control 3.95:1.
- Contrastes calculados sobre superficie light `#FFFFFF`: secundario 6.39:1, rojo 4.88:1, verde 5.85:1 y borde de control 4.74:1.
- Estos cálculos validan pares de tokens; no sustituyen QA de pantallas completas o estados interactivos.
- Integración futura: `npm run check`, recorridos de producto en navegador y teléfono físico para touch, teclado, Clerk, carga/descarga y safe areas.
