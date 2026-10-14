# 2026-10-02 — Tablero: referencia visual Stitch

## Status

Implemented — autorizado por el usuario y aplicado localmente. QA visual pausada; no Verified.

## User Outcome

Organizar y consultar las postulaciones existentes en un tablero más legible y compacto, con la composición de la referencia Stitch y continuidad de los datos guardados.

## Scope

- Referencia: `projects/7855381205074690861/screens/68f18383877444cea239d7ab091c18e8`, «03 · Tablero de Postulaciones — CVibe»; screenshot y HTML consultados.
- `/tablero`, `TableroClient.tsx`, `KanbanBoard.tsx` y estilos limitados al tablero en `globals.css`.
- Cabecera de estado local, hero con CTA, cinco contadores derivados de los registros, columnas y tarjetas de superficies neutrales, aviso de persistencia y footer con rutas reales.
- Formulario de alta en diálogo nativo accesible; campos y etapa inicial usan `TrackInput` existente. Mantener notas, score ATS, enlaces, movimientos, drag-and-drop, eliminación y vaciado confirmado.
- Etapas reales: Guardado, CV Optimizado, Postulado, Entrevista, Rechazado. Los datos del mockup no se cargan en el tablero.
- Tema oscuro fiel a la composición y tema claro equivalente usando tokens semánticos locales. Header compartido vigente.

## Non-Goals

- Cambiar API, clave o esquema de localStorage, sincronización, autenticación o el embudo de etapas.
- Exportar/importar, aceptar ofertas, gestionar documentos enviados o calendarios; estas capacidades del mockup no existen en la app.
- Mostrar «sincronizado», versiones de sistema inventadas, garantías de contratación o privacidad absoluta.
- Rediseñar otras rutas, generar pantallas Stitch o publicar producción.

## Acceptance Criteria

- Los cinco contadores reflejan datos reales y se actualizan al agregar, mover o eliminar.
- Postulaciones previas se conservan; alta, notas, score, selector de etapa, flechas, arrastre y vaciado mantienen su comportamiento.
- Estados de carga, tablero vacío, columna vacía y validación del formulario visibles; cambios de etapa anunciados.
- Diálogo con título, labels, foco inicial, Escape, retención y devolución del foco; acciones táctiles de al menos 44 px y foco visible.
- A 320/390/768 px una etapa visible con selector accesible; a 1280/1440 px cinco columnas y scroll contenido si hace falta. Sin desborde de página.
- Afinidad presentada como orientación y almacenamiento limitado a este navegador, sin promesas de sincronización o de guardado exitoso no comprobadas.

## Verification

- QA navegador completado parcialmente el 07-oct: Edge, 320/390/768/1440 claro/oscuro, sin overflow; diálogo/foco/Escape, validación, alta sintética, movimientos, notas, persistencia y eliminación comprobados. Ver `docs/design/2026-10-07-browser-qa.md`; 1280, físico, drag-and-drop, score/vaciado y selector móvil interactivo pendientes. Sustituye el bloqueo del intento inicial descrito abajo.

- `npm run check` pasó el 2 de octubre: lint sin errores (warning previo USER_AGENT), 245 pruebas y build de 214 páginas.
- Intento `next start -p 3110`: Ready en 244ms, timeout del harness en 120s. `general` confirmó después PID 10720 ausente y puerto 3110 sin listener. No se realizó QA en navegador.
- QA restante: 1280 px, score, drag-and-drop, vaciado confirmado y selector móvil interactivo; ver evidencia del 07-oct para el resto de comprobaciones completadas.
- Pendiente físico: teléfono real para selector de etapa, formulario con teclado abierto, Escape/cierre cuando aplique, scroll y acciones táctiles. No disponible para el agente.
- Sin cambios de contrato API.

## Decision Record

Adaptación visual acotada de la referencia solicitada; se conservan arquitectura, tokens globales y persistencia existentes. La propia spec documenta las diferencias necesarias del mockup; no requiere un ADR de arquitectura nuevo.
