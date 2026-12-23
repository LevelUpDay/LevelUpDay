// Brauzersiz sinovlar: ovozli matnni tushunish va kalendar fayli.   node tests/unit.js
const assert = require('assert'), path = require('path'), root = path.join(__dirname, '..');
const T0 = '2026-12-23'; // chorshanba
Object.assign(global, { window: global, document: { addEventListener() {}, getElementById() {} }, _cl: (uz) => uz, today: () => T0,
  addDays: (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10) });
const st = global.setTimeout; global.setTimeout = () => 0;
require(path.join(root, 'ics.js')); require(path.join(root, 'task-plus.js')); global.setTimeout = st;
let n = 0;
[["ertaga 8 da kitob o‘qish", "Kitob o'qish", '2026-12-24', '08:00', 'once'], ["Ertaga soat sakkizda dars", 'Dars', '2026-12-24', '08:00', 'once'],
 ['bugun kechqurun soat 7 yarimda onamga telefon qilish', 'Onamga telefon qilish', T0, '19:30', 'once'], ['har kuni ertalab yugurish', 'Yugurish', null, null, 'daily'],
 ['har dushanba va chorshanba soat 18 da sport', 'Sport', null, '18:00', 'custom-days'], ["20 bet kitob o'qish", "20 bet kitob o'qish", null, null, 'once'],
 ['Read a book tomorrow at 8 a.m.', 'Read a book', '2026-12-24', '08:00', 'once'], ['call mom at 7:30 pm', 'Call mom', null, '19:30', 'once'], ['read 5 books at home', 'Read 5 books at home', null, null, 'once'],
 ['завтра в 8 утра читать книгу', 'Читать книгу', '2026-12-24', '08:00', 'once'], ['в пятницу в 15:00 врач', 'Врач', '2026-12-25', '15:00', 'once'], ['купить 3 яблока в магазине', 'Купить 3 яблока в магазине', null, null, 'once']
].forEach(([s, name, date, time, rep]) => { const r = LUPlus.parse(s, T0); assert.deepStrictEqual([r.name, r.date, r.time, r.repeat], [name, date, time, rep], s); n++; });
const cal = LUIcs.build([{ id: 1, name: 'A, b; c', repeat: 'custom-days', days: [1, 5], startTime: '18:00', createdAt: '2026-12-22' }, { id: 2, name: 'Imtihon', repeat: 'once', dueDate: '2027-01-15' }, { id: 3, name: 'vaqtsiz', repeat: 'daily' }, { id: 4, name: '📚'.repeat(40), repeat: 'daily', startTime: '23:50', createdAt: T0 }], { tz: 'Asia/Tashkent', today: T0 });
assert.strictEqual(cal.split('BEGIN:VEVENT').length - 1, 3); assert(cal.includes('SUMMARY:A\\, b\\; c')); assert(cal.includes('DTSTART;TZID=Asia/Tashkent:20261225T180000')); assert(cal.includes('BYDAY=MO,FR')); assert(cal.includes('DTEND;VALUE=DATE:20270116')); assert(cal.includes('T235900'));
assert(cal.split('\r\n').every((l) => Buffer.byteLength(l) <= 75), 'qator uzunligi');
const fs = require('fs');
assert.strictEqual(fs.readFileSync(path.join(root, 'ics.js'), 'utf8'), fs.readFileSync(path.join(root, 'supabase/functions/calendar/ics.js'), 'utf8'), 'ics.js nusxasi eskirgan');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.strictEqual(/CACHE_VERSION = '(v\d+)'/.exec(sw)[1], /APP_VERSION = '(v\d+)'/.exec(fs.readFileSync(path.join(root, 'ops.js'), 'utf8'))[1], 'sw.js va ops.js versiyasi har xil');
[...idx.matchAll(/(?:src|href)="(min\/[^"'?]+|vendor\/[^"]+\.js)(?:\?v=[^"]*)?"/g)].forEach((m) => { assert(fs.existsSync(path.join(root, m[1])), m[1]); assert(sw.includes("'./" + m[1] + "'"), 'oflayn ro\'yxatda yo\'q: ' + m[1]); });
assert(idx.includes("LU_V='" + /CACHE_VERSION = '(v\d+)'/.exec(sw)[1] + "'"), 'index.html versiyasi eski: bash tools/build.sh');
// 🌐 Uchala lug'atda bir xil kalitlar
['uz', 'en', 'ru'].forEach((l) => require(path.join(root, 'i18n-' + l + '.js')));
const ks = (l) => Object.keys(global.I18N[l]).sort().join(); assert.strictEqual(ks('uz'), ks('en')); assert.strictEqual(ks('uz'), ks('ru'));
Object.keys(I18N.uz).forEach((k) => ['en', 'ru'].forEach((l) => assert.deepStrictEqual((I18N[l][k].match(/\{\w+\}/g) || []).sort(), (I18N.uz[k].match(/\{\w+\}/g) || []).sort(), l + ' ' + k)));
// 🔔 Kunlik push mantiqi
import(path.join(root, 'supabase/functions/send-reminders/daily.js')).then(({ dailyPush }) => {
  const go = (o) => dailyPush(Object.assign({ due: 5, done: 0, anyDone: false, date: T0, min: 480, prefs: {}, lang: 'uz', streak: 4, idle: 0, tg: {} }, o)).map((j) => j.key[0]).join('');
  assert(dailyPush({ due: 5, done: 0, date: T0, min: 482, lang: 'uz', idle: 0 })[0].payload.title.includes('5 ta vazifa'));
  [[{}, 'm'], [{ min: 490 }, ''], [{ min: 479 }, ''], [{ prefs: { morning: false } }, ''], [{ due: 0 }, ''], [{ tg: { morning: true } }, ''], [{ min: 1200 }, 's'], [{ min: 1200, anyDone: true, done: 3 }, 'e'],
   [{ min: 1200, anyDone: true, done: 5 }, ''], [{ min: 1200, streak: 0 }, 'e'], [{ min: 1200, prefs: { streak: false } }, 'e'], [{ min: 1200, prefs: { streak: false, evening: false } }, ''], [{ min: 1200, streak: 0, tg: { evening: true } }, ''],
   [{ idle: 2 }, 'm'], [{ idle: 3 }, ''], [{ idle: 3, min: 1085 }, 'b'], [{ idle: 3, min: 1085, prefs: { back: false } }, ''], [{ idle: 4, min: 1085 }, ''], [{ idle: 9, min: 1200 }, '']
  ].forEach(([o, want]) => assert.strictEqual(go(o), want, JSON.stringify(o)));
  console.log('unit: ok');
}).catch((e) => { console.error(e); process.exit(1); });
