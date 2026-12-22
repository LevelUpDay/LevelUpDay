// 🏷 Karta va asosiy tugmalarni belgilash: do'kondagi effektlar (3D kartalar, spotlight, neon, yaltiroq…) va
// interfeys uslublari (Glass, Soft, Retro…) hamma bo'limda ishlashi uchun.
//   .lu-card  — bo'limdagi eng tashqi karta ko'rinishidagi element
//   .lu-cardg — o'z gradient foni bor karta (uslublar uning fonini almashtirmaydi)
//   .lu-pri   — fon rangi accent bo'lgan asosiy tugma (oynalar ichida ham)
(function () {
  'use strict';
  var KNOWN = '.task-card, .stat, .x-card, .x-sec, .x-shop-it, .x-feed-it, .th-it, .fd-card, .dz-card, .badge-card, .add-task-btn, #level-panel';
  var SKIP = 'button, input, select, textarea, a, label, canvas, svg, img, table, .tab, [role="button"], [role="tablist"], .uk-seg, .modal-overlay, .lu-nocard, [data-lu-nocard]';
  var CTRL = '.tab, [role="tab"], [aria-pressed], [aria-checked], [aria-selected], .on, .sel, .active, .check-btn, .subtask-check, .uk-seg *, .x-tchip, .day-btn';
  var root = document.documentElement, timer = 0, probe = null;

  function accent() {
    if (!probe || !probe.isConnected) {
      probe = document.createElement('i'); probe.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden;color:var(--accent)';
      probe.setAttribute('aria-hidden', 'true'); document.body.appendChild(probe);
    }
    return getComputedStyle(probe).color;
  }
  function clear(c) { return !c || c === 'transparent' || /,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c); }
  function walk(el, depth) {
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
      if (c.classList.contains('lu-card') || c.matches(KNOWN) || c.matches(SKIP)) continue;
      var w = c.offsetWidth, h = c.offsetHeight;
      if (!w || !h) continue; // ko'rinmayapti — ko'ringanda qayta tekshiriladi
      if (w >= 140 && h >= 44) {
        var s = getComputedStyle(c), img = s.backgroundImage !== 'none';
        var framed = parseFloat(s.borderTopWidth) > 0 && !clear(s.borderTopColor) && parseFloat(s.borderBottomWidth) > 0;
        if (parseFloat(s.borderTopLeftRadius) >= 8 && (framed || img || !clear(s.backgroundColor)) && s.position !== 'fixed') {
          c.classList.add('lu-card'); if (img) c.classList.add('lu-cardg');
          continue;
        }
      }
      if (depth < 9) walk(c, depth + 1);
    }
  }
  function buttons() {
    var ac = accent();
    document.querySelectorAll('.wrapper button:not(.lu-pri), .modal-overlay.open button:not(.lu-pri), .x-ov button:not(.lu-pri), .ws-box button:not(.lu-pri)').forEach(function (b) {
      if (b.offsetHeight < 28 || b.offsetWidth < 44 || b.matches(CTRL)) return;
      var s = getComputedStyle(b);
      if (s.position !== 'static' && s.position !== 'relative') return;
      if (s.backgroundColor === ac || s.backgroundImage.indexOf(ac) !== -1) b.classList.add('lu-pri');
    });
  }
  function scan() {
    timer = 0;
    if (document.hidden || !document.body) return;
    try {
      var v = document.getElementById('view-' + root.getAttribute('data-tab'));
      if (v) walk(v, 0);
      buttons();
    } catch (e) {}
  }
  function soon() { if (!timer) timer = setTimeout(function () { (window.requestIdleCallback || function (f) { f(); })(scan, { timeout: 500 }); }, 220); }
  window.LUTags = { scan: scan, soon: soon };

  new MutationObserver(soon).observe(root, { attributes: true, attributeFilter: ['data-tab', 'class', 'data-x-theme'] });
  function start() {
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length) { soon(); return; }
    }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('click', soon, { passive: true, capture: true }); // yig'iladigan panellar ochilganda
    soon();
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
