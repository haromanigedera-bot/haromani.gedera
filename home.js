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

  document.addEventListener('DOMContentLoaded', () => { parsha(); lessons(); });
})();
