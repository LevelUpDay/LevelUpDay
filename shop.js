// 🛍 DO'KON va STUDIYA (v186). extras.js dan OLDIN yuklanadi: mahsulotlar ro'yxati (LUShopData) shu yerda, hisob-kitob va
// qo'llash extras.js da (LUShopCore). Yangi mahsulot: ITEMS ga qator + shop.css ga ko'rinishi. Sotuvdan olish: id ni OLD ga qo'shing.
(function () {
  'use strict';
  function L(uz, en, ru) { try { if (typeof _cl === 'function') return _cl(uz, en, ru); } catch (e) {} return en; }
  function A(a) { return a ? L(a[0], a[1], a[2]) : ''; }
  function H(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ============================== MAHSULOTLAR ==============================
  function T(id, icon, price, uz, en, ru) { // unvon
    return Object.assign({ id: 't_' + id, kind: 'title', v: id, icon: icon, n: [uz, en, ru], tv: [icon + ' ' + uz, icon + ' ' + en, icon + ' ' + ru] }, price);
  }
  var ITEMS = [
    // 🖼 Tinch fonlar — kunduzgi va tungi rejimda ham ishlaydi (html[data-x-wall])
    { id: 'w_dots', kind: 'wall', v: 'dots', icon: '⚪', coins: 40, n: ['Nuqtali daftar', 'Dotted notebook', 'Блокнот в точку'], d: ['Bullet-journal daftaridek mayda nuqtalar', 'Tiny dots, like a bullet journal', 'Мелкие точки, как в bullet journal'] },
    { id: 'w_grid', kind: 'wall', v: 'grid', icon: '📓', coins: 40, n: ['Katak daftar', 'Squared notebook', 'Тетрадь в клетку'], d: ['Maktab daftaridagi yengil kataklar', 'Light squares from a school notebook', 'Лёгкая клетка школьной тетради'] },
    { id: 'w_latte', kind: 'wall', v: 'latte', icon: '☕', coins: 55, n: ['Sutli qahva', 'Latte', 'Латте'], d: ['Iliq, yumshoq rang o\'tishi', 'A warm, soft wash of color', 'Тёплый мягкий перелив'] },
    { id: 'w_leaf', kind: 'wall', v: 'leaf', icon: '🍂', coins: 70, n: ['Kuz barglari', 'Autumn leaves', 'Осенние листья'], d: ['Ingichka chiziqli novda va barglar', 'Fine line-drawn twigs and leaves', 'Тонкие веточки и листья'] },
    { id: 'w_dunes', kind: 'wall', v: 'dunes', icon: '🏜', coins: 85, n: ['Qum tepalari', 'Dunes', 'Дюны'], d: ['Ekran pastida yotgan iliq qum tepalari', 'Warm dunes resting at the bottom of the screen', 'Тёплые дюны внизу экрана'] },
    { id: 'w_mount', kind: 'wall', v: 'mount', icon: '🏔', coins: 85, n: ['Tong va tog\'lar', 'Mountain dawn', 'Рассвет в горах'], d: ['Uzoq tog\'lar ortidan chiqayotgan quyosh', 'The sun rising behind distant peaks', 'Солнце встаёт за дальними горами'] },
    { id: 'w_girih', kind: 'wall', v: 'girih', icon: '✴️', gems: 7, n: ['Girih naqshi', 'Girih pattern', 'Гирих'], d: ['Registon koshinlaridagi sakkiz qirrali yulduzlar', 'Eight-pointed stars from Registan tilework', 'Восьмиконечные звёзды с изразцов Регистана'] },
    { id: 'w_atlas', kind: 'wall', v: 'atlas', icon: '🧵', gems: 9, n: ['Atlas mato', 'Ikat fabric', 'Атлас'], d: ['O\'zbek atlasining naqshi, sokin jigar rangda', 'The Uzbek ikat pattern in calm browns', 'Узор узбекского атласа в спокойных коричневых тонах'] },
    // 🖼 Ramkalar
    { id: 'f_latte', kind: 'frame', v: 'latte', icon: '🥛', coins: 40, n: ['Sutli ramka', 'Cream frame', 'Кремовая рамка'] },
    { id: 'f_stitch', kind: 'frame', v: 'stitch', icon: '🪡', coins: 50, n: ['Tikilgan ramka', 'Stitched frame', 'Рамка-строчка'] },
    { id: 'f_beads', kind: 'frame', v: 'beads', icon: '📿', coins: 65, n: ['Munchoq ramka', 'Beaded frame', 'Рамка из бусин'] },
    { id: 'f_bronze', kind: 'frame', v: 'bronze', icon: '🥉', coins: 80, n: ['Bronza ramka', 'Bronze frame', 'Бронзовая рамка'] },
    { id: 'f_silver', kind: 'frame', v: 'silver', icon: '🥈', coins: 100, n: ['Kumush ramka', 'Silver frame', 'Серебряная рамка'] },
    { id: 'f_royal', kind: 'frame', v: 'royal', icon: '🏵', gems: 10, n: ['Saroy ramkasi', 'Royal frame', 'Королевская рамка'] },
    // ✏️ Nik ranglari
    { id: 'n_caramel', kind: 'nick', v: 'caramel', icon: '🍮', coins: 30, n: ['Karamel nik', 'Caramel nickname', 'Карамельный ник'] },
    { id: 'n_rosegold', kind: 'nick', v: 'rosegold', icon: '🌷', coins: 50, n: ['Pushti oltin nik', 'Rose gold nickname', 'Ник «розовое золото»'] },
    { id: 'n_dusk', kind: 'nick', v: 'dusk', icon: '🌆', coins: 60, n: ['Shom nik', 'Dusk nickname', 'Сумеречный ник'] },
    { id: 'n_plum', kind: 'nick', v: 'plum', icon: '🫐', coins: 50, n: ['Olxo\'ri nik', 'Plum nickname', 'Сливовый ник'] },
    { id: 'n_honey', kind: 'nick', v: 'honey', icon: '🍯', gems: 6, n: ['Asal nik (jilvali)', 'Honey nickname (shimmer)', 'Медовый ник (с блеском)'] },
    // 🏅 Nishonlar
    { id: 'b_coffee', kind: 'badge', v: '☕', icon: '☕', coins: 35, n: ['Qahva', 'Coffee', 'Кофе'] },
    { id: 'b_book', kind: 'badge', v: '📖', icon: '📖', coins: 35, n: ['Kitob', 'Book', 'Книга'] },
    { id: 'b_flower', kind: 'badge', v: '🌻', icon: '🌻', coins: 40, n: ['Kungaboqar', 'Sunflower', 'Подсолнух'] },
    { id: 'b_target', kind: 'badge', v: '🎯', icon: '🎯', coins: 45, n: ['Nishon', 'Bullseye', 'Мишень'] },
    { id: 'b_cap', kind: 'badge', v: '🎓', icon: '🎓', gems: 6, n: ['Bitiruvchi', 'Graduate', 'Выпускник'] },
    // 🏷 Unvonlar
    T('student', '🎓', { coins: 35 }, 'Tirishqoq talaba', 'Keen student', 'Усердный студент'),
    T('calm', '☕', { coins: 45 }, 'Sokin fokus', 'Calm focus', 'Спокойный фокус'),
    T('onepct', '📈', { coins: 55 }, 'Har kuni 1%', '1% every day', '1% каждый день'),
    T('keeper', '🤝', { coins: 65 }, 'So\'zida turadi', 'Keeps promises', 'Держит слово'),
    T('band9', '🏅', { gems: 9 }, 'Yuqori ball ovchisi', 'Top score hunter', 'Охотник за баллами'),
    // 🎨 Ilova ranglari — hammasida oq yozuv o'qiladi
    { id: 'c_caramel', kind: 'theme', v: '#A46B3B', icon: '🟤', coins: 50, n: ['Karamel', 'Caramel', 'Карамель'] },
    { id: 'c_mocha', kind: 'theme', v: '#8B5E3C', icon: '🟤', coins: 50, n: ['Mokko', 'Mocha', 'Мокко'] },
    { id: 'c_clay', kind: 'theme', v: '#AD6239', icon: '🧱', coins: 55, n: ['Sopol', 'Clay', 'Терракота'] },
    { id: 'c_wheat', kind: 'theme', v: '#8F6F36', icon: '🌾', coins: 55, n: ['Bug\'doy', 'Wheat', 'Пшеница'] },
    { id: 'c_lav', kind: 'theme', v: '#7A68B5', icon: '🪻', coins: 60, n: ['Lavanda', 'Lavender', 'Лаванда'] },
    { id: 'c_sky', kind: 'theme', v: '#4479AD', icon: '🌤', coins: 60, n: ['Osmon', 'Sky', 'Небо'] },
    { id: 'c_dusty', kind: 'theme', v: '#AD5D77', icon: '🌸', coins: 60, n: ['Xira pushti', 'Dusty rose', 'Пыльная роза'] },
    { id: 'c_ink', kind: 'theme', v: '#56708F', icon: '🖋', coins: 60, n: ['Siyoh', 'Ink', 'Чернила'] },
    { id: 'c_plum', kind: 'theme', v: '#8A5A83', icon: '🫐', gems: 5, n: ['Olxo\'ri', 'Plum', 'Слива'] },
    // 🧩 Kartalar ko'rinishi
    { id: 'ui_paper', kind: 'uistyle', v: 'paper', icon: '📒', coins: 95, n: ['Daftar varag\'i', 'Notebook page', 'Страница тетради'], d: ['Kartalar chiziqli varaqqa o\'xshaydi, chetida hoshiya', 'Cards look like ruled paper with a margin line', 'Карточки как разлинованный лист с полями'] },
    { id: 'ui_line', kind: 'uistyle', v: 'line', icon: '✏️', coins: 80, n: ['Ingichka chiziq', 'Thin outline', 'Тонкий контур'], d: ['Kartalarda faqat hoshiya — fon ko\'rinib turadi', 'Outline-only cards that let the background through', 'Только контур — фон виден сквозь карточки'] },
    // 🎉 Vazifa bajarilganda
    { id: 'e_leaves', kind: 'effect', v: '🍂🍁', icon: '🍁', coins: 55, n: ['Kuz barglari', 'Autumn leaves', 'Осенние листья'] },
    { id: 'e_gold', kind: 'effect', v: '✦✧✦', c: ['#E0B04B', '#F2D48A', '#C08A3E'], icon: '✨', coins: 65, n: ['Oltin zarra', 'Gold dust', 'Золотая пыль'] },
    { id: 'e_shapes', kind: 'effect', v: '●▲■◆', c: ['#C98B5A', '#E8C79A', '#8FA9C9', '#D79AAA'], icon: '🔺', coins: 60, n: ['Shakllar', 'Shapes', 'Фигуры'] },
    { id: 'e_coffee', kind: 'effect', v: '☕🤎', icon: '☕', coins: 50, n: ['Qahva tanaffusi', 'Coffee break', 'Кофе-пауза'] }
  ];
  // 🗄 Sotuvdan olingan: neon/porloq, takror yoki saytga mos emas. Sotib olganda qoladi va ishlaydi (fonlar — designs.js, effektlar — effects.js)
  var OLD = ['f_ocean', 'f_ice', 'n_ocean', 'f_neon', 'f_fire', 'f_rainbow', 'f_matrix', 'f_lava', 'f_galaxy', 'n_mint', 'n_rainbow', 'n_lava', 'n_ice', 'n_neon', 'n_aurora',
    't_machine', 't_sniper', 't_zen', 't_rocket', 't_lion', 't_genius', 't_unstop', 't_wolf', 't_diamond',
    'c_ocean', 'c_forest', 'c_sunset', 'c_rose', 'c_gold', 'c_crimson', 'c_teal', 'c_lime', 'e_hearts', 'e_fire', 'e_party', 'e_space', 'e_magic',
    'b_unicorn', 'b_gem', 'b_dragon', 'ui_classic', 'ui_bubble', 'ui_neon', 'ui_retro', 'ui_aurora'];
  window.LUShopData = { items: ITEMS, old: OLD };

  // 🧺 Tayyor to'plamlar: bitta bosishda butun ko'rinish. Kalitlar — S.shop dagi kabi (design: fon id)
  var SETS = [
    { id: 'latte', n: ['Sutli qahva', 'Latte', 'Латте'], d: ['Iliq va sokin', 'Warm and calm', 'Тепло и спокойно'], s: { wall: 'w_latte', theme: 'c_caramel', frame: 'f_latte', nick: 'n_caramel', badge: 'b_coffee', title: 't_calm', effect: 'e_coffee' } },
    { id: 'note', n: ['Talaba daftari', 'Student notebook', 'Тетрадь студента'], d: ['Katak varaq, siyoh rang', 'Squared paper and ink', 'Клетка и чернила'], s: { wall: 'w_grid', theme: 'c_ink', uistyle: 'ui_paper', frame: 'f_stitch', badge: 'b_book', title: 't_student' } },
    { id: 'samarkand', n: ['Samarqand', 'Samarkand', 'Самарканд'], d: ['Girih naqshi va oltin', 'Girih tiles and gold', 'Гирих и золото'], s: { wall: 'w_girih', theme: 'c_sky', frame: 'f_royal', nick: 'n_gold', effect: 'e_gold' } },
    { id: 'atlas', n: ['Atlas', 'Ikat', 'Атлас'], d: ['Milliy mato naqshi', 'National fabric pattern', 'Национальный узор'], s: { wall: 'w_atlas', theme: 'c_clay', frame: 'f_beads', nick: 'n_rosegold', badge: 'b_flower' } },
    { id: 'dawn', n: ['Tog\'da tong', 'Mountain dawn', 'Утро в горах'], d: ['Erta turadiganlarga', 'For early birds', 'Для ранних пташек'], s: { wall: 'w_mount', theme: 'c_mocha', uistyle: 'ui_soft', frame: 'f_bronze', nick: 'n_dusk', title: 't_early' } },
    { id: 'night', n: ['Tungi osmon', 'Night sky', 'Ночное небо'], d: ['Jonli shafaq, shisha kartalar', 'Live aurora, glass cards', 'Живое сияние и стекло'], s: { design: 'aurora', theme: 'c_lav', uistyle: 'ui_glass', frame: 'f_silver', nick: 'n_plum', badge: 'b_moon', title: 't_owl' } }
  ];

  // ============================== UMUMIY ==============================
  var KEYS = ['theme', 'nick', 'frame', 'badge', 'title', 'effect', 'uistyle', 'wall'], TRY_SEC = 60;
  var PRICE = { theme: { coins: 55 }, nick: { coins: 35 }, nick2: { gems: 5 }, frame: { coins: 40 }, frame2: { gems: 5 } }; // o'z rangi
  var CUSTOM = { theme: 'c_custom', nick: 'n_custom', frame: 'f_custom' };
  function K(k) {
    return { wall: L('Tinch', 'Calm', 'Спокойные'), design: L('Jonli', 'Live', 'Живые'), frame: L('Ramka', 'Frame', 'Рамка'), nick: L('Nik rangi', 'Nickname', 'Цвет ника'), badge: L('Nishon', 'Badge', 'Значок'), title: L('Unvon', 'Title', 'Титул'),
      theme: L('Asosiy rang', 'Main color', 'Основной цвет'), uistyle: L('Kartalar', 'Cards', 'Карточки'), ufx: L('Tugma va ekran', 'Buttons & screen', 'Кнопки и экран'), effect: L('Vazifa bajarilganda', 'When a task is done', 'При выполнении') }[k];
  }
  function groups() {
    return [{ id: 'sets', e: '🧺', n: L('To\'plam', 'Sets', 'Наборы') }, { id: 'bg', e: '🖼', n: L('Fon', 'Backdrop', 'Фон'), k: ['wall', 'design'] }, { id: 'me', e: '🙂', n: L('Profil', 'Profile', 'Профиль'), k: ['frame', 'nick', 'badge', 'title'] },
      { id: 'color', e: '🎨', n: L('Rang', 'Color', 'Цвет'), k: ['theme', 'uistyle'] }, { id: 'fx', e: '✨', n: L('Effekt', 'Effects', 'Эффекты'), k: ['ufx', 'effect'] }];
  }
  function C() { return window.LUShopCore; }
  function st() { return C().state(); }
  function item(id) { return id ? C().items.find(function (x) { return x.id === id; }) || null : null; }
  function own(id) { if (id && id.indexOf('d_') === 0) return !!(window.LUDesign && window.LUDesign.isOwned(id.slice(2))); return st().owned.indexOf(id) !== -1; }
  function nm(it) { return A(it.n).replace(/^[^:]+:\s*/, ''); }
  function curD() { return window.LUDesign ? window.LUDesign.current() : 'default'; }
  function coins() { return S.coins || 0; }
  function gems() { return typeof gemsAvailable === 'function' ? gemsAvailable() : S.gems || 0; }
  function cost(it) { return it.gems ? { gems: it.gems } : { coins: it.coins || 0 }; }
  function money(p) { return p.gems ? p.gems + ' 💎' : (p.coins || 0) + ' 🪙'; }
  function user() { try { return getDisplayUsername() || 'Nick'; } catch (e) { return 'Nick'; } }
  function click() { try { SFX.click(); } catch (e) {} }
  // Bo'limdagi mahsulotlar: sotuvdagilar + (eski bo'lsa) faqat egasidagilar; arzonidan qimmatiga
  function list(kind) {
    var a = C().items.filter(function (x) { return x.kind === kind && !x.hidden && x.id !== 'ui_classic' && (!x.old || own(x.id)); });
    var w = function (x) { return (x.old ? 1e6 : 0) + (x.gems ? 1e4 + x.gems : x.coins || 0); };
    return a.sort(function (x, y) { return w(x) - w(y); });
  }
  function isOn(it) {
    var s = st();
    if (it.kind === 'design') return curD() === it.v;
    if (it.kind === 'ufx') return own(it.id) && (s.ufx || []).indexOf(it.id) !== -1;
    return s[it.kind] === it.id && (it.kind !== 'wall' || curD() === 'default');
  }
  // Hozir kiyilgan hamma narsa
  function now() {
    var s = st(), o = { design: curD(), ufx: (Array.isArray(s.ufx) ? s.ufx : []).slice(), custom: JSON.parse(JSON.stringify(s.custom || {})) };
    if (o.custom.accent && !o.custom.theme) o.custom.theme = { a: o.custom.accent };
    KEYS.forEach(function (k) { o[k] = s[k] || null; });
    if (o.design !== 'default') o.wall = null;
    return o;
  }
  function put(look, it) { // bitta mahsulotni ko'rinishga qo'yish
    if (it.kind === 'design') { look.design = it.v; look.wall = null; }
    else if (it.kind === 'ufx') { if (look.ufx.indexOf(it.id) === -1) look.ufx.push(it.id); }
    else { look[it.kind] = it.id; if (it.kind === 'wall') look.design = 'default'; }
    return look;
  }

  // Rang tanlanmaganda sahifa dizaynining o'z rangi
  function baseAccent() {
    var r = document.documentElement, t = r.getAttribute('data-x-theme'), v = r.style.getPropertyValue('--accent'), out;
    if (t) { r.removeAttribute('data-x-theme'); r.style.removeProperty('--accent'); }
    out = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#A06A3B';
    if (t) { r.setAttribute('data-x-theme', t); r.style.setProperty('--accent', v); }
    return out;
  }
  function pair(look, k) { var c = look.custom && look.custom[k]; return c && c.a ? c : null; }
  function accentOf(look) {
    if (look.theme === 'c_custom') return (pair(look, 'theme') || {}).a || baseAccent();
    var it = item(look.theme); return it ? it.v : baseAccent();
  }
  function frameOf(look) {
    var f = item(look.frame); if (!f) return ['', ''];
    if (f.v !== 'custom') return [' xf-' + f.v, ''];
    var c = pair(look, 'frame'); return c ? [' xf-custom', '--xcf1:' + c.a + ';--xcf2:' + (c.b || c.a) + ';'] : ['', ''];
  }
  function nickOf(look) {
    var n = item(look.nick), b = item(look.badge), h = H(user()), c = pair(look, 'nick');
    if (n) h = n.v === 'custom' ? (c ? '<span class="xn-custom" style="--xcn1:' + c.a + ';--xcn2:' + (c.b || c.a) + '">' + h + '</span>' : h) : '<span class="xn-' + n.v + '">' + h + '</span>';
    return h + (b ? '<span class="x-nbadge">' + b.v + '</span>' : '');
  }
  // 📱 Ilovaning kichik jonli namunasi
  function scene(look, big) {
    var f = frameOf(look), t = item(look.title), u = item(look.uistyle), w = item(look.wall), live = look.design && look.design !== 'default';
    var row = function (txt, done, p, x) { return '<div class="sc-task' + (done ? ' done' : '') + (x ? ' xtra' : '') + '"><button type="button" class="sc-ck" tabindex="-1" aria-hidden="true">' + (done ? '✓' : '') + '</button><span>' + H(txt) + '</span><em>+' + p + ' 🪙</em></div>'; };
    return '<div class="sc' + (live ? ' live' : '') + (big ? ' big' : '') + '" data-u="' + (u ? H(u.v) : '') + '" style="--accent:' + accentOf(look) + '">' +
      (live ? '<span class="sc-bg dz-prev dz-prev-' + H(look.design) + '" aria-hidden="true"><span class="dz-prev-in"></span></span>' : w ? '<span class="sc-bg xw xw-' + H(w.v) + '" aria-hidden="true"></span>' : '') +
      '<div class="sc-me"><span class="sc-av' + f[0] + '" style="' + f[1] + '">' + H(user().charAt(0).toUpperCase()) + '</span><span class="sc-nm"><b>' + nickOf(look) + '</b>' + (t ? '<i>' + H(A(t.tv)) + '</i>' : '') + '</span></div>' +
      (big ? '<div class="sc-bar"><i></i></div>' + row(L('Kitob o\'qish', 'Read a book', 'Почитать книгу'), true, 5) + row(L('Ingliz tili — 20 daqiqa', 'English — 20 minutes', 'Английский — 20 минут'), false, 8) + row(L('Sport', 'Workout', 'Спорт'), false, 10, 1) + row(L('Ertangi reja', 'Plan tomorrow', 'План на завтра'), false, 3, 1) +
        '<div class="sc-add">+ ' + H(L('Vazifa', 'Task', 'Задача')) + '</div>' : '') + '</div>';
  }
  function bindScene(root, look) { // belgi bosilsa — tanlangan effekt
    root.querySelectorAll('.sc-ck').forEach(function (b) {
      b.onclick = function () {
        var r = b.getBoundingClientRect(), d = b.parentNode.classList.toggle('done'), it = item(look().effect); b.textContent = d ? '✓' : '';
        if (d && it) C().burst(it.v, r.left + r.width / 2, r.top + r.height / 2, it.c);
      };
    });
  }
  // Kartochkadagi namuna — mahsulotning o'zi
  function thumb(it) {
    var u = H(user().charAt(0).toUpperCase());
    switch (it.kind) {
      case 'wall': return '<span class="sh-pv xw xw-' + it.v + '"><i class="sh-mini"></i><i class="sh-mini s"></i></span>';
      case 'design': return '<span class="sh-pv dz-prev dz-prev-' + it.v + '"><span class="dz-prev-in"></span></span>';
      case 'frame': return '<span class="sh-pv"><span class="sc-av xf-' + it.v + '">' + u + '</span></span>';
      case 'nick': return '<span class="sh-pv"><b class="sh-nk xn-' + it.v + '">' + H(user()) + '</b></span>';
      case 'badge': return '<span class="sh-pv"><b class="sh-nk">' + H(user()) + '</b><span class="sh-bd">' + it.v + '</span></span>';
      case 'title': return '<span class="sh-pv"><span class="sh-tt">' + H(A(it.tv)) + '</span></span>';
      case 'theme': return '<span class="sh-pv sh-th" style="--accent:' + it.v + '"><i class="ck">✓</i><i class="br"></i><i class="bt">+</i></span>';
      case 'uistyle': return '<span class="sh-pv sc" data-u="' + it.v + '"><span class="sc-task"><span class="sc-ck"></span><u></u></span><span class="sc-task"><span class="sc-ck"></span><u class="s"></u></span></span>';
      case 'effect': return '<span class="sh-pv sh-ef">' + Array.from(it.v).slice(0, 4).map(function (c, i) { return '<i' + (it.c ? ' style="color:' + it.c[i % it.c.length] + '"' : '') + '>' + c + '</i>'; }).join('') + '</span>';
      case 'ufx': return '<span class="sh-pv">' + (window.LUFx ? window.LUFx.previewHtml(it.v) : '') + '</span>';
    }
    return '<span class="sh-pv">' + (it.icon || '') + '</span>';
  }
  function setLook(z) {
    var o = now(); KEYS.forEach(function (k) { o[k] = null; }); o.design = z.s.design || 'default'; o.ufx = now().ufx;
    Object.keys(z.s).forEach(function (k) { o[k] = z.s[k]; }); return o;
  }
  function setIds(z) { return Object.keys(z.s).map(function (k) { return k === 'design' ? 'd_' + z.s[k] : z.s[k]; }); }
  function sum(ids) { var c = 0, g = 0; ids.forEach(function (id) { var it = item(id); if (!it || own(id)) return; if (it.gems) g += it.gems; else c += it.coins || 0; }); return { c: c, g: g }; }
  function sumTxt(t) { return !t.c && !t.g ? L('Sizda bor', 'Owned', 'Уже есть') : (t.c ? t.c + ' 🪙' : '') + (t.c && t.g ? ' + ' : '') + (t.g ? t.g + ' 💎' : ''); }
  function setCard(z, on) {
    return '<button type="button" class="sh-set' + (on ? ' on' : '') + '" data-set="' + z.id + '">' + scene(setLook(z)) + '<span class="sh-set-t"><b>' + H(A(z.n)) + '</b><small>' + H(A(z.d)) + '</small></span><em>' + sumTxt(sum(setIds(z))) + '</em></button>';
  }
  function subs(g, cur) {
    if (!g.k) return '';
    return '<div class="sh-subs">' + g.k.map(function (k) { return '<button type="button" class="' + (k === cur ? 'on' : '') + '" aria-pressed="' + (k === cur) + '" data-sub="' + k + '">' + H(K(k)) + '</button>'; }).join('') + '</div>';
  }
  function tabs(gs, cur) {
    return '<div class="sh-tabs" role="tablist" style="--n:' + gs.length + '">' + gs.map(function (g) { return '<button type="button" role="tab" aria-selected="' + (g.id === cur) + '" class="' + (g.id === cur ? 'on' : '') + '" data-tab="' + g.id + '"><span>' + g.e + '</span>' + H(g.n) + '</button>'; }).join('') + '</div>';
  }

  // ============================== DO'KON SAHIFASI ==============================
  var tab = 'sets', sub = {};
  function curSub(g) { return g.k ? (g.k.indexOf(sub[g.id]) !== -1 ? sub[g.id] : g.k[0]) : ''; }
  function card(it) {
    var o = own(it.id), on = isOn(it), lv = !o && C().giftLevelOf(it.id);
    var foot = on ? '<em class="on">✓ ' + H(L('Yoqilgan', 'On', 'Включено')) + '</em>' : o ? '<em class="own">' + H(L('Qo\'llash', 'Use', 'Применить')) + '</em>' : '<em>' + money(cost(it)) + '</em>';
    return '<button type="button" class="sh-it' + (on ? ' on' : '') + '" data-shop-item="' + it.id + '">' + thumb(it) + (lv ? '<span class="sh-gift">🎁 Lv ' + lv + '</span>' : '') + '<span class="sh-it-t"><b>' + H(nm(it)) + '</b>' + foot + '</span></button>';
  }
  function plain(kind) { // "Oddiy" — olib tashlash kartasi
    var on = kind === 'wall' ? !st().wall && curD() === 'default' : !st()[kind];
    return '<button type="button" class="sh-it' + (on ? ' on' : '') + '" data-none="' + kind + '"><span class="sh-pv sh-no">' + (kind === 'wall' ? '<i class="sh-mini"></i><i class="sh-mini s"></i>' : '⊘') + '</span><span class="sh-it-t"><b>' + H(L('Oddiy', 'Plain', 'Обычный')) + '</b><em class="' + (on ? 'on' : 'own') + '">' + (on ? '✓ ' + H(L('Yoqilgan', 'On', 'Включено')) : H(L('Bepul', 'Free', 'Бесплатно'))) + '</em></span></button>';
  }
  function shopGroups() { return groups().concat([{ id: 'mine', e: '👜', n: L('Meniki', 'Mine', 'Моё') }]); }
  function html() {
    if (!C()) return '';
    var gs = shopGroups(), g = gs.find(function (x) { return x.id === tab; }) || gs[0], k = curSub(g), b = '';
    if (g.id === 'sets') b = '<p class="sh-hint">' + H(L('Bosing — studiyada ochiladi, xohlagan qismini almashtirasiz', 'Tap one to open it in the studio and swap any part', 'Нажмите — откроется в студии, где можно заменить любую часть')) + '</p><div class="sh-sets">' + SETS.map(function (z) { return setCard(z); }).join('') + '</div>';
    else if (g.id === 'mine') {
      var any = false;
      groups().forEach(function (q) { (q.k || []).forEach(function (kk) {
        var a = list(kk).filter(function (x) { return own(x.id) && x.id !== 'd_default'; }); if (!a.length) return; any = true;
        b += '<div class="sh-h">' + H(kk === 'wall' ? L('Tinch fonlar', 'Calm backgrounds', 'Спокойные фоны') : kk === 'design' ? L('Jonli fonlar', 'Live backgrounds', 'Живые фоны') : K(kk)) + '</div><div class="sh-grid">' + a.map(card).join('') + '</div>';
      }); });
      if (!any) b = '<div class="sh-empty">👜<p>' + H(L('Hali hech narsa olmagansiz. Vazifa bajaring, tanga yig\'ing va birinchisini tanlang.', 'Nothing here yet. Complete tasks, earn coins and pick your first item.', 'Пока пусто. Выполняйте задачи, копите монеты и выберите первую вещь.')) + '</p></div>';
    } else {
      b = subs(g, k) + (k === 'design' ? '<p class="sh-hint">' + H(L('Harakatlanuvchi fonlar faqat tungi rejimda ishlaydi', 'Moving backgrounds always use dark mode', 'Живые фоны работают только в тёмном режиме')) + '</p>' : k === 'ufx' ? '<p class="sh-hint">' + H(L('Bir nechtasini birga yoqsa bo\'ladi', 'You can turn on several at once', 'Можно включить несколько сразу')) + '</p>' : '') +
        '<div class="sh-grid' + (k === 'design' || k === 'wall' ? ' wide' : '') + '">' + (k === 'ufx' || k === 'design' ? '' : plain(k)) + list(k).filter(function (x) { return x.id !== 'd_default'; }).map(card).join('') +
        (CUSTOM[k] ? '<button type="button" class="sh-it" data-own="' + k + '"><span class="sh-pv sh-swirl"></span><span class="sh-it-t"><b>' + H(L('O\'z rangingiz', 'Your own color', 'Свой цвет')) + '</b><em>' + money(PRICE[k]) + '</em></span></button>' : '') + '</div>';
    }
    return '<div class="sh"><div class="sh-top"><div class="sh-now">' + scene(now()) + '</div><div class="sh-side"><div class="sh-bal"><span>🪙 <b>' + coins() + '</b></span><span>💎 <b>' + gems() + '</b></span></div>' +
      '<button type="button" class="sh-studio">🪄 ' + H(L('Studiyani ochish', 'Open the studio', 'Открыть студию')) + '</button></div></div>' + tabs(gs, g.id) + '<div class="sh-body">' + b + '</div></div>';
  }
  function bind(root) {
    var each = function (q, fn) { root.querySelectorAll(q).forEach(function (b) { b.onclick = function () { fn(b); }; }); };
    var re = function () { click(); C().refresh(); };
    each('[data-tab]', function (b) { tab = b.dataset.tab; re(); });
    each('[data-sub]', function (b) { sub[tab] = b.dataset.sub; re(); });
    each('.sh-studio', function () { studio(); });
    each('[data-set]', function (b) { studio({ set: b.dataset.set }); });
    each('[data-own]', function (b) { studio({ kind: b.dataset.own, own: 1 }); });
    each('[data-none]', function (b) {
      var k = b.dataset.none; if (b.classList.contains('on')) return;
      if (k === 'wall') C().applyDesign('default'); else C().equip(st()[k]);
    });
    each('[data-shop-item]', function (b) { var it = item(b.dataset.shopItem); if (!it) return; click(); if (own(it.id)) use(it); else sheet(it); });
  }
  function use(it) { if (it.kind === 'design' && isOn(it)) C().applyDesign('default'); else if (it.kind === 'wall' && !isOn(it) && st().wall === it.id) { st().wall = null; C().equip(it.id); } else C().equip(it.id); }

  // ============================== OYNA (umumiy) ==============================
  function overlay(cls, label) {
    var back = document.activeElement, ov = document.createElement('div'); ov.className = 'sh-ov ' + cls;
    ov.innerHTML = '<div class="sh-box" role="dialog" aria-modal="true" aria-label="' + H(label) + '" tabindex="-1"></div>';
    document.body.appendChild(ov); requestAnimationFrame(function () { ov.classList.add('open'); });
    var key = function (e) { if (e.key === 'Escape' && ov.style.display !== 'none' && !document.querySelector('.luw-sc-ov')) { e.stopPropagation(); ov.close(); } };
    ov.close = function () { document.removeEventListener('keydown', key, true); ov.classList.remove('open'); setTimeout(function () { ov.remove(); }, 200); try { back && back.focus && back.focus({ preventScroll: true }); } catch (e) {} };
    document.addEventListener('keydown', key, true);
    ov.addEventListener('pointerdown', function (e) { if (e.target === ov) ov.close(); });
    ov.box = ov.firstChild; ov.box.focus({ preventScroll: true }); return ov;
  }
  function short(p) { var c = Math.max(0, (p.coins || 0) - coins()), g = Math.max(0, (p.gems || 0) - gems()); return !c && !g ? '' : L('Yana', 'You need', 'Нужно ещё') + ' ' + (c ? c + ' 🪙' : '') + (c && g ? ' + ' : '') + (g ? g + ' 💎' : '') + L(' kerak', ' more', ''); }
  // Bitta mahsulot: katta namuna, sinab ko'rish, sotib olish
  function sheet(it) {
    var ov = overlay('sh-one', nm(it)), look = put(now(), it), p = cost(it), no = short(p), lv = C().giftLevelOf(it.id);
    ov.box.innerHTML = '<button type="button" class="sh-x" aria-label="' + H(L('Yopish', 'Close', 'Закрыть')) + '">✕</button>' + (it.kind === 'ufx' ? '<div class="sh-fx">' + thumb(it) + '</div>' : scene(look, true)) +
      '<h3>' + H(nm(it)) + '</h3><p>' + H(it.d ? A(it.d) : { frame: L('Avataringiz atrofida — do\'stlar va reytingda ham ko\'rinadi', 'Around your avatar — friends and the leaderboard see it too', 'Вокруг аватара — видно друзьям и в рейтинге'),
        nick: L('Ismingiz rangi — do\'stlar va reytingda ham ko\'rinadi', 'Your name color — friends and the leaderboard see it too', 'Цвет имени — видно друзьям и в рейтинге'), badge: L('Ismingiz yonida turadi', 'Sits next to your name', 'Рядом с вашим именем'), title: L('Ismingiz ostida turadi', 'Sits under your name', 'Под вашим именем'),
        theme: L('Tugma, belgi va chiziqlar rangi', 'The color of buttons, checks and bars', 'Цвет кнопок, галочек и полос'), effect: L('Vazifani belgilaganda sachraydi — tepadagi doirachani bosib ko\'ring', 'Bursts when you tick a task — try the circle above', 'Вылетает при отметке задачи — нажмите кружок выше') }[it.kind] || '') +
        (it.desktop ? ' ' + H(L('Faqat kompyuterda ishlaydi.', 'Works on a computer only.', 'Работает только на компьютере.')) : '') + '</p>' +
      (lv ? '<p class="sh-lv">🎁 ' + H(L(lv + '-darajada bepul beriladi', 'Free at level ' + lv, 'Бесплатно на уровне ' + lv)) + '</p>' : '') +
      '<div class="sh-act"><button type="button" class="sh-b2">👀 ' + H(L('Sinab ko\'rish', 'Try it', 'Примерить')) + '</button><button type="button" class="sh-b1"' + (no ? ' disabled' : '') + '>' + (no ? H(no) : H(L('Sotib olish', 'Buy', 'Купить')) + ' · ' + money(p)) + '</button></div>';
    bindScene(ov.box, function () { return look; });
    ov.querySelector('.sh-x').onclick = ov.close;
    var buy = function () { ov.close(); C().buy(it.id, true); };
    ov.querySelector('.sh-b1').onclick = buy;
    ov.querySelector('.sh-b2').onclick = function () { ov.style.display = 'none'; tryOn(look, function (ok) { ov.style.display = ''; if (ok) buy(); }, !no); };
  }

  // ============================== 👀 SINAB KO'RISH ==============================
  // Tanlov butun ilovaga vaqtincha qo'yiladi, keyin avvalgi holat qaytadi (sahifa yopilib qolsa — keyingi ochilishda)
  function paint() {
    try { C().apply(); render(); } catch (e) {}
    try { if (window.LUFx) window.LUFx.sync(); } catch (e) {}
    try { if (window.LUWidgets) window.LUWidgets.sync(); } catch (e) {}
  }
  function wear(look) {
    var s = st(); KEYS.forEach(function (k) { s[k] = look[k] || null; });
    s.ufx = look.ufx.slice(); s.custom = Object.assign({}, s.custom || {});
    ['nick', 'frame'].forEach(function (k) { var c = pair(look, k); if (c && s[k] === CUSTOM[k]) s.custom[k] = { a: c.a, b: c.b || null }; });
    if (s.theme === 'c_custom' && pair(look, 'theme')) s.custom.accent = look.custom.theme.a;
  }
  function restore() {
    var b = null; try { b = JSON.parse(localStorage.getItem('ludTryBackup') || 'null'); } catch (e) {}
    window._ludTrying = false; if (!b) return;
    var s = st(); KEYS.forEach(function (k) { s[k] = b[k] || null; }); s.ufx = b.ufx || []; s.custom = b.custom || {};
    if (b.design && window.LUDesign && curD() !== b.design) { try { window.LUDesign.apply(b.design, { force: true, silent: true }); } catch (e) {} }
    try { localStorage.removeItem('ludTryBackup'); } catch (e) {}
    try { save(); } catch (e) {}
    paint();
  }
  setTimeout(function () { try { if (localStorage.getItem('ludTryBackup') && C() && !window._ludTrying) restore(); } catch (e) {} }, 1500);
  function tryOn(look, done, canBuy) {
    var s = st(), bak = { design: window.LUDesign ? curD() : null, ufx: (s.ufx || []).slice(), custom: JSON.parse(JSON.stringify(s.custom || {})) };
    KEYS.forEach(function (k) { bak[k] = s[k] || null; });
    try { localStorage.setItem('ludTryBackup', JSON.stringify(bak)); } catch (e) {}
    window._ludTrying = true; wear(look);
    if (window.LUDesign && look.design && look.design !== curD()) { try { window.LUDesign.apply(look.design, { force: true, silent: true }); } catch (e) {} }
    paint(); try { showTab('tasks'); } catch (e) {}
    var left = TRY_SEC, bar = document.createElement('div'); bar.className = 'sh-try';
    bar.innerHTML = '<span>👀 <b>' + left + '</b></span><button type="button" data-t="0">↩ ' + H(L('Qaytarish', 'Go back', 'Вернуть')) + '</button>' + (canBuy ? '<button type="button" class="p" data-t="1">' + H(L('Sotib olish', 'Buy', 'Купить')) + '</button>' : '');
    document.body.appendChild(bar);
    var tm = setInterval(function () { bar.querySelector('b').textContent = --left; if (left <= 0) end(false); }, 1000);
    function end(ok) { clearInterval(tm); bar.remove(); restore(); try { window.xOpenHub('shop'); } catch (e) {} done(ok); }
    bar.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { end(b.dataset.t === '1'); }; });
  }

  // ============================== 🪄 STUDIYA ==============================
  var SW = (function () {
    var hex = function (h, s, l) { s /= 100; l /= 100; var a = s * Math.min(l, 1 - l), f = function (n) { var k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); }, o = [];
    [[62, 66], [50, 50], [42, 38]].forEach(function (x) { for (var h = 20; h < 380; h += 30) o.push(hex(h % 360, x[0], x[1])); });
    return o;
  })();
  function studio(opt) {
    opt = opt || {}; if (!C()) return;
    var ov = overlay('sh-st', L('Studiya', 'Studio', 'Студия')), look = opt.set ? setLook(SETS.find(function (z) { return z.id === opt.set; }) || SETS[0]) : now(), setId = opt.set || '';
    var gs = groups(), g = gs.find(function (x) { return opt.kind && x.k && x.k.indexOf(opt.kind) !== -1; }) || gs[opt.set || opt.kind ? 0 : 1], k = opt.kind || (g.k ? g.k[0] : ''), slot = 'a', openCart = false;
    ov.box.innerHTML = '<div class="st-head"><b>🪄 ' + H(L('Studiya', 'Studio', 'Студия')) + '</b><button type="button" class="sh-x" aria-label="' + H(L('Yopish', 'Close', 'Закрыть')) + '">✕</button></div>' +
      '<div class="st-pv"><div class="st-sc"></div><div class="st-tools"><button type="button" data-r="rnd">🎲 ' + H(L('Tasodifiy', 'Random', 'Случайно')) + '</button><button type="button" data-r="back">↺ ' + H(L('Boshidan', 'Reset', 'Сброс')) + '</button><button type="button" data-r="try">👀 ' + H(L('Sinash', 'Try', 'Примерить')) + '</button></div></div>' +
      '<div class="st-main"><div class="st-nav"></div><div class="st-body"></div></div><div class="st-foot"></div>';
    var $ = function (q) { return ov.querySelector(q); };
    function same(a, b) { return String(a || '').toLowerCase() === String(b || '').toLowerCase(); }
    // Savat: { n, p, id?, k } — sizda yo'q narsalar
    function cart() {
      var s = st(), sc = s.custom || {}, o = [];
      KEYS.forEach(function (kk) {
        var it = item(look[kk]); if (!it) return;
        if (it.hidden) {
          var c = pair(look, kk), old = kk === 'theme' ? { a: sc.accent } : sc[kk] || {}; if (!c) return;
          if (!same(c.a, old.a)) o.push({ n: K(kk) + ' — ' + L('o\'z rangi', 'own color', 'свой цвет'), p: PRICE[kk], k: kk });
          if (c.b && !same(c.b, old.b)) o.push({ n: K(kk) + ' — ' + L('2-rang', 'color 2', 'цвет 2'), p: PRICE[kk + '2'], k: kk, two: 1 });
        } else if (!own(it.id)) o.push({ n: nm(it), p: cost(it), id: it.id, k: kk });
      });
      var d = item('d_' + look.design); if (d && !own(d.id)) o.push({ n: nm(d), p: cost(d), id: d.id, k: 'design' });
      look.ufx.forEach(function (id) { var it = item(id); if (it && !own(id)) o.push({ n: nm(it), p: cost(it), id: id, k: 'ufx' }); });
      return o;
    }
    function total(c) { return c.reduce(function (a, x) { a.coins += x.p.coins || 0; a.gems += x.p.gems || 0; return a; }, { coins: 0, gems: 0 }); }
    function changed() {
      var n = now(); return KEYS.some(function (kk) { return (look[kk] || null) !== n[kk]; }) || look.design !== n.design || look.ufx.slice().sort().join() !== n.ufx.sort().join() ||
        ['theme', 'nick', 'frame'].some(function (kk) { var a = pair(look, kk), b = pair(n, kk); return look[kk] === CUSTOM[kk] && JSON.stringify([a && a.a, (a && a.b) || null]) !== JSON.stringify([b && b.a, (b && b.b) || null]); });
    }
    function drop(x) {
      if (x.two) look.custom[x.k].b = null; else if (x.k === 'design') look.design = 'default'; else if (x.k === 'ufx') look.ufx = look.ufx.filter(function (id) { return id !== x.id; }); else look[x.k] = now()[x.k];
      if (x.k === 'wall' && look.wall === x.id) look.wall = null;
    }
    function draw(part) {
      $('.st-sc').innerHTML = scene(look, true); bindScene($('.st-sc'), function () { return look; });
      if (part !== 'color') { drawNav(); drawBody(); }
      drawFoot();
    }
    function drawNav() {
      $('.st-nav').innerHTML = tabs(gs, g.id) + subs(g, k);
      ov.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { g = gs.find(function (x) { return x.id === b.dataset.tab; }); k = g.k ? g.k[0] : ''; slot = 'a'; click(); drawNav(); drawBody(); $('.st-body').scrollTop = 0; }; });
      ov.querySelectorAll('[data-sub]').forEach(function (b) { b.onclick = function () { k = b.dataset.sub; slot = 'a'; click(); drawNav(); drawBody(); $('.st-body').scrollTop = 0; }; });
    }
    function chosen(it) { return it.kind === 'design' ? look.design === it.v : it.kind === 'ufx' ? look.ufx.indexOf(it.id) !== -1 : look[it.kind] === it.id; }
    function pickCard(it) {
      var on = chosen(it);
      return '<button type="button" class="sh-it' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-pick="' + it.id + '" title="' + H(it.d ? A(it.d) : nm(it)) + '">' + thumb(it) + '<span class="sh-it-t"><b>' + H(nm(it)) + '</b><em class="' + (own(it.id) ? 'own' : '') + '">' + (on ? '✓ ' : '') + (own(it.id) ? H(L('Sizda bor', 'Owned', 'Есть')) : money(cost(it))) + '</em></span></button>';
    }
    function drawBody() {
      var h = '', box = $('.st-body'), top = box.scrollTop;
      if (!g.k) h = '<div class="sh-sets">' + SETS.map(function (z) { return setCard(z, z.id === setId); }).join('') + '</div>';
      else {
        var none = k === 'wall' ? !look.wall && look.design === 'default' : !look[k], isC = CUSTOM[k] && look[k] === CUSTOM[k];
        h = (CUSTOM[k] ? '<div class="st-own' + (isC ? ' on' : '') + '">' + colors(isC) + '</div>' : '') + '<div class="sh-grid' + (k === 'wall' || k === 'design' ? ' wide' : '') + '">' +
          (k === 'ufx' || k === 'design' ? '' : '<button type="button" class="sh-it' + (none ? ' on' : '') + '" data-pick="none"><span class="sh-pv sh-no">' + (k === 'wall' ? '<i class="sh-mini"></i><i class="sh-mini s"></i>' : '⊘') + '</span><span class="sh-it-t"><b>' + H(L('Oddiy', 'Plain', 'Обычный')) + '</b><em class="own">' + (none ? '✓ ' : '') + H(L('Bepul', 'Free', 'Бесплатно')) + '</em></span></button>') +
          list(k).filter(function (x) { return x.id !== 'd_default'; }).map(pickCard).join('') + '</div>';
      }
      box.innerHTML = h; box.scrollTop = top;
      box.querySelectorAll('[data-set]').forEach(function (b) { b.onclick = function () { click(); setId = b.dataset.set; look = setLook(SETS.find(function (z) { return z.id === setId; })); draw(); }; });
      box.querySelectorAll('[data-pick]').forEach(function (b) {
        b.onclick = function () {
          click(); var id = b.dataset.pick, it = item(id);
          if (id === 'none') { look[k] = null; if (k === 'wall') look.design = 'default'; }
          else if (chosen(it)) { if (k === 'design') look.design = 'default'; else if (k === 'ufx') look.ufx = look.ufx.filter(function (x) { return x !== id; }); else look[k] = null; }
          else { put(look, it); if (k === 'effect') { var r = b.getBoundingClientRect(); C().burst(it.v, r.left + r.width / 2, r.top + 40, it.c); } }
          draw();
        };
      });
      bindColors(box);
    }
    // 🌈 O'z rangi
    function colors(isC) {
      var c = pair(look, k), cur = isC && c ? c[slot] : null;
      if (!isC) return '<button type="button" class="st-own-b"><span class="sh-swirl"></span><b>' + H(L('O\'z rangingizni tanlang', 'Pick your own color', 'Выберите свой цвет')) + '</b><em>' + money(PRICE[k]) + '</em></button>';
      return '<div class="st-sl">' + (k === 'theme' ? '<b>' + H(L('O\'z rangingiz', 'Your own color', 'Свой цвет')) + '</b>' : ['a', 'b'].map(function (s) { return '<button type="button" class="' + (slot === s ? 'on' : '') + '" data-slot="' + s + '"><i style="background:' + ((c && c[s]) || 'transparent') + '"></i>' + H(s === 'a' ? L('1-rang', 'Color 1', 'Цвет 1') : L('2-rang', 'Color 2', 'Цвет 2') + ' · ' + money(PRICE[k + '2'])) + '</button>'; }).join('')) +
        '<label class="st-any">🌈 ' + H(L('Boshqa', 'Other', 'Другой')) + '<input type="color" value="' + (cur || '#a46b3b') + '"></label></div>' +
        '<div class="st-sw">' + SW.map(function (x) { return '<button type="button" class="' + (same(x, cur) ? 'on' : '') + '" style="background:' + x + '" data-c="' + x + '" aria-label="' + x + '"></button>'; }).join('') + '</div>';
    }
    function setColor(x) { if (!C().isHex(x)) return; look.custom[k] = look.custom[k] || { a: null, b: null }; if (slot === 'b' && !look.custom[k].a) look.custom[k].a = x; look.custom[k][slot] = x; look[k] = CUSTOM[k]; }
    function bindColors(box) {
      var o = box.querySelector('.st-own-b'); if (o) o.onclick = function () { click(); slot = 'a'; if (pair(look, k)) look[k] = CUSTOM[k]; else setColor(SW[13]); draw(); };
      box.querySelectorAll('[data-slot]').forEach(function (b) { b.onclick = function () { slot = b.dataset.slot; drawBody(); }; });
      box.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { click(); setColor(b.dataset.c); draw(); }; });
      var i = box.querySelector('.st-any input'); if (i) { i.oninput = function () { setColor(i.value); draw('color'); }; i.onchange = function () { drawBody(); }; }
    }
    function drawFoot() {
      var c = cart(), t = total(c), no = short(t), ch = changed(), f = $('.st-foot'); if (!c.length) openCart = false;
      f.innerHTML = (openCart ? '<div class="st-cart">' + c.map(function (x, i) { return '<div><span>' + H(x.n) + '</span><b>' + money(x.p) + '</b><button type="button" data-del="' + i + '" aria-label="' + H(L('Olib tashlash', 'Remove', 'Убрать')) + '">✕</button></div>'; }).join('') + '</div>' : '') +
        '<div class="st-pay"><button type="button" class="st-sum"' + (c.length ? '' : ' disabled') + ' aria-expanded="' + openCart + '"><b>' + (c.length ? sumTxt({ c: t.coins, g: t.gems }) : L('Bepul', 'Free', 'Бесплатно')) + '</b><small>' + (c.length ? c.length + ' ' + H(L('ta yangi narsa', 'new item(s)', 'новых')) + (openCart ? ' ▾' : ' ▴') : L('Hisobda', 'Balance', 'Баланс') + ': ' + coins() + ' 🪙 · ' + gems() + ' 💎') + '</small></button>' +
        '<button type="button" class="sh-b1"' + (!ch || no ? ' disabled' : '') + '>' + H(!ch ? L('Hozirgi ko\'rinish', 'Current look', 'Текущий вид') : no ? no : c.length ? L('Sotib olib qo\'llash', 'Buy and apply', 'Купить и применить') : L('Qo\'llash', 'Apply', 'Применить')) + '</button></div>';
      $('.st-sum').onclick = function () { openCart = !openCart; drawFoot(); };
      f.querySelector('.sh-b1').onclick = pay;
      f.querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function () { drop(c[+b.dataset.del]); draw(); }; });
    }
    function pay() {
      var c = cart(), t = total(c), s = st(), title = '🪄 ' + L('Studiya', 'Studio', 'Студия'); if (short(t) || !changed()) return;
      if (t.coins) C().coins(-t.coins, title);
      if (t.gems) gemsAdd(-t.gems, 'shop', title, true);
      c.forEach(function (x) { if (x.id && s.owned.indexOf(x.id) === -1) s.owned.push(x.id); });
      ['theme', 'nick', 'frame'].forEach(function (kk) { if (look[kk] === CUSTOM[kk] && s.owned.indexOf(CUSTOM[kk]) === -1) s.owned.push(CUSTOM[kk]); });
      wear(look); save();
      if (window.LUDesign && look.design !== curD()) { try { window.LUDesign.apply(look.design); } catch (e) {} }
      paint(); C().refresh(); ov.close();
      if (c.length) { try { SFX.coin(); confetti(); } catch (e) {} }
      toast(c.length ? '🛍 ' + L('Sotib olindi va qo\'llandi!', 'Purchased & applied!', 'Куплено и применено!') : '✅ ' + L('Qo\'llandi', 'Applied', 'Применено'));
    }
    $('.sh-x').onclick = ov.close;
    ov.querySelectorAll('[data-r]').forEach(function (b) {
      b.onclick = function () {
        click(); var r = b.dataset.r;
        if (r === 'back') { look = now(); setId = ''; draw(); }
        else if (r === 'rnd') { setId = ''; ['wall', 'theme', 'frame', 'nick', 'badge'].forEach(function (kk) { var a = list(kk).filter(function (x) { return !x.old; }); put(look, a[Math.floor(Math.random() * a.length)]); }); draw(); }
        else { ov.style.display = 'none'; tryOn(look, function (ok) { ov.style.display = ''; draw(); if (ok) pay(); }, changed() && !short(total(cart()))); }
      };
    });
    draw();
  }
  window.xOpenStudio = function (kind) { var a = groups().some(function (g) { return g.k && g.k.indexOf(kind) !== -1; }); studio(a ? { kind: kind } : {}); };
  // Qidiruv/sozlamalardan: mahsulotning o'zini ochish
  function open(id) {
    var it = item(id); if (!it) return;
    var g = groups().find(function (x) { return x.k && x.k.indexOf(it.kind) !== -1; }); if (!g) return;
    tab = g.id; sub[g.id] = it.kind; C().refresh();
    var el = document.querySelector('[data-shop-item="' + id + '"]'); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); setTimeout(function () { el.classList.remove('flash'); }, 1600); }
    if (!own(id) && !it.old) sheet(it);
  }
  function wallEl() { if (!document.getElementById('x-wall')) { var w = document.createElement('div'); w.id = 'x-wall'; w.setAttribute('aria-hidden', 'true'); document.body.insertBefore(w, document.body.firstChild); } }
  if (document.body) wallEl(); else document.addEventListener('DOMContentLoaded', wallEl);
  window.LUShop = { overlay: overlay, html: html, bind: bind, open: open, studio: studio, sets: SETS };
})();
