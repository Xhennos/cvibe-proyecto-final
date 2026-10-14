# CVibe — Referencias del sistema de componentes

> Archivo histórico (30-sep-2026): el usuario cambió de Stitch a Figma. Ninguna referencia o asset de este inventario es trabajo visual activo ni está aprobado para implementación. Ver ADR-059.

## Estado

Entrega de referencias generada el 29-sep-2026, pendiente de aprobación visual y cierre de QA. No implica integración en la app.

Actualización de paridad solicitada por el usuario: la Light móvil candidata vigente es ahora `afdba161aafb43a4a8b80f03e285019f` («04 · Componentes · Mobile Light — paridad»), confirmada en `list_screens` como MOBILE/780 px físicos. Se compara con Dark `a4123223…`. Sustituye como candidata a `d2630abf…` y `32fe0be8…`; no se ha eliminado ninguna instancia mediante tools.

- Proyecto: `11530830723190377613`.
- Tablero: https://stitch.withgoogle.com/projects/11530830723190377613?pli=1
- Sistema único nuevo: `assets/2008057244117875013`, «CVibe — Swiss Product» (Stitch también lo devuelve como «CVibe Swiss Product»).
- Spec aprobada de alcance: `docs/specs/2026-09-29-design-system-components.md`.
- Fuente canónica de tokens/reglas: `docs/design/DESIGN.md`.

## Referencias candidatas

### Comprobación después de la limpieza del usuario

Actualización tras recuperación: `list_screens` vuelve a incluir la MOBILE Dark nativa `a4123223…` (780 px físicos). También reapareció el primer borrador desktop `4bccd7ec…`; siguen visibles `f7d8461f…` y `d2630abf…`. MOBILE Light nativa `32fe0be8…` aún no está en el listado. Los HTML de descarga nuevos de Dark Mobile y Desktop Light conservan las desviaciones anteriores: enlaces `#`/auxiliares pequeños en móvil y tabs de 40 px/preview mono en light; las últimas correcciones no se verifican como aplicadas.

- `list_screens` y `get_project` coinciden: están visibles Desktop Dark `7ec6acad…`, Desktop Light `640984ce…` y los borradores móviles en lienzo desktop `f7d8461f…`/`d2630abf…`.
- La instancia MOBILE Dark correcta `a4123223…`, ancho 390 px, ahora está `hidden: true` (x=5561,y=200). Hace falta recuperarla; no afirmar que el móvil visible es el correcto solo por su título.
- MOBILE Light correcta `32fe0be8…` sigue recuperable por `get_screen` pero sin instancia en `get_project`.
- Sistema nuevo `assets_2008057244117875013` visible, correcto. Primer borrador desktop `4bccd7ec…` ya está oculto.
- Las instrucciones previas basadas en posición de captura no bastaron para conservar la instancia móvil correcta. A partir de ahora identificar por ID y ancho de instancia, no solo nombre/posición.
- Coordenadas actuales de desktop: Light x=231,y=200; Dark x=1613,y=200. Las coordenadas históricas de abajo corresponden a la generación inicial.

### 01 · Componentes · Desktop Dark

- Fuente: `projects/11530830723190377613/screens/7ec6acad67544e31bc5c708aca42e56c`.
- Instancia confirmada: `7ec6acad67544e31bc5c708aca42e56c`, x=1408, y=796, ancho 1280 px.
- Screenshot y HTML inspeccionados. Corregidos inputs a 16 px, botones a 48 px, targets de utilidades a 44 px y contenido de ejemplo sin filtros/modalidad/claims ficticios.
- Pendiente: el artefacto conserva divisor `#282828` frente al canónico `#2B2B2B`, algunos textos de documento más pequeños y mono más amplio que lo previsto. La corrección focalizada terminó con conexión cerrada; no se reintentó ni se da por aplicada.

### 02 · Componentes · Desktop Light

- Fuente: `projects/11530830723190377613/screens/640984ce730e47f99aa4d5bc08ccd5b5`.
- Instancia confirmada: `640984ce730e47f99aa4d5bc08ccd5b5`, x=0, y=6268, ancho 1280 px.
- Screenshot y HTML inspeccionados: paleta light exacta, CTA negro/blanco, seis secciones y ejemplos rotulados.
- Edición posterior devolvió operaciones DOM para tabs de 48 px, muestra Label en Inter y preview en Inter de 16 px. El endpoint de descarga sigue devolviendo el artefacto original; comprobar en la UI el estado aplicado antes de considerar esta corrección verificada.
- Pendiente: uniformar secundarios a 14 px y tratamiento de secciones respecto a dark.

### 03 · Componentes · Mobile Dark

- Fuente: `projects/11530830723190377613/screens/a4123223bae649ddbe5b13bb96bf2eeb`.
- `get_screen`/salida de edición recuperan artefacto MOBILE, screenshot de 780 px físicos, correspondiente a propuesta de 390 px CSS.
- Screenshot y HTML inspeccionados: fondo neutral, divisor canónico, CTA claro, preview blanco, seis secciones y controles principales de 48 px.
- La consulta final de `list_screens` ya incluye esta fuente como MOBILE; falta comprobación visual del usuario en el tablero.
- Pendiente: corregir enlaces `#inicio/#vacantes/...` a rutas reales, auxiliares/estados que aún están a 12/14 px, bordes por defecto de botones secundarios a `#737373` y uniformar selección de modo.

### 04 · Componentes · Mobile Light

La referencia de esta subsección (`32fe0be8…`) es histórica; ver la candidata vigente de paridad a continuación.

- Fuente: `projects/11530830723190377613/screens/32fe0be8a97a48a2952fd461e171ec6c`.
- `get_screen` recupera artefacto MOBILE, screenshot de 780 px físicos, correspondiente a propuesta de 390 px CSS.
- Screenshot y HTML inspeccionados: paleta light exacta, inputs de 16 px, botones de 48 px, menú con aria-expanded/aria-controls y preview Inter de 16 px.
- Pendiente: confirmar instancia en el tablero, retirar `overflow-x: hidden` y apilar labels/estados comprimidos para verificar reflujo real a 320/375 px.

### 04 · Componentes · Mobile Light — paridad (vigente)

- Fuente: `projects/11530830723190377613/screens/afdba161aafb43a4a8b80f03e285019f`.
- DeviceType MOBILE, screenshot 780×12864 px físicos. Dark de referencia: 780×12884 px. La similitud de altura no demuestra superposición exacta.
- `list_screens` confirma ambas candidatas móviles visibles.
- Screenshot/HTML revisados: root main fluido con header/nav/intro/footer integrados, seis paneles enmarcados con padding16/gap16, margen lateral16/gapprincipal32, paleta2columnas con swatches32px, escala36/28/20/16/14, controles48px y preview con papel blanco/Inter16.
- La primera pasada de paridad `91d49b47…` seguía DESKTOP y no respetaba toda la composición. Se refinó con diferencias DOM explícitas; esa pasada es borrador, no candidata vigente.
- Una última edición sobre `afdba161…` devolvió operaciones DOM para ajustar tracking, ancho de uploader, archivo en dos líneas, títulos de tarjeta, foco, aria-describedby/menu y colores de estados. No generó artefacto nuevo; comprobar en UI su aplicación antes de declarar paridad píxel a píxel o QA de accesibilidad cerrada.
- Queda pendiente revisión visual del usuario, reflujo real320/375 y homogeneización tipográfica/accesible conjunta (Dark todavía tiene auxiliares pequeños, enlaces# y borde de secundarios débil). La corrección actual aborda composición móvil; no equivale a aprobar todos los tokens/estados para producción.

## QA y estado del servicio

- Láminas: color, tipografía, botones, formularios/upload/modos, tarjetas/preview y feedback inicial/carga/vacío/éxito/error/restricción.
- Los cálculos de contraste de tokens están en DESIGN.md. No se ha medido interactividad, scroll real a 320 px ni comportamiento en teléfono físico.
- Las propuestas desktop son de 1280 px en las instancias recuperadas, aunque se pidió viewport 1440 px; verificar reflujo real y ajustar el tamaño final de referencia.
- La generación original Mobile Dark devolvió solo sesión `15971029131662351010`, sin ID de pantalla y sin aparición posterior en las consultas realizadas. No se repitió la petición; una variante de Mobile Light proporcionó el candidato dark recuperable.
- La corrección final conjunta de los dos candidatos móviles terminó en timeout; no se reintentó. Su aplicación no está confirmada.
- Después del timeout, `get_screen` conserva los mismos archivos de ambos candidatos; no apareció una versión corregida nueva en la consulta final.
- La API presenta retrasos de asociación: algunas fuentes se recuperan por ID y no aparecen aún en `list_screens`/instancias. Refrescar el tablero y volver a consultar antes de atribuir un fallo permanente o generar duplicados.
- Usar el enlace raíz del proyecto; no presentar source IDs no asociados como deep links de instancia.
- La generación puede añadir colores dinámicos a metadatos del sistema. DESIGN.md y los tokens explícitos del HTML son la fuente de los colores aprobables, no la paleta derivada automática.

## Borradores descartados de esta entrega

- `4bccd7ec7c8c44fd9a084901f4d96462`: primera desktop dark, reemplazada como candidato por `7ec6acad…`.
- `d2630abf94974df3a7a72d3c3d6def59`: composición móvil light en artboard desktop, reemplazada por `32fe0be8…`.
- `f7d8461f6d884d91aa7b13962d471030`: composición móvil dark en artboard desktop, reemplazada por `a4123223…`.
- `91d49b476053402388a584cb6351b0f9`: primera pasada de paridad light, aún DESKTOP; reemplazada por `afdba161…`.
- `32fe0be8a97a48a2952fd461e171ec6c`: candidato light previo sin instancia confirmada; sustituido por la candidata de paridad vigente.
- La limpieza/ocultación de estas instancias debe comprobarse en UI; los tools conectados no ofrecen eliminar u ocultar instancias.

## Siguiente paso

Confirmar las cuatro candidatas en el tablero, cerrar las desviaciones de QA y obtener aprobación visual del sistema antes de diseñar Home.
