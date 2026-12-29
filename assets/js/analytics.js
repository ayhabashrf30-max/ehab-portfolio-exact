
(function(){try{
 var sid=sessionStorage.getItem('ehab_sid');if(!sid){sid=Math.random().toString(36).slice(2)+Date.now().toString(36);sessionStorage.setItem('ehab_sid',sid)}
 var base={session:sid,referrer:document.referrer?new URL(document.referrer).hostname:'direct',device:/Mobi|Android|iPhone/i.test(navigator.userAgent)?'mobile':'desktop',lang:navigator.language,screen:screen.width+'x'+screen.height,utm:new URLSearchParams(location.search).get('utm_source')||''};
 function send(type,label,section){var body=JSON.stringify(Object.assign({},base,{type:type,label:label||'',section:section||''}));if(navigator.sendBeacon)navigator.sendBeacon('/api/track',new Blob([body],{type:'application/json'}));else fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:body,keepalive:true}).catch(function(){})}
 send('pageview',location.pathname);
 document.addEventListener('click',function(e){var el=e.target.closest('a,button');if(!el)return;var label=(el.getAttribute('aria-label')||el.innerText||el.href||'click').trim().replace(/\s+/g,' ').slice(0,80);send('click',label)},true);
 var seen={};var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting&&en.target.id&&!seen[en.target.id]){seen[en.target.id]=1;send('section','',en.target.id)}})},{threshold:.35});
 setTimeout(function(){document.querySelectorAll('section[id],footer[id],div[id]').forEach(function(s){io.observe(s)})},800);
}catch(e){}})();
