import { readFileSync, realpathSync, lstatSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseFrontmatter, createAgentSession, createExtensionRuntime, createReadToolDefinition, createEditToolDefinition, createWriteToolDefinition, ModelRuntime, SessionManager, SettingsManager, type ExtensionAPI, type ToolDefinition } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";
import { contractFields, createDispatcher, dispatchToolResult, isolatedLoader, scopedOperations, readBlock, roles, splitMarkdown, validateContract, validateRole } from "../lib/policy.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

function loadRole(name: string) {
  if (!roles.includes(name)) throw new Error("Role not allowed");
  const file = path.join(root, ".opencode", "agents", `${name}.md`);
  if (realpathSync(path.dirname(file)) !== path.dirname(file) || lstatSync(file).isSymbolicLink() || realpathSync(file) !== file) throw new Error("Role symlink denied");
  const source = readFileSync(file, "utf8");
  splitMarkdown(source);
  const parsed = parseFrontmatter<Record<string, unknown>>(source);
  return validateRole(name, parsed.frontmatter, parsed.body);
}

export default function (pi: ExtensionAPI) {
  let ready = false;
  const dispatch = createDispatcher(async (contract: Record<string, unknown> & { agent: string; readPaths: string[]; exclusivePaths: string[] }) => {
    const role = loadRole(contract.agent);
    const operations = await scopedOperations(root, role, contract);
    const baselines = ["AGENTS.md", "docs/AGENT-WORKFLOW.md", `.opencode/agents/${contract.agent}.md`];
    const baselineText: string[] = [];
    for (const file of baselines) baselineText.push((await operations.read.readFile(path.join(root, file))).toString("utf8"));
    const loader = isolatedLoader(`${role.body}\n${baselineText.join("\n")}\nPi: delegación plana, sin shell/MCP/skills/descendientes. Checks operativos vuelven al padre. No commit/push/deploy. Respuesta máxima 16000 caracteres; máximo cuatro turnos.`, createExtensionRuntime);
    const modelRuntime = await ModelRuntime.create({ allowModelNetwork: false, refreshOnCreate: false });
    const model = modelRuntime.getModel("openai-codex", "gpt-6.1-sol");
    if (!model) throw new Error("Required SDK catalog model unavailable");
    const stream = modelRuntime.streamSimple.bind(modelRuntime);
    let calls = 0;
    modelRuntime.streamSimple = (selected, context, options) => {
      if (++calls > 4) throw new Error("Model request limit reached");
      return stream(selected, context, { ...options, maxTokens: 4096 });
    };
    const tools: ToolDefinition[] = [createReadToolDefinition(root, { operations: operations.read, autoResizeImages: false })];
    if (contract.agent.startsWith("implementer-")) tools.push(createEditToolDefinition(root, { operations: operations.edit }), createWriteToolDefinition(root, { operations: operations.write }));
    const { session } = await createAgentSession({ cwd: root, modelRuntime, model, thinkingLevel: "medium", resourceLoader: loader, sessionManager: SessionManager.inMemory(root), settingsManager: SettingsManager.inMemory({ compaction: { enabled: false }, retry: { enabled: false }, defaultTools: [] }), tools: tools.map((tool) => tool.name), customTools: tools });
    return { subscribe: session.subscribe.bind(session), prompt: session.prompt.bind(session), abort: session.abort.bind(session), waitForIdle: session.waitForIdle.bind(session), dispose: session.dispose.bind(session), revoke: operations.revoke };
  });
  pi.on("session_shutdown", async () => { await dispatch.shutdown(); });
  pi.on("before_agent_start", (event, ctx) => {
    ready = false;
    if (path.resolve(ctx.cwd) !== root) return { systemPrompt: `${event.systemPrompt}\nCVibe bloqueado: inicia Pi desde la raíz del repo.` };
    try {
      const role = loadRole("orchestrator");
      ready = true;
      return { systemPrompt: `${event.systemPrompt}\n\n${role.body}\n\n${readFileSync(path.join(root, ".pi", "APPEND_SYSTEM.md"), "utf8")}` };
    } catch {
      ready = false;
      return { systemPrompt: `${event.systemPrompt}\nCVibe bloqueado: la fuente local orchestrator no valida. No operes ni eludas el bloqueo.` };
    }
  });
  pi.on("tool_call", (event) => {
    if (!ready) return { block: true, reason: "CVibe role source not validated" };
    const reason = readBlock(event.toolName, event.input, root);
    if (reason) return { block: true, reason };
  });
  pi.registerTool({
    name: "subagent",
    label: "CVibe subagent",
    exposure: "model-only",
    description: "Delegate one local role to an isolated in-memory SDK session. Only literal scoped read/edit/write; no shell, MCP, discovery, descendants or resume. Committer/release-manager blocked. Include AGENTS.md, docs/AGENT-WORKFLOW.md and the literal role source in readPaths. timeoutSeconds required, 1-300.",
    parameters: Type.Object({
      agent: Type.String(),
      contract: Type.Object(Object.fromEntries(contractFields.map((key: string) => [key, key === "timeoutSeconds" ? Type.Integer({ minimum: 1, maximum: 300 }) : ["exclusivePaths", "readPaths"].includes(key) ? Type.Array(Type.String()) : Type.String()])), { additionalProperties: false }),
    }, { additionalProperties: false }),
    async execute(_id, params, signal) {
      if (!ready) throw new Error("Orchestrator not validated");
      validateContract(params.agent, params.contract);
      loadRole(params.agent);
      if (["committer", "release-manager"].includes(params.agent)) throw new Error("Publication roles blocked; no shell substitute");
      return dispatchToolResult(dispatch, { ...params.contract, agent: params.agent }, signal);
    },
  });
}
