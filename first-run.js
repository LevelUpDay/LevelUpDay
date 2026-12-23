// 👋 BIRINCHI KIRISH — yangi foydalanuvchiga bitta savol: "Nimaga keldingiz?" Tanlasa, mos tayyor reja (task-plus.js PLANS) namuna vazifalar o'rniga qo'yiladi.
// Belgi: S.firstAsk = 1 (script.js → loadUserDataAndInit, faqat yangi foydalanuvchida). Javob berilsa yoki yopilsa — o'chadi, qayta so'ralmaydi.
(function () {
  'use strict';
  function L(uz, en, ru) { try { return _cl(uz, en, ru); } catch (e) { return en; } }
  var IDS = ['ielts', 'sat', 'school', 'sport', 'phone', 'sleep'], NM = {
    ielts: ['IELTS', 'IELTS', 'IELTS'], sat: ['SAT', 'SAT', 'SAT'], school: ['Maktab, dars', 'School', 'Школа, уроки'], sport: ['Sport', 'Sport', 'Спорт'],
    phone: ['Telefonni kamaytirish', 'Less phone time', 'Меньше телефона'], sleep: ['Yaxshi uyqu', 'Better sleep', 'Хороший сон']
  };
  var ov = null;
  function finish() { delete S.firstAsk; try { save(); } catch (e) {} if (ov) { var o = ov; ov = null; o._close(); } }
  function choose(id) {
    var p = LUPlus.PLANS.filter(function (x) { return x.id === id; })[0]; if (!p) return finish();
    // Tegilmagan namunalar o'rniga — tanlangan reja; foydalanuvchi o'zi yozgan yoki bajargan narsa qoladi
    S.tasks = (S.tasks || []).filter(function (t) { return !(t && t.sample && !t.done); });
    S.goals = (S.goals || []).filter(function (g) { return !(g && g.sample && !Object.keys(g.daysChecked || {}).length); });
    p.t.forEach(function (x) { S.tasks.push(LUPlus.planTask(x)); });
    if (p.goal) S.goals.push({ id: newLudId(), name: L.apply(null, p.n), desc: L.apply(null, p.d), duration: p.goal, emoji: p.e, startDate: today(), endDate: addDays(today(), p.goal - 1), done: false, daysChecked: {}, daysCoinsGiven: {}, coins: 1 });
    try { ensureFullTaskOrder(); } catch (e) {}
    finish(); render(); try { SFX.click(); } catch (e) {}
    var n = p.t.length;
    toast(p.e + ' ' + L(n + ' ta vazifa qo\'shildi. Birinchisini bajarib, belgilang', n + ' tasks added. Do the first one and tick it off', 'Добавлено задач: ' + n + '. Выполните первую и отметьте'));
  }
  function show() {
    ov = LUAccount.modal('<h3 class="acc-h">' + L('Nimaga keldingiz?', 'What brings you here?', 'С чем вы пришли?') + '</h3><p class="acc-p">' +
      L('Birini tanlang, tayyor reja darhol qo\'shiladi. Keyin o\'zgartirsa bo\'ladi.', 'Pick one and a ready plan is added right away. You can change it later.', 'Выберите, и готовый план сразу добавится. Потом его можно изменить.') + '</p><div class="fr-list">' +
      IDS.map(function (id) { var p = LUPlus.PLANS.filter(function (x) { return x.id === id; })[0]; return p ? '<button type="button" data-p="' + id + '"><span aria-hidden="true">' + p.e + '</span><b>' + L.apply(null, NM[id]) + '</b></button>' : ''; }).join('') +
      '</div><button type="button" class="x-btn ghost fr-skip">' + L('O\'zim boshlayman', 'I\'ll start on my own', 'Начну сам') + '</button>', 'fr-box');
    ov.classList.add('fr-ov');
    ov.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { choose(b.dataset.p); }; });
    ov.querySelector('.fr-skip').onclick = finish;
    var f = ov.querySelector('[data-p]'); if (f) f.focus();
  }
  var BUSY = '.modal-overlay.open, .x-ov, .x-focus, #welcome-survey-modal, .acc-loading, #onboarding-overlay:not([style*="none"])';
  setInterval(function () {
    if (ov) { if (!ov.isConnected || !ov.classList.contains('open') && ov._seen) { ov = null; if (S.firstAsk) finish(); } else if (ov.classList.contains('open')) ov._seen = 1; return; }
    if (!window._appBooted || !window.S || !S.firstAsk || !window.LUPlus || !window.LUAccount) return;
    if (S.cloudLinked && !window._cloudPullDone) return;
    // Eski akkaunt yoki haqiqiy vazifasi bor (o'zi yozdi) — savol kerak emas
    if ((S.cloudLinked && (S.xp || 0) > 0) || (S.tasks || []).some(function (t) { return t && !t.sample; })) { delete S.firstAsk; save(); return; }
    var c = document.documentElement.classList;
    if (c.contains('lud-land') || c.contains('lud-boot') || c.contains('lud-pending') || document.querySelector(BUSY) || (window.ludPopupBusy && ludPopupBusy())) return;
    show();
  }, 700);
})();

// 🧭 BIRINCHI 3 KUN — yangi foydalanuvchi uchun yo'l: har kuni bitta kichik qadam, Vazifalar tepasidagi bitta kartada.
// Holat: S.path3 = { k: tugagan qadamlar, d: oxirgi qadam tugagan kun, ids: 2-qadam boshida bor vazifalar, rw: 3-qadam boshidagi mukofotlar soni }. Tugasa yoki yopilsa — o'chadi.
// Kun o'tkazib yuborilsa hech narsa yo'qolmaydi: keyingi qadam foydalanuvchi qaytganda davom etadi.
(function () {
  'use strict';
  function L(uz, en, ru) { try { return _cl(uz, en, ru); } catch (e) { return en; } }
  function doneToday() { return (S.tasks || []).filter(function (t) { return t && (t.doneDate === today() || (t.repeat === 'once' && t.done && t.doneAt && String(t.doneAt).slice(0, 10) === today())); }); }
  function claims() { var c = S.rewardClaims || {}, n = 0; Object.keys(c).forEach(function (k) { n += Number(c[k]) || 0; }); return n; }
  var STEPS = [
    { need: 3, n: function () { return doneToday().length; }, t: function () { return L('3 ta vazifani bajaring', 'Finish 3 tasks', 'Выполните 3 задачи'); },
      d: function () { return L('Vazifa yonidagi katakni bosing. Har biri uchun tanga olasiz.', 'Tap the box next to a task. Each one earns coins.', 'Нажмите на квадрат рядом с задачей. За каждую даются монеты.'); } },
    { need: 1, n: function (p) { return doneToday().filter(function (t) { return (p.ids || []).indexOf(t.id) === -1; }).length; }, t: function () { return L('O\'zingizga bitta vazifa qo\'shib, bajaring', 'Add a task of your own and finish it', 'Добавьте свою задачу и выполните её'); },
      d: function () { return L('Bugun albatta qilmoqchi bo\'lgan ishingizni yozing.', 'Write down one thing you really want to get done today.', 'Запишите одно дело, которое точно хотите сделать сегодня.'); }, b: function () { return L('Vazifa qo\'shish', 'Add a task', 'Добавить задачу'); }, go: function () { openModal(); } },
    { need: 1, n: function (p) { return claims() - (p.rw || 0); }, t: function () { return L('Birinchi mukofotingizni oling', 'Claim your first reward', 'Получите первую награду'); },
      d: function () { return L('Tanga shu uchun yig\'iladi: o\'zingizga yoqqan narsaga almashtiring.', 'This is what coins are for: swap them for something you enjoy.', 'Для этого и нужны монеты: обменяйте их на то, что вам нравится.'); }, b: function () { return L('Mukofotlarni ochish', 'Open rewards', 'Открыть награды'); }, go: function () { showTab('rewards'); } }
  ];
  function box() {
    var el = document.getElementById('path3'); if (el) return el;
    var ref = document.getElementById('tb-timeline'); if (!ref) return null;
    el = document.createElement('section'); el.id = 'path3'; ref.parentNode.insertBefore(el, ref);
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-x')) { delete S.path3; save(); paint(); return; }
      var s = STEPS[(S.path3 || {}).k]; if (s && s.go) s.go();
    });
    return el;
  }
  function paint() {
    var el = box(); if (!el) return;
    var p = S.path3, h = '';
    if (p && p.k < STEPS.length) {
      var wait = p.d === today(), k = wait ? p.k - 1 : p.k, s = STEPS[k], nx = STEPS[p.k], v = wait ? s.need : Math.max(0, Math.min(s.need, s.n(p)));
      h = '<div class="p3-top"><ol aria-label="' + L('3 kunlik yo\'l', '3-day path', 'Путь на 3 дня') + '">' + STEPS.map(function (x, i) { return '<li class="' + (i < p.k ? 'ok' : i === k ? 'on' : '') + '">' + (i < p.k ? '✓' : i + 1) + '</li>'; }).join('') + '</ol><small>' +
        L((k + 1) + '-kun', 'Day ' + (k + 1), 'День ' + (k + 1)) + '</small><button type="button" data-x aria-label="' + L('Yopish', 'Close', 'Закрыть') + '">✕</button></div>' +
        (wait ? '<b>' + L('Bugungi qadam tayyor', 'Today\'s step is done', 'Шаг на сегодня выполнен') + ' 🎉</b><p>' + L('Ertaga: ', 'Tomorrow: ', 'Завтра: ') + nx.t() + '</p>' :
          '<b>' + s.t() + (s.need > 1 ? ' <i>' + v + '/' + s.need + '</i>' : '') + '</b><p>' + s.d() + '</p>' + (s.b ? '<button type="button" class="x-btn">' + s.b() + '</button>' : ''));
    }
    if (el._h !== h) { el._h = h; el.innerHTML = h; el.style.display = h ? '' : 'none'; }
  }
  function tick() {
    if (!window._appBooted || !window.S || (S.cloudLinked && !window._cloudPullDone)) return;
    var p = S.path3;
    if (p && S.cloudLinked && !p.k && (S.streak || 0) > 3) { delete S.path3; save(); p = null; } // eski akkauntga kirildi
    if (p && !S.firstAsk && p.d !== today()) {
      if (p.k === 1 && !p.ids) { p.ids = (S.tasks || []).map(function (t) { return t.id; }); save(); }
      if (p.k === 2 && p.rw === undefined) { p.rw = claims(); save(); }
      var s = STEPS[p.k];
      if (s && s.n(p) >= s.need) {
        p.k++; p.d = today();
        if (p.k >= STEPS.length) { delete S.path3; toast('🏁 ' + L('3 kunlik yo\'l tugadi. Endi o\'zingiz davom etasiz!', 'You finished the 3-day path. Now it\'s yours to continue!', 'Путь на 3 дня пройден. Дальше сами!')); }
        save();
      }
    }
    paint();
  }
  window.LUPath3 = { tick: tick };
  setInterval(tick, 900); try { luOnLang(function () { if (window._appBooted) paint(); }); } catch (e) {}
})();
