# Vacantes — handoff de implementación Stitch

## Referencia y alcance

- Pantalla real: `projects/7855381205074690861/screens/110b5cc868d144ed93fab88f3d4c5fab`.
- MCP `get_screen`, HTML y captura consultados. No se generaron pantallas nuevas.
- Únicamente `/vacantes`, su cliente y CSS Module propio; spec `docs/specs/2026-10-02-vacantes-stitch-visual.md`.
- Los cambios ajenos detectados en globals, Ofertas, Planes, Tablero y documentación permanecen sin editar.

## Implementación

- Hero compacto, máximo 1280 px, márgenes 16/24/32 px, tipografía Inter y técnica mono, tokens claros/oscuros locales y geometría recta.
- Consola inset, tabs de 44 px con flechas/Home/End, paneles ARIA y borrador compartido; contador real y textarea de siete filas.
- `CvUploadButton` reutilizado sin editar: extracción PDF/DOCX, drag-and-drop y límite 10 MB. Imports pesados siguen dentro de los eventos del extractor existente.
- Handlers de matching y guardado copiados sin alterar su contrato desde `MatchJobs` a la composición local: evita modificar una superficie compartida. Conservar ambos sincronizados si cambia ese contrato en el futuro.
- Resultados con afinidad real, requisitos, salario si existe, detalle, optimización específica y guardado mediante `useKanban`. Estados error, carga, vacío y reintento conservados.
- Catálogo público sigue generado en servidor mediante `getAllOfertas().slice(0, 12)`; enlaces reales y metadata sin cambios. No existía JSON-LD específico en esta página, no se elimina ni se añade un schema nuevo.
- Teaser inmediatamente después de la consola/resultados; grilla desktop `[6,6,4,4,4,6,6,3,3,3,3,12]`, dos columnas tablet y una móvil.
- CTA `/#optimizador` y footer con año actual, tagline y rutas reales.

## Diferencias necesarias respecto del HTML

- Sin `SYS_ID`, versión de parser, porcentaje medio, progresos temporizados ni indexación continua ficticia.
- Scoring descrito como embeddings + habilidades, no únicamente léxico.
- Oferta y conteo tomados del catálogo actual; conteo de muestra, no total disponible. Categorías y sufijos regionales inferidos omitidos; chip de contrato únicamente cuando la fuente lo proporciona.
- Sin prioridad o compatibilidad en cards públicas antes de buscar.
- Límite 10 MB y PDF/DOCX reales en lugar de 5 MB, TXT o carga simulada por nombre.
- Vacantes no tenía autoguardado/restauración de perfil: no se añade nueva persistencia. Copy informa procesamiento remoto y distingue el perfil autoguardado del optimizador, eliminable en Cuenta.
- Contraste accesible: texto oscuro sobre rojo oscuro-mode y disabled legible. Sin fuentes de iconos/CDN/scripts externos. Spinner indeterminado y reduced motion.
- Se conserva la regla global de inputs de 16 px en móvil para evitar zoom; no se modifica globals.
- Header compartido conservado, ajustando ancho/fondo únicamente mediante selectores locales; no réplica del header de Stitch ni cambios globales.

## Verificación y QA

- Revisión estática de tipos, JSX, ARIA, estilos aislados y handlers realizada. `git diff --check` sin errores de whitespace.
- `npm run check`: ✅ lint sin errores, 245 tests en 22 archivos, TypeScript y build correctos, 214 páginas generadas. Primera ejecución detenida por la regla JSX que interpretó el texto visual `// Registro de mercado` como comentario; corregido como expresión de cadena y único reintento permitido completado. Ambas ejecuciones con timeout 180 s.
- Warnings no bloqueantes: `USER_AGENT` sin uso (preexistente) y aviso Vitest sobre configuración ESM/CommonJS futura. No se tocaron scripts o configuración para ocultarlos.
- Sin servidor, navegador, subagentes, commit, push ni deploy.
- No se afirma paridad píxel a píxel ni validación visual responsive.
- Pendiente navegador claro/oscuro en 320/390/768/1280/1440: overflow, grilla, focus, tabulación, restauración de selección al extraer, errores/reintentos y acciones de resultados.
- Pendiente teléfono físico: teclado, selector de archivos, lectura PDF/DOCX, textos largos, navegación y objetivos táctiles.
- El agente principal mantiene el vault y backlog compartidos.
