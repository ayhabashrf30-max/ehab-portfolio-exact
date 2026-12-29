
import {hincr,pushRecent,clean,persistent} from './_store.js';
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).json({error:'POST only'});
 let b=req.body; if(typeof b==='string'){try{b=JSON.parse(b)}catch{b={}}}
 const type=clean(b.type,20); if(!['pageview','click','section'].includes(type))return res.status(400).json({error:'bad type'});
 const day=new Date().toISOString().slice(0,10);
 const ev={t:Date.now(),day,type,label:clean(b.label,100),section:clean(b.section,50),referrer:clean(b.referrer,120),device:clean(b.device,30),lang:clean(b.lang,20),screen:clean(b.screen,20),utm:clean(b.utm,80),session:clean(b.session,40)};
 try{
  await hincr('ehab:totals',type);
  await hincr('ehab:days',day);
  if(type==='pageview'){await hincr('ehab:referrers',ev.referrer);await hincr('ehab:devices',ev.device);await hincr('ehab:langs',ev.lang)}
  if(type==='click')await hincr('ehab:clicks',ev.label);
  if(type==='section')await hincr('ehab:sections',ev.section);
  await pushRecent(ev);
  res.status(204).end();
 }catch(e){res.status(500).json({error:'storage unavailable',persistent})}
}
