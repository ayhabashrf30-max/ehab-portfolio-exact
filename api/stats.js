import {hgetall,recent,persistent,scard,sunioncard,cairoNow,shiftDay,hgetallRaw,hset,hdel,hget,clean} from './_store.js';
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
   if(!b||b.action!=='nameDevice')return res.status(400).json({error:'bad action'});
   const visitor=clean(b.visitor,64);
   if(!visitor||visitor==='unknown')return res.status(400).json({error:'bad visitor'});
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

 const [deviceMetaRaw,deviceNames,liveRaw]=await Promise.all([hgetallRaw('ehab:deviceMeta'),hgetallRaw('ehab:deviceNames'),hgetallRaw('ehab:live')]);
 const nameOf=id=>(id&&deviceNames[id])?String(deviceNames[id]):'';
 const deviceList=Object.entries(deviceMetaRaw).map(([id,v])=>{try{const m=JSON.parse(v);return {...m,id,ownerName:nameOf(id)||m.ownerName||''}}catch{return null}}).filter(Boolean)
   .map(m=>({...m,repeat:(m.visits||0)>1,returnedAnotherDay:(m.days||[]).length>1,
     visitedToday:(m.days||[]).includes(today),visitedYesterday:(m.days||[]).includes(yesterday)}))
   .sort((a,b)=>(b.lastT||0)-(a.lastT||0)).slice(0,200);
 // Twet.link: devices that arrived from it and/or clicked to it from here.
 const twetDevices=deviceList.filter(m=>m.twetFrom||(m.twetClicks||0)>0)
   .map(m=>({id:m.id,ownerName:m.ownerName,code:m.code,color:m.color,device:m.device,phoneModel:m.phoneModel,os:m.os,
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
 const anyName=id=>nameOf(id)||metaName[id]||'';
 const twetLinkDevices=Object.entries(twetLinkDevicesRaw||{}).map(([id,v])=>{try{const m=JSON.parse(v);return {...m,id,ownerName:anyName(id)}}catch{return null}}).filter(Boolean)
   .sort((a,b)=>(b.lastT||0)-(a.lastT||0)).slice(0,60);
 const namedEvents=(events||[]).map(e=>({...e,ownerName:anyName(e.visitor)}));
 // Live now: heartbeat/pageview within last 60s. Prune stale entries so the
 // hash does not grow forever. Bots never reach ehab:live (filtered in track).
 const nowMs=Date.now();
 const liveAll=Object.entries(liveRaw).map(([id,v])=>{try{return {...JSON.parse(v),visitor:id,ownerName:anyName(id)}}catch{return null}}).filter(Boolean);
 const liveNow=liveAll.filter(x=>nowMs-(x.t||0)<=60000)
   .map(x=>({...x,secondsAgo:Math.max(0,Math.round((nowMs-x.t)/1000))}))
   .sort((a,b)=>(b.t||0)-(a.t||0));
 const stale=liveAll.filter(x=>nowMs-(x.t||0)>60000);
 if(stale.length)await Promise.all(stale.map(x=>hdel('ehab:live',x.visitor)));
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
   deviceList,repeatDevices,returnedAnotherDayDevices,
   twetVisitors,twetVisits:sources.twet||0,twetClicks:totals.twetClicks||0,twetClickVisitors,twetDevices,
   twetLinkVisitors,twetLinkVisits:totals.twetLinkVisits||0,twetLinkVisitorsToday,
   twetLinkVisitsToday:twetLinkDay[today]||0,twetLinkSources,twetLinkDevices,
   week,alertsConfigured:Boolean(process.env.ALERT_WEBHOOK_URL),
   generatedAt:new Date().toISOString(),
 });
}
