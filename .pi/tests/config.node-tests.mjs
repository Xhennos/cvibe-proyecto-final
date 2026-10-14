import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import test from "node:test";
import { contractFields, delegationBlock, readBlock, roles, splitMarkdown, toolsForRole, validateContract, validateRole, createDispatcher, dispatchToolResult, scopedOperations, isolatedLoader } from "../lib/policy.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (file) => readFileSync(path.join(root, file), "utf8");
const metadata = { description: "Synthetic role", mode: "subagent", model: "openai/gpt-6.1-sol", permission: { edit: "deny", task: "deny" } };
const contract = Object.fromEntries(contractFields.map((field) => [field, field === "timeoutSeconds" ? 1 : field === "exclusivePaths" ? [] : field === "readPaths" ? ["src/lib/example.ts"] : "Synthetic approved baseline; finite 30s; return evidence"]));

test("settings select the mapped model and Windows tools without duplicate extension registration", () => {
  const settings = JSON.parse(read(".pi/settings.json"));
  assert.equal(settings.defaultProvider, "openai-codex");
  assert.equal(settings.defaultModel, "gpt-6.1-sol");
  assert.equal(settings.defaultThinkingLevel, "medium");
  assert.deepEqual(settings.defaultTools, ["read", "powershell", "edit", "write", "grep", "find", "ls"]);
  assert.equal(settings.extensions, undefined);
  assert.equal(settings.skills, undefined);
});

test("MCP migration preserves executable, arguments, headers and converted timeout", () => {
  const baseline = JSON.parse(read("opencode.json")).mcp;
  const actual = JSON.parse(read(".pi/mcp.json")).mcpServers;
  assert.equal(actual["chrome-devtools"].command, baseline["chrome-devtools"].command[0]);
  assert.deepEqual(actual["chrome-devtools"].args, baseline["chrome-devtools"].command.slice(1));
  for (const name of Object.keys(actual)) {
    assert.equal(actual[name].timeout, baseline[name].timeout / 1000);
    assert.equal(actual[name].exposure, "deferred");
  }
  assert.equal(actual.stitch.url, baseline.stitch.url);
  assert.equal(actual.stitch.oauth, false);
  assert.equal(actual.stitch.headers["X-Goog-Api-Key"], "${STITCH_API_KEY}");
});

test("prompt bodies and argument placeholders survive conversion", () => {
  for (const name of ["team", "review-app", "commit-reviewed", "release-reviewed"]) {
    const source = splitMarkdown(read(`.opencode/commands/${name}.md`));
    const converted = splitMarkdown(read(`.pi/prompts/${name}.md`));
    assert.ok(converted.body.startsWith(source.body));
    assert.ok(converted.body.includes("$ARGUMENTS"));
    assert.ok(!converted.header.includes("agent:"));
    assert.ok(converted.body.includes("Adaptación Pi"));
  }
});

test("frontmatter is required and CRLF bodies are supported without changing role text", () => {
  assert.equal(splitMarkdown("---\r\nmodel: test\r\n---\r\nBody\r\n").body, "Body");
  assert.throws(() => splitMarkdown("Body only"));
  for (const name of [...roles, "ux-impl"]) assert.ok(splitMarkdown(read(`.opencode/agents/${name}.md`)).body);
});

test("unknown roles, traversal, models, metadata and permissions fail closed", () => {
  assert.equal(validateRole("code-reviewer", metadata, "Synthetic body").model, "openai-codex/gpt-6.1-sol");
  for (const name of ["ux-impl", "../orchestrator", "general", "heavy"]) assert.throws(() => validateRole(name, metadata, "Body"));
  for (const changed of [{ model: "other" }, { mode: "primary" }, { hidden: false }, { permission: { execute: "allow" } }, { permission: { read: "maybe" } }, { permission: undefined }]) assert.throws(() => validateRole("code-reviewer", { ...metadata, ...changed }, "Body"));
});

test("reader capability plans never include shell, mutation, MCP or delegation", () => {
  for (const name of ["planner", "verifier", "code-reviewer", "ux-review", "seo-review", "ai-quality-review", "payments-security-review"]) assert.deepEqual(toolsForRole(name), ["read"]);
  assert.deepEqual(toolsForRole("committer"), []);
  assert.deepEqual(toolsForRole("release-manager"), []);
  assert.deepEqual(toolsForRole("implementer-core"), ["read", "edit", "write"]);
  assert.throws(() => toolsForRole("ux-impl"));
});

test("contracts reject missing fields, arbitrary cwd, broad paths and unowned writer work", () => {
  assert.equal(validateContract("code-reviewer", contract), contract);
  for (const field of contractFields) {
    const incomplete = { ...contract };
    delete incomplete[field];
    assert.throws(() => validateContract("code-reviewer", incomplete));
  }
  assert.throws(() => validateContract("code-reviewer", { ...contract, cwd: "elsewhere" }));
  assert.throws(() => validateContract("implementer-core", contract));
  assert.throws(() => validateContract("code-reviewer", { ...contract, exclusivePaths: ["file.ts"] }));
  for (const literal of ["src/*", "../auth.json", "file\n.ts"]) assert.throws(() => validateContract("code-reviewer", { ...contract, readPaths: [literal] }));
});

test("only publication roles remain explicitly blocked", () => {
  for (const role of ["committer", "release-manager"]) assert.match(delegationBlock(role), /ejecución bloqueada/);
  assert.throws(() => delegationBlock("orchestrator"));
  assert.throws(() => delegationBlock("ux-impl"));
});

test("basic reader guards deny secrets and broad searches while allowing bounded source reads", () => {
  for (const target of [".env.local", ".git/config", ".vercel/project.json", "data/cv.json", "logs/output.txt", "private.key", "auth.json", "models-store.json", "C:/Users/Xhennos/.pi/agent/settings.json"]) assert.ok(readBlock("read", { path: target }, root));
  for (const tool of ["grep", "find", "ls"]) assert.ok(readBlock(tool, { path: "." }, root));
  assert.ok(readBlock("grep", { path: "src/lib" }, root));
  assert.equal(readBlock("grep", { path: "src/lib", glob: "*.ts" }, root), undefined);
  assert.equal(readBlock("read", { path: "src/lib/example.ts" }, root), undefined);
  assert.equal(readBlock("powershell", { command: "synthetic" }, root), undefined);
});

test("installed Pi API static load and guards without session or network", { skip: !process.argv[2] }, async () => {
  const entry = path.resolve(process.argv[2]);
  const require = createRequire(pathToFileURL(entry));
  const { createJiti } = require("jiti");
  const jiti = createJiti(pathToFileURL(entry).href, { fsCache: false, moduleCache: false, alias: { "@earendil-works/pi-coding-agent": entry, typebox: require.resolve("typebox") } });
  const factory = await jiti.import(path.join(root, ".pi/extensions/cvibe.ts"), { default: true });
  const handlers = new Map();
  let tool;
  factory({ on: (name, handler) => handlers.set(name, handler), registerTool: (registered) => { tool = registered; } });
  const result = handlers.get("before_agent_start")({ systemPrompt: "Synthetic baseline" }, { cwd: root });
  assert.ok(result.systemPrompt.includes(splitMarkdown(read(".opencode/agents/orchestrator.md")).body));
  assert.equal(tool.name, "subagent");
  assert.equal(handlers.get("tool_call")({ toolName: "read", input: { path: ".env.local" } }).block, true);
  await assert.rejects(() => tool.execute("synthetic", { agent: "committer", contract }), /Publication roles blocked/);
  const sdk = await import(pathToFileURL(entry).href);
  assert.equal(typeof sdk.createAgentSession, "function");
  assert.equal(typeof sdk.SessionManager.inMemory, "function");
  assert.equal(typeof sdk.SettingsManager.inMemory, "function");
  assert.equal(typeof sdk.ModelRuntime.create, "function");
  const dummy = { readFile: async () => Buffer.from("synthetic"), access: async () => {}, writeFile: async () => {}, mkdir: async () => {} };
  assert.deepEqual([sdk.createReadToolDefinition(root, { operations: dummy }), sdk.createEditToolDefinition(root, { operations: dummy }), sdk.createWriteToolDefinition(root, { operations: dummy })].map((definition) => definition.name), ["read", "edit", "write"]);
  for (const name of roles) {
    const source = read(`.opencode/agents/${name}.md`);
    const parsed = sdk.parseFrontmatter(source);
    validateRole(name, parsed.frontmatter, parsed.body);
  }
  handlers.get("before_agent_start")({ systemPrompt: "Synthetic" }, { cwd: path.dirname(root) });
  assert.equal(handlers.get("tool_call")({ toolName: "read", input: { path: "src/lib/example.ts" } }).block, true);
  await assert.rejects(() => tool.execute("synthetic", { agent: "code-reviewer", contract }));
});

test("isolated SDK resource loader exposes no discovery or inherited tools", () => {
  const loader = isolatedLoader("Synthetic system", () => ({}));
  assert.deepEqual(loader.getExtensions().extensions, []);
  assert.deepEqual(loader.getSkills().skills, []);
  assert.deepEqual(loader.getPrompts().prompts, []);
  assert.deepEqual(loader.getAgentsFiles().agentsFiles, []);
  assert.equal(loader.getSystemPrompt(), "Synthetic system");
  assert.throws(() => loader.extendResources({}));
});

test("scoped operations deny nonliteral paths, sensitive paths, symlinks and revoked writes", async () => {
  const file = path.join(root, "synthetic.ts");
  let symlink = false;
  let writes = 0;
  const io = { realpath: async (target) => symlink && target === path.dirname(file) ? `${target}-other` : target, lstat: async () => ({ isSymbolicLink: () => false }), stat: async () => ({ isFile: () => true, size: 9 }), readFile: async () => Buffer.from("synthetic"), writeFile: async () => { writes++; } };
  const ops = await scopedOperations(root, { permissions: {} }, { readPaths: [file, ".env.local"], exclusivePaths: [file] }, io);
  assert.equal((await ops.read.readFile(file)).toString(), "synthetic");
  await assert.rejects(() => ops.read.readFile(path.join(root, "other.ts")));
  await assert.rejects(() => ops.read.readFile(path.join(root, ".env.local")));
  symlink = true;
  await assert.rejects(() => ops.write.writeFile(file, "change"));
  symlink = false;
  await ops.write.writeFile(file, "change");
  assert.equal(writes, 1);
  ops.revoke();
  await assert.rejects(() => ops.write.writeFile(file, "change"));
  const denied = await scopedOperations(root, { permissions: { read: { "*synthetic*": "deny" } } }, { readPaths: [file], exclusivePaths: [] }, io);
  await assert.rejects(() => denied.read.readFile(file));
});

test("SDK dispatcher starts, returns to parent, enforces one active call and cleans up", async () => {
  let finish;
  let started = 0;
  let listener;
  const cleanup = [];
  const dispatch = createDispatcher(async () => ({ subscribe: (handler) => { listener = handler; return () => {}; }, prompt: async () => { started++; listener({ type: "message_start", message: { role: "assistant" } }); await new Promise((resolve) => { finish = resolve; }); listener({ type: "message_end", message: { role: "assistant", stopReason: "stop", content: [{ type: "text", text: "Synthetic child result" }] } }); }, getLastAssistantText: () => { throw new Error("Text fallback must not be used"); }, revoke: () => { cleanup.push("revoke"); }, abort: async () => { cleanup.push("abort"); }, waitForIdle: async () => { cleanup.push("idle"); }, dispose: () => { cleanup.push("dispose"); } }));
  const running = dispatch(contract);
  await new Promise((resolve) => setImmediate(resolve));
  await assert.rejects(() => dispatch(contract), /busy/);
  finish();
  assert.equal(await running, "Synthetic child result");
  assert.equal(started, 1);
  assert.deepEqual(cleanup, ["revoke", "abort", "idle", "dispose"]);
});

for (const scenario of [
  { name: "error with text", stopReason: "error", text: "Synthetic provider failure" },
  { name: "abort with text", stopReason: "aborted", text: "Synthetic interrupted result" },
  { name: "empty abort after earlier turn", stopReason: "aborted", text: "", earlier: true },
  { name: "length with text", stopReason: "length", text: "Synthetic truncated result" },
  { name: "missing final message after earlier turn", earlier: true },
]) {
  test(`terminal ${scenario.name} never completes and cleans up without retry`, async () => {
    let listener;
    let starts = 0;
    const cleanup = [];
    const dispatch = createDispatcher(async () => ({
      subscribe: (handler) => { listener = handler; return () => {}; },
      prompt: async () => {
        starts++;
        if (scenario.earlier) listener({ type: "message_end", message: { role: "assistant", stopReason: "toolUse", content: [{ type: "text", text: "Earlier synthetic result" }] } });
        listener({ type: "message_start", message: { role: "assistant" } });
        if (scenario.stopReason) listener({ type: "message_end", message: { role: "assistant", stopReason: scenario.stopReason, content: scenario.text ? [{ type: "text", text: scenario.text }] : [] } });
      },
      getLastAssistantText: () => "Earlier synthetic result",
      revoke: () => { cleanup.push("revoke"); },
      abort: async () => { cleanup.push("abort"); },
      waitForIdle: async () => { cleanup.push("idle"); },
      dispose: () => { cleanup.push("dispose"); },
    }));
    await assert.rejects(() => dispatch(contract), /Partial modifications may exist.*No automatic retry/);
    assert.equal(starts, 1);
    assert.deepEqual(cleanup, ["revoke", "abort", "idle", "dispose"]);
    const result = await dispatchToolResult(dispatch, { ...contract, agent: "implementer-core" });
    assert.equal(result.isError, true);
    assert.equal(result.details.status, "failed");
    assert.equal(result.details.partialModificationsPossible, true);
    assert.match(result.content[0].text, /modificaciones parciales/);
    assert.match(result.content[0].text, /Sin reintentos automáticos/);
    assert.ok(!result.content[0].text.includes("Earlier synthetic result"));
    assert.equal(starts, 2);
  });
}

test("normal final message is the only successful tool result", async () => {
  let listener;
  const cleanup = [];
  const dispatch = createDispatcher(async () => ({
    subscribe: (handler) => { listener = handler; return () => {}; },
    prompt: async () => {
      listener({ type: "message_start", message: { role: "assistant" } });
      listener({ type: "message_end", message: { role: "assistant", stopReason: "stop", content: [{ type: "text", text: "Normal synthetic result" }] } });
    },
    revoke: () => { cleanup.push("revoke"); },
    abort: async () => { cleanup.push("abort"); },
    waitForIdle: async () => { cleanup.push("idle"); },
    dispose: () => { cleanup.push("dispose"); },
  }));
  const result = await dispatchToolResult(dispatch, { ...contract, agent: "code-reviewer" });
  assert.equal(result.details.status, "completed");
  assert.equal(result.isError, undefined);
  assert.equal(result.content[0].text, "Normal synthetic result");
  assert.deepEqual(cleanup, ["revoke", "abort", "idle", "dispose"]);
});

test("timeout aborts and waits idle; unconfirmed cleanup retains lock", async () => {
  let disposed = false;
  const session = { subscribe: () => () => {}, prompt: () => new Promise(() => {}), getLastAssistantText: () => "unused", abort: async () => {}, waitForIdle: async () => {}, dispose: () => { disposed = true; } };
  const dispatch = createDispatcher(async () => session, 20);
  await assert.rejects(() => dispatch(contract), /timed out/);
  assert.equal(disposed, true);
  const controller = new AbortController();
  const stuck = createDispatcher(async () => ({ ...session, abort: () => new Promise(() => {}) }), 20);
  const running = stuck(contract, controller.signal);
  await new Promise((resolve) => setImmediate(resolve));
  controller.abort();
  await assert.rejects(() => running, /Quiescence unconfirmed/);
  await assert.rejects(() => stuck(contract), /quiescence unconfirmed/);
});

test("timeoutSeconds must be an explicit finite integer", () => {
  for (const value of [0, 301, 1.5, "30", Infinity]) assert.throws(() => validateContract("code-reviewer", { ...contract, timeoutSeconds: value }));
});

test("parent shutdown cancels a live session and awaits cleanup", async () => {
  let disposed = false;
  const dispatch = createDispatcher(async () => ({ subscribe: () => () => {}, prompt: () => new Promise(() => {}), getLastAssistantText: () => "unused", abort: async () => {}, waitForIdle: async () => {}, dispose: () => { disposed = true; } }));
  const running = dispatch(contract);
  const rejected = assert.rejects(() => running, /canceled/);
  await new Promise((resolve) => setImmediate(resolve));
  await dispatch.shutdown();
  await rejected;
  assert.equal(disposed, true);
});
