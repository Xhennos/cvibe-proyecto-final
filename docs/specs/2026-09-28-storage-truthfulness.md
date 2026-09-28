# 2026-09-28 — Veracidad de guardado y cuenta

## Status

Verified

## User Outcome

La persona entiende qué datos se guardan, cómo se relacionan con su sesión y qué información permanece solo en el navegador, sin asumir sincronización o recuperación que CVibe no ofrece.

## Scope

- `/login`: ajustar metadata y copy para limitar la promesa a créditos y al CV guardado con la cuenta.
- `/guia/[slug]`: retirar la afirmación falsa de que no se almacenan datos personales.
- `/cuenta`: explicar que un perfil sin sesión se identifica con el navegador y que un perfil guardado durante una sesión se asocia a la cuenta; conservar el borrado existente.
- `/tablero`: indicar explícitamente que las postulaciones no se sincronizan con la cuenta ni entre dispositivos.
- No se modifica el esquema de Neon, Clerk, cookies, `localStorage`, endpoints ni reglas de recuperación.

## Real Behavior and Claims

- El CV se guarda automáticamente en `user_profiles` y se conserva como respaldo local en `localStorage` mientras se edita.
- Si hay una sesión Clerk activa al guardar, el perfil queda asociado a ese `user_id`; sin sesión se identifica mediante el UID de la cookie del navegador.
- Los créditos se resuelven con la identidad disponible y las compras pueden asociarse a la cuenta o al correo de compra según el backend actual.
- El Tablero usa `localStorage` del navegador actual y no se sincroniza con Clerk, Neon ni otros dispositivos.
- El CV puede borrarse desde `/cuenta`.

## Non-Goals

- Migrar perfiles anónimos a una cuenta después de iniciar sesión.
- Sincronizar el Tablero entre dispositivos.
- Añadir exportación, importación, cifrado nuevo, consentimiento adicional o una política de privacidad.
- Cambiar beneficios, créditos, autenticación o contratos API.

## Acceptance Criteria

- Login no promete recuperar postulaciones ni "todo" lo preparado; se refiere solo a créditos y al CV guardado con la cuenta.
- Ninguna guía afirma que CVibe no almacena datos personales.
- Cuenta explica con precisión la diferencia entre perfil de navegador y perfil guardado con sesión, y conserva una acción visible para borrar el CV.
- Tablero indica que no se sincroniza con la cuenta ni otros dispositivos.
- Los textos son legibles a 320 px y no introducen capacidades no implementadas.
- No se modifica el comportamiento de inicio de sesión, guardado de CV, borrado, créditos ni Tablero.

## Verification

- `npm run check` correcto: 170 tests y build de 469 páginas.
- Revisión de copy completada en `/login`, Guías, `/cuenta` autenticada/no autenticada y `/tablero`.
- Validación en teléfono físico completada por el usuario: Login con teclado, scroll y tamaños móviles; Cuenta y Tablero con una oferta guardada.
- No requiere cambio de `03-API.md`; actualizar vault, README/contexto si quedan afirmaciones contradictorias.

## Decision Record

ADR-057. No requiere un ADR adicional porque aclara capacidades existentes sin modificar arquitectura ni comportamiento.
