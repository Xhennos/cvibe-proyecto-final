import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { Script } from 'node:vm';
import { cdpTimeoutCode, collectOptimizeImageTriples, nativeOutlineReviewCandidate } from './browser-qa.mjs';
import { acquireMatrixDocumentFocus, adjudicateKeyboardFocus, captureFocusSnapshot, Cdp, compareFocusSamples, completeOwnedStop, createDeliveryPolicy, createDownloadGuard, createMatrixPolicy, createTargetGuard, dispatchKey, documentFocusExpression, evaluate, extractPdfBytes, finalizeReport, focusExpression, focusGeometryDiagnosis, focusIndicatorEvidence, matrixCases, matrixExpression, matrixLayoutFindings, matrixStateFindings, measureFocusExposure, measureFocusGeometry, networkPolicy, observeSignals, observeTabContinuation, paintedFocusStyles, parseOptions, pdfItemsToText, remaining, sandboxPolicy, selectPage, settledFocusIndicatorEvidence, targetSummary, validateBaseline, validateEndpoint, validateListeners, waitForSettledFocus } from './browser-qa.mjs';
import { appliedCv, appliedDuty, checkDocumentText, expectedCv, jobText, matchesJsonBody, matrixError, matrixResponse, normalizedText, optimizeResponse, sourceCv, sourceDuty } from './browser-qa.fixture.mjs';

const origin = 'http://localhost:3117';

test('defaults and explicit finite options; reject unsafe budgets and ports', () => {
  assert.equal(parseOptions([]).port, 3117);
  assert.equal(parseOptions([]).timeoutMs, 90000);
  assert.equal(parseOptions(['--timeout-ms', '45000', '--port', '3118']).timeoutMs, 45000);
  assert.equal(parseOptions(['--help']).help, true);
  for (const args of [['--timeout-ms', '90001'], ['--timeout-ms', 'NaN'], ['--timeout-ms', '19999'], ['--port', '0'], ['--port', '65536'], ['--port', '3117.5'], ['--url', origin], ['--chrome']]) assert.throws(() => parseOptions(args));
});

test('deadline includes a strictly positive capped operation budget', () => {
  assert.equal(remaining(1000, 400, 500), 400);
  assert.equal(remaining(1000, 400, 900), 100);
  assert.throws(() => remaining(1000, 400, 1000), /DEADLINE/);
  assert.throws(() => remaining(1000, 400, 1001), /DEADLINE/);
});

test('allow only root and static assets; no operational GET or mutation reaches backend', () => {
  assert.equal(networkPolicy(`${origin}/`, 'GET', origin).action, 'allow');
  assert.equal(networkPolicy(`${origin}/_next/static/chunks/app.js`, 'GET', origin).action, 'allow');
  for (const path of ['/api/optimize', '/api/scan', '/api/chat', '/api/checkout', '/api/match', '/api/usage?email=x', '/api/%75sage?x=1', '/api/profile/extra', '/_next/image?url=https://example.com', '/planes', '/?x=1', '/_next/static/%2e%2e%2fapi/profile', '/_next/static/a%5cb']) {
    assert.equal(networkPolicy(`${origin}${path}`, 'GET', origin).action, 'deny', path);
  }
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD']) assert.equal(networkPolicy(`${origin}/api/profile`, method, origin).action, 'deny');
});

test('deny different origins, credentials, WebSockets and malformed URLs', () => {
  for (const url of ['https://localhost:3117/', 'http://localhost:3118/', 'http://127.0.0.1:3117/', 'http://localhost.evil:3117/', 'http://user:secret@localhost:3117/', 'ws://localhost:3117/', 'wss://example.com/', 'data:text/html,x', 'https://example.com/', 'not a URL', `${origin}/%zz`]) assert.equal(networkPolicy(url, 'GET', origin).action, 'deny');
});

test('fixtures contain only empty profile and explicitly synthetic usage', () => {
  assert.deepEqual(networkPolicy(`${origin}/api/profile`, 'GET', origin), { action: 'fixture', body: { exists: false } });
  const usage = networkPolicy(`${origin}/api/usage`, 'GET', origin);
  assert.equal(usage.action, 'fixture');
  assert.equal(usage.body.remaining, 5);
  assert.equal(usage.body.subscribed, false);
  assert.equal(usage.body.pdf_unlocked, false);
  assert.equal(usage.body.purchasable, false);
});

test('select only the sole blank page, never an existing app or user tab', () => {
  assert.equal(selectPage([{ type: 'browser', targetId: 'b' }, { type: 'page', url: 'about:blank', targetId: 'p' }]), 'p');
  for (const targets of [[], [{ type: 'page', url: origin, targetId: 'p' }], [{ type: 'page', url: 'about:blank' }], [{ type: 'page', url: 'about:blank', targetId: 'a' }, { type: 'page', url: 'about:blank', targetId: 'b' }]]) assert.throws(() => selectPage(targets), /UNSAFE_TARGETS/);
});

test('CDP endpoint cannot supply external hosts, arbitrary paths or invalid port', () => {
  assert.deepEqual(validateEndpoint('45678', '/devtools/browser/abc-123'), { port: 45678, url: 'ws://127.0.0.1:45678/devtools/browser/abc-123' });
  for (const [port, path] of [['0', '/devtools/browser/id'], ['65536', '/devtools/browser/id'], ['2.5', '/devtools/browser/id'], ['1234', '//external/path'], ['1234', '/devtools/page/id'], ['1234', '/devtools/browser/id?secret=x']]) assert.throws(() => validateEndpoint(port, path));
});

test('listener validation covers IPv4/IPv6 and refuses wildcard or foreign PID', () => {
  assert.equal(validateListeners(' TCP [::1]:3117 [::]:0 LISTENING 123\r\n TCP 127.0.0.1:3117 0.0.0.0:0 LISTENING 123', 3117, 123), true);
  for (const text of ['', 'TCP 0.0.0.0:3117 0.0.0.0:0 LISTENING 123', 'TCP [::]:3117 [::]:0 LISTENING 123', 'TCP [::1]:3117 [::]:0 LISTENING 999', 'TCP [::1]:31170 [::]:0 LISTENING 123', 'TCP [::1]:3117 [::]:0 ESTABLISHED 123']) assert.throws(() => validateListeners(text, 3117, 123), /UNSAFE_LISTENER/);
});

test('autoattached primary page is retained; every additional page/frame/worker stays paused and is closed', async () => {
  const commands = [];
  const guard = createTargetGuard({ send: async (method, params, session) => {
    commands.push({ method, params, session });
    return { success: true };
  } }, 'primary');
  const attached = (type, targetId, sessionId) => ({ method: 'Target.attachedToTarget', params: { sessionId, waitingForDebugger: true, targetInfo: { type, targetId } } });
  await guard.handle(attached('page', 'primary', 'primary-session'));
  assert.equal(guard.primarySession, 'primary-session');
  assert.equal(guard.violation, false);
  assert.equal(commands.length, 0);
  await guard.enableChildren();
  assert.equal(commands[0].method, 'Target.setAutoAttach');
  assert.equal(commands[0].params.waitForDebuggerOnStart, true);
  assert.equal(commands[0].params.flatten, true);
  assert.equal(commands[0].session, 'primary-session');
  for (const type of ['page', 'iframe', 'worker', 'shared_worker', 'service_worker']) {
    await guard.handle(attached(type, `extra-${type}`, `session-${type}`));
    const [intercept, close] = commands.slice(-2);
    assert.equal(intercept.method, 'Fetch.enable');
    assert.equal(intercept.session, `session-${type}`);
    assert.equal(close.method, 'Target.closeTarget');
    assert.equal(close.params.targetId, `extra-${type}`);
  }
  assert.equal(guard.violation, true);
  assert.equal(guard.blocked, 5);
  assert.equal(commands.some((command) => command.method === 'Runtime.runIfWaitingForDebugger'), false);
  assert.equal(commands.some((command) => command.method === 'Target.detachFromTarget'), false);
});

test('failed extra-target closure fails closed without resuming its script', async () => {
  const methods = [];
  const guard = createTargetGuard({ send: async (method) => { methods.push(method); return { success: false }; } }, 'primary');
  await assert.rejects(guard.handle({ method: 'Target.attachedToTarget', params: { sessionId: 'extra', targetInfo: { type: 'page', targetId: 'popup' } } }), /EXTRA_TARGET_CLOSE_FAILED/);
  assert.equal(guard.violation, true);
  assert.deepEqual(methods, ['Fetch.enable', 'Target.closeTarget']);
});

test('baseline permits only one blank page and identified Chrome internal UI', () => {
  const page = { type: 'page', url: 'about:blank', targetId: 'primary' };
  const ui = { type: 'browser_ui', url: 'chrome://tab-strip/', targetId: 'ui' };
  assert.deepEqual(validateBaseline([page, ui]), { primaryTargetId: 'primary', infrastructureIds: ['ui'] });
  for (const target of [
    { type: 'browser_ui', url: 'https://example.com/', targetId: 'external' },
    { type: 'browser_ui', url: 'chrome-untrusted://example/', targetId: 'unknown-ui' },
    { type: 'background_page', url: 'chrome-extension://component/background.html', targetId: 'background' },
    { type: 'service_worker', url: `${origin}/worker.js`, targetId: 'worker' },
    { type: 'iframe', url: 'about:blank', targetId: 'frame' },
  ]) assert.throws(() => validateBaseline([page, target]), /UNSAFE_BASELINE/);
  assert.throws(() => validateBaseline([page, { ...page, targetId: 'other' }]), /UNSAFE_BASELINE/);
  assert.deepEqual(targetSummary({ type: 'worker', url: 'https://user:secret@example.com/path?token=secret' }), { type: 'worker', scheme: 'https' });
});

test('only baseline Chrome UI is exempt; changed origins and new UI targets fail closed', async () => {
  const commands = [];
  const guard = createTargetGuard({ send: async (method, params) => { commands.push({ method, params }); return { success: true }; } }, 'primary', ['ui']);
  await guard.handle({ method: 'Target.targetInfoChanged', params: { targetInfo: { targetId: 'ui', type: 'browser_ui', url: 'chrome://tab-strip/' } } });
  assert.equal(guard.violation, false);
  assert.equal(commands.length, 0);
  await guard.handle({ method: 'Target.targetCreated', params: { targetInfo: { targetId: 'new-ui', type: 'browser_ui', url: 'chrome://tab-strip/' } } });
  await guard.handle({ method: 'Target.targetInfoChanged', params: { targetInfo: { targetId: 'ui', type: 'browser_ui', url: origin } } });
  assert.equal(guard.violation, true);
  assert.equal(guard.blocked, 2);
  assert.deepEqual(commands.map(command => command.method), ['Target.closeTarget', 'Target.closeTarget']);
});

test('SIGINT/SIGTERM during final cleanup invalidate an otherwise successful smoke', () => {
  for (const signal of ['SIGINT', 'SIGTERM']) {
    const emitter = new EventEmitter();
    const signals = observeSignals(emitter);
    const report = { status: 'PASS', cleanup: { chrome: true, next: true } };
    emitter.emit(signal);
    finalizeReport(report, { interrupted: signals.interrupted, targetViolation: false, deadline: 1000, now: 900 });
    assert.equal(report.status, 'FAIL');
    assert.equal(report.failure, 'INTERRUPTED');
    assert.equal(report.interrupted, true);
    signals.dispose();
    assert.equal(emitter.listenerCount(signal), 0);
  }
});

test('browser closure observed after taskkill reports missing PID still confirms exit; live process fails', async () => {
  const state = { exited: false };
  const timer = setTimeout(() => { state.exited = true; }, 20);
  try { await completeOwnedStop(state, 128, Date.now() + 2000); } finally { clearTimeout(timer); }
  await assert.rejects(completeOwnedStop({ exited: false }, 128, Date.now() + 2000), /CLEANUP_KILL_FAILED/);
});

test('final interruption and extra targets cannot hide incomplete cleanup', () => {
  const report = { status: 'PASS', cleanup: { chrome: true, profile: false } };
  finalizeReport(report, { interrupted: true, targetViolation: true, deadline: 1000, now: 1001 });
  assert.equal(report.status, 'FAIL');
  assert.equal(report.failure, 'CLEANUP_FAILED');
  assert.equal(report.interrupted, true);
  assert.equal(report.targetViolation, true);
  assert.equal(report.deadlineExceeded, true);
  const targetReport = { status: 'PASS', cleanup: { chrome: true } };
  finalizeReport(targetReport, { interrupted: false, targetViolation: true, deadline: 1000, now: 900 });
  assert.equal(targetReport.failure, 'EXTRA_TARGET_BLOCKED');
});

const apiRequest = (path, body, method = 'POST') => ({ url: `${origin}${path}`, method, headers: { 'Content-Type': 'application/json' }, postData: JSON.stringify(body) });

test('delivery is explicit; download sandbox permission never leaks to smoke', () => {
  assert.equal(parseOptions([]).scenario, 'smoke');
  assert.equal(parseOptions(['--scenario', 'delivery']).scenario, 'delivery');
  assert.throws(() => parseOptions(['--scenario', 'other']), /INVALID_SCENARIO/);
  assert.equal(sandboxPolicy('smoke').includes('allow-downloads'), false);
  assert.equal(sandboxPolicy('delivery').includes('allow-downloads'), true);
  for (const scenario of ['smoke', 'delivery']) {
    assert.match(sandboxPolicy(scenario), /frame-src 'none'; worker-src 'none'; object-src 'none'/);
    assert.equal(sandboxPolicy(scenario).includes('allow-popups'), false);
  }
});

test('delivery mocks exact real DOM requests, single autosave and single optimize; GET usage follows response', () => {
  const { policy, counts } = createDeliveryPolicy(origin);
  assert.deepEqual(policy({ url: `${origin}/api/profile`, method: 'GET' }).body, { exists: false });
  assert.equal(policy({ url: `${origin}/api/usage`, method: 'GET' }).body.remaining, 5);
  assert.deepEqual(policy(apiRequest('/api/profile', { source_text: sourceCv })).body, { ok: true });
  assert.deepEqual(policy({ url: `${origin}/api/profile`, method: 'GET' }).body, { exists: true, sourceText: sourceCv });
  const optimized = policy(apiRequest('/api/optimize', { job_description_text: jobText, user_cv_text: sourceCv }));
  assert.equal(optimized.action, 'fixture');
  assert.deepEqual(optimized.body, optimizeResponse());
  assert.equal(optimized.body.pdf_allowed, true);
  const usage = policy({ url: `${origin}/api/usage`, method: 'GET' }).body;
  assert.equal(usage.remaining, 4);
  assert.equal(usage.paidCredits, 0);
  assert.equal(usage.subscribed, false);
  assert.equal(usage.pdf_unlocked, false);
  assert.equal(usage.purchasable, false);
  assert.equal(counts.invalidApi, 0);
  assert.equal(policy(apiRequest('/api/profile', { source_text: sourceCv })).action, 'deny');
  assert.equal(policy(apiRequest('/api/optimize', { user_cv_text: sourceCv, job_description_text: jobText })).action, 'deny');
  assert.equal(counts.profilePost, 1);
  assert.equal(counts.optimizePost, 1);
});

test('unexpected mutations, bodies, content types, query, encoded paths and order fail closed', () => {
  const requests = [
    apiRequest('/api/optimize', { user_cv_text: sourceCv, job_description_text: jobText }),
    apiRequest('/api/profile', { source_text: sourceCv, extra: true }),
    apiRequest('/api/profile', { source_text: `${sourceCv} changed` }),
    apiRequest('/api/profile', { source_text: sourceCv }, 'PUT'),
    apiRequest('/api/profile?x=1', { source_text: sourceCv }),
    apiRequest('/api/%70rofile', { source_text: sourceCv }),
    apiRequest('/api/checkout', { source_text: sourceCv }),
    { ...apiRequest('/api/profile', { source_text: sourceCv }), headers: {} },
    { ...apiRequest('/api/profile', { source_text: sourceCv }), postData: '{' },
    { url: `${origin}/api/profile`, method: 'GET', hasPostData: true },
  ];
  for (const request of requests) {
    const { policy, counts } = createDeliveryPolicy(origin);
    assert.equal(policy(request).action, 'deny');
    assert.equal(counts.invalidApi, 1);
    assert.equal(counts.profilePost + counts.optimizePost, 0);
  }
  const { policy } = createDeliveryPolicy(origin);
  for (const url of ['https://example.com/api/profile', 'http://127.0.0.1:3117/api/profile', 'http://localhost:3118/api/profile', 'http://user:password@localhost:3117/api/profile']) assert.equal(policy({ ...apiRequest('/api/profile', { source_text: sourceCv }), url }).action, 'deny');
  assert.equal(policy({ url: `${origin}/_next/static/app.js`, method: 'GET' }).action, 'allow');
  assert.equal(networkPolicy(`${origin}/api/optimize`, 'POST', origin).action, 'deny');
});

test('JSON matching rejects arrays/null/extra keys/types/oversize without echoing input', () => {
  for (const body of ['null', '[]', 'true', '{"source_text":12}', 'x'.repeat(4097), JSON.stringify({ source_text: sourceCv, other: 1 })]) assert.equal(matchesJsonBody(body, { source_text: sourceCv }), false);
  assert.equal(matchesJsonBody(JSON.stringify({ source_text: sourceCv }), { source_text: sourceCv }), true);
});

test('optimize mock rejects altered source/job and added document after valid autosave', () => {
  for (const body of [
    { user_cv_text: `${sourceCv} changed`, job_description_text: jobText },
    { user_cv_text: sourceCv, job_description_text: `${jobText} changed` },
    { user_cv_text: sourceCv, job_description_text: jobText, document: {} },
    { user_cv_text: sourceCv },
  ]) {
    const { policy, counts } = createDeliveryPolicy(origin);
    policy(apiRequest('/api/profile', { source_text: sourceCv }));
    assert.equal(policy(apiRequest('/api/optimize', body)).action, 'deny');
    assert.equal(counts.optimizePost, 0);
    assert.equal(counts.invalidApi, 1);
  }
});

test('fixture oracle preserves complete source and unique replacement, rejects loss/duplication/order/invented facts', () => {
  assert.equal(sourceCv.split(sourceDuty).length, 2);
  assert.equal(appliedCv.split(appliedDuty).length, 2);
  assert.equal(expectedCv('pending'), sourceCv);
  assert.equal(expectedCv('removed'), sourceCv);
  assert.equal(checkDocumentText(appliedCv, 'applied').order, true);
  assert.equal(checkDocumentText(sourceCv.replaceAll(' ', '\n'), 'pending').parity, true);
  for (const text of [sourceCv.slice(1), `${sourceCv} ${sourceDuty}`, sourceCv.split('. ').reverse().join('. '), appliedCv]) assert.throws(() => checkDocumentText(text, 'pending'), /DOCUMENT_PARITY_FAILED/);
  for (const fact of ['inglés', 'programación', 'reportes mensuales', 'Empresa ficticia Beta']) assert.throws(() => checkDocumentText(`${sourceCv} ${fact}`, 'pending'), /INVENTED_FACT_IN_DOCUMENT/);
  assert.throws(() => expectedCv('unknown'), /INVALID_DELIVERY_STATE/);
  assert.equal(Object.hasOwn(optimizeResponse(), 'document'), false);
  assert.equal(Object.hasOwn(optimizeResponse(), 'submission'), false);
});

test('download guard associates only armed local blob, exact filename/frame and completed GUID', () => {
  const guard = createDownloadGuard(origin);
  for (const label of ['pending', 'applied', 'removed']) {
    guard.arm(label, 'primary-frame');
    guard.handle({ method: 'Browser.downloadWillBegin', params: { guid: `guid-${label}`, url: `blob:${origin}/synthetic-id`, suggestedFilename: 'cv-optimizado.pdf', frameId: 'primary-frame' } });
    assert.equal(guard.downloads.at(-1).completed, false);
    guard.handle({ method: 'Browser.downloadProgress', params: { guid: `guid-${label}`, state: 'completed' } });
    assert.equal(guard.downloads.at(-1).completed, true);
  }
  assert.equal(guard.violation, false);
  assert.equal(guard.downloads.length, 3);
  assert.throws(() => guard.arm('pending', 'primary-frame'), /UNSAFE_DOWNLOAD_ARM/);
});

test('download guard rejects viewer/network downloads, unsolicited events, traversal, wrong frame and cancellation', () => {
  const valid = { guid: 'safe-id', url: `blob:${origin}/synthetic-id`, suggestedFilename: 'cv-optimizado.pdf', frameId: 'primary-frame' };
  for (const override of [{ url: `${origin}/file.pdf` }, { url: 'blob:https://example.com/id' }, { url: `blob:${origin}.evil/id` }, { guid: '../file' }, { suggestedFilename: 'other.pdf' }, { frameId: 'other-frame' }]) {
    const guard = createDownloadGuard(origin);
    guard.arm('pending', 'primary-frame');
    guard.handle({ method: 'Browser.downloadWillBegin', params: { ...valid, ...override } });
    assert.equal(guard.violation, true);
    assert.equal(guard.downloads.length, 0);
  }
  const unsolicited = createDownloadGuard(origin);
  unsolicited.handle({ method: 'Browser.downloadWillBegin', params: valid });
  assert.equal(unsolicited.violation, true);
  const canceled = createDownloadGuard(origin);
  canceled.arm('pending', 'primary-frame');
  canceled.handle({ method: 'Browser.downloadWillBegin', params: valid });
  canceled.handle({ method: 'Browser.downloadProgress', params: { guid: valid.guid, state: 'canceled' } });
  assert.equal(canceled.violation, true);
  assert.equal(canceled.downloads[0].completed, false);
});

function syntheticPdf(stream) {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 6 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
  ];
  let pdf = '%PDF-1.4\n%' + 'synthetic-padding'.repeat(50) + '\n';
  const offsets = [0];
  for (const [index, object] of objects.entries()) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  }
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${offsets.length}\n0000000000 65535 f \n${offsets.slice(1).map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf);
}

test('local pdf.js reads actual PDF bytes and rejects header-only evidence', async () => {
  const stream = 'BT /F1 12 Tf 40 700 Td (First synthetic line) Tj 0 -20 Td (Second synthetic line) Tj ET';
  const read = await extractPdfBytes(syntheticPdf(stream), Date.now() + 5000);
  assert.equal(read.pages, 1);
  assert.equal(read.text, 'First synthetic line\nSecond synthetic line');
  await assert.rejects(extractPdfBytes(Buffer.from('%PDF-'), Date.now() + 5000), /INVALID_PDF_SIZE/);
  await assert.rejects(extractPdfBytes(Buffer.alloc(1200), Date.now() + 5000), /INVALID_PDF_HEADER/);
});

test('real PDFs preserve adjacent separate operators and split words without manufacturing spaces', async () => {
  for (const [stream, expected] of [
    ['BT /F1 12 Tf 40 700 Td (Excel) Tj (intermedio) Tj ET', 'Excelintermedio'],
    ['BT /F1 12 Tf 40 700 Td (Excel) Tj /F2 12 Tf (intermedio) Tj ET', 'Excelintermedio'],
    ['BT /F1 12 Tf 40 700 Td (Ex) Tj (cel) Tj ( intermedio) Tj ET', 'Excel intermedio'],
    ['BT /F1 12 Tf 40 700 Td (Ex) Tj /F2 12 Tf (cel) Tj /F1 12 Tf ( intermedio) Tj ET', 'Excel intermedio'],
    ['BT /F1 12 Tf 40 700 Td (Excel) Tj ( intermedio) Tj ET', 'Excel intermedio'],
    ['BT /F1 12 Tf 40 700 Td [(Excel) -278 (intermedio)] TJ ET', 'Excel intermedio'],
  ]) {
    const read = await extractPdfBytes(syntheticPdf(stream), Date.now() + 5000);
    assert.equal(read.text, expected);
  }
  const contiguous = await extractPdfBytes(syntheticPdf('BT /F1 12 Tf 40 700 Td (Excel) Tj /F2 12 Tf (intermedio) Tj ET'), Date.now() + 5000);
  assert.throws(() => checkDocumentText(sourceCv.replace('Excel intermedio', contiguous.text), 'pending'), /DOCUMENT_PARITY_FAILED/);
  const fragmented = await extractPdfBytes(syntheticPdf('BT /F1 12 Tf 40 700 Td (Ex) Tj /F2 12 Tf (cel) Tj /F1 12 Tf ( intermedio) Tj ET'), Date.now() + 5000);
  assert.equal(checkDocumentText(sourceCv.replace('Excel intermedio', fragmented.text), 'pending').parity, true);
});

test('real font-fragmented PDF exercises distinct pdf.js items at a contiguous word boundary', async () => {
  const imported = await import('pdfjs-dist');
  const { getDocument } = imported.default ?? imported;
  const bytes = syntheticPdf('BT /F1 12 Tf 40 700 Td (Ex) Tj /F2 12 Tf (cel) Tj /F1 12 Tf ( intermedio) Tj ET');
  const task = getDocument({ data: new Uint8Array(bytes), useSystemFonts: true, isEvalSupported: false, verbosity: 0 });
  try {
    const pdf = await task.promise;
    const items = (await (await pdf.getPage(1)).getTextContent()).items.filter(item => 'str' in item && item.str);
    assert.ok(items.length >= 3);
    assert.equal(items[0].str, 'Ex');
    assert.equal(items[1].str, 'cel');
    assert.equal(pdfItemsToText(items), 'Excel intermedio');
  } finally { await task.destroy(); }
});

test('PDF item geometry accredits separators, preserves contiguous fragments and refuses ambiguous boundaries', () => {
  const item = (str, x, width, extras = {}) => ({ str, dir: 'ltr', transform: [12, 0, 0, 12, x, 700], width, height: 12, hasEOL: false, ...extras });
  assert.equal(pdfItemsToText([item('Ex', 40, 12), item('cel', 52, 12)]), 'Excel');
  assert.equal(pdfItemsToText([item('Excel', 40, 24), item('intermedio', 67.336, 40)]), 'Excel intermedio');
  assert.equal(pdfItemsToText([item('Excel', 40, 24), item(' ', 64, 3.336, { height: 0 }), item('intermedio', 67.336, 40)]), 'Excel intermedio');
  assert.throws(() => pdfItemsToText([item('Excel', 40, 24), item(' ', 64, 0, { height: 0 }), item('intermedio', 64, 40)]), /PDF_TEXT_BOUNDARY_AMBIGUOUS/);
  for (const next of [item('cel', 52.5, 12), item('cel', 51, 12), item('cel', 80, 12), item('cel', 52, 12, { transform: [12, 0, 0, 12, 40, 680] })]) {
    assert.throws(() => pdfItemsToText([item('Ex', 40, 12), next]), /PDF_TEXT_BOUNDARY_AMBIGUOUS/);
  }
  assert.throws(() => pdfItemsToText([item('Excel', 40, 24, { dir: 'rtl' })]), /PDF_TEXT_GEOMETRY_UNSUPPORTED/);
});

test('document comparison allows only presentation line breaks, never collapsed or trimmed whitespace', () => {
  assert.equal(normalizedText('Excel\nintermedio'), 'Excel intermedio');
  for (const text of [sourceCv.replace('Excel intermedio', 'Excel  intermedio'), sourceCv.replace('Excel intermedio', 'Excel\tintermedio'), ` ${sourceCv}`, `${sourceCv} `, sourceCv.replace('Excel intermedio', 'Excelintermedio')]) {
    assert.throws(() => checkDocumentText(text, 'pending'), /DOCUMENT_PARITY_FAILED/);
  }
});

test('matrix covers exactly six finite size/theme cases and never gains downloads', () => {
  assert.equal(parseOptions(['--scenario', 'matrix']).scenario, 'matrix');
  assert.equal(parseOptions(['--scenario', 'matrix']).timeoutMs, 180000);
  assert.deepEqual(matrixCases.map(row => row.id), ['320-light','320-dark','390-light','390-dark','1440-light','1440-dark']);
  assert.ok(matrixCases.every(row => row.height === 900));
  assert.equal(sandboxPolicy('matrix'), sandboxPolicy('smoke'));
  assert.equal(sandboxPolicy('matrix').includes('allow-downloads'), false);
});

function readyMatrix() {
  const mocks = createMatrixPolicy(origin);
  mocks.policy({ url: `${origin}/api/usage`, method: 'GET' });
  mocks.policy({ url: `${origin}/api/profile`, method: 'GET' });
  mocks.policy(apiRequest('/api/profile', { source_text: sourceCv }));
  return mocks;
}

test('matrix mock plans one bounded held error, explicit retry and no-changes response with coherent usage', () => {
  const mocks = readyMatrix();
  mocks.arm('error');
  const error = mocks.policy(apiRequest('/api/optimize', { user_cv_text: sourceCv, job_description_text: jobText }));
  assert.deepEqual(error, { action: 'hold', code: 503, body: { error: matrixError } });
  mocks.arm('tailored');
  const retry = mocks.policy(apiRequest('/api/optimize', { user_cv_text: sourceCv, job_description_text: jobText }));
  assert.equal(retry.action, 'fixture');
  assert.equal(retry.code, 200);
  assert.equal(retry.body.changelog.length, 1);
  assert.equal(mocks.policy({ url: `${origin}/api/usage`, method: 'GET' }).body.remaining, 4);
  mocks.arm('no-changes');
  const unchanged = mocks.policy(apiRequest('/api/optimize', { user_cv_text: sourceCv, job_description_text: jobText }));
  assert.deepEqual(unchanged.body.changelog, []);
  assert.equal(mocks.policy({ url: `${origin}/api/usage`, method: 'GET' }).body.remaining, 3);
  assert.deepEqual(mocks.counts, { profileGet: 1, usageGet: 3, profilePost: 1, optimizePost: 3, invalidApi: 0 });
  assert.throws(() => mocks.arm('tailored'), /MATRIX_MOCK_ORDER/);
  assert.equal(Object.hasOwn(unchanged.body, 'document'), false);
  assert.equal(Object.hasOwn(unchanged.body, 'submission'), false);
});

test('matrix mocks reject out-of-order, duplicate, altered and operational requests', () => {
  for (const request of [
    apiRequest('/api/profile', { source_text: sourceCv }),
    apiRequest('/api/optimize', { user_cv_text: sourceCv, job_description_text: jobText }),
    { url: `${origin}/api/profile`, method: 'GET' },
    { url: `${origin}/api/usage`, method: 'GET' },
    apiRequest('/api/checkout', {}),
    apiRequest('/api/%6fptimize', { user_cv_text: sourceCv, job_description_text: jobText }),
    apiRequest('/api/optimize?x=1', { user_cv_text: sourceCv, job_description_text: jobText }),
    apiRequest('/api/optimize', { user_cv_text: sourceCv, job_description_text: jobText }, 'PUT'),
    { ...apiRequest('/api/optimize', { user_cv_text: sourceCv, job_description_text: jobText }), headers: {} },
  ]) {
    const mocks = readyMatrix();
    assert.equal(mocks.policy(request).action, 'deny');
    assert.equal(mocks.counts.invalidApi, 1);
  }
  for (const body of [{ user_cv_text: `${sourceCv} x`, job_description_text: jobText }, { user_cv_text: sourceCv, job_description_text: `${jobText} x` }, { user_cv_text: sourceCv, job_description_text: jobText, extra: true }]) {
    const mocks = readyMatrix();
    mocks.arm('error');
    assert.equal(mocks.policy(apiRequest('/api/optimize', body)).action, 'deny');
    assert.equal(mocks.counts.optimizePost, 0);
  }
  const mocks = readyMatrix();
  assert.throws(() => mocks.arm('no-changes'), /MATRIX_MOCK_ORDER/);
  mocks.arm('error');
  assert.throws(() => mocks.arm('error'), /MATRIX_MOCK_ORDER/);
  assert.equal(mocks.policy({ ...apiRequest('/api/optimize', { user_cv_text: sourceCv, job_description_text: jobText }), url: 'https://example.com/api/optimize' }).action, 'deny');
  assert.equal(mocks.policy({ url: `${origin}/_next/static/app.js`, method: 'GET' }).action, 'allow');
  assert.throws(() => matrixResponse('other'), /INVALID_MATRIX_VARIANT/);
});

test('keyboard CDP emits bounded native Tab/ShiftTab/Enter/Space without a DOM focus substitute', async () => {
  const commands = [];
  const cdp = { send: async (method, params, session) => commands.push({ method, params, session }) };
  await dispatchKey(cdp, 'primary', 'Tab');
  await dispatchKey(cdp, 'primary', 'Tab', true);
  await dispatchKey(cdp, 'primary', 'Enter');
  await dispatchKey(cdp, 'primary', 'Space');
  assert.equal(commands.length, 8);
  assert.ok(commands.every(command => command.method === 'Input.dispatchKeyEvent' && command.session === 'primary'));
  assert.deepEqual(commands.map(command => command.params.modifiers), [0,0,8,8,0,0,0,0]);
  assert.deepEqual(commands.map(command => command.params.type), ['keyDown','keyUp','keyDown','keyUp','keyDown','keyUp','keyDown','keyUp']);
  assert.deepEqual(commands.slice(4, 6).map(command => command.params), [
    { type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,modifiers:0,text:'\r' },
    { type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,modifiers:0 },
  ]);
  for (const index of [0,1,2,3,5,7]) assert.equal(Object.hasOwn(commands[index].params, 'text'), false);
  assert.equal(commands[6].params.text, ' ');
  assert.equal(commands[7].params.type, 'keyUp');
  assert.deepEqual(commands.map(command => command.params.key), ['Tab','Tab','Tab','Tab','Enter','Enter',' ',' ']);
  assert.equal(commands.filter(command => command.params.type === 'char').length, 0);
  await assert.rejects(dispatchKey(cdp, 'primary', 'Escape'), /INVALID_MATRIX_KEY/);
});

test('layout findings expose product overflow and occlusion without laundering them into PASS', () => {
  assert.deepEqual(matrixLayoutFindings({ pageOverflow: false, previewOverflow: false, controls: [{ index: 0, horizontalOverflow: false, hit: true }] }), []);
  assert.deepEqual(matrixLayoutFindings({ pageOverflow: true, previewOverflow: true, controls: [{ index: 2, horizontalOverflow: true, hit: false }] }), [
    { code: 'PAGE_OVERFLOW' }, { code: 'PREVIEW_OVERFLOW' }, { code: 'CONTROL_OVERFLOW', index: 2 }, { code: 'CONTROL_OBSCURED', index: 2 },
  ]);
});

function observedMatrixState(label) {
  return {
    busy: label === 'loading' ? 'true' : 'false', loading: true, expectedError: true,
    messages: { pending:true, applied:true, noChanges:true, proposalPending:true, proposalApplied:true },
    nodeSemantics: { result:{role:'status',live:'off'}, proposal:{role:'status',live:'polite',atomic:'true'}, loading:{role:'status',live:'polite'}, error:{role:'alert',live:null}, proposalDescribed:true },
    semantics: { resultLabelled:true, alertCount:1 },
  };
}

test('state-specific message and DOM semantics assertions gate findings for every matrix state', () => {
  for (const label of ['loading','error','pending','applied','removed','no-changes']) {
    assert.deepEqual(matrixStateFindings(label, observedMatrixState(label)), []);
    const absent = observedMatrixState(label);
    absent.messages = {};
    absent.loading = false;
    absent.expectedError = false;
    assert.ok(matrixStateFindings(label, absent).some(finding => finding.code === 'STATE_MESSAGE_MISSING'));
    const busy = observedMatrixState(label);
    busy.busy = label === 'loading' ? 'false' : 'true';
    assert.ok(matrixStateFindings(label, busy).some(finding => finding.code === 'STATE_BUSY_MISMATCH'));
    const semantics = observedMatrixState(label);
    semantics.nodeSemantics = {};
    assert.ok(matrixStateFindings(label, semantics).some(finding => finding.code === 'STATE_SEMANTICS_MISMATCH'));
  }
  assert.throws(() => matrixStateFindings('other', {}), /INVALID_MATRIX_STATE/);
});

test('unrelated polite/status nodes cannot substitute result and proposal contracts; live off remains explicit baseline', () => {
  for (const [node, property, value] of [
    ['result','role','presentation'], ['result','live','polite'], ['proposal','role',null], ['proposal','live','off'], ['proposal','atomic','false'],
  ]) {
    const observed = observedMatrixState('pending');
    observed.nodeSemantics[node][property] = value;
    observed.semantics.politeCount = 100;
    observed.semantics.statusCount = 100;
    assert.ok(matrixStateFindings('pending', observed).some(finding => finding.code === 'STATE_SEMANTICS_MISMATCH'));
  }
  const pending = observedMatrixState('pending');
  pending.messages.pending = false;
  assert.ok(matrixStateFindings('pending', pending).some(finding => finding.node === 'result'));
  const applied = observedMatrixState('applied');
  applied.messages.proposalApplied = false;
  assert.ok(matrixStateFindings('applied', applied).some(finding => finding.node === 'proposal'));
  const loading = observedMatrixState('loading');
  loading.nodeSemantics.loading.live = 'off';
  assert.ok(matrixStateFindings('loading', loading).length > 0);
  const error = observedMatrixState('error');
  error.nodeSemantics.error.live = 'off';
  assert.ok(matrixStateFindings('error', error).length > 0);
});

const noFocusStyles = { outlineWidth:'0px',outlineStyle:'none',outlineColor:'rgb(0, 0, 0)',outlineOffset:'0px',boxShadow:'none' };

function focusSamples(style, baseline, flags) {
  const focused = { index:3,focused:true,focusVisible:true,styles:style,...flags };
  return [focused, { index:3,focused:false,styles:baseline }, { ...focused,styles:{...style} }];
}

test('constant decoration and ambiguous transitions never accredit a focus indicator', () => {
  const decorated = { ...noFocusStyles,outlineWidth:'2px',outlineStyle:'solid',boxShadow:'rgb(0, 0, 0) 0px 2px 4px 0px' };
  assert.equal(focusIndicatorEvidence(...focusSamples(decorated, decorated, { outlineIndicator:true,shadowIndicator:true })).differentiated, false);
  const transparentShadow = { ...decorated,boxShadow:'rgba(0, 0, 0, 0) 0px 0px 0px 2px' };
  assert.equal(focusIndicatorEvidence(...focusSamples(transparentShadow, decorated, { outlineIndicator:true,shadowIndicator:false })).differentiated, false);
  const samples = focusSamples({ ...noFocusStyles,outlineWidth:'2px',outlineStyle:'solid' }, noFocusStyles, { outlineIndicator:true,shadowIndicator:false });
  samples[1].focused = true;
  assert.equal(focusIndicatorEvidence(...samples).differentiated, false);
  samples[1].focused = false;
  samples[2].index = 4;
  assert.equal(focusIndicatorEvidence(...samples).differentiated, false);
});

test('differentiated outline or visible ring is accredited only for the same control restored through keyboard', () => {
  for (const [style, flags] of [
    [{ ...noFocusStyles,outlineWidth:'2px',outlineStyle:'solid',outlineColor:'rgb(227, 6, 19)' },{outlineIndicator:true,shadowIndicator:false}],
    [{ ...noFocusStyles,boxShadow:'rgb(227, 6, 19) 0px 0px 0px 2px' },{outlineIndicator:false,shadowIndicator:true}],
  ]) {
    const samples = focusSamples(style, noFocusStyles, flags);
    const evidence = focusIndicatorEvidence(...samples);
    assert.equal(evidence.differentiated, true);
    assert.equal(evidence.screenshotReviewRequired, true);
    samples[2].styles = { ...noFocusStyles };
    assert.equal(focusIndicatorEvidence(...samples).differentiated, false);
  }
});

test('generated read-only DOM expressions are syntactically valid JavaScript', () => {
  assert.doesNotThrow(() => new Script(documentFocusExpression));
  assert.doesNotThrow(() => new Script(focusExpression));
  assert.doesNotThrow(() => new Script(matrixExpression));
});

function focusControlCdp(samples, bringError) {
  const commands = [];
  let index = 0;
  return { commands, send:async (method, params, session) => {
    commands.push({ method,params,session });
    if (method === 'Page.bringToFront') {
      if (bringError) throw bringError;
      return {};
    }
    assert.equal(method, 'Runtime.evaluate');
    return { result:{ type:'object',value:samples[Math.min(index++, samples.length - 1)] } };
  } };
}

test('document focus control brings only its own session forward before bounded observation, retaining hidden visibility', async () => {
  const cdp = focusControlCdp([
    { hasFocus:false,visibilityState:'hidden',activeTag:'BODY' },
    { hasFocus:false,visibilityState:'hidden',activeTag:'BODY' },
    { hasFocus:true,visibilityState:'hidden',activeTag:'BODY' },
  ]);
  const row = {};
  await acquireMatrixDocumentFocus(cdp, 'primary', Date.now() + 3000, () => {}, row);
  assert.deepEqual(cdp.commands.map(command => command.method), ['Runtime.evaluate','Page.bringToFront','Runtime.evaluate','Runtime.evaluate']);
  assert.ok(cdp.commands.every(command => command.session === 'primary'));
  assert.equal(row.documentFocusControl.status, 'DOCUMENT_FOCUS_ACQUIRED');
  assert.equal(row.documentFocusControl.samples.at(-1).visibilityState, 'hidden');
  assert.equal(row.documentFocusControl.samples.at(-1).hasFocus, true);
  assert.equal(row.documentFocusControl.physicalWindowVisibility, 'NOT_VERIFIED');
  assert.equal(row.documentFocusControl.before.hasFocus, false);
});

test('unaccredited document focus stops with bounded sanitized evidence and no keyboard or focus emulation', async () => {
  const cdp = focusControlCdp([{ hasFocus:false,visibilityState:'hidden',activeTag:'BODY' }]);
  const row = {};
  await assert.rejects(acquireMatrixDocumentFocus(cdp, 'primary', Date.now() + 3000, () => {}, row), /MATRIX_DOCUMENT_FOCUS_NOT_ACQUIRED/);
  assert.equal(row.documentFocusControl.status, 'FAIL');
  assert.equal(row.documentFocusControl.error, 'MATRIX_DOCUMENT_FOCUS_NOT_ACQUIRED');
  assert.equal(row.documentFocusControl.samples.length, 12);
  assert.equal(cdp.commands.filter(command => command.method === 'Page.bringToFront').length, 1);
  assert.ok(cdp.commands.every(command => ['Runtime.evaluate','Page.bringToFront'].includes(command.method)));
});

test('focus control errors and expired deadlines cannot produce precondition success or raw error output', async () => {
  const cdp = focusControlCdp([{ hasFocus:true,visibilityState:'unexpected value',activeTag:'arbitrary tag' }], new Error('private diagnostic detail'));
  const row = {};
  await assert.rejects(acquireMatrixDocumentFocus(cdp, 'primary', Date.now() + 3000, () => {}, row), /MATRIX_FOCUS_CONTROL_FAILED/);
  assert.equal(row.documentFocusControl.error, 'MATRIX_FOCUS_CONTROL_FAILED');
  assert.equal(row.documentFocusControl.before.visibilityState, 'unknown');
  assert.equal(row.documentFocusControl.before.activeTag, 'other');
  const expired = focusControlCdp([{ hasFocus:true,visibilityState:'visible',activeTag:'BODY' }]);
  const expiredRow = {};
  await assert.rejects(acquireMatrixDocumentFocus(expired, 'primary', Date.now() - 1, () => {}, expiredRow), /DEADLINE/);
  assert.equal(expiredRow.documentFocusControl.status, 'FAIL');
  assert.deepEqual(expiredRow.documentFocusControl.samples, []);
});

function geometryFixture({ rect = { x:10,y:-600,width:300,height:1200 }, viewport, parent, hit,toggle,styles } = {}) {
  const box = value => ({ ...value,left:value.x,top:value.y,right:value.x+value.width,bottom:value.y+value.height });
  const e={ getBoundingClientRect:() => box(rect),scrollLeft:0,scrollTop:17,contains:node => node===e,closest:() => null,parentElement:parent ?? null,
    styles:styles ?? { outlineStyle:'solid',outlineWidth:'2px',outlineOffset:'2px',boxShadow:'none' } };
  const script=new Script(`(${measureFocusGeometry.toString()})(element)`);
  const geometry=script.runInNewContext({ element:e,window:{ visualViewport:viewport },innerWidth:390,innerHeight:900,scrollX:0,scrollY:800,
    getComputedStyle:node => node.styles,document:{ querySelector:() => toggle ?? null,elementFromPoint:(x,y) => hit ? hit(x,y,e) : e } });
  return { geometry:JSON.parse(JSON.stringify(geometry)),visible:false,hit:false };
}

test('oversized focused textarea distinguishes viewport clipping from visible-sample occlusion without clearing legacy failure', () => {
  const sample=geometryFixture();
  assert.deepEqual(sample.geometry.rect,{ x:10,y:-600,width:300,height:1200,top:-600,left:10,right:310,bottom:600 });
  assert.deepEqual(sample.geometry.scroll,{ x:0,y:800,elementLeft:0,elementTop:17 });
  assert.equal(sample.geometry.visibleIntersection.height,600);
  assert.equal(sample.geometry.hitPoints.length,6);
  assert.equal(sample.geometry.hitPoints[0].inViewport,true);
  const diagnosis=focusGeometryDiagnosis(sample,{ differentiated:true });
  assert.deepEqual(diagnosis.classifications,['PARTIAL_CLIPPING','VISIBLE_SAMPLES_UNOBSCURED','STYLE_INDICATOR_DIFFERENTIATED']);
  assert.equal(diagnosis.legacyFullRectVisible,false);
  assert.equal(diagnosis.legacyCenterHit,false);
  assert.equal(diagnosis.wcag,'NOT_VERIFIED');
});

test('offscreen original center is never misreported as an occluder; visible intersection remains sampled', () => {
  const sample=geometryFixture({ rect:{ x:10,y:-1000,width:300,height:1200 } });
  const center=sample.geometry.hitPoints[0];
  assert.equal(center.inViewport,false);
  assert.equal(center.occluder,'none');
  assert.equal(sample.geometry.visibleIntersection.height,200);
  assert.ok(sample.geometry.hitPoints.slice(1).every(point => point.hit));
  assert.ok(!focusGeometryDiagnosis(sample).classifications.includes('ALL_VISIBLE_SAMPLES_OCCLUDED'));
});

test('visual viewport offsets and ancestor overflow clip intersection in client coordinates', () => {
  const parent={ getBoundingClientRect:() => ({ x:20,y:100,width:200,height:150,left:20,top:100,right:220,bottom:250 }),
    clientLeft:2,clientTop:2,clientWidth:196,clientHeight:146,scrollLeft:0,scrollTop:40,parentElement:null,styles:{ overflowX:'hidden',overflowY:'auto' } };
  const sample=geometryFixture({ rect:{ x:10,y:50,width:300,height:600 },parent,
    viewport:{ offsetLeft:30,offsetTop:150,pageLeft:30,pageTop:950,width:250,height:400,scale:1.5 } });
  assert.deepEqual(sample.geometry.visibleIntersection,{ x:30,y:150,left:30,top:150,right:218,bottom:248,width:188,height:98 });
  assert.equal(sample.geometry.ancestorClips[0].scrollTop,40);
  assert.equal(sample.geometry.visualViewport.scale,1.5);
  assert.ok(sample.geometry.hitPoints.slice(1).every(point => point.inViewport));
});

test('finite hit samples separate partial toggle overlap, all occluded, offscreen and absent evidence', () => {
  const toggle={ closest:() => true };
  const partial=geometryFixture({ rect:{ x:10,y:100,width:300,height:300 },hit:(x,y,e) => x>250 && y>300 ? toggle : e });
  assert.ok(partial.geometry.hitPoints.some(point => point.occluder==='theme-toggle'));
  assert.ok(focusGeometryDiagnosis(partial).classifications.includes('PARTIAL_SAMPLED_OCCLUSION'));
  const blocked=geometryFixture({ hit:() => toggle });
  assert.ok(focusGeometryDiagnosis(blocked).classifications.includes('ALL_VISIBLE_SAMPLES_OCCLUDED'));
  const offscreen=geometryFixture({ rect:{ x:10,y:-1000,width:300,height:100 } });
  assert.deepEqual(focusGeometryDiagnosis(offscreen).classifications,['NO_VISIBLE_INTERSECTION']);
  assert.deepEqual(focusGeometryDiagnosis({}).classifications,['GEOMETRY_INCONCLUSIVE']);
});

test('capture brackets screenshot with read-only measurements and exposes any focus/scroll/style change', async () => {
  for (const mutation of [null,{ index:4 },{ geometry:{ scroll:{ y:1 } } },{ styles:{ caretColor:'transparent' } }]) {
    const commands=[];
    const sample={ index:3,tag:'TEXTAREA',focused:true,focusVisible:true,hasFocus:true,visibilityState:'hidden',geometry:{ scroll:{ y:0 } },styles:{ caretColor:'rgb(0, 0, 0)' } };
    let capturedImage=false;
    const cdp={ send:async (method,params,session) => {
      commands.push({ method,session });
      assert.equal(method,'Runtime.evaluate');
      assert.equal(params.expression,focusExpression);
      return { result:{ type:'object',value:capturedImage ? { ...sample,...mutation } : sample } };
    } };
    const captured=await captureFocusSnapshot(cdp,'owned','synthetic-focused.png',async (client,session,path) => {
      assert.equal(client,cdp);
      assert.equal(path,'synthetic-focused.png');
      commands.push({ method:'Page.captureScreenshot',session });
      capturedImage=true;
    });
    assert.ok(commands.slice(0,-2).every(command => command.method==='Runtime.evaluate'));
    assert.deepEqual(commands.slice(-2).map(command => command.method),['Page.captureScreenshot','Runtime.evaluate']);
    assert.ok(commands.every(command => command.session==='owned'));
    assert.equal(captured.capture.stable,mutation===null);
    assert.equal(captured.capture.interveningInstrumentalScroll,false);
    assert.equal(captured.capture.atomic,false);
    assert.equal(captured.capture.correlation,mutation ? 'CHANGED_DURING_CAPTURE' : 'BRACKETED_STABLE');
  }
});

test('continuation observes one native Tab after BODY or retained CTA, without scroll, activation or forced focus', async () => {
  for (const before of [{ index:-1,lost:true },{ index:6,lost:false }]) {
    const commands=[];
    const next={ index:7,lost:false,focused:true,focusVisible:true,geometry:geometryFixture().geometry };
    const cdp={ send:async (method,params,session) => {
      commands.push({ method,params,session });
      if (method==='Input.dispatchKeyEvent') return {};
      assert.equal(method,'Runtime.evaluate');
      assert.equal(params.expression,focusExpression);
      return { result:{ type:'object',value:next } };
    } };
    const continuation=await observeTabContinuation(cdp,'owned',before,'after-tab.png',async () => { commands.push({ method:'Page.captureScreenshot',session:'owned' }); });
    assert.deepEqual(commands.slice(0,2).map(command => command.method),['Input.dispatchKeyEvent','Input.dispatchKeyEvent']);
    assert.ok(commands.slice(2,-2).every(command => command.method==='Runtime.evaluate'));
    assert.deepEqual(commands.slice(-2).map(command => command.method),['Page.captureScreenshot','Runtime.evaluate']);
    assert.deepEqual(commands.slice(0,2).map(command => [command.params.key,command.params.type]),[['Tab','keyDown'],['Tab','keyUp']]);
    assert.equal(continuation.lostBefore,before.lost);
    assert.equal(continuation.lostAfter,false);
    assert.equal(continuation.indexChanged,true);
    assert.equal(continuation.after.capture.stable,true);
    assert.equal(continuation.wcag,'NOT_VERIFIED');
  }
});

function settledSamples() {
  const sample={ ...geometryFixture(),index:3,tag:'TEXTAREA',nodePresent:true,hasFocus:true,lost:false,focused:true,focusVisible:true,
    styles:{ ...noFocusStyles,outlineWidth:'2px',outlineStyle:'solid',outlineColor:'rgb(227, 6, 19)',outlineOffset:'2px',caretColor:'rgb(0, 0, 0)' },
    settled:{ status:'SETTLED' },capture:{ stable:true } };
  return [sample,{ ...sample,focused:false,focusVisible:false,styles:{ ...noFocusStyles } },{ ...sample }];
}

function virtualSettlingClock() {
  let time=0;
  return { now:() => time,pause:async ms => { time+=ms; } };
}

test('non-painted outline color is retained raw but never destabilizes effective focus or supplies an indicator', async () => {
  const [sample]=settledSamples();
  const noPaint={ ...sample,styles:{ ...noFocusStyles,outlineColor:'rgb(200, 0, 0)' } };
  const changed={ ...noPaint,styles:{ ...noPaint.styles,outlineColor:'rgb(100, 0, 0)' } };
  const comparison=compareFocusSamples(noPaint,changed);
  assert.equal(comparison.stable,true);
  assert.equal(comparison.rawStyles,false);
  assert.equal(comparison.legacyStable,false);
  assert.equal(paintedFocusStyles(noPaint).outline,null);
  let reads=0;
  const settled=await waitForSettledFocus(async () => reads++%2 ? changed : noPaint,virtualSettlingClock());
  assert.equal(settled.status,'SETTLED');
  assert.equal(settled.elapsedMs,100);
  assert.equal(settled.samples.length,3);
});

test('interpolated painted outline must finish before focused and restored samples settle', async () => {
  const [sample]=settledSamples();
  for (const focused of [sample,{ ...sample,styles:{ ...sample.styles,outlineStyle:'auto' } }]) {
    const values=['rgb(10, 0, 0)','rgb(100, 0, 0)','rgb(200, 0, 0)','rgb(227, 6, 19)'];
    let index=0;
    const settled=await waitForSettledFocus(async () => ({ ...focused,styles:{ ...focused.styles,outlineColor:values[Math.min(index++,3)] } }),virtualSettlingClock());
    assert.equal(settled.status,'SETTLED');
    assert.equal(settled.elapsedMs,250);
    assert.equal(settled.sample.styles.outlineColor,'rgb(227, 6, 19)');
    assert.equal(settled.samples[0].styles.outlineColor,'rgb(10, 0, 0)');
  }
});

test('exhausted stabilization is bounded, retained and cannot accredit focus; geometry and node changes also reset quiet time', async () => {
  const samples=settledSamples();
  let reads=0;
  const settled=await waitForSettledFocus(async () => ({ ...samples[0],styles:{ ...samples[0].styles,outlineColor:`rgb(${reads++%2 ? 100 : 200}, 0, 0)` } }),virtualSettlingClock());
  assert.equal(settled.status,'INCONCLUSIVE');
  assert.equal(settled.reason,'FOCUS_SETTLE_TIMEOUT');
  assert.equal(settled.samples.length,20);
  assert.equal(settled.elapsedMs,1000);
  samples[0].settled=settled;
  assert.equal(adjudicateKeyboardFocus(...samples).status,'NOT_ACCREDITED');
  assert.equal(adjudicateKeyboardFocus(...samples).certainty,'INCONCLUSIVE');
  assert.ok(adjudicateKeyboardFocus(...samples).reasons.includes('focused:unstable-or-timeout'));
  for (const change of [{ index:4 },{ geometry:{ scroll:{ y:1 } } }]) {
    assert.equal(compareFocusSamples(samples[2],{ ...samples[2],...change }).stable,false);
  }
});

test('settled visible-portion adjudication explains legacy exceptions without certifying WCAG or caret visibility', () => {
  const samples=settledSamples();
  const adjudication=adjudicateKeyboardFocus(...samples);
  assert.equal(adjudication.status,'ACCREDITED_LOCAL_SYNTHETIC');
  assert.equal(adjudication.legacy.failed,true);
  assert.ok(adjudication.legacy.exceptions.includes('full-rect-viewport-containment-is-not-current-focus-visible-requirement'));
  assert.ok(adjudication.legacy.exceptions.includes('original-center-failure-does-not-negate-unobscured-visible-portion'));
  assert.equal(adjudication.wcag,'NOT_VERIFIED');
  assert.equal(adjudication.physicalEditing,'NOT_VERIFIED');
  samples[2].styles={ ...samples[2].styles,outlineColor:'rgb(200, 0, 0)' };
  assert.equal(settledFocusIndicatorEvidence(...samples).differentiated,true);
  assert.equal(focusIndicatorEvidence(...samples).differentiated,false);
  assert.ok(adjudicateKeyboardFocus(...samples).legacy.exceptions.includes('settled-painted-indicator-differs-from-legacy-raw-exact-style-comparison'));
});

test('complete sampled occlusion, missing painted indicator, decoration and failed restored focus remain failures', () => {
  for (const mutate of [
    samples => { samples[0].geometry={ ...samples[0].geometry,hitPoints:samples[0].geometry.hitPoints.map(p => ({ ...p,hit:false,occluder:'other' })) }; },
    samples => { samples[0].styles={ ...noFocusStyles,caretColor:'rgb(227, 6, 19)' }; },
    samples => { samples[1].styles={ ...samples[0].styles }; },
    samples => { samples[2].focused=false; },
    samples => { samples[2].settled={ status:'INCONCLUSIVE' }; },
    samples => { samples[2].capture={ stable:false }; },
    samples => { samples[2].styles={ ...samples[2].styles,opacity:'0' }; },
    samples => { samples[1].settled={ status:'INCONCLUSIVE' }; },
  ]) {
    const samples=settledSamples();
    mutate(samples);
    const adjudication=adjudicateKeyboardFocus(...samples);
    assert.equal(adjudication.status,'NOT_ACCREDITED');
    assert.ok(adjudication.reasons.length>0);
    assert.deepEqual(adjudication.legacy.exceptions,[]);
    assert.equal(adjudication.wcag,'NOT_VERIFIED');
  }
});

test('real overlap interior reveals the 27 by 44 toggle obstruction missed by finite visible grid points', () => {
  const toggle={ closest:() => toggle,getBoundingClientRect:() => ({ x:283,y:856,left:283,top:856,right:327,bottom:900,width:44,height:44 }) };
  const geometry=geometryFixture({ rect:{ x:10,y:827,width:300,height:280 },toggle,hit:(x,y,e) => x>=283 && y>=856 ? toggle : e }).geometry;
  assert.equal(geometry.toggleOverlap.intersection.width,27);
  assert.equal(geometry.toggleOverlap.intersection.height,44);
  assert.equal(geometry.toggleOverlap.hitPoint.name,'toggle-overlap-interior');
  assert.equal(geometry.toggleOverlap.hitPoint.x,296.5);
  assert.equal(geometry.toggleOverlap.hitPoint.y,878);
  assert.equal(geometry.toggleOverlap.hitPoint.occluder,'theme-toggle');
  assert.ok(geometry.hitPoints.filter(p => p.name.startsWith('visible-')).every(p => p.hit));
  const samples=settledSamples();
  samples[0].geometry=geometry;
  samples[2].geometry=geometry;
  const adjudication=adjudicateKeyboardFocus(...samples);
  assert.equal(adjudication.status,'ACCREDITED_LOCAL_SYNTHETIC');
  assert.equal(adjudication.partialOcclusion,true);
  assert.equal(adjudication.physicalEditing,'PARTIAL_OCCLUSION_PHYSICAL_CHECK_PENDING');
});

test('a capture with exhausted pre-wait remains inconclusive even when the screenshot bracket happens to match', async () => {
  const [base]=settledSamples();
  let latest,index=0,captured=false;
  const cdp={ send:async method => {
    assert.equal(method,'Runtime.evaluate');
    if (!captured) latest={ ...base,styles:{ ...base.styles,outlineColor:`rgb(${index++%2 ? 100 : 200}, 0, 0)` } };
    return { result:{ type:'object',value:latest } };
  } };
  const observed=await captureFocusSnapshot(cdp,'owned','timeout.png',async () => { captured=true; },virtualSettlingClock());
  assert.equal(observed.settled.status,'INCONCLUSIVE');
  assert.equal(observed.capture.comparison.stable,true);
  assert.equal(observed.capture.stable,false);
  assert.equal(observed.capture.correlation,'SETTLE_TIMEOUT');
  assert.equal(observed.settled.samples.length,20);
});

test('painted opacity interpolation cannot masquerade as settled exposed geometry', () => {
  const [sample]=settledSamples();
  const first={ ...sample,styles:{ ...sample.styles,opacity:'0.2' } };
  const next={ ...sample,styles:{ ...sample.styles,opacity:'0.8' } };
  assert.equal(compareFocusSamples(first,next).geometry,true);
  assert.equal(compareFocusSamples(first,next).painted,false);
  assert.equal(compareFocusSamples(first,next).stable,false);
});

function exposureFixture(ancestorOpacity,ancestorDisplay='block') {
  const parent={ parentElement:null,styles:{ opacity:String(ancestorOpacity),visibility:'visible',display:ancestorDisplay } };
  const element={ parentElement:parent,styles:{ opacity:'1',visibility:'visible',display:'block' } };
  return JSON.parse(JSON.stringify(new Script(`(${measureFocusExposure.toString()})(element)`).runInNewContext({ element,getComputedStyle:e => e.styles })));
}

test('ancestor opacity zero blocks painted-indicator accreditation despite child opacity, outline and positive hits', () => {
  const samples=settledSamples();
  const exposure=exposureFixture(0);
  assert.equal(exposure.effectiveOpacity,0);
  assert.equal(exposure.exposed,false);
  for (const sample of samples) sample.exposure=exposure;
  assert.ok(samples[0].geometry.hitPoints.filter(p => p.name.startsWith('visible-')).every(p => p.hit));
  assert.equal(paintedFocusStyles(samples[0]).outline,null);
  const adjudication=adjudicateKeyboardFocus(...samples);
  assert.equal(adjudication.status,'NOT_ACCREDITED');
  assert.ok(adjudication.reasons.includes('focused:element-or-ancestor-not-exposed'));
  assert.equal(exposureFixture(1,'none').exposed,false);
});

test('ancestor interpolation participates in settling and capture bracket independently of own raw styles', async () => {
  const [base]=settledSamples();
  const first={ ...base,exposure:exposureFixture(0.2) },next={ ...base,exposure:exposureFixture(0.8) };
  const comparison=compareFocusSamples(first,next);
  assert.equal(comparison.geometry,true);
  assert.equal(comparison.rawStyles,true);
  assert.equal(comparison.exposure,false);
  assert.equal(comparison.stable,false);
  let index=0;
  const unsettled=await waitForSettledFocus(async () => index++%2 ? first : next,virtualSettlingClock());
  assert.equal(unsettled.status,'INCONCLUSIVE');
  let captured=false;
  const cdp={ send:async () => ({ result:{ type:'object',value:captured ? next : first } }) };
  const snapshot=await captureFocusSnapshot(cdp,'owned','ancestor.png',async () => { captured=true; },virtualSettlingClock());
  assert.equal(snapshot.settled.status,'SETTLED');
  assert.equal(snapshot.capture.stable,false);
  assert.equal(snapshot.capture.comparison.exposure,false);
  assert.equal(snapshot.exposure.ancestors[0].opacity,'0.2');
});

class SyntheticCdpSocket extends EventTarget {
  readyState=WebSocket.OPEN;
  sent=[];
  send(body) { this.sent.push(JSON.parse(body)); }
  close() { this.readyState=WebSocket.CLOSED; this.dispatchEvent(new Event('close')); }
  respond(message) { this.dispatchEvent(new MessageEvent('message',{ data:JSON.stringify(message) })); }
}

test('slow pending CDP read is bounded by the local remaining budget and removes its pending transport entry', async () => {
  const socket=new SyntheticCdpSocket(),cdp=new Cdp(socket,Date.now()+5000);
  try {
    const result=await waitForSettledFocus(budget => evaluate(cdp,'owned',focusExpression,budget));
    assert.equal(result.status,'INCONCLUSIVE');
    assert.equal(result.reason,'FOCUS_SETTLE_TIMEOUT');
    assert.ok(result.elapsedMs<1800);
    assert.equal(socket.sent.length,1);
    assert.equal(socket.sent[0].method,'Runtime.evaluate');
    assert.ok(socket.sent[0].params.timeout>0 && socket.sent[0].params.timeout<=1000);
    assert.equal(cdp.pending.size,0);
  } finally { socket.close(); }
});

test('settling propagates decreasing local budgets and does not disguise unrelated CDP failures as timeout', async () => {
  const budgets=[],[sample]=settledSamples();
  const settled=await waitForSettledFocus(async budget => { budgets.push(budget); return sample; },virtualSettlingClock());
  assert.equal(settled.status,'SETTLED');
  assert.deepEqual(budgets,[1000,950,900]);
  for (const [error,expected] of [
    [{ code:-32603,message:'Controlled synthetic command failure' },'CDP_COMMAND_FAILED'],
    [{ code:-32000,message:'Execution was terminated' },'FOCUS_SETTLE_TIMEOUT'],
  ]) {
    const socket=new SyntheticCdpSocket(),cdp=new Cdp(socket,Date.now()+5000);
    const timer=setTimeout(() => socket.respond({ id:socket.sent[0].id,error }),10);
    try {
      const read=() => waitForSettledFocus(budget => evaluate(cdp,'owned',focusExpression,budget));
      if (expected==='FOCUS_SETTLE_TIMEOUT') assert.equal((await read()).reason,expected);
      else await assert.rejects(read(),new RegExp(expected));
      assert.equal(cdp.pending.size,0);
    } finally { clearTimeout(timer); socket.close(); }
  }
});

test('missing first sample is an explicit inconclusive capture, not a fabricated focus or a screenshot', async () => {
  const socket=new SyntheticCdpSocket(),cdp=new Cdp(socket,Date.now()+5000);
  const timer=setTimeout(() => socket.respond({ id:socket.sent[0].id,error:{ code:-32000,message:'Execution was terminated' } }),10);
  try {
    const captured=await captureFocusSnapshot(cdp,'owned','not-captured.png',async () => { assert.fail('timeout must not fabricate a capture'); });
    assert.equal(captured.sampleMissing,true);
    assert.equal(captured.settled.reason,'FOCUS_SETTLE_TIMEOUT');
    assert.equal(captured.capture.stable,false);
    assert.equal(captured.capture.captured,false);
    assert.equal(captured.capture.file,null);
    assert.equal(cdp.pending.size,0);
  } finally { clearTimeout(timer); socket.close(); }
});

test('non-timeout DOM exceptions containing timeout words remain operational DOM failures', async () => {
  const cdp={ send:async () => ({ exceptionDetails:{ exception:{ description:'TypeError: synthetic failure mentions Execution was terminated' } },result:{ type:'object',value:{} } }) };
  await assert.rejects(waitForSettledFocus(budget => evaluate(cdp,'owned',focusExpression,budget)),/DOM_CHECK_FAILED/);
});

test('transparent shadow layers retain raw diagnostics but do not destabilize a painted ring', async () => {
  const [sample]=settledSamples();
  const ring='rgb(227, 6, 19) 0px 0px 0px 2px';
  const first={ ...sample,styles:{ ...noFocusStyles,boxShadow:`rgba(0, 0, 0, 0) 0px 0px 0px 8px, ${ring}` } };
  const next={ ...first,styles:{ ...first.styles,boxShadow:`rgba(200, 100, 50, 0) 4px 4px 8px 0px, ${ring}` } };
  assert.equal(paintedFocusStyles(first).shadow,ring);
  assert.equal(compareFocusSamples(first,next).stable,true);
  assert.equal(compareFocusSamples(first,next).rawStyles,false);
  const values=[first,next];
  let reads=0;
  assert.equal((await waitForSettledFocus(async () => values[reads++%2],virtualSettlingClock())).status,'SETTLED');
  const changed={ ...next,styles:{ ...next.styles,boxShadow:next.styles.boxShadow.replace(ring,'rgb(100, 0, 0) 0px 0px 0px 2px') } };
  assert.equal(compareFocusSamples(next,changed).stable,false);
});

test('zero-alpha modern colors, absent colors and zero-geometry shadows cannot supply painted focus evidence', () => {
  for (const color of ['','transparent','rgb(227 6 19 / 0)','oklch(50% 0.2 20 / 0%)','rgba(227, 6, 19, 0.0)']) {
    const samples=settledSamples();
    for (const sample of [samples[0],samples[2]]) sample.styles={ ...sample.styles,outlineColor:color,boxShadow:`${color} 0px 0px 0px 2px` };
    assert.equal(paintedFocusStyles(samples[0]).outline,null);
    assert.equal(paintedFocusStyles(samples[0]).shadow,null);
    assert.equal(adjudicateKeyboardFocus(...samples).status,'NOT_ACCREDITED');
  }
  const [sample]=settledSamples();
  sample.styles={ ...noFocusStyles,boxShadow:'rgb(227, 6, 19) 0px 0px 0px 0px' };
  assert.equal(paintedFocusStyles(sample).shadow,null);
});

test('missing node presence or unfocused document-focus evidence cannot accredit the keyboard round trip', () => {
  for (const mutate of [
    samples => { delete samples[0].nodePresent; },
    samples => { delete samples[1].nodePresent; },
    samples => { delete samples[1].focused; },
    samples => { samples[1].hasFocus=false; },
  ]) {
    const samples=settledSamples();
    mutate(samples);
    assert.equal(settledFocusIndicatorEvidence(...samples).differentiated,false);
    assert.equal(adjudicateKeyboardFocus(...samples).status,'NOT_ACCREDITED');
  }
});

test('outline fully clipped on all four sides cannot be accredited by accessible interior points', () => {
  const parent={ getBoundingClientRect:() => ({ x:20,y:100,width:200,height:150,left:20,top:100,right:220,bottom:250 }),
    clientLeft:2,clientTop:2,clientWidth:196,clientHeight:146,scrollLeft:0,scrollTop:40,parentElement:null,styles:{ overflowX:'hidden',overflowY:'auto' } };
  const geometry=geometryFixture({ rect:{ x:10,y:50,width:300,height:600 },parent,
    viewport:{ offsetLeft:30,offsetTop:150,pageLeft:30,pageTop:950,width:250,height:400,scale:1.5 } }).geometry;
  assert.ok(geometry.hitPoints.filter(point => point.name.startsWith('visible-')).every(point => point.hit));
  assert.equal(geometry.indicatorPaint.regions.length,4);
  assert.ok(geometry.indicatorPaint.regions.every(region => region.visible.width===0 || region.visible.height===0));
  const samples=settledSamples();
  samples[0].geometry=geometry;
  samples[2].geometry=geometry;
  const result=adjudicateKeyboardFocus(...samples);
  assert.equal(result.status,'NOT_ACCREDITED');
  assert.equal(result.certainty,'INCONCLUSIVE');
  assert.equal(result.indicatorVisibility.focused.reason,'INDICATOR_FULLY_CLIPPED');
  assert.equal(result.screenshotReviewRequired,true);
  assert.deepEqual(result.legacy.exceptions,[]);
});

test('occluded outline perimeter remains inconclusive even when all interior samples are accessible', () => {
  const blocker={ closest:() => null };
  const geometry=geometryFixture({ rect:{ x:50,y:100,width:200,height:300 },hit:(x,y,e) => x<50 || x>250 || y<100 || y>400 ? blocker : e }).geometry;
  assert.ok(geometry.hitPoints.every(point => point.hit));
  assert.ok(geometry.indicatorPaint.regions.every(region => region.point && !region.point.unobscured));
  const samples=settledSamples();
  samples[0].geometry=geometry;
  samples[2].geometry=geometry;
  const result=adjudicateKeyboardFocus(...samples);
  assert.equal(result.status,'NOT_ACCREDITED');
  assert.equal(result.certainty,'INCONCLUSIVE');
  assert.equal(result.indicatorVisibility.focused.reason,'INDICATOR_PERIMETER_NOT_ACCREDITED');
  assert.equal(result.indicator.differentiated,true);
});

test('a differentiated visible outline portion survives partial clipping without laundering missing perimeter evidence', () => {
  const samples=settledSamples();
  const result=adjudicateKeyboardFocus(...samples);
  assert.equal(result.status,'ACCREDITED_LOCAL_SYNTHETIC');
  assert.equal(result.indicatorVisibility.focused.accredited,true);
  assert.equal(result.indicatorVisibility.restored.accredited,true);
  assert.ok(result.indicatorVisibility.focused.regions.some(region => region.visible.height===0));
  assert.ok(result.indicatorVisibility.focused.regions.some(region => region.point?.unobscured));
  delete samples[2].geometry.indicatorPaint;
  const missing=adjudicateKeyboardFocus(...samples);
  assert.equal(missing.status,'NOT_ACCREDITED');
  assert.equal(missing.certainty,'INCONCLUSIVE');
  assert.equal(missing.indicatorVisibility.restored.reason,'INDICATOR_GEOMETRY_UNSUPPORTED_OR_MISSING');
});

test('visible changed zero-blur ring is accredited but a constant visible ring cannot substitute a changed outline without visible evidence', () => {
  const shadow='rgb(227, 6, 19) 0px 0px 0px 2px';
  const styles={ ...noFocusStyles,boxShadow:shadow };
  const geometry=geometryFixture({ rect:{ x:50,y:100,width:200,height:300 },styles }).geometry;
  const samples=settledSamples();
  for (const sample of [samples[0],samples[2]]) {
    sample.styles=styles;
    sample.geometry=geometry;
  }
  assert.equal(adjudicateKeyboardFocus(...samples).status,'ACCREDITED_LOCAL_SYNTHETIC');
  samples[1].styles=styles;
  for (const sample of [samples[0],samples[2]]) sample.styles={ ...styles,outlineWidth:'2px',outlineStyle:'solid',outlineColor:'rgb(227, 6, 19)',outlineOffset:'2px' };
  const result=adjudicateKeyboardFocus(...samples);
  assert.equal(result.indicator.differentiated,true);
  assert.equal(result.status,'NOT_ACCREDITED');
  assert.equal(result.certainty,'INCONCLUSIVE');
});

test('indicator perimeter may hit its background ancestor without mistaking an unrelated overlay for that background', () => {
  const parent={ parentElement:null,getBoundingClientRect:() => ({ x:0,y:0,left:0,top:0,right:390,bottom:900,width:390,height:900 }),
    styles:{ overflowX:'visible',overflowY:'visible' },contains:() => true };
  const geometry=geometryFixture({ rect:{ x:50,y:100,width:200,height:300 },parent,
    hit:(x,y,e) => x<50 || x>250 || y<100 || y>400 ? parent : e }).geometry;
  assert.ok(geometry.indicatorPaint.regions.every(region => region.point.unobscured));
  assert.ok(geometry.indicatorPaint.regions.every(region => region.point.occluder==='self-or-ancestor'));
  const samples=settledSamples();
  samples[0].geometry=geometry;
  samples[2].geometry=geometry;
  assert.equal(adjudicateKeyboardFocus(...samples).status,'ACCREDITED_LOCAL_SYNTHETIC');
});

test('transparent shadow-layer changes do not leak into perimeter geometry, and stacked painted shadows remain inconclusive', () => {
  const shadow='rgb(227, 6, 19) 0px 0px 0px 2px';
  const first={ ...noFocusStyles,boxShadow:`rgba(0, 0, 0, 0) 0px 0px 0px 8px, ${shadow}` };
  const second={ ...first,boxShadow:`rgba(100, 0, 0, 0) 4px 4px 8px 3px, ${shadow}` };
  const geometry=styles => geometryFixture({ rect:{ x:50,y:100,width:200,height:300 },styles }).geometry;
  assert.deepEqual(geometry(first).indicatorPaint,geometry(second).indicatorPaint);
  const samples=settledSamples();
  for (const sample of [samples[0],samples[2]]) {
    sample.styles={ ...noFocusStyles,boxShadow:`rgb(0, 0, 0) 0px 0px 0px 8px, ${shadow}` };
    sample.geometry=geometry(sample.styles);
  }
  const result=adjudicateKeyboardFocus(...samples);
  assert.equal(result.indicator.differentiated,true);
  assert.equal(result.status,'NOT_ACCREDITED');
  assert.equal(result.certainty,'INCONCLUSIVE');
});

test('own inset clip-path blocks accreditation despite accessible interior and exterior ancestor hits', () => {
  const parent={ parentElement:null,getBoundingClientRect:() => ({ x:0,y:0,left:0,top:0,right:390,bottom:900,width:390,height:900 }),
    styles:{ overflowX:'visible',overflowY:'visible',clipPath:'none',clip:'auto' },contains:() => true };
  const styles={ outlineStyle:'solid',outlineWidth:'2px',outlineOffset:'2px',boxShadow:'none',clipPath:'inset(0)',clip:'auto' };
  const geometry=geometryFixture({ rect:{ x:50,y:100,width:200,height:300 },styles,parent,
    hit:(x,y,e) => x<50 || x>250 || y<100 || y>400 ? parent : e }).geometry;
  assert.ok(geometry.hitPoints.every(point => point.hit));
  assert.ok(geometry.indicatorPaint.regions.every(region => region.point.unobscured));
  assert.deepEqual(geometry.indicatorPaint.unsupportedClipping,[{ depth:0,property:'clipPath' }]);
  const samples=settledSamples();
  samples[0].geometry=geometry;
  samples[2].geometry=geometry;
  const result=adjudicateKeyboardFocus(...samples);
  assert.equal(result.indicator.differentiated,true);
  assert.equal(result.status,'NOT_ACCREDITED');
  assert.equal(result.certainty,'INCONCLUSIVE');
  assert.equal(result.indicatorVisibility.focused.reason,'INDICATOR_CLIPPING_UNSUPPORTED');
  assert.equal(result.indicatorVisibility.restored.accredited,false);
  assert.equal(result.screenshotReviewRequired,true);
  assert.deepEqual(result.legacy.exceptions,[]);
});

test('unmodeled clipping on any ancestor blocks both outline and ring evidence without reconstructing shapes or recording URL values', () => {
  for (const [property,value] of [['clipPath','inset(0)'],['webkitClipPath','circle(40%)'],['clip','rect(0px, 200px, 300px, 0px)'],['clipPath','url(#synthetic-clip)']]) {
    const grandparent={ parentElement:null,getBoundingClientRect:() => ({ x:0,y:0,left:0,top:0,right:390,bottom:900,width:390,height:900 }),styles:{ [property]:value,overflowX:'visible',overflowY:'visible' } };
    const parent={ ...grandparent,parentElement:grandparent,styles:{ clipPath:'none',clip:'auto',overflowX:'visible',overflowY:'visible' } };
    for (const styles of [
      { outlineStyle:'solid',outlineWidth:'2px',outlineOffset:'2px',boxShadow:'none' },
      { ...noFocusStyles,boxShadow:'rgb(227, 6, 19) 0px 0px 0px 2px' },
    ]) {
      const geometry=geometryFixture({ rect:{ x:50,y:100,width:200,height:300 },styles,parent }).geometry;
      assert.deepEqual(geometry.indicatorPaint.unsupportedClipping,[{ depth:2,property }]);
      const samples=settledSamples();
      for (const sample of [samples[0],samples[2]]) {
        sample.geometry=geometry;
        sample.styles={ ...sample.styles,...styles };
      }
      const result=adjudicateKeyboardFocus(...samples);
      assert.equal(result.status,'NOT_ACCREDITED');
      assert.equal(result.certainty,'INCONCLUSIVE');
      assert.equal(result.indicatorVisibility.focused.reason,'INDICATOR_CLIPPING_UNSUPPORTED');
      assert.equal(JSON.stringify(geometry).includes('synthetic-clip'),false);
    }
  }
});

test('explicitly inactive clipping preserves ancestral-background positive and clipping changes invalidate stability', () => {
  const parent={ parentElement:null,getBoundingClientRect:() => ({ x:0,y:0,left:0,top:0,right:390,bottom:900,width:390,height:900 }),
    styles:{ overflowX:'visible',overflowY:'visible',clipPath:'none',webkitClipPath:'none',clip:'auto' },contains:() => true };
  const styles={ outlineStyle:'solid',outlineWidth:'2px',outlineOffset:'2px',boxShadow:'none',clipPath:'none',webkitClipPath:'none',clip:'auto' };
  const geometry=() => geometryFixture({ rect:{ x:50,y:100,width:200,height:300 },styles,parent,
    hit:(x,y,e) => x<50 || x>250 || y<100 || y>400 ? parent : e }).geometry;
  const before=geometry();
  assert.deepEqual(before.indicatorPaint.unsupportedClipping,[]);
  const samples=settledSamples();
  samples[0].geometry=before;
  samples[2].geometry=before;
  assert.equal(adjudicateKeyboardFocus(...samples).status,'ACCREDITED_LOCAL_SYNTHETIC');
  parent.styles.clipPath='inset(0)';
  const after={ ...samples[0],geometry:geometry() };
  assert.equal(compareFocusSamples(samples[0],after).geometry,false);
  assert.equal(compareFocusSamples(samples[0],after).stable,false);
});

test('matrix alone gains a finite 180s budget independent of option order, preserving the 15s cleanup reserve', () => {
  for (const args of [['--scenario','matrix','--timeout-ms','180000'],['--timeout-ms','180000','--scenario','matrix']]) assert.equal(parseOptions(args).timeoutMs,180000);
  assert.equal(parseOptions(['--scenario','matrix','--timeout-ms','90000']).timeoutMs,90000);
  assert.equal(parseOptions(['--scenario','delivery']).timeoutMs,90000);
  for (const args of [['--scenario','matrix','--timeout-ms','180001'],['--scenario','matrix','--timeout-ms','19999'],['--timeout-ms','180000'],['--scenario','delivery','--timeout-ms','180000']]) assert.throws(() => parseOptions(args),/INVALID_TIMEOUT/);
});

test('deadline classification distinguishes command, focus-settle, work and global expiration with global priority', () => {
  assert.equal(cdpTimeoutCode({ now:100,workDeadline:500,globalDeadline:600 }),'CDP_TIMEOUT');
  assert.equal(cdpTimeoutCode({ now:100,workDeadline:500,globalDeadline:600,localDeadline:100,localKind:'focus-settle' }),'FOCUS_SETTLE_TIMEOUT');
  assert.equal(cdpTimeoutCode({ now:500,workDeadline:500,globalDeadline:600,localDeadline:100,localKind:'focus-settle' }),'WORK_DEADLINE_EXCEEDED');
  assert.equal(cdpTimeoutCode({ now:600,workDeadline:500,globalDeadline:600,localDeadline:100,localKind:'focus-settle' }),'GLOBAL_DEADLINE_EXCEEDED');
});

test('CDP diagnostics aggregate completed probes and sanitize method, context, params and raw errors', async () => {
  const socket=new SyntheticCdpSocket(),cdp=new Cdp(socket,Date.now()+5000);
  try {
    cdp.setContext({ case:'390-dark',step:'unfocused',target:'optimize' });
    const completed=cdp.send('Runtime.evaluate',{ expression:'synthetic-private-expression' },'synthetic-session');
    socket.respond({ id:socket.sent.at(-1).id,result:{ result:{ type:'object',value:{} } } });
    await completed;
    const failed=cdp.send('Runtime.evaluate',{ expression:'synthetic-private-expression' });
    socket.respond({ id:socket.sent.at(-1).id,error:{ code:-32603,message:'synthetic-private-error' } });
    await assert.rejects(failed,/CDP_COMMAND_FAILED/);
    const details=cdp.diagnostics.failures[0];
    assert.equal(details.method,'Runtime.evaluate');
    assert.equal(details.case,'390-dark');
    assert.equal(details.step,'unfocused');
    assert.equal(details.target,'optimize');
    assert.equal(details.id,2);
    assert.ok(details.durationMs>=0);
    cdp.setContext({ case:'synthetic-private-case',step:'synthetic-private-step',target:'synthetic-private-target' });
    const unknown=cdp.send('synthetic-private-method',{ url:'https://synthetic.invalid/private' });
    socket.respond({ id:socket.sent.at(-1).id,error:{ code:-32603,message:'synthetic-private-error' } });
    await assert.rejects(unknown,/CDP_COMMAND_FAILED/);
    assert.equal(cdp.diagnostics.failures[1].method,'OTHER');
    assert.equal(cdp.diagnostics.failures[1].case,null);
    assert.equal(cdp.diagnostics.failures[1].step,'setup');
    assert.equal(cdp.diagnostics.commands['Runtime.evaluate'].completed,1);
    assert.equal(cdp.diagnostics.commands['Runtime.evaluate'].failed,1);
    const serialized=JSON.stringify(cdp.diagnostics);
    for (const privateText of ['synthetic-private','https://','synthetic-session','expression','params']) assert.equal(serialized.includes(privateText),false);
  } finally { socket.close(); }
});

test('pending command expiration retains method/context and distinguishes local, work and global limits without transport leaks', async () => {
  for (const kind of ['local','work','global']) {
    const socket=new SyntheticCdpSocket(),now=Date.now();
    const cdp=new Cdp(socket,now+(kind==='work' ? 30 : 5000),now+(kind==='global' ? 30 : 6000));
    cdp.setContext({ case:'1440-dark',step:'focused',target:'optimize' });
    try {
      const operation=kind==='local' ? { deadline:now+30,kind:'focus-settle' } : {};
      const code=kind==='local' ? 'FOCUS_SETTLE_TIMEOUT' : kind==='work' ? 'WORK_DEADLINE_EXCEEDED' : 'GLOBAL_DEADLINE_EXCEEDED';
      await assert.rejects(cdp.send('Runtime.evaluate',{ expression:'synthetic-private' },undefined,operation),new RegExp(code));
      assert.equal(cdp.pending.size,0);
      assert.equal(cdp.diagnostics.failures[0].code,code);
      assert.equal(cdp.diagnostics.failures[0].method,'Runtime.evaluate');
      assert.equal(cdp.diagnostics.failures[0].case,'1440-dark');
    } finally { socket.close(); }
  }
});

function nativeReviewSamples() {
  const samples=settledSamples();
  for (const [index,sample] of samples.entries()) {
    sample.geometry={ ...sample.geometry,indicatorPaint:{ ...sample.geometry.indicatorPaint,regions:[] } };
    sample.capture={ stable:true,captured:true,file:['native-focused.png','native-unfocused.png','native-restored.png'][index] };
    if (index!==1) sample.styles={ ...sample.styles,outlineStyle:'auto' };
  }
  return samples;
}

test('stable native outlines are only visual-review candidates, never modeled as solid or promoted to automatic PASS', () => {
  const samples=nativeReviewSamples();
  const review=nativeOutlineReviewCandidate(...samples);
  assert.equal(review.status,'VISUAL_REVIEW_CANDIDATE');
  assert.equal(review.automaticAccreditation,'INCONCLUSIVE');
  assert.equal(review.visualVerdict,'PENDING_INDEPENDENT_REVIEW');
  const result=adjudicateKeyboardFocus(...samples);
  assert.equal(result.status,'NOT_ACCREDITED');
  assert.equal(result.certainty,'INCONCLUSIVE');
  assert.equal(result.visualReviewCandidate.status,'VISUAL_REVIEW_CANDIDATE');
});

test('native candidacy cannot bypass absent/unstable unfocused capture, clipping, occlusion, exposure, node or decoration failures', () => {
  for (const mutate of [
    samples => { samples[1].capture.stable=false; },
    samples => { samples[1].capture.captured=false; },
    samples => { samples[1].capture.file=null; },
    samples => { samples[1].index=4; },
    samples => { samples[2].hasFocus=false; },
    samples => { samples[0].geometry.indicatorPaint.unsupportedClipping=[{ depth:0,property:'clipPath' }]; },
    samples => { samples[1].geometry.indicatorPaint.unsupportedClipping=[{ depth:1,property:'clipPath' }]; },
    samples => { samples[0].geometry.hitPoints=samples[0].geometry.hitPoints.map(point => ({ ...point,hit:false })); },
    samples => { samples[1].geometry.visibleIntersection={ width:0,height:0 }; },
    samples => { samples[0].styles.opacity='0'; },
    samples => { samples[1].styles={ ...samples[0].styles }; },
  ]) {
    const samples=nativeReviewSamples();
    mutate(samples);
    assert.equal(nativeOutlineReviewCandidate(...samples).status,'NOT_A_CANDIDATE');
    assert.equal(adjudicateKeyboardFocus(...samples).status,'NOT_ACCREDITED');
  }
});

test('unfocused capture brackets the same read-only node expression with no scrolling/focus command and contributes aggregate probes', async () => {
  for (const changed of [false,true]) {
    const samples=nativeReviewSamples(),expression='synthetic-same-unfocused-node-expression',commands=[];
    let captured=false;
    const cdp={ diagnostics:{ focusProbes:{ count:0,settled:0,inconclusive:0,samples:0,totalDurationMs:0 } },send:async (method,params) => {
      commands.push(method);
      assert.equal(method,'Runtime.evaluate');
      assert.equal(params.expression,expression);
      return { result:{ type:'object',value:captured && changed ? { ...samples[1],index:4 } : samples[1] } };
    } };
    const snapshot=await captureFocusSnapshot(cdp,'owned','native-unfocused.png',async () => { captured=true; commands.push('Page.captureScreenshot'); },{ ...virtualSettlingClock(),expression });
    assert.deepEqual(commands.slice(-2),['Page.captureScreenshot','Runtime.evaluate']);
    assert.equal(snapshot.capture.stable,!changed);
    assert.equal(snapshot.capture.interveningInstrumentalScroll,false);
    assert.equal(snapshot.capture.captured,true);
    assert.equal(cdp.diagnostics.focusProbes.count,1);
    assert.equal(cdp.diagnostics.focusProbes.settled,1);
    assert.equal(cdp.diagnostics.focusProbes.samples,3);
  }
});

test('optimize image triples retain actual complete or partial counts and literal paths without inserting a visual verdict', () => {
  const images={ focused:'synthetic/optimize-focused.png',unfocused:'synthetic/optimize-unfocused.png',restored:'synthetic/optimize-restored.png' };
  const cases=matrixCases.map(row => ({ id:row.id,keyboard:Array.from({ length:3 },() => ({ target:'optimize',imageTriple:images,visualReviewCandidate:{ status:'VISUAL_REVIEW_CANDIDATE' } })) }));
  const complete=collectOptimizeImageTriples(cases);
  assert.equal(complete.length,18);
  assert.deepEqual(complete[0].images,images);
  assert.equal(complete[0].review.status,'VISUAL_REVIEW_CANDIDATE');
  cases[5].keyboard=[];
  assert.equal(collectOptimizeImageTriples(cases).length,15);
});

test('true command timeout is recorded separately and pending work deadlines retain their original classification during cleanup transfer', async () => {
  const socket=new SyntheticCdpSocket(),cdp=new Cdp(socket,Date.now()+10000,Date.now()+15000);
  try {
    cdp.setContext({ case:'1440-dark',step:'restored',target:'optimize' });
    await assert.rejects(cdp.send('Page.captureScreenshot'),/CDP_TIMEOUT/);
    assert.equal(cdp.pending.size,0);
    assert.equal(cdp.diagnostics.lastFailure.code,'CDP_TIMEOUT');
    assert.equal(cdp.diagnostics.lastFailure.method,'Page.captureScreenshot');
    cdp.deadline=Date.now()+30;
    const pending=cdp.send('Runtime.evaluate');
    cdp.deadlineKind='cleanup';
    cdp.deadline=Date.now()+1500;
    await assert.rejects(pending,/WORK_DEADLINE_EXCEEDED/);
    assert.equal(cdp.diagnostics.lastFailure.code,'WORK_DEADLINE_EXCEEDED');
    assert.equal(cdp.pending.size,0);
  } finally { socket.close(); }
});
