'use strict';
// Memorial names: load names.json, mark this week's yahrzeits, and render the
// screen-style plaques and frames. Shared by names-ticker.html and names.html.
// Needs hebcal-core + yahrzeit.js loaded first for the weekly marks.
(function () {
  const HEB_ORDER = ['תשרי','חשון','כסלו','טבת','שבט','אדר','אדר_א','אדר_ב','ניסן','אייר','סיון','תמוז','אב','אלול'];
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const monthLabel = m => m === 'אדר_ב' ? 'אדר ב׳' : m === 'אדר_א' ? 'אדר א׳' : (m || '');
  const kin  = s => (s.gender === 'נקבה' ? 'בת ' : 'בן ') + (s.parent || '');
  const poss = s => s.gender === 'נקבה' ? 'לפטירתה' : 'לפטירתו';
  const full = s => [s.day, monthLabel(s.month), s.year].filter(Boolean).join(' ');

  // the screen's flame; each one starts at its own point of the cycle
  const FLAME = i => `<div class="flame"><div class="glow" style="animation-delay:-${(i * .53 % 3.1).toFixed(2)}s"></div>
  <svg viewBox="0 0 40 90" aria-hidden="true"><g class="fl" style="animation-duration:${(2.15 + (i * .37) % 1.3).toFixed(2)}s;animation-delay:-${(i * .71 % 2.4).toFixed(2)}s">
  <path class="f-out" d="M20 4C10 22 4 40 6.5 55 8.8 68.5 13.6 76 20 76s11.2-7.5 13.5-21C36 40 30 22 20 4Z"/>
  <path class="f-mid" d="M20 20c-5.6 11-8.8 22-7.3 30.6C13.9 59 16.6 63 20 63s6.1-4 7.3-12.4C28.8 42 25.6 31 20 20Z"/>
  <path class="f-in" d="M20 38c-2.6 5.6-4 11-3.3 14.8.6 3.2 2 5 3.3 5s2.7-1.8 3.3-5C24 49 22.6 43.6 20 38Z"/>
  </g></svg></div>`;

  function decodeNames(data) {
    if (Array.isArray(data.names)) return data.names.slice();
    if (!data.data) return [];
    const bytes = Uint8Array.from(atob(data.data), c => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  const plaque = (s, i) => {
    const w = s._wk;
    const tag = !w ? '' : w.isToday ? '<div class="pl-tag tag-today">היום יום השנה</div>'
                                    : `<div class="pl-tag tag-week">השבוע · יום ${esc(w.dow)}</div>`;
    return `<div class="plaque"><div class="pl-in">
      <div class="pl-name">${esc(s.name)}</div>
      <div class="pl-par">${esc(kin(s))}</div>
      <div class="pl-date">${esc(full(s))}</div>${tag}
    </div>${FLAME(i)}</div>`;
  };

  const card = (s, i) => {
    const w = s._wk;
    const when = w.isToday ? `היום יום השנה ${poss(s)}` : `יום ${w.dow} · ${w.hebDate}`;
    const yr = w.yearsSince > 0 ? `<div class="cd-yr">שנה ${w.yearsSince} ${poss(s)}</div>` : '';
    return `<div class="mframe${w.isToday ? ' today' : ''}"><div class="cd-in">
      <span class="cd-when stam-label">${esc(when)}</span>
      <div class="cd-name">${esc(s.name)}</div>
      <div class="cd-par">${esc(kin(s))}</div>
      <div class="cd-date">${esc(full(s))}</div>${yr}
    </div>${FLAME(i)}</div>`;
  };

  // → names sorted by month then name, each with ._wk (this week's yahrzeit or null)
  async function load() {
    const r = await fetch('names.json', { cache: 'no-store' });
    if (!r.ok) return [];
    const list = decodeNames(await r.json());
    list.sort((a, b) => {
      const m = HEB_ORDER.indexOf(a.month) - HEB_ORDER.indexOf(b.month);
      return m !== 0 ? m : (a.name || '').localeCompare(b.name || '', 'he');
    });
    const Y = window.Yahrzeit, today = Y ? Y.todayHDate() : null;
    list.forEach(s => { try { s._wk = today ? Y.weekStatus(s, today) : null; } catch { s._wk = null; } });
    return list;
  }

  // this week's names, today first, then by day of the week
  const thisWeek = list => list.filter(s => s._wk)
    .sort((a, b) => (b._wk.isToday - a._wk.isToday) || (a._wk.abs - b._wk.abs));

  const weekPanel = week => `<div class="week-h gold-title">אזכרות השבוע</div>
    <div class="frow">${week.map((s, i) => card(s, i + 50)).join('')}</div>`;

  window.Memorial = { load, thisWeek, weekPanel, plaque, card };
})();
