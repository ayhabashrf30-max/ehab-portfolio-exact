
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
export function clean(s,max=80){return String(s||'').replace(/[^\w\u0600-\u06FF\-.:/@?=&%+ ]/g,'').slice(0,max)||'unknown'}

export async function hsetnx(key,field,value){if(persistent)return redis(['HSETNX',key,field,value]);const h=mem.hashes.get(key)||{};if(field in h)return 0;h[field]=value;mem.hashes.set(key,h);return 1}
export async function hset(key,field,value){if(persistent)return redis(['HSET',key,field,value]);const h=mem.hashes.get(key)||{};h[field]=value;mem.hashes.set(key,h);return 1}
export async function sadd(key,member){if(persistent)return redis(['SADD',key,member]);const set=mem.sets.get(key)||new Set();const before=set.size;set.add(member);mem.sets.set(key,set);return set.size>before?1:0}
export async function scard(key){if(persistent)return Number(await redis(['SCARD',key])||0);return (mem.sets.get(key)||new Set()).size}
// Unique count across several sets combined (e.g. unique visitors in a whole week,
// where summing daily uniques would double-count someone who came on two days).
export async function sunioncard(keys){
  if(!keys.length)return 0;
  if(persistent){const a=await redis(['SUNION',...keys])||[];return a.length}
  const all=new Set();for(const k of keys)for(const m of (mem.sets.get(k)||[]))all.add(m);return all.size;
}
// Egypt-local (Africa/Cairo) day + hour, so "today / peak hour" match Ehab's clock, not UTC.
export function cairoNow(now=new Date()){
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(now);
  const p={};for(const x of parts)p[x.type]=x.value;
  return {day:`${p.year}-${p.month}-${p.day}`,hour:Number(p.hour)%24};
}
export function shiftDay(day,delta){
  const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+delta);return d.toISOString().slice(0,10);
}
export async function hget(key,field){if(persistent)return redis(['HGET',key,field]);const h=mem.hashes.get(key)||{};return field in h?h[field]:null}
export async function hdel(key,field){if(persistent)return redis(['HDEL',key,field]);const h=mem.hashes.get(key)||{};const had=field in h;delete h[field];mem.hashes.set(key,h);return had?1:0}
export async function hgetallRaw(key){if(persistent){const a=await redis(['HGETALL',key])||[];const o={};for(let i=0;i<a.length;i+=2)o[a[i]]=a[i+1];return o}return mem.hashes.get(key)||{}}
// Whole-key delete + recent-list rewrite. Used ONLY by the explicit
// twet-only reset («تصفير تويت لينك») in stats.js — portfolio stats keys
// are never passed here.
export async function delKey(key){if(persistent)return redis(['DEL',key]);const had=mem.hashes.delete(key)||mem.sets.delete(key);return had?1:0}
export async function recentAll(){if(persistent){const a=await redis(['LRANGE','ehab:recent',0,199])||[];return a.map(x=>{try{return JSON.parse(x)}catch{return{}}})}return mem.list.slice()}
export async function replaceRecent(list){
  if(persistent){
    await redis(['DEL','ehab:recent']);
    if(list.length)await redis(['RPUSH','ehab:recent',...list.map(v=>JSON.stringify(v))]);
    return list.length;
  }
  mem.list=list.slice(0,200);return mem.list.length;
}
