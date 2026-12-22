// ============================================================
// 🏠 BOSH SAHIFA — saytga birinchi marta (yoki akkauntdan chiqib) kirganlar uchun.
// Tepada o'ngda "Kirish"; bosilganda ilovaning o'z kirish oynasi ochiladi. Kirgach yoki "akkauntsiz" bosilgach yo'qoladi.
// <body> boshida, script.js dan OLDIN ishlaydi — shuning uchun darhol chiziladi va o'z matn/til mantig'i bor.
// localStorage 'ludLanding': '1' — hali kirmagan (yana ko'rsatiladi), '0' — ilovaga o'tgan.
// ============================================================
(function () {
  'use strict';
  var KEY = 'ludLanding', root = document.documentElement;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function skip() {
    try {
      if (/[?&](code|error|token_hash|r)=/.test(location.search) || /access_token|error=|#login=|#admin/.test(location.hash)) return true;
      if (sessionStorage.getItem('cloudCleanLogin')) return true;
      for (var i = 0; i < localStorage.length; i++) if (/^sb-.+-auth-token$/.test(localStorage.key(i) || '')) return true;
    } catch (e) { return true; }
    var f = get(KEY); if (f) return f !== '1';
    return get('todolist_app_state') != null; // avvaldan foydalanayotgan odam — ilova darhol ochiladi
  }
  if (skip()) return;
  set('1');

  var T = {
    uz: { login: 'Kirish', h: 'Ishlaringizni o\'yin kabi bajaring', p: 'Vazifa qo\'shing, bajaring, tanga va daraja oling. Yig\'ilgan tangaga o\'zingiz belgilagan mukofotni xarid qiling.', start: 'Bepul boshlash', guest: 'Akkauntsiz sinab ko\'rish', alt: 'LevelUpDay vazifalar sahifasi',
      how: 'Qanday ishlaydi', s: [['Vazifa yozing', 'Qiyinligini tanlaysiz, tangasi shunga qarab belgilanadi.'], ['Bajarib, belgilang', 'Tanga va XP tushadi, ketma-ket kunlar streak bo\'lib yig\'iladi.'], ['Mukofot oling', 'Kino, o\'yin, dam olish — narxini o\'zingiz qo\'yasiz.']],
      inn: 'Ichida nimalar bor', f: [['🎯', 'Maqsadlar', 'Kunlik belgilash va bajarilish foizi bilan.'], ['🍅', 'Pomodoro', 'Bir qurilmada boshlab, boshqasida davom ettirasiz.'], ['📚', 'IELTS, SAT, CEFR', 'Mashq natijalari va imtihongacha qolgan kunlar.'], ['🛡', 'FocusGate', 'Chalg\'ituvchi sayt va ilovalarga vaqt chegarasi.'], ['👥', 'Do\'stlar va reyting', 'Birga musobaqalashasiz.'], ['☁️', 'Hamma qurilmada', 'Telefon va kompyuterda bir xil, internetsiz ham ishlaydi.']],
      end: 'Birinchi vazifangizni hozir yozing' },
    en: { login: 'Log in', h: 'Get things done like a game', p: 'Add a task, finish it, earn coins and levels. Spend the coins on rewards you set yourself.', start: 'Start for free', guest: 'Try without an account', alt: 'LevelUpDay tasks page',
      how: 'How it works', s: [['Write a task', 'Pick its difficulty; that decides how many coins it pays.'], ['Do it and tick it off', 'You get coins and XP, and days in a row build a streak.'], ['Buy a reward', 'A film, a game, a break. You set the price.']],
      inn: 'What\'s inside', f: [['🎯', 'Goals', 'Daily check-ins with a completion percentage.'], ['🍅', 'Pomodoro', 'Start on one device, continue on another.'], ['📚', 'IELTS, SAT, CEFR', 'Practice results and days left to the exam.'], ['🛡', 'FocusGate', 'Time limits for distracting sites and apps.'], ['👥', 'Friends and leaderboard', 'Compete together.'], ['☁️', 'On every device', 'Same on phone and computer, and works offline.']],
      end: 'Write your first task now' },
    ru: { login: 'Войти', h: 'Выполняйте дела как в игре', p: 'Добавьте задачу, выполните её, получите монеты и уровни. Тратьте монеты на награды, которые назначили сами.', start: 'Начать бесплатно', guest: 'Попробовать без аккаунта', alt: 'Страница задач LevelUpDay',
      how: 'Как это работает', s: [['Запишите задачу', 'Выберите сложность — от неё зависит число монет.'], ['Выполните и отметьте', 'Придут монеты и XP, а дни подряд сложатся в серию.'], ['Купите награду', 'Кино, игра, отдых. Цену назначаете вы.']],
      inn: 'Что внутри', f: [['🎯', 'Цели', 'Ежедневные отметки и процент выполнения.'], ['🍅', 'Pomodoro', 'Начните на одном устройстве, продолжите на другом.'], ['📚', 'IELTS, SAT, CEFR', 'Результаты тренировок и дни до экзамена.'], ['🛡', 'FocusGate', 'Лимит времени на отвлекающие сайты и приложения.'], ['👥', 'Друзья и рейтинг', 'Соревнуйтесь вместе.'], ['☁️', 'На всех устройствах', 'Одинаково на телефоне и компьютере, работает и без сети.']],
      end: 'Запишите первую задачу прямо сейчас' }
  };
  var lang = 'en';
  try { var m = (get('todolist_app_state') || '').match(/"language":"(uz|en|ru)"/), n = (navigator.languages || [navigator.language || '']).join(' ').toLowerCase(); lang = m ? m[1] : /(^| )uz/.test(n) ? 'uz' : /^ru| ru/.test(n) ? 'ru' : 'en'; } catch (e) {}
  window._ludFirstLang = lang; // script.js: misol vazifalar ham shu tilda yaratiladi

  var el = document.createElement('div'); el.id = 'landing';
  function draw() {
    var t = T[lang]; el.lang = lang;
    el.innerHTML = '<header class="ld-top"><div class="ld-in"><span class="ld-logo"><img src="icons/logo.svg" alt="" width="30" height="30">LevelUpDay</span>' +
      '<div class="ld-lang" role="group" aria-label="Language">' + ['uz', 'en', 'ru'].map(function (l) { return '<button type="button" data-l="' + l + '" aria-pressed="' + (l === lang) + '">' + l.toUpperCase() + '</button>'; }).join('') + '</div>' +
      '<button type="button" class="ld-btn" data-login>' + t.login + '</button></div></header>' +
      '<main><section class="ld-hero ld-in"><h1>' + t.h + '</h1><p>' + t.p + '</p><div class="ld-cta"><button type="button" class="ld-btn big" data-reg>' + t.start + '</button><button type="button" class="ld-btn big alt" data-guest>' + t.guest + '</button></div>' +
      '<picture><source media="(max-width: 700px)" srcset="img/app-' + lang + '-m.webp"><img class="ld-shot" src="img/app-' + lang + '.webp" alt="' + t.alt + '"></picture></section>' +
      '<section class="ld-in"><h2>' + t.how + '</h2><ol class="ld-steps">' + t.s.map(function (x) { return '<li><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join('') + '</ol></section>' +
      '<section class="ld-in"><h2>' + t.inn + '</h2><ul class="ld-feats">' + t.f.map(function (x) { return '<li><i aria-hidden="true">' + x[0] + '</i><div><b>' + x[1] + '</b><span>' + x[2] + '</span></div></li>'; }).join('') + '</ul></section>' +
      '<section class="ld-in ld-end"><h2>' + t.end + '</h2><button type="button" class="ld-btn big" data-reg>' + t.start + '</button></section></main>' +
      '<footer class="ld-in ld-foot">LevelUpDay</footer>';
  }
  function boot(fn) { // ilova hali yuklanayotgan bo'lsa — tayyor bo'lishi bilan
    var i = 0, go = function () { if (window._appBooted && typeof openAccountLinkModal === 'function') fn(); else if (i++ < 150) setTimeout(go, 100); }; go();
  }
  function openAuth(mode) {
    boot(function () { if (document.getElementById('welcome-survey-modal')) return; openAccountLinkModal(); if (mode === 'register') { wsState.authMode = 'register'; wsRenderStep(); } });
  }
  function leave() {
    set('0'); clearInterval(tm); root.classList.remove('lud-land'); el.remove(); window.scrollTo(0, 0);
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
  }
  el.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.l) {
      lang = window._ludFirstLang = b.dataset.l; draw(); el.querySelector('[data-l="' + lang + '"]').focus();
      boot(function () { try { ludFirstLang(lang); } catch (x) {} });
    } else if ('login' in b.dataset) openAuth('login');
    else if ('reg' in b.dataset) openAuth('register');
    else if ('guest' in b.dataset) { b.disabled = true; boot(leave); }
  });
  draw(); root.classList.add('lud-land'); document.body.insertBefore(el, document.body.firstChild);
  var tm = setInterval(function () {
    try {
      if (window._appBooted && S.cloudLinked) { leave(); return; }
      // Kirish oynasida til almashtirilsa — bosh sahifa ham
      if (window._appBooted && S.profile && S.profile.language && S.profile.language !== lang && T[S.profile.language]) { lang = S.profile.language; draw(); }
    } catch (e) {}
  }, 300);
  // "Akkauntlar" ro'yxatidan "Kirish" bosilgan — oyna darhol ochiladi
  try { if (sessionStorage.getItem('ludLoginEmail')) openAuth('login'); } catch (e) {}
})();
