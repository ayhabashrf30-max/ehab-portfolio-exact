/* QR + day mode + secret visitor counter (local only) */
(function(){
'use strict';
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
/* count visit once per session */
try{
 if(!sessionStorage.getItem('pf-counted')){
  sessionStorage.setItem('pf-counted','1');
  var n=parseInt(ls('pf-visits')||'0',10)+1; ls('pf-visits',String(n));
  var days=JSON.parse(ls('pf-visit-days')||'{}'); var d=new Date().toISOString().slice(0,10);
  days[d]=(days[d]||0)+1; ls('pf-visit-days',JSON.stringify(days));
  if(!ls('pf-first-visit'))ls('pf-first-visit',new Date().toISOString());
 }
 ls('pf-last-visit',new Date().toISOString());
}catch(e){}
/* day mode */
function applyTheme(t){
 document.documentElement.setAttribute('data-theme',t);
 var m=document.querySelector('meta[name="theme-color"]'); if(m)m.setAttribute('content',t==='day'?'#F4EFE3':'#07060B');
 var b=document.getElementById('themeToggle'); if(b){b.textContent=t==='day'?'🌙':'☀️';b.setAttribute('aria-label',t==='day'?'الوضع الليلي':'الوضع النهاري')}
}
applyTheme(ls('pf-theme')||'night');
function inject(){
 var actions=document.querySelector('.nav__actions');
 if(actions&&!document.getElementById('themeToggle')){
  var btn=document.createElement('button');btn.id='themeToggle';btn.type='button';btn.className='lang theme-toggle';
  btn.addEventListener('click',function(){var next=document.documentElement.getAttribute('data-theme')==='day'?'night':'day';ls('pf-theme',next);applyTheme(next)});
  actions.insertBefore(btn,actions.firstChild);applyTheme(ls('pf-theme')||'night');
 }
 var contact=document.querySelector('.contact');
 if(contact&&!document.getElementById('qrCard')){
  var ar=document.documentElement.lang==='ar';
  var card=document.createElement('div');card.id='qrCard';card.className='qr-card';
  card.innerHTML='<img src="assets/img/qr-portfolio.png" alt="QR" width="150" height="150"><div><strong>'+(ar?'امسح وشارك البروتفوليو':'Scan & share my portfolio')+'</strong><span dir="ltr">ehab-portfolio-exact.vercel.app</span><a class="btn btn--sm" href="assets/img/qr-portfolio.png" download="ehab-portfolio-qr.png">'+(ar?'تحميل QR':'Download QR')+'</a></div>';
  contact.appendChild(card);
 }
 /* secret panel */
 function showStats(){
  if(document.getElementById('secretStats'))return;
  var days={};try{days=JSON.parse(ls('pf-visit-days')||'{}')}catch(e){}
  var today=new Date().toISOString().slice(0,10);
  var p=document.createElement('div');p.id='secretStats';p.className='secret-stats';
  p.innerHTML='<button type="button" aria-label="close">✕</button><h3>👁️ عداد الزوار (سري)</h3>'+
   '<p>زيارات هذا الجهاز: <b>'+(ls('pf-visits')||'0')+'</b></p>'+
   '<p>اليوم: <b>'+(days[today]||0)+'</b></p>'+
   '<p>أول زيارة: '+(ls('pf-first-visit')||'—').slice(0,10)+'</p>'+
   '<p class="secret-note">محلي على هذا الجهاز فقط — لعدّ كل الزوار فعليًا يلزم Backend/Analytics.</p>';
  p.querySelector('button').addEventListener('click',function(){p.remove()});
  document.body.appendChild(p);
 }
 if(new URLSearchParams(location.search).get('stats')==='ehab')showStats();
 var brand=document.querySelector('.brand');
 if(brand&&!brand.dataset.secret){
  brand.dataset.secret='1';var timer=null;
  function start(){timer=setTimeout(showStats,1200)}
  function stop(){clearTimeout(timer)}
  brand.addEventListener('pointerdown',start);brand.addEventListener('pointerup',stop);
  brand.addEventListener('pointerleave',stop);brand.addEventListener('contextmenu',function(e){e.preventDefault()});
 }
}
var obs=new MutationObserver(function(){inject()});
obs.observe(document.getElementById('site'),{childList:true});
inject();
})();
