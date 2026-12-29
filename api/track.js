import {hincr,pushRecent,clean,persistent,sadd,cairoNow,hsetnx,hset,hget} from './_store.js';

function deviceFromUA(ua){
  // Server-side check from the real User-Agent header (authoritative over client guess)
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Mobi|Tablet|Silk|Kindle/i.test(ua||'')?'mobile':'desktop';
}
function browserOf(ua){
  ua=String(ua||'');
  if(/FBAN|FBAV|FB_IAB/i.test(ua))return 'Facebook App';
  if(/Instagram/i.test(ua))return 'Instagram App';
  if(/musical_ly|Bytedance|TikTok/i.test(ua))return 'TikTok App';
  if(/Edg\//i.test(ua))return 'Edge';
  if(/OPR\/|Opera/i.test(ua))return 'Opera';
  if(/SamsungBrowser/i.test(ua))return 'Samsung Internet';
  if(/Firefox\//i.test(ua))return 'Firefox';
  if(/CriOS/i.test(ua))return 'Chrome (iPhone)';
  if(/Chrome\//i.test(ua))return 'Chrome';
  if(/Safari\//i.test(ua))return 'Safari';
  return 'other';
}
// Where did they come from? UTM wins, else classify the referrer host.
function sourceOf(referrer,utm){
  const u=String(utm||'').toLowerCase();
  if(u)return clean(u,40);
  const r=String(referrer||'').toLowerCase();
  if(!r||r==='direct'||r==='unknown')return 'direct';
  if(r.includes('whatsapp')||r.includes('wa.me'))return 'whatsapp';
  if(r.includes('facebook')||r.includes('fb.'))return 'facebook';
  if(r.includes('instagram'))return 'instagram';
  if(r.includes('tiktok'))return 'tiktok';
  if(r.includes('google'))return 'google';
  if(r.includes('linkedin'))return 'linkedin';
  if(r.includes('github'))return 'github';
  if(r.includes('mostaql'))return 'mostaql';
  if(r.includes('twitter')||r==='x.com'||r.includes('.x.com'))return 'x';
  if(r.includes('telegram')||r.includes('t.me'))return 'telegram';
  return clean(r,60);
}
// Egypt governorates (ISO 3166-2:EG codes as sent by Vercel's geo headers)
const EG={ALX:'الإسكندرية',ASN:'أسوان',AST:'أسيوط',BA:'البحر الأحمر',BH:'البحيرة',BNS:'بني سويف',C:'القاهرة',DK:'الدقهلية',DT:'دمياط',FYM:'الفيوم',GH:'الغربية',GZ:'الجيزة',IS:'الإسماعيلية',JS:'جنوب سيناء',KB:'القليوبية',KFS:'كفر الشيخ',KN:'قنا',LX:'الأقصر',MN:'المنيا',MNF:'المنوفية',MT:'مطروح',PTS:'بورسعيد',SHR:'الشرقية',SIN:'شمال سيناء',SUZ:'السويس',SV:'سوهاج',WAD:'الوادي الجديد'};
// El Komtaweel (الكوم الطويل, Biyala centre, Kafr El Sheikh) approx. centre.
// IP geolocation is approximate (often a nearby city centroid, never GPS), so
// "Komtaweel" = city name matches the village OR the approx. IP coordinates
// fall within KOM_RADIUS_KM of the village. Exact lat/lon/IP are never stored.
const KOM={lat:31.198,lon:31.088};
const KOM_RADIUS_KM=15;
function distanceKm(aLat,aLon,bLat,bLon){
  const rad=x=>x*Math.PI/180, dLat=rad(bLat-aLat), dLon=rad(bLon-aLon);
  const h=Math.sin(dLat/2)**2+Math.cos(rad(aLat))*Math.cos(rad(bLat))*Math.sin(dLon/2)**2;
  return 6371*2*Math.asin(Math.min(1,Math.sqrt(h)));
}
function geoOf(headers){
  // Vercel edge geo headers (no IP / exact coordinates are stored)
  const country=clean(headers['x-vercel-ip-country'],10);
  const regionCode=String(headers['x-vercel-ip-country-region']||'').trim().toUpperCase();
  let region=regionCode;
  let city='';try{city=decodeURIComponent(headers['x-vercel-ip-city']||'')}catch{city=String(headers['x-vercel-ip-city']||'')}
  city=city.replace(/[^\w \-\u0600-\u06FF]/g,'').slice(0,40);
  if(country==='EG'&&EG[region])region=EG[region];
  const place=[region,city].filter(Boolean).join(' - ');
  const label=(!country||country==='unknown')?'unknown':(place?`${country} / ${place}`:country);
  const lat=Number(headers['x-vercel-ip-latitude']), lon=Number(headers['x-vercel-ip-longitude']);
  const hasCoords=Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180&&!(lat===0&&lon===0);
  const komDistanceKm=hasCoords?distanceKm(lat,lon,KOM.lat,KOM.lon):null;
  const cityNorm=city.toLowerCase().replace(/[^a-z\u0600-\u06FF ]/g,' ').replace(/\s+/g,' ').trim();
  const komCity=/(^| )(el |al )?(kom|koum|kum)( el | al )?(tawil|taweel|tawil|twil)|الكوم الطويل|كوم الطويل/.test(cityNorm);
  const kom=country==='EG'&&(komCity||(komDistanceKm!==null&&komDistanceKm<=KOM_RADIUS_KM));
  const kfsCity=/kafr (el|ash|al) ?(sheikh|shaykh|shaikh)|كفر الشيخ/.test(cityNorm);
  const kfs=country==='EG'&&(regionCode==='KFS'||region==='كفر الشيخ'||kfsCity||kom);
  return {label,country,regionCode,region,city,kom,kfs,komDistanceKm:komDistanceKm===null?null:Math.round(komDistanceKm)};
}

// ---- Bot filter: real people only ----
// Known crawlers / link-preview fetchers / SEO & AI bots / headless browsers /
// HTTP clients / uptime monitors are NOT counted in any human stat and never
// trigger alerts. They only bump a separate "excluded bots" counter so Ehab
// can see the filter is working. Real in-app browsers (Facebook FBAN/FBAV,
// Instagram, TikTok, WhatsApp in-app Chrome) are NOT flagged — only the
// preview fetchers (facebookexternalhit, WhatsApp/<version>, etc.) are.
const BOT_RULES=[
 [/googlebot|bingbot|yandex|baiduspider|duckduckbot|applebot|slurp|ia_archiver|archive\.org_bot/i,'محرك بحث'],
 [/facebookexternalhit|facebot|twitterbot|linkedinbot|slackbot|telegrambot|discordbot|pinterestbot|redditbot|vkshare|skypeuripreview|whatsapp\/[0-9]/i,'معاينة رابط (سوشيال)'],
 [/ahrefs|semrush|mj12bot|dotbot|petalbot|bytespider|blexbot|dataforseo|screaming frog|seobility|serpstat/i,'أداة SEO'],
 [/gptbot|chatgpt-user|oai-searchbot|claudebot|claude-web|anthropic|ccbot|perplexitybot|google-extended|cohere-ai|meta-externalagent|amazonbot|applebot-extended/i,'بوت ذكاء اصطناعي'],
 [/headlesschrome|headless|phantomjs|puppeteer|playwright|selenium|webdriver|lighthouse|pagespeed|gtmetrix|webpagetest/i,'متصفح آلي / فحص'],
 [/uptimerobot|pingdom|statuscake|site24x7|betteruptime|healthcheck|monitor/i,'مراقبة موقع'],
 [/curl\/|wget\/|python-requests|python-urllib|go-http-client|okhttp|axios\/|node-fetch|java\/|libwww|httpclient|scrapy|mechanize/i,'أداة برمجية'],
 [/\bbot\b|crawler|spider|crawl|scraper|fetcher|preview|validator|checker/i,'بوت عام'],
];
function botReason(ua,body){
  const u=String(ua||'').trim();
  if(body&&body.bot)return 'متصفح آلي / فحص';       // client flagged navigator.webdriver etc.
  if(u.length<10)return 'من غير متصفح حقيقي';      // empty / junk User-Agent
  for(const[re,reason]of BOT_RULES)if(re.test(u))return reason;
  return null; // real person
}


// Per-device identity: every device gets a stable short code + its own colour
// (deterministic from its random visitor id, so the same device always shows
// the same colour). Repeat visits / returning on another day get a red badge.
const DEVICE_COLORS=['#ff5c5c','#ffb84d','#ffe14d','#7bf1a8','#4dd0e1','#5c8aff','#b388ff','#ff7bd5','#a3e635','#f97316','#2dd4bf','#e879f9'];
function deviceIdentity(visitor){
  let h=0;const str=String(visitor||'');
  for(let i=0;i<str.length;i++)h=((h<<5)-h+str.charCodeAt(i))|0;
  const n=Math.abs(h);
  return {code:str?('جهاز '+String(n%9000+1000)):'',color:DEVICE_COLORS[n%DEVICE_COLORS.length]};
}

// Optional WhatsApp/webhook alert: set ALERT_WEBHOOK_URL in Vercel env.
// Works with e.g. CallMeBot's WhatsApp API URL (needs Ehab's own phone+apikey in the URL)
// or any webhook that accepts JSON. Without it, alerts only show inside the dashboard.
async function alert(text){
  const hook=process.env.ALERT_WEBHOOK_URL;if(!hook)return;
  try{
    const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),3000);
    const url=hook.includes('{text}')?hook.replace('{text}',encodeURIComponent(text)):hook;
    await fetch(url,{method:hook.includes('{text}')?'GET':'POST',headers:{'Content-Type':'application/json'},body:hook.includes('{text}')?undefined:JSON.stringify({text,source:'ehab-portfolio'}),signal:ctrl.signal});
    clearTimeout(timer);
  }catch(e){/* alert failure must never break tracking */}
}

export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).json({error:'POST only'});
 let b=req.body; if(typeof b==='string'){try{b=JSON.parse(b)}catch{b={}}}
 const type=clean(b.type,20); if(!['pageview','click','section','duration','scroll','exit'].includes(type))return res.status(400).json({error:'bad type'});
 const {day,hour}=cairoNow(); // Egypt time, not UTC
 const uaDevice=deviceFromUA(req.headers['user-agent']);
 // Mobile wins: if either server UA or client (touch/small screen) says phone, it's a phone
 const device=(uaDevice==='mobile'||b.device==='mobile')?'mobile':'desktop';
 const visitor=clean(b.visitor,64);
 const session=clean(b.session,40);
 const source=sourceOf(b.referrer,b.utm);
 const geoInfo=geoOf(req.headers); const geo=geoInfo.label; const browser=browserOf(req.headers['user-agent']);
 const ev={t:Date.now(),day,hour,type,label:clean(b.label,100),section:clean(b.section,50),referrer:clean(b.referrer,120),source,geo,browser,device,lang:clean(b.lang,20),screen:clean(b.screen,20),utm:clean(b.utm,80),session,kom:geoInfo.kom||undefined,kfs:geoInfo.kfs||undefined,komDistanceKm:geoInfo.komDistanceKm};
 const ident=(visitor&&visitor!=='unknown')?deviceIdentity(visitor):{code:'',color:''};
 if(ident.code){ev.deviceCode=ident.code;ev.deviceColor=ident.color}
 try{
  const bot=botReason(req.headers['user-agent'],b);
  if(bot){
    // Excluded from ALL human numbers/alerts/events; counted separately only.
    if(type==='pageview'){
      await hincr('ehab:bots','total');
      await hincr('ehab:bots:day',day);
      await hincr('ehab:bots:reason',bot);
    }
    return res.status(204).end();
  }
  if(type==='pageview'){
    await hincr('ehab:totals','pageview'); // إجمالي الزيارات (every entry counts)
    await hincr('ehab:dayvisits',day);    // visits per Egypt day (today/yesterday/week)
    await hincr('ehab:hours',String(hour)); // peak hour / hourly distribution
    await hincr('ehab:referrers',ev.referrer);
    await hincr('ehab:sources',source); await hincr('ehab:sources:day:'+day,source);
    await hincr('ehab:devices',device);
    await hincr('ehab:devices:day:'+day,device); // phone vs laptop daily
    await hincr('ehab:landing',ev.label||'/'); // landing page/path
    if(source==='qr'&&visitor&&visitor!=='unknown')await sadd('ehab:visitors:qr',visitor); // QR visitors
    await hincr('ehab:langs',ev.lang);
    await hincr('ehab:browsers',browser);
    if(ev.screen&&ev.screen!=='unknown')await hincr('ehab:screens',ev.screen);
    await hsetnx('ehab:meta','firstVisit',Date.now()); // first visit ever (never overwritten)
    await hset('ehab:meta','lastVisit',Date.now());
    if(geo!=='unknown'){await hincr('ehab:regions',geo);
      if(visitor&&visitor!=='unknown')await sadd('ehab:visitors:region:'+geo,visitor)} // unique visitors per governorate/region
    // Dedicated place sections: زوار الكوم الطويل + زوار كفر الشيخ.
    // Unique = one count per device (Redis set); visits = every entry.
    for(const placeKey of ['kom','kfs']){
      if(!geoInfo[placeKey])continue;
      await hincr('ehab:places',placeKey+'Visits');
      await hincr('ehab:places:day:'+day,placeKey+'Visits');
      if(visitor&&visitor!=='unknown'){
        await sadd('ehab:visitors:'+placeKey,visitor);
        await sadd('ehab:visitors:'+placeKey+':day:'+day,visitor);
      }
    }
    if(visitor&&visitor!=='unknown'){
      // Unique visitor: SADD only adds once — same device re-entering does NOT recount.
      // sadd returns 1 only the first time ever => brand-new visitor vs returning.
      const isNew=await sadd('ehab:visitors',visitor);
      ev.newVisitor=Boolean(isNew);
      await hincr('ehab:totals',isNew?'newVisitors':'returningVisits');
      if(isNew)await sadd('ehab:visitors:newday:'+day,visitor);
      await sadd('ehab:visitors:'+device,visitor);
      await sadd('ehab:visitors:day:'+day,visitor);
      await sadd('ehab:visitors:day:'+day+':'+device,visitor);
      // Count visits per device: same device entering 4 times => 4 here,
      // while unique-visitor count above stays 1. Days list shows if it
      // came today AND yesterday (returned on another day).
      const deviceVisits=await hincr('ehab:deviceVisits',visitor);
      let meta={};try{meta=JSON.parse(await hget('ehab:deviceMeta',visitor)||'{}')}catch{meta={}}
      const days=Array.isArray(meta.days)?meta.days:[];
      if(!days.includes(day))days.push(day);
      meta={code:ident.code,color:ident.color,device,visits:deviceVisits,days:days.slice(-60),
        firstDay:meta.firstDay||day,lastDay:day,lastT:Date.now(),source,geo,
        kom:Boolean(geoInfo.kom),kfs:Boolean(geoInfo.kfs)};
      await hset('ehab:deviceMeta',visitor,JSON.stringify(meta));
      ev.deviceVisits=deviceVisits;ev.deviceDays=days.length;
      ev.returning=deviceVisits>1;ev.returnedAnotherDay=days.length>1;
      if(isNew)await alert(`👀 زائر جديد على البروتفوليو (${device==='mobile'?'تلفون':'لاب'}، من ${source}${geoInfo.kom?'، 📍 الكوم الطويل':geoInfo.kfs?'، كفر الشيخ':geo!=='unknown'?'، '+geo:''})`);
    }
  }
  if(type==='click'){
    await hincr('ehab:totals','click');
    await hincr('ehab:clicks',ev.label); // top button
    const project=clean(b.project,60);
    if(project&&project!=='unknown'){ev.project=project;await hincr('ehab:projects',project);await hincr('ehab:projects:day:'+day,project)}
    if(b.contact&&visitor&&visitor!=='unknown')await sadd('ehab:visitors:contact',visitor); // conversion: any contact click
    if(b.whatsapp){
      ev.whatsapp=true;
      await hincr('ehab:totals','whatsappClicks');
      await hincr('ehab:waday',day);
      if(visitor&&visitor!=='unknown')await sadd('ehab:visitors:whatsapp',visitor); // for WhatsApp %
      await alert(`💬 حد ضغط زر واتساب على البروتفوليو (${device==='mobile'?'تلفون':'لاب'})`);
    }
  }
  if(type==='section'){await hincr('ehab:totals','section');await hincr('ehab:sections',ev.section)} // top section
  if(type==='duration'){
    // Client sends visible-seconds deltas; session counted once for the average.
    const secs=Math.max(0,Math.min(3600,Math.round(Number(b.seconds)||0)));
    if(secs>0){
      await hincr('ehab:duration','totalSec',secs);
      await hincr('ehab:duration:day:'+day,'totalSec',secs);
      if(session&&session!=='unknown'&&await sadd('ehab:duration:sessions',session)){
        await hincr('ehab:duration','sessions');await hincr('ehab:duration:day:'+day,'sessions');
      }
    }
    return res.status(204).end(); // don't flood recent-events with duration pings
  }
  if(type==='scroll'){
    // Milestones 25/50/75/100 once per session (client-side), plus final max depth.
    const pct=Math.max(0,Math.min(100,Math.round(Number(b.pct)||0)));
    if(!b.final&&[25,50,75,100].includes(pct))await hincr('ehab:scroll',String(pct));
    if(pct===100&&visitor&&visitor!=='unknown')await sadd('ehab:visitors:bottom',visitor); // reached bottom, unique
    if(b.final&&session&&session!=='unknown'&&await sadd('ehab:scroll:sessions',session)){
      await hincr('ehab:scroll','sessions');await hincr('ehab:scroll','maxTotal',pct);
    }
    return res.status(204).end();
  }
  if(type==='exit'){
    // Bounce = left in under 10 visible seconds with no click and barely any scroll
    if(session&&session!=='unknown'&&await sadd('ehab:exit:sessions',session)){
      await hincr('ehab:exit','total');
      const secs=Number(b.seconds)||0;
      if(secs<10&&!b.interacted)await hincr('ehab:exit','bounce');
    }
    return res.status(204).end();
  }
  await pushRecent(ev);
  res.status(204).end();
 }catch(e){res.status(500).json({error:'storage unavailable',persistent})}
}
