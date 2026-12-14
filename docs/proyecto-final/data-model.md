# Modelo de datos

Postgres (Neon) con extensión `pgvector`. Esquemas definidos en código e idempotentes (`CREATE TABLE IF NOT EXISTS`): `src/lib/creditsDb.ts`, `src/lib/profileDb.ts`, `scripts/embed.mjs`.

```mermaid
erDiagram
    user_credits {
        text uid PK
        int credits
        bool premium_unlocked
        bool permanent_premium
        text premium_source
        text subscription_status
        timestamptz subscription_end_date
        bool has_purchased
        text buyer_email
        text user_id "unique, Clerk"
        timestamptz updated_at
    }
    stripe_events {
        text event_id PK
        text status "processing|processed"
        text claim_token
        timestamptz lease_expires_at
        timestamptz processed_at
    }
    stripe_grants {
        text event_id PK
        text uid
        text product
        text session_id "unique"
        timestamptz created_at
    }
    user_profiles {
        text uid PK
        text source_text
        jsonb profile
        text user_id
        timestamptz updated_at
    }
    ofertas {
        text id PK
        text slug
        text titulo
        text empresa
        text ubicacion
        text resumen
        text_array requisitos
        text_array skills
        text url
        timestamptz actualizada
        vector_768 embedding "índice HNSW coseno"
    }
    user_credits ||--o{ stripe_grants : "recibe (uid)"
    stripe_events ||--o| stripe_grants : "origina (event_id)"
    user_credits ||--o| user_profiles : "mismo uid"
```

## Notas
- `uid` identifica al usuario anónimo (cookie HMAC) o vinculado a Clerk (`user_id`).
- `stripe_events` implementa idempotencia del webhook con lease de 5 min y token de reclamo.
- `ofertas.embedding` usa `gemini-embedding` (768 dimensiones); `/api/match` busca por similitud coseno.
- Catálogo estático también en `data/ofertas.json` para páginas SSG.
