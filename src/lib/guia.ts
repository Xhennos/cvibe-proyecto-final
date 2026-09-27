export type GuiaBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "cta"; title: string };

export type Guia = {
  slug: string;
  titulo: string;
  descripcion: string;
  keywords: string[];
  fecha: string;
  updated: string;
  bloques: GuiaBlock[];
};

export const GUIAS: Guia[] = [
  {
    slug: "como-adaptar-cv-a-cada-oferta",
    titulo: "Cómo adaptar tu CV a cada oferta de empleo (guía 2026)",
    descripcion:
      "Aprende a adaptar tu currículum a cada oferta en seis pasos: palabras clave, perfil, experiencia, logros, formato y revisión.",
    keywords: [
      "adaptar CV a la oferta",
      "CV personalizado por vacante",
      "cómo adaptar mi hoja de vida",
      "currículum para cada puesto",
      "CV por oferta de trabajo",
    ],
    fecha: "2026-08-09",
    updated: "2026-08-09",
    bloques: [
      {
        type: "p",
        text: "Cada vacante pide un perfil distinto. Adaptar tu CV permite destacar la experiencia relevante para ese puesto. Puedes apoyarte en IA para proponer cambios, pero revisa siempre que el resultado sea fiel a tu trayectoria.",
      },
      { type: "h2", text: "Por qué el mismo CV no sirve para todo" },
      {
        type: "p",
        text: "Una vacante de desarrollo frontend puede pedir React y TypeScript; otra de análisis financiero puede pedir SAP o Excel. Elige qué destacar según la oferta, incluyendo solo habilidades que realmente tengas. Los criterios y herramientas de selección varían entre empresas.",
      },
      { type: "h2", text: "Paso 1 — Lee la oferta y extrae sus palabras clave" },
      {
        type: "p",
        text: "Antes de tocar tu CV, subraya de la oferta: el título del puesto, las herramientas y tecnologías, las 3-5 habilidades más repetidas y cualquier requisito con 'deseable' o 'imprescindible'. Esas son las palabras que debe tener tu versión.",
      },
      { type: "h2", text: "Paso 2 — Ajusta tu perfil profesional a ese puesto" },
      {
        type: "p",
        text: "Las primeras dos líneas de tu CV tienen que hablar del puesto al que te postulas, no de tu vida laboral completa. Formula un resumen de 2-3 líneas que conecte lo que hiciste con lo que esa empresa pide: cargo, sector, años y las habilidades clave de la oferta.",
      },
      { type: "h2", text: "Paso 3 — Prioriza la experiencia relevante" },
      {
        type: "p",
        text: "No elimines nada (tu historial es tuyo), pero sí haz que la experiencia que más se parece a la oferta vaya primero y se describa con más detalle. En los bullets de logros, empieza por los que demuestran las habilidades que pide la vacante: solo cambias el énfasis de lo que ya hiciste, sin inventar nada.",
      },
      { type: "h2", text: "Paso 4 — Usa el nombre exacto de las habilidades" },
      {
        type: "ul",
        items: [
          "Usa nombres reconocibles, como 'React', en lugar de expresiones vagas como 'frameworks web'.",
          "'Google Cloud Platform' y no solo 'GCP'.",
          "'SAP S/4HANA' y no 'un ERP'.",
          "Usa el vocabulario de la oferta cuando describa tu experiencia. No todos los sistemas tratan los sinónimos de la misma manera.",
        ],
      },
      { type: "h2", text: "Paso 5 — Cuantifica y reformula logros" },
      {
        type: "p",
        text: "Cambia 'Responsable de ventas' por 'Incrementé ventas un 23% en 18 meses'. Los números y resultados específicos hacen que tu CV destaque tanto con el filtro como con el reclutador. Reformula sin inventar: usa las cifras y los logros que realmente tienes.",
      },
      { type: "h2", text: "Paso 6 — Valida con la herramienta antes de enviar" },
      {
        type: "p",
        text: "Pega tu CV y la vacante en el optimizador para recibir una propuesta de adaptación y una explicación de los cambios. La afinidad es orientativa: revisa el contenido antes de enviarlo y no la interpretes como una probabilidad de contratación.",
      },
      { type: "cta", title: "Adapta tu CV a una oferta" },
    ],
  },
  {
    slug: "mejorar-cv-con-ia",
    titulo: "Cómo mejorar tu CV con IA (sin inventar experiencia)",
    descripcion:
      "La IA puede reescribir tu hoja de vida para que diga mejor lo que ya hiciste: logros, palabras clave y un perfil profesional que conecte con cada vacante. Sin inventar experiencia.",
    keywords: [
      "mejorar mi CV con IA",
      "reescribir CV con IA",
      "optimizar hoja de vida con inteligencia artificial",
      "mejorar currículum gratis con IA",
    ],
    fecha: "2026-08-09",
    updated: "2026-08-09",
    bloques: [
      {
        type: "p",
        text: "La IA puede ayudarte a reformular tareas, logros y perfil profesional con más claridad. La propuesta debe basarse en tu experiencia, pero puede contener errores: comprueba cada afirmación antes de usarla.",
      },
      { type: "h2", text: "Qué puede (y qué no puede) hacer la IA por tu CV" },
      {
        type: "ul",
        items: [
          "Puede: reformular tus bullets con mejor verbo de acción y logros cuantificables.",
          "Puede: traducir tus tareas al lenguaje y las palabras clave de una vacante concreta.",
          "Puede: escribir un perfil profesional que conecte tu experiencia con el puesto.",
          "No debe añadir tecnologías, cargos o empresas que no formen parte de tu trayectoria. Revisa el resultado para detectar errores.",
        ],
      },
      { type: "h2", text: "Empieza por tu mejor material: el CV que ya tienes" },
      {
        type: "p",
        text: "Para mejorar un CV con IA necesitas partir de uno real: tus puestos, fechas, logros y habilidades. Cuanto más específico sea el punto de partida, más certero será el resultado. No pegues una descarga de LinkedIn general: sube tu mejor versión o arma el borrador primero.",
      },
      { type: "h2", text: "Cada cambio, revisado por ti" },
      {
        type: "p",
        text: "Una buena herramienta de IA no te entrega ciegamente el resultado: te muestra un changelog con qué cambió y por qué. Así revisas que nada se haya inventado y que el tono siga sonando a ti antes de enviarlo a una empresa.",
      },
      { type: "h2", text: "Mide antes de postularte" },
      {
        type: "p",
        text: "La afinidad puede orientar tu revisión del CV frente a la vacante. No representa la puntuación interna de la empresa ni garantiza superar sus filtros.",
      },
      { type: "cta", title: "Mejora tu CV con IA" },
    ],
  },
  {
    slug: "generador-resumen-profesional-ia",
    titulo: "Generador de perfil profesional con IA (ejemplos por puesto)",
    descripcion:
      "El perfil profesional es lo primero que leen los reclutadores. Aprende a generar el tuyo con IA, con ejemplos por cargo y las palabras clave que cada puesto espera.",
    keywords: [
      "generador de perfil profesional",
      "resumen profesional para CV con IA",
      "objetivo profesional para hoja de vida",
      "perfil profesional por puesto",
    ],
    fecha: "2026-08-09",
    updated: "2026-08-09",
    bloques: [
      {
        type: "p",
        text: "El perfil profesional es un resumen breve de tu experiencia y especialidad. La IA puede proponer una redacción a partir de tu CV y la oferta. Verifica que los años, habilidades y logros mencionados sean correctos.",
      },
      { type: "h2", text: "La fórmula de un buen perfil profesional" },
      {
        type: "ul",
        items: [
          "Cargo y sector: 'Asistente administrativo con 4 años de experiencia en…'.",
          "Las 2-3 habilidades clave del puesto, con el nombre exacto de la oferta.",
          "Un logro o resultado puntual que te diferencie.",
          "2-3 líneas máximo: no es un párrafo biográfico.",
        ],
      },
      { type: "h2", text: "Ejemplo para un perfil administrativo" },
      {
        type: "p",
        text: "Antes: 'Persona responsable con ganas de trabajar'. Después (con IA): 'Asistente administrativa con 4 años de experiencia en gestión de agenda, facturación y atención al cliente. Reduje los tiempos de archivo un 30% al digitalizar la documentación del equipo.'",
      },
      { type: "h2", text: "Cómo generar el tuyo con IA" },
      {
        type: "ul",
        items: [
          "Pega tu CV y la vacante en la herramienta (no solo tu historia, también la oferta).",
          "Pide que el resumen integre las palabras clave exactas del puesto.",
          "Revisa el changelog: que nada diga logros que no tienes.",
          "Ajusta el tono: el resultado debe sonar a ti, no a una plantilla.",
        ],
      },
      { type: "h2", text: "Ejemplos por tipo de puesto" },
      {
        type: "ul",
        items: [
          "Tecnología: nombra tu stack exacto ('React, TypeScript, Node.js'), no 'tecnologías de desarrollo'.",
          "Atención al cliente: número de clientes atendidos y porcentaje de satisfacción.",
          "Ventas: resultados con cifras ('incrementé ventas un 23%' antes que 'responsable de ventas').",
          "Sin experiencia: formación, cursos, prácticas y habilidades blandas demostrables.",
        ],
      },
      { type: "p", text: "El filtro y el reclutador quieren lo mismo: ver rápido si encajas. Un perfil corto, con las palabras de la oferta y un logro concreto, responde esa pregunta en 3 líneas." },
      { type: "cta", title: "Genera tu perfil profesional con IA" },
    ],
  },
  {
    slug: "que-es-un-ats",
    titulo: "Qué es un ATS y cómo se usa en selección",
    descripcion:
      "Conoce cómo un ATS organiza candidaturas y qué puedes hacer para presentar un currículum legible y relevante.",
    keywords: ["qué es un ATS", "applicant tracking system", "filtro de CV", "optimizar CV"],
    fecha: "2026-08-08",
    updated: "2026-08-08",
    bloques: [
      {
        type: "p",
        text: "Un Applicant Tracking System (ATS) es un sistema para gestionar candidaturas. Puede almacenar CVs, extraer información y ayudar a los reclutadores a buscar perfiles. Su configuración y el grado de automatización dependen de cada empresa.",
      },
      { type: "h2", text: "Cómo decide un ATS si tu CV avanza" },
      {
        type: "p",
        text: "Algunos sistemas extraen el texto del CV y permiten buscar por habilidades, experiencia u otros criterios. Un formato difícil de interpretar puede perder información, pero no existe una regla universal de puntuación o descarte para todos los ATS.",
      },
      { type: "h2", text: "Qué variables afectan el resultado" },
      {
        type: "ul",
        items: [
          "Palabras clave exactas: el rol, las habilidades y la tecnología mencionadas en la oferta.",
          "Formato simple: encabezados claros, una sola columna, sin tablas ni gráficos.",
          "Títulos de empleo con el rótulo exacto que usa la vacante.",
          "Secciones reconocibles: Experiencia, Educación, Habilidades.",
          "Sin logotipos ni fotografías que el parser no pueda interpretar.",
        ],
      },
      { type: "h2", text: "La buena noticia: no necesitas adivinar el algoritmo" },
      {
        type: "p",
        text: "Nuestro optimizador reescribe tu CV con el lenguaje exacto de la vacante y te muestra cada cambio en un changelog antes de que envíes nada. Sin inventar experiencia. Solo alineas lo que ya hiciste con lo que la oferta busca.",
      },
      { type: "cta", title: "Revisa tu CV frente a una vacante" },
    ],
  },
  {
    slug: "como-optimizar-cv-para-ats",
    titulo: "Cómo optimizar tu CV para ATS: guía en 6 pasos",
    descripcion:
      "Seis pasos para revisar palabras clave, formato y secciones de tu currículum antes de postularte.",
    keywords: ["optimizar CV para ATS", "pasar el filtro ATS", "guía CV ATS", "checklist CV"],
    fecha: "2026-08-08",
    updated: "2026-08-08",
    bloques: [
      {
        type: "p",
        text: "Tu CV debe ser claro tanto para las personas como para las herramientas que extraen su contenido. Estos pasos ayudan a revisar ambas necesidades sin garantizar un resultado de selección.",
      },
      { type: "h2", text: "Paso 1 — Lee la oferta como un robot" },
      {
        type: "p",
        text: "Subraya los términos exactos de la vacante: el título del puesto, las habilidades, las tecnologías y las palabras que se repiten. Esas son las palabras clave que busca un ATS. No las escribas en abstracto: intégralas en frases con contexto real.",
      },
      { type: "h2", text: "Paso 2 — Usa un formato plano y limpio" },
      {
        type: "ul",
        items: [
          "Una sola columna, sin tablas ni marcos.",
          "Encabezados de sección inequívocos: Experiencia, Educación, Habilidades.",
          "Tamaño de letra legible y fuentes estándar.",
          "Evita imágenes, logos o íconos: su texto suele perderse.",
        ],
      },
      { type: "h2", text: "Paso 3 — Adapta cada empleo a la vacante" },
      {
        type: "p",
        text: "Reformula los títulos de tus puestos con el rótulo exacto de la oferta si es honestamente cierto. En los bullets, prioriza los logros que demuestran lo que la empresa pide. Tu CV no inventa nada: solo cambia el énfasis con que cuentas lo que ya hiciste.",
      },
      { type: "h2", text: "Paso 4 — Usa el nombre exacto de las habilidades" },
      {
        type: "p",
        text: "Nombra tus herramientas con claridad. Puedes incluir el nombre completo y la sigla, como 'Google Cloud Platform (GCP)'. Los sistemas difieren en cómo reconocen variantes, siglas y sinónimos.",
      },
      { type: "h2", text: "Paso 5 — Elimina lo que rompe al parser" },
      {
        type: "p",
        text: "Las tablas complejas, gráficos y PDFs escaneados pueden dificultar la extracción de texto. Comprueba que puedes seleccionar y copiar el contenido de tu documento y que conserva un orden comprensible.",
      },
      { type: "h2", text: "Paso 6 — Valida antes de enviar" },
      {
        type: "p",
        text: "No envíes sin verificar. Pega tu CV y la vacante en nuestro optimizador: obtén un score de afinidad y un changelog de los cambios, sin tocar tu experiencia real.",
      },
      { type: "cta", title: "Obtén tu score de afinidad gratis" },
    ],
  },
  {
    slug: "palabras-clave-ats-panama",
    titulo: "Palabras clave que buscan los reclutadores en Panamá",
    descripcion:
      "Ejemplos de habilidades por sector y cómo contrastarlas con los requisitos de una vacante en Panamá.",
    keywords: ["palabras clave ATS", "reclutador Panamá", "CV Panamá", "optimizar currícula"],
    fecha: "2026-08-08",
    updated: "2026-08-08",
    bloques: [
      {
        type: "p",
        text: "Banca, logística, comercio, tecnología y atención al cliente emplean vocabularios diferentes. Los ejemplos siguientes son orientativos, no un ranking estadístico del mercado panameño. Usa la oferta concreta como referencia.",
      },
      { type: "h2", text: "Ejemplos de habilidades por sector" },
      {
        type: "ul",
        items: [
          "Idiomas: inglés intermedio o avanzado, cuando la oferta lo solicite.",
          "Banca y finanzas: SAP, Oracle o Excel avanzado, según el puesto.",
          "Logística y aduanas: inventarios, despacho, SCM, 3PL.",
          "Tecnología: desarrollo de software, cloud, datos, ciberseguridad.",
          "Ventas y atención al cliente en retail y telecomunicaciones.",
        ],
      },
      { type: "h2", text: "Cómo insertarlas de verdad, no de palabra" },
      {
        type: "p",
        text: "No basta con listarlas. Pon la palabra exacta en títulos de puestos, bullets de logros y habilidades, siempre respaldada por un resultado con número.",
      },
      { type: "h2", text: "Un ejemplo concreto" },
      {
        type: "p",
        text: "Si la oferta pide '+3 años con React', tu bullet debe decir: 'Lideré el rediseño de 3 módulos en React/TypeScript con 40.000 usuarios'. Palabra exacta + evidencia.",
      },
      { type: "h2", text: "La oferta real manda" },
      {
        type: "p",
        text: "Cada oferta del portal muestra los requisitos exactos que señaló la empresa. Úsalos como el punto de partida de las palabras de tu CV y mide tu afinidad antes de postularte.",
      },
      { type: "cta", title: "Busca vacantes en Panamá y mide tu afinidad" },
    ],
  },
  {
    slug: "errores-cv-descartados-por-ats",
    titulo: "6 errores de tu CV que conviene revisar",
    descripcion:
      "Revisa formato, fechas, habilidades y claridad para evitar que información importante de tu CV pase desapercibida.",
    keywords: ["errores CV ATS", "CV descartado", "arreglar currículum", "formato CV"],
    fecha: "2026-08-08",
    updated: "2026-08-08",
    bloques: [
      {
        type: "p",
        text: "Una candidatura puede no avanzar por muchas razones. Estos seis aspectos de formato y contenido están bajo tu control y merece la pena revisarlos antes de enviar el CV.",
      },
      { type: "h2", text: "1. Tablas y columnas múltiples" },
      {
        type: "p",
        text: "Algunas herramientas alteran el orden de lectura de documentos con varias columnas. Copia el texto del PDF para comprobar su orden; una estructura sencilla reduce ese riesgo.",
      },
      { type: "h2", text: "2. Palabras clave ausentes" },
      {
        type: "p",
        text: "Si conoces SAP y la oferta lo pide, nombrarlo es más preciso que escribir solo 'ERP y sistemas'. Incluye habilidades específicas siempre que estén respaldadas por tu experiencia.",
      },
      { type: "h2", text: "3. Títulos creativos en lugar de rótulos exactos" },
      {
        type: "p",
        text: "'Cazador de bugs' puede sonar simpático, pero si la oferta busca 'QA Engineer', el ATS no conecta el punto. Tu título profesional debe ser inequívoco.",
      },
      { type: "h2", text: "4. Formato difícil de leer" },
      {
        type: "p",
        text: "Fuentes poco legibles, letra demasiado pequeña y fondos recargados dificultan la lectura. Usa una jerarquía clara y revisa el documento tanto en pantalla como al extraer su texto.",
      },
      { type: "h2", text: "5. Posiciones sin fechas" },
      {
        type: "p",
        text: "Fechas claras ayudan a entender la duración y el orden de tus experiencias. Mantén un formato consistente y no inventes periodos para ocultar interrupciones.",
      },
      { type: "h2", text: "6. Enviar el mismo PDF a todas partes" },
      {
        type: "p",
        text: "Cada vacante busca un perfil distinto. Adaptar el CV a cada oferta no es «perseguirlas»: es lo que espera un sistema que compara tu texto contra la publicación.",
      },
      { type: "h2", text: "La prueba de fuego" },
      {
        type: "p",
        text: "Compara tu CV con la oferta y revisa cada cambio sugerido por el optimizador. La puntuación es orientativa; tú decides qué versión enviar.",
      },
      { type: "cta", title: "Evalúa tu CV contra una vacante real" },
    ],
  },
  {
    slug: "ejemplo-cv-optimizado-ats",
    titulo: "Cómo revisar un CV adaptado a una vacante",
    descripcion:
      "Aprende qué revisar en el resumen, la experiencia y las habilidades de un CV adaptado, y cómo interpretar la explicación de cambios.",
    keywords: ["ejemplo CV ATS", "antes y después CV", "CV optimizado rol ejemplo"],
    fecha: "2026-08-08",
    updated: "2026-08-08",
    bloques: [
      {
        type: "p",
        text: "Adaptar un CV consiste en presentar tu experiencia relevante para una oferta. Esta guía explica qué cambios revisar; no presenta un caso real documentado ni garantiza entrevistas.",
      },
      { type: "h2", text: "Qué cambia un CV optimizado" },
      {
        type: "ul",
        items: [
          "El resumen profesional relaciona tu experiencia con los requisitos del puesto.",
          "Los títulos de experiencia siguen siendo fieles a los cargos que desempeñaste.",
          "Los bullets priorizan los logros relacionados con los requisitos de la oferta.",
          "Las habilidades se nombran con claridad y solo se incluyen las que realmente tienes.",
          "Se comprueba que los datos de contacto, las fechas y la formación necesarios no se hayan perdido.",
        ],
      },
      { type: "h2", text: "El changelog: cada cambio, explicado" },
      {
        type: "p",
        text: "Nuestra diferencia es que no haces las cosas a ciegas. Después de optimizar, recibes un reporte donde cada modificación dice qué se cambió y por qué: la palabra clave que faltaba, el título que se alineó, el logro que se priorizó.",
      },
      { type: "h2", text: "Por qué el score de afinidad importa" },
      {
        type: "p",
        text: "El score es una estimación de afinidad, no la puntuación interna de una empresa. Úsalo junto con la revisión de requisitos y contenido, no como pronóstico de contratación.",
      },
      { type: "h2", text: "Pruébalo con tu propio CV" },
      {
        type: "p",
        text: "Pega tu CV y una oferta para obtener una propuesta de adaptación. Compara el resultado con tu documento original y corrige cualquier cambio inexacto antes de enviarlo.",
      },
      { type: "cta", title: "Adapta tu CV y revisa los cambios" },
    ],
  },
];

export function getGuiaBySlug(slug: string): Guia | undefined {
  return GUIAS.find((g) => g.slug === slug);
}
