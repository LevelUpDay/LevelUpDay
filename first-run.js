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
