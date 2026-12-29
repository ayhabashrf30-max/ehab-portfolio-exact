
// Shared storage: Upstash/Vercel KV REST if configured, else ephemeral memory.
const mem={hashes:new Map(),list:[],sets:new Map()};
const url=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL;
const token=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
export const persistent=Boolean(url&&token);
async function redis(cmd){const r=await fetch(url,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(cmd)});if(!r.ok)throw new Error('storage');return (await r.json()).result}
export async function hincr(key,field,by=1){if(persistent)return redis(['HINCRBY',key,field,by]);const h=mem.hashes.get(key)||{};h[field]=(h[field]||0)+by;mem.hashes.set(key,h);return h[field]}
export async function hgetall(key){if(persistent){const a=await redis(['HGETALL',key])||[];const o={};for(let i=0;i<a.length;i+=2)o[a[i]]=Number(a[i+1]);return o}return mem.hashes.get(key)||{}}
export async function pushRecent(v){if(persistent){await redis(['LPUSH','ehab:recent',JSON.stringify(v)]);await redis(['LTRIM','ehab:recent',0,199])}else{mem.list.unshift(v);mem.list=mem.list.slice(0,200)}}
export async function recent(){if(persistent){const a=await redis(['LRANGE','ehab:recent',0,99])||[];return a.map(x=>{try{return JSON.parse(x)}catch{return{}}})}return mem.list}
export function clean(s,max=80){return String(s||'').replace(/[^\w\-.:/@?=&%+ ]/g,'').slice(0,max)||'unknown'}

export async function sadd(key,member){if(persistent)return redis(['SADD',key,member]);const set=mem.sets.get(key)||new Set();const before=set.size;set.add(member);mem.sets.set(key,set);return set.size>before?1:0}
export async function scard(key){if(persistent)return Number(await redis(['SCARD',key])||0);return (mem.sets.get(key)||new Set()).size}
