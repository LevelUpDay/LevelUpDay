// 📅 Vazifalar → iCalendar (.ics). Brauzerda ham, supabase/functions/calendar ichida ham aynan shu kod ishlaydi (nusxasi: supabase/functions/calendar/ics.js).
(function (g) {
  'use strict';
  var DAY = 864e5, WD = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  function d8(s) { return s.replace(/-/g, ''); }
  function add(s, n) { return new Date(Date.parse(s + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10); }
  function dow(s) { return new Date(s + 'T00:00:00Z').getUTCDay(); }
  function okD(s) { return typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s)); }
  function okT(s) { return typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s); }
  function plus(t, m) { var x = +t.slice(0, 2) * 60 + +t.slice(3) + m; return x >= 1440 ? '23:59' : ('0' + Math.floor(x / 60)).slice(-2) + ':' + ('0' + x % 60).slice(-2); }
  function txt(s) { return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/[;,]/g, '\\$&').replace(/[\u0000-\u001f\u007f]/g, ''); }
  // Qator 75 baytdan oshmasin (RFC 5545), belgi o'rtasidan bo'linmasin
  function fold(l) { var out = '', n = 0; Array.from(l).forEach(function (c) { var b = c.codePointAt(0); b = b < 128 ? 1 : b < 2048 ? 2 : b < 65536 ? 3 : 4; if (n + b > 73) { out += '\r\n '; n = 1; } out += c; n += b; }); return out; }
  // Bitta vazifa → { dates:[boshlanish kunlari], rule, start, end } yoki null (kalendarga chiqmaydi)
  function when(t, today) {
    if (!t || !t.name || t.isFrozen) return null;
    var start = okT(t.startTime) ? t.startTime : okT(t.remindAt) ? t.remindAt : null, end = null, base = okD(t.createdAt) ? t.createdAt : today;
    if (start) end = okT(t.endTime) && t.endTime > start ? t.endTime : plus(start, 30);
    if (t.repeat === 'once') {
      if (t.done || t.skipped) return null;
      var d = okD(t.dueDate) ? t.dueDate : okD(t.postponedTo) ? t.postponedTo : start ? (base > today ? base : today) : null;
      return d ? { dates: [d], start: start, end: end } : null;
    }
    if (t.repeat === 'dates') { var a = (t.dates || []).filter(okD).sort(); return a.length ? { dates: a, start: start, end: end } : null; }
    if (!start) return null; // vaqtsiz kundalik vazifa kalendarni to'ldirib yubormasin
    if (t.repeat === 'interval') { var n = Math.max(1, parseInt(t.interval, 10) || 1); return { dates: [okD(t.nextDate) ? t.nextDate : base], rule: 'FREQ=DAILY;INTERVAL=' + n, start: start, end: end }; }
    var days = t.repeat === 'weekdays' ? [1, 2, 3, 4, 5] : t.repeat === 'custom-days' ? (t.days || []).map(Number).filter(function (x) { return x >= 0 && x < 7; }) : null;
    if (!days) return { dates: [base], rule: 'FREQ=DAILY', start: start, end: end };
    if (!days.length) return null;
    var s = base; for (var i = 0; i < 7 && days.indexOf(dow(s)) === -1; i++) s = add(s, 1);
    return { dates: [s], rule: 'FREQ=WEEKLY;BYDAY=' + days.map(function (x) { return WD[x]; }).join(','), start: start, end: end };
  }
  function build(tasks, o) {
    o = o || {}; var tz = /^[A-Za-z0-9_+\-/]+$/.test(o.tz || '') ? o.tz : 'Asia/Tashkent', now = new Date(o.now || Date.now()), today = o.today || now.toISOString().slice(0, 10);
    var stamp = now.toISOString().replace(/[-:]|\.\d+/g, ''), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LevelUpDay//Tasks//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:LevelUpDay', 'X-WR-TIMEZONE:' + tz, 'REFRESH-INTERVAL;VALUE=DURATION:PT1H', 'X-PUBLISHED-TTL:PT1H'];
    (tasks || []).forEach(function (t) {
      var w = when(t, today); if (!w) return;
      w.dates.forEach(function (d) {
        L.push('BEGIN:VEVENT', 'UID:lud-' + String(t.id).replace(/[^\w-]/g, '') + (w.dates.length > 1 ? '-' + d8(d) : '') + '@levelupday', 'DTSTAMP:' + stamp);
        if (w.start) L.push('DTSTART;TZID=' + tz + ':' + d8(d) + 'T' + w.start.replace(':', '') + '00', 'DTEND;TZID=' + tz + ':' + d8(d) + 'T' + w.end.replace(':', '') + '00');
        else L.push('DTSTART;VALUE=DATE:' + d8(d), 'DTEND;VALUE=DATE:' + d8(add(d, 1)), 'TRANSP:TRANSPARENT');
        if (w.rule) L.push('RRULE:' + w.rule);
        L.push('SUMMARY:' + txt((t.emoji ? t.emoji + ' ' : '') + t.name)); if (t.note) L.push('DESCRIPTION:' + txt(t.note));
        L.push('END:VEVENT');
      });
    });
    L.push('END:VCALENDAR');
    return L.map(fold).join('\r\n') + '\r\n';
  }
  // Bitta vazifani Google Calendar oynasida ochish havolasi
  function google(t, tz, today) {
    var w = when(t, today); if (!w) return null; var d = d8(w.dates[0]);
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent((t.emoji ? t.emoji + ' ' : '') + t.name) +
      '&dates=' + (w.start ? d + 'T' + w.start.replace(':', '') + '00/' + d + 'T' + w.end.replace(':', '') + '00' : d + '/' + d8(add(w.dates[0], 1))) + '&ctz=' + encodeURIComponent(tz) +
      (t.note ? '&details=' + encodeURIComponent(t.note) : '') + (w.rule ? '&recur=' + encodeURIComponent('RRULE:' + w.rule) : '');
  }
  g.LUIcs = { build: build, google: google, when: when };
})(typeof globalThis !== 'undefined' ? globalThis : this);
