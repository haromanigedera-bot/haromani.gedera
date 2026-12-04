'use strict';
// Full list of names (names.html), in the screen's style: this week's yahrzeits in the
// big gold frames on top, then every name on its plaque. Rendering: memorial.js.
(async () => {
  const board = document.getElementById('memorial-all');
  if (!board || !window.Memorial) return;
  const count = document.getElementById('names-all-count');
  try {
    const M = window.Memorial, list = await M.load();
    if (!list.length) throw new Error('empty');
    const week = M.thisWeek(list);
    if (week.length) {
      const w = document.getElementById('memorial-week');
      w.innerHTML = M.weekPanel(week);
      w.hidden = false;
    }
    document.getElementById('memorial-list').innerHTML = list.map(M.plaque).join('');
    if (count) count.textContent = `${list.length} שמות · באישור המשפחות`;
  } catch {
    board.outerHTML = `<div class="empty">רשימת השמות תעלה לכאן בקרוב.<br>
      <span style="font-size:14px">שמות מוצגים באתר רק באישור מפורש של המשפחה.</span></div>`;
  }
})();
