
import {hgetall,recent,persistent} from './_store.js';
import crypto from 'crypto';
function ok(given){const want=process.env.STATS_PASSWORD;if(!want||!given)return false;const a=Buffer.from(given),b=Buffer.from(want);return a.length===b.length&&crypto.timingSafeEqual(a,b)}
export default async function handler(req,res){
 if(!process.env.STATS_PASSWORD)return res.status(503).json({error:'Set STATS_PASSWORD in Vercel env'});
 if(!ok(req.headers['x-stats-password']))return res.status(401).json({error:'wrong password'});
 const [totals,days,referrers,devices,langs,clicks,sections,events]=await Promise.all(['ehab:totals','ehab:days','ehab:referrers','ehab:devices','ehab:langs','ehab:clicks','ehab:sections'].map(hgetall).concat([recent()]));
 res.setHeader('Cache-Control','no-store');
 res.json({persistent,totals,days,referrers,devices,langs,clicks,sections,events,generatedAt:new Date().toISOString()});
}
