# 2026-09-30 — Descubrimiento regional de empleo a partir del CV

## Status

Draft — región inicial **Panamá**, confirmada por el usuario. Aclaración del usuario: una vez que el CV ya está en la aplicación, `/vacantes` debe mostrar el conjunto completo de ofertas activas disponibles para Panamá, ordenado por afinidad; **después** la persona puede filtrarlo. Falta aprobar el alcance de la primera entrega y fuentes adicionales antes de implementar.

## User Outcome

La persona guarda su CV una vez. Al abrir `/vacantes`, CVibe recupera ese perfil y presenta todas las vacantes activas que ha reunido para la región elegida, ordenadas por afinidad orientativa, navegables por páginas; después puede acotar la lista por fecha, ubicación y otros filtros disponibles, sin repetir la carga del CV ni revisar cada portal por separado.

## Current Behavior and Real Data

- Solo existe un conector activo, Computrabajo Panamá. El scrape programado dos veces al día genera `data/ofertas.json`; `scripts/embed.mjs` guarda las ofertas activas con embeddings en Neon. El catálogo publicado verificado el 30-sep tenía 178 ofertas; la cobertura varía y no representa toda la web.
- `/vacantes` requiere subir PDF o pegar CV y pulsar «Buscar coincidencias». `POST /api/match` recupera las primeras 60 vecinas vectoriales, reordena por 60 % similitud + 40 % skills y muestra diez; no es un modelo de probabilidad laboral.
- El perfil CV ya se guarda en `user_profiles` con identificación por cuenta Clerk o cookie del navegador; `/vacantes` no lo reutiliza automáticamente. Las postulaciones del tablero se guardan solo en ese navegador.
- El catálogo conserva `publicada` como texto relativo del portal («Hace 4 días»); `actualizada` es la fecha de enriquecimiento, no la fecha de publicación. Ninguna de ellas permite afirmar de forma general «publicada en los últimos siete días».
- La ficha pública se genera desde el JSON incluido en el deployment; un scrape/embebido puede adelantar a la publicación estática y romper el enlace si no se coordina.

## Scope Proposed — etapas sujetas a aprobación

1. **Fuentes y cobertura:** Panamá es la región inicial confirmada. Inventariar feeds/APIs oficiales y portales que permitan acceder a vacantes vigentes sin credenciales de pago ni incumplir sus restricciones. Para cada fuente aprobada, guardar procedencia, URL original, ID, ubicación, modalidad solo si existe, primera/última observación, fecha de publicación verificable o desconocida y estado de vigencia. Normalizar, deduplicar anuncios entre fuentes y retirar expirados sin perder la referencia original. Mostrar fuentes y fecha de última actualización, sin prometer cobertura total.
2. **CV y lista inicial:** reutilizar automáticamente el perfil guardado de la cuenta o navegador al abrir `/vacantes`, indicando su procedencia y permitiendo reemplazarlo/borrarlo. Si aún no existe, ofrecer subir PDF o pegar CV y guardarlo mediante el mecanismo existente; tras una subida válida, mostrar la lista. Con CV disponible, incluir **todas** las ofertas activas de la región: calcular afinidad cuando haya embedding y situar al final las ofertas sin score, identificadas como «afinidad no disponible». Ofrecer paginación real con total de resultados, **sin cortar el conjunto a diez ni imponer un umbral de score**. El score orienta el orden, no declara que una persona sea elegible ni oculta ofertas. Diseñar la consulta para crecer sin puntuar todo en memoria por petición. No enviar CV a portales externos.
3. **Filtros posteriores:** la lista inicial muestra toda la cobertura activa de la región elegida. La persona puede activar o quitar filtros de fecha de publicación verificable (p. ej. últimas 24 h, 7 o 30 días), localidad, fuente y criterios con datos suficientes; los filtros se aplican al conjunto completo, **antes de paginar**, no solo a la página o al top diez visibles. Una oferta con fecha desconocida se etiqueta como tal y no se presenta como reciente; `actualizada`/última observación no sustituye a la fecha de publicación. Tras filtrar, conservar el orden por afinidad y mostrar el nuevo total y estado sin resultados.
4. **Publicación consistente:** cada coincidencia debe abrir una ficha vigente o, donde no haya detalle local, un enlace explícito al anuncio original. Sincronizar fuente, DB y catálogo publicado para evitar 404 después de las ingestas. Cualquier cambio de request/response de `/api/match` se especifica y documenta en `03-API.md` antes de implementar.

## Delivery Plan — secuencia propuesta, sin autorizar implementación

### 0. Fijar contrato y coherencia de catálogo (bloqueante)

- Acordar la semántica de «todas»: todas las ofertas activas **descubiertas por las fuentes integradas para Panamá**, no todos los anuncios de internet ni elegibilidad legal garantizada. Elegir tamaño de página inicial propuesto de 20, total de resultados y política de orden estable ante empates.
- Separar `posted_at` (fecha de publicación probada o desconocida), `first_seen_at` (primera observación) y `last_seen_at`/`actualizada` (última verificación). No usar `publicada` relativo directamente como timestamp ni `actualizada` como fecha de emisión. Revisar también `src/lib/seo.ts`, que hoy usa `publicada` para `JobPosting.datePosted` y cae a `now()` si falta: el SEO no debe inventar una fecha.
- Elegir una estrategia de publicación atómica: las filas visibles en Neon y las fichas accesibles deben pertenecer al mismo snapshot. No activar coincidencias para slugs nuevos hasta que el deployment con sus páginas esté Ready, o diseñar fichas dinámicas con SEO equivalente en una spec distinta. Cerrar el caso de fuente fallida: si un portal cae o bloquea el scrape, no interpretar el fallo como ausencia de todas sus ofertas ni borrarlas en la siguiente ejecución.
- **Salida/puerta:** contrato de paginación/filtros escrito, fuente del total de ofertas definida y prueba automatizada que detecta cualquier slug visible en match sin destino válido antes de publicar.

### 1. Experiencia de CV guardado y listado completo (primer incremento útil)

- En `/vacantes`, leer `/api/profile` al entrar. Diferenciar carga, perfil guardado en cuenta, perfil identificado por navegador, ausencia y error; no afirmar que el tablero local también se sincroniza. Permitir cargar/reemplazar PDF, pegar texto y borrar el CV mediante las acciones existentes. Confirmar el guardado antes de decir «guardado»; no lanzar búsquedas duplicadas si el perfil se hidrata o la carga termina dos veces.
- Adaptar `POST /api/match` o especificar una ruta paginada equivalente: devolver un conjunto ordenable completo de las ofertas activas del snapshot, con `total`, `page`/cursor, `pageSize` y versión del catálogo; mantener compatibilidad con clientes existentes o migrarlos explícitamente. Scoring sobre texto profesional del CV, afinidad solo donde hay embedding, ofertas sin score al final. Desempate determinista y filtro regional antes de paginar; no cachear respuesta personalizada entre usuarios.
- Medir en 178 ofertas y en un fixture más grande si conviene rankear en SQL/pgvector, materializar el cálculo por sesión o recuperar candidatos por tandas. **No** cargar todos los CV ni todo el catálogo en el navegador ni multiplicar llamadas a Gemini al cambiar de página.
- Unificar en la página la lista personalizada con el teaser público actual (`src/app/vacantes/page.tsx` hoy muestra solo 12 ofertas adicionales): mantener SEO público sin dos listados contradictorios al hidratar. La UI indica «X ofertas encontradas en fuentes disponibles», afinidad orientativa y enlace al anuncio original.
- **Salida/puerta:** con CV ya guardado se ve automáticamente la primera página sin upload; se pueden recorrer todas las ofertas activas de Panamá por páginas sin pérdidas ni duplicados, incluidas las de afinidad baja y sin score. Sin CV se ve un estado útil; API documentada en `03-API.md` si cambia.

### 2. Filtros fiables sobre el catálogo entero

- Normalizar ubicación de Panamá sin asumir que «remoto» equivale a cualquier provincia; conservar el texto fuente. Añadir localidad y búsqueda por texto primero, aplicados en backend al **conjunto completo** antes de paginar, con total recalculado y posibilidad de borrar cada filtro.
- Investigar qué formatos de fecha entrega realmente Computrabajo. Convertir solo datos verificables a `posted_at` con precisión documentada y zona `America/Panama`; congelar la fecha al volver a rastrear si el texto relativo cambia. Vacantes sin fecha fiable se muestran como «Fecha no disponible» en listado sin filtro y no se incluyen en «últimos 7 días». Añadir filtro 24 h/7 d/30 d solo después de verificarlo, con pruebas de cambio de día/zona.
- **Salida/puerta:** filtros combinados y paginación conservan el mismo total y orden a lo largo de todas las páginas; las etiquetas de recencia corresponden a publicación, no a actualización del scraper; JSON-LD usa fecha válida o se omite si no hay prueba.

### 3. Cobertura multiplaforma para Panamá

- Hacer una matriz por fuente candidata: feed/API pública o acceso permitido, cobertura real en Panamá, campos de fecha/ubicación, frecuencia, estabilidad, límites, coste y destino de postulación. Priorizar fuentes gratuitas y mantenibles; no basar el alcance en disponibilidad supuesta de portales cerrados. Presentar al usuario esa matriz para decidir la segunda fuente antes de escribir su conector.
- **Posibilidad aparcada, no integrada: Apify `curious_coder/linkedin-jobs-scraper` (`hKByXkMQaC5Qt9UMN`).** [Ficha/README](https://apify.com/curious_coder/linkedin-jobs-scraper) y [API del actor](https://api.apify.com/v2/acts/hKByXkMQaC5Qt9UMN) consultadas el 30-sep-2026: admite filtros `location`/`geoId`/`datePosted`, resultados con ID, URL, ubicación y `postedAt`/`postedAtTimestamp`; límite aproximado de 1.000 por búsqueda, repartible por ciudad. No se ejecutó una prueba real para Panamá ni se validó cobertura. Metadatos de precio para plan Free: **USD 0,002 por resultado (USD 2 por 1.000)** y cargo pequeño por inicio, sujeto a cambios. El [plan Free de Apify](https://apify.com/pricing) incluye USD 5 de uso mensual y bloquea al agotarse. Si alguna vez se aprueba probarlo, el usuario propone **máximo dos ingestas al mes**, con límite de resultados y de cargo por ejecución; dos ingestas de 1.000 resultados serían ~USD 4 solo en resultados, sin contar otros usos ni costes accesorios. Ese límite se refiere al scraper, no al número de búsquedas de CVibe sobre ofertas ya almacenadas. No añadir el actor al pipeline ni gastar créditos sin una decisión posterior explícita.
- **Límite de fuente:** el [User Agreement de LinkedIn, §8.2](https://www.linkedin.com/legal/user-agreement#dos) prohíbe scraping/copia automatizada y reutilización/distribución sin consentimiento; contratar o usar un actor de terceros no otorga licencia sobre los anuncios. Antes de integrar o republicar, resolver permisos/derechos de uso y estrategia de enlace a fuente. No recolectar metadatos personales del anunciante que el producto no necesita. Si no se consigue un acceso viable y autorizado, mantener LinkedIn fuera de la ingesta automática.
- Añadir un conector a la vez con ID estable por fuente, URL original, validación de esquema, protección frente a fallos parciales y deduplicación entre portales conservando sus URLs. Medir ofertas nuevas netas, no solo anuncios repetidos; reindexar embeddings solo cuando cambie contenido relevante, dentro del presupuesto $0.
- **Salida/puerta:** segunda fuente realmente accesible e integrada, procedencia visible, anuncio original operativo y mismo contrato de filtros/ranking para ambas; si no hay segunda fuente viable, mantener el producto honesto como buscador de la cobertura disponible.

### 4. Validación operacional y lanzamiento

- Automatizar el paso scrape → validación → indexado → despliegue/verificación → activación del snapshot, con comprobación tras **dos ingestas sucesivas**, una con altas y bajas y otra con un portal fallido. Registrar solo agregados operativos, sin CV ni texto de vacantes en logs nuevos.
- `npm run check` para cada cambio; pruebas de contrato, ranking, filtros, fechas, deduplicación, identidad del perfil y expiración; recorrido real de CV guardado → lista paginada → filtros → ficha/portal en desktop y móvil, incluyendo teléfono físico para PDF, teclado y scroll.
- **Salida/puerta:** todas las ofertas visibles en la API tienen una ficha publicada o un destino original válido; no aparece un 404 tras el próximo scrape y el dominio `cvibe.online` sigue apuntando al snapshot verificado.

### Decisiones pendientes antes de marcar Approved

1. Confirmar primera entrega acotada a CV guardado + listado completo paginado de Panamá con fuente actual; filtros de localidad/texto y fechas fiables en el incremento siguiente, nuevas fuentes después de validar acceso.
2. Decidir si las ofertas sin embedding se muestran con «afinidad no disponible» (recomendado para cumplir «todas») y si la primera página usa 20 elementos.
3. Elegir contrato de respuesta/paginación y método de sincronizar Neon con el catálogo publicado; son cambios de API/datos que requieren actualizar `03-API.md` y un ADR antes de cerrar implementación.

### Primera entrega propuesta (requiere aprobación)

- Panamá y el catálogo activo existente de Computrabajo como punto de partida; no prometer otras plataformas hasta confirmar conectores accesibles. Recuperar automáticamente el CV ya guardado al abrir `/vacantes`, con alternativa para quien todavía no tenga perfil.
- Mostrar todas las ofertas activas de Panamá paginadas y ordenadas por afinidad, sin umbral ni top diez. Ofrecer primero filtro de localidad y búsqueda por texto; fecha de publicación solo cuando el portal provea dato que pueda normalizarse con referencia temporal confiable, indicando las fechas desconocidas sin afirmar que son recientes.
- En paralelo, verificar al menos otra fuente accesible de Panamá y diseñar su conector y deduplicación como una segunda entrega aprobable, sin bloquear la utilidad del buscador inicial.
- Revisar estrategia de API/paginación y coordinación de ingesta/SSG con la spec de consistencia vigente antes de implementar; no dar por aprobado un contrato nuevo con este borrador.

## Non-Goals

- Prometer «todos los empleos de la web», añadir portales sin acceso viable o saltarse bloqueos/captcha/restricciones de fuente.
- Ejecutar un rastreo de toda la web al subir cada CV; las vacantes se ingieren periódicamente y luego se consultan desde CVibe.
- Enviar el CV a portales terceros, guardarlo en la tabla de ofertas o sincronizar postulaciones entre dispositivos.
- Presentar el porcentaje de afinidad como probabilidad de contratación o inferir salarios, fechas o ubicación ausentes.
- Agregar alertas automáticas, solicitudes de empleo automáticas, cambios de precios o nuevos servicios de pago en esta entrega.

## Acceptance Criteria

- La entrega declara región, fuentes realmente integradas, última observación y lag de publicación; si solo hay una fuente, no se anuncia como agregador multiplaforma.
- Con un CV guardado, abrir `/vacantes` recupera el perfil correcto y muestra la primera página ordenada sin pedir subir el archivo de nuevo; sin CV, ofrece carga/pegado y explica el guardado. Un PDF válido inicia una sola carga y búsqueda; error de extracción no busca; reemplazo/borrado de CV refresca el contexto.
- En un catálogo de prueba con más de 60 ofertas, todas las ofertas activas de la región son accesibles por paginación, incluso fuera del top-60 vectorial, con afinidad baja o sin embedding; estas últimas se distinguen por «afinidad no disponible». Hay total estable, orden determinista y latencia/coste medidos bajo el volumen actual y otro mayor.
- Al aplicar o limpiar filtros, el total y las páginas se recalculan desde **todo el conjunto regional**, no solo las diez mejores; se conserva el CV y el orden por afinidad. La lista inicial no filtra por fecha ni fuente sin petición de la persona.
- El filtro «últimos 7 días» incluye solo vacantes con `posted_at` fiable dentro del intervalo. Las fechas relativas se normalizan solo con una referencia temporal confiable; las desconocidas no aparecen como recientes. Vacantes duplicadas entre fuentes se agrupan sin ocultar su procedencia.
- Ninguna oferta caducada o fuera de región aparece en resultados filtrados. Cada resultado enlaza a ficha disponible o fuente original válida; estados de carga, vacío, error y reintento preservan el CV y los filtros.
- Afinidad orientativa explicada sin garantía de empleo; controles de fecha/región y carga PDF accesibles por teclado, legibles a 320/375/390 px, con objetivos táctiles de al menos 44 px.

## Verification

- Matriz de fuentes verificadas (acceso/costo, campos disponibles, frecuencia y cobertura) antes de elegir nuevos conectores; fixtures para fechas desconocidas/relativas, deduplicación, localidad, remotos, caducidad y catálogo vacío.
- Pruebas deterministas de lista completa y paginación estable, >60 ofertas (incluidas baja afinidad), filtros sobre conjunto completo antes de paginar, ausencia de skills, fechas y fuentes parciales; medición de latencia y coste DB sin CV real.
- Pruebas de apertura directa con perfil ya guardado (cuenta/cookie), perfil ausente, reemplazo/borrado, PDF válido/inválido, reintento y ausencia de llamadas duplicadas.
- `npm run check`; browser escritorio/móvil (320/375/390 px) y teléfono físico para upload, teclado, safe areas, estados de carga/error y filtros.
- Tras scrape/deploy: cotejar IDs/fechas de DB y catálogo publicado, comparar resultados de match filtrados con fichas/URLs originales y repetir tras la siguiente ingesta automatizada.

## Decision Record

Pendiente de aprobación del usuario. Este cambio amplía el producto: requerirá ADR sobre fuentes, fechas/identidad y estrategia de búsqueda, más actualización simultánea de `03-API.md` si cambia el contrato HTTP.
