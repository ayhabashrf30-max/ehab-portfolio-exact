import {hincr,pushRecent,clean,persistent,sadd} from './_store.js';
function deviceFromUA(ua){
  // Server-side check from the real User-Agent header (authoritative over client guess)
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Mobi|Tablet|Silk|Kindle/i.test(ua||'')?'mobile':'desktop';
}
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).json({error:'POST only'});
 let b=req.body; if(typeof b==='string'){try{b=JSON.parse(b)}catch{b={}}}
 const type=clean(b.type,20); if(!['pageview','click','section'].includes(type))return res.status(400).json({error:'bad type'});
 const day=new Date().toISOString().slice(0,10);
 const uaDevice=deviceFromUA(req.headers['user-agent']);
 // Mobile wins: if either server UA or client (touch/small screen) says phone, it's a phone
 const device=(uaDevice==='mobile'||b.device==='mobile')?'mobile':'desktop';
 const visitor=clean(b.visitor,64);
 const ev={t:Date.now(),day,type,label:clean(b.label,100),section:clean(b.section,50),referrer:clean(b.referrer,120),device,lang:clean(b.lang,20),screen:clean(b.screen,20),utm:clean(b.utm,80),session:clean(b.session,40)};
 try{
  await hincr('ehab:totals',type); // pageview total = إجمالي الزيارات (every entry counts)
  await hincr('ehab:days',day);
  if(type==='pageview'){
    await hincr('ehab:referrers',ev.referrer);
    await hincr('ehab:devices',device); // visits by device
    await hincr('ehab:langs',ev.lang);
    if(visitor&&visitor!=='unknown'){
      // Unique visitor: SADD only adds once — same device re-entering does NOT recount
      await sadd('ehab:visitors',visitor);
      await sadd('ehab:visitors:'+device,visitor);
      await sadd('ehab:visitors:day:'+day,visitor);
    }
  }
  if(type==='click')await hincr('ehab:clicks',ev.label);
  if(type==='section')await hincr('ehab:sections',ev.section);
  await pushRecent(ev);
  res.status(204).end();
 }catch(e){res.status(500).json({error:'storage unavailable',persistent})}
}
