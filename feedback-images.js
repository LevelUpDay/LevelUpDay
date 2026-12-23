// 🖼 Fikr oynasiga rasm biriktirish: tanlash, tashlash (drag & drop), Ctrl+V. Rasmlar yopiq "feedback" omborida
// (supabase/feedback_images.sql): faqat yuborgan odam va admin ko'radi. window.LUFbImg
(function () {
  'use strict';
  var MAX = 4, SIDE = 1920, LIMIT = 3 * 1024 * 1024, items = [], urls = {};
  function L(uz, en, ru) { try { return _cl(uz, en, ru); } catch (e) { return en; } }
  function signed() { try { return !!(S.cloudLinked && S.cloudUserId); } catch (e) { return false; } }
  function tst(m) { try { toast(m); } catch (e) {} }

  // Kichraytirib JPEG qilamiz: tez yuboriladi, suratdagi joylashuv (EXIF) ma'lumoti ham qolmaydi
  function shrink(file) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var k = Math.min(1, SIDE / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        c.toBlob(function (b) { if (b && b.size <= LIMIT) res(b); else rej(new Error('size')); }, 'image/jpeg', .85);
      };
      im.onerror = function () { URL.revokeObjectURL(u); rej(new Error('decode')); };
      im.src = u;
    });
  }
  async function add(files) {
    files = Array.prototype.filter.call(files || [], function (f) { return f && /^image\//.test(f.type); });
    if (!files.length) { tst('⚠️ ' + L('Faqat rasm qo\'shsa bo\'ladi', 'Only images can be added', 'Можно добавить только изображения')); return; }
    if (!signed()) { tst('🔐 ' + L('Rasm qo\'shish uchun akkauntga kiring', 'Sign in to attach images', 'Войдите, чтобы прикрепить изображение')); return; }
    for (var i = 0; i < files.length; i++) {
      if (items.length >= MAX) { tst('⚠️ ' + L('Ko\'pi bilan ' + MAX + ' ta rasm', 'Up to ' + MAX + ' images', 'Не больше ' + MAX + ' изображений')); break; }
      try { var b = await shrink(files[i]); if (items.length < MAX) items.push({ blob: b, url: URL.createObjectURL(b), path: null }); }
      catch (e) { tst('⚠️ ' + L('Bu rasmni ochib bo\'lmadi', 'Could not open this image', 'Не удалось открыть изображение') + ': ' + files[i].name); }
    }
    draw();
  }
  function draw() {
    var z = document.getElementById('fb-imgs'); if (!z) return;
    z.textContent = '';
    items.forEach(function (it, i) {
      var d = document.createElement('div'), im = document.createElement('img'), x = document.createElement('button');
      d.className = 'fb-thumb'; im.src = it.url; im.alt = L('Rasm', 'Image', 'Изображение') + ' ' + (i + 1); im.onclick = function () { show(it.url); };
      x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', L('Rasmni olib tashlash', 'Remove image', 'Убрать изображение'));
      x.onclick = function () { items.splice(items.indexOf(it), 1); if (it.path) drop([it.path]); URL.revokeObjectURL(it.url); draw(); };
      d.appendChild(im); d.appendChild(x); z.appendChild(d);
    });
    var a = document.getElementById('fb-add'); if (!a) return;
    a.style.display = items.length >= MAX ? 'none' : '';
    a.querySelector('small').textContent = signed() ? (window.matchMedia && matchMedia('(pointer: coarse)').matches ? L('Galereya yoki kameradan', 'From gallery or camera', 'Из галереи или камеры') : L('Tanlang, shu yerga tashlang yoki Ctrl+V', 'Choose, drop here or press Ctrl+V', 'Выберите, перетащите сюда или Ctrl+V')) + ' · ' + items.length + '/' + MAX
      : L('Buning uchun akkauntga kirish kerak', 'You need to sign in for this', 'Для этого нужно войти в аккаунт');
  }
  // Oyna ochilganda
  function mount(ov, box) {
    var inp = document.getElementById('fb-file'), deep = 0;
    document.getElementById('fb-add').onclick = function () { if (signed()) inp.click(); else { ov.remove(); openAccountLinkModal(); } };
    inp.onchange = function () { add(inp.files); inp.value = ''; };
    box.addEventListener('paste', function (e) {
      var f = Array.prototype.filter.call((e.clipboardData && e.clipboardData.files) || [], function (x) { return /^image\//.test(x.type); });
      if (f.length) { e.preventDefault(); add(f); }
    });
    var has = function (e) { return e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') !== -1; };
    ov.addEventListener('dragenter', function (e) { if (has(e)) { e.preventDefault(); deep++; box.classList.add('fb-drop'); } });
    ov.addEventListener('dragover', function (e) { if (has(e)) e.preventDefault(); });
    ov.addEventListener('dragleave', function (e) { if (has(e) && --deep <= 0) { deep = 0; box.classList.remove('fb-drop'); } });
    ov.addEventListener('drop', function (e) { if (has(e)) { e.preventDefault(); deep = 0; box.classList.remove('fb-drop'); add(e.dataTransfer.files); } });
    draw();
  }
  // Yuborish: yuklangan rasm qayta yuklanmaydi (birinchi urinish yarmida uzilsa)
  async function upload() {
    if (!items.length) return null;
    if (!signed()) throw new Error('auth');
    var uid = S.cloudUserId;
    await Promise.all(items.map(async function (it) {
      if (it.path && it.path.indexOf(uid + '/') === 0) return;
      var p = uid + '/' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10) + '.jpg';
      var r = await supabase.storage.from('feedback').upload(p, it.blob, { contentType: 'image/jpeg', cacheControl: '3600' });
      if (r.error) throw r.error;
      it.path = p;
    }));
    return items.map(function (it) { return it.path; });
  }
  function clear() { items.forEach(function (it) { URL.revokeObjectURL(it.url); }); items = []; }
  function drop(paths) { if (paths && paths.length) try { supabase.storage.from('feedback').remove(paths).then(function () {}, function () {}); } catch (e) {} }

  // ---------- Ko'rish (Mening xabarlarim, admin) ----------
  function html(list, bucket) {
    list = (Array.isArray(list) ? list : []).filter(function (p) { return /^[\w-]+\/[\w.-]+$/.test(p); });
    return list.length ? '<div class="fbx-imgs">' + list.map(function (p) { return '<button type="button" class="fbx-img" data-fbimg="' + p + '" data-bk="' + (bucket || 'feedback') + '" aria-label="' + L('Rasmni ochish', 'Open image', 'Открыть изображение') + '"></button>'; }).join('') + '</div>' : '';
  }
  async function hydrate(root) {
    var n = root ? Array.prototype.slice.call(root.querySelectorAll('.fbx-img:empty')) : []; if (!n.length) return;
    var need = n.map(function (b) { return b.dataset.fbimg; }).filter(function (p, i, a) { return a.indexOf(p) === i && !(urls[p] && urls[p].t > Date.now()); });
    if (need.length) try {
      await supabase.auth.getSession(); // ilova endi ochilgan bo'lsa, sessiya tiklanishini kutamiz
      var r = await supabase.storage.from(n[0].dataset.bk || 'feedback').createSignedUrls(need, 3600);
      (r.data || []).forEach(function (x) { if (x.signedUrl) urls[x.path] = { u: x.signedUrl, t: Date.now() + 3e6 }; });
    } catch (e) {}
    n.forEach(function (b) {
      if (b.firstChild) return;
      var u = urls[b.dataset.fbimg]; if (!u) { b.textContent = '⚠️'; return; }
      var im = document.createElement('img'); im.alt = ''; im.src = u.u; b.appendChild(im);
      b.onclick = function (e) { e.stopPropagation(); show(u.u); };
    });
  }
  function show(u) {
    var o = document.createElement('div'), im = document.createElement('img'), x = document.createElement('button');
    o.className = 'fb-view'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); im.src = u; im.alt = '';
    x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', L('Yopish', 'Close', 'Закрыть'));
    var key = function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }, close = function () { document.removeEventListener('keydown', key, true); o.remove(); };
    document.addEventListener('keydown', key, true); o.onclick = close;
    o.appendChild(im); o.appendChild(x); document.body.appendChild(o); x.focus();
  }
  window.LUFbImg = { mount: mount, upload: upload, clear: clear, remove: drop, html: html, hydrate: hydrate, shrink: shrink, count: function () { return items.length; } };
})();
