// 🔔 Kunlik web-push xabarlari (sof funksiya — tests/unit.js tekshiradi):
//  • 08:00 "Bugun N ta vazifangiz bor"  • 20:00 streak yoki "N tasi qoldi" (kechqurun faqat bittasi)  • 3 kun kirmasa — 18:00 da bitta yumshoq xabar, keyin jimlik
// tg = { morning, evening }: shu xabar Telegram'ga boradi — bu yerda takrorlanmaydi
const T = {
  uz: { m: (n) => [`☀️ Bugun ${n} ta vazifangiz bor`, "Birinchisidan boshlang"], e: (n) => [`🌙 ${n} ta vazifa qoldi`, "Bittasini bo'lsa ham bajaring"], sT: "🔥 Streak yo'qolmasin!", sB: (n) => `${n} kunlik streak'ingiz bor — bugun kamida bitta vazifani bajaring.`, b: ["👋 Uch kundan beri ko'rinmadingiz", "Bitta kichik vazifadan davom etsangiz bo'ladi"] },
  en: { m: (n) => [`☀️ ${n} ${n === 1 ? "task" : "tasks"} for today`, "Start with the first one"], e: (n) => [`🌙 ${n} ${n === 1 ? "task" : "tasks"} left today`, "Even one more counts"], sT: "🔥 Keep your streak!", sB: (n) => `You're on a ${n}-day streak — finish at least one task today.`, b: ["👋 It's been three days", "Pick up again with one small task"] },
  ru: { m: (n) => [`☀️ Задач на сегодня: ${n}`, "Начните с первой"], e: (n) => [`🌙 Осталось задач: ${n}`, "Сделайте хотя бы одну"], sT: "🔥 Не потеряйте серию!", sB: (n) => `У вас серия ${n} дн. — выполните сегодня хотя бы одну задачу.`, b: ["👋 Вас не было три дня", "Продолжите с одной небольшой задачи"] },
};
const inWin = (now, at) => now >= at && now < at + 10;
export function dailyPush({ due, done, anyDone, date, min, prefs, lang, streak, idle, tg }) {
  const L = T[lang] || T.uz, p = prefs || {}, t = tg || {}, out = [];
  const add = (key, tag, title, body) => out.push({ key: `${key}:${date}`, payload: { title, body, tag, url: "./?tab=tasks" } });
  if (idle >= 3) { if (idle === 3 && p.back !== false && inWin(min, 18 * 60)) add("b", "back", L.b[0], L.b[1]); return out; }
  const left = due - done;
  if (p.morning !== false && !t.morning && left > 0 && inWin(min, 8 * 60)) add("m", "morning", ...L.m(left));
  if (inWin(min, 20 * 60)) {
    if (p.streak !== false && streak > 0 && !anyDone) add("s", "streak", L.sT, L.sB(streak));
    else if (p.evening !== false && !t.evening && left > 0) add("e", "evening", ...L.e(left));
  }
  return out;
}
