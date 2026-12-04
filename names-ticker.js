'use strict';
// Running list of names for the home page. Lives in its own page, marked noindex,
// so the names are not indexed as part of the home page. This week's yahrzeits are
// pinned above the moving list, and stay all week. Rendering: memorial.js.
function empty() {
  document.body.insertAdjacentHTML('beforeend',
    '<div class="empty"><div>רשימת השמות תעלה לכאן בקרוב<small>שמות מוצגים באתר רק באישור המשפחה</small></div></div>');
}

(async () => {
  try {
    const M = window.Memorial, list = await M.load();
    if (!list.length) return empty();

    const week = M.thisWeek(list);
    if (week.length) {
      const box = document.getElementById('week');
      box.innerHTML = M.weekPanel(week);
      box.hidden = false;
      // ask the home page to make the frame taller by the panel, so the moving list keeps its room
      parent.postMessage({ nerTickerExtra: box.offsetHeight }, location.origin);
    }

    const plaques = list.map(M.plaque).join('');
    const track = document.getElementById('track');
    // Copies one after the other; sliding up by exactly one copy loops seamlessly.
    // With few names one copy is shorter than the window, so add copies to fill it.
    track.innerHTML = `<div class="mlist">${plaques}</div>`;
    const h = track.firstElementChild.offsetHeight || 1;
    const copies = Math.ceil(Math.max(innerHeight, 440) / h) + 1;
    track.innerHTML += `<div class="mlist" aria-hidden="true">${plaques}</div>`.repeat(copies - 1);
    track.style.setProperty('--shift', -h + 'px');
    track.style.setProperty('--dur', Math.max(12, h / 14) + 's');   // ~14px per second
  } catch { empty(); }
})();
