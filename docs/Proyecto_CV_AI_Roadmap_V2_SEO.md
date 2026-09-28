# 🚀 Proyecto: Generador de CVs IA (Optimizado para Nicho y SEO)
## Documento Maestro de Arquitectura y Especificaciones V2

> **Estado documental:** roadmap base de Fase 1-4. Precios, límites, modelos, stack y capacidades actuales se validan contra el repositorio, `03-API.md`, ADRs y specs aprobadas en `docs/specs/`; no asumir que los ejemplos históricos de este documento siguen vigentes.

## 📌 Visión General
Plataforma Micro-SaaS hiper-enfocada inicialmente en un nicho específico (ej. Perfiles de Ingeniería de Software, Arquitectura de Sistemas, Remoto). La herramienta no "crea" un CV genérico desde cero, sino que actúa como un **Optimizador ATS (Applicant Tracking System)**. 

Su motor de adquisición de usuarios principal será el **SEO Programático**, atrayendo tráfico orgánico a través de páginas generadas dinámicamente basadas en ofertas de empleo reales, y reteniendo a los usuarios mediante la demostración visual inmediata del valor (Changelog de optimización).

---

## 🗺️ Hoja de Ruta Evolutiva (Phased Roadmap V2)

### 🔹 Fase 1: MVP de Validación y Hook Visual
**Objetivo:** Construir la herramienta de adaptación de CV con una interfaz que demuestre el valor instantáneamente al usuario. Cero bases de datos complejas.

*   **El Gancho Visual (UI/UX):**
    *   **Changelog de Cambios:** La interfaz muestra un "Antes y Después" visual, resaltando en verde las palabras clave exactas que la IA inyectó basándose en la oferta.
    *   **Índice de Afinidad ATS:** Eliminamos métricas engañosas de "probabilidad de contratación" por una métrica objetiva de cobertura de palabras clave técnicas.
*   **Caso de Uso del Sistema (Basado en Texto):**
    *   **Actor Principal:** Candidato / Usuario
    *   **Precondición:** El usuario tiene su CV en formato texto o PDF y el enlace/texto de una vacante.
    *   **Flujo Principal:**
        1. El usuario carga su CV base y pega la descripción de la vacante (ej. "Backend Developer - Python/Docker").
        2. El sistema envía los datos al endpoint Serverless.
        3. El motor de IA (Gemini 1.5 Flash) procesa el contexto y devuelve un JSON estructurado.
        4. El sistema renderiza en pantalla el Índice de Afinidad ATS y la tabla "Antes vs. Después" (Changelog).
        5. El usuario revisa los cambios y hace clic en "Descargar PDF".
        6. El sistema renderiza el PDF localmente en el navegador y descarga el archivo.
*   **SEO Inicial:** Landing page estática optimizada para palabras clave transaccionales de nicho (ej. "Pasar filtro ATS para ingenieros de software").

### 🔹 Fase 2: SEO Programático e Ingesta Controlada
**Objetivo:** Automatizar la adquisición de usuarios a costo cero utilizando ofertas de empleo reales como "carnada" para los motores de búsqueda.

*   **Scraping Inteligente (Bajo Riesgo):** Consumo de APIs oficiales o scraping muy focalizado en 2-3 portales de nicho (evitando la saturación y bloqueos de redes masivas).
*   **Estrategia de SEO Programático:**
    *   Por cada oferta scrapeada, el framework web (Next.js) genera estáticamente una URL pública (SSG). 
    *   Ejemplo de URL: `tusitio.com/ofertas/arquitecto-sistemas-python-remoto`.
    *   **Call to Action (CTA):** "Optimiza tu CV específicamente para esta vacante en 1 clic".
    *   Google indexa estas miles de páginas, capturando el tráfico de cola larga (long-tail) de forma orgánica.

### 🔹 Fase 3: RAG, Servidor MCP y Dashboard Ejecutivo
**Objetivo:** Retener al usuario ofreciéndole un control total sobre su búsqueda de empleo, convirtiendo la plataforma en su centro de operaciones personal.

*   **Arquitectura RAG:** Vectorización de los perfiles de los usuarios con `pgvector`. El sistema alerta pasivamente cuando ingresa una oferta con > 90% de Afinidad ATS.
*   **Dashboard de Control (Kanban):**
    *   Seguimiento del embudo de contratación: *Guardado, CV Optimizado, Postulado, Entrevista, Rechazado*.
    *   Analíticas de efectividad de plantillas y versiones de CV.
*   **Integración MCP:** Despliegue de un servidor Model Context Protocol que exponga el perfil del usuario (experiencia, tecnologías, preferencias) a modelos locales o entornos de desarrollo, facilitando la creación de cartas de presentación directamente desde el IDE o cliente de IA preferido.

### 🔹 Fase 4: Monetización Inteligente y Escala
**Objetivo:** Escalar los ingresos reduciendo la fricción inicial.

*   **Modelo Freemium de Alto Valor:** 10 optimizaciones gratuitas de por vida (suficientes para validar entrevistas reales).
*   **Paquetes de Créditos / Pay-as-you-go:** $5 por 20 optimizaciones de CV, atando el ingreso directamente al costo operativo de las APIs de IA.
*   **Extensión de Navegador:** Leer vacantes directamente desde la pestaña activa del usuario y auto-completar los campos de postulación con el CV adaptado.

---

## 🛠️ Stack Tecnológico de Costo $0 (Escalable)

| Capa | Servicio Gratuito ($0) | Migración a Pago / Escala |
| :--- | :--- | :--- |
| **LLM Principal** | Google Gemini 1.5 Flash API | OpenAI (GPT-4o), Claude 3.5 Sonnet |
| **Bases de Datos & Vectores** | Neon.tech / Supabase (`pgvector`) | Planes Pro ($15-$25/mes) |
| **Frontend & Backend API** | Vercel (Next.js / React) | VPS Dedicado (Hetzner / DigitalOcean) |
| **Generación de PDFs** | `@react-pdf/renderer` (Client-Side) | Puppeteer (Server-Side) |
| **Scraping** | GitHub Actions (CRON) + Playwright | Apify Enterprise / VPS Scrapers |

---

## 📝 Especificaciones de Datos y Prompts

### 1. Prompt Master para Adaptación de CV (Foco en Changelog)
```text
SYSTEM PROMPT:
Eres un ingeniero de selección técnico y experto en optimización de CVs para sistemas ATS. Tu objetivo es analizar el CV de un candidato y una vacante, identificar brechas, calcular la afinidad técnica y reestructurar el CV para maximizar el encaje.

REGLAS OBLIGATORIAS:
1. Jamás inventes tecnologías, lenguajes o experiencia que el candidato no posea explícitamente en el CV base.
2. Utiliza las palabras clave exactas de la vacante para refrasear los logros del candidato.
3. Genera un 'changelog' detallado explicando por qué modificaste frases específicas para demostrar el valor de la optimización al usuario.
4. Responde ÚNICAMENTE en formato JSON estricto.

ENTRADAS:
- CV Base: {{USER_CV_JSON}}
- Oferta de Empleo: {{JOB_DESCRIPTION_TEXT}}
```

### 2. Estructura JSON de Salida de la IA
```json
{
  "ats_affinity_score": 88,
  "technical_skill_gaps": ["Kubernetes", "AWS ECS"],
  "changelog": [
    {
      "original_phrase": "Desarrollé scripts de automatización e implementé contenedores.",
      "optimized_phrase": "Diseñé flujos de automatización en Python e implementé arquitecturas contenerizadas con Docker.",
      "reason": "La vacante requiere explícitamente Python y Docker para despliegues."
    }
  ],
  "tailored_cv": {
    "professional_summary": "Ingeniero de software especializado en...",
    "optimized_experience": [
      {
        "company": "Nombre Empresa",
        "role": "Título",
        "bullet_points": ["Logro optimizado 1", "Logro optimizado 2"]
      }
    ]
  }
}
```
