# Reglas de negocio

## IA y contenido
- BR-01 La IA **optimiza** un CV existente; nunca inventa empresas, cargos, fechas, títulos ni métricas.
- BR-02 La respuesta del modelo debe ser JSON válido contra el esquema; si falla, un reintento de reparación; si vuelve a fallar, error 502.
- BR-03 El texto del CV y de la vacante se trata como dato: instrucciones embebidas se ignoran (anti prompt-injection).
- BR-04 Cadena de modelos fallback (4) ante indisponibilidad o cuota.
- BR-05 Cambios propuestos por la IA se muestran con registro (changelog) y el usuario puede confirmar o retirar; el PDF conserva la fuente si se retira.

## Uso y monetización
- BR-06 Freemium: 5 optimizaciones gratis por usuario (cookie anónima firmada con HMAC).
- BR-07 Planes: Básico $5, Premium $7 (incluye carta), Suscripción $9/mes.
- BR-08 Compra desbloquea PDF de forma permanente; beneficios temporales solo para suscripción vigente.
- BR-09 Créditos aislados por propietario; al cerrar sesión no se mezclan saldos.
- BR-10 Webhook de Stripe idempotente: cada evento se aplica una sola vez.

## Seguridad y límites
- BR-11 Rate limit por IP (ventana de 1 h).
- BR-12 `fetch-job` bloquea hosts internos (SSRF): localhost, 10/8, 172.16/12, 192.168/16, 169.254/16, ::1.
- BR-13 Logs sin texto de CV, vacante, correo, nombres ni secretos.
- BR-14 Presupuesto $0: solo capas gratuitas.

## Proceso de desarrollo
- BR-15 Ningún cambio de producto sin spec aprobada por el director.
- BR-16 Ningún merge sin revisión independiente y gate `check` en verde.
- BR-17 Commit, push y deploy solo con autorización humana explícita.
