/* Before/after slider + lightbox for any <a class="ph"> photo links. */
document.querySelectorAll('.compare').forEach(c=>{
  const r=c.querySelector('input');
  const set=v=>c.style.setProperty('--pos',v+'%');
  r.addEventListener('input',()=>set(r.value)); set(r.value);
});

(function(){
  const links=[...document.querySelectorAll('a.ph')];
  if(!links.length) return;
  const box=document.createElement('div'); box.className='lb';
  box.innerHTML='<img alt=""><div class="lbcap"></div>'+
    '<button class="x" aria-label="סגור">✕</button>'+
    '<button class="pv" aria-label="הקודם">›</button><button class="nx" aria-label="הבא">‹</button>';
  document.body.appendChild(box);
  const img=box.querySelector('img'), cap=box.querySelector('.lbcap');
  let i=0;
  const show=k=>{ i=(k+links.length)%links.length; const a=links[i];
    img.src=a.href; img.alt=a.querySelector('img').alt;
    cap.innerHTML=a.querySelector('.cap')?a.querySelector('.cap').innerHTML:'';
    box.classList.add('open'); };
  const close=()=>box.classList.remove('open');
  links.forEach((a,k)=>a.addEventListener('click',e=>{e.preventDefault();show(k);}));
  box.querySelector('.x').onclick=close;
  box.querySelector('.nx').onclick=e=>{e.stopPropagation();show(i+1)};
  box.querySelector('.pv').onclick=e=>{e.stopPropagation();show(i-1)};
  box.addEventListener('click',e=>{if(e.target===box)close();});
  document.addEventListener('keydown',e=>{ if(!box.classList.contains('open'))return;
    if(e.key==='Escape')close(); if(e.key==='ArrowLeft')show(i+1); if(e.key==='ArrowRight')show(i-1); });
})();
