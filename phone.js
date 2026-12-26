// 📱 TELEFON KO'RINISHI (html.layout-mobile) — hamma dizaynda bir xil tuzilish, ranglar tanlangan dizayndan (phone.css).
//  • tepada bitta ixcham qator; "Bugun" kartasi; qidiruv 🔍 tugmasi ortida — vazifalar ekran tepasidan boshlanadi
//  • pastda o'rtada katta "+": Maqsadlarda yangi maqsad, Mukofotlarda yangi mukofot, qolganida yangi vazifa
//  • vazifani o'ngga surish — bajarildi, chapga surish yoki ustiga bosish — amallar
//  • yangi vazifa oynasida faqat keraklisi; qolgani "Qo'shimcha" ostida
(function () {
  'use strict';
  var root = document.documentElement, ui = null, LSH = 'phSwipeHint';
  function L(uz, en, ru) { try { return _cl(uz, en, ru); } catch (e) { return en; } }
  function $(id) { return document.getElementById(id); }
  function on() { return root.classList.contains('layout-mobile'); }
  function put(el, t) { if (el && el.textContent !== t) el.textContent = t; }
  function btn(id, html, fn) { var b = document.createElement('button'); b.type = 'button'; b.id = id; b.innerHTML = html; b.onclick = fn; return b; }
  function seen(v) { try { if (v) localStorage.setItem(LSH, '1'); return localStorage.getItem(LSH) === '1'; } catch (e) { return true; } }

  function mount() {
    if (ui || !on()) return;
    var stats = document.querySelector('.wrapper > .stats'), cat = $('task-cat-bar'); if (!stats || !cat) return;
    ui = {};
    // "Bugun" kartasi
    var c = ui.card = document.createElement('div'); c.id = 'ph-today';
    c.innerHTML = '<button type="button" id="ph-main"><span id="ph-ring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18"/><circle class="p" cx="22" cy="22" r="18" pathLength="100"/></svg><b></b></span><span class="t"><b></b><small></small></span></button><button type="button" id="ph-streak"><span aria-hidden="true">🔥</span><b></b></button>';
    c.querySelector('#ph-main').onclick = function () { toggleDonePanel(); };
    c.querySelector('#ph-streak').onclick = function () { toggleMilestones(); };
    stats.parentNode.insertBefore(c, stats);
    // Qidiruv tugmasi + bo'limlar bitta qatorda
    var row = ui.row = document.createElement('div'); row.id = 'ph-row';
    ui.mark = document.createComment('ph'); cat.parentNode.insertBefore(ui.mark, cat); cat.parentNode.insertBefore(row, cat);
    ui.find = btn('ph-find', '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg>', function () { find(!root.classList.contains('ph-find')); });
    row.appendChild(ui.find); row.appendChild(cat);
    // Surish haqida bir martalik izoh
    if (!seen()) {
      ui.hint = document.createElement('div'); ui.hint.id = 'ph-hint';
      ui.hint.innerHTML = '<span></span>'; ui.hint.appendChild(btn('ph-hint-x', '✕', function () { seen(1); hintOff(); }));
      row.parentNode.insertBefore(ui.hint, row.nextSibling);
    }
    ui.add = btn('ph-add', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>', function (e) {
      var t = root.getAttribute('data-tab');
      if (t === 'goals') openGoalModal(); else if (t === 'rewards') openAddRewardForm(); else openModal(e);
    });
    document.body.appendChild(ui.add);
    // Yangi vazifa oynasi: "Qo'shimcha"
    var acts = document.querySelector('#modal-box .modal-actions');
    if (acts) { ui.more = btn('ph-more', '', function () { $('modal-box').classList.add('ph-all'); }); acts.parentNode.insertBefore(ui.more, acts); }
    fill();
  }
  function unmount() {
    if (!ui) return;
    if (ui.mark.parentNode) { ui.mark.parentNode.insertBefore($('task-cat-bar'), ui.mark); ui.mark.remove(); }
    ['card', 'row', 'hint', 'add', 'more'].forEach(function (k) { if (ui[k]) ui[k].remove(); });
    root.classList.remove('ph-find'); ui = null;
  }
  function hintOff() { if (ui && ui.hint) { ui.hint.remove(); ui.hint = null; } }
  function find(v) {
    var i = $('task-search'); root.classList.toggle('ph-find', v); ui.find.setAttribute('aria-expanded', String(v));
    if (v) i.focus(); else if (i.value) { i.value = ''; renderTaskList(); }
  }
  function fill() {
    if (!ui) return;
    var v = document.querySelectorAll('.wrapper > .stats .stat-val'), num = function (i) { return v[i] ? parseInt(v[i].textContent, 10) || 0 : 0; };
    var p = parseInt(($('pct-label') || {}).textContent, 10) || 0, d = num(0), all = num(1), left = Math.max(0, all - d), q = function (s) { return ui.card.querySelector(s); };
    q('#ph-ring').style.setProperty('--v', p); put(q('#ph-ring b'), p + '%');
    put(q('.t b'), !all ? L('Bugun vazifa yo\'q', 'Nothing for today', 'На сегодня задач нет') : !left ? L('Hammasi bajarildi 🎉', 'All done 🎉', 'Всё готово 🎉') : L(left + ' ta vazifa qoldi', left + (left === 1 ? ' task left' : ' tasks left'), 'Осталось задач: ' + left));
    put(q('.t small'), (($('date-label') || {}).textContent || '').replace(/\s*\d{4}\s*$/, '') + (all ? ' · ' + d + '/' + all : ''));
    put(q('#ph-streak b'), String(num(2)));
    q('#ph-streak').setAttribute('aria-label', 'Streak: ' + num(2));
    var tab = root.getAttribute('data-tab');
    ui.add.setAttribute('aria-label', tab === 'goals' ? L('Yangi maqsad', 'New goal', 'Новая цель') : tab === 'rewards' ? L('Yangi mukofot', 'New reward', 'Новая награда') : L('Yangi vazifa', 'New task', 'Новая задача'));
    ui.find.setAttribute('aria-label', L('Qidiruv va filtr', 'Search and filters', 'Поиск и фильтры'));
    if (ui.more) put(ui.more, L('Qo\'shimcha: emoji, vaqt, rang, izoh', 'More: emoji, time, colour, note', 'Ещё: эмодзи, время, цвет, заметка'));
    if (ui.hint) put(ui.hint.firstChild, L('O\'ngga suring: bajarildi. Chapga suring: amallar.', 'Swipe right: done. Swipe left: actions.', 'Вправо: готово. Влево: действия.'));
  }

  // ---------- Surish ----------
  var g = null, swiped = 0, SKIP = 'input, textarea, select, a, .subtask-wrap, .bulk-mode, .future-readonly, .dv-card';
  function start(e) {
    g = null; if (!on() || e.touches.length !== 1) return;
    var c = e.target.closest && e.target.closest('#view-tasks .task-card'), t = e.touches[0];
    if (!c || e.target.closest(SKIP) || t.clientX < 24 || t.clientX > innerWidth - 24) return; // chetdan surish — brauzerning "orqaga"si
    g = { c: c, x: t.clientX, y: t.clientY, dx: 0, lock: false, can: !c.classList.contains('done') && !c.classList.contains('skipped') };
  }
  function move(e) {
    if (!g) return;
    if (e.touches.length !== 1 || g.c.classList.contains('dragging')) { end(true); return; }
    var t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
    if (!g.lock) {
      if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) { g = null; return; } // sahifa aylantirilyapti
      if (Math.abs(dx) < 14 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      g.lock = true; g.c.classList.add('ph-sw');
    }
    if (e.cancelable) e.preventDefault();
    if (dx > 0 && !g.can) dx = 0;
    g.dx = Math.max(-120, Math.min(120, dx));
    g.c.style.setProperty('--dx', g.dx + 'px');
    g.c.classList.toggle('ph-hit', Math.abs(g.dx) >= 80);
  }
  function end(cancel) {
    var x = g; g = null; if (!x || !x.lock) return;
    swiped = Date.now(); x.c.classList.remove('ph-sw', 'ph-hit'); x.c.style.removeProperty('--dx');
    if (cancel === true || Math.abs(x.dx) < 80) return;
    seen(1); hintOff();
    var b = x.c.querySelector(x.dx > 0 ? '.check-btn' : '.tk-more'); if (b) { swiped = 0; b.click(); }
  }
  document.addEventListener('touchstart', start, { passive: true });
  document.addEventListener('touchmove', move, { passive: false });
  document.addEventListener('touchend', function () { end(); });
  document.addEventListener('touchcancel', function () { end(true); });
  document.addEventListener('click', function (e) {
    if (!on() || !e.target.closest) return;
    var c = e.target.closest('#view-tasks .task-card'); if (!c) return;
    if (Date.now() - swiped < 350) { e.preventDefault(); e.stopPropagation(); return; }
    if (c.classList.contains('bulk-mode') || c.classList.contains('dv-card') || !e.target.closest('.task-info') || e.target.closest('button, a, input, label, img, [onclick]')) return;
    var b = c.querySelector('.tk-more'); if (b) b.click(); // kartaning istalgan joyi — amallar
  }, true);

  function init() {
    mount();
    new MutationObserver(function () { if (on()) { mount(); fill(); } else unmount(); }).observe(root, { attributes: true, attributeFilter: ['class', 'data-tab'] });
    var ob = new MutationObserver(fill);
    [document.querySelector('.stats'), $('pct-label'), $('date-label')].forEach(function (x) { if (x) ob.observe(x, { childList: true, characterData: true, subtree: true }); });
    if (typeof luOnLang === 'function') luOnLang(function () { setTimeout(fill, 0); });
    var ov = $('modal-overlay'), was = false;
    if (ov) new MutationObserver(function () { // tahrirlashda hammasi ochiq, yangi vazifada ixcham
      var o = ov.classList.contains('open'); if (o && !was) $('modal-box').classList.toggle('ph-all', !!_editingTaskId); was = o;
    }).observe(ov, { attributes: true, attributeFilter: ['class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 0); }); else setTimeout(init, 0);
})();
