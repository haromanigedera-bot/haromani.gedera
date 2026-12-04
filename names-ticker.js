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
    const cards = list.map(s => `
      <div class="soul">
        <div class="n">${esc(s.name)}</div>
        <div class="p">${s.gender === 'נקבה' ? 'בת ' : 'בן '}${esc(s.parent || '')}</div>
        <div class="d">${esc([s.day, monthLabel(s.month), s.year].filter(Boolean).join(' '))}</div>
      </div>`).join('');
    const track = document.getElementById('track');
    // two copies one after the other: sliding by exactly one copy loops seamlessly
    track.innerHTML = `<div class="list">${cards}</div><div class="list" aria-hidden="true">${cards}</div>`;
    track.style.setProperty('--dur', Math.max(30, list.length * 2.4) + 's');
  } catch { empty(); }
})();
