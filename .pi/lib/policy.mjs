import path from "node:path";
import { promises as fs } from "node:fs";

export const roles = Object.freeze(["orchestrator", "planner", "implementer-ui", "implementer-core", "code-reviewer", "verifier", "committer", "release-manager", "ux-review", "seo-review", "ai-quality-review", "payments-security-review"]);
export const readerTools = Object.freeze(["read"]);
export const writerTools = Object.freeze(["read", "edit", "write"]);
export const contractFields = Object.freeze(["objective", "approvedScope", "exclusivePaths", "readPaths", "preexistingChanges", "dependencies", "acceptanceCriteria", "checks", "budget", "stopCondition", "returnFormat", "timeoutSeconds"]);

export function splitMarkdown(source) {
  if (typeof source !== "string" || source.length > 100000) throw new Error("Invalid role source");
  const match = source.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n([\s\S]+)$/);
  if (!match || !match[2].trim()) throw new Error("Missing frontmatter or body");
  return { header: match[1], body: match[2].trim() };
}

const permissionNames = new Set(["*", "read", "glob", "grep", "list", "skill", "external_directory", "edit", "bash", "task", "webfetch", "websearch", "chrome-devtools*", "stitch*", "mcp*"]);
const metadataNames = new Set(["description", "mode", "model", "color", "steps", "permission"]);

export function validateRole(name, metadata, body) {
  if (!roles.includes(name) || name === "ux-impl") throw new Error("Role not allowed");
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) throw new Error("Invalid metadata");
  for (const key of Object.keys(metadata)) if (!metadataNames.has(key)) throw new Error("Unknown role metadata");
  if (metadata.model !== "openai/gpt-6.1-sol") throw new Error("Unapproved role model");
  if (metadata.mode !== (name === "orchestrator" ? "primary" : "subagent")) throw new Error("Invalid role mode");
  if (typeof metadata.description !== "string" || !metadata.description.trim() || typeof body !== "string" || !body.trim()) throw new Error("Incomplete role");
  if (!metadata.permission || typeof metadata.permission !== "object" || Array.isArray(metadata.permission)) throw new Error("Missing role permissions");
  for (const [key, value] of Object.entries(metadata.permission)) {
    if (!permissionNames.has(key)) throw new Error("Unknown permission translation");
    const values = typeof value === "object" && value !== null && !Array.isArray(value) ? Object.values(value) : [value];
    if (!values.length || values.some((entry) => !["allow", "deny", "ask"].includes(entry))) throw new Error("Unknown permission value");
  }
  return { name, model: "openai-codex/gpt-6.1-sol", body, permissions: metadata.permission, tools: toolsForRole(name) };
}

export function toolsForRole(name) {
  if (!roles.includes(name)) throw new Error("Role not allowed");
  if (["committer", "release-manager", "orchestrator"].includes(name)) return [];
  return [...(name.startsWith("implementer-") ? writerTools : readerTools)];
}

export function validateContract(agent, contract) {
  if (!roles.includes(agent) || agent === "orchestrator") throw new Error("Delegated role not allowed");
  if (!contract || typeof contract !== "object" || Array.isArray(contract)) throw new Error("Missing contract");
  if (Object.keys(contract).some((key) => !contractFields.includes(key))) throw new Error("Unknown contract field");
  for (const key of contractFields) {
    const value = contract[key];
    if (key === "timeoutSeconds") {
      if (!Number.isInteger(value) || value < 1 || value > 300) throw new Error("Invalid timeoutSeconds");
      continue;
    }
    if (["exclusivePaths", "readPaths"].includes(key)) {
      if (!Array.isArray(value) || value.some((entry) => typeof entry !== "string" || !entry.trim() || /[*?\x00\r\n]/.test(entry) || entry.includes(".."))) throw new Error(`Invalid ${key}`);
    } else if (typeof value !== "string" || !value.trim() || value.length > 12000) throw new Error(`Missing or oversized ${key}`);
  }
  if (!contract.readPaths.length) throw new Error("Missing literal read paths");
  if (agent.startsWith("implementer-") && !contract.exclusivePaths.length) throw new Error("Missing exclusive writer paths");
  if (!agent.startsWith("implementer-") && contract.exclusivePaths.length) throw new Error("Reader cannot own write paths");
  if (JSON.stringify(contract).length > 32000) throw new Error("Contract too large");
  return contract;
}

export function delegationBlock(agent) {
  if (!["committer", "release-manager"].includes(agent)) throw new Error("Role is not operationally blocked");
  return `${agent}: ejecución bloqueada. No sustituir por shell/CLI/SDK.`;
}

export function readBlock(tool, input, cwd) {
  if (!["read", "grep", "find", "ls"].includes(tool)) return undefined;
  const raw = input?.path;
  if (typeof raw !== "string" || !raw.trim()) return "Specify an explicit safe path";
  const normalized = raw.replace(/\\/g, "/").toLowerCase();
  if (/(^|\/)(\.env[^/]*|\.git|\.vercel|data|logs|sessions)(\/|$)|auth\.json|models-store\.json|credentials|secrets|id_rsa|id_ed25519|\.(pem|key|p12|pfx)$|(^|\/)(\.npmrc|\.netrc)$/.test(normalized)) return "Sensitive path blocked";
  if (/(^|\/)\.pi\/agent(\/|$)/.test(normalized)) return "Pi personal storage blocked";
  const target = path.resolve(cwd, raw);
  const relative = path.relative(cwd, target);
  const inside = relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
  if (["grep", "find", "ls"].includes(tool) && (!inside || !relative)) return "Broad or external search blocked";
  if (tool === "grep" && (!input.glob || !/\.(ts|tsx|js|mjs|md|json)$/.test(input.glob))) return "Use an explicit safe source glob";
  if (normalized.includes("obsidian vault") && !/\/ats-cv-optimizer\/(00-index|01-contexto)\.md$/.test(normalized)) return "Only initial project memory is allowed";
  return undefined;
}

function permissionMatch(pattern, target) {
  const normalized = pattern.replace(/\\/g, "/").toLowerCase();
  const expression = normalized.split("*").map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*");
  return new RegExp(`^${expression}$`).test(target.toLowerCase().replace(/\\/g, "/"));
}

export async function scopedOperations(cwd, role, contract, io = fs) {
  const root = await io.realpath(cwd);
  const reads = new Set(contract.readPaths.map((file) => path.resolve(cwd, file)));
  const writes = new Set(contract.exclusivePaths.map((file) => path.resolve(cwd, file)));
  let revoked = false;
  const guard = async (file, writing = false) => {
    if (revoked) throw new Error("Scope revoked");
    const absolute = path.resolve(cwd, file);
    if (!(writing ? writes : reads).has(absolute)) throw new Error("Path outside literal contract");
    const relative = path.relative(root, absolute);
    if (readBlock("read", { path: absolute }, root)) throw new Error("Sensitive path");
    if (writing && (path.isAbsolute(relative) || relative.startsWith(".."))) throw new Error("External write denied");
    if (writing && role.permissions.edit && role.permissions.edit !== "allow") throw new Error("Source mutation permission denied");
    if (role.permissions["*"] === "deny" && !(writing ? role.permissions.edit : role.permissions.read)) throw new Error("Source wildcard permission denied");
    const rules = role.permissions.read;
    if (typeof rules === "string" && rules !== "allow") throw new Error("Read permission denied");
    if (rules && typeof rules === "object") for (const [pattern, value] of Object.entries(rules)) {
      if (value !== "allow" && [absolute, relative, path.basename(absolute)].some((target) => permissionMatch(pattern, target))) throw new Error("Source read permission denied");
    }
    if (!writing && (path.isAbsolute(relative) || relative.startsWith(".."))) {
      const external = role.permissions.external_directory;
      if (!external || typeof external !== "object" || !Object.entries(external).some(([pattern, value]) => pattern !== "*" && value === "allow" && permissionMatch(pattern, absolute))) throw new Error("External read denied");
    }
    const parent = path.dirname(absolute);
    if (await io.realpath(parent) !== parent) throw new Error("Symlink parent denied");
    try {
      if ((await io.lstat(absolute)).isSymbolicLink() || await io.realpath(absolute) !== absolute) throw new Error("Symlink file denied");
    } catch (error) {
      if (!writing || error.code !== "ENOENT") throw error;
    }
    if (revoked) throw new Error("Scope revoked");
    return absolute;
  };
  const readFile = async (file) => {
    const target = await guard(file);
    const stat = await io.stat(target);
    if (!stat.isFile() || stat.size > 65536) throw new Error("Read size/type limit");
    return io.readFile(target);
  };
  const writeFile = async (file, content) => {
    if (Buffer.byteLength(content) > 65536) throw new Error("Write size limit");
    return io.writeFile(await guard(file, true), content);
  };
  return { revoke: () => { revoked = true; }, read: { readFile, access: async (file) => { await guard(file); }, detectImageMimeType: async (file) => { await guard(file); return null; } }, edit: { readFile, writeFile, access: async (file) => { await guard(file); await guard(file, true); } }, write: { writeFile, mkdir: async (dir) => { if (!Array.from(writes).some((file) => path.dirname(file) === path.resolve(dir)) || await io.realpath(dir) !== path.resolve(dir)) throw new Error("Directory creation denied"); } } };
}

export function isolatedLoader(systemPrompt, createRuntime) {
  return {
    getExtensions: () => ({ extensions: [], errors: [], runtime: createRuntime() }),
    getSkills: () => ({ skills: [], diagnostics: [] }),
    getPrompts: () => ({ prompts: [], diagnostics: [] }),
    getThemes: () => ({ themes: [], diagnostics: [] }),
    getAgentsFiles: () => ({ agentsFiles: [] }),
    getSystemPrompt: () => systemPrompt,
    getSystemPromptSource: () => undefined,
    getAppendSystemPrompt: () => [],
    getAppendSystemPromptSources: () => [],
    extendResources: () => { throw new Error("Resource extension denied"); },
    reload: async () => {},
  };
}

export function createDispatcher(makeSession, cleanupMilliseconds = 5000) {
  let locked = false;
  let activeCancel;
  let activeDone;
  const dispatch = async function (contract, signal) {
    if (locked) throw new Error("Subagent busy or quiescence unconfirmed");
    if (signal?.aborted) throw new Error("Canceled before session start");
    locked = true;
    let session;
    let timer;
    let unsubscribe;
    let interrupted = false;
    let quiescent = false;
    let rejectStop;
    const stop = new Promise((_, reject) => { rejectStop = reject; });
    const cancel = () => { interrupted = true; rejectStop(new Error("Subagent canceled or timed out")); };
    activeCancel = cancel;
    let complete;
    activeDone = new Promise((resolve) => { complete = resolve; });
    signal?.addEventListener("abort", cancel, { once: true });
    timer = setTimeout(cancel, contract.timeoutSeconds * 1000);
    let creation;
    try {
      creation = Promise.resolve().then(() => makeSession(contract));
      creation.then((created) => { session = created; }, () => {});
      session = await Promise.race([creation, stop]);
      let turns = 0;
      let output = 0;
      let terminal;
      let failedTerminal = false;
      unsubscribe = session.subscribe((event) => {
        if (event.type === "message_start" && event.message?.role === "assistant") {
          terminal = undefined;
          if (++turns > 4) cancel();
        }
        if (event.type === "message_end" && event.message?.role === "assistant") {
          terminal = {
            stopReason: event.message.stopReason,
            text: Array.isArray(event.message.content) ? event.message.content.filter((part) => part.type === "text" && typeof part.text === "string").map((part) => part.text).join("\n") : "",
          };
          if (["error", "aborted", "length"].includes(terminal.stopReason)) failedTerminal = true;
        }
        if (event.type === "message_update") {
          output += event.assistantMessageEvent?.delta?.length ?? 0;
          if (output > 16000) cancel();
        }
      });
      await Promise.race([session.prompt(JSON.stringify(contract)), stop]);
      if (failedTerminal || terminal?.stopReason !== "stop" || !terminal.text.trim()) throw new Error("Subagent terminal result unsuccessful");
      return terminal.text.slice(0, 16000);
    } catch {
      throw new Error("Subagent failed, canceled, timed out or terminal result unsuccessful. Partial modifications may exist; inspect assigned paths. No automatic retry.");
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", cancel);
      unsubscribe?.();
      let cleanupTimer;
      const cleanup = async () => {
        if (!session && creation) { try { session = await creation; } catch { quiescent = true; return; } }
        if (session) { session.revoke?.(); await session.abort(); await session.waitForIdle(); session.dispose(); }
        quiescent = true;
      };
      try {
        await Promise.race([cleanup(), new Promise((_, reject) => { cleanupTimer = setTimeout(() => reject(new Error("Quiescence unconfirmed; lock retained")), cleanupMilliseconds); })]);
      } catch {
        throw new Error("Quiescence unconfirmed; lock retained. Partial modifications may exist; inspect assigned paths. No automatic retry.");
      } finally {
        clearTimeout(cleanupTimer);
        if (quiescent) locked = false;
        if (interrupted && !quiescent) locked = true;
        activeCancel = undefined;
        complete();
      }
    }
  };
  dispatch.shutdown = async () => { activeCancel?.(); await activeDone; };
  return dispatch;
}

export async function dispatchToolResult(dispatch, contract, signal) {
  try {
    const text = await dispatch(contract, signal);
    return { content: [{ type: "text", text }], details: { status: "completed", agent: contract.agent, processesStarted: 0, pilot: "User-authorized model execution; no price guarantee" } };
  } catch {
    return { content: [{ type: "text", text: "Subagent no completado o quiescencia no confirmada. Puede haber modificaciones parciales: inspecciona las rutas asignadas y confirma cleanup/propiedad antes de continuar. Sin reintentos automáticos." }], details: { status: "failed", agent: contract.agent, processesStarted: 0, partialModificationsPossible: true }, isError: true };
  }
}
