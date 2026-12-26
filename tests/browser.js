// Haqiqiy brauzerdagi sinovlar (tarmoqdagi server ishlatilmaydi — hamma so'rov to'siladi).   node tests/browser.js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert'), root = path.join(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
let up = true, ver = null; // ver — "yangi versiya chiqdi" sinovi uchun
const srv = http.createServer((q, r) => {
  if (!up) { q.socket.destroy(); return; }
  const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  if (ver && /[\\/]sw\.js$/.test(f)) { r.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-store' }); r.end(fs.readFileSync(f, 'utf8').replace(/CACHE_VERSION = '[^']+'/, "CACHE_VERSION = '" + ver + "'")); return; }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let br, url;
async function open(o) {
  const c = await br.newContext({ viewport: { width: o.w || 1366, height: 860 }, serviceWorkers: o.sw ? 'allow' : 'block', locale: 'en-US', hasTouch: !!o.touch, isMobile: !!o.touch });
  await c.route((u) => u.hostname !== 'localhost', (r) => r.abort());
  await c.addInitScript((seed) => { sessionStorage.setItem('ludLanding', '0'); if (seed && !localStorage.getItem('_seed')) { localStorage.setItem('_seed', '1'); for (const k in seed) localStorage.setItem(k, seed[k]); } }, o.seed || null);
  const p = await c.newPage(); p.errs = []; p.setDefaultTimeout(8000); p.on('pageerror', (e) => p.errs.push(e.message));
  await p.goto(url); await p.waitForFunction(() => window._appBooted); await p.waitForTimeout(1200);
  if (!o.ask && await p.evaluate(() => !!S.firstAsk)) await p.click('.fr-skip'); // birinchi kirish savoli
  await p.waitForTimeout(250);
  return p;
}
const done = async (p) => { assert.deepStrictEqual(p.errs, []); await p.context().close(); };
const TESTS = {
  async 'profil: kalendar yo\'q, bo\'limlar almashadi, tungi/yorug\' tugmasi, hech narsa yo\'qolmagan, 3 dizayn/3 til'() {
    for (const o of [{ w: 360, touch: 1 }, { w: 390, touch: 1 }, { w: 1110 }, { w: 1366 }]) {
      const p = await open(o), g = (f, a) => p.evaluate(f, a);
      await g(() => { S.simple = { on: 0 }; S.coins = 1234567; S.xp = 45000; S.profile.targetSubjects = ['ielts', 'sat', 'cefr']; LUSimple.tick(); save(); });
      for (const lay of [2, 3, 4]) for (const lang of ['uz', 'en', 'ru']) {
        await g(([l, x]) => { S.profile.language = x; LULayout2.set(l); applyLanguage(); render(); showTab('profile'); }, [lay, lang]); await p.waitForFunction((x) => LU_LANG === x, lang); await p.waitForTimeout(200);
        for (const t of ['overview', 'stats', 'badges', 'settings']) {
          await p.click('.profile-subtab-btn[data-subtab=' + t + ']'); await p.waitForTimeout(60);
          assert.deepStrictEqual(await g((t) => [[...document.querySelectorAll('.profile-subtab-panel')].filter((e) => e.offsetParent).map((e) => e.id).join(), document.documentElement.scrollWidth <= innerWidth, [...document.querySelectorAll('.profile-subtab-btn b, .pf-btn')].filter((e) => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent).join()], t), ['profile-subtab-' + t, true, ''], o.w + '/' + lay + lang + t);
        }
      }
      await p.click('.profile-subtab-btn[data-subtab=overview]');
      assert.deepStrictEqual(await g(() => ['calendar-section', 'goals-calendar-section', 'cal-grid', 'gcal-grid'].filter((i) => document.getElementById(i))), []);
      assert.deepStrictEqual(await g(() => ['#profile-subtab-overview :is(#level-panel)', '#profile-subtab-overview #x-achwall', '#profile-subtab-overview #mood-tracker-btn', '#profile-subtab-overview #freeze-card', '#profile-subtab-overview #ielts-countdown-card-cefr', '#profile-subtab-stats #pomo-stats-card', '#profile-subtab-settings #pf-danger', '.pf-sync'].filter((q) => !document.querySelector(q))), []);
      const was = await g(() => [document.body.classList.contains('light'), document.getElementById('pf-theme').textContent]); await p.click('#pf-theme'); const now = await g(() => [document.body.classList.contains('light'), document.getElementById('pf-theme').textContent]); assert(was[0] !== now[0] && was[1] !== now[1]);
      const n = await g(() => S.freezeCount || 0); await g(() => { S.freezeCount = 1; renderProfile(); }); await p.click('#freeze-use-btn'); assert(await g(() => isDateFrozen(today())));
      await g(() => { openGoalCalendar && 1; showTab('goals'); showTab('calendar'); }); assert.strictEqual(await g(() => document.documentElement.dataset.tab), 'tasks'); await done(p);
    }
  },
  async 'kun qatori: yonidagi joy bo\'sh turmaydi (2/4 — tezkor tugmalar, 3 — qidiruv), tor ekranda chiqib ketmaydi'() {
    for (const lay of [2, 3, 4]) {
      const p = await open({ w: 1366 }), g = (f, a) => p.evaluate(f, a);
      await g((l) => { S.simple = { on: 0 }; S.tasks = [{ id: 1, name: 'V', diff: 1, coins: 2, repeat: 'daily', done: false, createdAt: addDays(today(), -3), subtasks: [] }]; LUSimple.tick(); LULayout2.set(l); save(); render(); showTab('tasks'); }, lay); await p.waitForTimeout(700);
      const see = () => g((l) => { const b = (s) => document.querySelector(s).getBoundingClientRect(), d = b('#day-bar'), x = b(l === 3 ? '.search-wrap' : '#x-today'); return [x.left >= d.right && x.top < d.bottom && x.bottom > d.top, document.documentElement.scrollWidth <= innerWidth]; }, lay);
      assert.deepStrictEqual(await see(), [true, true], 'dizayn ' + lay); await p.setViewportSize({ width: 1110, height: 800 }); await p.waitForTimeout(400); assert((await see())[1], 'tor, dizayn ' + lay); await p.screenshot({ path: process.env.SHOT ? process.env.SHOT + lay + '.png' : undefined });
      await p.setViewportSize({ width: 820, height: 1000 }); await p.waitForTimeout(500); assert.deepStrictEqual(await g(() => { const r = document.getElementById('header-coins-pill').getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return [!!t && !!t.closest('#header-coins-pill'), document.documentElement.scrollWidth <= innerWidth]; }), [true, true], 'planshet, dizayn ' + lay);
      await p.setViewportSize({ width: 1366, height: 860 }); await p.waitForTimeout(400);
      await g(() => { S.tasks[0].createdAt = today(); S.oncePast = []; S.taskDoneLog = {}; render(); }); assert(!await p.isVisible('#day-bar')); assert(await p.isVisible(lay === 3 ? '.search-wrap' : '#x-today')); await done(p);
    }
  },
  async 'o\'tgan kun: bajarildi/bajarilmadi, streak, jarima va XP qaytadi; bekor qilinsa hammasi joyiga keladi'() {
    for (const o of [{ w: 390, touch: 1 }, { w: 1366 }]) {
      const p = await open(o), g = (f, a) => p.evaluate(f, a);
      await g(() => {
        S.simple = { on: 0 }; const d = []; for (let k = 1; k <= 9; k++) d.push(addDays(today(), -k));
        S.tasks = [1, 2, 3].map((i) => ({ id: i, name: 'V' + i, diff: 1, coins: 2, penalty: 1, repeat: i === 3 ? 'once' : 'daily', done: false, createdAt: i === 3 ? d[1] : d[8], subtasks: [] }));
        S.taskDoneLog = { 1: d.slice(), 2: d.slice(1) }; S.taskDayFlags = {}; S.dayXp = {}; S.oncePast = []; S.coins = 100; S.xp = 500; S.bestStreak = 9;
        chargeTaskPenalty(S.tasks[1], d[0]); recalcStreakFromLog(); save(); render();
      });
      const st = () => g(() => [S.coins, S.xp, S.streak, S.tasks.length, S.totalTasksDone || 0]), c0 = await st(); assert.deepStrictEqual(c0.slice(0, 3), [99, 500, 0]);
      await p.click('.dv-go'); assert(/9/.test(await p.textContent('.dv-note'))); assert(!await p.isVisible('#daily-section'));
      const box = (i) => p.click('#day-past [data-dvt="' + i + '"]');
      await box(2); const c1 = await st(); assert.deepStrictEqual(c1.slice(0, 3), [102, 500 + await g(() => taskXPValue(S.tasks[1]) + XP_DAILY_100), 9]);
      await box(2); assert.deepStrictEqual(await st(), c0); await box(2); assert.deepStrictEqual(await st(), c1); // aylanib kelganda ortiqcha hech narsa yo'q
      await box(3); assert.deepStrictEqual(await g(() => [S.tasks.length, S.oncePast.length, S.coins]), [2, 1, 104]); // bir martalik: arxivga
      await box(3); assert.deepStrictEqual(await st(), c1); assert(await g(() => !S.tasks.find((t) => t.id === 3).done)); await box(3);
      await p.click('.dv-ar'); assert.strictEqual(await p.locator('#day-past .dv-card.done').count(), 2); await g((d) => { const i = document.querySelector('.dv-day input'); i.value = i.max; i.dispatchEvent(new Event('change', { bubbles: true })); }); assert(await p.isVisible('#daily-section'));
      await p.reload(); await p.waitForFunction(() => window._appBooted); await p.waitForTimeout(1200); assert.deepStrictEqual(await g(() => [S.streak, S.oncePast.length, LUDay.cur()]), [9, 1, null]); await done(p);
    }
  },
  async 'kun almashganda bajarilgan bir martalik vazifa o\'sha kunda ko\'rinadi va ro\'yxatga qaytadi'() {
    const p = await open({}), g = (f, a) => p.evaluate(f, a);
    await g(() => { S.simple = { on: 0 }; const y = addDays(today(), -1); S.tasks = [{ id: 7, name: 'Bir', diff: 1, coins: 2, repeat: 'once', done: true, doneDate: y, createdAt: y, subtasks: [] }, { id: 8, name: 'Kun', diff: 1, coins: 2, penalty: 1, repeat: 'daily', done: false, createdAt: y, subtasks: [] }];
      S.taskDoneLog = { 7: [y] }; S.taskDayFlags = {}; grantTaskReward(S.tasks[0], y); S.coins = 50; S.lastDate = y; S.noOvernightPenalty = false; S.penaltyPausedUntil = null; checkReset(); render(); });
    assert.deepStrictEqual(await g(() => [S.tasks.length, S.coins]), [1, 49]); await g(() => LUDay.go(addDays(today(), -1))); await p.click('[data-dvt="7"]');
    assert.deepStrictEqual(await g(() => [S.tasks.length, S.tasks[1].done, S.coins, S.oncePast.length]), [2, false, 47, 0]); await p.click('[data-dvt="8"]'); assert.deepStrictEqual(await g(() => [S.coins, S.streak]), [50, 1]);
    await g(() => { S.freezeUsedDates = [addDays(today(), -1)]; LUDay.draw(); }); assert(await p.isDisabled('[data-dvt="8"]')); await done(p);
  },
  async 'vazifadagi 🍅: Pomodoro shu vazifa bilan boshlanadi, Fokus rejimi yo\'q'() {
    for (const w of [390, 1366]) {
      const p = await open({ w, touch: w < 500 }), g = (f) => p.evaluate(f); await g(() => { S.simple = { on: 0 }; render(); });
      const id = await g(() => +document.querySelector('.tk-pomo-btn').closest('.task-card').dataset.id); await p.click('.tk-pomo-btn >> nth=0'); await p.waitForTimeout(700);
      assert(await p.isVisible('#pomo-modal-overlay.open')); assert.deepStrictEqual(await p.evaluate((i) => [pomoActiveAct().running, pomoActiveAct().id === S.tasks.find((t) => t.id === i).pomoActId, typeof window.xOpenFocus, document.querySelectorAll('#pmx-tools [data-a=focus]').length], id), [true, true, 'undefined', 0]);
      await g(() => pomoCloseModal()); await p.waitForTimeout(1200); assert.strictEqual(await p.locator('.tk-pomo-btn.on').count(), 1); await done(p);
    }
  },
  async 'birinchi kirish savoli: reja qo\'shiladi, qayta so\'ralmaydi'() {
    const p = await open({ w: 390, ask: 1 }); await p.click('.fr-ov [data-p=sport]'); await p.waitForTimeout(500);
    assert.deepStrictEqual(await p.evaluate(() => [S.tasks.some((t) => t.sample), S.tasks.length, S.goals.length, S.firstAsk === undefined]), [false, await p.evaluate(() => LUPlus.PLANS.find((x) => x.id === 'sport').t.length), 0, true]);
    await p.reload(); await p.waitForFunction(() => window._appBooted); await p.waitForTimeout(2200); assert(!await p.isVisible('.fr-ov')); await done(p);
  },
  async 'haftalik natija rasmi yuklanadi, maxfiylik sahifasi 3 tilda'() {
    const p = await open({ w: 390 }); await p.evaluate(() => { const w = addDays(_mqWeekStart(today()), -7); S.taskDoneLog = { 1: [w, addDays(w, 2)], 2: [w] }; showWeeklyReport(); });
    await p.click('.wr-share'); await p.waitForSelector('.ws-img'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-dl]')]); assert(/^levelupday-.*\.png$/.test(d.suggestedFilename()));
    for (const l of ['uz', 'en', 'ru']) { await p.goto(url + 'privacy.html?l=' + l); assert.strictEqual(await p.evaluate(() => [...document.querySelectorAll('article')].filter((a) => !a.hidden).map((a) => a.lang).join()), l); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); }
    await done(p);
  },
  async 'qidiruv yopilgandan keyin sichqoncha xato bermaydi'() {
    const p = await open({}); await p.keyboard.press('Control+k'); await p.waitForSelector('.lub-cp-it');
    await p.evaluate(() => { const l = document.querySelector('.lub-cp-list'), it = l.querySelectorAll('.lub-cp-it')[2]; document.querySelector('.lub-k-esc').click(); it.dispatchEvent(new MouseEvent('mousemove', { bubbles: true })); it.click(); });
    await p.waitForTimeout(300); await done(p);
  },
  async 'vazifa qo\'shish, bajarish, qayta ochish'() {
    const p = await open({}); await p.click('.add-task-btn'); await p.fill('#m-name', 'Sinov vazifasi'); await p.click('#modal-save-btn');
    const id = await p.evaluate(() => S.tasks[S.tasks.length - 1].id), c0 = await p.evaluate(() => S.coins);
    await p.click('.task-card[data-id="' + id + '"] .check-btn'); await p.waitForTimeout(600);
    assert.deepStrictEqual(await p.evaluate((i) => { const t = S.tasks.find((x) => x.id === i); return [t.name, t.done]; }, id), ['Sinov vazifasi', true]);
    assert((await p.evaluate(() => S.coins)) > c0, 'tanga berilmadi');
    await p.waitForTimeout(600); await p.reload(); await p.waitForFunction(() => window._appBooted);
    assert(await p.evaluate((i) => S.tasks.some((x) => x.id === i && x.done), id), 'saqlanmadi'); await done(p);
  },
  async 'oddiy rejim: yangi foydalanuvchida yoqiq, eskisida yo\'q'() {
    const p = await open({}); assert.strictEqual(await p.evaluate(() => LUSimple.hides('goals') && LUSimple.hides('spin')), true); assert(!await p.isVisible('#header-spin-btn'));
    await p.evaluate(() => { S.xp = 40; }); await p.waitForTimeout(1800); assert.deepStrictEqual(await p.evaluate(() => [LUSimple.hides('goals'), LUSimple.hides('spin')]), [false, true]);
    await p.evaluate(() => { delete S.simple; save(); }); await p.waitForTimeout(600); await p.reload(); await p.waitForFunction(() => window._appBooted); await p.waitForTimeout(1200);
    assert.strictEqual(await p.evaluate(() => LUSimple.on()), false); assert(await p.isVisible('#header-spin-btn')); await done(p);
  },
  async 'tayyor reja vazifalarni qo\'shadi, takror qo\'shmaydi'() {
    const p = await open({ w: 390 }); const add = async () => { await p.evaluate(() => LUPlus.plans()); await p.click('[data-p=morning]'); };
    await add(); const n = await p.evaluate(() => S.tasks.length); await p.click('.tp-add'); assert.strictEqual(await p.evaluate(() => S.tasks.length), n + 4);
    await add(); assert(await p.isDisabled('.tp-add')); await done(p);
  },
  async 'do\'kon: bo\'limlar, sotib olish, qo\'llash, sinab ko\'rish; eskilari faqat egasida'() {
    for (const w of [390, 1366]) {
      const p = await open({ w }), g = (f, a) => p.evaluate(f, a);
      await g(() => { S.simple = { on: 0 }; S.coins = 500; S.gems = 0; S.shop = { owned: ['f_neon'], lvGifts: [1, 2, 3, 4, 5, 6, 7], lvGiftsV: 2 }; save(); xOpenHub('shop'); });
      for (const lang of ['uz', 'en', 'ru']) { await g((l) => { S.profile = S.profile || {}; S.profile.language = l; applyLanguage(); xShopRefresh(); }, lang); for (const t of ['bg', 'me', 'color', 'fx', 'mine', 'sets']) { await p.click('#x-hub-body [data-tab=' + t + ']'); assert(await g(() => document.documentElement.scrollWidth <= innerWidth + 1)); } }
      await p.click('#x-hub-body [data-tab=me]'); assert.strictEqual(await p.locator('[data-shop-item=f_neon]').count(), 1); assert.strictEqual(await p.locator('[data-shop-item=f_lava]').count(), 0);
      await g(() => LUShopCore.buy('f_lava', true)); assert.deepStrictEqual(await g(() => [S.coins, S.shop.owned.includes('f_lava')]), [500, false]);
      await p.click('#x-hub-body [data-tab=bg]'); await p.click('[data-shop-item=w_grid]'); await p.click('.sh-one .sh-b2'); await p.waitForSelector('.sh-try');
      assert.deepStrictEqual(await g(() => [document.documentElement.dataset.xWall, S.coins]), ['grid', 500]); await p.click('.sh-try [data-t="0"]'); assert.deepStrictEqual(await g(() => [document.documentElement.dataset.xWall, S.shop.wall]), [undefined, null]);
      await p.click('.sh-one .sh-b1'); await p.waitForTimeout(300); assert.deepStrictEqual(await g(() => [document.documentElement.dataset.xWall, S.shop.wall, S.coins]), ['grid', 'w_grid', 460]);
      await p.click('[data-shop-item=w_girih]'); assert(await p.isDisabled('.sh-one .sh-b1')); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
      await g(() => xOpenShopItem('b_coffee')); await p.waitForSelector('.sh-one'); await done(p);
    }
  },
  async 'studiya: to\'plam, savat, o\'z rangi, tasodifiy; rang yorug\' rejimda ham ishlaydi'() {
    for (const w of [390, 1366]) {
      const p = await open({ w }), g = (f, a) => p.evaluate(f, a);
      await g(() => { S.simple = { on: 0 }; S.coins = 500; S.gems = 9; S.shop = { owned: [], lvGifts: [1, 2, 3, 4, 5, 6, 7], lvGiftsV: 2 }; document.body.classList.add('light'); save(); xOpenHub('shop'); });
      await p.click('[data-set=latte]'); await p.click('.st-sum'); assert.strictEqual(await p.locator('.st-cart div').count(), 7); await p.click('.st-cart [data-del="0"]'); assert.strictEqual(await p.locator('.st-cart div').count(), 6);
      const sum = await g(() => +document.querySelector('.st-sum b').textContent.match(/\d+/)[0]);
      await p.click('.sh-st [data-tab=color]'); await p.click('.st-own-b'); await p.click('.st-sw [data-c]:nth-child(5)'); assert.strictEqual(await g(() => +document.querySelector('.st-sum b').textContent.match(/\d+/)[0]), sum + 55);
      await p.click('.sh-st .sh-b1'); await p.waitForTimeout(400);
      const r = await g(() => [500 - S.coins, S.shop.wall, S.shop.theme, S.shop.custom.accent, getComputedStyle(document.body).getPropertyValue('--accent').trim()]);
      assert.strictEqual(r[0], sum + 55); assert.strictEqual(r[1], 'w_latte'); assert.strictEqual(r[2], 'c_custom'); assert.strictEqual(r[3], r[4]);
      await p.click('.sh-studio'); assert(await p.isDisabled('.sh-st .sh-b1')); await p.click('[data-r=rnd]'); await p.click('[data-r=back]'); assert(await p.isDisabled('.sh-st .sh-b1')); await p.keyboard.press('Escape'); await p.waitForTimeout(300); assert(!await p.isVisible('.sh-st')); await done(p);
    }
  },
  async 'hamma bo\'lim ochiladi, sahifa yoniga chiqib ketmaydi'() {
    for (const w of [390, 1366]) {
      const p = await open({ w }); await p.evaluate(() => { S.simple = { on: 0 }; save(); });
      for (const lay of [2, 3, 4]) for (const lang of ['uz', 'en', 'ru']) {
        await p.evaluate(([l, g]) => { S.profile = S.profile || {}; S.profile.language = g; save(); LULayout2.set(l); applyLanguage(); render(); }, [lay, lang]);
        assert.strictEqual(await p.evaluate(() => document.documentElement.dataset.lay), String(lay));
        for (const t of ['tasks', 'goals', 'hub', 'rewards', 'profile', 'blocker', 'spin']) {
          await p.evaluate((x) => showTab(x), t); await p.waitForTimeout(60);
          assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'yoniga chiqdi: ' + [w, lay, lang, t]);
        }
      }
      await done(p);
    }
  },
  async 'vazifa rangi kartada chiziqcha bo\'lib ko\'rinadi'() {
    const p = await open({}); await p.evaluate(() => { S.tasks[0].label = '#F87171'; save(); render(); });
    for (const lay of [2, 3, 4]) for (const fx of [false, true]) {
      await p.evaluate(([l, f]) => { LULayout2.set(l); document.documentElement.classList.toggle('design-fx', f); }, [lay, fx]); await p.waitForTimeout(400); await p.hover('.task-card.has-label');
      const sh = await p.evaluate(() => getComputedStyle(document.querySelector('.task-card.has-label')).boxShadow); assert(/rgb\(248, 113, 113\) 5px 0px 0px 0px inset/.test(sh), lay + ' ' + fx + ' ' + sh);
    }
    await done(p);
  },
  async 'telefon: surish, bosish, "+" va qidiruv'() {
    const p = await open({ w: 390, touch: 1 }), cdp = await p.context().newCDPSession(p);
    const drag = async (x, y, dx, dy) => { const s = (type, i) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: x + dx * i / 8, y: y + dy * i / 8 }] }); await s('touchStart', 0); for (let i = 1; i <= 8; i++) { await s('touchMove', i); await p.waitForTimeout(16); } await s('touchEnd'); await p.waitForTimeout(700); };
    await p.evaluate(() => { S.simple = { on: 0 }; S.tasks = Array.from({ length: 12 }, (_, i) => ({ id: 50 + i, name: 'T' + i, diff: 1, coins: 2, penalty: 1, repeat: 'daily', done: false, createdAt: today(), subtasks: [] })); S.nextId = 90; save(); render(); });
    const mid = (id) => p.evaluate((i) => { const r = document.querySelector('.task-card[data-id="' + i + '"] .task-info').getBoundingClientRect(); return [r.left + 60, r.top + r.height / 2]; }, id), isDone = (id) => p.evaluate((i) => S.tasks.find((t) => t.id === i).done, id), sheet = () => p.isVisible('.as-tile, .as-tiles');
    for (const lay of [2, 3, 4]) {
      await p.evaluate((l) => LULayout2.set(l), lay); await p.waitForTimeout(300); const id = 50 + lay;
      let [x, y] = await mid(id); await drag(x, y, 40, 0); assert.strictEqual(await isDone(id), false, 'qisqa surish hech narsa qilmasin');
      await drag(x, y, 0, -200); assert(await p.evaluate(() => scrollY) > 60, 'sahifa aylanmadi'); assert.strictEqual(await isDone(id), false);
      assert(await p.evaluate(() => Math.abs(document.querySelector('.header').getBoundingClientRect().top) < 2), 'tepa qator yopishib turmadi'); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(150);
      [x, y] = await mid(id); await drag(x, y, 130, 4); assert.strictEqual(await isDone(id), true, 'surish bajarmadi: ' + lay);
    }
    assert.strictEqual(await p.evaluate(() => !!document.getElementById('ph-hint')), false);
    let [x, y] = await mid(51); await drag(x + 60, y, -130, 0); assert(await sheet(), 'chapga surish'); await p.evaluate(() => closeTaskSheet()); await p.waitForTimeout(500); assert(!await sheet());
    [x, y] = await mid(51); await p.touchscreen.tap(x, y); await p.waitForTimeout(500); assert(await sheet(), 'bosish'); await p.evaluate(() => closeTaskSheet()); await p.waitForTimeout(500);
    await p.click('#ph-add'); assert(await p.isVisible('#m-name') && !await p.isVisible('#m-note')); await p.click('#ph-more'); assert(await p.isVisible('#m-note')); await p.evaluate(() => { closeModal(); editTask(56); }); await p.waitForTimeout(200); assert(await p.isVisible('#m-note')); await p.evaluate(() => closeModal());
    await p.click('#ph-find'); await p.fill('#task-search', 'T9'); await p.waitForTimeout(300); assert.strictEqual(await p.evaluate(() => document.querySelectorAll('#daily-list .task-card').length), 1); await p.click('#ph-find'); await p.waitForTimeout(300); assert(await p.evaluate(() => document.querySelectorAll('#daily-list .task-card').length) > 5);
    await p.evaluate(() => showTab('goals')); await p.click('#ph-add'); assert(await p.evaluate(() => !!document.querySelector('.modal-overlay.open:not(#modal-overlay)')), 'maqsad oynasi'); await p.evaluate(() => { document.querySelectorAll('.modal-overlay.open').forEach((o) => o.classList.remove('open')); showTab('tasks'); });
    await p.setViewportSize({ width: 1366, height: 800 }); await p.waitForTimeout(500); await p.evaluate(() => applyAppLayout('desktop', false)); await p.waitForTimeout(400); assert(await p.evaluate(() => !document.getElementById('ph-add') && document.getElementById('task-cat-bar').parentNode.id === 'view-tasks')); await done(p);
  },
  async 'pomodoro: boshlash, +5, pauza, vazifa, qo\'lda vaqt, reset'() {
    for (const o of [{}, { w: 390, touch: 1 }]) {
      const p = await open(o), clk = () => p.textContent('#pomo-hero-clock'); await p.evaluate(() => { S.tasks.push({ id: 9191, name: 'Kitob', diff: 1, coins: 2, penalty: 1, repeat: 'daily', done: false, skipped: false, createdAt: today(), subtasks: [] }); save(); pomoOpenModal(); });
      await p.click('#pv-pre button:nth-child(2)'); assert.strictEqual(await clk(), '25:00');
      await p.click('#pomo-hero-toggle'); await p.waitForTimeout(1300); assert(/^24:5\d$/.test(await clk()), await clk()); assert(/^🍅 24:5/.test(await p.title()));
      await p.click('#pv-plus'); assert(/^29:5\d$/.test(await clk()), await clk());
      if (!o.touch) await p.keyboard.press('Space'); else await p.click('#pomo-hero-toggle'); assert(!await p.evaluate(() => pomoGetActs().some((a) => a.running)));
      await p.click('#pv-reset'); assert.strictEqual(await clk(), '25:00');
      await p.evaluate(() => pomoStartTask(9191)); assert.strictEqual(await p.evaluate(() => pomoActiveAct().name), 'Kitob');
      await p.evaluate(() => { pomoActiveAct().cycleMs = 25 * 60000 - 200; }); await p.waitForFunction(() => document.getElementById('pomo-hero').classList.contains('pv-brk')); await p.click('#pomo-hero-skip-btn'); await p.waitForFunction(() => pomoActiveAct().phase === 'work');
      await p.evaluate(() => { pomoStopActivity(); document.querySelectorAll('.x-ov').forEach((x) => x.remove()); pomoAddManual(); }); await p.waitForTimeout(300); await p.keyboard.type('30'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
      assert(await p.evaluate(() => pomoGetLogs().some((l) => l.manual && l.durationMs === 1800000)));
      assert(await p.evaluate(() => { const b = document.getElementById('pomo-modal-box'); return b.scrollWidth <= b.clientWidth + 1; }), 'yoniga chiqib ketgan');
      await p.evaluate(() => _rstFullReset()); assert.deepStrictEqual(await p.evaluate(() => [pomoGetLogs().length, pomoGetActs().length]), [0, 0]); await done(p);
    }
  },
  async 'inbox: kelajakdagi kun, qaytarish, ko\'p tanlash, ko\'chirish'() {
    for (const o of [{}, { w: 390, touch: 1 }]) {
      const p = await open(o);
      await p.evaluate(() => { const mk = (id, name, x) => Object.assign({ id, name, diff: 1, coins: 2, penalty: 1, repeat: 'daily', done: false, skipped: false, createdAt: today(), subtasks: [] }, x);
        S.tasks = [mk(1, 'Kunlik', { subtasks: [{ id: 5, name: 'Qism', repeat: 'daily', coins: 1 }] }), mk(2, 'Ertangi', { repeat: 'once', postponedTo: addDays(today(), 1) }), mk(3, 'Oraliq', { repeat: 'interval', interval: 3, nextDate: addDays(today(), 2) }), mk(4, 'Bugungi', { repeat: 'once' })];
        S.taskDoneLog = {}; S.taskDayFlags = {}; S.coins = 100; save(); render(); showTab('hub'); xInbox.open(); });
      const day = (n) => p.click(`.ib4-strip [data-day="${n}"]`), chk = (id) => p.click(`.ib4-row[data-k^="${id}|"] .ib4-chk`), D = await p.evaluate(() => [today(), addDays(today(), 1), addDays(today(), 2)]), W = () => p.waitForTimeout(250);
      // bir martalik (ertaga) — hozir bajariladi va qaytariladi, sanasi saqlanadi
      await chk(2); await W(); assert(await p.evaluate(() => S.tasks.find((t) => t.id === 2).done)); await chk(2); await W();
      assert.deepStrictEqual(await p.evaluate(() => { const t = S.tasks.find((x) => x.id === 2); return [t.done, t.postponedTo, S.coins]; }), [false, D[1], 100]);
      // har N kunda: qaytarilsa avvalgi sana tiklanadi
      await day(D[2]); await chk(3); await W(); assert(await p.evaluate(() => S.tasks.find((t) => t.id === 3).done)); await chk(3); await W(); assert.strictEqual(await p.evaluate(() => S.tasks.find((t) => t.id === 3).nextDate), D[2]);
      // takrorlanuvchi: ertangisi oldindan bajariladi, bugungisi tegilmaydi
      await day(D[1]); await chk(1); await p.click('#smd-yes'); await W();
      assert.deepStrictEqual(await p.evaluate((d) => [S.tasks[0].done, wasTaskDoneOnDate(S.tasks[0], d), subtaskDoneOnDate(1, 5, d), S.coins], D[1]), [false, true, true, 103]);
      // ertasi kuni ochilsa — bajarilgan turadi, jarima yo'q
      assert.deepStrictEqual(await p.evaluate((d) => { const bak = JSON.stringify(S), y = addDays(d[0], -1); S.taskDoneLog[1] = [d[0]]; S.subtaskDoneLog = { '1_5': [d[0]] }; S.tasks = [S.tasks[0]]; S.lastDate = y; S.tasks[0].createdAt = d[0]; checkReset(); const r = [S.tasks[0].done, S.tasks[0].doneDate, S.tasks[0].subtasks[0].done]; Object.assign(S, JSON.parse(bak)); return r; }, D), [true, D[0], true]);
      await p.evaluate(() => { S.tasks[0].done = false; save(); render(); });
      await day(D[1]); await chk(1); await W(); assert(!await p.evaluate((d) => wasTaskDoneOnDate(S.tasks[0], d), D[1]));
      // ko'p tanlash
      await day(''); await p.click('[data-a=select]'); await p.click('[data-b=all]'); const c0 = await p.evaluate(() => S.coins); await p.click('[data-b=done]'); await W();
      assert.deepStrictEqual(await p.evaluate(() => S.tasks.map((t) => t.done)), [true, true, true, true]);
      await p.click('[data-a=select]'); await p.click('[data-b=all]'); await p.click('[data-b=undo]'); await W(); assert.deepStrictEqual(await p.evaluate(() => [S.tasks.some((t) => t.done), S.tasks[2].nextDate]), [false, D[2]]);
      // ko'chirish va shu kunga qo'shish
      await p.click('.ib4-row[data-k^="4|"] [data-a=move]'); await p.click(`[data-mv="${D[1]}"]`); await W(); assert.strictEqual(await p.evaluate(() => S.tasks.find((t) => t.id === 4).postponedTo), D[1]);
      await day(D[2]); await p.fill('.ib4-new', 'Yangi ish'); await p.keyboard.press('Enter'); await W(); assert.strictEqual(await p.evaluate(() => S.tasks.find((t) => t.name === 'Yangi ish').postponedTo), D[2]);
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await done(p);
    }
  },
  async 'maqsadlar: tez qo\'shish, kecha/bugun, miqdor, tafsilot'() {
    for (const o of [{}, { w: 390, touch: 1 }]) {
      const p = await open(o), W = () => p.waitForTimeout(250); await p.evaluate(() => { S.goals = []; save(); showTab('goals'); renderGoals(); });
      await p.click('.gl-tpls [data-i="5"]'); await W(); await p.fill('#goals-add-in', '3 stakan suv'); await p.keyboard.press('Enter'); await W();
      assert.deepStrictEqual(await p.evaluate(() => [S.goals.length, S.goals[1].emoji, S.goals[1].target]), [2, '💧', 3]);
      const a = await p.evaluate(() => S.goals[0].id), b = await p.evaluate(() => S.goals[1].id), tap = (id) => p.click(`.goal-card[data-id="${id}"] .gl-chk`), has = (i, d) => p.evaluate(([i, d]) => !!S.goals[i].daysChecked[d === 't' ? today() : yesterday()], [i, d]);
      await p.click('.gl-days button:nth-child(2)'); await tap(a); await W(); assert(await has(0, 't')); assert(!await has(0, 'y'));
      await p.click('.gl-days button:nth-child(1)'); await tap(a); await W(); assert(await has(0, 'y')); assert.strictEqual(await p.evaluate(() => goalStreak(S.goals[0]).cur), 2);
      await tap(a); await W(); assert(!await has(0, 'y'));
      await p.click('.gl-days button:nth-child(2)'); await tap(b); await tap(b); await W(); assert(!await has(1, 't')); await tap(b); await W(); assert(await has(1, 't')); await tap(b); await W(); assert(!await has(1, 't'));
      await p.click(`.goal-card[data-id="${b}"] .gl-main`); assert(await p.isVisible('.gl-acts .del')); await p.click('.gx-cbtn.plus'); await W(); assert.strictEqual(await p.evaluate(() => S.goals[1].counts[today()]), 1);
      await p.click('#goals-add button'); assert(await p.isVisible('#gm-name'), 'bo\'sh maydonda to\'liq oyna ochilsin');
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await done(p);
    }
  },
  async 'jadval: belgi, faqat shu kun, har doim, tez qo\'shish, surish'() {
    for (const o of [{}, { w: 390, touch: 1 }]) {
      const p = await open(o), W = () => p.waitForTimeout(300), T = (id) => p.evaluate((i) => S.tasks.find((x) => x.id === i), id);
      const td = await p.evaluate(() => {
        const mk = (id, name, s, e, x) => Object.assign({ id, name, diff: 1, coins: 2, penalty: 1, repeat: 'daily', done: false, skipped: false, createdAt: addDays(today(), -3), startTime: s, endTime: e, subtasks: [] }, x);
        S.simple = { on: 0 }; S.tasks = [mk(1, 'Dars', '08:00', '09:00'), mk(2, 'Bir', '10:00', '11:00', { repeat: 'once' }), mk(3, 'Kitob', null, null)]; S.timeView = true; S.tbWeek = false; S.tbFullDay = true; save(); showTab('tasks'); render(); tbSetDate(addDays(today(), 1)); return today();
      });
      const nd = await p.evaluate(() => addDays(today(), 1)); await W();
      await p.click('.tbl-block[data-id="1"] .tbl-ck'); await W(); assert.deepStrictEqual(await p.evaluate(() => S.taskDoneLog[1]), [nd]); assert(!(await T(1)).done);
      await p.click('.tbl-block[data-id="1"] .tbl-ck'); await W(); assert.deepStrictEqual(await p.evaluate(() => S.taskDoneLog[1]), []);
      await p.evaluate(() => tbScheduleTask(1, 12 * 60, 60)); await W(); let t = await T(1); assert.deepStrictEqual([t.startTime, t.tbDay[nd]], ['08:00', ['12:00', '13:00']]);
      assert.strictEqual(await p.evaluate(() => tbTime(S.tasks[0]).s), '08:00', 'bugungi vaqt o\'zgarmasin');
      await p.click('[data-act="askundo"]'); assert(!(await T(1)).tbDay);
      await p.click('.tbl-chip[data-id="3"]'); await p.click('#tbt-scope [data-all="1"]'); await p.click('#tbt-save'); await W(); assert((await T(3)).startTime && !(await T(3)).tbDay);
      await p.click('.tbl-add'); await p.fill('.tbl-pop input', 'Kino'); await p.evaluate(() => renderTaskList()); await p.click('.tbl-pop-f button'); await W();
      assert.deepStrictEqual(await p.evaluate(() => { const x = S.tasks[S.tasks.length - 1]; return [x.name, x.postponedTo, !!x.startTime]; }), ['Kino', nd, true]);
      await p.evaluate(() => tbSetDate(today())); await p.clock.setFixedTime(new Date(td + 'T09:30:00')); await p.evaluate(() => { S.tasks = S.tasks.slice(0, 2); render(); }); await W();
      await p.click('[data-act="replan"]'); await W(); assert.strictEqual((await T(1)).tbDay[td][0], '11:00', 'band vaqtdan keyin tushsin');
      await p.evaluate(() => tbShiftRest(30)); await W(); assert.strictEqual((await T(2)).startTime, '10:30'); assert.strictEqual((await T(1)).tbDay[td][0], '11:30');
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await done(p);
    }
  },
  async 'til almashsa hamma joy yangi tilda; hub ixcham; 3 kunlik yo\'l'() {
    const p = await open({ w: 390, touch: 1 });
    await p.evaluate(() => { S.simple = { on: 0 }; delete S.firstAsk; S.profile.language = 'uz'; applyLanguage(); }); await p.waitForFunction(() => I18N.uz && LU_LANG === 'uz');
    await p.evaluate(() => { S.tasks = [{ id: 1, name: 'A', repeat: 'daily', diff: 1, coins: 2, createdAt: today(), startTime: '09:00', endTime: '12:20', subtasks: [], doneDate: today(), done: true }]; S.timeView = true; S.path3 = { k: 1, d: '2020-01-01', ids: [1] }; save(); render(); });
    await p.waitForTimeout(1200); assert(/3 soat 20 daq/.test(await p.textContent('#tb-timeline'))); assert(/2-kun/.test(await p.textContent('#path3')));
    await p.evaluate(() => { S.profile.language = 'en'; save(); applyLanguage(); }); await p.waitForTimeout(1200);
    await p.evaluate(() => { S.tarix.unshift({ type: 'in', desc: '🏅 🖼️ 3 ta (+1 💎)', amount: 0, date: today() }); showTab('tarix'); }); await p.waitForTimeout(300); assert(/×3/.test(await p.textContent('#tarix-list')) && !/3 ta/.test(await p.textContent('#tarix-list')));
    const tx = await p.textContent('#tb-timeline'); assert(/3h 20m/.test(tx) && !/soat|daq|Bugun|Kun /.test(tx), tx.slice(0, 200)); assert(/Day 2/.test(await p.textContent('#path3')));
    await p.evaluate(() => { S.tasks.push({ id: 2, name: 'B', repeat: 'once', done: true, doneDate: today(), createdAt: today(), subtasks: [] }); LUPath3.tick(); }); assert.strictEqual(await p.evaluate(() => S.path3.k), 2);
    await p.evaluate(() => showTab('hub')); assert(await p.evaluate(() => document.querySelectorAll('#view-hub > .x-secs > *').length) <= 7);
    await p.click('[data-hub-g="people"]'); assert(await p.isVisible('#view-hub [data-sec-go="friends"]')); await p.click('[data-hub-g="game"]'); await p.click('[data-sec="shop"]'); assert.strictEqual(await p.evaluate(() => S.xHubSec), 'shop');
    await p.evaluate(() => showTab('blocker')); await p.waitForFunction(() => window.LUFocusgate && document.querySelector('#view-blocker .fg')); await done(p);
  },
  async 'app blocker: havola, tez blok, tayyor reja, sayt bloki, sozlamalar'() {
    const p = await open({ w: 390, touch: 1 }); await p.evaluate(() => { S.profile.language = 'uz'; applyLanguage(); }); await p.waitForFunction(() => LU_LANG === 'uz');
    await p.evaluate(() => { // soxta bulut: bitta ulangan kompyuter, qoidalarsiz
      const now = new Date().toISOString(), d = new Date(), day = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
      const T = window._T = { fg_devices: [{ id: 'pc1', name: 'PC', kind: 'pc', last_seen: now, agent_version: '0.6.8', created_at: now }], fg_config: [{ config: { track: true, focusUntil: 0, rules: [], focusApps: [] } }],
        fg_usage: [{ device_id: 'pc1', day, app: 'site:youtube', label: 'YouTube', seconds: 3600, hours: Array(24).fill(150), opens: 3, open_hours: Array(24).fill(0) }], fg_events: [] };
      const q = (t) => { let r = T[t] || [], one = false; const x = new Proxy(function () {}, { get: (_, k) => k === 'then' ? (f) => f({ data: one ? r[0] || null : r, error: null }) : /ingle$/.test(k) ? () => { one = true; return x; } : k === 'range' ? (a) => { if (a > 0) r = []; return x; } : k === 'upsert' ? (b) => { if (t === 'fg_config') T.fg_config = [JSON.parse(JSON.stringify(b))]; return x; } : () => x }); return x; };
      supabase = { from: q, rpc: async () => ({ data: null, error: null }), functions: { invoke: async () => ({ data: {}, error: null }) }, auth: { getSession: async () => ({ data: { session: null } }), getUser: async () => ({ data: { user: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } };
      S.cloudLinked = true; S.cloudUserId = 'u1'; showTab('blocker');
    });
    await p.addStyleTag({ content: '.acc-ov, .acc-loading { display: none !important; }' }); // soxta akkaunt "yuklanmoqda" oynasini ochadi
    await p.waitForFunction(() => window.LUFocusgate); await p.evaluate(() => LUFocusgate.reload()); await p.waitForSelector('.fg-home .fg-big');
    const V = '#view-blocker '; assert.strictEqual(await p.textContent(V + '.fg-top h2'), 'App blocker'); assert(/app-blocker$/.test(p.url()), p.url());
    assert.strictEqual(await p.locator(V + '.fg-nav button').count(), 4); assert(!/Focusgate/.test(await p.innerText('#view-blocker')));
    const rules = () => p.evaluate(() => _T.fg_config[0].config.rules || []);
    await p.click(V + '[data-fg-tab="limits"]'); await p.click(V + '[data-fg-tpladd="0"]'); await p.waitForTimeout(150); await p.click(V + '[data-fg-site="site:tiktok"]');
    await p.waitForFunction(() => _T.fg_config[0].config.rules.length === 2); assert.deepStrictEqual((await rules()).map((r) => r.kind).sort(), ['always', 'daily']);
    await p.click(V + '[data-fg-tab="today"]'); await p.click(V + '[data-fg-qb="60"]'); await p.waitForFunction(() => _T.fg_config[0].config.focusUntil > Date.now() / 1000); assert(await p.isVisible(V + '.fg-focus.on'));
    await p.click(V + '.fg-top [data-fg-tab="settings"]'); assert((await p.locator(V + '.fg-set-acc').count()) >= 5);
    for (const t of ['today', 'limits', 'block', 'compete', 'settings']) { await p.evaluate((x) => xOpenBlocker(x), t); await p.waitForTimeout(150); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), t); }
    await done(p);
  },
  async 'pomodoro doim ko\'rinadi: menyu, Vazifalar, oddiy rejim, o\'z menyusi'() {
    for (const w of [390, 1366]) {
      const p = await open({ w }), g = (f, a) => p.evaluate(f, a), see = () => g(() => [...document.querySelectorAll('#tab-pomo, [data-bn=pomo], [data-tc=pomo], [data-sec-go=pomo]')].filter((e) => e.getClientRects().length).length);
      for (const nav of [null, { nav: ['tasks', 'goals', 'hub', 'rewards'], secs: [] }]) { await g((n) => { S.simple = { on: 0 }; S.xNav = n; save(); LUSimple.tick(); xApplyNav(); showTab('tasks'); }, nav); await p.waitForTimeout(150); assert(await see() >= 1, w + ' ' + JSON.stringify(nav)); }
      await g(() => { S.xNav = null; S.simple = { on: 1, from: S.xp, step: 0, manual: 1 }; save(); LUSimple.tick(); showTab('hub'); }); await p.waitForTimeout(300); assert(await see() >= 1, 'oddiy rejim ' + w);
      await done(p);
    }
  },
  async 'reyting: o\'z o\'rnim, top-3, do\'stlar, davlat, xato holati, 3 til'() {
    for (const w of [390, 1366]) {
      const p = await open({ w }), g = (f, a) => p.evaluate(f, a);
      await g(() => {
        S.simple = { on: 0 }; S.coins = 50; S.reytingSeasonCoinsBase = 0; S.profile = S.profile || {}; S.profile.country = null; S.friends.list = [];
        window.RQ = []; window.fbFetchLeaderboard = async (sc, m) => { RQ.push(sc + m); if (window.BAD) throw new Error('x'); return { list: [900, 700, 500, 300, 60, 10].map((c, i) => ({ id: 'u' + i, name: i ? 'Odam ' + i : '<img src=x onerror=window.XSS=1>', photo: i === 4 ? 'x" onerror="window.XSS=1' : null, country: 'UZ', seasonCoins: c, xp: c, streak: c, gems: c })), participants: 7 }; };
        save(); showTab('reyting');
      });
      await p.waitForSelector('.rk-pod'); assert.strictEqual(await p.locator('.rk-p').count(), 3); assert.strictEqual(await p.locator('.rk-row').count(), 4); assert.strictEqual(await p.textContent('.rk-big'), '#6'); assert(/11/.test(await p.textContent('.rk-g')), 'keyingi o\'ringacha: 60-50+1');
      assert(await p.locator('.rk-row.me').count() === 1); await p.click('.rk-mc'); await p.click('.rk-row.me'); await p.waitForTimeout(200); await g(() => { const m = document.getElementById('player-profile-modal') || document.querySelector('[id*=player-profile]'); if (m) m.remove(); });
      await p.click('#reyting-scope-friends'); await p.waitForSelector('.rk-empty'); await p.click('#reyting-scope-local'); await p.waitForFunction(() => /🌍/.test(document.querySelector('.rk-empty').textContent)); await p.click('#reyting-scope-global');
      await p.click('#reyting-metric-streak'); await p.waitForSelector('.rk-pod'); assert(await g(() => RQ.includes('globalstreak')));
      for (const lang of ['uz', 'en', 'ru']) { await g((l) => { S.profile.language = l; applyLanguage(); renderReyting(); }, lang); await p.waitForTimeout(150); assert(await g(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.rk-scope button, .rk-metric button')].every((b) => b.scrollWidth <= b.clientWidth + 1 && b.textContent.trim().length > 2)), lang); }
      await g(() => { window.BAD = 1; renderReyting(); }); await p.waitForSelector('.rk-empty button'); await g(() => { window.BAD = 0; }); await p.click('.rk-empty button'); await p.waitForSelector('.rk-pod');
      assert(!await g(() => window.XSS), 'begona nom/rasm kodi ishladi'); await done(p);
    }
  },
  async 'do\'stlar: ro\'yxat, so\'rov, sevimli, filtr, bo\'sh holat'() {
    for (const w of [390, 1366]) {
      const p = await open({ w }), g = (f, a) => p.evaluate(f, a), now = Date.now();
      const seed = () => g((n) => { S.friends.list = [{ id: 'a1', name: 'Nodira', level: 9, lastActive: n }, { id: 'a2', name: 'Sardor Abdullayev', level: 3, lastActive: n - 9e7 }]; S.friends.incoming = [{ id: 'a3', name: 'Otabek', level: 4 }]; S.friends.outgoing = []; openFriendsModal(); renderFriendsAll(); }, now);
      await seed(); assert.strictEqual(await p.locator('#friends-list-container .friend-card').count(), 2); assert(/2/.test(await p.textContent('#fm-sub'))); assert(/Otabek/.test(await p.textContent('#fm-req')));
      const b = await g(() => { const r = document.getElementById('friends-modal-box').getBoundingClientRect(), x = document.querySelector('.fm-x').getBoundingClientRect(); return { h: r.height, w: r.width, o: [...document.querySelectorAll('.fm-tab')].some((e) => { const q = e.getBoundingClientRect(); return q.right > x.left && q.left < x.right && q.bottom > x.top && q.top < x.bottom; }) }; });
      assert(!b.o, 'tab yopish tugmasi ostida'); if (w === 390) assert(b.w >= 389 && b.h >= 800, JSON.stringify(b));
      await g(() => frToggleFav('a2')); await g(() => renderFriendsList()); await p.click('#friends-filter-fav'); assert.strictEqual(await p.locator('#friends-list-container .friend-card').count(), 1); await p.click('#friends-filter-all');
      await p.click('.fm-req'); assert(await p.isVisible('#fm-inc')); assert(!await p.isVisible('#fm-out'));
      for (const lang of ['uz', 'en', 'ru']) for (const t of ['list', 'add', 'challenge', 'party']) { await g((l) => { S.profile = S.profile || {}; S.profile.language = l; applyLanguage(); }, lang); await p.click('#friends-tab-' + t); await p.waitForTimeout(60); assert(await g(() => { const m = document.querySelector('.fm-main'); return m.scrollWidth <= m.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth; }), lang + ' ' + t); assert.strictEqual(await p.locator('[id^=friends-panel-]:visible').count(), 1); }
      await g(() => { S.friends.list = []; S.friends.incoming = []; friendsShowTab('list'); }); assert(await p.isVisible('#friends-list-empty')); await p.click('.fm-x'); await done(p);
    }
  },
  async 'spin: aylanadi, natija ko\'rinadi, qayta tekin emas, bilet ishlaydi'() {
    for (const w of [390, 1366]) {
      const p = await open({ w }), g = (f, a) => p.evaluate(f, a); await p.emulateMedia({ reducedMotion: 'reduce' });
      await g(() => { S.simple = { on: 0 }; S.coins = 100; S.spinTickets = 1; save(); showTab('spin'); });
      for (const lang of ['uz', 'en', 'ru']) { await g((l) => { S.profile = S.profile || {}; S.profile.language = l; applyLanguage(); }, lang); assert(await g(() => document.documentElement.scrollWidth <= innerWidth), lang); }
      const sum = await g(() => [...document.querySelectorAll('.spx-p em')].reduce((a, e) => a + parseFloat(e.textContent), 0)); assert(Math.abs(sum - 100) < 1.5, 'foizlar ' + sum);
      await g(() => { SPIN_PRIZES.forEach((x) => { x.weight = x.type === 'coins' && x.coins === 25 ? 1 : 1e-9; }); });
      await p.click('#spin-btn'); await p.waitForSelector('#spin-win.on'); { const tx = await p.innerText('#spin-win'); assert(/25/.test(tx), tx); }; assert.strictEqual(await g(() => S.coins), 125);
      const off = await g(() => { const c = document.querySelector('.spin-won'), v = document.getElementById('spin-viewport').getBoundingClientRect(); if (!c) return 0; const r = c.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - v.left - v.width / 2) - r.width / 2; }); assert(off <= 0, 'karta markazda emas');
      await p.waitForFunction(() => !spinRunning); assert(await p.isDisabled('#spin-btn')); const c1 = await p.textContent('#spx-cd'); await p.waitForTimeout(1300); assert.notStrictEqual(await p.textContent('#spx-cd'), c1);
      await p.click('.spx-more:has-text("×1")'); await p.waitForFunction(() => S.coins === 150); assert.strictEqual(await g(() => S.spinTickets), 0); await done(p);
    }
  },
  async 'list: yozish, bajarish, tahrirlash, ro\'yxat, vazifaga aylantirish, qaytarish'() {
    for (const w of [390, 1366]) {
      const p = await open({ w }), g = (f, a) => p.evaluate(f, a);
      await g(() => { S.xNotes = [{ id: 'old1', t: 'Eski <b>yozuv</b>', at: 1 }]; save(); xTodayOpen('notes'); }); await p.waitForSelector('.ls-it'); assert.strictEqual(await p.locator('.ls-t b').count(), 0);
      await p.fill('.ls-in', 'Non'); await p.press('.ls-in', 'Enter'); assert.deepStrictEqual(await g(() => S.xNotes.map((n) => n.t)), ['Non', 'Eski <b>yozuv</b>']);
      await p.click('.ls-new'); await p.fill('.ls-nf input', 'Xarid'); await p.press('.ls-nf input', 'Enter'); await p.fill('.ls-in', 'Sut'); await p.press('.ls-in', 'Enter'); assert.strictEqual(await p.locator('.ls-it').count(), 1); await p.waitForTimeout(200); assert.strictEqual(await g(() => S.xLists.length), 1);
      await p.click('.ls-it .ls-b'); await p.fill('.ls-ed', 'Sut 2 litr'); await p.click('[data-a=close]'); assert.strictEqual(await g(() => S.xNotes[0].t), 'Sut 2 litr');
      await p.click('.ls-ck'); assert(await g(() => !!S.xNotes[0].d && LUList.count() === 2)); await p.click('[data-l=""]');
      await p.click('.ls-it:has-text("Non") .ls-b'); await p.click('[data-a=del]'); assert.strictEqual(await g(() => S.xNotes.length), 2); await g(() => document.querySelector('.luw-toasts button:not([aria-label])').click()); assert.strictEqual(await g(() => S.xNotes.length), 3);
      const n0 = await g(() => S.tasks.length); await p.click('.ls-it:has-text("Non") .ls-b'); await p.click('[data-a=task]'); assert.deepStrictEqual(await g(() => [S.tasks.length, S.tasks[S.tasks.length - 1].name, S.xNotes.length]), [n0 + 1, 'Non', 2]);
      await p.click('.ls-it:has-text("Eski") .ls-b'); await p.fill('.ls-ed', 'Yangilandi'); await p.keyboard.press('Escape'); await p.waitForTimeout(300); assert.strictEqual(await p.locator('.ls-ov').count(), 0); assert(await g(() => S.xNotes.some((n) => n.t === 'Yangilandi')), 'Esc matnni yo\'qotdi'); await done(p);
    }
  },
  async 'yangi versiya: ko\'z oldida qayta yuklanmaydi, fonda yangilanadi'() {
    const p = await open({ sw: true }); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1500); let loads = 0; p.on('load', () => loads++);
    await p.reload(); await p.waitForFunction(() => window._appBooted); loads = 0; ver = 'v9999';
    try {
      for (let i = 0; i < 80 && await p.evaluate(async () => (await caches.keys()).join()) !== 'todolist-cache-v9999'; i++) await p.waitForTimeout(300); await p.waitForTimeout(1500);
      assert.strictEqual(loads, 0, 'ko\'z oldida qayta yuklandi'); assert(await p.evaluate(() => /new version|yangi versiya/i.test((document.querySelector('.luw-toasts') || {}).textContent || '')), 'xabar chiqmadi');
      await p.evaluate(() => { document.querySelectorAll('.x-ov, .modal-overlay.open').forEach((x) => x.remove()); Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
      await p.waitForTimeout(3500); assert.strictEqual(loads, 1, 'fonda yangilanmadi');
    } finally { ver = null; } await done(p);
  },
  async 'rasm yuklanmay qolsa ham ilova ochiladi, dizayn birdan to\'g\'ri'() {
    const p = await open({}); await p.evaluate(() => LULayout2.set(4)); await p.waitForTimeout(300); await p.evaluate(() => localStorage.removeItem('uiLayout2'));
    await p.route(/logo\.svg|\.png/, () => {}); await p.addInitScript(() => { window._lays = []; const f = () => { const r = document.documentElement; if (r && document.body && !r.classList.contains('lud-boot') && window._appBooted) { if (window._lays[window._lays.length - 1] !== r.dataset.lay) window._lays.push(r.dataset.lay); } requestAnimationFrame(f); }; f(); });
    const t = Date.now(); await p.reload({ waitUntil: 'commit' }); await p.waitForFunction(() => window._lays && window._lays.length, null, { timeout: 5000 }); console.log('     ochilish: ' + (Date.now() - t) + ' ms');
    await p.waitForTimeout(2200); assert.deepStrictEqual(await p.evaluate(() => window._lays), ['4']); await p.context().close();
  },
  async 'internetsiz ochiladi'() {
    const p = await open({ sw: true }); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(2500);
    up = false; try { await p.reload(); await p.waitForFunction(() => window._appBooted && window.LUPlus && window.LUSimple, null, { timeout: 15000 }); } finally { up = true; } await p.context().close();
  }
};
(async () => {
  await new Promise((r) => srv.listen(0, r)); url = 'http://localhost:' + srv.address().port + '/';
  br = await chromium.launch(); let bad = 0; const only = process.argv[2];
  const [part, parts] = (process.env.PART || '0/1').split('/').map(Number); let n = 0; // tez bo'lishi uchun bo'lib yuritish: PART=0/3, 1/3, 2/3
  for (const k in TESTS) { if (only && !k.includes(only)) continue; if (n++ % parts !== part) continue; try { await TESTS[k](); console.log('ok   ' + k); } catch (e) { bad++; console.log('XATO ' + k + '\n     ' + String(e.message).slice(0, 600)); } }
  await br.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
