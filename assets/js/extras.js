/* QR card */
(function(){
'use strict';
/* day mode removed: clear any previously saved preference */
try{localStorage.removeItem('pf-theme')}catch(e){}
document.documentElement.removeAttribute('data-theme');
function inject(){
 var contact=document.querySelector('.contact');
 if(contact&&!document.getElementById('qrCard')){
  var ar=document.documentElement.lang==='ar';
  var card=document.createElement('div');card.id='qrCard';card.className='qr-card';
  card.innerHTML='<img src="assets/img/qr-portfolio.png" alt="QR" width="150" height="150"><div><strong>'+(ar?'امسح وشارك البروتفوليو':'Scan & share my portfolio')+'</strong><span dir="ltr">ehab-portfolio-exact.vercel.app</span><a class="btn btn--sm" href="assets/img/qr-portfolio.png" download="ehab-portfolio-qr.png">'+(ar?'تحميل QR':'Download QR')+'</a></div>';
  contact.appendChild(card);
 }
}
var obs=new MutationObserver(function(){inject()});
obs.observe(document.getElementById('site'),{childList:true});
inject();
})();
