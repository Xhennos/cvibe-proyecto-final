# Arquitectura

## Original (Fase 1 — ADR-001, ADR-005)

```mermaid
flowchart LR
    U["Usuario (navegador)"] --> FE["Next.js UI<br/>extracción y PDF client-side"]
    FE --> API["API Routes<br/>/optimize · /fetch-job"]
    API --> G["Gemini API<br/>JSON estricto + retry de reparación"]
    API --> RL["Rate limit in-memory"]
```

Sin base de datos, autenticación ni pagos.

## Final (producción)

```mermaid
flowchart LR
    U["Usuario"] --> FE["Next.js 16 / React 19<br/>Vercel"]
    FE --> CL["Clerk (auth, opcional)"]
    FE --> API["API Routes<br/>optimize · scan · match · chat<br/>cover-letter · fetch-job · profile<br/>usage · checkout · webhook"]
    API --> G["Gemini<br/>cadena fallback de 4 modelos<br/>+ embeddings 768d"]
    API --> DB[("Neon Postgres + pgvector")]
    API --> ST["Stripe checkout + webhook"]
    SC["GitHub Actions: scraper"] --> DB
    CI["GitHub Actions: CI<br/>lint + tests + build"] --> FE
```

## Arquitectura del desarrollo (multiagente)

```mermaid
flowchart TD
    H["Director humano<br/>aprueba specs, merges, deploy"] --> O["orchestrator"]
    O --> P["planner"]
    O --> IU["implementer-ui"]
    O --> IC["implementer-core"]
    IU --> CR["code-reviewer"]
    IC --> CR
    CR --> V["verifier"]
    O -.riesgo IA.-> AQ["ai-quality-review"]
    O -.riesgo pagos.-> PS["payments-security-review"]
    O -.condicional.-> UX["ux-review / seo-review"]
    V --> CM["committer"] --> RM["release-manager"]
    MCP1["MCP Google Stitch"] -.diseño.-> IU
    MCP2["MCP Chrome DevTools"] -.QA navegador.-> V
```

## Cambios original → final y motivo
| Cambio | Motivo | ADR |
|---|---|---|
| Neon + pgvector | Matching semántico CV↔vacantes y perfiles persistentes | ADR-044 y siguientes |
| Clerk + Stripe | Monetización freemium (5 gratis, 3 planes) | Fase 4 |
| Scraper en GitHub Actions | Catálogo de vacantes reales de Panamá | — |
| Fallback de 4 modelos Gemini | Modelos no disponibles en cuentas nuevas / cuotas | ADR-010 |
| PDF client-side sin `next/dynamic` | `ssr:false` rompía el build de Turbopack | ADR-008 |

## Modo demo de esta copia
Las integraciones son opcionales por variable de entorno: sin `DATABASE_URL`, `CLERK_*` ni `STRIPE_*`, la app funciona solo con Gemini.
