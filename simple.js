// 🌱 ODDIY REJIM — yangi foydalanuvchiga avval faqat vazifa, tanga va mukofot ko'rinadi, qolgan bo'limlar XP yig'ilgani sari ochiladi.
// Holat: S.simple = { on, from (yoqilgandagi XP), step (ochilgan bosqich), at }. Faqat ko'rinish yashiriladi — hech narsa o'chirilmaydi.
// Yangi foydalanuvchida script.js (loadUserDataAndInit) yoqadi; eskilarda o'zi yoqilmaydi. Sozlamalar → Ko'rinish'dan almashtiriladi.
(function () {
  'use strict';
  var root = document.documentElement, SINCE = Date.parse('2026-12-23T00:00:00Z');
  function L(uz, en, ru) { try { return _cl(uz, en, ru); } catch (e) { return en; } }
  var STEPS = [
    { xp: 30, ids: ['goals', 'pomo', 'blocker'], e: '🎯', n: function () { return L('Maqsadlar, Pomodoro va App blocker', 'Goals, Pomodoro and App blocker', 'Цели, Pomodoro и App blocker'); } },
    { xp: 100, ids: ['spin', 'chest', 'gems'], e: '🎰', n: function () { return L('Spin, sandiq va olmoslar', 'Spin, chest and gems', 'Spin, сундук и алмазы'); } },
    { xp: 200, ids: ['friends', 'reyting', 'invite', 'together', 'feed'], e: '👥', n: function () { return L('Do\'stlar, reyting va lenta', 'Friends, leaderboard and feed', 'Друзья, рейтинг и лента'); } },
    { xp: 350, ids: ['boss', 'shop', 'health', 'today', 'wheel', 'matrix', 'inbox', 'timeline', 'secret'], e: '🐉', n: function () { return L('Boss, do\'kon, kvestlar va qolgan hammasi', 'Boss, shop, quests and everything else', 'Босс, магазин, квесты и всё остальное'); } }
  ];
  function st() { try { return S && S.simple && S.simple.on ? S.simple : null; } catch (e) { return null; } }
  function gained(s) { return Math.max(0, (Number(S.xp) || 0) - (Number(s.from) || 0)); }
  function locked() { var s = st(), a = []; if (s) STEPS.slice(s.step || 0).forEach(function (x) { a = a.concat(x.ids); }); return a; }
  function hides(id) { return !!st() && locked().indexOf(id) !== -1; }
  var last = null;
  function apply(force) {
    var v = locked().join(' '); if (v === last && !force) return; last = v;
    if (v) root.setAttribute('data-lock', v); else root.removeAttribute('data-lock');
    try { window.xApplyNav(); } catch (e) {}
    try { if (root.getAttribute('data-tab') === 'hub') window.xRenderHub(); } catch (e) {}
    paint();
  }
  function set(on) {
    S.simple = on ? { on: 1, from: Number(S.xp) || 0, step: 0, at: Date.now(), manual: 1 } : { on: 0 };
    try { save(); } catch (e) {} apply(true);
    try { SFX.click(); } catch (e) {}
    toast(on ? '🌱 ' + L('Oddiy rejim yoqildi', 'Simple mode is on', 'Простой режим включён') : '🔓 ' + L('Hamma bo\'limlar ochildi', 'All sections are open', 'Все разделы открыты'));
  }
  // Ilgari ochilgan akkauntga kirilsa — rejim o'chadi (eski foydalanuvchida hech narsa yashirilmaydi)
  var seen = null;
  function oldAccount(s) {
    if (!S.cloudLinked || !window._cloudPullDone || seen === S.cloudUserId || s.manual || !window.supabase || !supabase.auth) return;
    seen = S.cloudUserId;
    supabase.auth.getSession().then(function (r) {
      var u = r && r.data && r.data.session && r.data.session.user, at = u && Date.parse(u.created_at);
      if (at && (at < SINCE || at < (s.at || 0) - 864e5) && st()) { S.simple = { on: 0 }; save(); apply(true); }
    }).catch(function () { seen = null; });
  }
  function tick() {
    var s = st(); if (!s) { apply(); return; }
    if (S.cloudLinked && !window._cloudPullDone) return;
    oldAccount(s);
    var g = gained(s), n = 0; STEPS.forEach(function (x) { if (g >= x.xp) n++; });
    if (n > (s.step || 0)) {
      var x = STEPS[n - 1]; s.step = n; if (n >= STEPS.length) S.simple = { on: 0 };
      try { save(); } catch (e) {} apply(true);
      toast('🔓 ' + L('Yangi bo\'lim ochildi', 'New section unlocked', 'Открыт новый раздел') + ': ' + x.e + ' ' + x.n());
    } else apply();
  }
  // Hub tepasidagi karta: keyingi bosqichgacha qancha qoldi
  function hubHtml() {
    var s = st(); if (!s) return '';
    var g = gained(s), k = s.step || 0, nx = STEPS[k], from = k ? STEPS[k - 1].xp : 0, p = Math.max(0, Math.min(100, Math.round((g - from) / (nx.xp - from) * 100)));
    return '<section class="sm-card"><h3>' + L('Bo\'limlar birin-ketin ochiladi', 'Sections open one by one', 'Разделы открываются по очереди') + '</h3><p>' +
      L('Vazifa bajarib XP yig\'ing. Keyingisiga ' + Math.max(1, nx.xp - g) + ' XP qoldi.', 'Finish tasks to earn XP. ' + Math.max(1, nx.xp - g) + ' XP to the next one.', 'Выполняйте задачи и копите XP. До следующего осталось ' + Math.max(1, nx.xp - g) + ' XP.') + '</p>' +
      '<div class="sm-bar" role="progressbar" aria-valuenow="' + p + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + p + '%"></i></div><ol>' +
      STEPS.map(function (x, i) { return '<li class="' + (i < k ? 'ok' : i === k ? 'nx' : '') + '"><span aria-hidden="true">' + (i < k ? '✓' : x.e) + '</span><b>' + x.n() + '</b><small>' + (i < k ? L('Ochiq', 'Open', 'Открыто') : x.xp + ' XP') + '</small></li>'; }).join('') +
      '</ol><button type="button" class="x-btn ghost" data-sm-all>' + L('Hammasini hozir ochish', 'Open everything now', 'Открыть всё сейчас') + '</button></section>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-sm-all], #sm-set'); if (!b) return;
    if (b.id === 'sm-set') set(!st()); else set(false);
  });
  // Sozlamalar → Ko'rinish: yoqish/o'chirish
  function paint() {
    var r = document.getElementById('l2-root'); if (!r) return;
    var b = document.getElementById('sm-set'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'sm-set'; b.setAttribute('role', 'switch'); r.parentNode.insertBefore(b, r); }
    var on = !!st(), h = '<span><b>🌱 ' + L('Oddiy rejim', 'Simple mode', 'Простой режим') + '</b><small>' + L('Avval faqat vazifa va mukofot, qolgani asta-sekin ochiladi', 'Only tasks and rewards at first, the rest opens gradually', 'Сначала только задачи и награды, остальное откроется постепенно') + '</small></span><i aria-hidden="true"></i>';
    if (b._h !== h) { b._h = h; b.innerHTML = h; } b.setAttribute('aria-checked', String(on));
  }
  window.LUSimple = { hides: hides, on: function () { return !!st(); }, set: set, hubHtml: hubHtml, tick: tick, steps: STEPS };
  function start() { if (!window._appBooted) { setTimeout(start, 120); return; } tick(); paint(); setInterval(tick, 1500); try { luOnLang(paint); } catch (e) {} }
  start();
})();
