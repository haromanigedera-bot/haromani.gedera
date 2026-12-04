'use strict';
// Running list of names for the home page. Lives in its own page, marked noindex,
// so the names are not indexed as part of the home page.
const HEB_ORDER = ['תשרי','חשון','כסלו','טבת','שבט','אדר','אדר_א','אדר_ב','ניסן','אייר','סיון','תמוז','אב','אלול'];
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const monthLabel = m => m === 'אדר_ב' ? 'אדר ב׳' : m === 'אדר_א' ? 'אדר א׳' : (m || '');

function decodeNames(data) {
  if (Array.isArray(data.names)) return data.names.slice();
  if (!data.data) return [];
  const bytes = Uint8Array.from(atob(data.data), c => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function empty() {
  document.body.insertAdjacentHTML('beforeend',
    '<div class="empty"><div>רשימת השמות תעלה לכאן בקרוב<small>שמות מוצגים באתר רק באישור המשפחה</small></div></div>');
}

(async () => {
  try {
    const r = await fetch('names.json', { cache: 'no-store' });
    if (!r.ok) return empty();
    const list = decodeNames(await r.json());
    if (!list.length) return empty();
    list.sort((a, b) => {
      const m = HEB_ORDER.indexOf(a.month) - HEB_ORDER.indexOf(b.month);
      return m !== 0 ? m : (a.name || '').localeCompare(b.name || '', 'he');
    });
    // each flame starts at its own point of the cycle, so they don't flicker in step
    const delay = i => `animation-delay:-${((i * 0.731) % 4.3).toFixed(2)}s`;
    const candle = i => `
        <svg class="c" viewBox="0 0 22 52" aria-hidden="true">
          <circle class="glow" style="${delay(i)}" cx="11" cy="12" r="11" fill="url(#cg)"/>
          <rect x="6" y="22" width="10" height="28" rx="1.5" fill="url(#cw)"/>
          <ellipse cx="11" cy="22.3" rx="5" ry="1.2" fill="#f6efe0"/>
          <path d="M11 22 q-.4 -2 .3 -3.6" stroke="#2b2018" stroke-width=".9" fill="none"/>
          <g class="sway" style="${delay(i + 3)}"><g class="fl" style="${delay(i + 7)}">
            <path d="M11 3 C13.6 8 15.2 12 14.2 15.6 C13.4 18.6 8.6 18.6 7.8 15.6 C6.8 12 8.4 8 11 3Z" fill="url(#co)"/>
            <path d="M11 9 C12.2 11.6 12.8 13.6 12.2 15.4 C11.8 16.8 10.2 16.8 9.8 15.4 C9.2 13.6 9.8 11.6 11 9Z" fill="#fffbea"/>
          </g></g>
        </svg>`;
    // yahrzeit this week / today
    const Y = window.Yahrzeit, today = Y ? Y.todayHDate() : null;
    list.forEach(s => { try { s._wk = today ? Y.weekStatus(s, today) : null; } catch { s._wk = null; } });
    const tag = (s, long) => {
      const w = s._wk; if (!w) return '';
      const his = s.gender === 'נקבה' ? 'לפטירתה' : 'לפטירתו';
      if (w.isToday) return `<div class="tag">${long ? `היום יום השנה ${his}` : 'היום יום השנה'}</div>`;
      if (long) return `<div class="tag">יום השנה ${his}<b>יום ${w.dow}, ${esc(w.hebDate)}</b></div>`;
      return `<div class="tag">השבוע · יום ${w.dow}, ${esc(w.hebDate)}</div>`;
    };
    const card = (s, i, long) => `
      <div class="soul${s._wk ? (s._wk.isToday ? ' wk today' : ' wk') : ''}">${candle(i)}
        <div class="t">
          <div class="n">${esc(s.name)}</div>
          <div class="p">${s.gender === 'נקבה' ? 'בת ' : 'בן '}${esc(s.parent || '')}</div>
          <div class="d">${esc([s.day, monthLabel(s.month), s.year].filter(Boolean).join(' '))}</div>
          ${tag(s, long)}
        </div>
      </div>`;
    const cards = list.map((s, i) => card(s, i, false)).join('');

    // pinned panel: this week's names, today first, then by day of the week
    const week = list.map((s, i) => [s, i]).filter(([s]) => s._wk)
      .sort(([a], [b]) => (b._wk.isToday - a._wk.isToday) || (a._wk.abs - b._wk.abs));
    if (week.length) {
      const box = document.getElementById('week');
      box.innerHTML = `<h3>אזכרות השבוע<small>תהא נשמתם צרורה בצרור החיים</small></h3>
        <div class="list">${week.map(([s, i]) => card(s, i + 1000, true)).join('')}</div>`;
      box.hidden = false;
      // ask the home page to make the frame taller by the panel, so the moving list keeps its room
      parent.postMessage({ nerTickerExtra: box.offsetHeight }, location.origin);
    }
    const track = document.getElementById('track');
    // Copies one after the other; sliding up by exactly one copy loops seamlessly.
    // With few names one copy is shorter than the window, so add copies to fill it.
    track.innerHTML = `<div class="list">${cards}</div>`;
    const h = track.firstElementChild.offsetHeight || 1;
    const copies = Math.ceil(Math.max(innerHeight, 440) / h) + 1;
    track.innerHTML += `<div class="list" aria-hidden="true">${cards}</div>`.repeat(copies - 1);
    track.style.setProperty('--shift', -h + 'px');
    track.style.setProperty('--dur', Math.max(12, h / 14) + 's');   // ~14px per second
  } catch { empty(); }
})();
