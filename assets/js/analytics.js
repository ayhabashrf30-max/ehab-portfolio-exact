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
 var base={visitor:vid,session:sid,referrer:document.referrer?new URL(document.referrer).hostname:'direct',device:isMobile?'mobile':'desktop',lang:navigator.language,screen:screen.width+'x'+screen.height,utm:new URLSearchParams(location.search).get('utm_source')||''};
 function send(type,label,section){var body=JSON.stringify(Object.assign({},base,{type:type,label:label||'',section:section||''}));if(navigator.sendBeacon)navigator.sendBeacon('/api/track',new Blob([body],{type:'application/json'}));else fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:body,keepalive:true}).catch(function(){})}
 send('pageview',location.pathname);
 document.addEventListener('click',function(e){var el=e.target.closest('a,button');if(!el)return;var label=(el.getAttribute('aria-label')||el.innerText||el.href||'click').trim().replace(/\s+/g,' ').slice(0,80);send('click',label)},true);
 var seen={};var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting&&en.target.id&&!seen[en.target.id]){seen[en.target.id]=1;send('section','',en.target.id)}})},{threshold:.35});
 setTimeout(function(){document.querySelectorAll('section[id],footer[id],div[id]').forEach(function(s){io.observe(s)})},800);
}catch(e){}})();
