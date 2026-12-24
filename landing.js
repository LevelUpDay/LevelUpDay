// ============================================================
// 🏠 BOSH SAHIFA ("bir kun": tun → tong → kunduz → kech → tun; tepada jonli namuna) — saytga birinchi marta (yoki akkauntdan chiqib) kirganlar uchun.
// Tepada o'ngda "Kirish"; bosilganda ilovaning o'z kirish oynasi ochiladi. Kirgach yoki "akkauntsiz" bosilgach yo'qoladi.
// <body> boshida, script.js dan OLDIN ishlaydi — shuning uchun darhol chiziladi va o'z matn/til mantig'i bor.
// Akkauntga kirmagan har kimga har yangi kirishda chiqadi; mehmon bo'lib kirsa — shu oyna yopilguncha qayta chiqmaydi (sessionStorage 'ludLanding'='0').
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
    try { if (sessionStorage.getItem(KEY) === '0') return true; } catch (e) {} // shu oynada mehmon bo'lib kirgan (sahifa yangilansa ham ilovada qoladi)
    if (/"cloudLinked":true/.test(get('todolist_app_state') || '')) return true;
    var app = false; try { app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) {}
    return app && get(KEY) === '0'; // o'rnatilgan ilovada mehmondan har safar so'ralmaydi
  }
  window.LULanding = { open: function () { if (!document.getElementById('landing')) run(true); } }; // logotip bosilganda
  if (!skip()) { set('1'); run(false); }

  // again — ilova ichidan (logotipdan) ochildi. Akkaunt ulangan bo'lsa "Kirish/Mehmon" o'rniga faqat "Ilovani ochish"
  function run(again) {
  var mine = false; try { mine = again && !!S.cloudLinked; } catch (e) {}

  // Matn: har til uchun alohida. tasks/shop — jonli namuna (haqiqiy akkauntga yozilmaydi)
  var T = {
    uz: { open: 'Ilovani ochish', gst: 'Mehmon', nav: ['Qanday ishlaydi', 'Imkoniyatlar', 'Savollar'], howH: 'LevelUpDay qanday ishlaydi', how: [['Vazifa yozasiz', 'Qiyinligini tanlaysiz: oson ishga kam, qiyin ishga koʻp tanga beriladi.'], ['Bajarib, belgilaysiz', 'Tanga va XP tushadi. XP yigʻilsa, darajangiz oshadi.'], ['Mukofot olasiz', 'Oʻzingiz yozgan mukofotni tangaga sotib olasiz: kino, oʻyin, dam olish.']],
      faqH: 'Savollar', faq: [['Akkaunt ochish shartmi?', 'Yoʻq. «Mehmon» tugmasini bossangiz, ilova darhol ochiladi. Lekin maʼlumotlaringiz faqat shu qurilmada saqlanadi.'], ['Akkaunt nima beradi?', 'Vazifa va tangalaringiz telefon va kompyuterda bir xil turadi. Doʻstlar va reyting ham ochiladi. Akkaunt ochish bepul.'], ['Tangalar haqiqiy pulmi?', 'Yoʻq. Ular faqat ilova ichida ishlaydi: ishlaringiz uchun olasiz, mukofotlaringizga sarflaysiz.'], ['Telefonga oʻrnatsa boʻladimi?', 'Ha. Saytni telefonda ochib, brauzer menyusidan «Ekranga qoʻshish»ni tanlang. Internetsiz ham ishlaydi.']],
      login: 'Kirish', h: 'Har kuni bir pogʻona yuqori', p: 'Vazifani bajarasiz, tanga olasiz, tangaga oʻzingiz belgilagan mukofotni sotib olasiz.', start: 'Bepul boshlash', guest: 'Akkauntsiz koʻrish',
      tryIt: 'Sinab koʻring: bajarganingizni belgilang', tasks: ['10 daqiqa kitob oʻqidim', '30 daqiqa yugurdim', 'Imtihonga tayyorlandim'], won: 'Quyosh chiqdi! Qolgan pogʻonalar ilovada.', lv: ['Yangi boshlagan', 'Harakat qiluvchi', 'Izchil oʻquvchi', 'Intizomli', 'Ustoz', 'Chempion', 'Legenda'],
      shopH: 'Tangani yoqqan narsangizga sarflang', bal: 'Sizda', shop: ['15 daqiqa dam', 'Serialdan bir qism', 'Bir soat oʻyin'], bought: 'Olindi', none: 'Tanga yoʻqmi? Yuqoridagi vazifalarni belgilang', poor: 'Tanga yetmadi. Haqiqiy hayotdagidek: tanlash kerak.', shopP: 'Ilovada roʻyxatni ham, narxni ham oʻzingiz yozasiz.',
      dayH: 'Bir kun LevelUpDay bilan', day: [['Kunni rejalang', 'Vazifalarga vaqt qoʻyasiz, vaqti kelganda ilova eslatadi.'], ['Diqqatni bir ishga qarating', 'Pomodoro taymerini telefonda boshlab, kompyuterda davom ettirasiz.'], ['Chalgʻituvchi saytlarga chek qoʻying', 'App blocker har bir sayt va ilovaga kunlik vaqt beradi. Vaqt tugasa, yopadi.'], ['Imtihonga yaqinlashing', 'IELTS, SAT va CEFR natijalaringiz, imtihongacha necha kun qolgani bir joyda.'], ['Doʻstlar bilan bellashing', 'Kim koʻproq ish qilganini reyting koʻrsatadi.'], ['Kunni yoping', 'Ketma-ket kunlar seriyaga yigʻiladi. Hammasi telefon va kompyuterda bir xil, internetsiz ham ishlaydi.']],
      v: { t: ['Ingliz tili', 'Sport', 'Loyiha'], left: 'qoldi', min: 'daq', closed: 'yopildi', days: 'kun qoldi', you: 'Siz', row: 'kun ketma-ket', wk: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'] }, alt: 'LevelUpDay vazifalar sahifasi', cap: 'Uch xil dizayn bor, yoqqanini oʻzingiz tanlaysiz', endH: 'Ertangi kun <span class="nb">1-darajadan</span> boshlanadi' },
    en: { open: 'Open the app', gst: 'Guest', nav: ['How it works', 'Features', 'Questions'], howH: 'How LevelUpDay works', how: [['Write a task', 'Pick its difficulty: easy work pays a few coins, hard work pays more.'], ['Do it and tick it off', 'You get coins and XP. Collect enough XP and your level goes up.'], ['Buy a reward', 'Spend coins on rewards you wrote yourself: a film, a game, a break.']],
      faqH: 'Questions', faq: [['Do I need an account?', 'No. Press “Guest” and the app opens right away. Your data then stays on this device only.'], ['What does an account give me?', 'The same tasks and coins on your phone and computer, plus friends and the leaderboard. Creating one is free.'], ['Are the coins real money?', 'No. They only work inside the app: you earn them for tasks and spend them on your rewards.'], ['Can I install it on my phone?', 'Yes. Open the site on your phone and choose “Add to Home screen” in the browser menu. It works offline too.']],
      login: 'Sign in', h: 'One level up, every day', p: 'Finish a task, earn coins, and spend them on rewards you set yourself.', start: 'Start for free', guest: 'Look around first',
      tryIt: 'Try it: tick what you did today', tasks: ['Read for 10 minutes', 'Ran for 30 minutes', 'Studied for my exam'], won: 'The sun is up! The other steps are in the app.', lv: ['Beginner', 'Go-getter', 'Consistent', 'Disciplined', 'Master', 'Champion', 'Legend'],
      shopH: 'Spend your coins on what you love', bal: 'You have', shop: ['15-minute break', 'One episode', 'An hour of gaming'], bought: 'Yours', none: 'No coins yet? Tick the tasks above', poor: 'Not enough coins. Just like real life, you have to choose.', shopP: 'In the app you write the list and set the prices.',
      dayH: 'A day with LevelUpDay', day: [['Plan the day', 'Give your tasks a time and the app reminds you when it comes.'], ['Focus on one thing', 'Start a Pomodoro timer on your phone and continue it on your computer.'], ['Put a limit on distractions', 'App blocker gives each site and app a daily allowance. When it runs out, it closes.'], ['Get closer to your exam', 'IELTS, SAT and CEFR results and the days left, all in one place.'], ['Compete with friends', 'The leaderboard shows who got more done.'], ['Close the day', 'Days in a row build a streak. It is all the same on phone and computer, and works offline.']],
      v: { t: ['English', 'Workout', 'Project'], left: 'left', min: 'min', closed: 'closed', days: 'days left', you: 'You', row: 'days in a row', wk: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] }, alt: 'LevelUpDay tasks page', cap: 'It comes in three designs. Pick the one you like', endH: 'Tomorrow starts at level 1' },
    ru: { open: 'Открыть приложение', gst: 'Гость', nav: ['Как это работает', 'Возможности', 'Вопросы'], howH: 'Как работает LevelUpDay', how: [['Записываете задачу', 'Выбираете сложность: за лёгкое дело монет меньше, за трудное больше.'], ['Выполняете и отмечаете', 'Приходят монеты и XP. Накопите XP — повысится уровень.'], ['Покупаете награду', 'Тратите монеты на награды, которые записали сами: кино, игра, отдых.']],
      faqH: 'Вопросы', faq: [['Нужен ли аккаунт?', 'Нет. Нажмите «Гость», и приложение сразу откроется. Но данные останутся только на этом устройстве.'], ['Что даёт аккаунт?', 'Одинаковые задачи и монеты на телефоне и компьютере, а ещё друзья и рейтинг. Создать его можно бесплатно.'], ['Монеты — это настоящие деньги?', 'Нет. Они работают только внутри приложения: получаете за задачи, тратите на свои награды.'], ['Можно установить на телефон?', 'Да. Откройте сайт на телефоне и выберите «На главный экран» в меню браузера. Работает и без сети.']],
      login: 'Войти', h: 'Каждый день на ступень выше', p: 'Выполняете задачу, получаете монеты и покупаете на них награды, которые назначили сами.', start: 'Начать бесплатно', guest: 'Сначала посмотреть',
      tryIt: 'Попробуйте: отметьте, что сделали', tasks: ['Почитал(а) 10 минут', 'Пробежка 30 минут', 'Подготовка к экзамену'], won: 'Солнце взошло! Остальные ступени в приложении.', lv: ['Новичок', 'Активист', 'Стабильный', 'Собранный', 'Мастер', 'Чемпион', 'Легенда'],
      shopH: 'Тратьте монеты на то, что любите', bal: 'У вас', shop: ['15 минут отдыха', 'Одна серия', 'Час игры'], bought: 'Куплено', none: 'Нет монет? Отметьте задачи выше', poor: 'Не хватает монет. Как в жизни: придётся выбирать.', shopP: 'В приложении вы сами пишете список и ставите цены.',
      dayH: 'Один день с LevelUpDay', day: [['Спланируйте день', 'Назначьте задачам время, и приложение напомнит, когда оно придёт.'], ['Займитесь одним делом', 'Запустите таймер Pomodoro на телефоне и продолжите на компьютере.'], ['Ограничьте отвлечения', 'App blocker даёт каждому сайту и приложению время на день. Закончилось — закрывает.'], ['Приблизьтесь к экзамену', 'Результаты IELTS, SAT и CEFR и сколько дней осталось — в одном месте.'], ['Соревнуйтесь с друзьями', 'Рейтинг покажет, кто сделал больше.'], ['Завершите день', 'Дни подряд складываются в серию. Всё одинаково на телефоне и компьютере, работает и без сети.']],
      v: { t: ['Английский', 'Спорт', 'Проект'], left: 'осталось', min: 'мин', closed: 'закрыто', days: 'дней осталось', you: 'Вы', row: 'дней подряд', wk: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] }, alt: 'Страница задач LevelUpDay', cap: 'Есть три варианта дизайна — выберите свой', endH: 'Завтра начинается <span class="nb">с 1-го</span> уровня' }
  };
  var PAY = [2, 4, 7], COST = [3, 6, 10], HI = [15, 23, 32, 43, 56, 70, 85], ICON = ['🌱', '🔥', '📚', '⚡', '🎓', '🏆', '👑'], HOURS = [7, 9, 14, 17, 20, 22];
  var done = [false, false, false], own = [false, false, false], calm = false, timers = [];
  try { calm = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function count() { return done.filter(Boolean).length; }
  function coins() { var n = 0; done.forEach(function (d, i) { if (d) n += PAY[i]; }); own.forEach(function (d, i) { if (d) n -= COST[i]; }); return n; }
  var lang = 'en';
  try { if (again && T[S.profile.language]) lang = S.profile.language; else { var m = (get('todolist_app_state') || '').match(/"language":"(uz|en|ru)"/), n = (navigator.languages || [navigator.language || '']).join(' ').toLowerCase(); lang = m ? m[1] : /(^| )uz/.test(n) ? 'uz' : /^ru| ru/.test(n) ? 'ru' : 'en'; } } catch (e) {}
  window._ludFirstLang = lang; // script.js: misol vazifalar ham shu tilda yaratiladi

  var el = document.createElement('div'); el.id = 'landing';
  // Kun davomidagi kichik jonli ko'rinishlar
  function visual(i, t) {
    var v = t.v;
    if (i === 0) return '<div class="ld-v ld-plan">' + v.t.map(function (x, k) { return '<p style="--s:' + [0, 26, 52][k] + '%;--w:' + [40, 30, 48][k] + '%"><time>' + ['08:00', '10:30', '13:00'][k] + '</time>' + x + '</p>'; }).join('') + '</div>';
    if (i === 1) return '<div class="ld-v ld-pomo"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="p" cx="60" cy="60" r="52" pathLength="100"/></svg><b data-pomo>24:59</b></div>';
    if (i === 2) return '<div class="ld-v ld-gate"><p><b>YouTube</b><i style="--w:40%"></i><span>18 ' + v.min + ' ' + v.left + '</span></p><p class="off"><b>Instagram</b><i style="--w:100%"></i><span>' + v.closed + '</span></p><p><b>TikTok</b><i style="--w:75%"></i><span>5 ' + v.min + ' ' + v.left + '</span></p></div>';
    if (i === 3) return '<div class="ld-v ld-exam"><div class="bars">' + [['L', 7.5], ['R', 7], ['W', 6], ['S', 6.5]].map(function (x) { return '<p style="--h:' + x[1] / 9 * 100 + '%"><b>' + x[1].toFixed(1) + '</b><i></i><span>' + x[0] + '</span></p>'; }).join('') + '</div><div class="left"><b>42</b><span>' + v.days + '</span></div></div>';
    if (i === 4) return '<ol class="ld-v ld-rank"><li><b>Laylo</b><span>184</span></li><li class="me"><b>' + v.you + '</b><span>171</span></li><li><b>Jasur</b><span>139</span></li></ol>';
    return '<div class="ld-v ld-streak"><p><b>12</b> ' + v.row + '</p><div>' + v.wk.map(function (x, k) { return '<span' + (k < 6 ? ' class="on"' : '') + '>' + x + '</span>'; }).join('') + '</div></div>';
  }
  function draw() {
    var t = T[lang]; el.lang = lang;
    var cta = '<div class="ld-cta">' + (mine ? '<button type="button" class="ld-btn big" data-guest>' + t.open + '</button>' : '<button type="button" class="ld-btn big" data-reg>' + t.start + '</button><button type="button" class="ld-btn big alt" data-guest>' + t.guest + '</button>') + '</div>';
    el.innerHTML = '<div class="ld-sky" aria-hidden="true"><i class="night"></i><i class="dawn"></i><i class="morning"></i><i class="noon"></i><i class="evening"></i><i class="dusk"></i></div>' +
      '<header class="ld-top"><div class="ld-in"><span class="ld-logo"><img src="icons/logo.svg" alt="" width="32" height="32"><span>LevelUpDay</span></span>' +
      '<nav class="ld-nav">' + ['how', 'day', 'faq'].map(function (id, i) { return '<button type="button" data-go="' + id + '">' + t.nav[i] + '</button>'; }).join('') + '</nav>' +
      '<div class="ld-lang" role="group" aria-label="Language">' + ['uz', 'en', 'ru'].map(function (l) { return '<button type="button" data-l="' + l + '" aria-pressed="' + (l === lang) + '">' + l.toUpperCase() + '</button>'; }).join('') + '</div>' +
      (mine ? '<button type="button" class="ld-btn" data-guest>' + t.open + '</button>' : '<button type="button" class="ld-btn alt" data-guest>' + t.gst + '</button><button type="button" class="ld-btn" data-login>' + t.login + '</button>') + '</div></header><main>' +
      // 1. Tong: vazifa belgilansa quyosh chiqadi, qahramon pog'onadan ko'tariladi
      '<section class="ld-hero" data-phase="hero"><div class="ld-sun" aria-hidden="true"><i></i></div>' +
      '<div class="ld-stairs" aria-hidden="true">' + HI.map(function (h, i) { return '<div class="st" style="--h:' + h + '%"><em>' + ICON[i] + '</em><b>' + (i + 1) + '</b><span>' + t.lv[i] + '</span></div>'; }).join('') +
      '<div class="ld-hero-man"><svg viewBox="0 0 60 72"><path class="leg" d="M22 58v10M38 58v10"/><rect x="6" y="6" width="48" height="54" rx="22"/><path class="scarf" d="M7 40q23 12 46 0v7q-23 12-46 0z"/><circle class="w" cx="22" cy="27" r="7.5"/><circle class="w" cx="40" cy="27" r="7.5"/><g class="eye"><circle cx="23" cy="27" r="3.6"/><circle cx="41" cy="27" r="3.6"/></g></svg></div></div>' +
      '<div class="ld-in"><div class="ld-lead"><h1>' + t.h + '</h1><p>' + t.p + '</p>' +
      '<div class="ld-try"><div class="hd"><span data-msg aria-live="polite">' + t.tryIt + '</span><strong data-coins></strong></div>' +
      t.tasks.map(function (x, i) { return '<button type="button" class="ld-task" data-task="' + i + '"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.6 4.6L19 7.6"/></svg></i><span>' + x + '</span><b>+' + PAY[i] + '</b></button>'; }).join('') + '</div>' +
      cta + '</div></div></section>' +
      '<section class="ld-how ld-in" id="ld-how" data-phase="morning"><h2>' + t.howH + '</h2><ol>' + t.how.map(function (x) { return '<li><h3>' + x[0] + '</h3><p>' + x[1] + '</p></li>'; }).join('') + '</ol></section>' +
      // 2. Ertalab: yig'ilgan tangani sarflash
      '<section class="ld-shop ld-in" data-phase="morning"><h2>' + t.shopH + '</h2><p class="bal"><span>' + t.bal + '</span> <strong data-coins></strong> <button type="button" class="ld-link" data-up>' + t.none + '</button></p><div class="ld-tix">' +
      t.shop.map(function (x, i) { return '<button type="button" class="ld-tik t' + i + '" data-buy="' + i + '"><span class="art" aria-hidden="true">' + ART[i] + '</span><b>' + x + '</b><span class="pr"><i class="coin" aria-hidden="true"></i>' + COST[i] + '</span><em aria-hidden="true">' + t.bought + '</em></button>'; }).join('') + '</div><p class="note" data-note aria-live="polite">' + t.shopP + '</p></section>' +
      // 3. Kun: soat va quyosh varaqlash bilan yuradi
      '<section class="ld-day ld-in" id="ld-day"><h2 data-phase="morning">' + t.dayH + '</h2><div class="ld-dayg"><div class="ld-clock" aria-hidden="true"><svg viewBox="0 0 400 210"><path d="M20 200A180 180 0 0 1 380 200"/><path class="gone" pathLength="100" d="M20 200A180 180 0 0 1 380 200"/></svg><i class="orb"></i><b data-clock>07:00</b></div><div class="ld-hrs">' +
      t.day.map(function (x, i) { return '<article data-phase="' + ['morning', 'morning', 'noon', 'evening', 'dusk', 'night'][i] + '" data-h="' + HOURS[i] + '"><time>' + ('0' + HOURS[i]).slice(-2) + ':00</time><h3>' + x[0] + '</h3><p>' + x[1] + '</p>' + visual(i, t) + '</article>'; }).join('') + '</div></div></section>' +
      // 4. Tun: haqiqiy ilova va boshlash
      '<section class="ld-end ld-in" data-phase="night"><div class="ld-dev"><img class="pc" loading="lazy" width="1920" height="1068" src="img/app-' + lang + '.webp?v=2" alt="' + t.alt + '"><img class="ph" loading="lazy" width="780" height="1560" src="img/app-' + lang + '-m.webp?v=2" alt=""></div><p class="ld-cap">' + t.cap + '</p><div class="ld-faq" id="ld-faq"><h2>' + t.faqH + '</h2><div>' + t.faq.map(function (x) { return '<details><summary>' + x[0] + '</summary><p>' + x[1] + '</p></details>'; }).join('') + '</div></div><h2>' + t.endH + '</h2>' + cta + '<p class="ld-legal"><a href="privacy.html?l=' + lang + '">' + ({ uz: 'Maxfiylik siyosati', en: 'Privacy policy', ru: 'Политика конфиденциальности' })[lang] + '</a></p></section></main>';
    paint(); onScroll();
  }
  // Mukofot rasmlari (chiziqli, rangi CSS'dan)
  var ART = ['<svg viewBox="0 0 80 60"><path d="M14 22h40v14a16 16 0 0 1-16 16h-8a16 16 0 0 1-16-16zM54 26h6a8 8 0 0 1 0 16h-7M26 14q-4-4 0-9M40 14q-4-4 0-9"/></svg>',
    '<svg viewBox="0 0 80 60"><rect x="10" y="14" width="60" height="38" rx="5"/><path d="M28 5l12 9 12-9M35 25l14 8-14 8z"/></svg>',
    '<svg viewBox="0 0 80 60"><path d="M24 16h32a16 16 0 0 1 15 21l-3 9a7 7 0 0 1-12 2l-6-8H30l-6 8a7 7 0 0 1-12-2l-3-9a16 16 0 0 1 15-21zM26 23v10M21 28h10M52 25h.1M58 31h.1"/></svg>'];
  function $$(q) { return Array.prototype.slice.call(el.querySelectorAll(q)); }
  // Namuna holatini (belgilangan vazifalar, tanga, sotib olinganlar) ekranga chiqarish
  function paint() {
    var t = T[lang], n = count(), c = coins(), man = el.querySelector('.ld-hero-man');
    el.style.setProperty('--d', n / 3);
    $$('[data-task]').forEach(function (b, i) { b.setAttribute('aria-pressed', done[i]); });
    $$('.st').forEach(function (s, i) { s.classList.toggle('lit', i <= n); });
    man.style.left = (n + .5) / 7 * 100 + '%'; man.style.bottom = HI[n] + '%';
    $$('[data-coins]').forEach(function (x) { x.innerHTML = '<i class="coin" aria-hidden="true"></i>' + c; });
    el.querySelector('[data-msg]').textContent = n === 3 ? t.won : t.tryIt;
    el.querySelector('.ld-hero').classList.toggle('won', n === 3);
    el.querySelector('[data-up]').hidden = n > 0;
    $$('[data-buy]').forEach(function (b, i) { b.setAttribute('aria-pressed', own[i]); b.classList.toggle('no', !own[i] && c < COST[i]); });
  }
  function toggleTask(i, b) {
    done[i] = !done[i];
    if (coins() < 0) own = [false, false, false]; // belgini olib tashladi — xaridlar ham qaytadi
    paint();
    if (calm) return;
    var man = el.querySelector('.ld-hero-man svg');
    if (man.animate) man.animate([{ transform: 'none' }, { transform: 'translateY(6px) scale(1.12,.85)', offset: .15 }, { transform: 'translateY(-70px) scale(.94,1.08)', offset: .5 }, { transform: 'translateY(4px) scale(1.1,.88)', offset: .85 }, { transform: 'none' }], { duration: 720, easing: 'ease-in-out' });
    if (done[i]) fly(b.querySelector('b'), el.querySelector('.ld-try [data-coins]'), PAY[i]);
  }
  function fly(from, to, n) {
    var a = from.getBoundingClientRect(), z = to.getBoundingClientRect();
    for (var k = 0; k < n; k++) (function (k) {
      var c = document.createElement('i'); c.className = 'coin ld-fly'; c.style.left = a.left + 'px'; c.style.top = a.top + 'px'; el.appendChild(c);
      if (!c.animate) { c.remove(); return; }
      var dx = z.left - a.left, dy = z.top - a.top, sx = (Math.random() - .5) * 120, sy = -40 - Math.random() * 70;
      c.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + sx + 'px,' + sy + 'px) rotateY(200deg)', opacity: 1, offset: .45 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) rotateY(540deg)', opacity: .9 }], { duration: 750 + k * 60, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'both' }).onfinish = function () { c.remove(); };
    })(k);
  }
  function buy(i, b) {
    var t = T[lang], note = el.querySelector('[data-note]');
    if (own[i]) own[i] = false;
    else if (coins() >= COST[i]) { own[i] = true; note.textContent = t.shopP; }
    else { note.textContent = count() ? t.poor : t.none; if (!calm && b.animate) b.animate([{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], 320); }
    paint();
  }
  // Varaqlash: osmon rangi, soat va quyosh o'rni
  var raf = 0;
  function onScroll() { if (!raf) raf = requestAnimationFrame(sync); }
  function sync() {
    raf = 0; if (!el.isConnected) return;
    var H = el.clientHeight, ph = 'hero';
    $$('[data-phase]').forEach(function (s) { if (s.getBoundingClientRect().top < H * .75) ph = s.dataset.phase; });
    if (el.dataset.at !== ph) el.dataset.at = ph;
    var arts = $$('[data-h]'), y = H * .5, h = HOURS[0], prev = null;
    arts.forEach(function (a) {
      var r = a.getBoundingClientRect(), c = r.top + r.height / 2, v = +a.dataset.h;
      if (c <= y) h = v; else if (prev && prev.c <= y) h = prev.v + (v - prev.v) * (y - prev.c) / (c - prev.c);
      a.classList.toggle('on', r.top < H * .8); prev = { c: c, v: v };
    });
    var m = Math.round(h * 12) * 5, p = (h - 6) / 17, clk = el.querySelector('[data-clock]'), tx = ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2);
    if (clk.textContent !== tx) clk.textContent = tx;
    var box = el.querySelector('.ld-clock'); box.style.setProperty('--p', p); box.style.setProperty('--x', (200 - 180 * Math.cos(Math.PI * p)) / 4 + '%'); box.style.setProperty('--y', (200 - 180 * Math.sin(Math.PI * p)) / 2.1 + '%');
  }
  el.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  // Qahramonning ko'zi sichqonchaga qaraydi
  if (!calm) el.addEventListener('pointermove', function (e) {
    var g = el.querySelector('.eye'); if (!g || el.scrollTop > el.clientHeight) return;
    var r = g.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top, e.clientX - r.left); g.style.transform = 'translate(' + Math.cos(a) * 3 + 'px,' + Math.sin(a) * 3 + 'px)';
  }, { passive: true });
  var sec = 1499;
  timers.push(setInterval(function () { var x = el.querySelector('[data-pomo]'); if (!x || document.hidden) return; sec = sec > 0 ? sec - 1 : 1500; x.textContent = Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2); }, 1000));
  function boot(fn) { // ilova hali yuklanayotgan bo'lsa — tayyor bo'lishi bilan
    var i = 0, go = function () { if (window._appBooted && typeof openAccountLinkModal === 'function') fn(); else if (i++ < 150) setTimeout(go, 100); }; go();
  }
  function openAuth(mode) {
    boot(function () { if (document.getElementById('welcome-survey-modal')) return; openAccountLinkModal(); if (mode === 'register') { wsState.authMode = 'register'; wsRenderStep(); } });
  }
  function esc(e) { if (e.key === 'Escape' && !document.getElementById('welcome-survey-modal')) leave(); }
  function leave() {
    document.removeEventListener('keydown', esc); window.removeEventListener('popstate', leave);
    set('0'); try { sessionStorage.setItem(KEY, '0'); S.welcomeSurveyDone = true; } catch (e) {} clearInterval(tm); timers.forEach(clearInterval); window.removeEventListener('resize', onScroll); root.classList.remove('lud-land'); el.remove(); window.scrollTo(0, 0);
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
  }
  el.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.task) toggleTask(+b.dataset.task, b);
    else if (b.dataset.buy) buy(+b.dataset.buy, b);
    else if (b.dataset.go) { var sec2 = document.getElementById('ld-' + b.dataset.go); el.scrollTo({ top: el.scrollTop + sec2.getBoundingClientRect().top - 40, behavior: calm ? 'auto' : 'smooth' }); }
    else if ('up' in b.dataset) el.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    else if (b.dataset.l) {
      lang = window._ludFirstLang = b.dataset.l; draw(); el.querySelector('[data-l="' + lang + '"]').focus();
      boot(function () { try { ludFirstLang(lang); } catch (x) {} });
    } else if ('login' in b.dataset) openAuth('login');
    else if ('reg' in b.dataset) openAuth('register');
    else if ('guest' in b.dataset) { b.disabled = true; boot(leave); }
  });
  document.body.insertBefore(el, document.body.firstChild); root.classList.add('lud-land'); draw();
  if (again) { document.addEventListener('keydown', esc); window.addEventListener('popstate', leave); try { el.querySelector('.ld-top [data-guest]').focus({ preventScroll: true }); } catch (e) {} }
  var tm = setInterval(function () {
    try {
      if (!mine && window._appBooted && S.cloudLinked) { leave(); return; }
      // Kirish oynasida til almashtirilsa — bosh sahifa ham
      if (window._appBooted && S.profile && S.profile.language && S.profile.language !== lang && T[S.profile.language]) { lang = S.profile.language; draw(); }
    } catch (e) {}
  }, 300);
  // "Akkauntlar" ro'yxatidan "Kirish" bosilgan — oyna darhol ochiladi
  try { if (sessionStorage.getItem('ludLoginEmail')) openAuth('login'); } catch (e) {}
  }
})();
