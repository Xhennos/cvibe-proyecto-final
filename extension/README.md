# Extensión de navegador — ATS CV Optimizer Conector

Extensión Manifest V3 (sin dependencias) que conecta la web con las vacantes que el
usuario tiene abierta. Dos funciones:

1. **Enviar la vacante al app**: un content script extrae el texto de la oferta de
   la pestaña activa (solo páginas que parecen de empleo), lo guarda en
   `chrome.storage.local` y el app, al cargar, lo precarga en el campo "vacante".
2. **Copiar el último CV adaptado**: si el usuario ya optimizó un CV, el popup
   copia ese texto al portapapeles para pegarlo en un formulario de postulación.

## Instalación (desarrollo)

1. Abrir `chrome://extensions`.
2. Activar "Modo desarrollador".
3. "Cargar descomprimida" → seleccionar esta carpeta (`extension/`).

## Arquitectura

Canal con la web (sin tocar la API):

- `content-ats.js` corre en `document_start` en el dominio del app. Inyecta el texto
  de la vacante en `sessionStorage["atscv_pending"]` (formato `{ job, cv }`, el
  mismo que ya lee `HomeClient.tsx:96`) y, en `load`, sincroniza
  `localStorage["atscv_last_cv"]` hacia `chrome.storage.local["ats_cv"]`.
- `content-job.js` corre en todas las páginas en `document_idle`. Extrae el texto de
  la vacante (selectores: `main article`, `article`, `[class*=job-details]`,
  `[class*=description]`, `main`, `body`) y la guarda en
  `chrome.storage.local["ats_job"]` solo si `isJobPage()` lo confirma
  (heurística por URL + palabras clave).
- `popup.js` lee ambos almacenes y ofrece "Enviar al optimizador" (abre el app) y
  "Copiar CV adaptado" (portapapeles).
- `background.js` atiende `ATS_SEND_JOB` (abre pestaña), `ATS_SAVE_CV` (persistir en
  `chrome.storage`) y `ATS_COPY_CV` (devolver el CV guardado).

 La URL del app está fijada en `APP_URL` (content.js, popup.js) y en los `matches`
 del manifest. Si el dominio cambia, actualizar ambos.

## Privacidad / coste

- No envía el contenido de páginas arbitrarias: solo guarda la vacante cuando la
  página parece una oferta de empleo y siempre de forma local.
- Sin auth ni servidores: todo vive en `chrome.storage.local` del navegador.
- Coste $0.

## Pruebas manuales

1. Abrir una vacante en Computrabajo/LinkedIn → la extensión la detecta.
2. Popup → "Enviar al optimizador" → el campo vacante llega precargado en el app.
3. Optimizar un CV en el app → Popup → "Copiar CV adaptado" → pegar en una postulación.

Nota: la extracción es heurística; SPAs o iframes pueden dar texto incompleto.