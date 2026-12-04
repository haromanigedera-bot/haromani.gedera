'use strict';
// Home page: this week's parsha and Shabbat times in Gedera (hebcal, offline),
// and the lessons the gabbaim publish from the admin panel (lessons.json).
(function () {
  const HC = window.hebcal;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g,
    c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function parsha() {
    const box = $('parsha');
    if (!box || !HC || !window.Yahrzeit) return;
    try {
      const today = window.Yahrzeit.todayHDate();          // rolls over at sunset in Gedera
      const shabbat = today.onOrAfter(6);
      const friday = shabbat.prev();
      const loc = new HC.Location(31.8133, 34.7767, true, 'Asia/Jerusalem', 'גדרה', 'IL');
      const evs = HC.HebrewCalendar.calendar({
        start: friday, end: shabbat, location: loc, il: true,
        sedrot: true, candlelighting: true, candleLightingMins: 20, locale: 'he'
      });
      const find = re => evs.find(e => re.test(e.getDesc()));
      const p = find(/^Parashat/), holiday = !p && evs.find(e => e.getFlags() & HC.flags.CHAG);
      const plain = t => String(t).replace(/[֑-ׇ]/g, '');
      const name = p ? p.render('he') : holiday ? holiday.render('he') : 'שבת';
      const time = re => { const e = find(re); return e && e.eventTimeStr ? e.eventTimeStr : ''; };
      const candles = time(/^Candle lighting/), havdalah = time(/^Havdalah/);
      const isToday = today.isSameDate(shabbat);
      box.innerHTML = `
        <div class="ps-label">${isToday ? 'שבת היום' : 'פרשת השבוע'}</div>
        <div class="ps-name">${esc(plain(name).replace(/^פרשת\s*/, ''))}</div>
        <div class="ps-date">שבת ${esc(shabbat.renderGematriya(true).replace(/\s+\S+$/, ''))}</div>
        ${candles || havdalah ? `<div class="ps-times"><span class="ps-where">זמני השבת בגדרה</span>
          ${candles ? `<span>הדלקת נרות <b>${esc(candles)}</b></span>` : ''}
          ${havdalah ? `<span>צאת השבת <b>${esc(havdalah)}</b></span>` : ''}
        </div>` : ''}`;
      box.hidden = false;
    } catch (e) { console.warn('parsha', e); }
  }

  async function lessons() {
    const box = $('lessons');
    if (!box) return;
    let list = [];
    try {
      const r = await fetch('lessons.json?t=' + Math.floor(Date.now() / 300000), {cache: 'no-cache'});
      if (r.ok) list = (await r.json()).lessons || [];
    } catch {}
    list = list.filter(l => l && (l.title || '').trim());
    if (!list.length) {
      box.innerHTML = '<div class="lesson empty-lesson"><p>לוח השיעורים יתעדכן כאן בקרוב</p></div>';
      return;
    }
    box.innerHTML = list.map(l => `
      <article class="lesson">
        ${l.when || l.time ? `<div class="ls-when">${esc([l.when, l.time && 'בשעה ' + l.time].filter(Boolean).join(' · '))}</div>` : ''}
        <h3>${esc(l.title)}</h3>
        ${l.dedication ? `<p class="ls-ded">${esc(l.dedication)}</p>` : ''}
        ${l.note ? `<p class="ls-note">${esc(l.note)}</p>` : ''}
      </article>`).join('');
  }


  // Logo in the middle of the blue velvet triangle of the right curtain
  // (between the rope and the gold fringe), below the top valance, at any width.
  // Triangle outline in the curtain image's own pixels (curtain-right.webp, 295x772).
  const TRI = [[35,10],[262,10],[250,120],[205,230],[188,262],[175,262],[120,220],[60,120]];
  function clip(poly, inside, cut) {           // Sutherland–Hodgman against one edge
    const out = [];
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length], a = inside(p), b = inside(q);
      if (a) out.push(p);
      if (a !== b) out.push(cut(p, q));
    });
    return out;
  }
  function placeCrest() {
    const stage = document.querySelector('.stage'), cur = stage && stage.querySelector('.c-r'),
          crest = stage && stage.querySelector(':scope > .crest'), val = stage && stage.querySelector('.valance');
    if (!cur || !crest || !cur.naturalHeight) return;
    const S = stage.getBoundingClientRect(), C = cur.getBoundingClientRect(), k = C.height / cur.naturalHeight;
    let poly = TRI.map(([x, y]) => [C.left - S.left + x * k, C.top - S.top + y * k]);
    const top = val.getBoundingClientRect().bottom - S.top - 6, right = Math.min(S.width, innerWidth - S.left);
    const atY = (p, q, y) => [p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]), y];
    const atX = (p, q, x) => [x, p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0])];
    poly = clip(poly, p => p[1] >= top, (p, q) => atY(p, q, top));
    poly = clip(poly, p => p[0] <= right, (p, q) => atX(p, q, right));
    if (poly.length < 3) { crest.style.display = 'none'; return; }
    let A = 0, cx = 0, cy = 0, per = 0;
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length], c = p[0] * q[1] - q[0] * p[1];
      A += c; cx += (p[0] + q[0]) * c; cy += (p[1] + q[1]) * c; per += Math.hypot(q[0] - p[0], q[1] - p[1]);
    });
    A /= 2; cx /= 6 * A; cy /= 6 * A;
    const size = Math.max(52, Math.min(210, 4 * Math.abs(A) / per * 1.25));   // ~ the inscribed circle
    cx = Math.min(cx, right - size / 2 - 4); cy = Math.max(cy, top + size / 2 - 4);
    Object.assign(crest.style, {display: '', left: cx - size / 2 + 'px', top: cy - size / 2 + 'px',
      width: size + 'px', right: 'auto'});
  }

  document.addEventListener('DOMContentLoaded', () => {
    parsha(); lessons();
    const cur = document.querySelector('.stage .c-r');
    if (cur) { cur.complete ? placeCrest() : cur.addEventListener('load', placeCrest); }
    addEventListener('resize', placeCrest);
    addEventListener('load', placeCrest);
  });
})();
