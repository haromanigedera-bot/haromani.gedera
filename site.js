/* Shared chrome for every page. Set data-page on <body> to light the right tab. */

const PAGES = [
  {href:'index.html',    label:'הבית'},
  {href:'history.html',  label:'ההיסטוריה'},
  {href:'rabbi.html',    label:'הצדיק משטפנשט'},
  {href:'gan-eden.html', label:'גן גיא אידן'},
  {href:'names.html',    label:'נר נשמה'},
  {href:'dedicate.html', label:'הנצחה ותרומה'}
];

const SITE_VERSION = '2.1.0';
const SITE_BUILT   = '2026-08-20';

const SYN = {
  name:'בית כנסת הרומני',
  sub:'ע״ש הצדיק רבי אברהם מתתיהו פרידמן זצ״ל, האדמו״ר משטפנשט',
  city:'גדרה'
};

function chrome(){
  const cur = document.body.dataset.page || '';
  document.body.insertAdjacentHTML('afterbegin', `
  <header><div class="wrap nav">
    <a class="brand" href="index.html">
      <img src="assets/logo-white.png" alt="">
      <span><b>${SYN.name}</b><span>${SYN.city}</span></span>
    </a>
    <button class="burger" aria-label="תפריט">☰</button>
    <ul>${PAGES.map(p=>`<li><a class="lnk${p.href===cur?' on':''}" href="${p.href}">${p.label}</a></li>`).join('')}</ul>
  </div></header>`);

  document.body.insertAdjacentHTML('beforeend', `
  <footer>
  <img class="fc fc-r" src="assets/theme/corner.webp" alt="">
  <img class="fc fc-l" src="assets/theme/corner.webp" alt="">
  <div class="wrap">
    <div class="cols">
      <div>
        <img src="assets/logo-white.png" alt="">
        <div><b style="color:#FBEFC4">${SYN.name}</b></div>
        <div>${SYN.sub}</div>
      </div>
      <div>
        <h4>ניווט</h4>
        ${PAGES.map(p=>`<div><a href="${p.href}">${p.label}</a></div>`).join('')}
      </div>
      <div>
        <h4>צור קשר</h4>
        <div class="ico"><img src="assets/theme/icon-pin.webp" alt=""><span>${SYN.name}, ${SYN.city}</span></div>
        <div class="ico"><img src="assets/theme/icon-calendar.webp" alt=""><a href="index.html#lessons-sec">פרשת השבוע ושיעורים</a></div>
        <div style="margin-top:10px">גבאי בית הכנסת: אמיר כהן, שמעון טריקי, טל מרחבי</div>
      </div>
    </div>
    <div class="copy">
      בית כנסת הרומני, ${SYN.city} · האתר נבנה בהתנדבות למען הקהילה<br>
      תמונות הצדיק משטפנשט מתוך
      <a href="https://he.wikipedia.org/wiki/אברהם_מתתיהו_פרידמן" target="_blank" rel="noopener">ויקיפדיה</a>
      וויקישיתוף
      <div style="margin-top:10px;opacity:.55;font-size:12px;direction:ltr"
           title="נבנה ${SITE_BUILT}">v${SITE_VERSION}<span id="data-ver"></span></div>
    </div>
  </div></footer>`);
}

/* Memorial names are rendered by memorial.js (names.html, names-ticker.html). */

document.addEventListener('DOMContentLoaded', () => {
  chrome();
  document.querySelector('.burger').addEventListener('click',
    () => document.querySelector('.nav ul').classList.toggle('open'));
  // the running-names frame asks for extra height when it pins this week's yahrzeits
  window.addEventListener('message', e => {
    const f = document.querySelector('.names-frame');
    if (!f || e.origin !== location.origin || e.source !== f.contentWindow) return;
    const x = +(e.data && e.data.nerTickerExtra);
    if (x > 0 && x < 2000) f.style.height = (440 + Math.round(x)) + 'px';
  });
});
