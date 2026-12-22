/* ============================================================
   🎡 VAZIFA G'ILDIRAGI — "qaysi vazifadan boshlay?" deganlar uchun.
   Bugungi vazifalar, sub-tasklar (har biri alohida) va foydalanuvchi
   o'zi yozgan variantlar g'ildirakka tushadi. Natijada:
     Yopish        — bajarilmaydi, faqat KEYINGI bitta raundda tushmaydi
     Olib tashlash — bajarilmaydi, g'ildirakdan chiqadi (ro'yxatdan qaytarsa bo'ladi)
     Bajarildi / Pomodoro — odatiy yo'l bilan (toggleTask / toggleSubtask)
   Holat: S.taskWheel = { day, off:[kalit], rest:kalit, custom:[{id,t}], subs, weighted }
   Kalitlar: 't:<id>', 's:<taskId>:<subId>', 'c:<id>'.
   extras.js dan KEYIN yuklanadi; window.LUWheel orqali chaqiriladi.
   ============================================================ */
(function () {
  'use strict';

  var COLORS = ['#7C5CFC', '#2673C4', '#17806F', '#A8650A', '#C9405F', '#4A7F2E', '#9A3FB0', '#C4521F'];
  var SPIN_MS = 4600, CUSTOM_MAX = 40;

  function L(uz, en, ru) { return _cl(uz, en, ru); }
  function H(s) { return esc(s == null ? '' : String(s)); }
  function sfx(n) { try { SFX[n](); } catch (e) {} }
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  function reduced() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }

  // ---------- Holat ----------
  function st() {
    var w = S.taskWheel;
    if (!w || typeof w !== 'object' || Array.isArray(w)) w = S.taskWheel = {};
    if (!Array.isArray(w.off)) w.off = [];
    if (!Array.isArray(w.custom)) w.custom = [];
    if (w.subs === undefined) w.subs = true;
    // Yangi kun: olib tashlangan vazifalar qaytadi (o'zi yozgan variantlar holati saqlanadi)
    if (w.day !== today()) {
      w.day = today(); w.rest = null;
      w.off = w.off.filter(function (k) { return k.charAt(0) === 'c'; });
    }
    return w;
  }

  // Bugun hali bajarilmagan hamma variantlar (o'chirilganlari bilan)
  function entries() {
    var w = st(), td = today(), out = [];
    window.xTodaysOpenTasks().forEach(function (t) {
      var weight = 1 + (t.pinned || t.quad === 1 ? 1 : 0) + (t.overdueFrom ? 1 : 0);
      out.push({ key: 't:' + t.id, kind: 't', id: t.id, name: t.name, emoji: t.emoji || '', coins: taskCoinValue(t), weight: weight });
      if (!w.subs) return;
      (t.subtasks || []).forEach(function (s) {
        if (s.skipped || subtaskDoneOnDate(t.id, s.id, td) || !subtaskDueToday(s, td)) return;
        out.push({ key: 's:' + t.id + ':' + s.id, kind: 's', id: t.id, sub: s.id, name: s.name, emoji: '', parent: t.name, coins: taskCoinValue(s), weight: weight });
      });
    });
    w.custom.forEach(function (c) { out.push({ key: 'c:' + c.id, kind: 'c', id: c.id, name: c.t, emoji: '', coins: 0, weight: 1 }); });
    return out;
  }
  // Shu raundda tushishi mumkin bo'lganlar. Dam olayotgan yagona variant bo'lsa — u ham qatnashadi.
  function poolOf(list) {
    var w = st();
    var on = list.filter(function (e) { return w.off.indexOf(e.key) === -1; });
    var p = on.filter(function (e) { return e.key !== w.rest; });
    return p.length ? p : on;
  }
  function weightOf(e) { return st().weighted ? e.weight : 1; }
  function rnd() {
    try { return crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296; } catch (e) { return Math.random(); }
  }
  function pick(pool) {
    var total = pool.reduce(function (a, e) { return a + weightOf(e); }, 0), r = rnd() * total;
    for (var i = 0; i < pool.length; i++) { r -= weightOf(pool[i]); if (r < 0) return i; }
    return pool.length - 1;
  }

  // ---------- Oyna ----------
  var ov = null, ui = null;      // ui: DOM havolalari
  var segs = [];                 // chizilgan bo'laklar: {e, a0, a1} (radian, tepadan soat yo'nalishida)
  var rot = 0, raf = 0, spinning = false, result = null, lastFocus = null;

  function setOff(key, off) {
    var w = st();
    w.off = w.off.filter(function (k) { return k !== key; });
    if (off) w.off.push(key);
    if (w.rest === key) w.rest = null;
    save();
  }

  function open() {
    if (ov) return;
    st(); result = null; rot = 0; lastFocus = document.activeElement;
    ov = document.createElement('div');
    ov.className = 'x-ov tw-ov';
    ov.innerHTML = '<div class="x-box tw-box" role="dialog" aria-modal="true" aria-labelledby="tw-title" tabindex="-1">' +
      '<button type="button" class="x-close" aria-label="' + H(L('Oynani yopish', 'Close window', 'Закрыть окно')) + '">✕</button>' +
      '<h3 class="x-h" id="tw-title">🎡 ' + L('Nimadan boshlay?', 'What should I do first?', 'С чего начать?') + '</h3>' +
      '<p class="x-sub">' + L('Tanlay olmayapsizmi? Aylantiring, g\'ildirak tanlab beradi.', 'Can\'t decide? Spin and let the wheel choose.', 'Не можете выбрать? Крутите, колесо решит.') + '</p>' +
      '<div class="tw-grid"><div class="tw-left">' +
        '<div class="tw-stage"><i class="tw-pin" aria-hidden="true"></i><canvas class="tw-cv" aria-hidden="true"></canvas><i class="tw-hub" aria-hidden="true"></i></div>' +
        '<div class="tw-out" aria-live="polite"></div>' +
      '</div><div class="tw-right">' +
        '<form class="tw-add"><input class="x-in" maxlength="80" autocomplete="off" placeholder="' + H(L('O\'zingiz variant qo\'shing…', 'Add your own option…', 'Добавьте свой вариант…')) + '" aria-label="' + H(L('Yangi variant', 'New option', 'Новый вариант')) + '"><button type="submit" class="x-btn">' + L('Qo\'shish', 'Add', 'Добавить') + '</button></form>' +
        '<div class="tw-opts"></div><div class="tw-list"></div>' +
      '</div></div></div>';
    document.body.appendChild(ov);
    var q = function (s) { return ov.querySelector(s); };
    ui = { box: q('.tw-box'), stage: q('.tw-stage'), cv: q('.tw-cv'), out: q('.tw-out'), add: q('.tw-add'), inp: q('.tw-add input'), opts: q('.tw-opts'), list: q('.tw-list') };
    ov._close = close;
    q('.x-close').onclick = close;
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    ui.add.onsubmit = function (e) { e.preventDefault(); addCustom(); };
    ui.opts.addEventListener('change', onOption);
    ui.opts.addEventListener('click', onBulk);
    ui.list.addEventListener('change', function (e) {
      var k = e.target.getAttribute('data-k'); if (!k || spinning) return;
      setOff(k, !e.target.checked); sfx('click');
      if (result && result.key === k) result = null;
      draw();
    });
    ui.list.addEventListener('click', function (e) {
      var b = e.target.closest('[data-del]'); if (b && !spinning) delCustom(+b.getAttribute('data-del'));
    });
    ui.out.addEventListener('click', onOut);
    window.addEventListener('resize', paint);
    draw();
    requestAnimationFrame(function () { if (ov) { ov.classList.add('open'); ui.box.focus({ preventScroll: true }); } });
  }

  function close() {
    if (!ov) return;
    var o = ov;
    cancelAnimationFrame(raf); spinning = false; result = null; ov = ui = null;
    window.removeEventListener('resize', paint);
    o.classList.remove('open');
    setTimeout(function () { o.remove(); }, 180);
    try { if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true }); } catch (e) {}
  }

  // ---------- O'z variantlari ----------
  function addCustom() {
    if (spinning) return;
    var v = ui.inp.value.trim(), w = st();
    if (!v) { ui.inp.focus(); return; }
    if (w.custom.length >= CUSTOM_MAX) { toast(L('Ko\'pi bilan ' + CUSTOM_MAX + ' ta variant', 'Up to ' + CUSTOM_MAX + ' options', 'Не более ' + CUSTOM_MAX + ' вариантов')); return; }
    var id = Date.now();
    while (w.custom.some(function (c) { return c.id === id; })) id++;
    w.custom.push({ id: id, t: v });
    save(); sfx('click');
    ui.inp.value = ''; ui.inp.focus();
    draw();
  }
  function delCustom(id) {
    var w = st();
    w.custom = w.custom.filter(function (c) { return c.id !== id; });
    if (result && result.key === 'c:' + id) result = null;
    setOff('c:' + id, false); sfx('delete');
    draw();
  }

  function onOption(e) {
    var o = e.target.getAttribute('data-o'); if (!o || spinning) return;
    st()[o] = e.target.checked; save(); sfx('click');
    if (o === 'subs' && result && result.kind === 's') result = null;
    draw();
  }
  function onBulk(e) {
    var b = e.target.closest('[data-all]'); if (!b || spinning) return;
    var w = st(), keys = entries().map(function (x) { return x.key; });
    w.off = w.off.filter(function (k) { return keys.indexOf(k) === -1; });
    if (b.getAttribute('data-all') === '0') w.off = w.off.concat(keys);
    w.rest = null; result = null; save(); sfx('click');
    draw();
  }

  // ---------- Chizish ----------
  function draw() {
    if (!ov || spinning) return;
    var list = entries();
    // Natija boshqa joyda bajarilgan/o'chirilgan bo'lsa — kartani yopamiz
    if (result && !list.some(function (e) { return e.key === result.key; })) result = null;
    drawOpts(list); drawList(list);
    if (!result) layout(poolOf(list)); // natija ko'rinib turganda g'ildirak to'xtagan holatida qoladi
    paint(); drawOut();
  }

  function drawOpts(list) {
    var w = st(), on = list.filter(function (e) { return w.off.indexOf(e.key) === -1; }).length;
    function chk(k, txt) { return '<label class="tw-opt"><input type="checkbox" data-o="' + k + '"' + (w[k] ? ' checked' : '') + '><span>' + txt + '</span></label>'; }
    ui.opts.innerHTML = chk('subs', L('Sub-tasklarni ham alohida qo\'shish', 'Include sub-tasks as separate options', 'Добавлять подзадачи отдельно')) +
      chk('weighted', L('Muhim va kechikkanlarga ko\'proq imkon', 'Favour important and overdue tasks', 'Больше шансов важным и просроченным')) +
      (list.length ? '<div class="tw-bulk"><b>' + L('G\'ildirakda', 'On the wheel', 'На колесе') + ': ' + on + '/' + list.length + '</b><span><button type="button" data-all="1">' + L('Hammasi', 'All', 'Все') + '</button><button type="button" data-all="0">' + L('Hech biri', 'None', 'Ни одного') + '</button></span></div>' : '');
  }

  function rowHtml(e) {
    var w = st(), off = w.off.indexOf(e.key) !== -1, rest = !off && w.rest === e.key;
    return '<div class="tw-row tw-' + e.kind + (off ? ' off' : '') + '"><label><input type="checkbox" data-k="' + e.key + '"' + (off ? '' : ' checked') + '>' +
      '<span class="tw-nm">' + (e.emoji ? H(e.emoji) + ' ' : '') + H(e.name) + (rest ? '<small>' + L('Keyingi raundda tushmaydi', 'Skipped next round', 'Пропустит следующий раунд') + '</small>' : '') + '</span></label>' +
      (e.kind === 'c' ? '<button type="button" class="tw-del" data-del="' + e.id + '" aria-label="' + H(L('Butunlay o\'chirish', 'Delete', 'Удалить') + ': ' + e.name) + '">🗑</button>' : '') + '</div>';
  }
  function drawList(list) {
    var act = document.activeElement, fk = act && ui.list.contains(act) ? act.getAttribute('data-k') : null, top = ui.list.scrollTop;
    var mine = list.filter(function (e) { return e.kind === 'c'; }), tasks = list.filter(function (e) { return e.kind !== 'c'; });
    ui.list.innerHTML = (mine.length ? '<div class="tw-gt">' + L('O\'zim qo\'shganlar', 'My options', 'Мои варианты') + '</div>' + mine.map(rowHtml).join('') : '') +
      (tasks.length ? '<div class="tw-gt">' + L('Bugungi vazifalar', 'Today\'s tasks', 'Задачи на сегодня') + '</div>' + tasks.map(rowHtml).join('') : '');
    ui.list.scrollTop = top;
    if (fk) { var n = ui.list.querySelector('[data-k="' + fk + '"]'); if (n) n.focus({ preventScroll: true }); }
  }

  function drawOut() {
    if (spinning) return;
    var h = '';
    if (result) {
      h = '<div class="tw-res"><div class="tw-res-n">' + (result.emoji ? H(result.emoji) + ' ' : '') + H(result.name) + '</div>' +
        (result.parent ? '<div class="tw-res-s">' + L('Vazifa', 'Task', 'Задача') + ': ' + H(result.parent) + '</div>' : '') +
        (result.coins ? '<div class="tw-res-s">+' + result.coins + ' 🪙</div>' : '') +
        '<div class="tw-btns"><button type="button" class="x-btn" data-a="focus">🍅 ' + L('Boshlash', 'Start', 'Начать') + '</button><button type="button" class="x-btn ghost" data-a="done">✅ ' + L('Bajarildi', 'Done', 'Выполнено') + '</button></div>' +
        '<div class="tw-btns"><button type="button" class="x-btn ghost" data-a="close">' + L('Yopish', 'Close', 'Закрыть') + '</button><button type="button" class="x-btn ghost tw-rm" data-a="remove">' + L('Olib tashlash', 'Remove', 'Убрать') + '</button></div>' +
        '<p class="tw-hint">' + L('Yopish: keyingi raundda tushmaydi. Olib tashlash: g\'ildirakdan chiqadi, lekin bajarilgan bo\'lmaydi.', 'Close: skipped next round. Remove: leaves the wheel but is not marked done.', 'Закрыть: не выпадет в следующем раунде. Убрать: уйдёт с колеса, но не будет выполнено.') + '</p></div>';
    } else if (segs.length) {
      h = '<button type="button" class="x-btn tw-spin" data-a="spin">' + L('Aylantirish', 'Spin', 'Крутить') + '</button>';
    } else {
      h = '<p class="x-empty">' + (entries().length ? L('Hammasi olib tashlangan. Ro\'yxatdan kamida bittasini belgilang.', 'Everything is off the wheel. Tick at least one option.', 'Всё убрано. Отметьте хотя бы один вариант.')
        : L('Bugun bajarilmagan vazifa yo\'q. O\'zingiz variant qo\'shib aylantirishingiz mumkin.', 'No open tasks today. Add your own options to spin.', 'На сегодня задач нет. Добавьте свои варианты и крутите.')) + '</p>';
    }
    ui.out.innerHTML = h;
  }

  function layout(pool) {
    var total = pool.reduce(function (a, e) { return a + weightOf(e); }, 0), a = 0;
    segs = pool.map(function (e, i) {
      var w = weightOf(e) / total * Math.PI * 2, c = i % COLORS.length;
      if (i && i === pool.length - 1 && c === 0) c = 3; // oxirgi va birinchi bo'lak bir xil rangda yonma-yon turmasin
      var s = { e: e, a0: a, a1: a + w, c: COLORS[c] }; a += w; return s;
    });
  }

  function paint() {
    if (!ui) return;
    var cv = ui.cv, size = ui.stage.clientWidth, dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    if (!size) return;
    cv.width = cv.height = Math.round(size * dpr);
    var g = cv.getContext('2d'), R = size / 2;
    g.scale(dpr, dpr); g.translate(R, R);
    if (!segs.length) { g.beginPath(); g.arc(0, 0, R - 2, 0, Math.PI * 2); g.fillStyle = 'rgba(128,128,150,.18)'; g.fill(); }
    segs.forEach(function (s) {
      var span = s.a1 - s.a0;
      g.beginPath(); if (segs.length > 1) g.moveTo(0, 0);
      g.arc(0, 0, R - 2, s.a0 - Math.PI / 2, s.a1 - Math.PI / 2); g.closePath();
      g.fillStyle = s.c; g.fill();
      if (segs.length > 1) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.stroke(); }
      var fs = Math.min(14, span * R * 0.62);
      if (fs < 7) return; // juda tor bo'lakka nom sig'maydi — nomi pastda ko'rinadi
      // Nom markazga yaqinlashganda qo'shni bo'lakka chiqib ketmasin
      var inner = Math.max(24, span < Math.PI ? fs * 0.5 / Math.tan(span / 2) : 0) + 4;
      g.save();
      g.rotate((s.a0 + s.a1) / 2 - Math.PI / 2);
      g.font = '600 ' + fs + "px 'DM Sans', sans-serif"; g.fillStyle = '#fff'; g.textAlign = 'right'; g.textBaseline = 'middle';
      g.fillText(fit(g, (s.e.emoji ? s.e.emoji + ' ' : '') + s.e.name, R - 14 - inner), R - 14, 0);
      g.restore();
    });
    turn();
  }
  function fit(g, txt, max) {
    if (g.measureText(txt).width <= max) return txt;
    var ch = Array.from(txt);
    while (ch.length > 1 && g.measureText(ch.join('') + '…').width > max) ch.pop();
    return ch.join('').trim() + '…';
  }
  function turn() { ui.cv.style.transform = 'rotate(' + rot + 'rad)'; }
  function segAt(r) {
    var T = Math.PI * 2, a = ((-r % T) + T) % T;
    for (var i = 0; i < segs.length; i++) if (a < segs[i].a1) return i;
    return segs.length - 1;
  }

  // ---------- Aylantirish ----------
  function spin() {
    if (spinning || !ov) return;
    result = null;
    layout(poolOf(entries()));
    if (!segs.length) { draw(); return; }
    paint();
    var win = segs[pick(segs.map(function (s) { return s.e; }))], T = Math.PI * 2;
    var stop = win.a0 + (win.a1 - win.a0) * (0.15 + rnd() * 0.7);
    var from = ((rot % T) + T) % T, to = T * 7 - stop, t0 = null, last = -1;
    spinning = true;
    ui.box.classList.add('tw-busy');
    ui.box.querySelectorAll('.tw-right input, .tw-right button').forEach(function (n) { n.disabled = true; });
    ui.out.innerHTML = '<div class="tw-now" aria-hidden="true"></div>';
    var now = ui.out.firstChild;
    try { ui.box.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
    var ms = reduced() ? 1 : SPIN_MS;
    function frame(ts) {
      if (!ov || !spinning) return;
      if (t0 === null) t0 = ts;
      var p = Math.min((ts - t0) / ms, 1);
      rot = from + (to - from) * (1 - Math.pow(1 - p, 4)); turn();
      var i = segAt(rot);
      if (i !== last) { last = i; now.textContent = segs[i].e.name; if (p < 1) sfx('spinTick'); }
      if (p < 1) raf = requestAnimationFrame(frame); else land(win.e);
    }
    raf = requestAnimationFrame(frame);
  }
  function land(e) {
    spinning = false;
    ui.box.classList.remove('tw-busy');
    ui.box.querySelectorAll('.tw-right input, .tw-right button').forEach(function (n) { n.disabled = false; });
    result = e;
    // Oldingi "dam" shu raundda ishlatildi; endi shu variant keyingi raundda dam oladi
    st().rest = e.key; save();
    sfx('spinWin'); buzz(30);
    draw();
    var b = ui.out.querySelector('[data-a="focus"]'); if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }); }
  }

  // ---------- Natija tugmalari ----------
  function onOut(ev) {
    var b = ev.target.closest('[data-a]'); if (!b || spinning) return;
    var a = b.getAttribute('data-a'), r = result;
    if (a === 'spin') { spin(); return; }
    if (!r) return;
    if (a === 'close') { result = null; sfx('click'); draw(); focusSpin(); return; }
    if (a === 'remove') {
      result = null; setOff(r.key, true); sfx('delete'); draw(); focusSpin();
      showUndoToast('🎡 ' + L('G\'ildirakdan olindi', 'Removed from the wheel', 'Убрано с колеса') + ': ' + r.name, function () { setOff(r.key, false); draw(); });
      return;
    }
    if (a === 'focus') {
      close();
      if (r.kind === 'c') window.pomoOpenModal(); else window.pomoOpenForTask(r.id);
      return;
    }
    if (a === 'done') {
      // Shu orada boshqa tab/qurilmada bajarilgan bo'lsa — belgini qaytarib yubormaymiz
      if (!entries().some(function (e) { return e.key === r.key; })) { draw(); return; }
      if (r.kind === 'c') { delCustom(r.id); sfx('taskCheck'); confetti(); focusSpin(); }
      else if (r.kind === 's') toggleSubtask(r.id, r.sub);
      else toggleTask(r.id); // sub-tasklari bo'lsa o'zi so'raydi; render() → LUWheel.refresh()
    }
  }
  function focusSpin() { var b = ui && ui.out.querySelector('[data-a="spin"]'); if (b) b.focus({ preventScroll: true }); }

  window.LUWheel = { open: open, close: close, refresh: draw };
})();
