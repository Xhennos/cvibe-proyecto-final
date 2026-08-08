# ATS CV Optimizer — Servidor MCP

Servidor [Model Context Protocol](https://modelcontextprotocol.io/) (transporte **stdio**, sin dependencias) que expone el perfil del usuario y las vacantes activas a clientes de IA locales (Claude Code, opencode, etc.). Útil para redactar cartas de presentación desde el IDE sin salir de la conversación.

## Qué expone

- **Tools**
  - `get_profile` — perfil del usuario (experiencia, habilidades, preferencias) desde `mcp-server/profile.json`.
  - `listar_vacantes` — ofertas activas de `data/ofertas.json` (slug, título, empresa, ubicación).
  - `obtener_vacante(slug)` — detalle completo de una oferta (requisitos, resumen, salario, contrato).
  - `borrador_carta(empresa?, puesto?)` — carta de presentación determinista desde el perfil y la vacante **sin inventar experiencia** (solo skills presentes en el perfil). Si `MCP_GEMINI_API_KEY` está definida, delega en Gemini la redacción y la valida contra el perfil.
- **Recursos** (solo lectura)
  - `ats://perfil` — el JSON del perfil.
  - `ats://vacantes` — el listado de ofertas.

## Cómo ejecutar

```bash
node mcp-server/index.mjs
```

El protocolo MCP stdio lee JSON-RPC por `stdin` y responde por `stdout` (una línea por mensaje). **No escribas logs a stdout** (rompe la sesión); los avisos van a `stderr`.

## Cómo integrarlo

- **Claude Code:** `claude mcp add ats-cv -- node mcp-server/index.mjs`
- **opencode:** añade el servidor al bloque `mcp` de tu `opencode.json` / `~/.config/opencode/opencode.jsonc` con `"type": "stdio"`, `"command": "node", "args": ["mcp-server/index.mjs"]`.
- Cualquier cliente MCP básico: apunta al comando `node mcp-server/index.mjs`.

## Perfil

Rellena `mcp-server/profile.json` con tus datos. El nombre y el correo viven solo en ese archivo local (nunca se envían a ningún servicio salvo que actives `MCP_GEMINI_API_KEY`). Los campos `experiencia`, `habilidades`, `educacion`, `idiomas` y `preferencias` alimentan las cartas.

## Reparto de responsabilidades

- `index.mjs` — transporte JSON-RPC 2.0 + despacho de herramientas/recursos (sin deps).
- `profile.json` — tu perfil (gitignored opcional; si lo subes, que sea anónimo).
- La ruta de `data/ofertas.json` se resuelve relativa a este directorio parent.

## Tests

```bash
npx vitest run mcp-server/__tests__/mcp.test.mjs
```