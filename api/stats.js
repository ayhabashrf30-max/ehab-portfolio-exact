import {hgetall,recent,persistent,scard,sunioncard,cairoNow,shiftDay,hgetallRaw,hset,hdel,hget,clean,delKey,recentAll,replaceRecent} from './_store.js';
import crypto from 'crypto';
function ok(given){const want=process.env.STATS_PASSWORD;if(!want||!given)return false;const a=Buffer.from(given),b=Buffer.from(want);return a.length===b.length&&crypto.timingSafeEqual(a,b)}
function topOf(o){const e=Object.entries(o||{}).sort((a,b)=>b[1]-a[1]);return e.length?{name:e[0][0],count:e[0][1]}:null}
function mergeInto(dst,src){for(const[k,v]of Object.entries(src||{}))dst[k]=(dst[k]||0)+v;return dst}

export default async function handler(req,res){
 if(!process.env.STATS_PASSWORD)return res.status(503).json({error:'Set STATS_PASSWORD in Vercel env'});
 if(!ok(req.headers['x-stats-password']))return res.status(401).json({error:'wrong password'});
 // Name a device by its owner («أحمد»): POST {action:'nameDevice',visitor,name}
 // Same password auth as reading stats. Empty name clears it. Stored in Redis
 // hash ehab:deviceNames keyed by visitor id — survives, never resets stats.
 if(req.method==='POST'){
   let b=req.body;if(typeof b==='string'){try{b=JSON.parse(b)}catch{b={}}}
   // Manual merge («دمج» in dashboard): alias this device into a chosen
   // named/canonical device. Accurate complement to fingerprint auto-merge
   // (e.g. iPhone / hidden model). Future entries from the merged visitor
   // id count as the target; history/counters are never deleted or reset.
   if(b&&b.action==='mergeDevice'){
     const from=clean(b.visitor,64);let target=clean(b.target,64);
     if(!from||from==='unknown'||!target||target==='unknown')return res.status(400).json({error:'bad merge'});
     let guard=0;while(guard++<5){const next=await hget('ehab:alias',target);if(!next||next===target)break;target=next}
     if(from===target)return res.status(400).json({error:'same device'});
     await hset('ehab:alias',from,target);
     // Name follows target: if target unnamed and source named, carry name over.
     const [targetName,fromName]=await Promise.all([hget('ehab:deviceNames',target),hget('ehab:deviceNames',from)]);
     if(!targetName&&fromName)await hset('ehab:deviceNames',target,fromName);
     res.setHeader('Cache-Control','no-store');
     return res.json({ok:true,visitor:from,target});
   }
   // «تصفير تويت لينك» — Ehab explicitly asked to clear ONLY the twet
   // section and start it clean («شيل كل الظاهرين دلوقتي في تويت لينك،
   // صفرهم، عايز ابدا نظيف»). Portfolio visitors/visits/every other stat
   // and device names are NOT touched (standing no-reset rule stays).
   if(b&&b.action==='resetTwet'){
     // Day keys to clean per-day twet sets/source fields: from the twet
     // day hash + portfolio dayvisits days (covers every recorded day).
     const [twetDays,portfolioDays]=await Promise.all([hgetall('ehab:twetlink:day'),hgetall('ehab:dayvisits')]);
     const days=[...new Set([...Object.keys(twetDays||{}),...Object.keys(portfolioDays||{})])];
     await Promise.all([
       // Tracking-link counters/devices/sources
       delKey('ehab:twetlink:day'),delKey('ehab:twetlink:sources'),delKey('ehab:twetlinkDevices'),
       delKey('ehab:visitors:twetlink'),
       // Came-from-twet + clicked-to-twet
       delKey('ehab:visitors:twet'),delKey('ehab:visitors:twetclick'),delKey('ehab:twetday'),
       // Totals fields shown in the twet section
       hdel('ehab:totals','twetLinkVisits'),hdel('ehab:totals','twetClicks'),
       // Twet as a portfolio source (twetVisits = sources.twet)
       hdel('ehab:sources','twet'),
       ...days.flatMap(d=>[delKey('ehab:visitors:twetlink:day:'+d),hdel('ehab:sources:day:'+d,'twet')]),
     ]);
     // Device records stay (names/colours/portfolio history intact) —
     // only their twet fields are cleared so the twet device list empties.
     const metaRaw=await hgetallRaw('ehab:deviceMeta');
     await Promise.all(Object.entries(metaRaw||{}).map(async([id,v])=>{
       let m;try{m=JSON.parse(v)}catch{return}
       if(!m.twetFrom&&!(m.twetClicks>0)&&!m.lastTwetT)return;
       delete m.twetFrom;delete m.twetClicks;delete m.lastTwetT;
       await hset('ehab:deviceMeta',id,JSON.stringify(m));
     }));
     // Recent events: drop twet-visit entries only; portfolio events stay.
     const evs=await recentAll();
     const kept=evs.filter(e=>e&&e.type!=='twet-visit');
     if(kept.length!==evs.length)await replaceRecent(kept);
     res.setHeader('Cache-Control','no-store');
     return res.json({ok:true,reset:'twet',removedEvents:evs.length-kept.length});
   }
   if(!b||b.action!=='nameDevice')return res.status(400).json({error:'bad action'});
   let visitor=clean(b.visitor,64);
   if(!visitor||visitor==='unknown')return res.status(400).json({error:'bad visitor'});
   {let guard=0;while(guard++<5){const next=await hget('ehab:alias',visitor);if(!next||next===visitor)break;visitor=next}}
   const name=String(b.name||'').replace(/[<>"'\\]/g,'').replace(/\s+/g,' ').trim().slice(0,40);
   if(name)await hset('ehab:deviceNames',visitor,name);else await hdel('ehab:deviceNames',visitor);
   // Redundant copy inside deviceMeta: the device list then shows the name
   // even if the names hash read ever lags/fails (Ehab reported names not
   // sticking for some devices). track.js preserves ownerName on re-entry.
   try{
     const metaRaw=await hget('ehab:deviceMeta',visitor);
     if(metaRaw){const meta=JSON.parse(metaRaw);if(name)meta.ownerName=name;else delete meta.ownerName;
       await hset('ehab:deviceMeta',visitor,JSON.stringify(meta));}
   }catch(e){/* names hash above is the primary store */}
   res.setHeader('Cache-Control','no-store');
   return res.json({ok:true,visitor,name});
 }
 const {day:today}=cairoNow(); // Egypt day
 const yesterday=shiftDay(today,-1);
 const last7=Array.from({length:7},(_,i)=>shiftDay(today,-(6-i))); // oldest..today
 const prev7=Array.from({length:7},(_,i)=>shiftDay(today,-(13-i)));

 const [totals,dayvisits,referrers,sources,devices,langs,clicks,sections,projects,regions,hours,duration,scroll,waday,browsers,screens,meta,landing,exitStats,bots,botsDay,botReasons,places,placesToday,models,events,
        uniqueVisitors,uniqueMobile,uniqueDesktop,uniqueToday,uniqueYesterday,whatsappVisitors,contactVisitors,qrVisitors,bottomVisitors,komVisitors,kfsVisitors,komVisitorsToday,kfsVisitorsToday]=await Promise.all(
   ['ehab:totals','ehab:dayvisits','ehab:referrers','ehab:sources','ehab:devices','ehab:langs','ehab:clicks','ehab:sections','ehab:projects','ehab:regions','ehab:hours','ehab:duration','ehab:scroll','ehab:waday','ehab:browsers','ehab:screens','ehab:meta','ehab:landing','ehab:exit','ehab:bots','ehab:bots:day','ehab:bots:reason','ehab:places','ehab:places:day:'+today,'ehab:models'].map(hgetall)
   .concat([recent(),scard('ehab:visitors'),scard('ehab:visitors:mobile'),scard('ehab:visitors:desktop'),
            scard('ehab:visitors:day:'+today),scard('ehab:visitors:day:'+yesterday),scard('ehab:visitors:whatsapp'),scard('ehab:visitors:contact'),scard('ehab:visitors:qr'),scard('ehab:visitors:bottom'),scard('ehab:visitors:kom'),scard('ehab:visitors:kfs'),scard('ehab:visitors:kom:day:'+today),scard('ehab:visitors:kfs:day:'+today)]));

 // Weekly report: per-day uniques/visits + week aggregates + previous-week comparison
 const [dailyUnique,dailyNew,dailyMobile,dailyDesktop,weekProjectsList,weekSourcesList,weekDurationList,weekUnique,prevWeekUnique]=await Promise.all([
   Promise.all(last7.map(d=>scard('ehab:visitors:day:'+d))),
   Promise.all(last7.map(d=>scard('ehab:visitors:newday:'+d))),
   Promise.all(last7.map(d=>scard('ehab:visitors:day:'+d+':mobile'))),
   Promise.all(last7.map(d=>scard('ehab:visitors:day:'+d+':desktop'))),
   Promise.all(last7.map(d=>hgetall('ehab:projects:day:'+d))),
   Promise.all(last7.map(d=>hgetall('ehab:sources:day:'+d))),
   Promise.all(last7.map(d=>hgetall('ehab:duration:day:'+d))),
   sunioncard(last7.map(d=>'ehab:visitors:day:'+d)),
   sunioncard(prev7.map(d=>'ehab:visitors:day:'+d)),
 ]);
 const weekProjects={},weekSources={};let weekDurSec=0,weekDurSessions=0;
 weekProjectsList.forEach(o=>mergeInto(weekProjects,o));
 weekSourcesList.forEach(o=>mergeInto(weekSources,o));
 weekDurationList.forEach(o=>{weekDurSec+=o.totalSec||0;weekDurSessions+=o.sessions||0});
 const weekDays=last7.map((d,i)=>({day:d,unique:dailyUnique[i],newVisitors:dailyNew[i],visits:dayvisits[d]||0,whatsapp:waday[d]||0,mobile:dailyMobile[i],desktop:dailyDesktop[i]}));
 const weekVisits=weekDays.reduce((s,x)=>s+x.visits,0);
 const prevWeekVisits=prev7.reduce((s,d)=>s+(dayvisits[d]||0),0);
 const week={
   days:weekDays,uniqueVisitors:weekUnique,visits:weekVisits,
   newVisitors:dailyNew.reduce((s,x)=>s+x,0),
   whatsappClicks:weekDays.reduce((s,x)=>s+x.whatsapp,0),
   topProject:topOf(weekProjects),topSource:topOf(weekSources),
   avgDurationSec:weekDurSessions?Math.round(weekDurSec/weekDurSessions):0,
   prevUniqueVisitors:prevWeekUnique,prevVisits:prevWeekVisits,
   uniqueChangePct:prevWeekUnique?Math.round((weekUnique-prevWeekUnique)/prevWeekUnique*100):null,
   visitsChangePct:prevWeekVisits?Math.round((weekVisits-prevWeekVisits)/prevWeekVisits*100):null,
 };

 const [deviceMetaRaw,deviceNames,liveRaw,aliasRaw]=await Promise.all([hgetallRaw('ehab:deviceMeta'),hgetallRaw('ehab:deviceNames'),hgetallRaw('ehab:live'),hgetallRaw('ehab:alias')]);
 const canonicalOf=id=>{let cur=id,guard=0;while(cur&&aliasRaw[cur]&&aliasRaw[cur]!==cur&&guard++<5)cur=aliasRaw[cur];return cur};
 const nameOf=id=>(id&&deviceNames[id])?String(deviceNames[id]):'';
 // Group merged aliases (fingerprint auto-merge + manual «دمج») into ONE
 // person in the list: visits summed, days unioned, name from any alias.
 // Historical unique-visitor total is untouched (no reset).
 const deviceGroups=new Map();
 for(const [id,v] of Object.entries(deviceMetaRaw)){
   let m;try{m=JSON.parse(v)}catch{continue}
   const cid=canonicalOf(id);
   const g=deviceGroups.get(cid);
   if(!g){deviceGroups.set(cid,{...m,id:cid,ownerName:nameOf(cid)||nameOf(id)||m.ownerName||'',
     entryApps:[...(m.entryApps||[])],merged:Boolean(m.merged||cid!==id),aliasIds:cid!==id?[id]:[]});continue}
   const latest=(m.lastT||0)>(g.lastT||0)?m:g;
   g.visits=(g.visits||0)+(m.visits||0);
   g.days=[...new Set([...(g.days||[]),...(m.days||[])])].sort();
   g.entryApps=[...new Set([...(g.entryApps||[]),...(m.entryApps||[])])];
   g.merged=true;if(cid!==id)g.aliasIds.push(id);
   g.ownerName=g.ownerName||nameOf(id)||m.ownerName||'';
   if(!(latest.modelApprox&&g.phoneModel&&!g.modelApprox)){g.phoneModel=latest.phoneModel||g.phoneModel;g.modelApprox=latest.modelApprox||undefined}g.os=latest.os||g.os;g.browser=latest.browser||g.browser;
   g.source=latest.source||g.source;g.geo=latest.geo||g.geo;g.kom=Boolean(g.kom||m.kom);g.kfs=Boolean(g.kfs||m.kfs);
   g.twetFrom=Boolean(g.twetFrom||m.twetFrom);g.twetClicks=(g.twetClicks||0)+(m.twetClicks||0);
   // Journey merge across aliases: sums for time/clicks, max for scroll, union for sections.
   g.staySec=(g.staySec||0)+(m.staySec||0);g.clickTotal=(g.clickTotal||0)+(m.clickTotal||0);
   g.whatsappClicksDev=(g.whatsappClicksDev||0)+(m.whatsappClicksDev||0);
   g.journeySessions=(g.journeySessions||0)+(m.journeySessions||0);
   g.maxScroll=Math.max(g.maxScroll||0,m.maxScroll||0);
   g.clickLabels=[...(g.clickLabels||[]),...(Array.isArray(m.clickLabels)?m.clickLabels:[])].slice(-20);
   g.sectionsSeen=[...new Set([...(g.sectionsSeen||[]),...(Array.isArray(m.sectionsSeen)?m.sectionsSeen:[])])].slice(-20);
   if((m.lastT||0)>=(g.lastT||0)){g.lastSessionSec=m.lastSessionSec||g.lastSessionSec||0;g.lastSection=m.lastSection||g.lastSection||''}
   g.firstDay=[g.firstDay,m.firstDay].filter(Boolean).sort()[0];g.lastT=Math.max(g.lastT||0,m.lastT||0);
   if(id===cid){g.code=m.code;g.color=m.color}
 }
 // Muse's own verification-browser devices (left open after deploy checks,
 // 2026-12-30) — hidden from every device-level view at Ehab's request
 // («اخفي أجهزة التجربة بتاعتك من اللوحة»). Historical aggregate totals are
 // NOT reset or altered; track.js also ignores these browsers from now on.
 const HIDDEN_TEST_CODES=new Set(['جهاز 8585','جهاز 2976']);
 const deviceList=[...deviceGroups.values()]
   .filter(m=>!HIDDEN_TEST_CODES.has(m.code))
   .map(m=>({...m,repeat:(m.visits||0)>1,returnedAnotherDay:(m.days||[]).length>1,
     visitedToday:(m.days||[]).includes(today),visitedYesterday:(m.days||[]).includes(yesterday)}))
   .sort((a,b)=>(b.lastT||0)-(a.lastT||0)).slice(0,200);
 // Twet.link: devices that arrived from it and/or clicked to it from here.
 const twetDevices=deviceList.filter(m=>m.twetFrom||(m.twetClicks||0)>0)
   .map(m=>({id:m.id,ownerName:m.ownerName,code:m.code,color:m.color,device:m.device,phoneModel:m.phoneModel,modelApprox:m.modelApprox||undefined,os:m.os,
     twetFrom:Boolean(m.twetFrom),twetClicks:m.twetClicks||0,visits:m.visits||0,lastT:m.lastT||0,lastTwetT:m.lastTwetT||0,source:m.source,geo:m.geo}))
   .sort((a,b)=>(b.lastTwetT||b.lastT||0)-(a.lastTwetT||a.lastT||0)).slice(0,60);
 const [twetVisitors,twetClickVisitors]=await Promise.all([scard('ehab:visitors:twet'),scard('ehab:visitors:twetclick')]);
 // Ehab's tracking link (/e7abashraf): its own counters, kept apart from
 // portfolio visitors/visits. Devices keyed by the same visitor id, so
 // owner names saved in the dashboard apply here too.
 const [twetLinkVisitors,twetLinkVisitorsToday,twetLinkDay,twetLinkSources,twetLinkDevicesRaw]=await Promise.all([
   scard('ehab:visitors:twetlink'),scard('ehab:visitors:twetlink:day:'+today),
   hgetall('ehab:twetlink:day'),hgetall('ehab:twetlink:sources'),hgetallRaw('ehab:twetlinkDevices')]);
 const repeatDevices=deviceList.filter(m=>m.repeat).length;
 const returnedAnotherDayDevices=deviceList.filter(m=>m.returnedAnotherDay).length;
 const regionVisitors={};
 await Promise.all(Object.keys(regions).map(async r=>{regionVisitors[r]=await scard('ehab:visitors:region:'+r)}));
 const modelVisitors={};
 await Promise.all(Object.keys(models).map(async m=>{modelVisitors[m]=await scard('ehab:visitors:model:'+m)}));
 const metaName={};deviceList.forEach(m=>{if(m.ownerName)metaName[m.id]=m.ownerName});
 const anyName=id=>nameOf(canonicalOf(id))||nameOf(id)||metaName[canonicalOf(id)]||metaName[id]||'';
 const twetGroups=new Map();
 for(const [id,v] of Object.entries(twetLinkDevicesRaw||{})){
   let m;try{m=JSON.parse(v)}catch{continue}
   const cid=canonicalOf(id);const g=twetGroups.get(cid);
   if(!g){twetGroups.set(cid,{...m,id:cid,ownerName:anyName(cid),entryApps:[...(m.entryApps||[])],merged:Boolean(m.merged||cid!==id)});continue}
   g.visits=(g.visits||0)+(m.visits||0);g.merged=true;
   g.entryApps=[...new Set([...(g.entryApps||[]),...(m.entryApps||[])])];
   g.lastT=Math.max(g.lastT||0,m.lastT||0);g.ownerName=g.ownerName||anyName(id);
   if(id===cid){g.code=m.code;g.color=m.color}
 }
 const twetLinkDevices=[...twetGroups.values()].filter(m=>!HIDDEN_TEST_CODES.has(m.code)).sort((a,b)=>(b.lastT||0)-(a.lastT||0)).slice(0,60);
 const DEVICE_COLORS=['#ff5c5c','#ffb84d','#ffe14d','#7bf1a8','#4dd0e1','#5c8aff','#b388ff','#ff7bd5','#a3e635','#f97316','#2dd4bf','#e879f9'];
 const identityOf=id=>{let h=0;const str=String(id||'');for(let i=0;i<str.length;i++)h=((h<<5)-h+str.charCodeAt(i))|0;const n=Math.abs(h);return str?{code:'جهاز '+String(n%9000+1000),color:DEVICE_COLORS[n%DEVICE_COLORS.length]}:{code:'',color:''}};
 const namedEvents=(events||[]).filter(e=>!HIDDEN_TEST_CODES.has(e.deviceCode)).map(e=>{const cid=e.visitor?canonicalOf(e.visitor):e.visitor;
   const ident=cid?identityOf(cid):null;
   return {...e,visitor:cid,ownerName:anyName(e.visitor),
     ...(ident&&cid!==e.visitor?{deviceCode:ident.code,deviceColor:ident.color,merged:true}:{})}});
 // Live now: heartbeat/pageview within last 60s. Prune stale entries so the
 // hash does not grow forever. Bots never reach ehab:live (filtered in track).
 const nowMs=Date.now();
 const liveByCanon=new Map();
 for(const [id,v] of Object.entries(liveRaw)){try{const x={...JSON.parse(v),visitor:canonicalOf(id),ownerName:anyName(id)};
   const prev=liveByCanon.get(x.visitor);if(!prev||(x.t||0)>(prev.t||0))liveByCanon.set(x.visitor,x)}catch{}}
 const liveAll=[...liveByCanon.values()];
 const liveNow=liveAll.filter(x=>nowMs-(x.t||0)<=60000&&!HIDDEN_TEST_CODES.has(x.code))
   .map(x=>({...x,secondsAgo:Math.max(0,Math.round((nowMs-x.t)/1000))}))
   .sort((a,b)=>(b.t||0)-(a.t||0));
 const stale=liveAll.filter(x=>nowMs-(x.t||0)>60000);
 if(stale.length)await Promise.all(stale.map(x=>hdel('ehab:live',x.visitor)));

 // Probable duplicates («أجهزة شكلها نفس الشخص»): weaker look-alikes that
 // were NOT auto-merged, shown with matching clues so Ehab confirms with
 // evidence instead of guessing. Same model + screen required.
 const probableDuplicates=[];
 const clueOf=(a,b)=>{
   const sa=a.fpSig||{},sb=b.fpSig||{};const clues=[];let score=0;
   const modelA=sa.model||a.phoneModel,modelB=sb.model||b.phoneModel;
   if(!modelA||modelA!==modelB||/مش ظاهر|^iPhone|^iPad/.test(String(modelA)))return null;
   clues.push('نفس الموديل: '+(a.phoneModel||modelA));score+=2;
   const scrA=sa.screen||a.screen,scrB=sb.screen||b.screen;
   const normScr=x=>{const m=String(x||'').match(/(\d+)x(\d+)/);return m?[Math.min(+m[1],+m[2]),Math.max(+m[1],+m[2])].join('x'):''};
   if(!scrA||normScr(scrA)!==normScr(scrB))return null;
   clues.push('نفس الشاشة: '+normScr(scrA));score+=2;
   const cmp=(x,y,label,w)=>{if(x!==''&&x!=null&&y!==''&&y!=null&&String(x)===String(y)){clues.push(label+': '+x);score+=w}};
   cmp(sa.lang||String(a.lang||'').split('-')[0],sb.lang||String(b.lang||'').split('-')[0],'نفس اللغة',1);
   cmp(sa.tz,sb.tz,'نفس المنطقة الزمنية',1);
   cmp(sa.os||a.os,sb.os||b.os,'نفس النظام',1);
   cmp(sa.dpr,sb.dpr,'نفس كثافة الشاشة',1);
   cmp(sa.cores,sb.cores,'نفس عدد الأنوية',2);
   cmp(sa.memory,sb.memory,'نفس الرام',2);
   cmp(sa.colorDepth,sb.colorDepth,'نفس عمق الألوان',1);
   cmp(sa.touch,sb.touch,'نفس نقاط اللمس',1);
   return score>=6?{clues,score}:null;
 };
 for(let i=0;i<deviceList.length;i++)for(let j=i+1;j<deviceList.length;j++){
   const a=deviceList[i],b=deviceList[j];const c=clueOf(a,b);if(!c)continue;
   const slim=m=>({id:m.id,ownerName:m.ownerName||'',code:m.code||'',color:m.color||'',device:m.device,phoneModel:m.phoneModel||'',modelApprox:m.modelApprox||undefined,os:m.os||'',visits:m.visits||0,lastT:m.lastT||0,entryApps:m.entryApps||[]});
   // Target = named one if any (name follows target), else the earlier-seen.
   const target=a.ownerName?a:(b.ownerName?b:a);const from=target===a?b:a;
   probableDuplicates.push({a:slim(a),b:slim(b),from:slim(from),target:slim(target),clues:c.clues,score:c.score});
 }
 probableDuplicates.sort((x,y)=>y.score-x.score);
 const peak=topOf(hours);
 res.setHeader('Cache-Control','no-store');
 res.json({
   persistent,totals,dayvisits,referrers,sources,devices,langs,clicks,sections,projects,regions,hours,scroll,browsers,screens,landing,regionVisitors,models,modelVisitors,topModel:topOf(models),events:namedEvents,liveNow,serverNow:nowMs,
   uniqueVisitors,uniqueMobile,uniqueDesktop,uniqueToday,uniqueYesterday,
   visitsToday:dayvisits[today]||0,visitsYesterday:dayvisits[yesterday]||0,today,yesterday,
   newVisitors:totals.newVisitors||0,returningVisits:totals.returningVisits||0,
   topProject:topOf(projects),topSource:topOf(sources),topSection:topOf(sections),topButton:topOf(clicks),
   peakHour:peak?{hour:Number(peak.name),visits:peak.count}:null,
   avgDurationSec:duration.sessions?Math.round((duration.totalSec||0)/duration.sessions):0,
   durationSessions:duration.sessions||0,
   whatsappClicks:totals.whatsappClicks||0,whatsappVisitors,
   whatsappPct:uniqueVisitors?Math.round(whatsappVisitors/uniqueVisitors*100):0,
   avgScrollPct:scroll.sessions?Math.round((scroll.maxTotal||0)/scroll.sessions):0,
   firstVisit:meta.firstVisit||null,lastVisit:meta.lastVisit||null,
   topDay:topOf(dayvisits)?{day:topOf(dayvisits).name,visits:topOf(dayvisits).count}:null,
   contactVisitors,conversionPct:uniqueVisitors?Math.round(contactVisitors/uniqueVisitors*100):0,
   qrVisitors,qrVisits:sources.qr||0,
   bouncePct:exitStats.total?Math.round((exitStats.bounce||0)/exitStats.total*100):0,exitSessions:exitStats.total||0,
   bottomVisitors,bottomPct:uniqueVisitors?Math.round(bottomVisitors/uniqueVisitors*100):0,
   avgClicksPerVisitor:uniqueVisitors?Math.round((totals.click||0)/uniqueVisitors*10)/10:0,
   botVisits:bots.total||0,botsToday:botsDay[today]||0,botReasons,
   komVisitors,komVisits:places.komVisits||0,komVisitorsToday,komVisitsToday:placesToday.komVisits||0,
   komPct:uniqueVisitors?Math.round(komVisitors/uniqueVisitors*100):0,komRadiusKm:15,
   kfsVisitors,kfsVisits:places.kfsVisits||0,kfsVisitorsToday,kfsVisitsToday:placesToday.kfsVisits||0,
   kfsPct:uniqueVisitors?Math.round(kfsVisitors/uniqueVisitors*100):0,
   deviceList,repeatDevices,returnedAnotherDayDevices,probableDuplicates:probableDuplicates.slice(0,20),
   twetVisitors,twetVisits:sources.twet||0,twetClicks:totals.twetClicks||0,twetClickVisitors,twetDevices,
   twetLinkVisitors,twetLinkVisits:totals.twetLinkVisits||0,twetLinkVisitorsToday,
   twetLinkVisitsToday:twetLinkDay[today]||0,twetLinkSources,twetLinkDevices,
   week,alertsConfigured:Boolean(process.env.ALERT_WEBHOOK_URL),
   generatedAt:new Date().toISOString(),
 });
}
