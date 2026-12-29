(function(){try{
 // Persistent visitor id: same phone/browser counts ONCE as unique visitor, forever (until site data cleared)
 var vid=localStorage.getItem('ehab_visitor_id');
 if(!vid){vid=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():(Math.random().toString(36).slice(2)+Date.now().toString(36)+Math.random().toString(36).slice(2));localStorage.setItem('ehab_visitor_id',vid)}
 var sid=sessionStorage.getItem('ehab_sid');if(!sid){sid=Math.random().toString(36).slice(2)+Date.now().toString(36);sessionStorage.setItem('ehab_sid',sid)}
 // Robust device detection: UA + userAgentData + touch + screen width
 var ua=navigator.userAgent||'';
 var uaMobile=/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Mobi|Tablet|Silk|Kindle/i.test(ua);
 var hintMobile=!!(navigator.userAgentData&&navigator.userAgentData.mobile);
 var touch=(navigator.maxTouchPoints||0)>0;
 var smallScreen=Math.min(screen.width||9999,screen.height||9999)<=820;
 var isMobile=uaMobile||hintMobile||(touch&&smallScreen);
 // Bot/automation signals from the browser itself (server double-checks the UA):
 var botSuspect=!!navigator.webdriver||/bot|crawler|spider|headless|phantom|puppeteer|playwright|selenium|lighthouse|facebookexternalhit|preview/i.test(ua);
 var base={visitor:vid,session:sid,referrer:document.referrer?new URL(document.referrer).hostname:'direct',device:isMobile?'mobile':'desktop',lang:navigator.language,screen:screen.width+'x'+screen.height,utm:new URLSearchParams(location.search).get('utm_source')||''};
 function send(type,extra){var body=JSON.stringify(Object.assign({},base,{type:type},extra||{}));if(navigator.sendBeacon)navigator.sendBeacon('/api/track',new Blob([body],{type:'application/json'}));else fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:body,keepalive:true}).catch(function(){})}
 if(botSuspect){send('pageview',{label:location.pathname,bot:true});return} // counted as excluded bot only, nothing else tracked
 send('pageview',{label:location.pathname});

 // Clicks: label (top button) + which project + WhatsApp flag
 var PROJECTS=[['doktorna-kfs','Doktorna KFS'],['sayed-sara','Sayed & Sara'],['azkar','Azkar'],['elgabha','National Front Party'],['zakat','Zakat El-Komtaweel'],['vitala','Vitala'],['ehab-services','Ehab Services'],['ehab-ashraf-profile','Personal Profile']];
 document.addEventListener('click',function(e){var el=e.target.closest('a,button');if(!el)return;interacted=true;
   var href=el.href||'';
   var label=(el.getAttribute('aria-label')||el.innerText||href||'click').trim().replace(/\s+/g,' ').slice(0,80);
   var project='';for(var i=0;i<PROJECTS.length;i++){if(href.indexOf(PROJECTS[i][0])>-1){project=PROJECTS[i][1];break}}
   var whatsapp=/wa\.me|whatsapp/i.test(href)||/whatsapp|واتساب/i.test(label);
   var contact=whatsapp||/^(tel:|mailto:)/i.test(href);
   send('click',{label:label,project:project,whatsapp:whatsapp,contact:contact});
 },true);

 // Sections viewed (top section)
 var seen={};var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting&&en.target.id&&!seen[en.target.id]){seen[en.target.id]=1;send('section',{section:en.target.id})}})},{threshold:.35});
 setTimeout(function(){document.querySelectorAll('section[id],footer[id],div[id]').forEach(function(s){io.observe(s)})},800);

 // Session duration: count only VISIBLE time, send deltas every 30s + on hide/leave
 var visibleSince=document.visibilityState==='visible'?Date.now():null,pendingSec=0;
 function flushDuration(){if(visibleSince){pendingSec+=(Date.now()-visibleSince)/1000;visibleSince=Date.now()}
   var whole=Math.floor(pendingSec);if(whole>0){pendingSec-=whole;totalVisibleSec+=whole;send('duration',{seconds:whole})}}
 setInterval(function(){if(document.visibilityState==='visible')flushDuration()},30000);
 document.addEventListener('visibilitychange',function(){
   if(document.visibilityState==='hidden'){flushDuration();visibleSince=null;sendScrollFinal()}
   else visibleSince=Date.now();
 });

 // Scroll depth: milestones 25/50/75/100 once per session + final max on leave
 var maxScroll=0,sentMile={};
 function scrollPct(){var h=document.documentElement;var total=h.scrollHeight-innerHeight;if(total<=0)return 100;return Math.min(100,Math.round((scrollY||h.scrollTop)/total*100))}
 function onScroll(){var p=scrollPct();if(p>maxScroll)maxScroll=p;
   [25,50,75,100].forEach(function(m){if(maxScroll>=m&&!sentMile[m]){sentMile[m]=1;send('scroll',{pct:m})}})}
 var ticking=false;
 addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(function(){onScroll();ticking=false})}},{passive:true});
 onScroll();
 var finalSent=false,interacted=false,totalVisibleSec=0;
 function sendScrollFinal(){if(finalSent)return;finalSent=true;send('scroll',{pct:maxScroll,final:true})}
 addEventListener('pagehide',function(){flushDuration();sendScrollFinal();
   send('exit',{seconds:totalVisibleSec+Math.floor(pendingSec),interacted:interacted||maxScroll>25})});
}catch(e){}})();
