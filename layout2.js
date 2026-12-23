// 🧭 ILOVA DIZAYNLARI: "Dashboard" (html[data-lay="2"], standart), "Sutli qahva" (html[data-lay="3"]) va "Kahrabo" (html[data-lay="4"]).
// Klassik (1) olib tashlangan: saqlangan 1 yoki bo'sh tanlov Dashboard hisoblanadi. Foydalanuvchiga 1-, 2- va 3-dizayn deb ko'rinadi.
// Dizayn 2: tepada navigatsiya paneli, bo'limlar keng kartalar va grid ko'rinishida.
// Telefonda uchala dizaynning tuzilishi bir xil (phone.js / phone.css), faqat ranglari boshqa.
// Dizayn 4 ("Kahrabo", layout4.css): chapda bo'limlar yozuvi bilan, tepada sarlavha, o'ng burchakda qidiruv, tanga, olmos va profil.
// Dizayn 3 ("Sutli qahva", html[data-lay="3"], layout3.css): o'z ranglari; chapda tor menyu va katta "+", o'ngda doimiy "Bugun" paneli.
// Ko'rinish layout2.css / layout3.css da; bu yerda faqat: tanlovni saqlash, desktop panellarni tepaga ko'chirish,
// Sozlamalardagi almashtirgich va yangi akkaunt uchun "qaysi dizayn qulay?" oynasi.
(function () {
  'use strict';
  var LS = 'uiLayout2', root = document.documentElement, moved = [], bar = null, l3 = null, l4 = null;
  function L(uz, en, ru) { try { return _cl(uz, en, ru); } catch (e) { return en; } }
  function $(id) { return document.getElementById(id); }
  function ls(v) { try { if (v === undefined) return localStorage.getItem(LS); localStorage.setItem(LS, v); } catch (e) { return null; } }
  function norm(n) { return n === 3 || n === 4 ? n : 2; }
  function cur() { return norm(+root.getAttribute('data-lay')); }
  // 3- va 4-dizayn shrifti: ilova uslublaridagi 'Syne' / 'DM Sans' nomlari shu dizaynda Onest'ga ulanadi
  function font() {
    var st = $('l3-font'), on = cur() !== 2; if (on === !!st) return;
    if (!on) { st.remove(); return; }
    st = document.createElement('style'); st.id = 'l3-font';
    st.textContent = ['Syne', 'DM Sans'].map(function (f) { return [['latin', ''], ['cyrillic', 'unicode-range:U+0400-045F,U+0490-0491,U+2116;']].map(function (x) { return "@font-face{font-family:'" + f + "';src:url(vendor/fonts/onest-" + x[0] + "-wght-normal.woff2) format('woff2');font-weight:100 900;font-display:swap;" + x[1] + '}'; }).join(''); }).join('');
    document.head.appendChild(st);
  }
  if (!ls()) { try { var m0 = /"uiLayout":([234])/.exec(localStorage.getItem('todolist_app_state') || ''); if (m0) ls(m0[1]); } catch (e) {} }
  root.setAttribute('data-lay', String(norm(+ls())));
  // Yuklanish oynasi keyingi safar ilovaning o'z fonida chiqadi (index.html o'qiydi)
  function keepBg() { try { if (!root.classList.contains('lud-boot') && !root.classList.contains('lud-land')) localStorage.setItem('ludBg', getComputedStyle(document.body).backgroundColor); } catch (e) {} }
  window.addEventListener('pagehide', keepBg); document.addEventListener('visibilitychange', function () { if (document.hidden) keepBg(); });
  try { if (localStorage.getItem('l3Small') === '1') root.classList.add('l3-small'); } catch (e) {}
  font(); // birinchi chizishdan oldin (miltillamasin)

  // ---------- Desktop: panellarni tepaga ko'chirish (qaytarish uchun belgi qoldiriladi) ----------
  function move(el, to) {
    if (!el || !to) return;
    var m = document.createComment('l2'); el.parentNode.insertBefore(m, el);
    moved.push({ el: el, m: m }); to.appendChild(el);
  }
  // ---------- 3-dizayn ----------
  function mount3() {
    if (l3 || !document.body) return;
    var desk = root.classList.contains('layout-desktop'), side = $('ds-sidebar'), aside = $('ds-aside'), stats = document.querySelector('.wrapper > .stats');
    if (!desk || !side || !aside) return; // telefonda umumiy ko'rinish: phone.js
    l3 = []; function add(el, to, before) { to.insertBefore(el, before || null); l3.push(el); return el; }
    var plus = document.createElement('button'); plus.id = 'l3-add'; plus.type = 'button';
    plus.onclick = function (e) { openModal(e); };
    var ring = document.createElement('div'); ring.id = 'l3-ring';
    ring.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50"/><circle class="p" cx="60" cy="60" r="50" pathLength="100"/></svg><div class="n"><b></b></div>';
    add(plus, side, $('tabs-bar'));
    // O'ng panel — kartalar: profil | tanga, olmos | bugungi natija | tezkor bo'limlar | menyu
    function box(id, to) { var d = document.createElement('div'); d.id = id; to.appendChild(d); return d; }
    var me = add(document.createElement('div'), aside, aside.firstChild); me.id = 'l3-me';
    move(side.querySelector('.header-left'), me);
    move($('header-actions-right'), aside);
    var day = box('l3-day', aside); l3.push(day);
    move($('date-label'), day);
    var prog = box('l3-prog', day); prog.appendChild(ring);
    if (stats) move(stats, prog);
    move($('x-today'), aside);
    var menu = box('l3-menu', aside); l3.push(menu);
    move($('lub-cp-btn'), menu); move($('header-spin-btn'), menu); move($('header-friends-btn'), menu); move($('ds-shortcuts'), menu);
    var dn = document.createElement('button'); dn.id = 'l3-dn'; dn.type = 'button'; dn.onclick = function () { toggleTheme(); fill3(); };
    var top = document.createElement('div'), mn = document.createElement('button'); top.id = 'l3-bar'; mn.id = 'l3-min'; mn.type = 'button';
    mn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l7 7-7 7M13 5l7 7-7 7"/></svg>';
    mn.onclick = function () { small(!root.classList.contains('l3-small')); };
    top.appendChild(dn); top.appendChild(mn); me.appendChild(top);
    fill3();
  }
  // Ko'rsatkichlar qatori (2- va 4-dizayn)
  function dash() {
    var stats = document.querySelector('.wrapper > .stats'); if (!stats) return;
    var d = document.createElement('div'); d.id = 'l2-dash';
    stats.parentNode.insertBefore(d, stats); move(stats, d);
  }
  // ---------- 4-dizayn: chapda bo'limlar, tepada sarlavha va o'ng burchakda hisob ----------
  function mount4() {
    var side = $('ds-sidebar'), wrap = document.querySelector('.wrapper');
    if (l4 || !side || !wrap || !root.classList.contains('layout-desktop')) return;
    l4 = {};
    var plus = document.createElement('button'), foot = document.createElement('div'), top = document.createElement('div'), right = document.createElement('div');
    plus.id = 'l4-add'; plus.type = 'button'; plus.onclick = function (e) { openModal(e); };
    foot.id = 'l4-foot'; top.id = 'l4-top'; right.id = 'l4-right';
    top.innerHTML = '<div id="l4-h"><b></b><span></span></div>'; top.appendChild(right);
    side.insertBefore(plus, $('tabs-bar')); side.appendChild(foot); wrap.insertBefore(top, wrap.firstChild);
    l4 = { plus: plus, foot: foot, top: top };
    move($('header-friends-btn'), foot); move($('header-spin-btn'), foot); move($('ds-shortcuts'), foot);
    move($('lub-cp-btn'), right); move($('header-actions-right'), right); move(side.querySelector('.header-left'), right);
    dash(); fill4();
  }
  function fill4() {
    if (!l4) return;
    function put(el, t) { if (el && el.textContent !== t) el.textContent = t; }
    var id = root.getAttribute('data-tab') || 'tasks', a = $('tab-' + id);
    var X = { profile: L('Profil', 'Profile', 'Профиль'), spin: L('Spin', 'Spin', 'Спин'), tarix: L('Tarix', 'History', 'История') }, n = X[id] || (a ? a.textContent : '');
    // Bo'lim nomi belgisiz: menyuda belgi bor
    put(l4.top.querySelector('b'), n.replace(/^[^A-Za-z0-9\u00C0-\u024F\u0400-\u04FF]+/, '').trim());
    put(l4.top.querySelector('span'), ($('date-label') || {}).textContent || '');
    var t = L('Yangi vazifa', 'New task', 'Новая задача');
    if (l4.plus.getAttribute('data-t') !== t) { l4.plus.setAttribute('data-t', t); l4.plus.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>' + t + '</span>'; }
  }
  // O'ng panelni kichraytirish: tanlov shu qurilmada saqlanadi
  function small(on) {
    root.classList.toggle('l3-small', on);
    try { localStorage.setItem('l3Small', on ? '1' : '0'); } catch (e) {}
    fill3();
  }
  // Halqa va tugma yozuvlari (qiymatlar ilovaning o'z ko'rsatkichlaridan olinadi)
  function fill3() {
    if (!l3) return;
    var r = $('l3-ring'), p = parseInt(($('pct-label') || {}).textContent, 10) || 0;
    function put(el, t) { if (el && el.textContent !== t) el.textContent = t; }
    r.style.setProperty('--v', p); r.classList.toggle('full', p >= 100);
    put(r.querySelector('b'), p + '%');
    var a = $('l3-add'), t = L('Vazifa', 'Task', 'Задача');
    if (a.getAttribute('data-t') !== t) { a.setAttribute('data-t', t); a.setAttribute('aria-label', L('Yangi vazifa', 'New task', 'Новая задача')); a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>' + t + '</span>'; }
    var dn = $('l3-dn'), day = document.body.classList.contains('light'), dt = day ? L('Tungi rang', 'Night colours', 'Ночные цвета') : L('Kunduzgi rang', 'Day colours', 'Дневные цвета');
    var mn = $('l3-min'), sm = root.classList.contains('l3-small'), mt = sm ? L('Panelni ochish', 'Expand panel', 'Развернуть панель') : L('Panelni kichraytirish', 'Shrink panel', 'Свернуть панель');
    if (mn && mn.title !== mt) { mn.title = mt; mn.setAttribute('aria-label', mt); mn.setAttribute('aria-expanded', String(!sm)); }
    if (dn && dn.title !== dt) { dn.title = dt; dn.setAttribute('aria-label', dt); dn.textContent = day ? '🌙' : '☀️'; }
  }
  // Tepa qator sig'yaptimi: yo'q bo'lsa tugmalar ixchamlashadi, baribir sig'masa bo'limlar ikkinchi qatorga tushadi
  var fitRaf = 0;
  function fitSoon() { if (!fitRaf) fitRaf = requestAnimationFrame(function () { fitRaf = 0; fit(); }); }
  function fit() {
    root.classList.remove('l2-tight', 'l2-two');
    var tb = $('tabs-bar'); if (!bar || !tb || !bar.isConnected) return;
    function tight() {
      var x = Infinity; Array.prototype.forEach.call(bar.querySelectorAll('button, #header-coins-pill, .header-left'), function (e) { var r = e.getBoundingClientRect(); if (r.width) x = Math.min(x, r.left); });
      return tb.scrollWidth > tb.clientWidth + 1 || x < tb.getBoundingClientRect().right + 14;
    }
    if (tight()) { root.classList.add('l2-tight'); if (tight()) { root.classList.remove('l2-tight'); root.classList.add('l2-two'); } }
    revealTab();
  }
  function mount() {
    if (cur() === 3) { mount3(); return; }
    if (cur() === 4) { mount4(); return; }
    if (cur() !== 2 || bar || !root.classList.contains('layout-desktop')) return;
    var side = $('ds-sidebar'), aside = $('ds-aside');
    if (!side || !aside) return;
    bar = document.createElement('div'); bar.id = 'l2-right'; side.appendChild(bar);
    move($('lub-cp-btn'), bar);
    move($('ds-shortcuts'), bar);
    move($('header-friends-btn'), bar);
    move($('header-actions-right'), bar);
    move(side.querySelector('.header-left'), bar);
    dash();
    fit();
    if (!fit.ob) { // bo'lim qo'shilsa/olinsa, til, tanga yoki oyna o'zgarsa
      fit.ob = new MutationObserver(fitSoon); window.addEventListener('resize', fitSoon);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSoon);
      fit.ob.observe($('tabs-bar'), { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'hidden'] });
    }
    fit.ob.observe(bar, { childList: true, subtree: true, characterData: true });
  }
  function unmount() {
    if (!bar && !l3 && !l4) return;
    for (var i = moved.length - 1; i >= 0; i--) { var x = moved[i]; if (x.m.parentNode) { x.m.parentNode.insertBefore(x.el, x.m); x.m.remove(); } }
    moved = []; if (bar) bar.remove(); bar = null; root.classList.remove('l2-tight', 'l2-two');
    (l3 || []).forEach(function (x) { x.remove(); }); l3 = null;
    if (l4) [l4.plus, l4.foot, l4.top].forEach(function (x) { x.remove(); }); l4 = null;
    var d = $('l2-dash'); if (d) d.remove();
  }
  function centerLevel() {
    var p = $('all-levels-list'), c = p && p.querySelector('.cur');
    if (c) p.scrollLeft = c.offsetLeft - (p.clientWidth - c.offsetWidth) / 2;
  }
  function revealTab() {
    var tb = $('tabs-bar'), a = tb && tb.querySelector('.tab.active');
    if (a && bar) tb.scrollLeft = a.offsetLeft - (tb.clientWidth - a.offsetWidth) / 2;
  }

  // ---------- Almashtirish ----------
  function apply(n) {
    n = norm(n);
    unmount();
    root.setAttribute('data-lay', String(n));
    font();
    ls(String(n));
    mount();
    paint();
    try { window.dispatchEvent(new Event('resize')); } catch (e) {} // grafiklar yangi kenglikka moslashsin
    if (window.LUTags) LUTags.soon();
  }
  function set(n) {
    S.uiLayout = norm(n); S.layoutAsked = true;
    try { save(); } catch (e) {}
    apply(S.uiLayout);
    try { SFX.click(); } catch (e) {}
  }

  // ---------- Ko'rgazmali tanlov kartalari ----------
  function mini(n) {
    var i4 = '<i></i><i></i><i></i><i></i>';
    if (n === 3) return '<span class="l2-mini m3" aria-hidden="true"><span class="s"><i></i>' + i4 + '</span><span class="c"><span>' + i4 + '</span><span>' + i4 + '</span></span><span class="r"><i></i><i></i><i></i></span></span>';
    if (n === 4) return '<span class="l2-mini m4" aria-hidden="true"><span class="s"><i></i>' + i4 + '</span><span class="c"><span class="t"><i></i><i></i><i></i></span><span class="g">' + i4 + '</span><span class="b"><i></i><i></i></span></span></span>';
    return '<span class="l2-mini m2" aria-hidden="true"><span class="t">' + i4 + '</span><span class="g"><i class="w"></i><i></i><i></i><i></i><i></i><i></i><i></i></span></span>';
  }
  function cards(sel) {
    var N = [L('1-dizayn · Dashboard', 'Design 1 · Dashboard', 'Дизайн 1 · Дашборд'), L('2-dizayn · Sutli qahva', 'Design 2 · Latte', 'Дизайн 2 · Латте'), L('3-dizayn · Kahrabo', 'Design 3 · Amber', 'Дизайн 3 · Янтарь')],
      I = [L('Tepa menyu va keng kartalar', 'Top menu and wide cards', 'Верхнее меню и широкие карточки'), L('Bugungi natija doim ko\'rinib turadi', 'Today\'s progress always in view', 'Прогресс дня всегда на виду'), L('Chapda bo\'limlar, o\'ngda profil va tanga', 'Sections on the left, profile and coins on the right', 'Разделы слева, профиль и монеты справа')];
    return [2, 3, 4].map(function (n) {
      return '<button type="button" class="l2-pick' + (sel === n ? ' sel' : '') + '" data-l2="' + n + '" aria-pressed="' + (sel === n) + '">' + mini(n) +
        '<b>' + N[n - 2] + '</b>' +
        '<small>' + I[n - 2] + '</small></button>';
    }).join('');
  }
  function paint() {
    var body = document.querySelector('#layout-settings-card .settings-sub-body'); if (!body) return;
    var r = $('l2-root');
    if (!r) {
      r = document.createElement('div'); r.id = 'l2-root'; body.insertBefore(r, body.firstChild);
      // Dizayn tanlash Ko'rinish bo'limida birinchi va ochiq turadi — qidirib yurilmasin
      var card = $('layout-settings-card'), first = $('interface-settings-card');
      card.classList.add('open'); body.style.display = 'block';
      if (first && first.parentNode === card.parentNode) card.parentNode.insertBefore(card, first);
      r.addEventListener('click', function (e) { var b = e.target.closest('[data-l2]'); if (b) set(+b.dataset.l2); });
    }
    r.innerHTML = '<div class="l2-h">' + L('Ilova dizayni', 'App design', 'Дизайн приложения') + '</div><div class="l2-picks">' + cards(cur()) + '</div>' +
      '<div class="l2-h">' + L('Ekran o\'lchami', 'Screen size', 'Размер экрана') + '</div>';
  }

  // ---------- Yangi akkaunt: "Qaysi dizayn qulay?" ----------
  function ask() {
    if ($('l2-ask')) return;
    var before = cur(), sel = before, o = document.createElement('div');
    o.id = 'l2-ask'; o.className = 'x-ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-labelledby', 'l2-ask-t');
    o.innerHTML = '<div class="x-box l2-box"><h3 id="l2-ask-t">' + L('Qaysi dizayn qulay?', 'Which design do you prefer?', 'Какой дизайн удобнее?') + '</h3>' +
      '<p>' + L('Birini tanlang. Keyin istalgan payt Profil → Sozlamalar → Ko\'rinish bo\'limida almashtirasiz.', 'Pick one. You can switch any time in Profile → Settings → Look.', 'Выберите один. Сменить можно в любой момент: Профиль → Настройки → Вид.') + '</p>' +
      '<div class="l2-picks">' + cards(sel) + '</div><button type="button" class="x-btn l2-ok">' + L('Shu dizayn bilan davom etish', 'Continue with this design', 'Продолжить с этим дизайном') + '</button></div>';
    document.body.appendChild(o);
    requestAnimationFrame(function () { o.classList.add('open'); });
    function done() { document.removeEventListener('keydown', key, true); set(sel); o.classList.remove('open'); setTimeout(function () { o.remove(); }, 200); }
    function key(e) { if (e.key === 'Escape') { e.stopPropagation(); done(); } }
    document.addEventListener('keydown', key, true);
    o.addEventListener('click', function (e) {
      var b = e.target.closest('[data-l2]');
      if (b) { // orqa fonda darhol ko'rinadi
        sel = +b.dataset.l2; apply(sel);
        o.querySelectorAll('[data-l2]').forEach(function (x) { var on = +x.dataset.l2 === sel; x.classList.toggle('sel', on); x.setAttribute('aria-pressed', on); });
      } else if (e.target.closest('.l2-ok')) done();
    });
    var f = o.querySelector('.l2-pick.sel'); if (f) f.focus();
  }
  // Ustida boshqa oyna (so'rovnoma, qo'llanma…) turgan bo'lsa kutamiz
  function clearView() {
    var e = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
    return !document.hidden && !document.querySelector('.modal-overlay.open, .x-ov, .ws-overlay.open') && !!e && (e === document.body || e === root || !!e.closest('.wrapper'));
  }
  // Saqlangan yoki boshqa qurilmada tanlangan dizayn darhol qo'llanadi (eski dizayn bir zum ko'rinib qolmasin)
  function sync() { if (typeof S !== 'undefined' && S && S.uiLayout && norm(S.uiLayout) !== cur() && !$('l2-ask')) apply(S.uiLayout); }
  var checked = null, calm = 0, busy = false;
  function tick() {
    if (typeof S === 'undefined' || !S) return;
    if (S.cloudLinked && !window._cloudPullDone) return;
    sync();
    if (!S.cloudLinked || S.layoutAsked || S.uiLayout || busy) return;
    if (checked !== S.cloudUserId) {
      if (!window.supabase || !supabase.auth || !supabase.auth.getSession) return;
      busy = true;
      supabase.auth.getSession().then(function (r) {
        busy = false; checked = S.cloudUserId;
        var u = r && r.data && r.data.session && r.data.session.user, at = u && Date.parse(u.created_at);
        if (!at || Date.now() - at > 864e5) { if (at) { S.layoutAsked = true; save(); } } // eski akkaunt — so'ralmaydi
      }).catch(function () { busy = false; });
      return;
    }
    calm = clearView() ? calm + 1 : 0;
    if (calm >= 2) { calm = 0; ask(); }
  }

  window.LULayout2 = { sync: sync, set: set, get: cur, mount: mount, unmount: unmount, ask: ask, toggle: function () { set(cur() === 4 ? 2 : cur() + 1); } };
  function start() {
    mount(); paint();
    if (typeof luOnLang === 'function') luOnLang(paint);
    if (typeof luOnLang === 'function') { luOnLang(fill3); luOnLang(function () { setTimeout(fill4, 0); }); }
    setInterval(tick, 1500);
    // 3- va 4-dizayn: ekran turi almashsa qayta yig'iladi; ko'rsatkich o'zgarsa halqa yangilanadi
    new MutationObserver(function () { if (cur() !== 2) mount(); }).observe(root, { attributes: true, attributeFilter: ['class'] });
    var o4 = new MutationObserver(fill4); [$('tabs-bar'), $('date-label')].forEach(function (x) { if (x) o4.observe(x, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class'] }); });
    var ob = new MutationObserver(fill3), st = document.querySelector('.stats');
    [st, $('pct-label')].forEach(function (x) { if (x) ob.observe(x, { childList: true, characterData: true, subtree: true }); });
    ob.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('click', function (e) { // yon paneldagi ko'rsatkichlar oynasi Vazifalar bo'limida ochiladi
      if (l3 && e.target.closest && e.target.closest('#ds-aside .stats .stat') && (root.getAttribute('data-tab') || 'tasks') !== 'tasks') showTab('tasks');
    }, true);
    new MutationObserver(function () { revealTab(); centerLevel(); fill4(); }).observe(root, { attributes: true, attributeFilter: ['data-tab'] });
    var lp = $('all-levels-list'); if (lp) new MutationObserver(centerLevel).observe(lp, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
