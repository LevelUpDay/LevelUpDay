// Bosh sahifadagi (img/app-*.webp) va havola ko'rinishidagi (img/og.png) ilova rasmlarini hozirgi ilovadan qayta oladi.
// Ko'rinish o'zgarganda ishga tushiring:   node tools/shots.js [papka]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), out = path.resolve(process.argv[2] || path.join(root, 'img'));
const PC = +process.env.PC || 4, TEL = +process.env.TEL || 3, MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); if (!f.startsWith(root + path.sep) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const W = {
  uz: { me: 'Laylo', t: ['Ingliz tilidan 30 ta soʻz', 'Matematika: 20 ta misol', '10 daqiqa kitob oʻqish', '30 daqiqa yugurish', 'Xonani yigʻishtirish', 'Loyiha hisobotini tugatish', '2 litr suv ichish', 'IELTS: bitta Listening', 'Buvimga qoʻngʻiroq qilish', 'Kutubxonaga kitob qaytarish'] },
  en: { me: 'Laylo', t: ['Learn 30 English words', 'Maths: 20 problems', 'Read for 10 minutes', 'Run for 30 minutes', 'Tidy the room', 'Finish the project report', 'Drink 2 litres of water', 'IELTS: one Listening test', 'Call grandma', 'Return the library book'] },
  ru: { me: 'Лайло', t: ['Выучить 30 английских слов', 'Математика: 20 задач', 'Читать 10 минут', 'Бег 30 минут', 'Убрать комнату', 'Закончить отчёт по проекту', 'Выпить 2 литра воды', 'IELTS: один Listening', 'Позвонить бабушке', 'Вернуть книгу в библиотеку'] } };
(async () => {
  await new Promise((r) => srv.listen(0, r)); const url = 'http://localhost:' + srv.address().port, br = await chromium.launch();
  const webp = async (p, buf, w, q) => Buffer.from((await p.evaluate(async ([b, w, q]) => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = w; c.height = Math.round(i.height * w / i.width); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/webp', q); }, [buf.toString('base64'), w, q])).split(',')[1], 'base64');
  const shot = async (lang, tel) => {
    const c = await br.newContext({ viewport: tel ? { width: 390, height: 780 } : { width: 1366, height: 760 }, deviceScaleFactor: 2, serviceWorkers: 'block', isMobile: tel, hasTouch: tel }); await c.route((u) => u.hostname !== 'localhost', (r) => r.abort());
    await c.addInitScript(() => sessionStorage.setItem('ludLanding', '0')); const p = await c.newPage(); await p.goto(url); await p.waitForFunction(() => window._appBooted); await p.waitForTimeout(600);
    await p.evaluate(([w, lang, lay]) => {
      S.simple = { on: 0 }; S.firstAsk = 0; S.path3 = null; S.profile = Object.assign(S.profile || {}, { language: lang, name: w.me }); S.kiName = w.me;
      const E = ['📘', '➗', '📖', '🏃', '🧹', '💼', '💧', '🎧', '📞', '📚'], D = [2, 3, 1, 2, 1, 3, 1, 2, 1, 1], C = [4, 7, 2, 4, 2, 7, 2, 4, 2, 2], once = [4, 5, 8, 9], days = []; for (let k = 1; k <= 12; k++) days.push(addDays(today(), -k));
      S.tasks = w.t.map((n, i) => ({ id: 9001 + i, name: n, emoji: E[i], diff: D[i], coins: C[i], penalty: 1, repeat: once.includes(i) ? 'once' : 'daily', done: i === 2 || i === 3, skipped: false, createdAt: once.includes(i) ? today() : days[11], subtasks: [] })); S.taskOrder = S.tasks.map((x) => x.id); S.nextId = 9100; S.taskDoneLog = {}; S.tasks.forEach((x) => { if (x.repeat === 'daily') S.taskDoneLog[x.id] = days.slice(); });
      Object.assign(S, { coins: 340, gems: 99, xp: 900, streak: 12, bestStreak: 12, goals: [] }); LULayout2.set(lay); document.body.classList.add('light'); save(); applyLanguage(); render(); try { updateHeaderUserTitle(); renderStats(); } catch (e) {}
      document.querySelectorAll('.modal-overlay.open').forEach((x) => x.classList.remove('open')); showTab('tasks'); scrollTo(0, 0);
    }, [W[lang], lang, tel ? TEL : PC]);
    await p.addStyleTag({ content: '.fr-ov,.acc-loading,.acc-ov,[class*=toast],.confetti-dot,#ph-hint,.guest-save-banner{display:none!important}*{animation:none!important;transition:none!important}' }); await p.waitForTimeout(3000); if (tel) await p.waitForSelector('[data-tc=pomo]', { state: 'visible' });
    const buf = await p.screenshot(); fs.writeFileSync(path.join(out, 'app-' + lang + (tel ? '-m' : '') + '.webp'), await webp(p, buf, tel ? 780 : 1920, 0.8)); await c.close(); return buf;
  };
  const L = ['uz', 'en', 'ru'], R = await Promise.all(L.flatMap((l) => [shot(l, false), shot(l, true)]));
  // Havola yuborilganda chiqadigan rasm (1200×630)
  const p = await br.newPage({ viewport: { width: 1200, height: 630 } }); await p.goto(url + '/icons/logo.svg'); await p.goto(url + '/privacy.html');
  const b = (x) => 'data:image/png;base64,' + x.toString('base64');
  await p.setContent(`<style>@font-face{font-family:U;src:url(${url}/vendor/fonts/unbounded-latin-wght-normal.woff2);font-weight:200 900}@font-face{font-family:O;src:url(${url}/vendor/fonts/onest-latin-wght-normal.woff2);font-weight:100 900}
  body{margin:0;width:1200px;height:630px;overflow:hidden;background:linear-gradient(#170F45,#2A1A72 55%,#7A3796);color:#fff;font-family:O;position:relative}.l{position:absolute;left:64px;top:64px;display:flex;align-items:center;gap:16px;font:700 32px O}.l img{width:60px}h1{position:absolute;left:64px;top:192px;margin:0;width:480px;font:800 52px/1.14 U}p{position:absolute;left:64px;top:400px;width:430px;margin:0;font:400 27px/1.45 O;color:#DAD2F5}
  .pc{position:absolute;left:590px;top:84px;width:830px;border-radius:18px;border:6px solid #3A2585}.ph{position:absolute;left:975px;top:210px;width:186px;border-radius:24px;border:6px solid #FFC93C}</style>
  <div class="l"><img src="${url}/icons/logo.svg">LevelUpDay</div><h1>Har kuni bir pogʻona yuqori</h1><p>Vazifani bajaring, tanga yigʻing, oʻzingizni mukofotlang.</p><img class="pc" src="${b(R[0])}"><img class="ph" src="${b(R[1])}">`);
  await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())])); await p.screenshot({ path: path.join(out, 'og.png') });
  await br.close(); srv.close(); console.log('rasmlar tayyor: ' + out);
})().catch((e) => { console.error(e); process.exit(1); });
