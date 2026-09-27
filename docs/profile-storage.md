# Profile storage failure states

`GET /api/profile` returns `200 { "exists": false }` only after a successful storage query with no profile. A failed database initialization or read returns `503 { "error": "No se pudo cargar tu perfil" }`.

The client must check the HTTP status before interpreting the body. Home confirms a save only after a successful POST response, exposes errors and allows retries. Account distinguishes failed loading from an empty profile. Local browser storage does not prove that the server saved a profile.

Regression coverage: `src/lib/__tests__/profileDb.test.ts` verifies that a storage initialization failure rejects the read and allows a subsequent initialization retry.
