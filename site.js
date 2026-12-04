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
  <footer><div class="wrap">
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
        <div>גבאי בית הכנסת: אמיר כהן, שמעון טריקי, טל מרחבי</div>
        <div style="margin-top:6px;color:#8C96BC">להשלמה: כתובת מדויקת, טלפון ומייל</div>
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

/* ── memorial names, from the public names.json ── */
const HEB_ORDER = ['תשרי','חשון','כסלו','טבת','שבט','אדר','אדר_א','אדר_ב','ניסן','אייר','סיון','תמוז','אב','אלול'];

async function loadNames(target, limit){
  const el = document.getElementById(target);
  if(!el) return;
  try{
    const r = await fetch('names.json',{cache:'no-store'});
    if(!r.ok) throw new Error('missing');
    const data = await r.json();
    if(data.generated){
      const dv=document.getElementById('data-ver');
      if(dv) dv.textContent=' · data '+new Date(data.generated)
        .toLocaleDateString('he-IL',{day:'2-digit',month:'2-digit',year:'2-digit'});
    }
    const list = decodeNames(data);
    if(!list.length) return showEmpty(el);
    list.sort((a,b)=>{
      const m = HEB_ORDER.indexOf(a.month)-HEB_ORDER.indexOf(b.month);
      return m!==0 ? m : (a.name||'').localeCompare(b.name||'','he');
    });
    const show = limit ? list.slice(0,limit) : list;
    el.innerHTML = show.map(s=>`
      <div class="soul">
        <div class="n">${esc(s.name)}</div>
        <div class="p">${s.gender==='נקבה'?'בת ':'בן '}${esc(s.parent||'')}</div>
        <div class="d">${esc([s.day, monthLabel(s.month), s.year].filter(Boolean).join(' '))}</div>
      </div>`).join('');
    const c = document.getElementById(target+'-count');
    if(c) c.textContent = limit && list.length>limit
      ? `${show.length} מתוך ${list.length} שמות` : `${list.length} שמות`;
  }catch{ showEmpty(el); }
}

function showEmpty(el){
  el.outerHTML = `<div class="empty">
    רשימת השמות תעלה לכאן בקרוב.<br>
    <span style="font-size:14px">שמות מוצגים באתר רק באישור מפורש של המשפחה.</span></div>`;
}

/* names.json keeps the names base64-encoded, so the plain Hebrew names are not
   sitting as text in the public repo or file for search engines to pick up. */
function decodeNames(data){
  if (Array.isArray(data.names)) return data.names.slice();          // old plain format
  if (!data.data) return [];
  const bytes = Uint8Array.from(atob(data.data), c => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

const monthLabel = m => m==='אדר_ב' ? "אדר ב׳" : m==='אדר_א' ? "אדר א׳" : (m||'');
const esc = t => String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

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
  // names lists: <div id="names-home" data-limit="8"> / <div id="names-all">
  ['names-home','names-all'].forEach(id => {
    const el = document.getElementById(id);
    if (el) loadNames(id, +el.dataset.limit || 0);
  });
});
