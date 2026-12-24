// Sinxronlash sinovlari: soxta server (har javobga 200 ms), haqiqiy bazaga hech narsa bormaydi.   node tests/sync.js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert'), root = path.join(__dirname, '..');
const UID = '11111111-1111-4111-8111-111111111111', MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); if (!f.startsWith(root + path.sep) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const now = () => new Date().toISOString(), b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), copy = (o) => JSON.parse(JSON.stringify(o));
function server() {
  const exp = Math.floor(Date.now() / 1000) + 3600, user = { id: UID, aud: 'authenticated', role: 'authenticated', email: 'a@b.co', created_at: '2026-10-01T00:00:00Z', app_metadata: { provider: 'email', providers: ['email'] }, user_metadata: {}, identities: [] };
  const task = (i) => ({ id: 500 + i, name: 'Bulut ' + i, diff: 1, coins: 2, penalty: 1, repeat: 'daily', done: false, skipped: false, createdAt: '2026-12-01', subtasks: [] });
  return { user, log: [], bad: null, pomo_log: [], reward_log: [], pomo_break_stats: [], session: { access_token: b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub: UID, role: 'authenticated', aal: 'aal1', exp, amr: [] }) + '.x', token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: 'r', user },
    app: { user_id: UID, data: { profile: { name: 'Shod', language: 'en' }, goals: [], rewards: [], welcomeSurveyDone: true }, updated_at: now() }, prof: { id: UID, name: 'Shod', coins: 10506, total_coins: 12000, season_coins: 100, xp: 600, gems: 12, streak: 3, best_streak: 5, language: 'en', target_subjects: [] },
    todos: [0, 1, 2, 3].map((i) => ({ user_id: UID, task_id: 500 + i, order_index: i, task_data: task(i), updated_at: now() })) };
}
async function route(c, m) {
  await c.route((u) => u.hostname !== 'localhost', async (r) => {
    const q = r.request(), u = new URL(q.url()), me = q.method(), P = u.searchParams, H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*', 'content-type': 'application/json' };
    if (!/supabase\.co$/.test(u.hostname) || u.pathname.includes('realtime')) return r.abort();
    if (me === 'OPTIONS') return r.fulfill({ status: 200, headers: H });
    const p = u.pathname.replace(/^\/(rest|auth)\/v1\//, ''); m.log.push(me + ' ' + p); const bad = m.bad && m.bad(me, p); if (bad === 'hang') return;
    await new Promise((x) => setTimeout(x, 200)); if (bad) return r.fulfill({ status: bad, headers: H, body: '{}' }).catch(() => {});
    let b = null, out = [], st = 200; try { b = q.postDataJSON(); } catch (e) {}
    if (p === 'token') out = m.session; else if (p === 'user') out = m.user; else if (p.startsWith('rpc/')) out = null;
    else if (p === 'app_state') { if (me === 'GET') out = [m.app]; else if (me === 'PATCH' && P.get('updated_at') && P.get('updated_at') !== 'eq.' + m.app.updated_at) out = []; else { Object.assign(m.app, b, { updated_at: now() }); out = [m.app]; } }
    else if (p === 'profiles') { const race = me === 'PATCH' && ['coins', 'xp', 'gems'].some((k) => P.get(k) && P.get(k) !== 'eq.' + m.prof[k]); if (me !== 'GET' && !race) Object.assign(m.prof, b); out = race ? [] : [m.prof]; }
    else if (p === 'todos') {
      const ids = /in\.\(([^)]*)/.exec(P.get('task_id') || ''), has = (x) => ids && ids[1].split(',').includes(String(x.task_id));
      if (me === 'GET' || me === 'HEAD') { out = ids ? m.todos.filter(has) : m.todos; if ((P.get('order') || '').startsWith('updated_at')) out = [...out].sort((a, z) => (a.updated_at < z.updated_at ? 1 : -1)).slice(0, 1); H['content-range'] = '0-0/' + m.todos.length; }
      else if (me === 'DELETE') m.todos = m.todos.filter((x) => !has(x));
      else [].concat(b).forEach((x) => { const o = m.todos.find((y) => y.task_id === x.task_id), n = Object.assign({}, x, { updated_at: now() }); if (o) Object.assign(o, n); else m.todos.push(n); });
    }
    else if (Array.isArray(m[p])) { // oddiy jadvallar: pomo_log, reward_log, pomo_break_stats
      const hit = (x) => [...P].every(([k, v]) => { const f = /^(eq|lt)\.(.*)$/.exec(v); if (!f || !(k in x)) return true; const d = /_at$/.test(k), a = d ? Date.parse(x[k]) : String(x[k]), z = d ? Date.parse(f[2]) : f[2]; return f[1] === 'eq' ? a === z : a < z; });
      if (me === 'GET') out = m[p].filter(hit); else if (me === 'DELETE') m[p] = m[p].filter((x) => !hit(x)); else if (me === 'PATCH') m[p].filter(hit).forEach((x) => Object.assign(x, b));
      else out = [].concat(b).map((x) => { const n = Object.assign({ id: 'r' + Math.random().toString(36).slice(2), created_at: now() }, x); m[p].push(n); return n; });
    }
    if (/vnd\.pgrst\.object/.test(q.headers().accept || '') && Array.isArray(out)) { if (out.length) out = out[0]; else { st = 406; out = { code: 'PGRST116', details: '0 rows', message: '0 rows' }; } }
    r.fulfill({ status: st, headers: H, body: me === 'HEAD' ? '' : JSON.stringify(out) }).catch(() => {});
  });
}
let br, url;
async function device(m) { const c = await br.newContext({ viewport: { width: 1366, height: 800 }, serviceWorkers: 'block', locale: 'en-US' }); await route(c, m); await c.addInitScript(() => sessionStorage.setItem('ludLanding', '0')); const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message)); await p.goto(url); await p.waitForFunction(() => window._appBooted && window.LUAccount); await p.waitForTimeout(900); return p; }
const login = (p) => p.evaluate(() => { wsState.loginEmail = 'a@b.co'; wsState.loginPass = 'x'; wsSubmitLogin(); }).catch(() => {});
const ready = async (p, ms) => { const t = Date.now(); await p.waitForFunction(() => window._cloudPullDone && window.S && S.coins >= 10000 && S.tasks.some((t) => t.id === 500) && !document.querySelector('.acc-loading') && !document.documentElement.classList.contains('lud-boot'), null, { timeout: ms, polling: 50 }); return Date.now() - t; };
const wait = async (f, ms, what) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) assert.fail(typeof what === 'function' ? what() : what); await new Promise((r) => setTimeout(r, 50)); } return Date.now() - t; };
const TESTS = {
  async 'kirish tez, namuna maqsad savol chiqarmaydi, bekorga qayta yuborilmaydi'() {
    const m = server(), p = await device(m); await login(p); const ms = await ready(p, 6000); console.log('     kirish: ' + ms + ' ms'); assert(ms < 5000, ms + ' ms');
    assert.strictEqual(await p.evaluate(() => S.goals.length), 0); await p.waitForTimeout(13000); m.log = []; await p.evaluate(() => { for (let i = 0; i < 5; i++) save(); }); await p.waitForTimeout(3500);
    assert.deepStrictEqual(m.log.filter((x) => /^(PATCH|POST) (profiles|app_state|todos)$/.test(x)), []); assert.strictEqual(await p.evaluate(() => cloudPendingCount()), 0); assert.deepStrictEqual(p.errs, []);
  },
  async 'mehmon ishini qo\'shish savoli ko\'rinadi va ishlaydi'() {
    const m = server(), p = await device(m); await p.evaluate(() => { S.goals.push({ id: 77, name: 'Mening maqsadim', duration: 7, startDate: today(), endDate: addDays(today(), 6), daysChecked: {}, daysCoinsGiven: {}, coins: 1 }); save(); });
    await login(p); await p.waitForTimeout(3000); await p.click('.acc-top [data-yes]', { timeout: 3000 }); await ready(p, 6000); assert(await p.evaluate(() => S.goals.some((g) => g.name === 'Mening maqsadim')));
  },
  async 'boshqa qurilmadagi dizayn kirishda birdan chiqadi (eskisi ko\'rinmaydi)'() {
    const m = server(); m.app.data.uiLayout = 4; const p = await device(m);
    await p.addInitScript(() => { window._lays = []; const f = () => { const r = document.documentElement; if (r && document.body && !r.classList.contains('lud-boot') && !r.classList.contains('lud-pending') && !document.querySelector('.acc-loading') && window._lays[window._lays.length - 1] !== r.dataset.lay) window._lays.push(r.dataset.lay); requestAnimationFrame(f); }; f(); });
    await login(p); await ready(p, 6000); await p.waitForTimeout(2500); assert.deepStrictEqual(await p.evaluate(() => window._lays), ['4']); assert.deepStrictEqual(p.errs, []);
  },
  async 'so\'rov osilib qolsa ham kiradi'() {
    const m = server(), p = await device(m); let n = 0; m.bad = (me, x) => (me === 'GET' && x === 'profiles' && n++ === 0 ? 'hang' : null); await login(p); const ms = await ready(p, 16000); console.log('     osilgan so\'rov bilan: ' + ms + ' ms'); assert(n > 1);
  },
  async 'server bir lahza xato bersa, sezilmaydi'() {
    const m = server(), p = await device(m), n = {}; m.bad = (me, x) => (me === 'GET' && /^(app_state|profiles|todos)$/.test(x) && (n[x] = (n[x] || 0) + 1) === 1 ? 503 : null); await login(p); await ready(p, 8000); assert.deepStrictEqual(p.errs, []);
  },
  async 'vazifa bulutga boradi, uzilishda yo\'qolmaydi'() {
    const m = server(), p = await device(m); await login(p); await ready(p, 6000); await p.waitForTimeout(500);
    const add = (id, name) => p.evaluate(([i, n]) => { S.tasks.push(Object.assign({}, S.tasks[0], { id: i, name: n })); save(); }, [id, name]);
    await add(9001, 'Yangi'); console.log('     vazifa bulutga: ' + await wait(() => m.todos.some((t) => t.task_id === 9001), 6000, 'yetib bormadi') + ' ms');
    let n = 0; m.bad = (me, x) => (x === 'todos' && me === 'POST' && n++ < 1 ? 503 : null); await add(9002, 'Uzilgan'); await wait(() => m.todos.some((t) => t.task_id === 9002), 12000, 'qayta yuborilmadi'); assert.strictEqual(m.todos.length, 6);
  },
  async 'reset qilingan statistika (Pomodoro ham) qaytib kelmaydi'() {
    const m = server(), t0 = Date.now() - 864e5; for (let i = 0; i < 3; i++) m.pomo_log.push({ id: 'p' + i, user_id: UID, act_name: 'Dars', start_at: new Date(t0 + i * 36e5).toISOString(), stop_at: new Date(t0 + i * 36e5 + 3e6).toISOString(), duration_ms: 3000000, catch_up_ms: 0, created_at: now() });
    m.pomo_break_stats = [{ user_id: UID, taken: 7, skipped: 2 }]; m.reward_log.push({ id: 'w1', user_id: UID, kind: 'usage', reward_title: 'Kino', created_at: new Date(t0).toISOString() });
    const a = await device(m), b = await device(m); await Promise.all([login(a), login(b)]); await Promise.all([ready(a, 8000), ready(b, 8000)]); await a.waitForTimeout(1500);
    const n = (p) => p.evaluate(() => [pomoGetLogs().length, JSON.parse(localStorage.pomoBreakStats || '{}').taken || 0, loadUsageHistory().length]);
    assert.deepStrictEqual(await n(a), [3, 7, 1]); assert.deepStrictEqual(await n(b), [3, 7, 1]);
    // bitta yozuv o'chirilsa — bulutdan ham o'chadi
    await a.evaluate(() => pomoDeleteLogEntry('p0')); await wait(() => m.pomo_log.length === 2, 4000, 'yozuv bulutda qoldi'); await b.evaluate(() => pomoSyncFromCloud()); assert.strictEqual((await n(b))[0], 2);
    await a.evaluate(() => { S.pomoDone = { '2026-12-01': 4 }; S.pomoAch = { h10: 1 }; _rstPerform(true, true, false, [], false); });
    await wait(() => !m.pomo_log.length && !m.reward_log.length && !m.pomo_break_stats.length && m.app.data.statsResetAt, 9000, () => 'bulut tozalanmadi: ' + JSON.stringify([m.pomo_log.length, m.reward_log.length, m.pomo_break_stats, m.app.data.statsResetAt]));
    await b.evaluate(async () => { await cloudPullAppState(true); await pomoSyncFromCloud(); await rewardLogSyncFromCloud(); }); await a.evaluate(async () => { await pomoSyncFromCloud(); await rewardLogSyncFromCloud(); });
    assert.deepStrictEqual(await n(a), [0, 0, 0]); assert.deepStrictEqual(await n(b), [0, 0, 0]); assert.strictEqual(m.pomo_log.length, 0); assert.deepStrictEqual(await a.evaluate(() => [S.pomoDone || {}, S.pomoAch || {}, S.coins]), [{}, {}, 0]);
    assert.deepStrictEqual(a.errs.concat(b.errs), []);
  },
  async 'akkaunt o\'chirilgach, ochiq qolgan boshqa oyna eski ma\'lumotni qaytarmaydi'() {
    const m = server(), a = await device(m); await login(a); await ready(a, 8000); await a.waitForTimeout(1000);
    const b = await a.context().newPage(); b.errs = []; b.on('pageerror', (e) => b.errs.push(e.message)); await b.goto(url); await ready(b, 8000); await b.waitForTimeout(500);
    await b.evaluate(() => { window._eski = 1; setInterval(() => { S.streak = (S.streak || 0) + 1; save(); }, 40); }); // eski oyna to'xtovsiz yozyapti
    await a.evaluate(() => { UIKit.holdConfirmAsync = async () => true; cloudDeleteAccount(); }).catch(() => {});
    await a.waitForTimeout(9000); await a.waitForFunction(() => window._appBooted);
    const look = (p) => p.evaluate(() => [S.tasks.some((t) => t.id === 500), !!S.cloudLinked, S.coins > 1000, /Bulut 1/.test(JSON.stringify(localStorage)), JSON.parse(localStorage.ludAccounts || '[]').length, !!window._eski]);
    assert.deepStrictEqual(await look(a), [false, false, false, false, 0, false]); await b.waitForFunction(() => window._appBooted); assert.deepStrictEqual(await look(b), [false, false, false, false, 0, false]);
    assert.deepStrictEqual(a.errs.concat(b.errs), []);
  },
  async 'yutuqlar har kirishda qaytadan berilmaydi, holat ochilishda bosilmaydi'() {
    const m = server(), t0 = Date.now() - 864e5; m.pomo_log.push({ id: 'p1', user_id: UID, act_name: 'Dars', start_at: new Date(t0).toISOString(), stop_at: new Date(t0 + 75e5).toISOString(), duration_ms: 75e5, catch_up_ms: 0, created_at: new Date(t0).toISOString() });
    Object.assign(m.app.data, { spinTotal: 30, moods: { a: 1, b: 1, c: 1 } }); const p = await device(m); await login(p); await ready(p, 6000);
    await p.waitForFunction(() => pomoGetLogs().length, null, { timeout: 9000 }); await p.evaluate(() => { showTab('profile'); renderBadges(); showTab('tasks'); history.replaceState(null, '', '/index.html'); });
    await wait(() => (m.app.data.pomoAch || {}).deep && (m.app.data.badgesUnlocked || {}).pomo_1, 30000, 'yutuq umuman berilmadi'); await p.waitForTimeout(1500);
    const at = m.app.data.pomoAch.deep, st = () => p.evaluate(() => [S.coins, S.pomoAch.deep, Object.keys(S.badgesUnlocked).length, S.tarix.filter((x) => /^🏅/.test(x.desc)).length]), one = await st(); assert.strictEqual(one[1], at);
    await p.addInitScript(() => { window._sv = []; const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (!window._stateRead && /^todolist_/.test(k)) _sv.push(k); return o.call(this, k, v); }; new MutationObserver((l) => l.forEach((x) => x.addedNodes.forEach((n) => { if (/🏅|🎁|Signed in/.test(n.textContent || '') && /toast/i.test((n.className || '') + (n.id || '') + (n.parentNode && n.parentNode.className || ''))) _sv.push(n.textContent); }))).observe(document, { childList: true, subtree: true }); });
    for (let i = 0; i < 2; i++) { await p.reload(); await ready(p, 6000); await p.waitForTimeout(5000); assert.deepStrictEqual(await p.evaluate(() => _sv), []); assert.deepStrictEqual(await st(), one); }
    assert.deepStrictEqual(p.errs, []);
  },
  async 'ikki qurilma bir-birining o\'zgarishini yo\'qotmaydi'() {
    const m = server(), a = await device(m), b = await device(m); await Promise.all([login(a), login(b)]); await Promise.all([ready(a, 8000), ready(b, 8000)]); await a.waitForTimeout(6000);
    // B bir soniya keyin o'zgartiradi (vazifa yozuvi shartsiz: aynan bir lahzada yozilsa, oxirgisi qoladi)
    await Promise.all([a.evaluate(() => { S.tasks.find((t) => t.id === 500).name = 'A nomi'; S.goals.push({ id: 1, name: 'A maqsad', daysChecked: {}, daysCoinsGiven: {}, duration: 7, startDate: today(), endDate: addDays(today(), 6) }); S.coins += 10; save(); }),
      b.waitForTimeout(1200).then(() => b.evaluate(() => { S.tasks.find((t) => t.id === 500).note = 'B izohi'; S.goals.push({ id: 2, name: 'B maqsad', daysChecked: {}, daysCoinsGiven: {}, duration: 7, startDate: today(), endDate: addDays(today(), 6) }); S.coins += 5; save(); }))]);
    await wait(() => { const t = m.todos.find((x) => x.task_id === 500).task_data; return t.name === 'A nomi' && t.note === 'B izohi' && m.app.data.goals.length === 2 && m.prof.coins === 10521; }, 15000, () => 'birlashmadi: ' + JSON.stringify([m.prof.coins, m.app.data.goals, m.todos.find((x) => x.task_id === 500).task_data]));
  }
};
(async () => {
  await new Promise((r) => srv.listen(0, r)); url = 'http://localhost:' + srv.address().port + '/'; br = await chromium.launch(); let bad = 0; const names = Object.keys(TESTS).filter((k) => !process.argv[2] || k.includes(process.argv[2]));
  for (let i = 0; i < names.length; i += 3) await Promise.all(names.slice(i, i + 3).map(async (k) => { try { await TESTS[k](); console.log('ok   ' + k); } catch (e) { bad++; console.log('XATO ' + k + '\n     ' + String(e.stack).slice(0, 500)); } }));
  await br.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
