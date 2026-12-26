// 📅 VAZIFALARDA KUN TANLASH — "‹ Bugun ›" qatori va o'tgan kun ro'yxati.
//   O'tgan kunni tanlasa: qaysi vazifa bajarilgan, qaysi biri qolgan — ko'rinadi va bir bosishda bajarildi/bajarilmadi qilinadi.
//   Tanga, jarima, XP va streakni script.js hisoblaydi (calToggleTaskDone, oncePastToggle, syncDayXp) — bu yerda faqat ko'rinish.
//   Tanlangan kun saqlanmaydi: ilova qayta ochilsa yoki boshqa bo'limga o'tilsa — bugun.
(function () {
  'use strict';
  var day = null, MAX_BACK = 179; // jurnallar 180 kun saqlanadi (checkReset)
  function L(uz, en, ru) { return _cl(uz, en, ru); }
  function $(id) { return document.getElementById(id); }

  // Eng birinchi vazifa qo'shilgan kundan oldinga o'tib bo'lmaydi
  function firstDay() {
    var td = today(), lim = addDays(td, -MAX_BACK), m = td;
    var see = function (d) { if (d && d < m) m = d; };
    (S.tasks || []).forEach(function (t) { see(t.createdAt); ((S.taskDoneLog || {})[t.id] || []).forEach(see); });
    (S.oncePast || []).forEach(function (x) { see(x.d); });
    return m < lim ? lim : m;
  }
  // Shu kunning vazifalari: [{ t, done, skip, once }]
  function rows(ds) {
    var out = [], has = {};
    _calDueTasksForDay(ds).forEach(function (x) {
      var t = S.tasks.find(function (y) { return y.id === x.id; });
      has[t.id] = 1; out.push({ t: t, done: x.done, skip: !x.done && wasTaskSkippedOnDate(t, ds), once: t.repeat === 'once' });
    });
    S.tasks.forEach(function (t) { // bajarilmay kelayotgan bir martalik vazifalar
      if (has[t.id] || t.repeat !== 'once' || t.done || t.isFrozen || !t.createdAt || t.createdAt > ds || (t.postponedTo && t.postponedTo > ds)) return;
      has[t.id] = 1; out.push({ t: t, done: false, once: true });
    });
    (S.oncePast || []).forEach(function (x) { if (x.d === ds && !has[x.t.id]) out.push({ t: x.t, done: !!x.done, once: true, past: true }); });
    var ord = S.taskOrder || [], at = function (r) { var i = ord.indexOf(r.t.id); return i < 0 ? 1e9 : i; };
    return out.sort(function (a, b) { return at(a) - at(b); });
  }
  function missed(R) { return R.filter(function (r) { return !r.done && !r.skip && !r.once; }); }
  function longDate(ds) { var d = new Date(ds + 'T00:00:00'); var m = String(getMonthsArr()[d.getMonth()]); return d.getDate() + ' ' + L(m.toLowerCase(), m, m.toLowerCase()); }
  function name(ds) {
    var td = today();
    return ds === td ? L('Bugun', 'Today', 'Сегодня') : ds === addDays(td, -1) ? L('Kecha', 'Yesterday', 'Вчера') : getDaysArr()[new Date(ds + 'T00:00:00').getDay()];
  }

  function bar() {
    var el = $('day-bar'), td = today(), ds = day || td, min = firstDay();
    if (min >= td && !day) { el.style.display = 'none'; return; } // birinchi kun: orqada hech narsa yo'q
    var y = addDays(td, -1), n = !day && y >= min && !isDateFrozen(y) ? missed(rows(y)).length : 0;
    var h = '<button type="button" class="dv-ar" data-dv="' + addDays(ds, -1) + '"' + (ds <= min ? ' disabled' : '') + ' aria-label="' + L('Oldingi kun', 'Previous day', 'Предыдущий день') + '">‹</button>' +
      '<label class="dv-day"><b>' + esc(name(ds)) + '</b><span>' + esc(longDate(ds)) + '</span><input type="date" min="' + min + '" max="' + td + '" value="' + ds + '" aria-label="' + L('Kunni tanlash', 'Pick a day', 'Выбрать день') + '"></label>' +
      '<button type="button" class="dv-ar" data-dv="' + addDays(ds, 1) + '"' + (ds >= td ? ' disabled' : '') + ' aria-label="' + L('Keyingi kun', 'Next day', 'Следующий день') + '">›</button>' +
      (day ? '<button type="button" class="dv-go" data-dv="' + td + '">' + L('Bugunga qaytish', 'Back to today', 'К сегодня') + '</button>'
        : n ? '<button type="button" class="dv-go" data-dv="' + y + '">' + L('Kecha ' + n + ' ta qolgan', n + ' left yesterday', 'Вчера осталось: ' + n) + '</button>' : '');
    el.style.display = '';
    if (el._h !== h) { el._h = h; el.innerHTML = h; }
  }

  function card(r, ds, lock) {
    var t = r.t, c = taskCoinValue(t), subs = r.past ? '' : renderSubtasksHtml(t, 'dv-', ds);
    var lbl = r.done ? L('bajarilmadi deb belgilash', 'mark as not done', 'отметить невыполненной') : L('bajarildi deb belgilash', 'mark as done', 'отметить выполненной');
    return '<div class="task-card dv-card' + (r.done ? ' done' : '') + '" data-id="' + t.id + '"><div class="task-card-top tk-row">' +
      '<button type="button" class="check-btn' + (r.done ? ' checked' : '') + '" data-dvt="' + t.id + '"' + (r.once ? ' data-once="1"' : '') + (lock ? ' disabled' : '') + ' aria-pressed="' + r.done + '" aria-label="' + esc(t.name) + ': ' + lbl + '">' +
      (r.done ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>' : '') + '</button>' +
      '<div class="task-info"><div class="task-name">' + (t.emoji ? '<span class="tk-emoji">' + esc(t.emoji) + '</span>' : '') + esc(t.name) + '</div><div class="tk-meta">' +
      (r.skip ? '<span class="tk-chip tk-chip-skip">⏭ ' + L("O'tkazilgan", 'Skipped', 'Пропущено') + '</span>' : '') +
      '<span class="tk-chip tk-chip-info">' + esc(repeatLabel(t).text) + '</span>' + (c ? '<span class="tk-chip tk-chip-coin">+' + c + ' 🪙</span>' : '') + '</div></div></div>' +
      (subs ? '<div class="task-card-bottom"><div class="subtask-wrap">' + subs + '</div></div>' : '') + '</div>';
  }
  function list(title, R, ds, lock, btn) {
    return R.length ? '<div class="dv-h"><div class="section-title">' + title + ' <i>' + R.length + '</i></div>' + (btn || '') + '</div><div class="task-list">' + R.map(function (r) { return card(r, ds, lock); }).join('') + '</div>' : '';
  }
  // Belgilansa nima qaytishi: streak va yechilgan jarima
  function backText(ds, M) {
    var n = M.length, pot = streakFromLog(ds), now = S.streak || 0, pen = 0;
    M.forEach(function (r) { var f = ((S.taskDayFlags || {})[r.t.id] || {})[ds]; if (f && f.penaltyGiven) pen += f.penaltyAmt || 0; });
    if (!n || (pot <= now && !pen)) return '';
    var a = [];
    if (pot > now) a.push(L('🔥 ' + pot + ' kunlik streak', '🔥 your ' + pot + '-day streak', '🔥 серия ' + pot + ' дн.'));
    if (pen) a.push(L(pen + ' 🪙 jarima', 'the ' + pen + ' 🪙 penalty', 'штраф ' + pen + ' 🪙'));
    return '<p class="dv-note">' + L('Qolgan ' + n + ' tasini bajargan bo\'lsangiz, belgilang. Qaytadi: ', 'If you did the ' + (n === 1 ? 'last one' : 'other ' + n) + ', mark ' + (n === 1 ? 'it' : 'them') + '. You get back: ', 'Если вы это сделали, отметьте (осталось: ' + n + '). Вернётся: ') + '<b>' + a.join(' + ') + '</b></p>';
  }
  function draw() {
    if (!$('day-bar') || typeof S === 'undefined' || !S.tasks) return;
    if (day && day >= today()) day = null; // yarim tunda kun almashdi
    var v = $('view-tasks'), box = $('day-past'), foc = document.activeElement, fk = foc && box.contains(foc) && foc.dataset.dvt;
    v.classList.toggle('dv-on', !!day); box.style.display = day ? '' : 'none'; bar();
    if (!day) { box.innerHTML = ''; return; }
    var ds = day, lock = isDateFrozen(ds), R = rows(ds), un = R.filter(function (r) { return !r.done && !r.once; }), one = R.filter(function (r) { return !r.done && r.once; }), dn = R.filter(function (r) { return r.done; }), M = missed(R);
    var all = !lock && M.length > 1 ? '<button type="button" class="dv-all" data-dvall>' + L('Hammasini belgilash', 'Mark all done', 'Отметить все') + '</button>' : '';
    box.innerHTML = (lock ? '<p class="dv-note">❄️ ' + L('Bu kun muzlatilgan: streak saqlangan, belgilash shart emas.', 'This day is frozen: your streak is safe, nothing to mark.', 'Этот день заморожен: серия сохранена, отмечать не нужно.') + '</p>' : backText(ds, M)) +
      (R.length ? list(L('Bajarilmagan', 'Not done', 'Не выполнено'), un, ds, lock, all) + list(L('Bir martalik, bajarilmagan', 'One-time, not done', 'Разовые, не выполнены'), one, ds, lock) + list(L('Bajarilgan', 'Done', 'Выполнено'), dn, ds, lock)
        : '<p class="dv-empty">' + L('Bu kunda vazifa bo\'lmagan.', 'There were no tasks on this day.', 'В этот день задач не было.') + '</p>');
    if (fk) { var b = box.querySelector('[data-dvt="' + fk + '"]'); if (b) b.focus({ preventScroll: true }); }
  }
  function go(ds) {
    var td = today(), min = firstDay();
    ds = ds && ds < td ? (ds < min ? min : ds) : null;
    if (ds === day) return;
    day = ds; if (day && typeof _bulkMode !== 'undefined' && _bulkMode) toggleBulkMode();
    draw();
  }
  function toggle(b) {
    var id = +b.dataset.dvt;
    if (b.dataset.once) oncePastToggle(id, day); else calToggleTaskDone(id, day);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#day-bar [data-dv], #day-past [data-dvt], #day-past [data-dvall]');
    if (!b) return;
    if (b.dataset.dv) { go(b.dataset.dv); try { SFX.click(); } catch (x) {} }
    else if (b.dataset.dvt) toggle(b);
    else {
      var was = S.streak || 0; calBulkMarkDay(day, true);
      if ((S.streak || 0) > was) toast('🔥 ' + L('Streak tiklandi', 'Streak restored', 'Серия восстановлена') + ': ' + S.streak);
    }
  });
  function init() {
    var el = $('day-bar'); if (!el) return;
    el.addEventListener('click', function (e) { if (e.target.type === 'date') try { e.target.showPicker(); } catch (x) {} });
    el.addEventListener('change', function (e) { if (e.target.type === 'date' && e.target.value) { go(e.target.value); if (!day) { el._h = ''; draw(); } } });
    new MutationObserver(function () { if (day && document.documentElement.getAttribute('data-tab') !== 'tasks') go(null); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-tab'] });
    if (typeof luOnLang === 'function') luOnLang(function () { setTimeout(draw, 0); });
    draw();
  }
  window.LUDay = { go: go, draw: draw, cur: function () { return day; }, rows: rows };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
