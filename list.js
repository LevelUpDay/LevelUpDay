// 📝 List — tez yozuvlar: tanga/XP yo'q, shunchaki yozib qo'yish.
//   S.xNotes = [{ id, t (matn), at, d (bajarilgan vaqti), p (tepaga qadalgan), c (ro'yxat id) }]
//   S.xLists = [{ id, n (nom) }] — "Xarid", "G'oyalar" kabi ajratilgan ro'yxatlar
(function () {
  'use strict';
  var L = function (uz, en, ru) { return window._cl ? window._cl(uz, en, ru) : uz; };
  var H = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ov = null, cur = '', openId = null, query = '', showDone = false;
  function notes() { if (!Array.isArray(S.xNotes)) S.xNotes = []; return S.xNotes; }
  function lists() { if (!Array.isArray(S.xLists)) S.xLists = []; return S.xLists; }
  function nid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function find(id) { return notes().filter(function (n) { return String(n.id) === String(id); })[0]; }
  function inList(n) { return !cur || n.c === cur; }
  function openCount() { return notes().filter(function (n) { return !n.d; }).length; }
  function commit() { save(); try { window.xRenderToday(); } catch (e) {} }
  function ago(ms) {
    if (!ms) return '';
    var d = new Date(ms), n = new Date(), day = function (x) { return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(); }, k = Math.round((day(n) - day(d)) / 864e5);
    var hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    return k <= 0 ? L('Bugun', 'Today', 'Сегодня') + ' ' + hm : k === 1 ? L('Kecha', 'Yesterday', 'Вчера') : String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + (d.getFullYear() !== n.getFullYear() ? '.' + d.getFullYear() : '');
  }
  function links(t) { return H(t).replace(/\bhttps?:\/\/[^\s<]+[^\s<.,;:!?)]/g, function (u) { return '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 42) + '</a>'; }); }

  function itemHtml(n) {
    var li = lists().filter(function (x) { return x.id === n.c; })[0], id = H(n.id), op = String(openId) === String(n.id);
    var ck = '<button type="button" class="ls-ck" data-a="done" role="checkbox" aria-checked="' + !!n.d + '" aria-label="' + H(L('Bajarildi', 'Done', 'Готово')) + ': ' + H(n.t.slice(0, 60)) + '">' + (n.d ? '✓' : '') + '</button>';
    if (op) return '<div class="ls-it open" data-id="' + id + '">' + ck + '<div class="ls-b"><textarea class="ls-ed" rows="1" aria-label="' + H(L('Matn', 'Text', 'Текст')) + '">' + H(n.t) + '</textarea>'
      + (lists().length ? '<label class="ls-mv">' + H(L('Ro\'yxat', 'List', 'Список')) + ' <select data-mv><option value="">—</option>' + lists().map(function (x) { return '<option value="' + H(x.id) + '"' + (x.id === n.c ? ' selected' : '') + '>' + H(x.n) + '</option>'; }).join('') + '</select></label>' : '')
      + '<div class="ls-acts"><button type="button" data-a="task">📋 ' + H(L('Vazifaga aylantirish', 'Make it a task', 'Сделать задачей')) + '</button><button type="button" data-a="pin">📌 ' + H(n.p ? L('Qadoqdan olish', 'Unpin', 'Открепить') : L('Tepaga qadash', 'Pin to top', 'Закрепить')) + '</button><button type="button" data-a="del">🗑 ' + H(L('O\'chirish', 'Delete', 'Удалить')) + '</button><button type="button" class="ls-ok" data-a="close">' + H(L('Tayyor', 'Done', 'Готово')) + '</button></div></div></div>';
    var sub = [ago(n.at)]; if (li && !cur) sub.push(li.n);
    return '<div class="ls-it' + (n.d ? ' done' : '') + '" data-id="' + id + '">' + ck + '<div class="ls-b" data-a="open" role="button" tabindex="0"><div class="ls-t">' + links(n.t) + '</div><small>' + (n.p ? '📌 ' : '') + H(sub.filter(Boolean).join(' · ')) + '</small></div></div>';
  }
  function draw() {
    if (!ov) return;
    var all = notes(), side = ov.querySelector('.ls-side'), body = ov.querySelector('.ls-body');
    if (cur && !lists().some(function (x) { return x.id === cur; })) cur = '';
    var cnt = function (id) { return all.filter(function (n) { return !n.d && (!id || n.c === id); }).length; };
    var sc = side.scrollLeft;
    side.innerHTML = [{ id: '', n: L('Hammasi', 'All', 'Все') }].concat(lists()).map(function (x) { return '<button type="button" data-l="' + H(x.id) + '" class="' + (x.id === cur ? 'on' : '') + '" aria-pressed="' + (x.id === cur) + '"><span>' + H(x.n) + '</span><b>' + (cnt(x.id) || '') + '</b></button>'; }).join('')
      + '<button type="button" class="ls-new" data-newlist>+ ' + H(L('Ro\'yxat', 'List', 'Список')) + '</button>';
    side.scrollLeft = sc;
    ov.querySelector('.ls-find').hidden = all.length < 8 && !query;
    var q = query.toLowerCase(), vis = all.filter(function (n) { return inList(n) && (!q || n.t.toLowerCase().indexOf(q) !== -1); });
    var act = vis.filter(function (n) { return !n.d; }).sort(function (a, b) { return (b.p ? 1 : 0) - (a.p ? 1 : 0); }), done = vis.filter(function (n) { return n.d; }).sort(function (a, b) { return b.d - a.d; });
    var h = act.map(itemHtml).join('');
    if (!act.length) h += '<div class="ls-empty"><span aria-hidden="true">' + (q ? '🔍' : done.length ? '🎉' : '📝') + '</span>' + H(q ? L('Hech narsa topilmadi', 'Nothing found', 'Ничего не найдено') : done.length ? L('Hammasi bajarildi', 'All done', 'Всё сделано') : L('Xarid, g\'oya, kitob nomi — esdan chiqmasin deganingizni yozing', 'Groceries, ideas, a book title — anything you don\'t want to forget', 'Покупки, идеи, название книги — всё, что нельзя забыть')) + '</div>';
    if (done.length) h += '<div class="ls-dh"><button type="button" data-a="tgl" aria-expanded="' + showDone + '">' + (showDone ? '▾ ' : '▸ ') + H(L('Bajarilgan', 'Completed', 'Выполнено')) + ' · ' + done.length + '</button>' + (showDone ? '<button type="button" data-a="clr">' + H(L('Tozalash', 'Clear', 'Очистить')) + '</button>' : '') + '</div>' + (showDone ? done.map(itemHtml).join('') : '');
    if (cur) h += '<button type="button" class="ls-rm" data-rmlist>' + H(L('Shu ro\'yxatni o\'chirish', 'Delete this list', 'Удалить этот список')) + '</button>';
    body.innerHTML = h;
    var ed = body.querySelector('.ls-ed'); if (ed) { grow(ed); ed.oninput = function () { grow(ed); }; }
  }
  function grow(t) { t.style.height = 'auto'; t.style.height = Math.min(260, t.scrollHeight + 2) + 'px'; }
  // Ochiq yozuv matnini saqlaydi (bo'shatilsa — o'chadi)
  function flush() {
    var ed = ov && ov.querySelector('.ls-ed'), n = ed && find(openId); if (!n) return;
    var v = ed.value.replace(/\s+$/, '');
    if (!v.trim()) { S.xNotes = notes().filter(function (x) { return x !== n; }); commit(); }
    else if (v !== n.t) { n.t = v; n.at = Date.now(); commit(); }
  }
  function remove(arr, msg) {
    var before = notes().slice(); S.xNotes = before.filter(function (n) { return arr.indexOf(n) === -1; }); commit(); draw();
    if (typeof showUndoToast === 'function') showUndoToast('🗑 ' + msg, function () {
      var have = {}; notes().forEach(function (n) { have[n.id] = 1; });
      var back = arr.filter(function (n) { return !have[n.id]; }), now = notes();
      S.xNotes = before.filter(function (n) { return have[n.id] || back.indexOf(n) !== -1; }); now.forEach(function (n) { if (S.xNotes.indexOf(n) === -1) S.xNotes.unshift(n); });
      commit(); draw();
    });
  }
  function add() {
    var inp = ov.querySelector('.ls-in'), t = inp.value.trim(); if (!t) { inp.focus(); return; }
    flush(); openId = null;
    var n = { id: nid('n'), t: t, at: Date.now() }; if (cur) n.c = cur;
    notes().unshift(n); inp.value = ''; grow(inp); query = ''; ov.querySelector('.ls-find').value = ''; commit(); draw(); inp.focus();
    ov.querySelector('.ls-body').scrollTop = 0; try { SFX.click(); } catch (e) {}
  }
  function newList() {
    var side = ov.querySelector('.ls-side'), b = side.querySelector('.ls-new'); if (!b) return;
    var f = document.createElement('form'); f.className = 'ls-nf';
    f.innerHTML = '<input maxlength="24" placeholder="' + H(L('Masalan: Xarid', 'e.g. Groceries', 'Напр.: Покупки')) + '" aria-label="' + H(L('Ro\'yxat nomi', 'List name', 'Название списка')) + '"><button type="submit" aria-label="OK">✓</button>';
    b.replaceWith(f); var i = f.firstChild; i.focus(); f.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    var fin = false, end = function (ok) {
      if (fin) return; fin = true; var v = i.value.trim();
      if (ok && v) { var x = { id: nid('l'), n: v }; lists().push(x); cur = x.id; commit(); }
      draw(); if (ok && v) ov.querySelector('.ls-in').focus();
    };
    f.onsubmit = function (e) { e.preventDefault(); end(true); };
    i.onkeydown = function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(false); } };
    i.onblur = function () { setTimeout(function () { end(true); }, 120); };
  }
  function act(a, id) {
    var n = find(id); if (!n) return;
    if (a === 'open') { flush(); openId = n.id; draw(); var ed = ov.querySelector('.ls-ed'); if (ed) { ed.focus(); ed.setSelectionRange(ed.value.length, ed.value.length); } return; }
    flush(); n = find(id); if (!n) { openId = null; draw(); return; }
    if (a === 'done') { if (n.d) delete n.d; else { n.d = Date.now(); try { SFX.click(); } catch (e) {} } if (String(openId) === String(id)) openId = null; commit(); }
    else if (a === 'pin') { if (n.p) delete n.p; else n.p = 1; openId = null; commit(); }
    else if (a === 'close') openId = null;
    else if (a === 'del') { openId = null; remove([n], L('O\'chirildi', 'Deleted', 'Удалено')); return; }
    else if (a === 'task') {
      var one = n.t.split('\n')[0].trim(), rest = n.t.split('\n').slice(1).join('\n').trim(), tk = window.xInboxAddText ? window.xInboxAddText(one) : null;
      if (!tk) { toast('⚠️ ' + L('Vazifa yaratilmadi', 'Could not create a task', 'Не удалось создать задачу')); return; }
      delete tk.fromTg; if (rest) tk.note = rest.slice(0, 500);
      openId = null; S.xNotes = notes().filter(function (x) { return x !== n; }); commit(); try { render(); } catch (e) {}
      toast('📋 ' + L('Vazifalarga qo\'shildi', 'Added to tasks', 'Добавлено в задачи') + ': ' + tk.name);
    }
    draw();
  }
  function open(id) {
    if (ov) { if (id) act('open', id); return; }
    openId = null; query = '';
    ov = window.LUShop.overlay('ls-ov', 'List');
    ov.box.innerHTML = '<header class="ls-top"><h2>📝 ' + H(L('List', 'List', 'Список')) + '</h2><input type="search" class="ls-find" hidden placeholder="' + H(L('Qidirish', 'Search', 'Поиск')) + '" aria-label="' + H(L('Qidirish', 'Search', 'Поиск')) + '"><button type="button" class="sh-x" aria-label="' + H(L('Yopish', 'Close', 'Закрыть')) + '">✕</button></header>'
      + '<nav class="ls-side"></nav><div class="ls-main"><form class="ls-add"><textarea class="ls-in" rows="1" enterkeyhint="done" placeholder="' + H(L('Yozing va Enter bosing…', 'Type and press Enter…', 'Напишите и нажмите Enter…')) + '" aria-label="' + H(L('Yangi yozuv', 'New note', 'Новая запись')) + '"></textarea><button type="submit" aria-label="' + H(L('Qo\'shish', 'Add', 'Добавить')) + '">＋</button></form><div class="ls-body"></div></div>';
    var close = ov.close; ov.close = function () { flush(); ov = null; close(); };
    ov.querySelector('.sh-x').onclick = function () { ov.close(); };
    var inp = ov.querySelector('.ls-in'), fnd = ov.querySelector('.ls-find');
    inp.oninput = function () { grow(inp); };
    inp.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); add(); } };
    ov.querySelector('.ls-add').onsubmit = function (e) { e.preventDefault(); add(); };
    fnd.oninput = function () { flush(); openId = null; query = fnd.value.trim(); draw(); };
    ov.box.addEventListener('click', function (e) {
      var t = e.target, b;
      if (t.closest('a')) return;
      if ((b = t.closest('[data-l]'))) { flush(); openId = null; cur = b.getAttribute('data-l'); draw(); return; }
      if (t.closest('[data-newlist]')) { flush(); openId = null; newList(); return; }
      if (t.closest('[data-rmlist]')) {
        var li = lists().filter(function (x) { return x.id === cur; })[0]; if (!li) return;
        if (!confirm(L('"' + li.n + '" ro\'yxati o\'chirilsinmi? Ichidagi yozuvlar "Hammasi"da qoladi.', 'Delete the list "' + li.n + '"? Its notes stay in "All".', 'Удалить список «' + li.n + '»? Записи останутся во «Все».'))) return;
        S.xLists = lists().filter(function (x) { return x !== li; }); notes().forEach(function (n) { if (n.c === li.id) delete n.c; }); cur = ''; commit(); draw(); return;
      }
      if (!(b = t.closest('[data-a]'))) return;
      var a = b.getAttribute('data-a');
      if (a === 'tgl') { flush(); showDone = !showDone; draw(); return; }
      if (a === 'clr') { flush(); remove(notes().filter(function (n) { return n.d && inList(n); }), L('Bajarilganlar tozalandi', 'Completed cleared', 'Выполненные очищены')); return; }
      act(a, b.closest('.ls-it').getAttribute('data-id'));
    });
    ov.box.addEventListener('change', function (e) { if (!e.target.matches('[data-mv]')) return; flush(); var n = find(openId); if (!n) return; if (e.target.value) n.c = e.target.value; else delete n.c; commit(); draw(); });
    ov.box.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.ls-b[role=button]')) { e.preventDefault(); act('open', e.target.closest('.ls-it').getAttribute('data-id')); } });
    draw(); if (id) act('open', id); else if (!matchMedia('(pointer: coarse)').matches) setTimeout(function () { if (ov) inp.focus(); }, 60);
  }
  window.LUList = { open: open, count: openCount };
})();
