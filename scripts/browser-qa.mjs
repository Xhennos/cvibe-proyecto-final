import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { access, mkdtemp, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { basename, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { checkDocumentText, jobText, matchesJsonBody, matrixError, matrixMessages, matrixResponse, normalizedText, optimizeResponse, sourceCv } from './browser-qa.fixture.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const fail = (code) => new Error(code);
const fixtures = {
  '/api/profile': { exists: false },
  '/api/usage': { remaining: 5, paidCredits: 0, subscribed: false, pdf_unlocked: false, cover_letter_unlocked: false, purchasable: false },
};

export function parseOptions(args) {
  const options = { port: 3117, timeoutMs: 90000, chrome: undefined, help: false, scenario: 'smoke' };
  for (let i = 0; i < args.length; i++) {
    const key = args[i];
    if (key === '--help') { options.help = true; continue; }
    if (!['--port', '--timeout-ms', '--chrome', '--scenario'].includes(key) || !args[i + 1]) throw fail('INVALID_OPTIONS');
    const value = args[++i];
    if (key === '--scenario') options.scenario = value;
    else if (key === '--chrome') options.chrome = resolve(value);
    else if (key === '--port') options.port = Number(value);
    else options.timeoutMs = Number(value);
  }
  if (!Number.isInteger(options.port) || options.port < 1024 || options.port > 65535) throw fail('INVALID_PORT');
  if (!['smoke', 'delivery', 'matrix'].includes(options.scenario)) throw fail('INVALID_SCENARIO');
  if (options.scenario==='matrix' && !args.includes('--timeout-ms')) options.timeoutMs=180000;
  if (!Number.isInteger(options.timeoutMs) || options.timeoutMs < 20000 || options.timeoutMs > (options.scenario==='matrix' ? 180000 : 90000)) throw fail('INVALID_TIMEOUT');
  return options;
}

export function sandboxPolicy(scenario) {
  return `sandbox allow-scripts allow-same-origin${scenario === 'delivery' ? ' allow-downloads' : ''}; frame-src 'none'; worker-src 'none'; object-src 'none'`;
}

export function createDeliveryPolicy(origin) {
  const counts = { profileGet: 0, usageGet: 0, profilePost: 0, optimizePost: 0, invalidApi: 0 };
  const policy = (request) => {
    let url;
    try { url = new URL(request.url); } catch { return { action: 'deny' }; }
    if (url.origin !== origin || url.username || url.password) return { action: 'deny' };
    let path;
    try { path = decodeURIComponent(url.pathname); } catch { return { action: 'deny' }; }
    if (!path.startsWith('/api/')) return networkPolicy(request.url, request.method, origin);
    const invalid = () => { counts.invalidApi++; return { action: 'deny' }; };
    if (url.search || url.hash || url.pathname !== path) return invalid();
    if (request.method === 'GET' && !request.postData && !request.hasPostData) {
      if (path === '/api/profile') {
        counts.profileGet++;
        return { action: 'fixture', body: counts.profilePost ? { exists: true, sourceText: sourceCv } : { exists: false } };
      }
      if (path === '/api/usage') {
        counts.usageGet++;
        return { action: 'fixture', body: { ...fixtures[path], remaining: counts.optimizePost ? 4 : 5 } };
      }
    }
    const contentTypes = Object.entries(request.headers ?? {}).filter(([key]) => key.toLowerCase() === 'content-type');
    if (request.method !== 'POST' || contentTypes.length !== 1 || contentTypes[0][1] !== 'application/json') return invalid();
    if (path === '/api/profile' && counts.profilePost === 0 && matchesJsonBody(request.postData, { source_text: sourceCv })) {
      counts.profilePost++;
      return { action: 'fixture', body: { ok: true } };
    }
    if (path === '/api/optimize' && counts.profilePost === 1 && counts.optimizePost === 0 && matchesJsonBody(request.postData, { user_cv_text: sourceCv, job_description_text: jobText })) {
      counts.optimizePost++;
      return { action: 'fixture', body: optimizeResponse() };
    }
    return invalid();
  };
  return { policy, counts };
}

export const matrixCases = Object.freeze([320, 390, 1440].flatMap(width => ['light', 'dark'].map(theme => Object.freeze({ id: `${width}-${theme}`, width, height: 900, theme }))));

export function createMatrixPolicy(origin) {
  const counts = { profileGet: 0, usageGet: 0, profilePost: 0, optimizePost: 0, invalidApi: 0 };
  const variants = ['error', 'tailored', 'no-changes'];
  let armed;
  const state = { counts, arm: (variant) => {
    if (armed || variants[counts.optimizePost] !== variant) throw fail('MATRIX_MOCK_ORDER');
    armed = variant;
  } };
  state.policy = request => {
    let url;
    try { url = new URL(request.url); } catch { return { action: 'deny' }; }
    if (url.origin !== origin || url.username || url.password) return { action: 'deny' };
    let path;
    try { path = decodeURIComponent(url.pathname); } catch { return { action: 'deny' }; }
    if (!path.startsWith('/api/')) return networkPolicy(request.url, request.method, origin);
    const invalid = () => { counts.invalidApi++; return { action: 'deny' }; };
    if (url.search || url.hash || url.pathname !== path) return invalid();
    if (request.method === 'GET' && !request.postData && !request.hasPostData) {
      if (path === '/api/profile' && counts.profileGet === 0 && counts.optimizePost === 0) {
        counts.profileGet++;
        return { action: 'fixture', body: { exists: false } };
      }
      const expectedUsage = counts.optimizePost < 2 ? 1 : counts.optimizePost;
      if (path === '/api/usage' && counts.usageGet < expectedUsage) {
        counts.usageGet++;
        return { action: 'fixture', body: { ...fixtures[path], remaining: counts.optimizePost < 2 ? 5 : 6 - counts.optimizePost } };
      }
      return invalid();
    }
    const types = Object.entries(request.headers ?? {}).filter(([key]) => key.toLowerCase() === 'content-type');
    if (request.method !== 'POST' || types.length !== 1 || types[0][1] !== 'application/json') return invalid();
    if (path === '/api/profile' && counts.profileGet === 1 && counts.usageGet === 1 && counts.profilePost === 0 && counts.optimizePost === 0 && matchesJsonBody(request.postData, { source_text: sourceCv })) {
      counts.profilePost++;
      return { action: 'fixture', body: { ok: true } };
    }
    if (path === '/api/optimize' && armed && counts.profilePost === 1 && matchesJsonBody(request.postData, { user_cv_text: sourceCv, job_description_text: jobText })) {
      const response = matrixResponse(armed);
      armed = undefined;
      counts.optimizePost++;
      return response;
    }
    return invalid();
  };
  return state;
}

export function createDownloadGuard(origin) {
  const state = { armed: null, downloads: [], violation: false };
  state.arm = (label, frameId) => {
    if (state.armed || typeof frameId !== 'string' || !frameId || !['pending', 'applied', 'removed'].includes(label) || state.downloads.some((item) => item.label === label)) throw fail('UNSAFE_DOWNLOAD_ARM');
    state.armed = { label, frameId };
  };
  state.handle = (event) => {
    if (event.method === 'Browser.downloadWillBegin') {
      const { guid, url, suggestedFilename, frameId } = event.params;
      if (!state.armed || !/^[a-zA-Z0-9-]{1,80}$/.test(guid) || url.slice(0, origin.length + 6) !== `blob:${origin}/` || frameId !== state.armed.frameId || suggestedFilename !== 'cv-optimizado.pdf' || state.downloads.some((item) => item.guid === guid)) {
        state.violation = true;
        return;
      }
      state.downloads.push({ guid, label: state.armed.label, completed: false });
      state.armed = null;
    } else if (event.method === 'Browser.downloadProgress') {
      const item = state.downloads.find((download) => download.guid === event.params.guid);
      if (!item || event.params.state === 'canceled' || !['inProgress', 'completed'].includes(event.params.state)) state.violation = true;
      else if (event.params.state === 'completed') item.completed = true;
    }
  };
  return state;
}

export function remaining(deadline, maximum, now = Date.now()) {
  const ms = Math.min(maximum, deadline - now);
  if (ms <= 0) throw fail('DEADLINE');
  return ms;
}

export function networkPolicy(rawUrl, method, origin) {
  let url;
  try { url = new URL(rawUrl); } catch { return { action: 'deny' }; }
  if (url.origin !== origin || url.username || url.password || method !== 'GET') return { action: 'deny' };
  let path;
  try { path = decodeURIComponent(url.pathname); } catch { return { action: 'deny' }; }
  if (Object.hasOwn(fixtures, path) && !url.search) return { action: 'fixture', body: fixtures[path] };
  if (path === '/' && !url.search) return { action: 'allow' };
  if (path.startsWith('/_next/static/') && !path.includes('..') && !path.includes('\\')) return { action: 'allow' };
  if (['/favicon.ico', '/icon.svg', '/logo.svg'].includes(path) && !url.search) return { action: 'allow' };
  return { action: 'deny' };
}

export function selectPage(targets) {
  const pages = targets.filter((target) => target.type === 'page');
  if (pages.length !== 1 || pages[0].url !== 'about:blank' || !pages[0].targetId) throw fail('UNSAFE_TARGETS');
  return pages[0].targetId;
}

export function targetSummary(target) {
  const types = ['page', 'browser_ui', 'background_page', 'browser', 'tab', 'iframe', 'worker', 'shared_worker', 'service_worker'];
  let scheme = 'unknown';
  try {
    const protocol = new URL(target.url).protocol.slice(0, -1);
    scheme = ['about', 'chrome', 'chrome-internal', 'chrome-extension', 'http', 'https', 'file', 'blob', 'data', 'ws', 'wss'].includes(protocol) ? protocol : 'other';
  } catch { }
  return { type: types.includes(target.type) ? target.type : 'unknown', scheme };
}

export function isBrowserInfrastructure(target) {
  return target.type === 'browser_ui' && targetSummary(target).scheme === 'chrome';
}

export function validateBaseline(targets) {
  if (!Array.isArray(targets) || targets.length > 64 || targets.some((target) => !target.targetId || !(target.type === 'page' && target.url === 'about:blank') && !isBrowserInfrastructure(target))) throw fail('UNSAFE_BASELINE');
  let primaryTargetId;
  try { primaryTargetId = selectPage(targets); } catch { throw fail('UNSAFE_BASELINE'); }
  return { primaryTargetId, infrastructureIds: targets.filter(isBrowserInfrastructure).map((target) => target.targetId) };
}

export function observeSignals(emitter, onInterrupt = () => {}) {
  const state = { interrupted: false };
  const interrupt = () => { state.interrupted = true; onInterrupt(); };
  emitter.on('SIGINT', interrupt);
  emitter.on('SIGTERM', interrupt);
  state.dispose = () => {
    emitter.removeListener('SIGINT', interrupt);
    emitter.removeListener('SIGTERM', interrupt);
  };
  return state;
}

export function finalizeReport(report, { interrupted, targetViolation, deadline, now = Date.now() }) {
  if (interrupted) report.interrupted = true;
  if (targetViolation) report.targetViolation = true;
  if (now > deadline) report.deadlineExceeded = true;
  const cleanupFailed = Object.values(report.cleanup).some((value) => !value);
  if (cleanupFailed || targetViolation || interrupted || now > deadline) {
    report.status = 'FAIL';
    report.failure = cleanupFailed ? 'CLEANUP_FAILED' : targetViolation ? 'EXTRA_TARGET_BLOCKED' : interrupted ? 'INTERRUPTED' : 'GLOBAL_DEADLINE_EXCEEDED';
  }
}

const autoAttach = { autoAttach: true, waitForDebuggerOnStart: true, flatten: true, filter: [{ type: 'browser', exclude: true }, { type: 'tab', exclude: true }, { type: 'browser_ui', exclude: true }, {}] };

export function createTargetGuard(cdp, primaryTargetId, infrastructureIds = []) {
  const guard = { primarySession: undefined, violation: false, blocked: 0, details: [] };
  const recordBlocked = (targetInfo, waitingForDebugger) => {
    guard.violation = true;
    guard.blocked++;
    if (guard.details.length < 20) guard.details.push({ ...targetSummary(targetInfo), waitingForDebugger: waitingForDebugger === true });
  };
  guard.handle = async (event) => {
    if (['Target.targetCreated', 'Target.targetInfoChanged'].includes(event.method)) {
      const { targetInfo } = event.params;
      if (targetInfo.type !== 'browser_ui') return;
      if (infrastructureIds.includes(targetInfo.targetId) && isBrowserInfrastructure(targetInfo)) return;
      recordBlocked(targetInfo, false);
      const closed = await cdp.send('Target.closeTarget', { targetId: targetInfo.targetId });
      if (!closed.success) throw fail('EXTRA_TARGET_CLOSE_FAILED');
      return;
    }
    if (event.method !== 'Target.attachedToTarget') return;
    const { sessionId, targetInfo } = event.params;
    if (targetInfo.targetId === primaryTargetId && targetInfo.type === 'page' && !guard.primarySession) {
      guard.primarySession = sessionId;
      return;
    }
    recordBlocked(targetInfo, event.params.waitingForDebugger);
    await cdp.send('Fetch.enable', { patterns: [{ urlPattern: '*', requestStage: 'Request' }] }, sessionId);
    const closed = await cdp.send('Target.closeTarget', { targetId: targetInfo.targetId });
    if (!closed.success) throw fail('EXTRA_TARGET_CLOSE_FAILED');
  };
  guard.enableChildren = () => cdp.send('Target.setAutoAttach', autoAttach, guard.primarySession);
  return guard;
}

export function validateEndpoint(portText, pathText) {
  const port = Number(portText);
  if (!Number.isInteger(port) || port < 1 || port > 65535 || !/^\/devtools\/browser\/[a-zA-Z0-9-]+$/.test(pathText)) throw fail('INVALID_CDP_ENDPOINT');
  return { port, url: `ws://127.0.0.1:${port}${pathText}` };
}

export function validateListeners(output, port, pid) {
  const listeners = output.split(/\r?\n/).map((line) => line.trim().split(/\s+/)).filter((fields) => fields[0] === 'TCP' && fields[3] === 'LISTENING' && fields[1].endsWith(`:${port}`));
  if (!listeners.length || listeners.some((fields) => !['127.0.0.1', '[::1]'].includes(fields[1].slice(0, -(String(port).length + 1))) || Number(fields[4]) !== pid)) throw fail('UNSAFE_LISTENER');
  return true;
}

async function assertOwnedListener(port, state, deadline) {
  const output = await new Promise((resolvePromise, reject) => {
    const child = spawn('netstat.exe', ['-ano'], { stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
    let text = '';
    const timer = setTimeout(() => { child.kill(); reject(fail('LISTENER_CHECK_TIMEOUT')); }, remaining(deadline, 1500));
    child.stdout.on('data', (chunk) => {
      text += chunk.toString();
      if (text.length > 2000000) { child.kill(); clearTimeout(timer); reject(fail('LISTENER_CHECK_LIMIT')); }
    });
    child.once('error', () => { clearTimeout(timer); reject(fail('LISTENER_CHECK_FAILED')); });
    child.once('exit', (code) => {
      clearTimeout(timer);
      if (code === 0) resolvePromise(text);
      else reject(fail('LISTENER_CHECK_FAILED'));
    });
  });
  if (state.exited) throw fail('OWN_PID_EXITED');
  validateListeners(output, port, state.child.pid);
}

export async function assertPortFree(port, deadline) {
  for (const host of ['127.0.0.1', '::1']) {
    await new Promise((resolvePromise, reject) => {
      const server = createServer();
      const timer = setTimeout(() => { server.close(); reject(fail('PORT_CHECK_TIMEOUT')); }, remaining(deadline, 1000));
      server.once('error', () => { clearTimeout(timer); reject(fail('PORT_NOT_FREE')); });
      server.listen({ port, host, ipv6Only: true, exclusive: true }, () => {
        server.close((error) => {
          clearTimeout(timer);
          if (error) reject(fail('PORT_CHECK_FAILED'));
          else resolvePromise();
        });
      });
    });
  }
}

function launch(executable, args, cwd) {
  const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1' };
  delete env.NODE_OPTIONS;
  const child = spawn(executable, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: false });
  const state = { child, exited: false, error: false, ready: false };
  child.once('error', () => { state.error = true; state.exited = true; });
  child.once('exit', () => { state.exited = true; });
  for (const stream of [child.stdout, child.stderr]) stream.on('data', (chunk) => {
    if (chunk.toString().includes('Ready in')) state.ready = true;
  });
  return state;
}

export async function completeOwnedStop(state, killCode, deadline) {
  for (let i = 0; i < 20 && !state.exited; i++) await delay(50, undefined, { signal: AbortSignal.timeout(remaining(deadline, 1000)) });
  if (!state.exited) throw fail(killCode === 0 ? 'OWN_PID_STILL_RUNNING' : 'CLEANUP_KILL_FAILED');
}

async function stopOwned(state, deadline) {
  if (!state || state.exited) return;
  if (!state.child.pid) throw fail('MISSING_OWN_PID');
  if (process.platform !== 'win32') throw fail('WINDOWS_REQUIRED');
  const killCode = await new Promise((resolvePromise, reject) => {
    const killer = spawn('taskkill.exe', ['/PID', String(state.child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
    const timer = setTimeout(() => { killer.kill(); reject(fail('CLEANUP_TIMEOUT')); }, remaining(deadline, 4000));
    killer.once('error', () => { clearTimeout(timer); reject(fail('CLEANUP_KILL_FAILED')); });
    killer.once('exit', (code) => {
      clearTimeout(timer);
      resolvePromise(code);
    });
  });
  await completeOwnedStop(state, killCode, deadline);
}

async function readiness(origin, state, deadline, report) {
  const end = Math.min(deadline, Date.now() + 15000);
  for (let attempt = 1; attempt <= 3; attempt++) {
    if (state.exited) throw fail('NEXT_EXITED');
    report.probes = attempt;
    try {
      const response = await fetch(origin, { redirect: 'manual', signal: AbortSignal.timeout(remaining(end, 4000)) });
      await response.body?.cancel();
      if (response.status === 200) { report.httpStatus = 200; return; }
    } catch { if (Date.now() >= end) throw fail('HTTP_READINESS_TIMEOUT'); }
    if (attempt < 3) await delay(500, undefined, { signal: AbortSignal.timeout(remaining(end, 600)) });
  }
  throw fail('HTTP_NOT_READY');
}

const diagnosticMethods=new Set(['Runtime.evaluate','Runtime.runIfWaitingForDebugger','Page.navigate','Page.captureScreenshot','Page.bringToFront','Page.getFrameTree','Page.enable','Page.addScriptToEvaluateOnNewDocument','Input.insertText','Input.dispatchKeyEvent','Input.dispatchMouseEvent','Target.setDiscoverTargets','Target.getTargets','Target.setAutoAttach','Target.closeTarget','Storage.clearDataForOrigin','Emulation.setDeviceMetricsOverride','Emulation.setEmulatedMedia','Browser.close','Browser.setDownloadBehavior','Fetch.enable','Fetch.continueResponse','Fetch.continueRequest','Fetch.failRequest','Fetch.fulfillRequest','Network.enable','Network.setBypassServiceWorker','Network.setBlockedURLs']);
const diagnosticSteps=new Set(['setup','case-setup','keyboard-seek','focused','unfocused','restored','keyboard-activation','state-loading','state-error','state-pending','state-applied','state-removed','state-no-changes','cleanup']);

export function cdpTimeoutCode({ now,workDeadline,globalDeadline=Infinity,localDeadline=Infinity,localKind,deadlineKind='work' }) {
  if (now>=globalDeadline) return 'GLOBAL_DEADLINE_EXCEEDED';
  if (now>=workDeadline) return deadlineKind==='work' ? 'WORK_DEADLINE_EXCEEDED' : 'CLEANUP_CDP_DEADLINE_EXCEEDED';
  if (localKind==='focus-settle' && now>=localDeadline) return 'FOCUS_SETTLE_TIMEOUT';
  return 'CDP_TIMEOUT';
}

export class Cdp {
  constructor(socket, deadline, globalDeadline=Infinity) {
    this.socket = socket;
    this.deadline = deadline;
    this.globalDeadline=globalDeadline;
    this.deadlineKind='work';
    this.context={ case:null,step:'setup',target:null };
    this.diagnostics={ commands:{},failures:[],failureLimit:64,focusProbes:{ count:0,settled:0,inconclusive:0,samples:0,totalDurationMs:0 } };
    this.nextId = 0;
    this.pending = new Map();
    this.onEvent = () => {};
    this.fault = false;
    socket.addEventListener('message', (event) => {
      if (typeof event.data !== 'string' || event.data.length > 16000000) { this.fault = true; socket.close(); return; }
      let message;
      try { message = JSON.parse(event.data); } catch { this.fault = true; return; }
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        clearTimeout(pending.timer);
        this.pending.delete(message.id);
        if (message.error) {
          const code=pending.localTimeout && message.error.code===-32000 && /^(Execution was terminated|Script execution timed out)\.?$/.test(message.error.message ?? '') ? 'FOCUS_SETTLE_TIMEOUT' : 'CDP_COMMAND_FAILED';
          pending.finish(code);
          pending.reject(fail(code));
        } else { pending.finish('COMPLETED'); pending.resolve(message.result); }
      } else this.onEvent(message);
    });
    const closed = () => {
      for (const pending of this.pending.values()) { clearTimeout(pending.timer); pending.finish('CDP_CLOSED'); pending.reject(fail('CDP_CLOSED')); }
      this.pending.clear();
    };
    socket.addEventListener('close', closed);
    socket.addEventListener('error', closed);
  }

  setContext(context) {
    this.context={ case:matrixCases.some(row => row.id===context.case) ? context.case : null,
      step:diagnosticSteps.has(context.step) ? context.step : 'setup',target:['cv-input','job-input','optimize','confirm','remove'].includes(context.target) ? context.target : null };
  }

  static async open(url, deadline, globalDeadline) {
    const socket = new WebSocket(url);
    await new Promise((resolvePromise, reject) => {
      const timer = setTimeout(() => { socket.close(); reject(fail('CDP_CONNECT_TIMEOUT')); }, remaining(deadline, 4000));
      socket.addEventListener('open', () => { clearTimeout(timer); resolvePromise(); }, { once: true });
      socket.addEventListener('error', () => { clearTimeout(timer); reject(fail('CDP_CONNECT_FAILED')); }, { once: true });
    });
    return new Cdp(socket, deadline,globalDeadline);
  }

  send(method, params = {}, sessionId, operation = {}) {
    if (this.fault || this.socket.readyState !== WebSocket.OPEN) return Promise.reject(fail('CDP_UNAVAILABLE'));
    const id = ++this.nextId;
    return new Promise((resolvePromise, reject) => {
      const now=Date.now();
      const safeMethod=diagnosticMethods.has(method) ? method : 'OTHER';
      const context={ ...this.context };
      const aggregate=this.diagnostics.commands[safeMethod] ??= { started:0,completed:0,failed:0,totalDurationMs:0,maxDurationMs:0 };
      aggregate.started++;
      const finish=code => {
        const durationMs=Math.max(0,Date.now()-now);
        aggregate.totalDurationMs+=durationMs;
        aggregate.maxDurationMs=Math.max(aggregate.maxDurationMs,durationMs);
        aggregate[code==='COMPLETED' ? 'completed' : 'failed']++;
        if (code!=='COMPLETED') {
          const failure={ id,method:safeMethod,...context,durationMs,code };
          this.diagnostics.lastFailure=failure;
          if (this.diagnostics.failures.length<64) this.diagnostics.failures.push(failure);
        }
      };
      const localTimeout=operation.kind==='focus-settle';
      const workDeadline=this.deadline,globalDeadline=this.globalDeadline,deadlineKind=this.deadlineKind;
      const deadline=Math.min(workDeadline,globalDeadline,operation.deadline ?? Infinity);
      const timeoutCode=() => cdpTimeoutCode({ now:Math.max(Date.now(),Math.min(deadline,now+4000)),workDeadline,globalDeadline,localDeadline:operation.deadline,localKind:operation.kind,deadlineKind });
      if (deadline<=now) { const code=timeoutCode(); finish(code); reject(fail(code)); return; }
      const timer = setTimeout(() => { this.pending.delete(id); const code=timeoutCode(); finish(code); reject(fail(code)); }, remaining(deadline, 4000,now));
      this.pending.set(id, { resolve: resolvePromise, reject, timer,localTimeout,finish });
      try { this.socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); }
      catch { clearTimeout(timer); this.pending.delete(id); finish('CDP_SEND_FAILED'); reject(fail('CDP_SEND_FAILED')); }
    });
  }
}

const stateExpression = `(() => {
  const buttons = [...document.querySelectorAll('button')].filter(b => b.textContent.trim() === 'Analizar solo mi CV');
  const b = buttons.length === 1 ? buttons[0] : null;
  const rect = b?.getBoundingClientRect();
  return { local: location.pathname === '/' && location.hostname === 'localhost',
    unique: buttons.length === 1, pressed: b?.getAttribute('aria-pressed') === 'true',
    enabled: !!b && !b.disabled, job: !!document.querySelector('input[aria-label="URL de la oferta"]'),
    scanHeading: [...document.querySelectorAll('h2')].some(h => h.textContent.trim() === 'Análisis de tu CV'),
    x: rect ? rect.x + rect.width / 2 : 0, y: rect ? rect.y + rect.height / 2 : 0 };
})()`;

export function checkCdpBudget(cdp) {
  const now=Date.now();
  if (now>=(cdp.globalDeadline ?? Infinity) || now>=(cdp.deadline ?? Infinity)) throw fail(cdpTimeoutCode({ now,workDeadline:cdp.deadline ?? Infinity,globalDeadline:cdp.globalDeadline,deadlineKind:cdp.deadlineKind }));
}

export async function evaluate(cdp, session, expression, localBudgetMs) {
  checkCdpBudget(cdp);
  if (localBudgetMs!==undefined && localBudgetMs<=0) throw fail('FOCUS_SETTLE_TIMEOUT');
  const budget=localBudgetMs===undefined ? 2000 : remaining(cdp.deadline ?? Infinity,Math.min(2000,localBudgetMs));
  if (budget<=0) throw fail('FOCUS_SETTLE_TIMEOUT');
  const operation=localBudgetMs===undefined ? undefined : { deadline:Date.now()+budget,kind:'focus-settle' };
  const result = await cdp.send('Runtime.evaluate', { expression, returnByValue: true, timeout: Math.max(1,Math.floor(budget)) }, session,operation);
  if (operation && result.exceptionDetails && /^(?:Error:\s*)?(?:Script execution timed out|Execution was terminated)(?:[.\r\n]|$)/.test(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text ?? '')) throw fail('FOCUS_SETTLE_TIMEOUT');
  if (result.exceptionDetails || !result.result || result.result.type !== 'object') throw fail('DOM_CHECK_FAILED');
  return result.result.value;
}

async function waitState(cdp, session, deadline, after) {
  const end = Math.min(deadline, Date.now() + 15000);
  for (let i = 0; i < 50; i++) {
    remaining(end, 1000);
    const state = await evaluate(cdp, session, stateExpression);
    if (state.local && state.unique && state.enabled && (after ? state.pressed && !state.job && state.scanHeading : !state.pressed && state.job)) return state;
    await delay(250, undefined, { signal: AbortSignal.timeout(remaining(end, 1000)) });
  }
  throw fail('REACT_STATE_NOT_OBSERVED');
}

async function screenshot(cdp, session, path) {
  const result = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }, session);
  if (typeof result.data !== 'string' || result.data.length > 12000000) throw fail('SCREENSHOT_LIMIT');
  const image = Buffer.from(result.data, 'base64');
  if (!image.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) throw fail('INVALID_SCREENSHOT');
  await writeFile(path, image, { flag: 'wx' });
}

async function waitDelivery(cdp, session, deadline, check, expression, predicate) {
  const end = Math.min(deadline, Date.now() + 15000);
  for (let i = 0; i < 60; i++) {
    check();
    const state = await evaluate(cdp, session, expression);
    if (state.alert) throw fail('DELIVERY_UI_ERROR');
    if (predicate(state)) return state;
    await delay(100, undefined, { signal: AbortSignal.timeout(remaining(end, 500)) });
  }
  throw fail('DELIVERY_STATE_NOT_OBSERVED');
}

async function clickControl(cdp, session, deadline, check, selector, text) {
  const expression = `(() => {
    const items = [...document.querySelectorAll(${JSON.stringify(selector)})].filter(e => ${text === undefined ? 'true' : `e.textContent.trim() === ${JSON.stringify(text)}`});
    const e = items.length === 1 ? items[0] : null;
    if (e) e.scrollIntoView({block: 'center', behavior: 'instant'});
    const r = e?.getBoundingClientRect();
    const x = r ? r.x + r.width / 2 : 0, y = r ? r.y + r.height / 2 : 0;
    const hit = document.elementFromPoint(x, y);
    return { ready: !!e && !e.disabled && x > 0 && y > 0 && x < innerWidth && y < innerHeight && (hit === e || e.contains(hit)), x, y,
      alert: !!document.querySelector('[role="alert"]') };
  })()`;
  const position = await waitDelivery(cdp, session, deadline, check, expression, state => state.ready);
  for (const type of ['mousePressed', 'mouseReleased']) await cdp.send('Input.dispatchMouseEvent', { type, x: position.x, y: position.y, button: 'left', clickCount: 1 }, session);
}

const deliveryExpression = `(() => {
  const articles = [...document.querySelectorAll('article[aria-label="Contenido del CV"]')];
  const buttons = [...document.querySelectorAll('button')].map(b => b.textContent.trim());
  return { previewCount: articles.length,
    preview: articles.length === 1 ? [...articles[0].querySelectorAll('h3, p')].map(e => e.textContent).join('\\n') : '',
    heading: document.querySelector('#cv-tailoring-status')?.textContent ?? '',
    confirm: buttons.filter(t => t === 'Confirmar y aplicar propuesta 1').length,
    remove: buttons.filter(t => t === 'Retirar propuesta 1').length,
    alert: !!document.querySelector('[role="alert"]') };
})()`;

export async function extractDownloadedPdf(path, deadline) {
  const info = await stat(path);
  if (!info.isFile() || info.size < 1000 || info.size > 2000000) throw fail('INVALID_PDF_SIZE');
  const bytes = await readFile(path);
  return extractPdfBytes(bytes, deadline);
}

export function pdfItemsToText(items) {
  let text = '';
  let previous;
  for (const item of items) {
    if (!('str' in item)) continue;
    if (!item.str) {
      if (previous && item.hasEOL) previous = { ...previous, hasEOL: true };
      continue;
    }
    const transform = item.transform;
    if (item.dir !== 'ltr' || !Array.isArray(transform) || transform.length !== 6 || !transform.every(Number.isFinite)
      || transform[0] <= 0 || transform[3] <= 0 || Math.abs(transform[1]) > 0.01 || Math.abs(transform[2]) > 0.01
      || !Number.isFinite(item.width) || item.width < 0 || !Number.isFinite(item.height) || item.height < 0) throw fail('PDF_TEXT_GEOMETRY_UNSUPPORTED');
    const itemHeight = item.height === 0 && item.str === ' ' ? transform[3] : item.height;
    if (itemHeight <= 0) throw fail('PDF_TEXT_GEOMETRY_UNSUPPORTED');
    if (item.height === 0 && (item.width < itemHeight * 0.18 || item.width > itemHeight * 0.6)) throw fail('PDF_TEXT_BOUNDARY_AMBIGUOUS');
    if (previous) {
      const height = Math.min(previous.height, itemHeight);
      const yDifference = previous.transform[5] - transform[5];
      const explicitSeparator = /\s$/u.test(previous.str) || /^\s/u.test(item.str);
      if (Math.abs(yDifference) <= 0.01) {
        const gap = transform[4] - (previous.transform[4] + previous.width);
        if (previous.hasEOL || gap < -0.01 || gap > height * 0.6) throw fail('PDF_TEXT_BOUNDARY_AMBIGUOUS');
        if (gap > 0.01) {
          if (gap < height * 0.18) throw fail('PDF_TEXT_BOUNDARY_AMBIGUOUS');
          if (!explicitSeparator) text += ' ';
        }
      } else {
        if (!previous.hasEOL || yDifference < height * 0.5 || yDifference > height * 3 || transform[4] > previous.transform[4] + 0.01) throw fail('PDF_TEXT_BOUNDARY_AMBIGUOUS');
        if (!explicitSeparator) text += '\n';
      }
    }
    text += item.str;
    previous = { ...item, height: itemHeight };
  }
  return text;
}

export async function extractPdfBytes(bytes, deadline) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 1000 || bytes.length > 2000000) throw fail('INVALID_PDF_SIZE');
  bytes = Buffer.from(bytes);
  if (!bytes.subarray(0, 5).equals(Buffer.from('%PDF-'))) throw fail('INVALID_PDF_HEADER');
  const imported = await import('pdfjs-dist');
  const { getDocument } = imported.default ?? imported;
  const task = getDocument({ data: new Uint8Array(bytes), useSystemFonts: true, isEvalSupported: false, verbosity: 0 });
  let timer;
  try {
    return await Promise.race([
      (async () => {
        const pdf = await task.promise;
        if (!Number.isInteger(pdf.numPages) || pdf.numPages < 1 || pdf.numPages > 4) throw fail('PDF_PAGE_LIMIT');
        const pages = [];
        for (let index = 1; index <= pdf.numPages; index++) {
          remaining(deadline, 1000);
          const content = await (await pdf.getPage(index)).getTextContent();
          pages.push(pdfItemsToText(content.items));
        }
        return { text: pages.join('\n'), bytes: bytes.length, pages: pdf.numPages };
      })(),
      new Promise((_, reject) => { timer = setTimeout(() => reject(fail('PDF_READ_TIMEOUT')), remaining(deadline, 5000)); }),
    ]);
  } finally {
    clearTimeout(timer);
    await task.destroy();
  }
}

async function runDelivery(cdp, session, deadline, check, evidence, downloadDirectory, downloads, mocks, report) {
  const empty = await evaluate(cdp, session, `(() => ({ empty: ['Contenido de tu CV', 'Descripción de la vacante'].every(label => { const items = document.querySelectorAll('textarea[aria-label="' + label + '"]'); return items.length === 1 && items[0].value === ''; }) }))()`);
  if (!empty.empty) throw fail('DELIVERY_INPUT_NOT_EMPTY');
  for (const [label, value] of [['Contenido de tu CV', sourceCv], ['Descripción de la vacante', jobText]]) {
    await clickControl(cdp, session, deadline, check, `textarea[aria-label="${label}"]`);
    await cdp.send('Input.insertText', { text: value }, session);
  }
  await waitDelivery(cdp, session, deadline, check, `(() => ({ saved: [...document.querySelectorAll('[role="status"]')].some(e => e.textContent === 'CV guardado. Puedes borrarlo desde Mi perfil.'), alert: !!document.querySelector('[role="alert"]') }))()`, state => state.saved && mocks.counts.profilePost === 1);
  await clickControl(cdp, session, deadline, check, 'button', 'Optimizar mi CV');
  const frameTree = await cdp.send('Page.getFrameTree', {}, session);
  const frameId = frameTree.frameTree.frame.id;
  report.delivery = { realDomInput: true, realMouseInput: true, states: [], artifacts: [] };
  for (const label of ['pending', 'applied', 'removed']) {
    if (label !== 'pending') await clickControl(cdp, session, deadline, check, 'button', label === 'applied' ? 'Confirmar y aplicar propuesta 1' : 'Retirar propuesta 1');
    const applied = label === 'applied';
    const observed = await waitDelivery(cdp, session, deadline, check, deliveryExpression, state => state.previewCount === 1
      && state.heading === (applied ? '1 cambio incorporado por tu confirmación.' : 'Análisis disponible: cambios pendientes de revisión.')
      && state.confirm === (applied ? 0 : 1) && state.remove === (applied ? 1 : 0));
    const previewChecks = checkDocumentText(observed.preview, label);
    report.delivery.states.push({ state: label, controls: true, status: true, preview: previewChecks });
    await screenshot(cdp, session, join(evidence, `${label}.png`));
    downloads.arm(label, frameId);
    await clickControl(cdp, session, deadline, check, 'button', 'Descargar PDF ↓');
    const end = Math.min(deadline, Date.now() + 15000);
    let item;
    for (let i = 0; i < 150; i++) {
      check();
      item = downloads.downloads.find(download => download.label === label && download.completed);
      if (item) break;
      const ui = await evaluate(cdp, session, deliveryExpression);
      if (ui.alert) throw fail('DELIVERY_UI_ERROR');
      await delay(100, undefined, { signal: AbortSignal.timeout(remaining(end, 500)) });
    }
    if (!item) throw fail('DOWNLOAD_NOT_COMPLETED');
    const path = join(downloadDirectory, item.guid);
    const pdf = await extractDownloadedPdf(path, deadline);
    const checks = checkDocumentText(pdf.text, label);
    if (normalizedText(pdf.text) !== normalizedText(observed.preview)) throw fail('PDF_PREVIEW_PARITY_FAILED');
    await rename(path, join(downloadDirectory, `${label}.pdf`));
    report.delivery.artifacts.push({ state: label, file: `${label}.pdf`, synthetic: true, completed: true, bytes: pdf.bytes, pages: pdf.pages, checks: { ...checks, previewParity: true } });
  }
  check();
  if (downloads.downloads.length !== 3 || downloads.armed || mocks.counts.optimizePost !== 1 || mocks.counts.profilePost !== 1 || mocks.counts.profileGet < 1 || mocks.counts.usageGet < 2) throw fail('DELIVERY_COUNTS_FAILED');
}

export async function dispatchKey(cdp, session, key, shift = false) {
  const codes = { Tab: ['Tab', 9], Enter: ['Enter', 13], Space: ['Space', 32] };
  if (!Object.hasOwn(codes, key) || shift && key !== 'Tab') throw fail('INVALID_MATRIX_KEY');
  for (const type of ['keyDown', 'keyUp']) await cdp.send('Input.dispatchKeyEvent', { type, key: key === 'Space' ? ' ' : key, code: codes[key][0], windowsVirtualKeyCode: codes[key][1], modifiers: shift ? 8 : 0, ...(type === 'keyDown' && ['Space', 'Enter'].includes(key) ? { text: key === 'Enter' ? '\r' : ' ' } : {}) }, session);
}

export const documentFocusExpression = `(() => {
  const tag = document.activeElement?.tagName;
  return { hasFocus:document.hasFocus(), visibilityState:document.visibilityState,
    activeTag:['A','BUTTON','INPUT','TEXTAREA','SELECT','SUMMARY','DIV','BODY','HTML'].includes(tag) ? tag : 'other' };
})()`;

export async function acquireMatrixDocumentFocus(cdp, session, deadline, check, row) {
  const control = { status:'PENDING', broughtToFront:false, samples:[], physicalWindowVisibility:'NOT_VERIFIED' };
  row.documentFocusControl = control;
  const observe = async () => {
    const observed = await evaluate(cdp, session, documentFocusExpression);
    return { hasFocus:observed.hasFocus === true,
      visibilityState:['visible','hidden','prerender'].includes(observed.visibilityState) ? observed.visibilityState : 'unknown',
      activeTag:['A','BUTTON','INPUT','TEXTAREA','SELECT','SUMMARY','DIV','BODY','HTML','other'].includes(observed.activeTag) ? observed.activeTag : 'other' };
  };
  try {
    check();
    control.before = await observe();
    check();
    await cdp.send('Page.bringToFront', {}, session);
    control.broughtToFront = true;
    const end = Math.min(deadline, Date.now() + 1500);
    for (let attempt = 0; attempt < 12; attempt++) {
      check();
      remaining(end, 1000);
      const observed = await observe();
      control.samples.push(observed);
      if (observed.hasFocus) {
        control.status = 'DOCUMENT_FOCUS_ACQUIRED';
        return;
      }
      if (attempt < 11) await delay(50, undefined, { signal:AbortSignal.timeout(remaining(end, 500)) });
    }
    throw fail('MATRIX_DOCUMENT_FOCUS_NOT_ACQUIRED');
  } catch (error) {
    control.status = 'FAIL';
    control.error = /^[A-Z][A-Z0-9_]{1,60}$/.test(error.message ?? '') ? error.message : 'MATRIX_FOCUS_CONTROL_FAILED';
    throw fail(control.error);
  }
}

export function measureFocusGeometry(e) {
  const rect = r => ({ x:r.x,y:r.y,width:r.width,height:r.height,top:r.top,left:r.left,right:r.right,bottom:r.bottom });
  const intersect = (a,b) => {
    const left=Math.max(a.left,b.left), top=Math.max(a.top,b.top);
    const right=Math.max(left,Math.min(a.right,b.right)), bottom=Math.max(top,Math.min(a.bottom,b.bottom));
    return { x:left,y:top,left,top,right,bottom,width:right-left,height:bottom-top };
  };
  const v=window.visualViewport;
  const viewport={ left:v?.offsetLeft ?? 0,top:v?.offsetTop ?? 0,right:(v?.offsetLeft ?? 0)+(v?.width ?? innerWidth),bottom:(v?.offsetTop ?? 0)+(v?.height ?? innerHeight) };
  const r=e ? rect(e.getBoundingClientRect()) : null;
  const viewportIntersection=r ? intersect(r,viewport) : null;
  let visibleIntersection=viewportIntersection;
  let paintClipBounds={ ...viewport };
  const ancestorClips=[];
  const unsupportedClipping=[];
  const observeClipping=(style,depth) => {
    for (const [property,inactive] of [['clipPath','none'],['webkitClipPath','none'],['clip','auto']]) {
      const value=style?.[property];
      if (typeof value==='string' && value.trim() && value.trim()!==inactive) unsupportedClipping.push({ depth,property });
    }
  };
  observeClipping(e ? getComputedStyle(e) : null,0);
  for (let p=e?.parentElement,depth=1;p;p=p.parentElement,depth++) {
    const s=getComputedStyle(p), pr=rect(p.getBoundingClientRect());
    observeClipping(s,depth);
    const clipsX=['hidden','clip','scroll','auto'].includes(s.overflowX), clipsY=['hidden','clip','scroll','auto'].includes(s.overflowY);
    if (!clipsX && !clipsY) continue;
    const bounds={ left:clipsX ? pr.left+p.clientLeft : viewport.left,right:clipsX ? pr.left+p.clientLeft+p.clientWidth : viewport.right,
      top:clipsY ? pr.top+p.clientTop : viewport.top,bottom:clipsY ? pr.top+p.clientTop+p.clientHeight : viewport.bottom };
    visibleIntersection=intersect(visibleIntersection,bounds);
    paintClipBounds=intersect(paintClipBounds,bounds);
    ancestorClips.push({ rect:pr,clipsX,clipsY,scrollLeft:p.scrollLeft,scrollTop:p.scrollTop });
  }
  const hitPoints=[];
  const sample=(name,x,y) => {
    const inViewport=x>=viewport.left && x<viewport.right && y>=viewport.top && y<viewport.bottom;
    const hit=inViewport ? document.elementFromPoint(x,y) : null;
    const toggle=hit?.closest('button[aria-label^="Cambiar a tema"]');
    const point={ name,x,y,inViewport,hit:!!e && !!hit && (hit===e || e.contains(hit)),occluder:!hit ? 'none' : hit===e || e?.contains(hit) ? 'self' : toggle ? 'theme-toggle' : 'other' };
    hitPoints.push(point);
    return point;
  };
  if (r) sample('rect-center',r.x+r.width/2,r.y+r.height/2);
  if (visibleIntersection?.width>0 && visibleIntersection.height>0) {
    for (const [name,x,y] of [['visible-center',0.5,0.5],['visible-top-left',0.1,0.1],['visible-top-right',0.9,0.1],['visible-bottom-left',0.1,0.9],['visible-bottom-right',0.9,0.9]]) sample(name,visibleIntersection.left+visibleIntersection.width*x,visibleIntersection.top+visibleIntersection.height*y);
  }
  const toggle=document.querySelector('button[aria-label^="Cambiar a tema"]');
  const overlap=toggle && toggle!==e && visibleIntersection ? intersect(visibleIntersection,rect(toggle.getBoundingClientRect())) : null;
  const toggleOverlap=overlap ? { intersection:overlap,hitPoint:overlap.width>0 && overlap.height>0 ? sample('toggle-overlap-interior',overlap.left+overlap.width/2,overlap.top+overlap.height/2) : null } : null;
  const indicatorRegions=[];
  const ring=(kind,style,offset,width) => {
    if (!r || !Number.isFinite(offset) || !Number.isFinite(width) || width<=0) return;
    const inner={ left:r.left-offset,top:r.top-offset,right:r.right+offset,bottom:r.bottom+offset };
    const outer={ left:inner.left-width,top:inner.top-width,right:inner.right+width,bottom:inner.bottom+width };
    for (const [side,band] of [
      ['top',{ left:inner.left,right:inner.right,top:outer.top,bottom:inner.top }],
      ['bottom',{ left:inner.left,right:inner.right,top:inner.bottom,bottom:outer.bottom }],
      ['left',{ left:outer.left,right:inner.left,top:inner.top,bottom:inner.bottom }],
      ['right',{ left:inner.right,right:outer.right,top:inner.top,bottom:inner.bottom }],
    ]) {
      const visible=intersect(band,paintClipBounds);
      let point=null;
      if (visible.width>0 && visible.height>0) {
        const x=visible.left+visible.width/2,y=visible.top+visible.height/2;
        const hit=document.elementFromPoint(x,y);
        const unobscured=!!hit && (hit===e || e.contains(hit) || hit.contains?.(e)===true);
        point={ x,y,unobscured,occluder:!hit ? 'none' : unobscured ? 'self-or-ancestor' : hit.closest?.('button[aria-label^="Cambiar a tema"]') ? 'theme-toggle' : 'other' };
      }
      indicatorRegions.push({ kind,style,side,band,visible,point });
    }
  };
  const style=e ? getComputedStyle(e) : null;
  const rectangular=style && (!style.transform || style.transform==='none') && ['borderTopLeftRadius','borderTopRightRadius','borderBottomLeftRadius','borderBottomRightRadius'].every(key => !style[key] || parseFloat(style[key])===0);
  if (rectangular && style.outlineStyle==='solid') ring('outline',null,parseFloat(style.outlineOffset),parseFloat(style.outlineWidth));
  if (rectangular && typeof style.boxShadow==='string') {
    for (const layer of style.boxShadow.split(/,(?![^()]*\))/).map(value => value.trim())) {
      const color=layer.match(/(?:rgba?|color|oklch|oklab|hsl|hsla|lab|lch)\([^)]+\)/)?.[0];
      const alpha=color?.match(/(?:rgba\([^)]*,|\/)[\s]*([\d.]+)(%)?\s*\)$/);
      if (!color || alpha && Number(alpha[1])===0) continue;
      const lengths=[...layer.replace(color ?? '', '').matchAll(/(-?[\d.]+)px/g)].map(value => Number(value[1]));
      if (!layer.includes('inset') && lengths.length===4 && lengths[0]===0 && lengths[1]===0 && lengths[2]===0 && lengths[3]>0) ring('shadow',layer,0,lengths[3]);
    }
  }
  return { rect:r,scroll:{ x:scrollX,y:scrollY,elementLeft:e?.scrollLeft ?? null,elementTop:e?.scrollTop ?? null },
    layoutViewport:{ width:innerWidth,height:innerHeight },visualViewport:v ? { offsetLeft:v.offsetLeft,offsetTop:v.offsetTop,pageLeft:v.pageLeft,pageTop:v.pageTop,width:v.width,height:v.height,scale:v.scale } : null,
    viewportIntersection,visibleIntersection,ancestorClips,hitPoints,toggleOverlap,indicatorPaint:{ regions:indicatorRegions,unsupportedClipping,basis:'rectangular solid outline or zero-offset unblurred outer ring; clipped bands and finite perimeter hit tests',screenshotReviewRequired:true } };
}

export function measureFocusExposure(e) {
  const own=e ? getComputedStyle(e) : null,ancestors=[];
  let opacity=own ? Number(own.opacity) : 0,displayed=!!own && own.display!=='none';
  for (let p=e?.parentElement,depth=1;p;p=p.parentElement,depth++) {
    const s=getComputedStyle(p),ancestorOpacity=Number(s.opacity);
    ancestors.push({ depth,opacity:s.opacity,visibility:s.visibility,display:s.display });
    opacity*=ancestorOpacity;
    if (s.display==='none') displayed=false;
  }
  return { ancestors,effectiveOpacity:opacity,displayed,visibility:own?.visibility ?? null,
    exposed:displayed && Number.isFinite(opacity) && opacity>0 && !['hidden','collapse'].includes(own?.visibility) };
}

export const focusExpression = `(() => {
  const e = document.activeElement;
  const list = [...document.querySelectorAll('a,button,input,textarea,select,summary,[tabindex]')];
  const r = e?.getBoundingClientRect(); const s = e ? getComputedStyle(e) : null;
  const hit = r ? document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) : null;
  const outline = !!s && parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== 'none' && !['transparent','rgba(0, 0, 0, 0)'].includes(s.outlineColor);
  const shadow = !!s && [...s.boxShadow.matchAll(/(rgba?\\([^)]+\\))([^,]*)/g)].some(m => !/rgba\\([^)]*,\\s*0(?:\\.0+)?\\)/.test(m[1]) && [...m[2].matchAll(/(-?[\\d.]+)px/g)].some(v => Math.abs(Number(v[1])) > 0));
  return { sampledAtMs:performance.now(),hasFocus:document.hasFocus(), visibilityState:['visible','hidden','prerender'].includes(document.visibilityState) ? document.visibilityState : 'unknown',
    nodePresent:!!e,index: list.indexOf(e), tag: ['A','BUTTON','INPUT','TEXTAREA','DIV','BODY'].includes(e?.tagName) ? e.tagName : 'other',
    lost: !e || e === document.body || e === document.documentElement,
    result: !!e?.matches('[aria-labelledby="cv-tailoring-status"]'), themeToggle:!!e?.matches('button[aria-label^="Cambiar a tema"]'),
    geometry:(${measureFocusGeometry.toString()})(e), toggleGeometry:(${measureFocusGeometry.toString()})(document.querySelector('button[aria-label^="Cambiar a tema"]')),
    exposure:(${measureFocusExposure.toString()})(e),toggleExposure:(${measureFocusExposure.toString()})(document.querySelector('button[aria-label^="Cambiar a tema"]')),
    visible: !!r && r.width > 0 && r.height > 0 && r.x >= 0 && r.right <= innerWidth + 1 && r.y >= 0 && r.bottom <= innerHeight + 1,
    hit: !!e && !!hit && (hit === e || e.contains(hit)), focusVisible: !!e?.matches(':focus-visible'),
    indicator: outline || shadow, outlineIndicator:outline, shadowIndicator:shadow, indicatorBasis: outline ? 'outline' : shadow ? 'shadow' : 'none', focused: !!e?.matches(':focus'),
    styles: s ? { outlineWidth:s.outlineWidth, outlineStyle:s.outlineStyle, outlineColor:s.outlineColor, outlineOffset:s.outlineOffset, boxShadow:s.boxShadow,caretColor:s.caretColor,opacity:s.opacity,visibility:s.visibility,display:s.display } : null };
})()`;

export function focusGeometryDiagnosis(sample, indicatorEvidence) {
  const g=sample.geometry, r=g?.rect, visible=g?.visibleIntersection;
  const points=g?.hitPoints?.filter(point => point.name.startsWith('visible-')) ?? [];
  const classifications=[];
  if (!r || !visible || r.width<=0 || r.height<=0) classifications.push('GEOMETRY_INCONCLUSIVE');
  else if (visible.width<=0 || visible.height<=0) classifications.push('NO_VISIBLE_INTERSECTION');
  else {
    if (visible.width<r.width || visible.height<r.height) classifications.push('PARTIAL_CLIPPING');
    if (!points.length || points.some(point => !point.inViewport)) classifications.push('HIT_TEST_INCONCLUSIVE');
    else if (points.every(point => !point.hit)) classifications.push('ALL_VISIBLE_SAMPLES_OCCLUDED');
    else if (points.some(point => !point.hit)) classifications.push('PARTIAL_SAMPLED_OCCLUSION');
    else classifications.push('VISIBLE_SAMPLES_UNOBSCURED');
  }
  if (indicatorEvidence) classifications.push(indicatorEvidence.differentiated ? 'STYLE_INDICATOR_DIFFERENTIATED' : 'INDICATOR_NOT_ACCREDITED');
  return { classifications,legacyFullRectVisible:sample.visible,legacyCenterHit:sample.hit,
    basis:'viewport/ancestor intersection and finite point samples; not painted indicator or caret visibility',wcag:'NOT_VERIFIED',screenshotReviewRequired:true };
}

export function paintedFocusStyles(sample) {
  const s=sample.styles;
  if (!s) return { outline:null,shadow:null,caret:null,exposed:false,opacity:0 };
  const opaque=color => {
    if (typeof color!=='string' || !color.trim() || color==='transparent') return false;
    const alpha=color.match(/(?:rgba\([^)]*,|\/)[\s]*([\d.]+)(%)?\s*\)$/);
    return !alpha || Number(alpha[1])>0;
  };
  const exposed=(s.opacity===undefined || Number(s.opacity)>0) && !['hidden','collapse'].includes(s.visibility) && s.display!=='none' && sample.exposure?.exposed!==false;
  const outline=exposed && parseFloat(s.outlineWidth)>0 && !['none','hidden',undefined].includes(s.outlineStyle) && opaque(s.outlineColor)
    ? { width:s.outlineWidth,style:s.outlineStyle,color:s.outlineColor,offset:s.outlineOffset } : null;
  const shadowLayers=exposed && typeof s.boxShadow==='string' ? s.boxShadow.split(/,(?![^()]*\))/).map(layer => layer.trim()).filter(layer => {
    const color=layer.match(/(?:rgba?|color|oklch|oklab|hsl|hsla|lab|lch)\([^)]+\)/)?.[0];
    return opaque(color) && [...layer.replace(color,'').matchAll(/(-?[\d.]+)px/g)].some(v => Math.abs(Number(v[1]))>0);
  }) : [];
  const shadow=shadowLayers.length ? shadowLayers.join(', ') : null;
  const caret=exposed && sample.focused && ['TEXTAREA','INPUT'].includes(sample.tag) && opaque(s.caretColor) ? s.caretColor : null;
  return { outline,shadow,caret,exposed,opacity:exposed ? sample.exposure?.effectiveOpacity ?? Number(s.opacity ?? 1) : 0 };
}

export function focusStabilityParts(sample) {
  return {
    nodeFocus:{ index:sample.index,tag:sample.tag,nodePresent:sample.nodePresent,focused:sample.focused,focusVisible:sample.focusVisible,hasFocus:sample.hasFocus,visibilityState:sample.visibilityState,lost:sample.lost },
    geometry:{ element:sample.geometry,toggle:sample.toggleGeometry },exposure:{ element:sample.exposure,toggle:sample.toggleExposure },painted:paintedFocusStyles(sample),rawStyles:sample.styles,
  };
}

export function compareFocusSamples(before, after) {
  const a=focusStabilityParts(before),b=focusStabilityParts(after);
  const same=key => JSON.stringify(a[key])===JSON.stringify(b[key]);
  const nodeFocus=same('nodeFocus'),geometry=same('geometry'),exposure=same('exposure'),painted=same('painted'),rawStyles=same('rawStyles');
  return { stable:nodeFocus && geometry && exposure && painted,nodeFocus,geometry,exposure,painted,rawStyles,legacyStable:nodeFocus && geometry && rawStyles };
}

export async function waitForSettledFocus(read, { check=() => {},pause=ms => delay(ms),now=Date.now } = {}) {
  const started=now(),end=started+1000,samples=[];
  let quietSince,previous;
  for (let attempt=0;attempt<21;attempt++) {
    check();
    const budget=end-now();
    if (budget<=0) break;
    let sample;
    try { sample=await read(budget); } catch (error) {
      if (error.message==='FOCUS_SETTLE_TIMEOUT') break;
      throw error;
    }
    samples.push(sample);
    const stable=previous && compareFocusSamples(previous,sample).stable;
    if (!stable) quietSince=now();
    if (stable && now()-quietSince>=100 && now()<=end) return { status:'SETTLED',sample,samples,elapsedMs:now()-started,budgetMs:1000,quietMs:100 };
    previous=sample;
    if (attempt<20 && now()+50<=end) await pause(50);
    else break;
  }
  return { status:'INCONCLUSIVE',reason:'FOCUS_SETTLE_TIMEOUT',sample:samples.at(-1),samples,elapsedMs:now()-started,budgetMs:1000,quietMs:100 };
}

export async function captureFocusSnapshot(cdp, session, path, capture = screenshot, settlingOptions) {
  const startedAtMs=Date.now();
  const { expression=focusExpression,...options }=settlingOptions ?? {};
  const settled=await waitForSettledFocus(budget => evaluate(cdp,session,expression,budget),{ check:() => checkCdpBudget(cdp),...options });
  if (cdp.diagnostics) {
    const probes=cdp.diagnostics.focusProbes;
    probes.count++;
    probes[settled.status==='SETTLED' ? 'settled' : 'inconclusive']++;
    probes.samples+=settled.samples.length;
    probes.totalDurationMs+=settled.elapsedMs;
  }
  const before=settled.sample;
  if (!before) return { sampleMissing:true,settled,capture:{ file:null,requestedFile:basename(path),startedAtMs,completedAtMs:Date.now(),stable:false,legacyStable:false,captured:false,interveningInstrumentalScroll:false,correlation:'SETTLE_TIMEOUT',atomic:false } };
  await capture(cdp,session,path);
  const after=await evaluate(cdp,session,expression);
  const comparison=compareFocusSamples(before,after),stable=settled.status==='SETTLED' && comparison.stable;
  return { ...before,paintedStyles:paintedFocusStyles(before),settled,capture:{ file:basename(path),captured:true,startedAtMs,completedAtMs:Date.now(),stable,comparison,legacyStable:comparison.legacyStable,interveningInstrumentalScroll:false,after,
    correlation:settled.status!=='SETTLED' ? 'SETTLE_TIMEOUT' : stable ? 'BRACKETED_STABLE' : 'CHANGED_DURING_CAPTURE',atomic:false } };
}

export async function observeTabContinuation(cdp, session, before, path, capture = screenshot) {
  await dispatchKey(cdp, session, 'Tab');
  const after=await captureFocusSnapshot(cdp,session,path,capture);
  return { key:'Tab',before,after,lostBefore:before.lost,lostAfter:after.lost,indexChanged:before.index!==after.index,
    diagnosis:focusGeometryDiagnosis(after),wcag:'NOT_VERIFIED' };
}

export function focusIndicatorEvidence(focused, unfocused, restored) {
  const sameNode = Number.isInteger(focused.index) && focused.index >= 0 && focused.index === unfocused.index && focused.index === restored.index;
  const stableFocus = sameNode && focused.focused && !unfocused.focused && restored.focused && focused.focusVisible && restored.focusVisible;
  const styles = focused.styles && unfocused.styles && restored.styles;
  const outlineKeys = ['outlineWidth','outlineStyle','outlineColor','outlineOffset'];
  const outlineChanged = !!styles && outlineKeys.some(key => focused.styles[key] !== unfocused.styles[key]) && outlineKeys.every(key => focused.styles[key] === restored.styles[key]);
  const shadowChanged = !!styles && focused.styles.boxShadow !== unfocused.styles.boxShadow && focused.styles.boxShadow === restored.styles.boxShadow;
  const differentiated = Boolean(stableFocus && (outlineChanged && focused.outlineIndicator && restored.outlineIndicator || shadowChanged && focused.shadowIndicator && restored.shadowIndicator));
  return { differentiated, sameNode, stableFocus: !!stableFocus, outlineChanged, shadowChanged, screenshotReviewRequired: true };
}

export function settledFocusIndicatorEvidence(focused, unfocused, restored) {
  const sameNode=Number.isInteger(focused.index) && focused.index>=0 && focused.nodePresent===true && [unfocused,restored].every(s => s.index===focused.index && s.tag===focused.tag && s.nodePresent===true);
  const stableFocus=sameNode && focused.focused && restored.focused && unfocused.focused===false && unfocused.hasFocus===true && focused.focusVisible && restored.focusVisible;
  const settled=[focused,unfocused,restored].every(s => s.settled?.status==='SETTLED' && s.capture?.stable===true);
  const baseline=paintedFocusStyles(unfocused);
  const difference=s => {
    const painted=paintedFocusStyles(s);
    return { outline:!!painted.outline && JSON.stringify(painted.outline)!==JSON.stringify(baseline.outline),shadow:!!painted.shadow && painted.shadow!==baseline.shadow };
  };
  const first=difference(focused),last=difference(restored);
  return { differentiated:!!stableFocus && settled && (first.outline || first.shadow) && (last.outline || last.shadow),sameNode,stableFocus:!!stableFocus,settled,
    focusedDifference:first,restoredDifference:last,basis:'settled painted outline/shadow contrasted with the same unfocused node; caret alone is insufficient',screenshotReviewRequired:true };
}

export function visibleFocusIndicatorEvidence(sample, baseline) {
  const painted=paintedFocusStyles(sample),previous=paintedFocusStyles(baseline);
  const outlineChanged=!!painted.outline && JSON.stringify(painted.outline)!==JSON.stringify(previous.outline);
  const layers=painted.shadow?.split(/,(?![^()]*\))/).map(layer => layer.trim()) ?? [];
  const previousLayers=previous.shadow?.split(/,(?![^()]*\))/).map(layer => layer.trim()) ?? [];
  const regions=(sample.geometry?.indicatorPaint?.regions ?? []).filter(region => region.kind==='outline' ? outlineChanged : region.kind==='shadow' && layers.length===1 && layers.includes(region.style) && !previousLayers.includes(region.style));
  const visible=regions.filter(region => region.visible?.width>0 && region.visible.height>0);
  const unsupportedClipping=sample.geometry?.indicatorPaint?.unsupportedClipping ?? [];
  const accredited=!unsupportedClipping.length && visible.some(region => region.point?.unobscured===true);
  return { accredited,status:accredited ? 'VISIBLE_DIFFERENTIATED_INDICATOR_SAMPLED' : 'INCONCLUSIVE',
    reason:accredited ? null : unsupportedClipping.length ? 'INDICATOR_CLIPPING_UNSUPPORTED' : !regions.length ? 'INDICATOR_GEOMETRY_UNSUPPORTED_OR_MISSING' : !visible.length ? 'INDICATOR_FULLY_CLIPPED' : 'INDICATOR_PERIMETER_NOT_ACCREDITED',
    regions,unsupportedClipping,screenshotReviewRequired:true,wcag:'NOT_VERIFIED' };
}

export function nativeOutlineReviewCandidate(focused, unfocused, restored) {
  const reasons=[],indicator=settledFocusIndicatorEvidence(focused,unfocused,restored);
  if (!indicator.sameNode || !indicator.stableFocus) reasons.push('node-or-focus-roundtrip-not-accredited');
  if (!indicator.settled) reasons.push('three-stable-captures-required');
  const files=[focused,unfocused,restored].map(sample => sample.capture?.file);
  if (files.some(file => typeof file!=='string' || !file) || new Set(files).size!==3 || [focused,unfocused,restored].some(sample => sample.capture?.captured!==true)) reasons.push('three-distinct-captured-images-required');
  if (!indicator.differentiated) reasons.push('painted-indicator-not-differentiated');
  for (const [label,sample] of [['focused',focused],['restored',restored]]) {
    const painted=paintedFocusStyles(sample),geometry=sample.geometry,visible=geometry?.visibleIntersection,rect=geometry?.rect;
    if (painted.outline?.style!=='auto') reasons.push(`${label}:not-native-outline`);
    if (!painted.exposed || !sample.hasFocus || sample.lost || sample.focused!==true || sample.focusVisible!==true) reasons.push(`${label}:focus-or-exposure-not-accredited`);
    if (!geometry?.indicatorPaint || geometry.indicatorPaint.unsupportedClipping?.length) reasons.push(`${label}:clipping-guard-not-accredited`);
    const points=geometry?.hitPoints?.filter(point => point.name.startsWith('visible-')) ?? [];
    if (!visible || visible.width<=0 || visible.height<=0 || !points.length || points.some(point => !point.inViewport) || !points.some(point => point.hit)) reasons.push(`${label}:visible-portion-not-accredited`);
    if (!rect || !visible || !(visible.left===rect.left || visible.right===rect.right || visible.top===rect.top || visible.bottom===rect.bottom)) reasons.push(`${label}:no-visible-control-perimeter`);
  }
  if (!paintedFocusStyles(unfocused).exposed || !unfocused.hasFocus || unfocused.focused!==false) reasons.push('unfocused-baseline-not-accredited');
  const baselineVisible=unfocused.geometry?.visibleIntersection,baselinePoints=unfocused.geometry?.hitPoints?.filter(point => point.name.startsWith('visible-')) ?? [];
  if (!unfocused.geometry?.indicatorPaint || unfocused.geometry.indicatorPaint.unsupportedClipping?.length || !baselineVisible || baselineVisible.width<=0 || baselineVisible.height<=0 || !baselinePoints.length || baselinePoints.some(point => !point.inViewport) || !baselinePoints.some(point => point.hit)) reasons.push('unfocused-visible-baseline-or-clipping-not-accredited');
  return { status:reasons.length ? 'NOT_A_CANDIDATE' : 'VISUAL_REVIEW_CANDIDATE',reasons,automaticAccreditation:'INCONCLUSIVE',visualVerdict:'PENDING_INDEPENDENT_REVIEW',wcag:'NOT_VERIFIED' };
}

export function collectOptimizeImageTriples(cases) {
  return cases.flatMap(row => row.keyboard.filter(trace => trace.target==='optimize' && trace.imageTriple).map(trace => ({ case:row.id,images:trace.imageTriple,review:trace.visualReviewCandidate })));
}

export function adjudicateKeyboardFocus(focused, unfocused, restored) {
  const indicator=settledFocusIndicatorEvidence(focused,unfocused,restored),reasons=[];
  const indicatorVisibility={ focused:visibleFocusIndicatorEvidence(focused,unfocused),restored:visibleFocusIndicatorEvidence(restored,unfocused) };
  for (const [label,sample] of [['focused',focused],['restored',restored]]) {
    const visible=sample.geometry?.visibleIntersection;
    const points=sample.geometry?.hitPoints?.filter(p => p.name.startsWith('visible-')) ?? [];
    if (!sample.capture?.stable || sample.settled?.status!=='SETTLED') reasons.push(`${label}:unstable-or-timeout`);
    if (!sample.hasFocus || !sample.focused || !sample.focusVisible || sample.lost || sample.nodePresent===false) reasons.push(`${label}:focus-not-accredited`);
    if (!paintedFocusStyles(sample).exposed) reasons.push(`${label}:element-or-ancestor-not-exposed`);
    if (!visible || visible.width<=0 || visible.height<=0 || !points.length || points.some(p => !p.inViewport)) reasons.push(`${label}:visible-geometry-inconclusive`);
    else if (!points.some(p => p.hit)) reasons.push(`${label}:all-visible-samples-occluded`);
    if (!indicatorVisibility[label].accredited) reasons.push(`${label}:painted-indicator-visibility-inconclusive`);
  }
  if (!indicator.settled) reasons.push('three-samples-not-settled');
  if (!indicator.sameNode) reasons.push('node-roundtrip-not-accredited');
  if (!indicator.differentiated) reasons.push('painted-indicator-not-differentiated');
  const legacyIndicator=focusIndicatorEvidence(focused,unfocused,restored);
  const legacyFailed=!focused.visible || !focused.hit || !restored.visible || !restored.hit || !legacyIndicator.differentiated;
  const exceptions=[];
  if (!reasons.length && legacyFailed) {
    if (!focused.visible || !restored.visible) exceptions.push('full-rect-viewport-containment-is-not-current-focus-visible-requirement');
    if (!focused.hit || !restored.hit) exceptions.push('original-center-failure-does-not-negate-unobscured-visible-portion');
    if (!legacyIndicator.differentiated) exceptions.push('settled-painted-indicator-differs-from-legacy-raw-exact-style-comparison');
  }
  const partialOcclusion=[focused,restored].some(s => s.geometry?.hitPoints?.some(p => p.inViewport && !p.hit && (p.name.startsWith('visible-') || p.name==='toggle-overlap-interior')));
  const inconclusive=reasons.some(reason => reason.includes('unstable-or-timeout') || reason.includes('inconclusive') || reason==='three-samples-not-settled');
  return { status:reasons.length ? 'NOT_ACCREDITED' : 'ACCREDITED_LOCAL_SYNTHETIC',certainty:inconclusive ? 'INCONCLUSIVE' : 'DETERMINATE_LOCAL_SAMPLES',reasons,indicator,indicatorVisibility,visualReviewCandidate:nativeOutlineReviewCandidate(focused,unfocused,restored),screenshotReviewRequired:true,legacy:{ failed:legacyFailed,indicator:legacyIndicator,exceptions },
    partialOcclusion,physicalEditing:partialOcclusion ? 'PARTIAL_OCCLUSION_PHYSICAL_CHECK_PENDING' : 'NOT_VERIFIED',wcag:'NOT_VERIFIED' };
}

export const matrixExpression = `(() => {
  const articles = [...document.querySelectorAll('article[aria-label="Contenido del CV"]')];
  const statuses = [...document.querySelectorAll('[role="status"]')];
  const alerts = [...document.querySelectorAll('[role="alert"]')];
  const heading = document.querySelector('#cv-tailoring-status');
  const resultStatus = heading?.parentElement;
  const message = resultStatus?.querySelector('p');
  const reviewButtons = [...document.querySelectorAll('button')].filter(e => ['Confirmar y aplicar propuesta 1','Retirar propuesta 1'].includes(e.textContent.trim()));
  const proposal = reviewButtons.length === 1 ? [...reviewButtons[0].closest('article').querySelectorAll('p')].find(e => e.textContent.startsWith('Propuesta 1. ')) : null;
  const loadingNodes = [...document.querySelectorAll('main button [role="status"]')].filter(e => e.textContent.trim() === 'Optimizando');
  const node = e => e ? { role:e.getAttribute('role'), live:e.getAttribute('aria-live'), atomic:e.getAttribute('aria-atomic') } : null;
  return { width: innerWidth, height: innerHeight, dark: document.documentElement.classList.contains('dark'), scheme: getComputedStyle(document.documentElement).colorScheme,
    busy: document.querySelector('main')?.getAttribute('aria-busy'),
    loading: statuses.some(e => e.textContent.trim() === 'Optimizando'),
    saved: statuses.some(e => e.textContent === 'CV guardado. Puedes borrarlo desde Mi perfil.'),
    expectedError: alerts.length === 1 && alerts[0].textContent === ${JSON.stringify(matrixError)}, unexpectedError: alerts.some(e => e.textContent !== ${JSON.stringify(matrixError)}),
    previewCount: articles.length, preview: articles.length === 1 ? [...articles[0].querySelectorAll('h3,p')].map(e => e.textContent).join('\\n') : '',
    heading: document.querySelector('#cv-tailoring-status')?.textContent ?? '',
    confirm: [...document.querySelectorAll('button')].filter(e => e.textContent.trim() === 'Confirmar y aplicar propuesta 1').length,
    remove: [...document.querySelectorAll('button')].filter(e => e.textContent.trim() === 'Retirar propuesta 1').length,
    messages: { pending: message?.textContent === ${JSON.stringify(matrixMessages.pending)},
      applied: message?.textContent === ${JSON.stringify(matrixMessages.applied)},
      noChanges: message?.textContent === ${JSON.stringify(matrixMessages.noChanges)},
      proposalPending: proposal?.textContent === ${JSON.stringify(matrixMessages.proposalPending)},
      proposalApplied: proposal?.textContent === ${JSON.stringify(matrixMessages.proposalApplied)} },
    nodeSemantics: { result: node(resultStatus), proposal: node(proposal), loading: loadingNodes.length === 1 ? node(loadingNodes[0]) : null,
      error: alerts.length === 1 ? node(alerts[0]) : null,
      proposalDescribed: !!proposal?.id && reviewButtons[0]?.getAttribute('aria-describedby')?.split(/\\s+/).includes(proposal.id) === true },
    sourceEmpty: document.querySelector('textarea[aria-label="Contenido de tu CV"]')?.value === '',
    jobEmpty: document.querySelector('textarea[aria-label="Descripción de la vacante"]')?.value === '',
    semantics: { statusCount: statuses.length, politeCount: statuses.filter(e => e.getAttribute('aria-live') === 'polite').length, liveOffCount: statuses.filter(e => e.getAttribute('aria-live') === 'off').length, alertCount: alerts.length,
      resultLabelled: !!document.querySelector('[tabindex="-1"][aria-labelledby="cv-tailoring-status"]'), atomicCount: statuses.filter(e => e.getAttribute('aria-atomic') === 'true').length } };
})()`;

async function waitMatrix(cdp, session, deadline, check, predicate) {
  const end = Math.min(deadline, Date.now() + 3500);
  for (let i = 0; i < 40; i++) {
    check();
    const state = await evaluate(cdp, session, matrixExpression);
    if (state.unexpectedError) throw fail('MATRIX_UNEXPECTED_UI_ERROR');
    if (predicate(state)) return state;
    await delay(50, undefined, { signal: AbortSignal.timeout(remaining(end, 500)) });
  }
  throw fail('MATRIX_STATE_NOT_OBSERVED');
}

async function seekKeyboard(cdp, session, check, row, selector, text, evidence) {
  const matched = `(() => ({ matched: !!document.activeElement?.matches(${JSON.stringify(selector)})${text === undefined ? '' : ` && document.activeElement.textContent.trim() === ${JSON.stringify(text)}`} }))()`;
  const trace = { target: text === undefined ? selector.includes('CV') ? 'cv-input' : 'job-input' : text === 'Optimizar mi CV' ? 'optimize' : text.startsWith('Confirmar') ? 'confirm' : 'remove', steps: [], reached: false };
  row.keyboard.push(trace);
  cdp.setContext?.({ case:row.id,step:'keyboard-seek',target:trace.target });
  for (let i = 0; i <= 48; i++) {
    check();
    if ((await evaluate(cdp, session, matched)).matched) {
      trace.reached = true;
      trace.lostSteps = trace.steps.filter(step => step.lost).length;
      trace.boundedTraversalCompleted = true;
      const prefix=`${row.id}-keyboard-${row.keyboard.length}-${trace.target}`;
      cdp.setContext?.({ case:row.id,step:'focused',target:trace.target });
      trace.focus = await captureFocusSnapshot(cdp, session, join(evidence, `${prefix}-focused.png`));
      await dispatchKey(cdp, session, 'Tab', true);
      const unfocusedExpression=focusExpression.replace('const e = document.activeElement;',`const e = [...document.querySelectorAll('a,button,input,textarea,select,summary,[tabindex]')][${trace.focus.index}];`);
      cdp.setContext?.({ case:row.id,step:'unfocused',target:trace.target });
      const unfocused=await captureFocusSnapshot(cdp,session,join(evidence,`${prefix}-unfocused.png`),screenshot,{ check,expression:unfocusedExpression });
      await dispatchKey(cdp, session, 'Tab');
      cdp.setContext?.({ case:row.id,step:'restored',target:trace.target });
      const restored = await captureFocusSnapshot(cdp, session, join(evidence, `${prefix}-restored.png`));
      trace.adjudication=adjudicateKeyboardFocus(trace.focus,unfocused,restored);
      trace.legacyIndicatorEvidence=trace.adjudication.legacy.indicator;
      trace.indicatorEvidence=trace.adjudication.indicator;
      trace.unfocused = unfocused;
      trace.restored = restored;
      trace.imageTriple=Object.fromEntries([['focused',trace.focus],['unfocused',unfocused],['restored',restored]].map(([label,sample]) => [label,sample.capture.file ? join(evidence,sample.capture.file) : null]));
      trace.visualReviewCandidate=trace.adjudication.visualReviewCandidate;
      trace.diagnosis={ focused:focusGeometryDiagnosis(trace.focus,trace.indicatorEvidence),restored:focusGeometryDiagnosis(restored,trace.indicatorEvidence) };
      if (!trace.focus.capture.stable || !unfocused.capture.stable || !restored.capture.stable) row.findings.push({ code:'FOCUS_CAPTURE_INCONCLUSIVE',target:trace.target,screenshotReviewRequired:true });
      if (trace.adjudication.legacy.failed) row.legacyFindings.push({ code:'KEYBOARD_FOCUS_NOT_ACCREDITED',target:trace.target,diagnostic:'legacy-full-rect-and-center-oracle',diagnosis:trace.diagnosis,currentAdjudication:trace.adjudication });
      if (trace.adjudication.status!=='ACCREDITED_LOCAL_SYNTHETIC') row.findings.push({ code:'KEYBOARD_FOCUS_NOT_ACCREDITED',target:trace.target,diagnostic:'approved-settled-painted-visible-portion-oracle',adjudication:trace.adjudication,screenshotReviewRequired:true });
      if (!trace.focus.capture.legacyStable || !restored.capture.legacyStable) row.legacyFindings.push({ code:'FOCUS_CAPTURE_INCONCLUSIVE',target:trace.target,diagnostic:'legacy-raw-style-bracket',currentStable:trace.focus.capture.stable && restored.capture.stable,exception:'non-painted-raw-style-changes-do-not-invalidate-current-painted-geometry-bracket' });
      if (restored.index !== trace.focus.index || restored.lost || !(await evaluate(cdp, session, matched)).matched) throw fail('MATRIX_KEYBOARD_ROUNDTRIP_FAILED');
      return;
    }
    if (i === 48) break;
    await dispatchKey(cdp, session, 'Tab');
    const step=await evaluate(cdp, session, focusExpression);
    trace.steps.push(step);
    if (step.themeToggle && !row.toggleKeyboardEvidence) {
      row.toggleKeyboardEvidence=await captureFocusSnapshot(cdp,session,join(evidence,`${row.id}-toggle-focused.png`));
      if (!row.toggleKeyboardEvidence.capture.stable) row.findings.push({ code:'FOCUS_CAPTURE_INCONCLUSIVE',target:'theme-toggle',screenshotReviewRequired:true });
    }
  }
  row.findings.push({ code: 'KEYBOARD_TARGET_UNREACHABLE', target: trace.target });
  trace.boundedTraversalCompleted = false;
  throw fail('MATRIX_KEYBOARD_UNREACHABLE');
}

async function activateKeyboard(cdp, session, check, row, text, key, evidence) {
  await seekKeyboard(cdp, session, check, row, 'button', text, evidence);
  cdp.setContext?.({ case:row.id,step:'keyboard-activation',target:row.keyboard.at(-1).target });
  const before = await evaluate(cdp, session, focusExpression);
  await dispatchKey(cdp, session, 'Tab', true);
  const backward = await evaluate(cdp, session, focusExpression);
  await dispatchKey(cdp, session, 'Tab');
  const restored = await evaluate(cdp, session, focusExpression);
  const roundTrip = { target: text === 'Optimizar mi CV' ? 'optimize' : text.startsWith('Confirmar') ? 'confirm' : 'remove', focusIndex: before.index, backwardChanged: backward.index !== before.index, backwardLost: backward.lost, restored: restored.index === before.index && !restored.lost, key };
  row.roundTrips.push(roundTrip);
  if (!roundTrip.backwardChanged || !roundTrip.restored) {
    row.findings.push({ code: 'KEYBOARD_ROUNDTRIP_FAILED', target: roundTrip.target });
    throw fail('MATRIX_KEYBOARD_ROUNDTRIP_FAILED');
  }
  await dispatchKey(cdp, session, key);
}

const layoutExpression = `(() => {
  const root = document.documentElement;
  const preview = document.querySelector('article[aria-label="Contenido del CV"]');
  const controls = [...document.querySelectorAll('main button,main textarea,main input')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height; });
  const measurements = controls.map((e,index) => {
    e.scrollIntoView({block:'center',behavior:'instant'});
    const r=e.getBoundingClientRect(); const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return {index,tag:e.tagName,disabled:!!e.disabled,x:r.x,width:r.width,height:r.height,horizontalOverflow:r.x < -1 || r.right > innerWidth+1 || e.scrollWidth > e.clientWidth+1,
      hit: !!hit && (hit===e || e.contains(hit))};
  });
  const p=preview?.getBoundingClientRect();
  return { pageOverflow: Math.max(root.scrollWidth,document.body.scrollWidth) > innerWidth+1,
    previewPresent:!!preview, previewOverflow: !!preview && (preview.scrollWidth > preview.clientWidth+1 || p.x < -1 || p.right > innerWidth+1),
    controls:measurements };
})()`;

export function matrixLayoutFindings(layout) {
  const findings = [];
  if (layout.pageOverflow) findings.push({ code: 'PAGE_OVERFLOW' });
  if (layout.previewOverflow) findings.push({ code: 'PREVIEW_OVERFLOW' });
  for (const control of layout.controls) {
    if (control.horizontalOverflow) findings.push({ code: 'CONTROL_OVERFLOW', index: control.index });
    if (!control.hit) findings.push({ code: 'CONTROL_OBSCURED', index: control.index });
  }
  return findings;
}

export function matrixStateFindings(label, observed) {
  if (!['loading','error','pending','applied','removed','no-changes'].includes(label)) throw fail('INVALID_MATRIX_STATE');
  const findings = [];
  if (observed.busy !== (label === 'loading' ? 'true' : 'false')) findings.push({ code: 'STATE_BUSY_MISMATCH', state: label });
  const nodes = observed.nodeSemantics ?? {};
  const messages = observed.messages ?? {};
  const semantics = observed.semantics ?? {};
  if (label === 'loading') {
    if (!observed.loading) findings.push({ code: 'STATE_MESSAGE_MISSING', state: label });
    if (nodes.loading?.role !== 'status' || nodes.loading.live !== 'polite') findings.push({ code: 'STATE_SEMANTICS_MISMATCH', state: label });
  } else if (label === 'error') {
    if (!observed.expectedError) findings.push({ code: 'STATE_MESSAGE_MISSING', state: label });
    if (nodes.error?.role !== 'alert' || nodes.error.live !== null || semantics.alertCount !== 1) findings.push({ code: 'STATE_SEMANTICS_MISMATCH', state: label });
  } else {
    const messageKey = label === 'no-changes' ? 'noChanges' : label === 'applied' ? 'applied' : 'pending';
    if (!messages[messageKey]) findings.push({ code: 'STATE_MESSAGE_MISSING', state: label, node: 'result' });
    if (nodes.result?.role !== 'status' || nodes.result.live !== 'off' || !semantics.resultLabelled) findings.push({ code: 'STATE_SEMANTICS_MISMATCH', state: label, node: 'result' });
    if (label !== 'no-changes') {
      if (!messages[label === 'applied' ? 'proposalApplied' : 'proposalPending']) findings.push({ code: 'STATE_MESSAGE_MISSING', state: label, node: 'proposal' });
      if (nodes.proposal?.role !== 'status' || nodes.proposal.live !== 'polite' || nodes.proposal.atomic !== 'true' || !nodes.proposalDescribed) findings.push({ code: 'STATE_SEMANTICS_MISMATCH', state: label, node: 'proposal' });
    }
  }
  return findings;
}

async function captureMatrixState(cdp, session, evidence, row, label, observed) {
  cdp.setContext?.({ case:row.id,step:`state-${label}` });
  const focus = await captureFocusSnapshot(cdp, session, join(evidence,`${row.id}-${label}-focus.png`));
  let continuation;
  if (['loading','error'].includes(label)) {
    continuation=await observeTabContinuation(cdp,session,focus,join(evidence,`${row.id}-${label}-after-tab.png`));
    if (continuation.after.themeToggle && !row.toggleKeyboardEvidence) row.toggleKeyboardEvidence=continuation.after;
  }
  if (!focus.capture.stable || continuation && !continuation.after.capture.stable) row.findings.push({ code:'FOCUS_CAPTURE_INCONCLUSIVE',state:label,screenshotReviewRequired:true });
  if (!focus.capture.legacyStable || continuation && !continuation.after.capture.legacyStable) row.legacyFindings.push({ code:'FOCUS_CAPTURE_INCONCLUSIVE',state:label,diagnostic:'legacy-raw-style-bracket',exception:'current-stability-compares-node-geometry-and-painted-properties; raw-styles-retained',currentStable:focus.capture.stable && (!continuation || continuation.after.capture.stable) });
  const layout = await evaluate(cdp, session, layoutExpression);
  row.findings.push(...matrixLayoutFindings(layout).map(finding => ({ ...finding, state: label })));
  row.findings.push(...matrixStateFindings(label, observed));
  if (['pending','no-changes'].includes(label) && !focus.result) row.findings.push({ code: 'RESULT_FOCUS_NOT_OBSERVED', state: label });
  if (['applied','removed'].includes(label) && focus.lost) row.findings.push({ code: 'PROPOSAL_FOCUS_LOST', state: label });
  if (['applied','removed'].includes(label) && !focus.lost && focus.index !== row.roundTrips.at(-1).focusIndex) row.findings.push({ code: 'PROPOSAL_FOCUS_CHANGED', state: label });
  const anchor = label === 'loading' ? `[...document.querySelectorAll('[role="status"]')].find(e => e.textContent.trim() === 'Optimizando')` : label === 'error' ? `document.querySelector('[role="alert"]')` : `document.querySelector('#cv-tailoring-status')`;
  await cdp.send('Runtime.evaluate', { expression: `(() => { const e = ${anchor}; e?.scrollIntoView({block:'center',behavior:'instant'}); })()`, timeout: 2000 }, session);
  const file = `${row.id}-${label}.png`;
  await screenshot(cdp, session, join(evidence, file));
  const state = { state: label, file, filePurpose:'state-anchor-after-instrumental-scroll',synthetic: true, busy: observed.busy, expectedError: observed.expectedError, semantics: observed.semantics, nodeSemantics: observed.nodeSemantics, messages: observed.messages, domContract: matrixStateFindings(label, observed).length === 0, announcements: 'NOT_VERIFIED', focus, continuation,layout };
  if (['pending','applied','removed','no-changes'].includes(label)) {
    const expectedHeading = label === 'applied' ? '1 cambio incorporado por tu confirmación.' : label === 'no-changes' ? 'Análisis disponible: ninguna adaptación aplicada.' : 'Análisis disponible: cambios pendientes de revisión.';
    state.headingMatches = observed.heading === expectedHeading;
    if (!state.headingMatches) row.findings.push({ code: 'RESULT_HEADING_MISMATCH', state: label });
    state.preview = checkDocumentText(observed.preview, label === 'no-changes' ? 'pending' : label);
    const previewFile = `${row.id}-${label}-preview.png`;
    await cdp.send('Runtime.evaluate', { expression: `document.querySelector('article[aria-label="Contenido del CV"]')?.scrollIntoView({block:'center',behavior:'instant'})`, timeout: 2000 }, session);
    await screenshot(cdp, session, join(evidence, previewFile));
    state.previewFile = previewFile;
  }
  row.states.push(state);
}

async function runMatrix(cdp, session, origin, deadline, check, evidence, report, setMocks, releaseHold) {
  report.matrix = { downloads: false, realScreenReader: false, accessibilityCertification: false, announcements: 'NOT_VERIFIED', physicalDevice: false,
    focusOracle:{ legacy:'full-rect-visible-and-center-hit-and-differentiated-indicator',retained:true,legacyLocation:'cases[].legacyFindings',
      current:'FOCUS-SETTLED-01: settled node/focus, painted differentiated indicator and not completely occluded visible portion',wcag:'NOT_VERIFIED',physicalEditing:'NOT_VERIFIED' },cases: [] };
  for (const config of matrixCases) {
    check();
    cdp.setContext?.({ case:config.id,step:'case-setup' });
    const row = { ...config, status: 'INCOMPLETE', keyboard: [], roundTrips: [], states: [], findings: [],legacyFindings:[], syntheticStorageReset: false };
    report.matrix.cases.push(row);
    await cdp.send('Page.navigate', { url: 'about:blank' }, session);
    await cdp.send('Storage.clearDataForOrigin', { origin, storageTypes: 'local_storage' }, session);
    row.syntheticStorageReset = true;
    const mocks = createMatrixPolicy(origin);
    row.mocks = mocks.counts;
    setMocks(mocks);
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: config.width, height: config.height, deviceScaleFactor: 1, mobile: false }, session);
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: config.theme }, { name: 'prefers-reduced-motion', value: 'reduce' }] }, session);
    const navigation = await cdp.send('Page.navigate', { url: `${origin}/` }, session);
    if (navigation.errorText) throw fail('NAVIGATION_FAILED');
    const initial = await waitMatrix(cdp, session, deadline, check, state => state.width === config.width && state.height === config.height && state.dark === (config.theme === 'dark') && state.scheme === config.theme && state.sourceEmpty && state.jobEmpty && mocks.counts.profileGet === 1 && mocks.counts.usageGet === 1);
    row.effective = { width: initial.width, height: initial.height, theme: initial.scheme };
    row.initialScreenshot = `${row.id}-initial.png`;
    row.initialScreenshotCaptured = false;
    await screenshot(cdp, session, join(evidence, row.initialScreenshot));
    row.initialScreenshotCaptured = true;
    await acquireMatrixDocumentFocus(cdp, session, deadline, check, row);
    for (const [label, value] of [['Contenido de tu CV', sourceCv], ['Descripción de la vacante', jobText]]) {
      await seekKeyboard(cdp, session, check, row, `textarea[aria-label="${label}"]`, undefined, evidence);
      await cdp.send('Input.insertText', { text: value }, session);
    }
    await waitMatrix(cdp, session, deadline, check, state => state.saved && mocks.counts.profilePost === 1);
    mocks.arm('error');
    await activateKeyboard(cdp, session, check, row, 'Optimizar mi CV', 'Enter', evidence);
    cdp.setContext?.({ case:row.id,step:'state-loading' });
    const loading = await waitMatrix(cdp, session, deadline, check, state => state.loading && state.busy === 'true' && mocks.counts.optimizePost === 1);
    await captureMatrixState(cdp, session, evidence, row, 'loading', loading);
    await releaseHold();
    cdp.setContext?.({ case:row.id,step:'state-error' });
    const error = await waitMatrix(cdp, session, deadline, check, state => state.expectedError && state.busy === 'false' && state.previewCount === 0);
    await captureMatrixState(cdp, session, evidence, row, 'error', error);
    mocks.arm('tailored');
    await activateKeyboard(cdp, session, check, row, 'Optimizar mi CV', 'Space', evidence);
    cdp.setContext?.({ case:row.id,step:'state-pending' });
    const pending = await waitMatrix(cdp, session, deadline, check, state => !state.expectedError && state.previewCount === 1 && state.confirm === 1 && state.busy === 'false' && mocks.counts.usageGet === 2);
    await captureMatrixState(cdp, session, evidence, row, 'pending', pending);
    await activateKeyboard(cdp, session, check, row, 'Confirmar y aplicar propuesta 1', 'Enter', evidence);
    cdp.setContext?.({ case:row.id,step:'state-applied' });
    const applied = await waitMatrix(cdp, session, deadline, check, state => state.remove === 1 && state.heading === '1 cambio incorporado por tu confirmación.');
    await captureMatrixState(cdp, session, evidence, row, 'applied', applied);
    await activateKeyboard(cdp, session, check, row, 'Retirar propuesta 1', 'Space', evidence);
    cdp.setContext?.({ case:row.id,step:'state-removed' });
    const removed = await waitMatrix(cdp, session, deadline, check, state => state.confirm === 1 && state.remove === 0);
    await captureMatrixState(cdp, session, evidence, row, 'removed', removed);
    mocks.arm('no-changes');
    await activateKeyboard(cdp, session, check, row, 'Optimizar mi CV', 'Enter', evidence);
    cdp.setContext?.({ case:row.id,step:'state-no-changes' });
    const unchanged = await waitMatrix(cdp, session, deadline, check, state => state.previewCount === 1 && state.confirm === 0 && state.remove === 0 && state.heading === 'Análisis disponible: ninguna adaptación aplicada.' && mocks.counts.usageGet === 3);
    await captureMatrixState(cdp, session, evidence, row, 'no-changes', unchanged);
    check();
    if (mocks.counts.optimizePost !== 3 || mocks.counts.profilePost !== 1 || mocks.counts.profileGet !== 1 || mocks.counts.usageGet !== 3) throw fail('MATRIX_COUNTS_FAILED');
    row.toggleKeyboardObservation=row.toggleKeyboardEvidence ? 'NATURALLY_REACHED_NO_ACTIVATION' : 'NOT_REACHED_IN_REQUIRED_TRAVERSALS';
    row.status = row.findings.length ? 'FINDINGS' : 'PASS';
  }
}

export async function run(options) {
  const started = Date.now();
  const deadline = started + options.timeoutMs;
  const workEnd = deadline - 15000;
  const scenario = options.scenario ?? 'smoke';
  const report = { status: 'FAIL', scenario, mockedBackend: true, mcpIntegration: false, probes: 0, network: { allowed: 0, denied: 0, fixtures: 0 }, cleanup: {} };
  let next, chrome, profile, evidence, cdp, debugPort, guard, downloadDirectory, downloads, mocks, heldRequest;
  const signals = observeSignals(process, () => { if (cdp) cdp.fault = true; });
  const check = () => {
    if (signals.interrupted) throw fail('INTERRUPTED');
    if (guard?.violation) throw fail('EXTRA_TARGET_BLOCKED');
    if (downloads?.violation) throw fail('UNSAFE_DOWNLOAD');
    if (mocks?.counts.invalidApi) throw fail('UNEXPECTED_API_REQUEST');
    if (cdp?.fault) throw fail('CDP_UNAVAILABLE');
    if (Date.now()>=deadline) throw fail('GLOBAL_DEADLINE_EXCEEDED');
    if (Date.now()>=workEnd) throw fail('WORK_DEADLINE_EXCEEDED');
  };
  try {
    if (!['smoke', 'delivery', 'matrix'].includes(scenario)) throw fail('INVALID_SCENARIO');
    if (process.platform !== 'win32' || Number(process.versions.node.split('.')[0]) < 24 || typeof WebSocket !== 'function') throw fail('NODE24_WINDOWS_REQUIRED');
    await access(join(root, '.next', 'BUILD_ID'));
    await access(join(root, 'node_modules', 'next', 'dist', 'bin', 'next'));
    const chromePath = options.chrome ?? join(process.env.LOCALAPPDATA ?? '', 'Google', 'Chrome', 'Application', 'chrome.exe');
    if (!(await stat(chromePath)).isFile()) throw fail('CHROME_NOT_FOUND');
    const temp = join(process.env.LOCALAPPDATA ?? '', 'Temp', 'opencode');
    if (!(await stat(temp)).isDirectory()) throw fail('TEMP_PARENT_MISSING');
    await assertPortFree(options.port, workEnd);
    check();
    evidence = await mkdtemp(join(temp, 'cvibe-qa-evidence-'));
    profile = await mkdtemp(join(temp, 'cvibe-qa-profile-'));
    report.profileBasename = basename(profile);
    const origin = `http://localhost:${options.port}`;
    if (scenario === 'delivery') {
      downloadDirectory = await mkdtemp(join(evidence, 'synthetic-downloads-'));
      report.downloadDirectory = basename(downloadDirectory);
      mocks = createDeliveryPolicy(origin);
      report.mocks = { endpoints: ['GET /api/profile', 'GET /api/usage', 'POST /api/profile', 'POST /api/optimize'], pdfAllowedSynthetic: true, counts: mocks.counts };
      downloads = createDownloadGuard(origin);
    }
    next = launch(process.execPath, [join(root, 'node_modules', 'next', 'dist', 'bin', 'next'), 'start', '-H', 'localhost', '-p', String(options.port)], root);
    report.nextPid = next.child.pid;
    await readiness(origin, next, workEnd, report);
    await assertOwnedListener(options.port, next, workEnd);
    report.readyAnnounced = next.ready;
    check();
    chrome = launch(chromePath, [`--user-data-dir=${profile}`, '--remote-debugging-port=0', '--remote-debugging-address=127.0.0.1', '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-extensions', '--disable-component-extensions-with-background-pages', '--disable-quic', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1, EXCLUDE [::1]', '--window-size=1440,1000', 'about:blank'], root);
    report.chromePid = chrome.child.pid;
    const endpointEnd = Math.min(workEnd, Date.now() + 8000);
    let endpoint;
    for (let i = 0; i < 40; i++) {
      check();
      if (chrome.exited) throw fail('CHROME_EXITED');
      try {
        const content = await readFile(join(profile, 'DevToolsActivePort'), 'utf8');
        if (content.length > 512) throw fail('INVALID_CDP_ENDPOINT');
        const [port, path] = content.trim().split(/\r?\n/);
        endpoint = validateEndpoint(port, path);
        break;
      } catch (error) { if (error.code !== 'ENOENT') throw error; }
      await delay(200, undefined, { signal: AbortSignal.timeout(remaining(endpointEnd, 1000)) });
    }
    if (!endpoint) throw fail('CDP_ENDPOINT_TIMEOUT');
    debugPort = endpoint.port;
    report.debugPort = debugPort;
    await assertOwnedListener(debugPort, chrome, workEnd);
    cdp = await Cdp.open(endpoint.url, workEnd,deadline);
    report.cdpDiagnostics=cdp.diagnostics;
    report.budget={ operationMs:options.timeoutMs,workMs:options.timeoutMs-15000,cleanupReserveMs:15000 };
    await cdp.send('Target.setDiscoverTargets', { discover: true });
    const targets = await cdp.send('Target.getTargets');
    report.baselineTargets = targets.targetInfos.slice(0, 64).map(targetSummary);
    const { primaryTargetId: targetId, infrastructureIds } = validateBaseline(targets.targetInfos);
    guard = createTargetGuard(cdp, targetId, infrastructureIds);
    cdp.onEvent = (event) => {
      if (event.method.startsWith('Browser.download')) {
        if (downloads) downloads.handle(event);
        else cdp.fault = true;
        return;
      }
      if (['Target.attachedToTarget', 'Target.targetCreated', 'Target.targetInfoChanged'].includes(event.method)) {
        guard.handle(event).catch(() => { cdp.fault = true; });
        return;
      }
      if (event.method !== 'Fetch.requestPaused') return;
      const { requestId, request } = event.params;
      const session = event.sessionId;
      if (event.params.responseStatusCode && session === guard.primarySession) {
        const headers = [...(event.params.responseHeaders ?? []), { name: 'Content-Security-Policy', value: sandboxPolicy(scenario) }];
        cdp.send('Fetch.continueResponse', { requestId, responseCode: event.params.responseStatusCode, responsePhrase: event.params.responseStatusText ?? 'OK', responseHeaders: headers }, session)
          .then(() => { report.documentSandboxApplied = true; })
          .catch(() => { cdp.fault = true; });
        return;
      }
      const policy = session === guard.primarySession ? mocks ? mocks.policy(request) : networkPolicy(request.url, request.method, origin) : { action: 'deny' };
      let command;
      if (policy.action === 'allow') {
        report.network.allowed++;
        command = cdp.send('Fetch.continueRequest', { requestId }, session);
      } else if (policy.action === 'hold') {
        if (scenario !== 'matrix' || heldRequest) { cdp.fault = true; command = cdp.send('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' }, session); }
        else {
          heldRequest = { requestId, session, policy, timer: setTimeout(() => {
            report.matrixHoldTimeout = true;
            cdp.fault = true;
          }, remaining(workEnd, 3500)) };
          return;
        }
      } else if (policy.action === 'fixture') {
        report.network.fixtures++;
        command = cdp.send('Fetch.fulfillRequest', { requestId, responseCode: policy.code ?? 200, responseHeaders: [{ name: 'Content-Type', value: 'application/json' }, { name: 'Cache-Control', value: 'no-store' }], body: Buffer.from(JSON.stringify(policy.body)).toString('base64') }, session);
      } else {
        report.network.denied++;
        command = cdp.send('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' }, session);
      }
      command.catch(() => { cdp.fault = true; });
    };
    await cdp.send('Target.setAutoAttach', autoAttach);
    const confirmedTargets = await cdp.send('Target.getTargets');
    const confirmedBaseline = validateBaseline(confirmedTargets.targetInfos);
    if (confirmedBaseline.primaryTargetId !== targetId || confirmedBaseline.infrastructureIds.some((id) => !infrastructureIds.includes(id))) throw fail('UNSAFE_BASELINE');
    const attachEnd = Math.min(workEnd, Date.now() + 4000);
    while (!guard.primarySession) {
      check();
      await delay(50, undefined, { signal: AbortSignal.timeout(remaining(attachEnd, 1000)) });
    }
    const sessionId = guard.primarySession;
    await guard.enableChildren();
    await cdp.send('Browser.setDownloadBehavior', scenario === 'delivery' ? { behavior: 'allowAndName', downloadPath: downloadDirectory, eventsEnabled: true } : { behavior: 'deny', eventsEnabled: true });
    await cdp.send('Fetch.enable', { patterns: [{ urlPattern: '*', requestStage: 'Request' }, { urlPattern: `${origin}/`, resourceType: 'Document', requestStage: 'Response' }] }, sessionId);
    await cdp.send('Network.enable', {}, sessionId);
    await cdp.send('Network.setBypassServiceWorker', { bypass: true }, sessionId);
    await cdp.send('Network.setBlockedURLs', { urls: ['ws://*', 'wss://*'] }, sessionId);
    await cdp.send('Page.enable', {}, sessionId);
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: `for (const name of ['WebSocket', 'Worker', 'SharedWorker']) Object.defineProperty(globalThis, name, { value: class { constructor() { throw new Error('QA_NETWORK_BLOCKED'); } }, writable: false, configurable: false }); if (navigator.serviceWorker) Object.defineProperty(navigator.serviceWorker, 'register', { value: () => Promise.reject(new Error('QA_NETWORK_BLOCKED')), writable: false, configurable: false });` }, sessionId);
    check();
    await cdp.send('Runtime.runIfWaitingForDebugger', {}, sessionId);
    if (scenario === 'matrix') {
      await runMatrix(cdp, sessionId, origin, workEnd, check, evidence, report, current => { mocks = current; }, async () => {
        check();
        if (!heldRequest) throw fail('MATRIX_HELD_REQUEST_MISSING');
        const held = heldRequest;
        clearTimeout(held.timer);
        heldRequest = undefined;
        await cdp.send('Fetch.fulfillRequest', { requestId: held.requestId, responseCode: held.policy.code, responseHeaders: [{ name: 'Content-Type', value: 'application/json' }, { name: 'Cache-Control', value: 'no-store' }], body: Buffer.from(JSON.stringify(held.policy.body)).toString('base64') }, held.session);
        report.network.fixtures++;
      });
    } else {
    const navigation = await cdp.send('Page.navigate', { url: `${origin}/` }, sessionId);
    if (navigation.errorText) throw fail('NAVIGATION_FAILED');
    await waitState(cdp, sessionId, workEnd, false);
    if (scenario === 'delivery') {
      await runDelivery(cdp, sessionId, workEnd, check, evidence, downloadDirectory, downloads, mocks, report);
    } else {
      await cdp.send('Runtime.evaluate', { expression: `document.querySelectorAll('button').forEach(b => { if (b.textContent.trim() === 'Analizar solo mi CV') b.scrollIntoView({block:'center'}); })`, timeout: 2000 }, sessionId);
      const before = await waitState(cdp, sessionId, workEnd, false);
      if (before.x <= 0 || before.y <= 0 || before.x >= 1440 || before.y >= 1000) throw fail('BUTTON_OUTSIDE_VIEWPORT');
      await screenshot(cdp, sessionId, join(evidence, 'before.png'));
      check();
      await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: before.x, y: before.y, button: 'left', clickCount: 1 }, sessionId);
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: before.x, y: before.y, button: 'left', clickCount: 1 }, sessionId);
      await waitState(cdp, sessionId, workEnd, true);
      await screenshot(cdp, sessionId, join(evidence, 'after.png'));
      check();
      report.interaction = { realMouseInput: true, pressedChanged: true, jobInputRemoved: true, scanHeadingAppeared: true };
    }
    }
    check();
    if (cdp.fault || next.exited || chrome.exited) throw fail('RUNTIME_FAILED');
    if (!report.documentSandboxApplied) throw fail('DOCUMENT_SANDBOX_NOT_APPLIED');
    report.status = 'PASS';
    if (report.matrix?.cases.some(row => row.status !== 'PASS')) {
      report.status = 'FAIL';
      report.failure = 'MATRIX_PRODUCT_FINDINGS';
    }
  } catch (error) {
    report.status = 'FAIL';
    report.failure = signals.interrupted ? 'INTERRUPTED' : /^[A-Z][A-Z0-9_]{1,60}$/.test(error.message ?? '') ? error.message : 'OPERATION_FAILED';
  } finally {
    if (heldRequest) { clearTimeout(heldRequest.timer); heldRequest = undefined; }
    if (cdp) {
      cdp.setContext({ step:'cleanup' });
      cdp.deadlineKind='cleanup';
      cdp.deadline = Math.min(deadline, Date.now() + 1500);
      try { await cdp.send('Browser.close'); } catch { }
      cdp.socket.close();
    }
    for (const [name, state] of [['chrome', chrome], ['next', next]]) {
      try { await stopOwned(state, deadline); report.cleanup[name] = true; } catch (error) {
        report.cleanup[name] = false;
        report.cleanupFailures ??= {};
        report.cleanupFailures[name] = /^[A-Z][A-Z0-9_]{1,60}$/.test(error.message ?? '') ? error.message : 'CLEANUP_OPERATION_FAILED';
      }
    }
    for (const [name, port] of [['appPort', next ? options.port : undefined], ['debugPort', debugPort]]) {
      if (!port) continue;
      try { await assertPortFree(port, deadline); report.cleanup[name] = true; } catch { report.cleanup[name] = false; }
    }
    if (profile) {
      try {
        await rm(profile, { recursive: true, force: true, maxRetries: 2, retryDelay: 100 });
        try { await access(profile); report.cleanup.profile = false; } catch (error) { report.cleanup.profile = error.code === 'ENOENT'; }
      } catch { report.cleanup.profile = false; }
    }
    report.blockedTargets = guard?.blocked ?? 0;
    if (report.matrix) {
      report.matrix.optimizeImageTriples=collectOptimizeImageTriples(report.matrix.cases);
      report.matrix.optimizeImageTripleCount=report.matrix.optimizeImageTriples.length;
      report.matrix.nativeVisualReviewCandidateCount=report.matrix.optimizeImageTriples.filter(triple => triple.review.status==='VISUAL_REVIEW_CANDIDATE').length;
    }
    report.blockedTargetDetails = guard?.details ?? [];
    if (downloads?.violation) { report.status = 'FAIL'; report.failure = 'UNSAFE_DOWNLOAD'; }
    if (mocks?.counts.invalidApi) { report.status = 'FAIL'; report.failure = 'UNEXPECTED_API_REQUEST'; }
    finalizeReport(report, { interrupted: signals.interrupted, targetViolation: guard?.violation, deadline });
    report.elapsedMs = Date.now() - started;
  }
  try {
    finalizeReport(report, { interrupted: signals.interrupted, targetViolation: guard?.violation, deadline });
    if (evidence) writeFileSync(join(evidence, 'report.json'), `${JSON.stringify(report, null, 2)}\n`, { flag: 'wx' });
    return { report, evidence };
  } finally { signals.dispose(); }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const options = parseOptions(process.argv.slice(2));
    if (options.help) console.log('node scripts/browser-qa.mjs [--scenario smoke|delivery|matrix] [--port 3117] [--timeout-ms MS] [--chrome PATH]\nWindows / Node24. Existing build required. Mocked backend; own visible Chrome; finite cleanup. Smoke/delivery default and maximum: 90000ms. Matrix default and maximum: 180000ms, supervisor 195000ms, cleanup reserve 15000ms. Delivery reads three real downloads. Matrix: six desktop-emulated size/theme cases, real keyboard, synthetic states, no downloads; not a physical-device or screen-reader check.');
    else {
      const result = await run(options);
      console.log(JSON.stringify(result));
      process.exitCode = result.report.status === 'PASS' ? 0 : 1;
    }
  } catch { console.error('BROWSER_QA_FAILED'); process.exitCode = 1; }
}
