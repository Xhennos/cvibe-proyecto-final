# API

Next.js Route Handlers en `src/app/api/*`. Todas responden JSON.

| Método y ruta | Entrada | Salida 200 | Errores |
|---|---|---|---|
| `POST /api/optimize` | `{ user_cv_text, job_description_text }` | `{ ats_affinity_score, technical_skill_gaps, changelog[], tailored_cv }` | 400 entrada inválida · 402/403 sin créditos · 429 rate limit · 502 IA inválida · 503 IA no disponible |
| `POST /api/scan` | `{ user_cv_text }` | Evaluación ATS del CV sin vacante | 400 · 429 · 502 · 503 |
| `POST /api/fetch-job` | `{ url }` | `{ text }` | 400 URL inválida/SSRF · 422 anti-bot o poco texto · 429 · 502 |
| `POST /api/match` | texto/perfil de CV | Hasta 10 vacantes por similitud | 503 sin `DATABASE_URL` |
| `POST /api/chat` | mensajes del chat guiado | Respuesta del asistente | 429 (límite blando 20/h) |
| `POST /api/cover-letter` | CV + vacante | Carta de presentación | 402/403 sin premium · 502 |
| `GET/POST /api/profile` | perfil de CV | Perfil guardado | requiere DB |
| `GET /api/usage` | — | Créditos y estado premium | — |
| `POST /api/checkout` | `{ product }` | URL de Stripe Checkout | 503 sin Stripe |
| `POST /api/webhook` | evento Stripe firmado | `{ received: true }` | 400 firma inválida |

## Ejemplo

```http
POST /api/optimize
Content-Type: application/json

{ "user_cv_text": "…", "job_description_text": "…" }
```

```json
{
  "ats_affinity_score": 78,
  "technical_skill_gaps": ["Docker", "CI/CD"],
  "changelog": [{ "section": "Experiencia", "change": "…" }],
  "tailored_cv": { "…": "…" }
}
```

Esquema completo del prompt y JSON: [`docs/agent.md`](../agent.md).
