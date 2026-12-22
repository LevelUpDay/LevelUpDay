// 🧭 IKKINCHI DIZAYN ("Dashboard") — html[data-lay="2"]
// Dizayn 1 (klassik): chapda sidebar, o'ngda panel, ro'yxatlar.
// Dizayn 2: tepada navigatsiya paneli, bo'limlar keng kartalar va grid ko'rinishida; telefonda — suzuvchi pastki menyu.
// Ko'rinish layout2.css da; bu yerda faqat: tanlovni saqlash, desktop panellarni tepaga ko'chirish,
// Sozlamalardagi almashtirgich va yangi akkaunt uchun "qaysi dizayn qulay?" oynasi.
(function () {
  'use strict';
  var LS = 'uiLayout2', root = document.documentElement, moved = [], bar = null;
  function L(uz, en, ru) { try { return _cl(uz, en, ru); } catch (e) { return en; } }
  function $(id) { return document.getElementById(id); }
  function ls(v) { try { if (v === undefined) return localStorage.getItem(LS); localStorage.setItem(LS, v); } catch (e) { return null; } }
  function cur() { return root.getAttribute('data-lay') === '2' ? 2 : 1; }
  if (ls() === '2') root.setAttribute('data-lay', '2'); // birinchi chizishdan oldin (miltillamasin)

  // ---------- Desktop: panellarni tepaga ko'chirish (qaytarish uchun belgi qoldiriladi) ----------
  function move(el, to) {
    if (!el || !to) return;
    var m = document.createComment('l2'); el.parentNode.insertBefore(m, el);
    moved.push({ el: el, m: m }); to.appendChild(el);
  }
  function mount() {
    if (cur() !== 2 || bar || !root.classList.contains('layout-desktop')) return;
    var side = $('ds-sidebar'), aside = $('ds-aside'), stats = document.querySelector('.wrapper > .stats');
    if (!side || !aside) return;
    bar = document.createElement('div'); bar.id = 'l2-right'; side.appendChild(bar);
    move($('lub-cp-btn'), bar);
    move($('ds-shortcuts'), bar);
    move($('header-friends-btn'), bar);
    move($('header-actions-right'), bar);
    move(side.querySelector('.header-left'), bar);
    if (stats) {
      var dash = document.createElement('div'); dash.id = 'l2-dash';
      stats.parentNode.insertBefore(dash, stats);
      move(stats, dash);
    }
    revealTab();
  }
  function unmount() {
    if (!bar) return;
    for (var i = moved.length - 1; i >= 0; i--) { var x = moved[i]; if (x.m.parentNode) { x.m.parentNode.insertBefore(x.el, x.m); x.m.remove(); } }
    moved = []; bar.remove(); bar = null;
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
    n = n === 2 ? 2 : 1;
    if (n === 2) root.setAttribute('data-lay', '2'); else root.removeAttribute('data-lay');
    ls(String(n));
    if (n === 2) mount(); else unmount();
    paint();
    try { window.dispatchEvent(new Event('resize')); } catch (e) {} // grafiklar yangi kenglikka moslashsin
    if (window.LUTags) LUTags.soon();
  }
  function set(n) {
    S.uiLayout = n === 2 ? 2 : 1; S.layoutAsked = true;
    try { save(); } catch (e) {}
    apply(S.uiLayout);
    try { SFX.click(); } catch (e) {}
  }

  // ---------- Ko'rgazmali tanlov kartalari ----------
  function mini(n) {
    var i4 = '<i></i><i></i><i></i><i></i>';
    return n === 1
      ? '<span class="l2-mini m1" aria-hidden="true"><span class="s">' + i4 + '</span><span class="c">' + i4 + '<i></i></span><span class="r"><i></i><i></i></span></span>'
      : '<span class="l2-mini m2" aria-hidden="true"><span class="t">' + i4 + '</span><span class="g"><i class="w"></i><i></i><i></i><i></i><i></i><i></i><i></i></span></span>';
  }
  function cards(sel) {
    return [1, 2].map(function (n) {
      return '<button type="button" class="l2-pick' + (sel === n ? ' sel' : '') + '" data-l2="' + n + '" aria-pressed="' + (sel === n) + '">' + mini(n) +
        '<b>' + (n === 1 ? L('1-dizayn · Klassik', 'Design 1 · Classic', 'Дизайн 1 · Классический') : L('2-dizayn · Dashboard', 'Design 2 · Dashboard', 'Дизайн 2 · Дашборд')) + '</b>' +
        '<small>' + (n === 1 ? L('Yon menyu va ro\'yxatlar', 'Side menu and lists', 'Боковое меню и списки') : L('Tepa menyu va keng kartalar', 'Top menu and wide cards', 'Верхнее меню и широкие карточки')) + '</small></button>';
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
  var checked = null, calm = 0, busy = false;
  function tick() {
    if (typeof S === 'undefined' || !S) return;
    if (S.cloudLinked && !window._cloudPullDone) return;
    if ((S.uiLayout === 1 || S.uiLayout === 2) && S.uiLayout !== cur() && !$('l2-ask')) apply(S.uiLayout); // boshqa qurilmada tanlangan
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

  window.LULayout2 = { set: set, get: cur, mount: mount, unmount: unmount, ask: ask, toggle: function () { set(cur() === 2 ? 1 : 2); } };
  function start() {
    mount(); paint();
    if (typeof luOnLang === 'function') luOnLang(paint);
    setInterval(tick, 1500);
    new MutationObserver(function () { revealTab(); centerLevel(); }).observe(root, { attributes: true, attributeFilter: ['data-tab'] });
    var lp = $('all-levels-list'); if (lp) new MutationObserver(centerLevel).observe(lp, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
