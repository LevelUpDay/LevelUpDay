// ============================================================
// 🔄 SINXRON 2 (account.js dan keyin yuklanadi)
//   • 🔐 LUCrypt — kayfiyat, kunlik xulosa, sog'liq va sirli odatni bulutga shifrlab yuborish (kalit faqat qurilmada)
//   • 🔢 2FA — kirishda 6 xonali kod (TOTP)
//   • 🔗 QR bilan yangi qurilmada kirish (account-tools)
//   • 🍅 Boshqa qurilmada yurgan Pomodoro'ni ko'rsatish va davom ettirish
//   • ✈️ Zaxirani Telegram'ga yuborish · ⚙️ qurilmaga xos sozlamalar
// ============================================================
(function () {
  'use strict';
  var A = window.LUAccount;
  function L(u, e, r) { try { return _cl(u, e, r); } catch (x) { return u; } }
  function H(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tst(m) { try { toast(m); } catch (e) {} }
  function ready() { try { return !!(S && S.cloudLinked && S.cloudUserId && window._cloudPullDone && _cloudOwnerOk()); } catch (e) { return false; } }
  function add(body, html) { var d = document.createElement('div'); d.className = 's2-sec'; d.innerHTML = html; body.appendChild(d); return d; }
  function act(ic, b, sm, at) { return '<button type="button" class="acc-act" ' + at + '><span>' + ic + '</span><b>' + H(b) + '</b><small>' + H(sm) + '</small></button>'; }

  // =========================================================
  // 🔐 Shifrlash. S.encOn = tuz (sinxronlanadi); kalit localStorage'da, bulutga chiqmaydi.
  // Kalit yo'q qurilmada shifrlangan qism S._encHold'da o'zgarmay turadi va qaytarib yoziladi.
  // =========================================================
  var PK = ['moods', 'reviews', 'health', 'secretHabit', 'secretCfg'];
  var b64 = function (u) { var s = ''; new Uint8Array(u).forEach(function (x) { s += String.fromCharCode(x); }); return btoa(s); };
  var u8 = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };
  function kGet() { try { return JSON.parse(localStorage.getItem('ludCrypt_' + S.cloudUserId) || 'null'); } catch (e) { return null; } }
  function kSet(v) { try { if (v) localStorage.setItem('ludCrypt_' + S.cloudUserId, JSON.stringify(v)); else localStorage.removeItem('ludCrypt_' + S.cloudUserId); } catch (e) {} }
  async function derive(pass, salt) {
    var m = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
    return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: u8(salt), iterations: 310000, hash: 'SHA-256' }, m, 256));
  }
  function aes(k) { return crypto.subtle.importKey('raw', u8(k), 'AES-GCM', false, ['encrypt', 'decrypt']); }
  async function enc(k, o) { var iv = crypto.getRandomValues(new Uint8Array(12)); return { iv: b64(iv), ct: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, await aes(k), new TextEncoder().encode(JSON.stringify(o)))) }; }
  async function dec(k, e) { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u8(e.iv) }, await aes(k), u8(e.ct)))); }
  window.LUCrypt = {
    seal: async function (p) {
      if (!p || !p.encOn) return p;
      var k = kGet(), out = Object.assign({}, p), priv = {};
      PK.forEach(function (x) { if (x in out) priv[x] = out[x]; delete out[x]; });
      if (k && k.salt === p.encOn) out._enc = Object.assign({ salt: k.salt }, await enc(k.key, priv));
      else if (S._encHold) out._enc = S._encHold;
      return out;
    },
    // peek: zaxirani ochish — hozirgi holatga tegmaydi
    open: async function (cd, peek) {
      if (!cd || !cd._enc) { if (!peek && S._encHold) delete S._encHold; return cd; }
      var e = cd._enc, k = kGet(), out = Object.assign({}, cd); delete out._enc;
      if (k && k.salt === e.salt) { try { Object.assign(out, await dec(k.key, e)); if (!peek) delete S._encHold; return out; } catch (x) {} }
      if (peek) return out;
      S._encHold = e;
      PK.forEach(function (x) { if (x in S) out[x] = JSON.parse(JSON.stringify(S[x])); }); // bu yerdagisi o'z holicha turadi
      setTimeout(askUnlock, 1500);
      return out;
    }
  };
  var _asked = false;
  function askUnlock() {
    if (_asked || !S._encHold || document.querySelector('.acc-lock')) return; _asked = true;
    passBox('🔐 ' + L('Shifrlangan yozuvlar', 'Encrypted notes', 'Зашифрованные записи'), L('Kayfiyat, kunlik xulosa va maxfiy odat shifrlangan. Bu qurilmada ko\'rish uchun maxfiy so\'zni kiriting.', 'Mood, daily review and the secret habit are encrypted. Enter the passphrase to see them here.', 'Настроение, итоги дня и секретная привычка зашифрованы. Введите фразу, чтобы видеть их здесь.'), false, async function (pass) {
      var e = S._encHold, key = await derive(pass, e.salt);
      try { await dec(key, e); } catch (x) { tst('⚠️ ' + L('Maxfiy so\'z noto\'g\'ri', 'Wrong passphrase', 'Неверная фраза')); return false; }
      kSet({ salt: e.salt, key: key });
      // Asosdan maxfiy qismni olib tashlaymiz: shu yerda yozilgani bulutdagisi bilan qo'shiladi, yo'qolmaydi
      var b = _syncBaseGet(); if (b) { b = Object.assign({}, b); PK.forEach(function (x) { delete b[x]; }); _syncBaseSave(b); }
      await cloudPullAppState(true); try { save(); render(); renderProfile(); } catch (x) {}
      tst('🔓 ' + L('Ochildi', 'Unlocked', 'Открыто')); A.refresh(); return true;
    });
  }
  function passBox(title, text, twice, cb) {
    var ov = A.modal('<h3 class="acc-h">' + H(title) + '</h3><p class="acc-p">' + H(text) + '</p><input type="password" class="x-in" data-a autocomplete="off" placeholder="' + H(L('Maxfiy so\'z', 'Passphrase', 'Секретная фраза')) + '">' +
      (twice ? '<input type="password" class="x-in" data-b autocomplete="off" placeholder="' + H(L('Yana bir marta', 'Repeat', 'Ещё раз')) + '">' : '') + '<div class="acc-acts"><button type="button" class="x-btn" data-ok>OK</button></div>');
    var ok = ov.querySelector('[data-ok]'), a = ov.querySelector('[data-a]');
    ok.onclick = async function () {
      if (twice && a.value.length < 8) { tst('⚠️ ' + L('Kamida 8 belgi', 'At least 8 characters', 'Минимум 8 символов')); return; }
      if (twice && a.value !== ov.querySelector('[data-b]').value) { tst('⚠️ ' + L('Mos emas', 'They don\'t match', 'Не совпадает')); return; }
      ok.disabled = true; var r = false; try { r = await cb(a.value); } catch (e) { tst('⚠️ ' + (e && e.message || e)); } ok.disabled = false; if (r) ov._close();
    };
    a.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !twice) ok.click(); }); setTimeout(function () { a.focus(); }, 100);
  }
  function encOnOff() {
    if (S.encOn) {
      if (S._encHold) { _asked = false; askUnlock(); return; }
      A.confirmBox('🔓 ' + L('Shifrlashni o\'chirish', 'Turn encryption off', 'Выключить шифрование'), H(L('Bu yozuvlar bulutda yana oddiy ko\'rinishda saqlanadi.', 'These notes will be stored in the cloud unencrypted again.', 'Эти записи снова будут храниться в облаке открыто.')), L('O\'chirish', 'Turn off', 'Выключить'), true).then(function (y) { if (!y) return; S.encOn = null; kSet(null); save(); scheduleAppStateSync(true); A.refresh(); });
      return;
    }
    passBox('🔐 ' + L('Maxfiy yozuvlarni shifrlash', 'Encrypt private notes', 'Шифровать личные записи'), L('Kayfiyat, kunlik xulosa, sog\'liq yozuvlari va maxfiy odat bulutga shifrlab yuboriladi. ⚠️ Bu so\'zni unutsangiz, ularni HECH KIM tiklay olmaydi. Avvalgi zaxiralar 30 kungacha ochiq qoladi.', 'Mood, daily reviews, health notes and the secret habit are encrypted before upload. ⚠️ If you forget the passphrase, NOBODY can recover them. Earlier backups stay readable for up to 30 days.', 'Настроение, итоги дня, здоровье и секретная привычка шифруются перед отправкой. ⚠️ Если забудете фразу, НИКТО не восстановит. Прежние копии остаются открытыми до 30 дней.'), true, async function (pass) {
      var salt = b64(crypto.getRandomValues(new Uint8Array(16)));
      kSet({ salt: salt, key: await derive(pass, salt) }); S.encOn = salt; save(); scheduleAppStateSync(true);
      try { await A.backupNow(false); } catch (e) {}
      tst('🔐 ' + L('Shifrlash yoqildi', 'Encryption is on', 'Шифрование включено')); A.refresh(); return true;
    });
  }

  // =========================================================
  // 🔢 2FA
  // =========================================================
  var _gate = null;
  function mfaGate(force) {
    if (_gate) return _gate;
    _gate = (async function () {
      try {
        if (!supabase.auth.mfa) return true;
        var l = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (!force && (l.error || !l.data || l.data.currentLevel === 'aal2' || l.data.nextLevel !== 'aal2')) return true;
        if (l.data && l.data.currentLevel === 'aal2') return true;
        var f = await supabase.auth.mfa.listFactors(), fac = f.data && (f.data.totp || [])[0];
        if (f.error) return false;
        if (!fac) return true;
        return await askCode(fac.id);
      } catch (e) { console.warn('[2fa]', e); return true; } // server baribir kodsiz ma'lumot bermaydi
    })();
    _gate.then(function () { _gate = null; }, function () { _gate = null; });
    return _gate;
  }
  function askCode(factorId) {
    return new Promise(function (res) {
      var el = document.createElement('div'); el.className = 'acc-lock s2-mfa';
      el.innerHTML = '<div class="acc-lock-box"><div class="acc-lock-ic">🔢</div><h3>' + H(L('Ikki bosqichli himoya', 'Two-step verification', 'Двухэтапная защита')) + '</h3><p>' + H(L('Kod ilovasidagi 6 xonali kodni kiriting', 'Enter the 6-digit code from your authenticator app', 'Введите 6-значный код из приложения')) + '</p><input inputmode="numeric" autocomplete="one-time-code" maxlength="6" class="acc-pin"><button type="button" class="x-btn" data-ok>' + H(L('Tasdiqlash', 'Verify', 'Подтвердить')) + '</button><button type="button" class="acc-link" data-out>' + H(L('Chiqish', 'Sign out', 'Выйти')) + '</button></div>';
      document.body.appendChild(el); var inp = el.querySelector('input'); setTimeout(function () { inp.focus(); }, 100);
      var busy = false, go = async function () {
        if (busy || !/^\d{6}$/.test(inp.value)) return; busy = true;
        var r; try { r = await supabase.auth.mfa.challengeAndVerify({ factorId: factorId, code: inp.value }); } catch (e) { r = { error: e }; } busy = false;
        if (r.error) { inp.value = ''; tst('⚠️ ' + L('Kod noto\'g\'ri yoki eskirgan', 'Wrong or expired code', 'Код неверный или устарел')); return; }
        el.remove(); window._cloudLastErr = null; res(true);
      };
      inp.oninput = function () { if (inp.value.length === 6) go(); }; el.querySelector('[data-ok]').onclick = go;
      el.querySelector('[data-out]').onclick = async function () { el.remove(); res(false); try { await supabase.auth.signOut({ scope: 'local' }); } catch (e) {} location.reload(); };
    });
  }
  // 2FA boshqa qurilmada yoqilgan: server "mfa_required" deydi — kodni so'raymiz
  setInterval(function () { if (/mfa_required/.test(window._cloudLastErr || '') && !_gate) mfaGate(true).then(function (ok) { if (ok) { try { _cloudFlushAll(); _cloudCatchUp(true); } catch (e) {} } }); }, 4000);
  async function setup2fa(factors) {
    if (factors.length) {
      if (!(await A.confirmBox('🔢 2FA', H(L('Ikki bosqichli himoya o\'chirilsinmi?', 'Turn two-step verification off?', 'Выключить двухэтапную защиту?')), L('O\'chirish', 'Turn off', 'Выключить'), true))) return;
      var d = await supabase.auth.mfa.unenroll({ factorId: factors[0].id });
      tst(d.error ? '⚠️ ' + d.error.message : '✅'); try { await supabase.auth.refreshSession(); } catch (e) {} A.refresh(); return;
    }
    // Chala qolgan urinishlar tozalanadi
    try { var lf = await supabase.auth.mfa.listFactors(); for (var x of ((lf.data && lf.data.all) || [])) if (x.status !== 'verified') await supabase.auth.mfa.unenroll({ factorId: x.id }); } catch (e) {}
    var r = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'LevelUpDay ' + Date.now() });
    if (r.error) { tst('⚠️ ' + r.error.message); return; }
    var ov = A.modal('<h3 class="acc-h">🔢 ' + H(L('Ikki bosqichli himoya', 'Two-step verification', 'Двухэтапная защита')) + '</h3><p class="acc-p">' + H(L('1) Google Authenticator (yoki shunga o\'xshash) ilovada shu QR\'ni skanerlang. 2) Chiqqan 6 xonali kodni yozing.', '1) Scan this QR in Google Authenticator or a similar app. 2) Type the 6-digit code.', '1) Отсканируйте QR в Google Authenticator или похожем приложении. 2) Введите 6-значный код.')) + '</p><div class="acc-qr"><img alt="QR"></div><p class="acc-sec">' + H(r.data.totp.secret) + '</p><p class="acc-p acc-muted">⚠️ ' + H(L('Yuqoridagi kalitni yozib qo\'ying: telefon yo\'qolsa, faqat shu bilan kira olasiz.', 'Write the key above down: if you lose the phone, it is your only way in.', 'Запишите ключ выше: если телефон потеряется, войти можно только с ним.')) + '</p><input inputmode="numeric" maxlength="6" class="x-in acc-code" placeholder="000000"><div class="acc-acts"><button type="button" class="x-btn" data-ok>' + H(L('Yoqish', 'Turn on', 'Включить')) + '</button></div>');
    ov.querySelector('img').src = r.data.totp.qr_code;
    ov.querySelector('[data-ok]').onclick = async function () {
      var v = await supabase.auth.mfa.challengeAndVerify({ factorId: r.data.id, code: ov.querySelector('.acc-code').value.trim() });
      if (v.error) { tst('⚠️ ' + L('Kod noto\'g\'ri', 'Wrong code', 'Неверный код')); return; }
      ov._close(); tst('🔢 ' + L('Himoya yoqildi. Boshqa qurilmalarda kod so\'raladi.', 'Protection is on. Other devices will ask for a code.', 'Защита включена. На других устройствах потребуется код.')); A.refresh();
    };
  }

  // =========================================================
  // 🔗 QR bilan kirish
  // =========================================================
  async function tools(body) { var r = await supabase.functions.invoke('account-tools', { body: body }); if (r.error) { var d = null; try { d = await r.error.context.json(); } catch (e) {} throw new Error((d && d.error) || r.error.message); } return r.data; }
  function qrLib() { return window.qrcode ? Promise.resolve() : new Promise(function (y, n) { var s = document.createElement('script'); s.src = 'qrcode.js'; s.onload = y; s.onerror = n; document.head.appendChild(s); }); }
  async function showQr() {
    var ov = A.modal('<h3 class="acc-h">🔗 ' + H(L('Yangi qurilmada kirish', 'Sign in on a new device', 'Вход на новом устройстве')) + '</h3><p class="acc-p">' + H(L('Yangi telefon kamerasi bilan skanerlang — parolsiz kiradi. Kod 2 daqiqa va bir marta ishlaydi.', 'Scan with the new phone\'s camera — it signs in without a password. Works once, for 2 minutes.', 'Отсканируйте камерой нового телефона — вход без пароля. Работает один раз, 2 минуты.')) + '</p><div class="acc-qr">⏳</div><p class="acc-p acc-muted" data-t></p><p class="acc-p acc-err">' + H(L('Buni hech kimga yubormang: skanerlagan odam akkauntingizga kiradi.', 'Don\'t share it: whoever scans it gets into your account.', 'Никому не показывайте: кто отсканирует, войдёт в ваш аккаунт.')) + '</p><div class="acc-acts"><button type="button" class="x-btn ghost" data-copy hidden>📋 ' + H(L('Havolani nusxalash', 'Copy link', 'Копировать ссылку')) + '</button></div>');
    try {
      var rs = await Promise.all([tools({ action: 'link_create' }), qrLib()]), url = document.baseURI.replace(/[?#].*$/, '').replace(/[^/]*$/, '');
      url = new URL('./', location.origin + (location.pathname.indexOf('/LevelUpDay/') === 0 ? '/LevelUpDay/' : '/')).href + '#login=' + rs[0].code;
      var q = window.qrcode(0, 'M'); q.addData(url); q.make(); ov.querySelector('.acc-qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
      var c = ov.querySelector('[data-copy]'); c.hidden = false; c.onclick = function () { navigator.clipboard.writeText(url).then(function () { tst('📋 ✅'); }, function () {}); };
      var end = Date.now() + rs[0].ttl * 1000, t = setInterval(function () { var s = Math.ceil((end - Date.now()) / 1000); if (!ov.isConnected) { clearInterval(t); return; } ov.querySelector('[data-t]').textContent = '⏱ ' + s + 's'; if (s <= 0) { clearInterval(t); ov._close(); } }, 500);
    } catch (e) { ov.querySelector('.acc-qr').textContent = '⚠️'; tst('⚠️ ' + (e && e.message || e)); }
  }
  // Skanerlangan havola: #login=<kod>
  (function () {
    var m = location.hash.match(/^#login=([0-9a-f]{40})$/); if (!m) return;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    setTimeout(async function () {
      try { await _cloudWaitBooted(); } catch (e) {}
      if (S.cloudLinked) { tst(L('Bu qurilmada allaqachon akkauntga kirilgan', 'This device is already signed in', 'На этом устройстве уже выполнен вход')); return; }
      if (!(await A.confirmBox('🔗 ' + L('Akkauntga kirish', 'Sign in', 'Вход в аккаунт'), H(L('QR kodni O\'ZINGIZNING qurilmangizdan skanerladingizmi? Shu qurilma o\'sha akkauntga ulanadi.', 'Did you scan the QR from YOUR OWN device? This device will be connected to that account.', 'Вы отсканировали QR со СВОЕГО устройства? Это устройство подключится к тому аккаунту.')), L('Kirish', 'Sign in', 'Войти')))) return;
      try {
        var d = await tools({ action: 'link_redeem', code: m[1] });
        var v = await supabase.auth.verifyOtp({ token_hash: d.token_hash, type: 'email' });
        if (v.error || !v.data.session) v = await supabase.auth.verifyOtp({ token_hash: d.token_hash, type: 'magiclink' });
        if (v.error || !v.data.session) throw new Error((v.error && v.error.message) || 'session');
        await cloudBoot(v.data.session); try { closeWelcomeSurvey(); render(); } catch (e) {}
      } catch (e) { tst('⚠️ ' + (/expired|bad_code/.test(e.message) ? L('Kod eskirgan — yangisini oching', 'The code has expired — open a new one', 'Код устарел — откройте новый') : e.message)); }
    }, 600);
  })();

  // =========================================================
  // 🍅 Jonli Pomodoro. S.pomoLive — JSON matn (ikki qurilma maydonlari aralashib ketmasin)
  // =========================================================
  var _sig = null, _hide = '', _yielded = 0;
  function live() { try { return S.pomoLive ? JSON.parse(S.pomoLive) : null; } catch (e) { return null; } }
  function publish(v) { S.pomoLive = v ? JSON.stringify(v) : null; try { saveToLocalStorage(S); scheduleAppStateSync(true); } catch (e) {} }
  function pomoTick() {
    if (!ready() || !window.pomoActiveAct) return;
    var me = A.deviceId(), v = live(), a = window.pomoActiveAct(), run = !!(a && a.running);
    // Boshqa qurilma shu yerdagi taymerni olib ketgan
    if (run && v && v.dev !== me && v.from === me && v.at > _yielded) {
      _yielded = v.at; _sig = null; window.pomoYield(v.at);
      tst('📲 ' + L('Pomodoro boshqa qurilmada davom etmoqda: ', 'Pomodoro continues on: ', 'Pomodoro продолжается на: ') + v.devName); bar(); return;
    }
    if (run) {
      var left = Math.round(window.pomoPhaseLeftMs(a)), endAt = Date.now() + left;
      if (!_sig || _sig.id !== a.id || _sig.ph !== a.phase || Math.abs(_sig.end - endAt) > 6000) {
        var from = _sig || !v || v.dev === me ? null : _take; _take = null;
        _sig = { id: a.id, ph: a.phase, end: endAt };
        publish({ dev: me, devName: A.deviceName(), from: from, actId: a.id, name: a.name, emoji: a.emoji, color: a.color, limit: a.limit, phase: a.phase, long: !!a.lastBreakIsLong, pomoCount: a.pomoCount || 0, endAt: endAt, at: Date.now() });
      }
    } else { _sig = null; if (v && v.dev === me) publish(null); }
    bar();
  }
  var _take = null;
  function bar() {
    var v = live(), el = document.querySelector('.s2-live'), show = v && v.dev !== A.deviceId() && v.endAt > Date.now() && _hide !== v.dev + v.actId && !_sig;
    if (!show) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement('div'); el.className = 's2-live';
      el.innerHTML = '<div></div><button type="button" class="x-btn sm"></button><button type="button" class="s2-x" aria-label="✕">✕</button>'; document.body.appendChild(el);
      el.querySelector('.x-btn').onclick = function () { var x = live(); if (!x) return; _take = x.dev; window.pomoTakeOver(Object.assign({ running: true }, x)); pomoTick(); };
      el.querySelector('.s2-x').onclick = function () { var x = live(); _hide = x ? x.dev + x.actId : ''; el.remove(); };
    }
    var s = Math.max(0, Math.round((v.endAt - Date.now()) / 1000));
    el.firstChild.innerHTML = '<b>' + H((v.phase === 'break' ? '☕' : v.emoji || '🍅') + ' ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')) + '</b> ' + H(v.name) + ' <small>· ' + H(v.devName) + '</small>';
    el.querySelector('.x-btn').textContent = L('Shu yerda davom etish', 'Continue here', 'Продолжить здесь');
  }
  setInterval(function () { try { pomoTick(); } catch (e) {} }, 1000);

  // =========================================================
  // ✈️ Telegram zaxirasi (haftada bir, xohlasa)
  // =========================================================
  async function tgBackup(auto) {
    var d = _appStatePayload(); d.tasks = JSON.parse(JSON.stringify(S.tasks || []));
    if (S.encOn) PK.forEach(function (k) { delete d[k]; }); // shifrlangan bo'lim ochiq faylga chiqmaydi
    var at = new Date().toISOString(), file = { app: 'LevelUpDay', exportType: 'all', exportedAt: at, data: { state: JSON.stringify({ data: d, updated_at: at }), tasks: JSON.stringify(S.tasks || []), __ls: d._ls } };
    try {
      await tools({ action: 'tg_backup', file: JSON.stringify(file), caption: '☁️ LevelUpDay — ' + L('zaxira nusxa. Tiklash: Import', 'backup. Restore: Import', 'копия. Восстановление: Импорт') });
      S.tgBackupAt = Date.now(); save(); if (!auto) tst('✈️ ' + L('Telegramga yuborildi', 'Sent to Telegram', 'Отправлено в Telegram')); return true;
    } catch (e) { if (!auto) tst('⚠️ ' + (/no_telegram/.test(e.message) ? L('Avval Telegram botni ulang (Kirish → Telegram)', 'Connect the Telegram bot first (Sign-in → Telegram)', 'Сначала подключите Telegram-бота (Вход → Telegram)') : e.message)); return false; }
  }
  var _tgTry = 0;
  setInterval(function () { if (ready() && S.tgBackup && navigator.onLine !== false && Date.now() - (S.tgBackupAt || 0) > 7 * 864e5 && Date.now() - _tgTry > 36e5) { _tgTry = Date.now(); tgBackup(true); } }, 60000);

  // =========================================================
  // Sinxronlash markazidagi qo'shimchalar
  // =========================================================
  async function tab(name, body) {
    if (!ready()) return;
    if (name === 'status') {
      var sk = _syncSkipGet(), G = [['design', '🎨 ' + L('Dizayn', 'Design', 'Дизайн')], ['sound', '🔊 ' + L('Ovoz', 'Sound', 'Звук')], ['pomo', '🍅 ' + L('Pomodoro sozlamasi', 'Pomodoro settings', 'Настройки Pomodoro')]];
      var d = add(body, '<div class="acc-lbl">⚙️ ' + H(L('Hamma qurilmada bir xil bo\'lsin', 'Keep the same on all devices', 'Одинаково на всех устройствах')) + '</div><div class="acc-chips">' + G.map(function (g) { return '<button type="button" data-g="' + g[0] + '" aria-pressed="' + (sk.indexOf(g[0]) === -1) + '" class="' + (sk.indexOf(g[0]) === -1 ? 'on' : '') + '">' + H(g[1]) + '</button>'; }).join('') + '</div>');
      d.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { var a = _syncSkipGet(), i = a.indexOf(b.dataset.g); if (i === -1) a.push(b.dataset.g); else a.splice(i, 1); localStorage.setItem('ludSyncSkip', JSON.stringify(a)); b.classList.toggle('on', i !== -1); b.setAttribute('aria-pressed', i !== -1); scheduleAppStateSync(); }; });
    } else if (name === 'backups') {
      var t = document.createElement('div'); t.innerHTML = '<div class="acc-acts" style="justify-content:flex-start"><button type="button" class="x-btn ghost" data-tg>✈️ ' + H(L('Telegramga yuborish', 'Send to Telegram', 'Отправить в Telegram')) + '</button></div><label class="acc-switch"><input type="checkbox"' + (S.tgBackup ? ' checked' : '') + '><span>' + H(L('Har hafta o\'zi yuborsin', 'Send every week automatically', 'Отправлять каждую неделю')) + '</span></label>';
      var nb = body.querySelector('[data-now]'); if (nb) nb.after(t); else body.appendChild(t);
      t.querySelector('[data-tg]').onclick = async function () { this.disabled = true; await tgBackup(false); this.disabled = false; };
      t.querySelector('input').onchange = function () { S.tgBackup = this.checked; save(); };
    } else if (name === 'devices') {
      var q = document.createElement('div'); q.className = 'acc-grid2'; q.style.gridTemplateColumns = '1fr'; q.innerHTML = act('🔗', L('QR bilan yangi qurilma qo\'shish', 'Add a device with a QR code', 'Добавить устройство по QR'), L('Parolsiz, kamera bilan', 'No password, just the camera', 'Без пароля, камерой'), 'data-qr'); body.prepend(q);
      q.querySelector('[data-qr]').onclick = showQr;
    } else if (name === 'login') {
      var fs = []; try { var f = await supabase.auth.mfa.listFactors(); fs = (f.data && f.data.totp) || []; } catch (e) { return; }
      if (!body.isConnected) return;
      var m = add(body, '<div class="acc-row" style="margin-top:6px"><span class="acc-ic">🔢</span><div class="acc-row-m"><b>' + H(L('Ikki bosqichli himoya (2FA)', 'Two-step verification (2FA)', 'Двухэтапная защита (2FA)')) + (fs.length ? ' <em class="acc-tag ok">✓</em>' : '') + '</b><small>' + H(L('Yangi qurilmada kirganda telefondagi kod ham so\'raladi', 'New sign-ins also need a code from your phone', 'При новом входе нужен ещё код с телефона')) + '</small></div><button type="button" class="x-btn sm ghost">' + H(fs.length ? L('O\'chirish', 'Turn off', 'Выключить') : L('Yoqish', 'Turn on', 'Включить')) + '</button></div>');
      m.querySelector('button').onclick = function () { setup2fa(fs); };
    } else if (name === 'lock') {
      var e = add(body, '<div class="acc-row" style="margin-top:6px"><span class="acc-ic">🔏</span><div class="acc-row-m"><b>' + H(L('Maxfiy yozuvlarni shifrlash', 'Encrypt private notes', 'Шифровать личные записи')) + (S.encOn && !S._encHold ? ' <em class="acc-tag ok">✓</em>' : '') + '</b><small>' + H(L('Kayfiyat, kunlik xulosa, sog\'liq va maxfiy odatni bulutda faqat siz o\'qiysiz', 'Only you can read your mood, reviews, health and secret habit in the cloud', 'Настроение, итоги, здоровье и секретную привычку в облаке читаете только вы')) + '</small></div><button type="button" class="x-btn sm ghost">' + H(S._encHold ? L('Ochish', 'Unlock', 'Открыть') : S.encOn ? L('O\'chirish', 'Turn off', 'Выключить') : L('Yoqish', 'Turn on', 'Включить')) + '</button></div>');
      e.querySelector('button').onclick = encOnOff;
    }
  }
  window.LUSync2 = { tab: tab, mfaGate: mfaGate, _tick: pomoTick };
})();
