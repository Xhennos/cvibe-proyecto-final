# Outcome

## Problema
Los sistemas ATS filtran CVs por coincidencia de palabras clave y estructura. Un candidato que envía el mismo CV a todas las vacantes queda descartado sin que un humano lo lea; adaptarlo manualmente por oferta toma horas.

## Usuario objetivo
Profesionales y estudiantes (foco inicial: Panamá y perfiles técnicos) que postulan a varias vacantes.

## Resultado esperado
En menos de un minuto, el usuario obtiene para una vacante concreta:
1. Puntaje de afinidad ATS (0–100) y brechas de habilidades.
2. CV reescrito para esa oferta **sin inventar experiencia**, con registro de cambios.
3. PDF descargable compatible con ATS.
4. Opcional: carta de presentación y vacantes reales recomendadas por similitud semántica.

## Métricas de éxito
- Respuesta de `/api/optimize` válida contra el esquema JSON (100% de respuestas validadas/normalizadas).
- Cero datos inventados en el PDF (QA de paridad CV fuente vs CV adaptado).
- Gate `check` en verde antes de cada merge.
- Costo de infraestructura: $0 (capas gratuitas).

## Fuera de alcance
Crear CVs desde cero, postular automáticamente, IA local.
