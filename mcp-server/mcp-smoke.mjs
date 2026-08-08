import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const SERVER = path.join(DIR, "index.mjs");

const child = spawn(process.execPath, [SERVER], { stdio: ["pipe", "pipe", "inherit"] });

function sendRaw(obj) {
  return new Promise((resolve, reject) => {
    child.stdin.write(JSON.stringify(obj) + "\n", (err) => (err ? reject(err) : resolve()));
  });
}

function send(obj) {
  return new Promise((resolve, reject) => {
    let buffer = "";
    const onData = (buf) => {
      buffer += buf.toString();
      const nl = buffer.indexOf("\n");
      if (nl === -1) return;
      const line = buffer.slice(0, nl).trim();
      if (!line) return;
      child.stdout.off("data", onData);
      clearTimeout(timer);
      try {
        resolve(JSON.parse(line));
      } catch (err) {
        reject(err);
      }
    };
    const timer = setTimeout(() => {
      child.stdout.off("data", onData);
      reject(new Error("timeout waiting response"));
    }, 5000);
    child.stdout.on("data", onData);
    child.stdin.write(JSON.stringify(obj) + "\n");
  });
}

let failures = 0;
function check(cond, label) {
  if (cond) console.log("  ok:", label);
  else {
    console.error("  FAIL:", label);
    failures++;
  }
}

const init = await send({
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: { protocolVersion: "2024-11-05", capabilities: {} },
});
check(init.result?.serverInfo?.name === "ats-cv-mcp", "initialize handshake");

await sendRaw({ jsonrpc: "2.0", method: "notifications/initialized", params: {} });

const list = await send({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} });
const names = (list.result?.tools || []).map((t) => t.name);
check(
  ["get_profile", "listar_vacantes", "obtener_vacante", "borrador_carta"].every((n) => names.includes(n)),
  "tools/list exposes the 4 tools"
);

const profile = await send({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "get_profile", arguments: {} } });
const parsed = JSON.parse(profile.result?.content?.[0]?.text || "{}");
check(parsed.nombre === "Juan Pérez", "get_profile returns profile");

const vacantes = await send({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "listar_vacantes", arguments: {} } });
const ofertas = JSON.parse(vacantes.result?.content?.[0]?.text || "[]");
check(Array.isArray(ofertas) && ofertas.length > 0, `listar_vacantes returns ${ofertas.length} ofertas`);

const oferta = await send({
  jsonrpc: "2.0",
  id: 5,
  method: "tools/call",
  params: { name: "obtener_vacante", arguments: { slug: ofertas[0].slug } },
});
const detalle = JSON.parse(oferta.result?.content?.[0]?.text || "{}");
check(detalle.titulo === ofertas[0].titulo, "obtener_vacante returns detail");

const carta = await send({
  jsonrpc: "2.0",
  id: 6,
  method: "tools/call",
  params: { name: "borrador_carta", arguments: { empresa: "Nube Corp", puesto: "Backend Engineer" } },
});
const texto = carta.result?.content?.[0]?.text || "";
check(texto.includes("Juan Pérez") && texto.includes("Nube Corp"), "borrador_carta references profile");

const res = await send({ jsonrpc: "2.0", id: 7, method: "resources/read", params: { uri: "ats://perfil" } });
check(res.result?.contents?.[0]?.uri === "ats://perfil", "resources/read ats://perfil");

child.kill();
console.log(failures === 0 ? "\nMCP OK" : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
