# Criterios de aceptación

Formato: Dado / Cuando / Entonces. Columna "Evidencia" indica cómo se verifica.

| ID | Criterio | Evidencia |
|---|---|---|
| AC-01 | Dado un CV y una vacante válidos, cuando pulso Optimizar, entonces recibo puntaje 0–100, brechas, changelog y CV adaptado. | Demo + tests de validación JSON |
| AC-02 | Dado que el modelo devuelve JSON malformado, cuando se procesa, entonces se intenta una reparación y, si falla, se responde 502 sin romper la UI. | Tests unitarios `gemini` |
| AC-03 | Dado un CV adaptado, cuando descargo el PDF, entonces no contiene datos que no existan en el CV fuente. | QA de paridad PDF (`scripts/qa`) |
| AC-04 | Dada una URL interna (localhost, 10.x, 192.168.x, ::1), cuando llamo `fetch-job`, entonces responde 400. | Tests SSRF |
| AC-05 | Dado que excedo el límite por IP, cuando llamo la API, entonces recibo 429. | Tests rate limit |
| AC-06 | Dado un usuario sin créditos, cuando optimiza, entonces se le ofrecen planes y no se consume IA. | Tests de créditos |
| AC-07 | Dado un evento de Stripe repetido, cuando llega al webhook, entonces el beneficio se aplica una sola vez. | Tests `stripeDelivery` |
| AC-08 | Dado el modo demo (solo `GEMINI_API_KEY`), cuando ejecuto `pnpm build && pnpm start`, entonces la app arranca y optimiza sin DB, Clerk ni Stripe. | Verificación local |
| AC-09 | Dado un PR a `master`, cuando se abre, entonces CI ejecuta lint + tests + build en Node 20 y 24. | GitHub Actions |
| AC-10 | Dados los logs del servidor, entonces no contienen texto de CV, vacante, correo ni secretos. | Revisión de código + tests |
