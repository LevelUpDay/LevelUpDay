// ➕ Vazifa oynasiga qo'shimchalar: 📋 tayyor rejalar, 🎤 ovoz bilan yozish, 🖼 rasm biriktirish, 📅 kalendar. window.LUPlus
(function () {
  'use strict';
  function L(uz, en, ru) { try { return _cl(uz, en, ru); } catch (e) { return en; } }
  function $(id) { return document.getElementById(id); }
  function H(s) { return esc(String(s == null ? '' : s)); }
  function lang() { try { return getLang(); } catch (e) { return 'en'; } }
  function pick(a) { return L(a[0], a[1], a[2]); }
  function tz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Tashkent'; } catch (e) { return 'Asia/Tashkent'; } }
  function signed() { try { return !!(S.cloudLinked && S.cloudUserId); } catch (e) { return false; } }
  function modal(html, cls) {
    var ov = document.createElement('div'), was = document.activeElement; ov.className = 'x-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div class="x-box ' + cls + '"><button type="button" class="x-close" aria-label="' + L('Yopish', 'Close', 'Закрыть') + '">✕</button>' + html + '</div>';
    function key(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
    function close() { if (!ov.isConnected) return; document.removeEventListener('keydown', key, true); if (ov._off) ov._off(); ov.remove(); try { was.focus(); } catch (e) {} }
    document.addEventListener('keydown', key, true); ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    ov.querySelector('.x-close').onclick = close; ov._close = close; document.body.appendChild(ov); ov.classList.add('open'); return ov;
  }

  // ---------- 📋 Tayyor rejalar ----------
  // vazifa: [emoji, nom, qiyinlik, takror ('daily' | 'weekdays' | [kunlar 0=yakshanba]), boshlanish vaqti]
  var PLANS = [
    { id: 'ielts', e: '📊', n: ['IELTS: 30 kunlik tayyorgarlik', 'IELTS: 30-day prep', 'IELTS: подготовка за 30 дней'], d: ['Har kuni bitta ko\'nikma va so\'zlar, haftada bitta to\'liq test', 'One skill and vocabulary a day, one full test a week', 'Каждый день навык и слова, раз в неделю полный тест'], goal: 30, t: [
      ['🔤', ['20 ta yangi so\'z yodlash', 'Learn 20 new words', 'Выучить 20 новых слов'], 1, 'daily'], ['🎧', ['Listening: 1 ta test', 'Listening: 1 test', 'Listening: 1 тест'], 2, [1, 3, 5]], ['📖', ['Reading: 1 ta matn', 'Reading: 1 passage', 'Reading: 1 текст'], 2, [2, 4, 6]],
      ['✍️', ['Writing: 1 ta insho', 'Writing: 1 essay', 'Writing: 1 эссе'], 3, [2, 5]], ['🗣️', ['Speaking: 15 daqiqa ovoz chiqarib gapirish', 'Speaking: talk out loud for 15 minutes', 'Speaking: 15 минут говорить вслух'], 1, 'daily'], ['🧩', ['To\'liq mock test', 'Full mock test', 'Полный пробный тест'], 4, [0]]] },
    { id: 'sat', e: '📐', n: ['SAT: 30 kunlik tayyorgarlik', 'SAT: 30-day prep', 'SAT: подготовка за 30 дней'], d: ['Math va Reading navbatma-navbat, yakshanba kuni test', 'Alternate Math and Reading, full test on Sunday', 'Math и Reading по очереди, тест в воскресенье'], goal: 30, t: [
      ['➗', ['Math: 20 ta masala', 'Math: 20 problems', 'Math: 20 задач'], 2, [1, 3, 5]], ['📖', ['Reading & Writing: 20 ta savol', 'Reading & Writing: 20 questions', 'Reading & Writing: 20 вопросов'], 2, [2, 4, 6]], ['🔎', ['Xatolar ustida ishlash', 'Review my mistakes', 'Работа над ошибками'], 1, 'daily'], ['🧩', ['To\'liq mock test', 'Full mock test', 'Полный пробный тест'], 4, [0]]] },
    { id: 'morning', e: '🌅', n: ['Ertalabki tartib', 'Morning routine', 'Утренний распорядок'], d: ['Kunni telefonsiz va tetik boshlash', 'Start the day awake and off your phone', 'Начать день бодро и без телефона'], t: [
      ['⏰', ['Vaqtida turish', 'Get up on time', 'Встать вовремя'], 1, 'daily', '06:30'], ['💧', ['Bir stakan suv ichish', 'Drink a glass of water', 'Выпить стакан воды'], 1, 'daily', '06:40'], ['🤸', ['10 daqiqa badantarbiya', '10 minutes of exercise', '10 минут зарядки'], 1, 'daily', '06:45'], ['📝', ['Bugungi 3 ta asosiy ishni yozish', 'Write down today\'s 3 main things', 'Записать 3 главных дела на день'], 1, 'daily', '07:10']] },
    { id: 'sport', e: '💪', n: ['Haftada 3 kun sport', 'Workout 3 days a week', 'Спорт 3 дня в неделю'], d: ['Dushanba, chorshanba, juma mashq, har kuni yurish', 'Train Mon, Wed, Fri and walk every day', 'Тренировки пн, ср, пт и ходьба каждый день'], t: [
      ['🏋️', ['Mashg\'ulot: 40 daqiqa', 'Workout: 40 minutes', 'Тренировка: 40 минут'], 3, [1, 3, 5]], ['🚶', ['8000 qadam yurish', 'Walk 8,000 steps', 'Пройти 8000 шагов'], 2, 'daily'], ['🧘', ['Cho\'zilish: 10 daqiqa', 'Stretching: 10 minutes', 'Растяжка: 10 минут'], 1, [2, 4, 6]]] },
    { id: 'school', e: '🎒', n: ['Maktab va uyga vazifa', 'School and homework', 'Школа и домашка'], d: ['Darsdan keyingi kun tartibi', 'A steady after-school routine', 'Порядок после уроков'], t: [
      ['📚', ['Uyga vazifani qilish', 'Do homework', 'Сделать домашнее задание'], 2, 'weekdays'], ['🔁', ['Bugungi darslarni 15 daqiqa takrorlash', 'Review today\'s lessons for 15 minutes', 'Повторить уроки 15 минут'], 1, 'weekdays'], ['🎒', ['Ertangi sumkani yig\'ish', 'Pack my bag for tomorrow', 'Собрать рюкзак на завтра'], 1, [0, 1, 2, 3, 4]], ['📖', ['20 bet kitob o\'qish', 'Read 20 pages', 'Прочитать 20 страниц'], 2, 'daily']] },
    { id: 'phone', e: '📵', n: ['Telefonni kamaytirish', 'Less phone time', 'Меньше телефона'], d: ['Kunda ikki marta telefonsiz vaqt', 'Two phone-free slots a day', 'Два периода без телефона в день'], t: [
      ['🌅', ['Uyg\'ongach 30 daqiqa telefonsiz', 'No phone for 30 minutes after waking', '30 минут без телефона после подъёма'], 1, 'daily'], ['🚫', ['Ijtimoiy tarmoq 1 soatdan oshmadi', 'Social media under 1 hour', 'Соцсети меньше 1 часа'], 3, 'daily'], ['🌙', ['Uxlashdan oldin telefonni boshqa xonaga qo\'yish', 'Leave the phone in another room at night', 'Оставить телефон в другой комнате на ночь'], 2, 'daily']] },
    { id: 'sleep', e: '😴', n: ['Yaxshi uyqu', 'Better sleep', 'Хороший сон'], d: ['Har kuni bir vaqtda yotish va turish', 'Same bedtime and wake time daily', 'Ложиться и вставать в одно время'], t: [
      ['☕', ['Soat 16 dan keyin kofe ichmaslik', 'No coffee after 4 pm', 'Без кофе после 16:00'], 1, 'daily'], ['📖', ['Yotishdan oldin 15 daqiqa kitob', 'Read for 15 minutes in bed', '15 минут чтения перед сном'], 1, 'daily', '22:15'], ['🛏️', ['22:45 gacha yotish', 'In bed by 22:45', 'Лечь до 22:45'], 2, 'daily', '22:45']] }
  ];
  function repTxt(r) { return r === 'daily' ? L('har kuni', 'every day', 'каждый день') : r === 'weekdays' ? L('ish kunlari', 'weekdays', 'по будням') : r.map(function (d) { return [['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'], ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб']][{ uz: 0, en: 1, ru: 2 }[lang()] || 0][d]; }).join(', '); }
  function has(name) { return (S.tasks || []).some(function (x) { return x && x.name === name; }); }
  function openPlans() {
    var ov = modal('<div class="tp-body"></div>', 'tp-box'), body = ov.querySelector('.tp-body');
    function list() {
      body.innerHTML = '<h3>' + L('Tayyor rejalar', 'Ready-made plans', 'Готовые планы') + '</h3><p class="tp-sub">' + L('Birini tanlang. Qo\'shishdan oldin vazifalarni ko\'rib chiqasiz.', 'Pick one. You can review the tasks before adding them.', 'Выберите план. Перед добавлением можно просмотреть задачи.') + '</p><div class="tp-list">' +
        PLANS.map(function (p) { return '<button type="button" data-p="' + p.id + '"><span aria-hidden="true">' + p.e + '</span><b>' + H(pick(p.n)) + '</b><small>' + H(pick(p.d)) + '</small></button>'; }).join('') + '</div>';
      body.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { one(PLANS.filter(function (p) { return p.id === b.dataset.p; })[0]); }; });
      var f = body.querySelector('button'); if (f) f.focus();
    }
    function one(p) {
      var goal = p.goal && !(window.LUSimple && LUSimple.hides('goals'));
      body.innerHTML = '<button type="button" class="tp-back">‹ ' + L('Hamma rejalar', 'All plans', 'Все планы') + '</button><h3>' + p.e + ' ' + H(pick(p.n)) + '</h3><div class="tp-tasks">' + p.t.map(function (x, i) {
        var dup = has(pick(x[1]));
        return '<label' + (dup ? ' class="dup"' : '') + '><input type="checkbox" data-i="' + i + '"' + (dup ? ' disabled' : ' checked') + '><span aria-hidden="true">' + x[0] + '</span><b>' + H(pick(x[1])) + '<small>' + repTxt(x[3]) + (x[4] ? ' · ' + x[4] : '') + (dup ? ' · ' + L('ro\'yxatingizda bor', 'already on your list', 'уже в списке') : '') + '</small></b><em>+' + taskTier(x[2]).c + ' 🪙</em></label>';
      }).join('') + (goal ? '<label><input type="checkbox" data-goal checked><span aria-hidden="true">🎯</span><b>' + L('Maqsad sifatida ham qo\'shish', 'Also add it as a goal', 'Добавить и как цель') + '<small>' + p.goal + ' ' + L('kun', 'days', 'дней') + '</small></b></label>' : '') + '</div><button type="button" class="x-btn tp-add"></button>';
      var add = body.querySelector('.tp-add'), cnt = function () { var n = body.querySelectorAll('[data-i]:checked').length; add.disabled = !n; add.textContent = L(n + ' ta vazifani qo\'shish', 'Add ' + n + (n === 1 ? ' task' : ' tasks'), 'Добавить задачи: ' + n); };
      body.onchange = cnt; cnt(); body.querySelector('.tp-back').onclick = list; add.focus();
      add.onclick = function () {
        var n = 0; body.querySelectorAll('[data-i]:checked').forEach(function (c) { S.tasks.push(planTask(p.t[+c.dataset.i])); n++; });
        var g = body.querySelector('[data-goal]:checked');
        if (g) { S.goals = S.goals || []; S.goals.push({ id: newLudId(), name: pick(p.n), desc: pick(p.d), duration: p.goal, emoji: p.e, startDate: today(), endDate: addDays(today(), p.goal - 1), done: false, daysChecked: {}, daysCoinsGiven: {}, coins: 1 }); }
        try { ensureFullTaskOrder(); } catch (e) {}
        save(); render(); ov._close(); try { closeModal(); showTab('tasks'); SFX.click(); } catch (e) {}
        toast('📋 ' + L(n + ' ta vazifa qo\'shildi', n + (n === 1 ? ' task added' : ' tasks added'), 'Добавлено задач: ' + n));
      };
    }
    list();
  }
  function planTask(x) {
    var r = x[3], tr = taskTier(x[2]), e = null;
    if (x[4]) { var m = +x[4].slice(0, 2) * 60 + +x[4].slice(3) + [0, 15, 30, 60, 90][x[2]]; m = Math.min(m, 1439); e = ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); }
    return { id: newLudId(), name: pick(x[1]), diff: x[2], coins: tr.c, penalty: tr.p, repeat: Array.isArray(r) ? 'custom-days' : r, days: Array.isArray(r) ? r.slice() : null, dates: null, interval: null, nextDate: null, strictSchedule: false, dueDate: null,
      remindAt: null, startTime: x[4] || null, endTime: e, autoPomo: false, pinned: false, done: false, doneDate: null, skipped: false, skippedDate: null, lastDoneDate: null, createdAt: today(), label: null, note: null, emoji: x[0], cat: null, isFrozen: false, frozenAt: null, subtasks: [] };
  }

  // ---------- 🎤 Matn → vazifa ----------
  var DOW = [['yakshanba', 'sunday', 'воскресенье', 'воскресеньям'], ['dushanba', 'monday', 'понедельник', 'понедельникам'], ['seshanba', 'tuesday', 'вторник', 'вторникам'], ['chorshanba', 'wednesday', 'среду', 'среда', 'средам'], ['payshanba', 'thursday', 'четверг', 'четвергам'], ['juma', 'friday', 'пятницу', 'пятница', 'пятницам'], ['shanba', 'saturday', 'субботу', 'суббота', 'субботам']];
  var NUM = ['nol|zero|ноль', 'bir|one|час', 'ikki|two|два', 'uch|three|три', 'to\'rt|four|четыре', 'besh|five|пять', 'olti|six|шесть', 'yetti|seven|семь', 'sakkiz|eight|восемь', 'to\'qqiz|nine|девять', 'o\'n|ten|десять', 'o\'n bir|eleven|одиннадцать', 'o\'n ikki|twelve|двенадцать'];
  // "ertaga soat 8 da kitob o'qish" → { name, date, time, repeat, days }
  function parse(raw, td) {
    td = td || today(); var out = { name: '', date: null, time: null, repeat: 'once', days: null }, pm = 0;
    var s = ' ' + String(raw || '').replace(/[ʻʼ‘’`´]/g, '\'').replace(/[.!?]+\s*$/, '').replace(/,\s/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    function cut(re, fn) { var m = s.match(re); if (!m) return false; if (fn && fn(m) === false) return false; s = s.replace(m[0], ' '); return true; }
    function dayOf(w) { w = w.toLowerCase(); for (var i = 0; i < 7; i++) if (DOW[i].indexOf(w) !== -1) return i; return -1; }
    var D = '(yakshanba|dushanba|seshanba|chorshanba|payshanba|shanba|juma|sunday|monday|tuesday|wednesday|thursday|friday|saturday|воскресенье|воскресеньям|понедельник|понедельникам|вторник|вторникам|среду|среда|средам|четверг|четвергам|пятницу|пятница|пятницам|субботу|суббота|субботам)';
    // takrorlanish
    if (cut(/ (har kuni|har kun|every day|daily|каждый день|ежедневно) /i)) out.repeat = 'daily';
    else if (cut(/ (har )?(ish kunlari|ish kuni) | (on |every )?weekdays? | по будням /i)) out.repeat = 'weekdays';
    else if (cut(new RegExp(' (?:har|every|каждый|каждую|каждое|по) ' + D + '((?: (?:va|and|и))? ' + D + ')*( kuni| kunlari)? ', 'i'), function (m) { out.days = m[0].split(' ').map(dayOf).filter(function (x, i, a) { return x >= 0 && a.indexOf(x) === i; }).sort(); if (!out.days.length) return false; })) out.repeat = 'custom-days';
    // sana
    if (out.repeat === 'once') {
      if (cut(/ (indinga|indin|day after tomorrow|послезавтра) /i)) out.date = addDays(td, 2);
      else if (cut(/ (ertaga|tomorrow|завтра) /i)) out.date = addDays(td, 1);
      else if (cut(/ (bugun|today|сегодня) /i)) out.date = td;
      else cut(new RegExp(' (?:on |в |во )?' + D + '( kuni)? ', 'i'), function (m) { var d = dayOf(m[1]), c = new Date(td + 'T00:00:00').getDay(); out.date = addDays(td, (d - c + 7) % 7 || 7); });
    }
    // kun qismi
    if (cut(/ (kechqurun|kechki|kechasi|tushdan keyin|in the evening|in the afternoon|tonight|вечером|вечера|дня) /i)) pm = 1;
    else if (cut(/ (ertalab|tongda|in the morning|утром|утра) /i)) pm = -1;
    // vaqt
    function tm(h, m, ap) { h = +h; m = +(m || 0); if (h > 23 || m > 59) return false; if (ap) { ap = ap.toLowerCase().charAt(0); if (ap === 'p' && h < 12) h += 12; if (ap === 'a' && h === 12) h = 0; } else if (pm === 1 && h < 12 && h > 0) h += 12; out.time = ('0' + h).slice(-2) + ':' + ('0' + m).slice(-2); }
    cut(/ (?:soat |at |в )?(\d{1,2})[:.](\d\d) ?(am|pm|a\.m\.?|p\.m\.?)?(?: ?-?(?:da|ga))? /i, function (m) { return tm(m[1], m[2], m[3]); }) ||
      cut(/ (?:at )?(\d{1,2}) ?(am|pm|a\.m\.?|p\.m\.?) /i, function (m) { return tm(m[1], 0, m[2]); }) ||
      cut(/ soat (\d{1,2})( ?yarim)?(?: ?-?(?:da|larda|ga))? /i, function (m) { return tm(m[1], m[2] ? 30 : 0); }) ||
      cut(/ (\d{1,2}) ?-?da /i, function (m) { return tm(m[1], 0); }) || cut(/ at (\d{1,2})(?: o'clock)? /i, function (m) { return tm(m[1], 0); }) || cut(/ в (\d{1,2})(?: час(?:ов|а)?)? (?!минут|мин|раз|стран)/i, function (m) { return tm(m[1], 0); }) ||
      (function () { for (var i = NUM.length - 1; i > 0; i--) { var a = NUM[i].split('|'); if (cut(new RegExp(' soat ' + a[0] + ' ?(yarim)? ?da ', 'i'), function (m) { return tm(i, m[1] ? 30 : 0); }) || cut(new RegExp(' (?:soat )?' + a[0] + 'da ', 'i'), function () { return tm(i, 0); }) || cut(new RegExp(' at ' + a[1] + '(?: o\'clock)? ', 'i'), function () { return tm(i, 0); }) || cut(new RegExp(' в ' + a[2] + '(?: час(?:ов|а)?)? ', 'i'), function () { return tm(i, 0); })) return true; } return false; })();
    s = s.replace(/^\s*(менга |menga )?(eslat(?:gin)?|remind me to|напомни(?: мне)?)\s/i, ' ').replace(/\s+/g, ' ').trim();
    out.name = s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
    return out;
  }
  function fill(q) {
    if (q.name) $('m-name').value = q.name.slice(0, 80);
    selRepeat(q.repeat); if (q.days) { mDays = q.days.slice(); document.querySelectorAll('.day-btn').forEach(function (b) { b.classList.toggle('sel', mDays.indexOf(+b.dataset.d) !== -1); }); }
    if (q.time) $('m-start').value = q.time;
    _tbPendingDate = q.date && q.date > today() ? q.date : null;
    var bits = []; if (q.date) bits.push('📅 ' + tkShortDate(q.date)); if (q.time) bits.push('🕒 ' + q.time); if (q.repeat !== 'once') bits.push('🔁 ' + (q.days ? repTxt(q.days) : repTxt(q.repeat)));
    hint(bits.join('  '));
    $('m-name').focus();
  }
  function hint(t) { var h = $('tp-hint'); if (h) { h.textContent = t || ''; h.hidden = !t; } }
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function openVoice() {
    if (!SR) return;
    var ex = L('Masalan: «Ertaga soat 8 da kitob o\'qish» yoki «Har kuni ertalab yugurish»', 'For example: “Read a book tomorrow at 8 am” or “Go for a run every day”', 'Например: «Завтра в 8 утра читать книгу» или «Каждый день бегать утром»');
    var ov = modal('<h3>' + L('Vazifani ayting', 'Say your task', 'Скажите задачу') + '</h3><div class="tv-mic" aria-hidden="true">🎤</div><p class="tv-txt" aria-live="polite">' + H(ex) + '</p><button type="button" class="x-btn tv-ok"></button><small class="tv-note">' + L('Ovozni matnga brauzeringiz aylantiradi (Chrome\'da Google). LevelUpDay ovozni saqlamaydi.', 'Your browser turns speech into text (Google in Chrome). LevelUpDay does not store audio.', 'Речь в текст переводит браузер (в Chrome это Google). LevelUpDay не хранит звук.') + '</small>', 'tv-box');
    var r = null, got = '', live = false, p = ov.querySelector('.tv-txt'), ok = ov.querySelector('.tv-ok');
    function btn() { ok.textContent = live ? L('Tayyor', 'Done', 'Готово') : L('Qayta aytish', 'Try again', 'Повторить'); ov.classList.toggle('live', live); }
    function finish() { if (!got.trim()) return false; var q = parse(got); if (!q.name) { p.textContent = L('Vazifa nomini ham ayting', 'Say the task name too', 'Назовите и саму задачу'); got = ''; return false; } ov._close(); fill(q); return true; }
    function go() {
      got = ''; r = new SR(); r.lang = { uz: 'uz-UZ', en: 'en-US', ru: 'ru-RU' }[lang()] || 'en-US'; r.interimResults = true; r.maxAlternatives = 1; var err = null;
      r.onresult = function (e) { got = Array.prototype.map.call(e.results, function (x) { return x[0].transcript; }).join(' '); p.textContent = got; };
      r.onerror = function (e) { err = e.error; };
      r.onend = function () {
        live = false; if (!ov.isConnected) return; if (!err && finish()) return; btn();
        if (!err && got) return;
        p.textContent = err === 'not-allowed' || err === 'service-not-allowed' ? L('Mikrofonga ruxsat berilmagan. Brauzer manzil qatoridagi belgidan ruxsat bering.', 'Microphone access is blocked. Allow it from the icon in the address bar.', 'Нет доступа к микрофону. Разрешите его через значок в адресной строке.')
          : err === 'network' ? L('Internet yo\'q. Ovoz bilan yozish uchun internet kerak.', 'No internet. Voice input needs a connection.', 'Нет интернета. Для голосового ввода он нужен.')
          : err === 'language-not-supported' ? L('Brauzeringiz bu tilni tanimaydi. Chrome\'da sinab ko\'ring.', 'Your browser does not recognise this language. Try Chrome.', 'Браузер не распознаёт этот язык. Попробуйте Chrome.')
          : L('Eshitilmadi. Mikrofonga yaqinroq gapiring.', 'Nothing was heard. Speak closer to the microphone.', 'Ничего не слышно. Говорите ближе к микрофону.');
      };
      try { r.start(); live = true; } catch (e) { live = false; } btn();
    }
    ov._off = function () { try { r && r.abort(); } catch (e) {} };
    ok.onclick = function () { if (live) r.stop(); else { p.textContent = ex; go(); } };
    go(); ok.focus();
  }

  // ---------- 🖼 Vazifa rasmlari (yopiq "task-img" ombori, faqat egasi ko'radi) ----------
  var MAX = 3, BK = 'task-img', imgs = [], fresh = [], busy = 0, owner = 0;
  function rm(paths) { if (paths.length) try { supabase.storage.from(BK).remove(paths).then(function () {}, function () {}); } catch (e) {} }
  function drawImgs() {
    var z = $('tp-imgs'); if (!z) return; z.innerHTML = LUFbImg.html(imgs.map(function (x) { return x; }), BK);
    z.querySelectorAll('.fbx-img').forEach(function (b, i) { var x = document.createElement('button'); x.type = 'button'; x.className = 'tp-x'; x.textContent = '✕'; x.setAttribute('aria-label', L('Rasmni olib tashlash', 'Remove image', 'Убрать изображение')); x.onclick = function () { imgs.splice(i, 1); drawImgs(); }; var w = document.createElement('span'); w.className = 'tp-im'; b.parentNode.insertBefore(w, b); w.appendChild(b); w.appendChild(x); });
    LUFbImg.hydrate(z);
    var a = $('tp-img-add'); a.style.display = imgs.length >= MAX ? 'none' : ''; a.disabled = busy > 0;
    a.textContent = busy ? L('Yuklanmoqda…', 'Uploading…', 'Загрузка…') : signed() ? L('Rasm qo\'shish', 'Add image', 'Добавить изображение') : L('Rasm uchun akkauntga kiring', 'Sign in to add images', 'Войдите, чтобы добавить изображение');
  }
  async function addImgs(files) {
    files = Array.prototype.filter.call(files || [], function (f) { return /^image\//.test(f.type); }).slice(0, MAX - imgs.length); if (!files.length) return;
    var uid = S.cloudUserId, me = owner; busy++; drawImgs();
    for (var i = 0; i < files.length; i++) try {
      var b = await LUFbImg.shrink(files[i]), p = uid + '/' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10) + '.jpg';
      var r = await supabase.storage.from(BK).upload(p, b, { contentType: 'image/jpeg', cacheControl: '3600' }); if (r.error) throw r.error;
      if (me !== owner) { rm([p]); continue; } // oyna yopilgan — kerak emas
      fresh.push(p); imgs.push(p);
    } catch (e) { console.warn('[task img]', e); toast('⚠️ ' + L('Rasm yuklanmadi, qayta urinib ko\'ring', 'Image upload failed, try again', 'Изображение не загрузилось, попробуйте ещё раз')); }
    busy--; drawImgs();
  }
  // script.js saveTask() shu yerga vazifani beradi
  function applyTo(tk) {
    if (imgs.length) tk.imgs = imgs.slice(); else delete tk.imgs;
    fresh = fresh.filter(function (p) { return imgs.indexOf(p) === -1; }); rm(fresh); fresh = []; owner++;
  }
  function saving() { if (!busy) return false; toast('⏳ ' + L('Rasm yuklanmoqda, biroz kuting', 'Image is still uploading, please wait', 'Изображение загружается, подождите')); return true; }
  // Hech qaysi vazifada (va savatda) ishlatilmayotgan eski rasmlarni haftada bir tozalash
  async function sweep() {
    if (!signed() || !window._cloudPullDone) return; var k = 'ludImgSweep', now = Date.now(); try { if (now - (+localStorage.getItem(k) || 0) < 7 * 864e5) return; localStorage.setItem(k, now); } catch (e) { return; }
    try { var uid = S.cloudUserId, r = await supabase.storage.from(BK).list(uid, { limit: 1000 }), all = JSON.stringify(S); if (r.error) return;
      rm((r.data || []).filter(function (f) { return f.created_at && now - Date.parse(f.created_at) > 14 * 864e5 && all.indexOf(uid + '/' + f.name) === -1; }).map(function (f) { return uid + '/' + f.name; })); } catch (e) {}
  }

  // ---------- 📅 Kalendar ----------
  var FEED = 'https://zzcvpenkevxlurgpjltz.supabase.co/functions/v1/calendar/levelupday.ics?t=', feed = null, feedFor = null;
  function download() {
    var n = S.tasks.filter(function (x) { return LUIcs.when(x, today()); }).length;
    if (!n) { toast('📅 ' + L('Avval biror vazifaga vaqt yoki muddat qo\'ying', 'Give a task a time or due date first', 'Сначала задайте задаче время или срок')); return; }
    var a = document.createElement('a'), u = URL.createObjectURL(new Blob([LUIcs.build(S.tasks, { tz: tz(), today: today() })], { type: 'text/calendar;charset=utf-8' })); a.href = u; a.download = 'levelupday.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
  }
  async function feedDo(act) {
    var r; try { r = await supabase.rpc('calendar_feed', { p_action: act, p_tz: tz(), p_lang: lang() }); } catch (e) { r = { error: e }; }
    if (r.error) { if (act !== 'get') toast('⚠️ ' + L('Bajarilmadi, internetni tekshiring', 'That did not work, check your connection', 'Не получилось, проверьте интернет')); return; }
    feed = r.data || null; feedFor = S.cloudUserId; drawCal();
  }
  function drawCal() {
    var b = $('cal-body'); if (!b) return; var on = signed() && feedFor === S.cloudUserId && feed, u = FEED + feed, w = u.replace(/^https/, 'webcal');
    $('cal-t').textContent = '📅 ' + L('Kalendar', 'Calendar', 'Календарь'); $('cal-d').textContent = L('Vazifalarni Google yoki Apple kalendarda ko\'rish', 'See your tasks in Google or Apple Calendar', 'Задачи в календаре Google или Apple');
    b.innerHTML = '<p>' + L('Kalendarga vaqti yoki muddati qo\'yilgan vazifalar chiqadi.', 'Tasks with a time or a due date appear in the calendar.', 'В календаре появятся задачи со временем или сроком.') + '</p>' +
      (!signed() ? '<button type="button" class="x-btn" data-c="login">' + L('Ulash uchun akkauntga kiring', 'Sign in to connect', 'Войдите, чтобы подключить') + '</button>'
        : on ? '<div class="cal-acts"><a class="x-btn" target="_blank" rel="noopener" href="https://calendar.google.com/calendar/r?cid=' + encodeURIComponent(w) + '">' + L('Google Calendar\'ga qo\'shish', 'Add to Google Calendar', 'Добавить в Google Календарь') + '</a><a class="x-btn ghost" href="' + w + '">' + L('iPhone / Apple kalendar', 'iPhone / Apple Calendar', 'iPhone / Apple Календарь') + '</a><button type="button" class="x-btn ghost" data-c="copy">' + L('Havolani nusxalash', 'Copy link', 'Скопировать ссылку') + '</button></div>' +
          '<p class="cal-note">' + L('Kalendar o\'zi yangilanib turadi, lekin Google buni bir necha soatda bir qiladi. Havolani hech kimga bermang: uni bilgan odam vazifalaringizni ko\'radi.', 'The calendar updates by itself, though Google may take several hours. Keep the link private: anyone who has it can see your tasks.', 'Календарь обновляется сам, но Google делает это раз в несколько часов. Никому не давайте ссылку: по ней видны ваши задачи.') + '</p><div class="cal-acts"><button type="button" class="x-btn ghost sm" data-c="reset">' + L('Havolani almashtirish', 'Replace link', 'Сменить ссылку') + '</button><button type="button" class="x-btn ghost sm" data-c="off">' + L('Uzish', 'Disconnect', 'Отключить') + '</button></div>'
        : '<button type="button" class="x-btn" data-c="on">' + L('Kalendarga ulash', 'Connect calendar', 'Подключить календарь') + '</button>') +
      '<button type="button" class="x-btn ghost" data-c="file">' + L('Fayl qilib yuklab olish (.ics)', 'Download as a file (.ics)', 'Скачать файлом (.ics)') + '</button>';
  }
  function mountCal() {
    var f = $('feedback-settings-card'); if (!f || $('calendar-settings-card')) return;
    var c = document.createElement('div'); c.id = 'calendar-settings-card'; c.className = 'settings-sub-card'; if (f.hasAttribute('data-xsg')) c.setAttribute('data-xsg', f.getAttribute('data-xsg'));
    c.innerHTML = '<button type="button" class="settings-sub-header" onclick="toggleSettingsSubCard(\'calendar-settings-card\')"><span class="settings-sub-header-left"><span class="settings-sub-icon icon-blue">📅</span><span style="min-width:0"><span class="settings-sub-title" id="cal-t"></span><span class="settings-sub-subtitle" id="cal-d"></span></span></span><span class="settings-sub-arrow-wrap"><span class="settings-sub-arrow">▾</span></span></button><div class="settings-sub-body" style="display:none"><div id="cal-body"></div></div>';
    f.parentNode.insertBefore(c, f);
    c.addEventListener('click', function (e) {
      var b = e.target.closest('[data-c]'); if (!b) { if (e.target.closest('.settings-sub-header') && signed() && feedFor !== S.cloudUserId) feedDo('get'); else drawCal(); return; }
      var k = b.dataset.c;
      if (k === 'file') download(); else if (k === 'login') openAccountLinkModal();
      else if (k === 'copy') navigator.clipboard.writeText(FEED + feed).then(function () { toast('📋 ' + L('Nusxalandi', 'Copied', 'Скопировано')); }, function () { prompt('', FEED + feed); });
      else { b.disabled = true; feedDo(k).then(function () { b.disabled = false; }); }
    });
    drawCal();
  }

  // ---------- Vazifa oynasi ----------
  function mountModal() {
    var t = $('modal-title'), note = $('m-note'); if (!t || !note || $('tp-tools')) return;
    var d = document.createElement('div'); d.id = 'tp-tools'; d.innerHTML = '<button type="button" data-t="plans"></button><button type="button" data-t="voice"></button><button type="button" data-t="gcal"></button>'; t.insertAdjacentElement('afterend', d);
    var h = document.createElement('div'); h.id = 'tp-hint'; h.hidden = true; h.setAttribute('aria-live', 'polite'); d.insertAdjacentElement('afterend', h);
    var f = document.createElement('div'); f.className = 'modal-field'; f.id = 'tp-img-field'; f.innerHTML = '<label></label><div id="tp-imgs"></div><button type="button" id="tp-img-add"></button><input type="file" id="tp-file" accept="image/*" multiple hidden>'; note.closest('.modal-field').insertAdjacentElement('afterend', f);
    d.onclick = function (e) { var b = e.target.closest('[data-t]'); if (!b) return; if (b.dataset.t === 'plans') openPlans(); else if (b.dataset.t === 'voice') openVoice(); else { var u = LUIcs.google(draft(), tz(), today()); if (u) window.open(u, '_blank', 'noopener'); else toast('📅 ' + L('Avval boshlanish vaqti yoki muddat qo\'ying', 'Set a start time or due date first', 'Сначала укажите время начала или срок')); } };
    $('tp-img-add').onclick = function () { if (signed()) $('tp-file').click(); else openAccountLinkModal(); };
    $('tp-file').onchange = function () { addImgs(this.files); this.value = ''; };
    $('modal-box').addEventListener('paste', function (e) { var fs = Array.prototype.filter.call((e.clipboardData && e.clipboardData.files) || [], function (x) { return /^image\//.test(x.type); }); if (fs.length && signed()) { e.preventDefault(); addImgs(fs); } });
    // Oyna yopilganda saqlanmagan rasmlar o'chiriladi
    new MutationObserver(function () { if (!$('modal-overlay').classList.contains('open') && (fresh.length || busy)) { rm(fresh); fresh = []; owner++; } }).observe($('modal-overlay'), { attributes: true, attributeFilter: ['class'] });
    label();
  }
  function draft() {
    var o = (S.tasks || []).filter(function (x) { return x.id === _editingTaskId; })[0] || {};
    return { id: o.id || 0, name: $('m-name').value.trim() || L('Vazifa', 'Task', 'Задача'), emoji: mEmoji || null, note: $('m-note').value.trim() || null, repeat: mRepeat, days: mDays, dates: mDates, interval: $('m-interval').value, nextDate: $('m-startdate').value, createdAt: today(), postponedTo: _tbPendingDate || o.postponedTo, dueDate: $('m-duedate').value || null, startTime: $('m-start').value || null, endTime: $('m-end').value || null, remindAt: $('m-remind').value || null };
  }
  function label() {
    var d = $('tp-tools'); if (!d) return; var q = function (k) { return d.querySelector('[data-t="' + k + '"]'); }, edit = _editingTaskId !== null && _editingTaskId !== undefined;
    q('plans').textContent = '📋 ' + L('Tayyor rejalar', 'Ready-made plans', 'Готовые планы'); q('voice').textContent = '🎤 ' + L('Ovoz bilan', 'By voice', 'Голосом'); q('gcal').textContent = '📅 Google Calendar';
    q('plans').hidden = edit; q('voice').hidden = edit || !SR; q('gcal').hidden = !edit;
    document.querySelector('#tp-img-field label').textContent = '🖼 ' + L('Rasm (ixtiyoriy)', 'Image (optional)', 'Изображение (необязательно)');
  }
  // script.js openModal()/editTask() ochganda chaqiradi
  function opened(tk) { rm(fresh); fresh = []; owner++; imgs = tk && Array.isArray(tk.imgs) ? tk.imgs.slice(0, MAX) : []; hint(''); mountModal(); label(); drawImgs(); }
  function cardHtml(t) { return t && t.imgs && t.imgs.length ? LUFbImg.html(t.imgs, BK) : ''; }
  window.LUPlus = { opened: opened, applyTo: applyTo, saving: saving, cardHtml: cardHtml, hydrate: function (r) { LUFbImg.hydrate(r); }, plans: openPlans, voice: function () { openModal(); openVoice(); }, hasVoice: !!SR, parse: parse, PLANS: PLANS, planTask: planTask, calendar: download };
  function start() { if (!window._appBooted) { setTimeout(start, 120); return; } mountModal(); mountCal(); try { luOnLang(function () { label(); drawCal(); }); } catch (e) {} setTimeout(sweep, 20000); var u = null; setInterval(function () { var v = signed() ? S.cloudUserId : ''; if (v !== u) { u = v; drawCal(); } }, 2000); }
  start();
})();
