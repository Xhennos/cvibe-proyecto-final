# CVibe — Diseño del producto implementado

> Referencia para importar en Stitch. Extraída del frontend local de CVibe el 1 de octubre de 2026 (`src/app/globals.css`, `src/components/` y `src/app/`). Describe el aspecto y las capacidades **que existen**, no una propuesta de nuevas funciones. El código y las specs aprobadas prevalecen si hay diferencias. El diseño de las fichas individuales y el espacio inicial de Vacantes incluyen correcciones locales todavía no publicadas en `cvibe.online`.

## Propósito y lenguaje

CVibe ayuda a adaptar un CV existente a una oferta, analizar el CV sin oferta, buscar coincidencias orientativas con vacantes disponibles en Panamá y llevar el seguimiento de postulaciones. Voz directa en español; profesional, clara y precisa. El porcentaje de afinidad es una orientación, nunca probabilidad de entrevista, contratación o garantía de superar ATS. La IA propone redacción que la persona revisa y confirma; no inventa trayectoria.

## Tokens de color del frontend

Usar roles semánticos, no inversiones automáticas de cualquier color. Los valores exactos proceden de `src/app/globals.css`.

**Tema claro**

- Canvas `#F9F9F9`; superficie `#FFFFFF`; superficie elevada/alternativa `#F3F3F3`.
- Texto principal `#0A0A0A`; secundario `#5F5F5F`; auxiliar `#737373`.
- Divisor `#D4D4D4`; borde fuerte `#0A0A0A`.
- Acento CVibe `#E30613`; texto sobre CTA rojo `#FFFFFF`.
- Éxito `#087443`; error `#B0000A`.

**Tema oscuro**

- Canvas `#0A0A0A`; superficie `#101114`; superficie elevada `#1B1C22`.
- Texto principal `#FFFFFF`; secundario `#A3A3A3`; auxiliar `#8E8E8E`.
- Divisor `#262626`; borde fuerte `#F5F5F5`.
- Acento CVibe `#FF3B30`; texto sobre CTA rojo `#0A0A0A`.
- Éxito `#4ADE80`; error `#FF6B63`.

El tema se elige por preferencia del sistema si no hay una elección guardada; el control de tema la persiste en el navegador. El sistema no es exclusivamente oscuro ni exclusivamente claro. Rojo solo para marca, acción principal y señales puntuales; verde únicamente para éxito real. Evitar fondos teñidos globales, gradientes/glow decorativos y números de telemetría inventados.

## Tipografía, rejilla y geometría

- Inter es la fuente de lectura, navegación, títulos y botones. JetBrains Mono se reserva a etiquetas técnicas pequeñas, contadores reales y estados estructurales. No convertir párrafos largos en monospace.
- El titular principal de Home llega a ~60 px en escritorio; títulos de ruta ~36–48 px, módulos ~20–24 px y cuerpo de lectura ~14–16 px con interlineado generoso. Las etiquetas técnicas existentes son a menudo de 10–12 px; instrucciones indispensables deben ser más legibles. En móvil el CSS fija al menos 16 px en `input`, `textarea` y `select` para evitar zoom de Safari.
- Header de 64 px, sticky y a ancho completo. Contenido centrado: máximo ~1280 px en Home/guías y hasta 1440 px en Vacantes/ficha. Composición de 12 columnas desde escritorio; Home usa titular 8 columnas + explicación/modos 4, y consola CV/oferta en dos columnas iguales. Formularios y fichas se apilan en móvil.
- Márgenes de pantalla 16 px en móvil, 24 px desde tamaños intermedios, ~40–48 px en escritorio; separaciones entre módulos 24–40 px según densidad. Nada de columna vacía que fuerce una descripción a 250 px si hay espacio disponible.
- Paneles y controles principales son planos, con borde fino y **esquinas rectas**. Excepciones que sí existen: avatar de cuenta circular; botones heredados `.btn` de pricing con radio de 10 px y sombra/escala en hover; tarjeta editorial de Login con sombra roja sólida. No extender estas excepciones a todas las pantallas.
- Botones/targets principales con altura mínima ~44–48 px, foco visible de 2 px, labels persistentes. Estados activos por borde/contraste, no por verde de éxito. Respetar `prefers-reduced-motion`.

## Shell compartido y navegación real

- Marca `CVIBE` en mayúsculas con pequeño cuadrado rojo a la izquierda. Header oscuro/claro con línea inferior y estado activo.
- Enlaces reales: **Optimizar CV** `/`, **Buscar vacantes** `/vacantes`, **Postulaciones** `/tablero`, **Guías ATS** `/guia`. Utilidades: **Mejorar plan** `/planes` y **Mi perfil** `/cuenta`. El menú móvil contiene los mismos destinos; el tema tiene botón flotante de 44 px.
- En Home, el footer existente enlaza a `/guia` y `/planes`. No añadir enlaces a privacidad, términos, metodología, contacto o redes como si existieran rutas. `/optimizar` y `/ofertas` sin slug **no son rutas existentes**.
- El contenido de cada pantalla debe conservar el estado de carga/vacío/error donde ya existe, sin mensajes falsos de guardado o procesamiento.

## Componentes y comportamientos actuales

- **CV:** pegar texto, subir PDF o DOCX (hasta 10 MB en Home), extraer y revisar texto; PDF escaneados o columnas pueden requerir revisión humana. El perfil de CV se guarda automáticamente mediante `/api/profile` y tiene respaldo local; puede borrarse desde Cuenta. Sin sesión se identifica con este navegador; con sesión se asocia a la cuenta. No prometer borrar la cuenta ni sincronizar todo entre dispositivos.
- **Vacante objetivo:** pegar descripción o URL y solicitar extracción. `Cargar ejemplo` solo rellena los campos; una optimización o análisis ocurre cuando la persona pulsa explícitamente el CTA de IA. No mostrar resultados antes de procesar.
- **Botones:** acción principal de formularios en rojo semántico; botón secundario outlined/superficie, enlaces terciarios subrayados. En oscuro, el texto sobre rojo debe ser oscuro. Un CTA deshabilitado no aparenta haber generado resultado.
- **Mensajes:** `Guardando…`, `CV guardado`, error y «Reintentar guardado» solo en sus estados. Éxito verde y error rojo acompañados por texto. El resultado del CV muestra score orientativo, brechas, changelog revisable, preview y PDF desde la misma versión fuente confirmada.
- **Ofertas:** tarjetas con título, empresa, ubicación y campos realmente disponibles; afinidad orientativa cuando se calcula. Enlaces a ficha/portal original, acción para prellenar optimización y guardar en Tablero. Una ficha conserva la descripción textual de fuente; no inventar secciones/editoriales ni salarios ausentes.
- **Postulaciones:** cinco etapas (Guardado, CV Optimizado, Postulado, Entrevista, Rechazado). Se guardan en `localStorage` del navegador actual; no se sincronizan con cuenta/Neon ni prueban que la persona haya postulado al empleador.
- **Planes:** 5 optimizaciones iniciales gratis (no se renuevan automáticamente cada mes). Básico **USD 5 pago único**: 20 créditos + PDF desbloqueado; Premium **USD 7 pago único**: 20 créditos + PDF + carta de presentación; Suscripción **USD 9/mes**: uso ilimitado mientras esté activa, PDF y carta. Stripe procesa el checkout; saldo y permisos mostrados son dinámicos, no una cifra fija de ejemplo.

## Pantallas base existentes: una plantilla por ruta

No crear una pantalla por cada oferta o artículo. En Stitch usar solo datos demostrativos **rotulados como estructura dinámica**, o mejor usar títulos de sección neutrales sin nombres/cifras inventados.

1. **`/` · Inicio/Optimizador:** hero «Un currículum hecho para cada postulación.», modos «CV + oferta» y «Analizar solo mi CV», consola CV/oferta con campos vacíos y CTA deshabilitado. Más abajo «Cómo funciona», enlace a Planes según estado y FAQ. El resultado IA es un estado del mismo flujo, no una ruta nueva.
2. **`/vacantes` · Búsqueda:** entrada de CV por texto o PDF; botón «Buscar coincidencias» requiere texto suficiente. Sin CV se muestra un teaser de doce ofertas activas provenientes del catálogo (no listas ficticias). El endpoint actual compara hasta 60 candidatas vectoriales y devuelve **máximo diez** coincidencias; no hay filtros manuales de fecha/salario ni paginación personalizada todavía.
3. **`/ofertas/[slug]` · Ficha de oferta (UNA plantilla):** header global full-width, título y empresa/ubicación, descripción legible, requisitos si existen, enlace a origen, CTA al Home con prefill, guardar en postulaciones y «Más vacantes en Panamá». El contenido varía por oferta: si falta un campo, no se inventa.
4. **`/tablero` · Postulaciones:** estado vacío con cinco etapas y explicación del almacenamiento local. El selector móvil para mover etapa y el drag-and-drop de escritorio son comportamientos de la misma ruta, no páginas distintas.
5. **`/planes` · Planes y beneficios:** tres planes/precios anteriores y FAQ comercial real. Beneficios, saldo y estado de suscripción dependen de usuario; no simular checkout, garantías o urgencia.
6. **`/cuenta` · Mi perfil:** estado base sin CV personal ni identidad ficticia; muestra controles de CV guardado/borrado, cuenta, uso/créditos y acceso a gestión cuando proceda. No usar email, nombre, score o saldo inventados.
7. **`/login` · Acceso:** panel editorial de Clerk con formulario/proveedores reales según configuración. No inventar inicio social específico, cifrado demostrado ni un flujo de recuperación inexistente.
8. **`/guia` · Biblioteca:** hub con ocho artículos existentes, títulos/descripciones obtenidos de `src/lib/guia.ts`, navegación y CTA al optimizador. Sin artículos inventados.
9. **`/guia/[slug]` · Artículo (UNA plantilla):** título, introducción, apartados de lectura, listas, CTA contextual y dos enlaces a guías relacionadas; no generar una pantalla por cada uno de los ocho slugs.

## Reglas para usar este archivo en Stitch

- Generar una referencia **DESKTOP dark** por cada una de las nueve rutas anteriores si se busca el estado visual actual. El usuario decidió hacer las generaciones y revisar el tablero por su cuenta; este archivo no crea pantallas automáticamente. Cualquier versión móvil/tema claro debe derivarse después del mismo sistema con reflujo real, no copiando datos dinámicos.
- Preservar la estructura semántica y los tokens exactos, aunque Stitch proponga colores dinámicos/radios diferentes. Revisar HTML/screenshot de cada pantalla: Stitch puede inventar navegación, precios, saldos, testimonios o promesas.
- Cada plantilla es diseño de referencia, no una app funcional ni HTML a copiar directamente. Nunca enviar a Stitch CVs reales, identidades, secretos ni texto personal del usuario.
- Un solo header por pantalla, rutas reales, una acción principal por tarea. Vacantes y artículos de catálogo usan UNA plantilla; otros estados del flujo no se cuentan como rutas adicionales.
