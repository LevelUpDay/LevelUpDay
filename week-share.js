// 📤 HAFTALIK NATIJA RASMI — haftalik hisobotdan (script.js → showWeeklyReport) 1080×1350 rasm chizadi: Telegram / Instagram'ga ulashish yoki yuklab olish.
// Rasm faqat shu qurilmada chiziladi, hech qayerga yuborilmaydi.
(function () {
  'use strict';
  function L(uz, en, ru) { try { return _cl(uz, en, ru); } catch (e) { return en; } }
  var W = 1080, H = 1350, F = '"DM Sans", system-ui, Arial, sans-serif', FH = 'Syne, "DM Sans", system-ui, Arial, sans-serif';
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fill(); }
  function fit(c, s, w, size, wt, fam) { do { c.font = wt + ' ' + size + 'px ' + fam; size -= 2; } while (c.measureText(s).width > w && size > 20); }
  function draw(D) {
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var c = cv.getContext('2d');
    var ac = '#7C5CFC'; try { ac = getComputedStyle(document.body).getPropertyValue('--accent').trim() || ac; } catch (e) {}
    c.fillStyle = '#101018'; c.fillRect(0, 0, W, H);
    c.textBaseline = 'alphabetic';
    c.fillStyle = '#fff'; c.font = '800 44px ' + FH; c.fillText('LevelUpDay', 80, 120);
    c.fillStyle = '#A9A6BC'; c.font = '500 34px ' + F; c.textAlign = 'right'; c.fillText(tkShortDate(D.days[0]) + ' – ' + tkShortDate(D.days[6]), W - 80, 118); c.textAlign = 'left';
    // Asosiy raqam
    var nm = (S.profile && S.profile.name) || ''; if (nm === 'Foydalanuvchi') nm = '';
    if (nm) { c.fillStyle = '#A9A6BC'; fit(c, nm, W - 160, 40, 600, F); c.fillText(nm, 80, 236); }
    c.fillStyle = '#fff'; c.font = '800 250px ' + FH; c.fillText(String(D.total), 72, 470); var nw = c.measureText(String(D.total)).width;
    var ln = L(['vazifa', 'bajardim'], ['tasks', 'done'], ['задач', 'сделано']); c.font = '700 58px ' + F;
    if (nw < 620) { c.fillText(ln[0], 72 + nw + 36, 402); c.fillStyle = ac; c.fillText(ln[1], 72 + nw + 36, 470); } else { c.fillText(ln.join(' '), 80, 550); }
    // Kunlar
    var max = Math.max.apply(null, D.tasks.concat([1])), wd = getShortDaysArr(), gx = 80, gw = (W - 160 - 6 * 22) / 7, by = 930, bh = 300;
    D.days.forEach(function (d, i) {
      var x = gx + i * (gw + 22), v = D.tasks[i], h = v ? Math.max(28, Math.round(v / max * bh)) : 12;
      c.fillStyle = !v ? '#2A2A38' : i === D.bestIdx ? '#F5B83D' : ac; rr(c, x, by - h, gw, h, 20);
      c.textAlign = 'center'; if (v) { c.fillStyle = '#fff'; c.font = '700 34px ' + F; c.fillText(String(v), x + gw / 2, by - h - 18); }
      c.fillStyle = '#A9A6BC'; c.font = '500 32px ' + F; c.fillText(wd[new Date(d + 'T00:00:00').getDay()], x + gw / 2, by + 50); c.textAlign = 'left';
    });
    // Pastki qator: faqat noldan katta natijalar
    var st = [[S.streak || 0, L('kun ketma-ket', 'day streak', 'дней подряд')], [D.perfect, L('mukammal kun', 'perfect days', 'идеальных дней')], [D.pomo, L('daqiqa fokus', 'focus minutes', 'минут фокуса')], [D.coins, L('tanga', 'coins', 'монет')]].filter(function (x) { return x[0] > 0; }).slice(0, 3);
    var sw = (W - 160) / Math.max(st.length, 1);
    st.forEach(function (x, i) { c.fillStyle = '#fff'; c.font = '800 68px ' + FH; c.fillText(String(x[0]), 80 + i * sw, 1120); c.fillStyle = '#A9A6BC'; fit(c, x[1], sw - 24, 32, 500, F); c.fillText(x[1], 80 + i * sw, 1166); });
    c.fillStyle = '#7F7C92'; c.font = '500 30px ' + F; c.fillText('levelupday.github.io/LevelUpDay', 80, 1276);
    return cv;
  }
  async function open(D) {
    try { await Promise.all([document.fonts.load('800 60px Syne'), document.fonts.load('700 40px "DM Sans"')]); } catch (e) {}
    var cv = draw(D), url = cv.toDataURL('image/png');
    var blob = await new Promise(function (r) { cv.toBlob(r, 'image/png'); }); if (!blob) { toast('⚠️ ' + L('Rasm chiqmadi', 'Could not make the image', 'Не удалось создать картинку')); return; }
    var file = null, can = false; try { file = new File([blob], 'levelupday-' + D.days[0] + '.png', { type: 'image/png' }); can = !!(navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) {}
    var ov = LUAccount.modal('<h3 class="acc-h">' + L('Haftalik natijam', 'My week', 'Моя неделя') + '</h3><img class="ws-img" width="1080" height="1350" alt="' + L('Haftalik natija rasmi', 'Weekly result image', 'Картинка с итогами недели') + '" src="' + url + '"><div class="acc-acts">' +
      '<button type="button" class="x-btn' + (can ? ' ghost' : '') + '" data-dl>' + L('Yuklab olish', 'Download', 'Скачать') + '</button>' + (can ? '<button type="button" class="x-btn" data-sh>' + L('Ulashish', 'Share', 'Поделиться') + '</button>' : '') + '</div>', 'ws-img-box');
    ov.classList.add('acc-top');
    ov.querySelector('[data-dl]').onclick = function () { var a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = 'levelupday-' + D.days[0] + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 10000); toast('✅ ' + L('Rasm yuklandi', 'Image downloaded', 'Картинка скачана')); };
    var sh = ov.querySelector('[data-sh]'); if (sh) sh.onclick = function () { navigator.share({ files: [file], title: 'LevelUpDay' }).catch(function () {}); };
  }
  window.LUWeekShare = { open: open, draw: draw };
})();
