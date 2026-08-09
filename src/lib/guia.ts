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
      "Enviar el mismo CV a todas las vacantes es el error que más postulaciones descarta. Aprende a adaptar tu currículum a cada oferta en 5 pasos: palabras clave, perfil, experiencia y formato.",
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
        text: "Si estás enviando el mismo PDF a todas las ofertas, estás dejando que la suerte decida. Cada vacante pide un perfil distinto, y un currículum único no puede parecerse a todos a la vez. Adaptar tu CV a cada oferta es la estrategia que más entrevistas da — y hoy se hace en minutos con IA.",
      },
      { type: "h2", text: "Por qué el mismo CV no sirve para todo" },
      {
        type: "p",
        text: "Una empresa que busca un Desarrollador Frontend quiere ver React y TypeScript en tu CV; otra que busca un Analista Financiero quiere SAP o Excel avanzado. Si tu CV es genérico, ninguna postulación logra el 100%. Además, muchas empresas usan filtros que comparan tu texto contra la oferta: el CV genérico no contiene las palabras que esa publicación exige.",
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
          "'React' y no 'react'.",
          "'Google Cloud Platform' y no solo 'GCP'.",
          "'SAP S/4HANA' y no 'un ERP'.",
          "El término de la oferta manda: si dice 'atención al cliente', no escribas 'servicio al cliente'.",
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
        text: "En lugar de hacerlo todo a mano, pega tu CV y la vacante en el optimizador: la IA reescribe tu currículum con las palabras clave de ESA oferta, con un changelog que te explica cada cambio y un score de afinidad para saber si estás listo para postularte.",
      },
      { type: "cta", title: "Adapta tu CV a una oferta en 30 segundos" },
    ],
  },
  {
    slug: "que-es-un-ats",
    titulo: "Qué es un ATS y cómo decide si te leen o te descartan",
    descripcion:
      "Un sistema ATS filtra currículums antes de que lleguen a un humano. Aprende cómo funciona, qué variables analiza y por qué la mayoría de los CVs se descarta en segundos.",
    keywords: ["qué es un ATS", "applicant tracking system", "filtro de CV", "optimizar CV"],
    fecha: "2026-08-08",
    updated: "2026-08-08",
    bloques: [
      {
        type: "p",
        text: "Un Applicant Tracking System (ATS) es el software que las empresas usan para filtrar currículums antes de que lleguen a una persona. Cuando envías tu CV por el portal de una oferta, casi nunca lolee una persona primero: primero lo lee una máquina.",
      },
      { type: "h2", text: "Cómo decide un ATS si tu CV avanza" },
      {
        type: "p",
        text: "El ATS convierte tu CV en texto, lo compara con la publicación de la vacante y empieza a puntuar: ¿Coinciden las palabras clave? ¿El formato es legible? ¿El perfil se parece a lo que piden? Si el parser no entiende tu estructura, tu CV cae directo a la lista de descartados.",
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
      { type: "cta", title: "Comprueba si tu CV pasa el filtro ATS" },
    ],
  },
  {
    slug: "como-optimizar-cv-para-ats",
    titulo: "Cómo optimizar tu CV para ATS: guía en 6 pasos",
    descripcion:
      "Guía práctica paso a paso para que tu currículum pase los filtros ATS: palabras clave, formato, secciones y elementos de formato que cuestan entrevistas.",
    keywords: ["optimizar CV para ATS", "pasar el filtro ATS", "guía CV ATS", "checklist CV"],
    fecha: "2026-08-08",
    updated: "2026-08-08",
    bloques: [
      {
        type: "p",
        text: "Antes de postularte, aclárate una cosa: tu CV primero lo lee una máquina y después una persona. Esta guía te prepara para superar las dos lecturas.",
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
        text: "Escribe las tecnologías con el mismo nombre de la oferta: 'React' y no 'react', 'Google Cloud Platform' y no solo 'GCP'. El ATS busca coincidencias literales.",
      },
      { type: "h2", text: "Paso 5 — Elimina lo que rompe al parser" },
      {
        type: "p",
        text: "Tablas, viñetas con símbolos raros, fondos con fotografías o PDFs escaneados: son las causas más comunes de que un buen CV pase al descarte.",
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
      "Las palabras clave que más se repiten en las ofertas activas de Panamá y cómo usarlas en tu CV para pasar el filtro ATS y llamar la atención del reclutador.",
    keywords: ["palabras clave ATS", "reclutador Panamá", "CV Panamá", "optimizar currícula"],
    fecha: "2026-08-08",
    updated: "2026-08-08",
    bloques: [
      {
        type: "p",
        text: "El mercado de trabajo en Panamá tiene un vocabulario muy concreto: banca, logística, retail, tecnología y atención al client contribute sus propios términos. Un CV que no lo habla, filtra solo.",
      },
      { type: "h2", text: "Las palabras que más se repiten" },
      {
        type: "ul",
        items: [
          "Inglés intermedio/avanzado — la más requerida en roles corporativos.",
          "Bufete banca y finanzas: SAP, Oracle, Excel avanzado.",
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
    titulo: "6 errores que hacen que tu CV pase directo al descarte",
    descripcion:
      "Los fallos de formato y contenido que más rescupidos ven cuando un CV bueno muere en el filtro ATS: y cómo evitarlos en tres minutos.",
    keywords: ["errores CV ATS", "CV descartado", "arreglar currículum", "formato CV"],
    fecha: "2026-08-08",
    updated: "2026-08-08",
    bloques: [
      {
        type: "p",
        text: "La mayoría de los rechazos no tiene que ver con tu experiencia: los hace el parser antes incluso de que una persona abra el archivo. Estos son los 6 errores más frecuentes.",
      },
      { type: "h2", text: "1. Tablas y columnas múltiples" },
      {
        type: "p",
        text: "El parser lee de izquierda a derecha y de arriba abajo. Un CV de doble columna se convierte en un texto cortado e inútil cuando lo convierte en texto plano.",
      },
      { type: "h2", text: "2. Palabras clave ausentes" },
      {
        type: "p",
        text: "Si la oferta busca 'SAP' y tu CV pone 'ERP y sistemas', el algoritmo no establece la conexión. Usa el término exacto de la publicación.",
      },
      { type: "h2", text: "3. Títulos creativos en lugar de rótulos exactos" },
      {
        type: "p",
        text: "'Cazador de bugs' puede sonar simpático, pero si la oferta busca 'QA Engineer', el ATS no conecta el punto. Tu título profesional debe ser inequívoco.",
      },
      { type: "h2", text: "4. Formato no estandar" },
      {
        type: "p",
        text: "Fuentes exóticas, tamaños de cala tocados, logos y fondos. Cuando el parser no entiende el diseño, el texto se pierde sin remedio.",
      },
      { type: "h2", text: "5. Posiciones sin fechas" },
      {
        type: "p",
        text: "Muchos sistemas filtran por el tiempo mínimo cotizado o por continuidad. Sin fechas claras, confiable, le das al filtro una razón para quitarte.",
      },
      { type: "h2", text: "6. Enviar el mismo PDF a todas partes" },
      {
        type: "p",
        text: "Cada vacante busca un perfil distinto. Adaptar el CV a cada oferta no es «perseguirlas»: es lo que espera un sistema que compara tu texto contra la publicación.",
      },
      { type: "h2", text: "La prueba de fuego" },
      {
        type: "p",
        text: "¿Tu CV elegiría esto? Pídeselo al optimizador: pega tu CV y la vacante, obtén un score y revisa cada cambio que la IA propone antes de enviar.",
      },
      { type: "cta", title: "Evalúa tu CV contra una vacante real" },
    ],
  },
  {
    slug: "ejemplo-cv-optimizado-ats",
    titulo: "Ejemplo real: así se ve un CV optimizado para ATS",
    descripcion:
      "Mira un antes y después de un CV optimizado para una vacante real en Panamá: qué cambió, por qué y el changelog completo del proceso.",
    keywords: ["ejemplo CV ATS", "antes y después CV", "CV optimizado rol ejemplo"],
    fecha: "2026-08-08",
    updated: "2026-08-08",
    bloques: [
      {
        type: "p",
        text: "La mejor manera de entender la optimización para ATS es ver un caso real. Te mostramos qué hace la herramienta con una vacante concreta y por qué cada cambio te acerca a la etapa de entrevista.",
      },
      { type: "h2", text: "Qué cambia un CV optimizado" },
      {
        type: "ul",
        items: [
          "El resumen profesional reel.Id se emite en una sola frase que conecta tu experiencia con el puesto.",
          "Los títulos de experiencia pasan a llevar el rótulo exacto de la vacante.",
          "Los bullets priorizan los logros relacionados con los requisitos de la oferta.",
          "Las habilidades se nombran tal y como apparecen en la publicación.",
          "Se eliminan datos personales irrelevantes que roban espacio al ATS.",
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
        text: "El score no es la puntuación exacta de la empresa (es imposible saberlo), pero es la mejor señal: mide cuánto coincide tu CV con la vacante según palabras clave y estructura. Antes de postularte, sabes si vas a por la victra o a por el descarte.",
      },
      { type: "h2", text: "Pruébalo con tu propio CV" },
      {
        type: "p",
        text: "No repitas la regla usa tu propia caso: pega tu CV y una oferta real del portal y mira cómo la IA lo reescribe manteniendo tu experiencia intacta.",
      },
      { type: "cta", title: "Optimiza tu CV en 30 segundos" },
    ],
  },
];

export function getGuiaBySlug(slug: string): Guia | undefined {
  return GUIAS.find((g) => g.slug === slug);
}