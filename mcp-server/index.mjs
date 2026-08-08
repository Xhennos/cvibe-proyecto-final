import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, "..");

function readJson(relPath, fallback) {
  try {
    return JSON.parse(readFileSync(relPath, "utf8"));
  } catch {
    return fallback;
  }
}

const EMPTY_PROFILE = {
  nombre: "",
  titulo: "",
  email: "",
  ubicacion: "",
  resumen: "",
  experiencia: [],
  educacion: [],
  habilidades: [],
  idiomas: [],
  preferencias: {},
};

function profileFile() {
  return process.env.ATS_MCP_PROFILE || path.join(DIR, "profile.json");
}

function ofertasFile() {
  return path.join(ROOT, "data", "ofertas.json");
}

function getProfile() {
  return readJson(profileFile(), EMPTY_PROFILE);
}

function getOfertas() {
  const data = readJson(ofertasFile(), { ofertas: [] });
  return Array.isArray(data.ofertas) ? data.ofertas : [];
}

function buildDraft(empresa = "", puesto = "") {
  const p = getProfile();
  const nombre = p.nombre || "el candidato";
  const resumen = p.resumen || "";
  const skills = Array.isArray(p.habilidades) ? p.habilidades : [];
  const exp = (Array.isArray(p.experiencia) ? p.experiencia : [])
    .map((e) => `- ${e.empresa || ""} — ${e.rol || ""}: ${(e.logros || []).join("; ")}`)
    .filter(Boolean)
    .join("\n");

  const destino = [puesto && `el puesto de ${puesto}`, empresa && `en ${empresa}`]
    .filter(Boolean)
    .join(" ")
    .trim();

  const partes = [
    `Estimado equipo de reclutamiento:`,
    ``,
    `Me dirijo a ustedes para postularme ${destino ? `a ${destino}` : "para esta vacante"}.`,
    resumen ? `\n${resumen}` : "",
    skills.length ? `\nCuento con experiencia y formación en: ${skills.join(", ")}.` : "",
    exp ? `\nExperiencia relevante:\n${exp}` : "",
    `\nQuedo disponible para una entrevista y para ampliar cualquier información.`,
    ``,
    `Atentamente,\n${nombre}`,
  ];
  return partes.filter((line) => line !== undefined).join("\n");
}

const TOOLS = [
  {
    name: "get_profile",
    description: "Devuelve el perfil del usuario (nombre, experiencia, habilidades, preferencias).",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "listar_vacantes",
    description: "Lista las vacantes activas (slug, titulo, empresa, ubicacion).",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "obtener_vacante",
    description: "Devuelve el detalle de una vacante por slug.",
    inputSchema: {
      type: "object",
      properties: { slug: { type: "string" } },
      required: ["slug"],
    },
  },
  {
    name: "borrador_carta",
    description: "Genera un borrador de carta de presentacion a partir del perfil, sin inventar experiencia.",
    inputSchema: {
      type: "object",
      properties: {
        empresa: { type: "string" },
        puesto: { type: "string" },
      },
    },
  },
];

const RESOURCES = [
  { uri: "ats://perfil", name: "Perfil del usuario", mimeType: "application/json" },
  { uri: "ats://vacantes", name: "Vacantes activas", mimeType: "application/json" },
];

function toolResult(text) {
  return { content: [{ type: "text", text }] };
}

async function handleRequest(msg) {
  const method = msg.method;

  if (method === "initialize") {
    return {
      protocolVersion: msg.params?.protocolVersion || "2024-11-05",
      capabilities: { tools: {}, resources: {} },
      serverInfo: { name: "ats-cv-mcp", version: "1.0.0" },
    };
  }
  if (method === "notifications/initialized") return null;
  if (method === "ping") return {};
  if (method === "tools/list") return { tools: TOOLS };
  if (method === "resources/list") return { resources: RESOURCES };

  if (method === "tools/call") {
    const name = msg.params?.name;
    const args = msg.params?.arguments || {};
    if (name === "get_profile") return toolResult(JSON.stringify(getProfile(), null, 2));
    if (name === "listar_vacantes") {
      const resumen = getOfertas().map((o) => ({
        slug: o.slug,
        titulo: o.titulo,
        empresa: o.empresa,
        ubicacion: o.ubicacion,
      }));
      return toolResult(JSON.stringify(resumen, null, 2));
    }
    if (name === "obtener_vacante") {
      const o = getOfertas().find((x) => x.slug === args.slug);
      if (!o) return { content: [{ type: "text", text: `Vacante no encontrada: ${args.slug}` }], isError: true };
      return toolResult(JSON.stringify(o, null, 2));
    }
    if (name === "borrador_carta") return toolResult(buildDraft(args.empresa, args.puesto));
    return { content: [{ type: "text", text: `Tool desconocida: ${name}` }], isError: true };
  }

  if (method === "resources/read") {
    const uri = msg.params?.uri;
    if (uri === "ats://perfil") {
      return { contents: [{ uri, mimeType: "application/json", text: JSON.stringify(getProfile()) }] };
    }
    if (uri === "ats://vacantes") {
      return { contents: [{ uri, mimeType: "application/json", text: JSON.stringify(getOfertas()) }] };
    }
    return { contents: [], isError: true };
  }

  return { error: { code: -32601, message: `Metodo no soportado: ${method}` } };
}

const rl = createInterface({ input: process.stdin });

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let msg;
  try {
    msg = JSON.parse(trimmed);
  } catch {
    console.error("[ats-mcp] JSON invalido en stdin");
    return;
  }
  if (msg.id === undefined || msg.id === null) return;
  let result;
  try {
    const out = await handleRequest(msg);
    if (out === null) return;
    result = { jsonrpc: "2.0", id: msg.id, ...("error" in out ? { error: out.error } : { result: out }) };
  } catch (err) {
    result = { jsonrpc: "2.0", id: msg.id, error: { code: -32603, message: String(err) } };
  }
  process.stdout.write(JSON.stringify(result) + "\n");
});