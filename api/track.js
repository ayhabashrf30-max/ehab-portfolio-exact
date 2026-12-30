import {hincr,pushRecent,clean,persistent,sadd,cairoNow,hsetnx,hset,hget,hdel} from './_store.js';

function deviceFromUA(ua){
  // Server-side check from the real User-Agent header (authoritative over client guess)
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Mobi|Tablet|Silk|Kindle/i.test(ua||'')?'mobile':'desktop';
}

// ---- Phone model detection (UA + Client Hints) ----
// Android UA / Sec-CH-UA-Model usually carry the model code (e.g. SM-A546E,
// X695C, CPH2483); we map common codes to friendly names, else show the code.
// iPhone/iPad Safari hides the exact model — labelled honestly as iPhone/iPad.
const MODEL_NAMES={
 // Samsung Galaxy S / Note / Z
 'SM-S918':'Samsung Galaxy S23 Ultra','SM-S916':'Samsung Galaxy S23+','SM-S911':'Samsung Galaxy S23',
 'SM-S928':'Samsung Galaxy S24 Ultra','SM-S926':'Samsung Galaxy S24+','SM-S921':'Samsung Galaxy S24',
 'SM-S938':'Samsung Galaxy S25 Ultra','SM-S936':'Samsung Galaxy S25+','SM-S931':'Samsung Galaxy S25',
 'SM-S908':'Samsung Galaxy S22 Ultra','SM-S906':'Samsung Galaxy S22+','SM-S901':'Samsung Galaxy S22',
 'SM-G998':'Samsung Galaxy S21 Ultra','SM-G996':'Samsung Galaxy S21+','SM-G991':'Samsung Galaxy S21',
 'SM-N986':'Samsung Galaxy Note 20 Ultra','SM-N981':'Samsung Galaxy Note 20','SM-F946':'Samsung Galaxy Z Fold5','SM-F731':'Samsung Galaxy Z Flip5','SM-F956':'Samsung Galaxy Z Fold6','SM-F741':'Samsung Galaxy Z Flip6',
 // Samsung Galaxy A / M (very common in Egypt)
 'SM-A055':'Samsung Galaxy A05','SM-A057':'Samsung Galaxy A05s','SM-A065':'Samsung Galaxy A06','SM-A075':'Samsung Galaxy A07',
 'SM-A125':'Samsung Galaxy A12','SM-A127':'Samsung Galaxy A12','SM-A135':'Samsung Galaxy A13','SM-A137':'Samsung Galaxy A13','SM-A145':'Samsung Galaxy A14','SM-A146':'Samsung Galaxy A14 5G','SM-A155':'Samsung Galaxy A15','SM-A156':'Samsung Galaxy A15 5G','SM-A165':'Samsung Galaxy A16','SM-A166':'Samsung Galaxy A16 5G',
 'SM-A225':'Samsung Galaxy A22','SM-A235':'Samsung Galaxy A23','SM-A245':'Samsung Galaxy A24','SM-A255':'Samsung Galaxy A25','SM-A256':'Samsung Galaxy A25 5G','SM-A265':'Samsung Galaxy A26',
 'SM-A325':'Samsung Galaxy A32','SM-A336':'Samsung Galaxy A33','SM-A346':'Samsung Galaxy A34','SM-A356':'Samsung Galaxy A35','SM-A366':'Samsung Galaxy A36',
 'SM-A525':'Samsung Galaxy A52','SM-A526':'Samsung Galaxy A52 5G','SM-A528':'Samsung Galaxy A52s','SM-A536':'Samsung Galaxy A53','SM-A546':'Samsung Galaxy A54','SM-A556':'Samsung Galaxy A55','SM-A566':'Samsung Galaxy A56',
 'SM-A715':'Samsung Galaxy A71','SM-A725':'Samsung Galaxy A72','SM-A736':'Samsung Galaxy A73',
 'SM-M315':'Samsung Galaxy M31','SM-M325':'Samsung Galaxy M32','SM-M346':'Samsung Galaxy M34','SM-M356':'Samsung Galaxy M35','SM-M515':'Samsung Galaxy M51','SM-M526':'Samsung Galaxy M52','SM-M546':'Samsung Galaxy M54','SM-M556':'Samsung Galaxy M55',
 // Infinix (Ehab's own NOTE 10 Pro = X695C)
 'X695C':'Infinix NOTE 10 Pro','X695':'Infinix NOTE 10','X693':'Infinix NOTE 10','X6833':'Infinix Hot 30','X6835':'Infinix Hot 30i','X6525':'Infinix Hot 40i','X6528':'Infinix Hot 40','X6837':'Infinix Hot 40 Pro','X6531':'Infinix Hot 50i','X6728':'Infinix Hot 50','X6850':'Infinix Hot 50 Pro+',
 'X669':'Infinix Hot 30 Play','X6511':'Infinix Smart 7','X6526':'Infinix Smart 8','X6532':'Infinix Smart 9','X6739':'Infinix Note 30','X6833B':'Infinix Hot 30','X6853':'Infinix Note 40','X6856':'Infinix Note 40 Pro','X6857':'Infinix Note 40 Pro+','X6873':'Infinix Note 50','X6871':'Infinix Note 50 Pro','X6876':'Infinix Note 50 Pro+',
 'X6731':'Infinix Zero 30','X6870':'Infinix Zero 40','X6881':'Infinix Zero 40 5G','X6816':'Infinix Hot 12','X6817':'Infinix Hot 12 Play','X6823':'Infinix Hot 20','X6827':'Infinix Hot 20S','X668':'Infinix Hot 20i','X670':'Infinix Note 12','X671':'Infinix Note 12 Pro','X676C':'Infinix Note 12 VIP',
 // Tecno
 'CK7n':'Tecno Camon 30','CK6n':'Tecno Camon 30','CL7':'Tecno Camon 30 Pro','CM6':'Tecno Camon 40','CM7':'Tecno Camon 40 Pro','BG6':'Tecno Pop 8','BG7':'Tecno Pop 9','BF7':'Tecno Pop 7','KJ5':'Tecno Spark 20','KJ7':'Tecno Spark 20 Pro','KL5':'Tecno Spark 30','KL7':'Tecno Spark 30 Pro','KI5k':'Tecno Spark 10','KI7':'Tecno Spark 10 Pro','LH6n':'Tecno Pova 6','LH7n':'Tecno Pova 6 Pro','LI7':'Tecno Pova 7',
 // Xiaomi / Redmi / POCO codes seen in Egypt
 '22101316G':'Xiaomi 13','2211133G':'Xiaomi 13 Pro','23127PN0CG':'Xiaomi 14','2311DRK48G':'Xiaomi 14 Pro','24129PN74G':'Xiaomi 15','24090RA29G':'Redmi 13','24049RN28L':'Redmi 13C','23124RA7EO':'Redmi 13C','23117RA68G':'Redmi Note 13','2312DRA50G':'Redmi Note 13','2311FRAF5G':'Redmi Note 13 Pro','23090RA98G':'Redmi Note 13 Pro','24094RAD4G':'Redmi Note 14','24116RACCG':'Redmi Note 14 Pro','23053RN02A':'Redmi 12','23076RN4BI':'Redmi 12C','2201117TG':'Redmi Note 11','2201117TI':'Redmi Note 11','21061119AG':'Redmi 10','21121119SG':'Redmi 10C','22120RN86G':'Redmi 12C','23021RAA2Y':'Redmi A2+','2409BRN2CY':'Redmi A3','23129RAA4G':'Redmi A3','2405CRPF3G':'POCO F6','2311DRK48I':'POCO X6 Pro','2312DRA50I':'POCO X6','24040RN64Y':'POCO C65','23124PC87G':'POCO M6 Pro','24076RP19G':'POCO M6',
 // Oppo / Realme / vivo / Honor / Huawei common codes
 'CPH2483':'Oppo Reno 10','CPH2525':'Oppo Reno 11','CPH2625':'Oppo Reno 12','CPH2663':'Oppo Reno 12 F','CPH2725':'Oppo Reno 13','CPH2613':'Oppo A3','CPH2641':'Oppo A3x','CPH2579':'Oppo A38','CPH2557':'Oppo A58','CPH2565':'Oppo A78','CPH2477':'Oppo A77','CPH2387':'Oppo A57','CPH2371':'Oppo A96','CPH2365':'Oppo A76','CPH2339':'Oppo A95','CPH2179':'Oppo A74','CPH2219':'Oppo Reno 6','CPH2293':'Oppo Reno 7','CPH2395':'Oppo Reno 8','CPH2423':'Oppo Reno 8T',
 'RMX3834':'Realme 12','RMX3842':'Realme 12 Pro','RMX3853':'Realme 12 Pro+','RMX3999':'Realme 13','RMX3941':'Realme 13 Pro','RMX3942':'Realme 13 Pro+','RMX3933':'Realme C61','RMX3930':'Realme C63','RMX3830':'Realme C67','RMX3760':'Realme 11','RMX3636':'Realme 10','RMX3751':'Realme 11 Pro','RMX3741':'Realme 11 Pro+','RMX3710':'Realme C55','RMX3581':'Realme C35','RMX3511':'Realme C33','RMX3833':'Realme 12x','RMX3938':'Realme C65',
 'V2327':'vivo Y100','V2313':'vivo Y27','V2246':'vivo Y35','V2239':'vivo Y22','V2254':'vivo Y36','V2342':'vivo Y28','V2352':'vivo V30','V2346':'vivo V30 Lite','V2311':'vivo V29','V2247':'vivo V27','V2207':'vivo Y16','V2219':'vivo Y02s',
 'BRP-NX1':'Honor X9c','ALI-NX1':'Honor X9b','RMO-NX1':'Honor 200','ELI-NX9':'Honor 200 Pro','PGT-N19':'Honor Magic6 Pro','BVL-N49':'Honor Magic6 Pro','CRT-NX1':'Honor X7b','CLK-NX1':'Honor X8b','ABR-NX1':'Honor X6b','TFY-LX1':'Honor X5 Plus',
};
function cleanModel(raw){
  let m=String(raw||'').replace(/["']/g,'').trim();
  m=m.replace(/\s+Build\/.*$/i,'').replace(/\s+/g,' ').slice(0,60);
  if(!m||/^(unknown|k|android|linux|windows|macintosh)$/i.test(m))return '';
  return m;
}
function modelLabel(raw,ua){
  const u=String(ua||'');
  let m=cleanModel(raw);
  if(!m){const mm=u.match(/Android[^;)]*;\s*([^;)]+?)(?:\s+Build\/|\))/i);if(mm)m=cleanModel(mm[1])}
  // Apple: exact model is hidden by Safari — say so instead of guessing.
  if(/iPhone/i.test(u)||/^iPhone$/i.test(m)){const v=u.match(/OS (\d+)[_.](\d+)/);return {model:'iPhone'+(v?` (iOS ${v[1]}.${v[2]})`:''),brand:'Apple',raw:'iPhone'}}
  if(/iPad/i.test(u)||/^iPad$/i.test(m)){const v=u.match(/OS (\d+)[_.](\d+)/);return {model:'iPad'+(v?` (iOS ${v[1]}.${v[2]})`:''),brand:'Apple',raw:'iPad'}}
  if(!m)return {model:'',brand:'',raw:''};
  // Friendly name: exact code, then code without trailing region letter(s)
  const code=m.replace(/[^A-Za-z0-9\-]/g,'');
  const bare=m.replace(/^(infinix|tecno|samsung|oppo|realme|vivo|honor|huawei|xiaomi|redmi|poco)\s+/i,'');
  const friendly=MODEL_NAMES[m]||MODEL_NAMES[bare]||MODEL_NAMES[code]||MODEL_NAMES[bare.replace(/[A-Z]$/,'')]||MODEL_NAMES[code.replace(/[A-Z]$/,'')]||MODEL_NAMES[code.replace(/[A-Z]{2}$/,'')];
  let brand='';
  if(friendly)brand=friendly.split(' ')[0];
  else if(/^SM-|^GT-|^SCH-/i.test(m))brand='Samsung';
  else if(/^(infinix|x\d{3,4})/i.test(m))brand='Infinix';
  else if(/tecno/i.test(m))brand='Tecno';
  else if(/redmi|poco|xiaomi|^mi /i.test(m))brand='Xiaomi';
  else if(/^CPH/i.test(m)||/oppo/i.test(m))brand='Oppo';
  else if(/^RMX/i.test(m)||/realme/i.test(m))brand='Realme';
  else if(/^V\d{4}/i.test(m)||/vivo/i.test(m))brand='vivo';
  else if(/pixel/i.test(m))brand='Google';
  else if(/moto|motorola/i.test(m))brand='Motorola';
  else if(/honor/i.test(m))brand='Honor';
  else if(/huawei/i.test(m))brand='Huawei';
  else if(/oneplus/i.test(m))brand='OnePlus';
  else if(/nokia/i.test(m))brand='Nokia';
  else if(/xperia/i.test(m))brand='Sony';
  const label=friendly?(friendly.toLowerCase().includes(code.toLowerCase())||code.length<4?friendly:`${friendly} (${bare})`):(brand&&!m.toLowerCase().startsWith(brand.toLowerCase())?`${brand} ${m}`:m);
  return {model:label.slice(0,70),brand,raw:m};
}
function osOf(ua,platform){
  const u=String(ua||'');
  let m=u.match(/Android (\d+(?:\.\d+)?)/i);if(m)return 'Android '+m[1];
  m=u.match(/(?:iPhone OS|CPU OS) (\d+)[_.](\d+)/i);if(m)return 'iOS '+m[1]+'.'+m[2];
  if(/Windows NT 10/i.test(u))return 'Windows 10/11';
  if(/Mac OS X/i.test(u))return 'macOS';
  if(/Linux/i.test(u))return 'Linux';
  return clean(platform,30)==='unknown'?'':clean(platform,30);
}

// ---- Best-effort model inference when the exact model is hidden ----
// Exact model (UA / Client Hints) always wins. Inference is ONLY a
// candidate list / family, always labelled «تقريبي» — never exact.
// iPhone: Safari hides the model; logical screen size + DPR + iOS version
// narrow it to the models sharing that display. Android in-app browsers:
// WebGL GPU renderer -> chipset family, browser brand -> likely brand.
const IPHONE_MODELS={
 '320x568@2':[['iPhone SE (1st gen)',9,15],['iPhone 5s',7,12]],
 '375x667@2':[['iPhone 8',11,16],['iPhone SE (2nd gen)',13,26],['iPhone SE (3rd gen)',15,26],['iPhone 7',10,15]],
 '414x736@3':[['iPhone 8 Plus',11,16],['iPhone 7 Plus',10,15]],
 '375x812@3':[['iPhone X',11,16],['iPhone XS',12,18],['iPhone 11 Pro',13,26]],
 '414x896@2':[['iPhone XR',12,18],['iPhone 11',13,26]],
 '414x896@3':[['iPhone XS Max',12,18],['iPhone 11 Pro Max',13,26]],
 '360x780@3':[['iPhone 12 mini',14,26],['iPhone 13 mini',15,26]],
 '390x844@3':[['iPhone 12',14,26],['iPhone 12 Pro',14,26],['iPhone 13',15,26],['iPhone 13 Pro',15,26],['iPhone 14',16,26]],
 '393x852@3':[['iPhone 14 Pro',16,26],['iPhone 15',17,26],['iPhone 15 Pro',17,26],['iPhone 16',18,26]],
 '428x926@3':[['iPhone 12 Pro Max',14,26],['iPhone 13 Pro Max',15,26],['iPhone 14 Plus',16,26]],
 '430x932@3':[['iPhone 14 Pro Max',16,26],['iPhone 15 Plus',17,26],['iPhone 15 Pro Max',17,26],['iPhone 16 Plus',18,26]],
 '402x874@3':[['iPhone 16 Pro',18,26],['iPhone 17',26,26],['iPhone 17 Pro',26,26]],
 '440x956@3':[['iPhone 16 Pro Max',18,26],['iPhone 17 Pro Max',26,26]],
};
const GPU_FAMILY=[
 [/adreno \(tm\) 830|adreno 830/i,'Snapdragon 8 Elite'],
 [/adreno \(tm\) 750|adreno 750/i,'Snapdragon 8 Gen 3'],
 [/adreno \(tm\) 740|adreno 740/i,'Snapdragon 8 Gen 2'],
 [/adreno \(tm\) 730|adreno 730/i,'Snapdragon 8 Gen 1'],
 [/adreno \(tm\) 725|adreno 725/i,'Snapdragon 7 Gen 3'],
 [/adreno \(tm\) 710|adreno 710/i,'Snapdragon 7+ Gen 2'],
 [/adreno \(tm\) 660|adreno 660/i,'Snapdragon 888'],
 [/adreno \(tm\) 650|adreno 650/i,'Snapdragon 865'],
 [/adreno \(tm\) 642|adreno 642/i,'Snapdragon 778G'],
 [/adreno \(tm\) 619|adreno 619/i,'Snapdragon 695/750G'],
 [/adreno \(tm\) 613|adreno 613/i,'Snapdragon 6 Gen 1 / 4 Gen 2'],
 [/adreno \(tm\) 612|adreno 612/i,'Snapdragon 665/675'],
 [/adreno \(tm\) 610|adreno 610/i,'Snapdragon 460/662'],
 [/mali-g57/i,'Helio G85/G88/G95/G99'],
 [/mali-g52/i,'Helio G70/G80/P65'],
 [/mali-g76/i,'Helio G90T / Dimensity 800'],
 [/mali-g77/i,'Dimensity 1000'],
 [/mali-g78/i,'Dimensity 1200/900'],
 [/mali-g68/i,'Helio G96'],
 [/mali-g610/i,'Dimensity 8200'],
 [/mali-g615/i,'Dimensity 8300'],
 [/mali-g710/i,'Dimensity 8100/9000'],
 [/mali-g720/i,'Dimensity 9200'],
 [/mali-g925/i,'Dimensity 9400'],
 [/xclipse 940/i,'Exynos 2400 (Galaxy S24)'],
 [/xclipse 920/i,'Exynos 2200 (Galaxy S22)'],
 [/mali-g78 mp14|mali-g78mp14/i,'Exynos 2100 (Galaxy S21)'],
];
function inferModel(b,ua,modelInfo,os){
  const u=String(ua||''),fp=(b&&b.fp)||{};
  const scr=String((b&&b.screen)||'');const sm=scr.match(/(\d+)x(\d+)/);
  const w=sm?Math.min(+sm[1],+sm[2]):0,h=sm?Math.max(+sm[1],+sm[2]):0;
  const dpr=Math.round((Number(fp.dpr)||0)*100)/100;
  // iPhone: candidates by display, filtered by iOS version support range.
  if(/iPhone/i.test(u)||modelInfo.raw==='iPhone'){
    const iosM=String(os||'').match(/iOS (\d+)/);const ios=iosM?+iosM[1]:0;
    const key=w+'x'+h+'@'+(dpr||3);
    let cands=(IPHONE_MODELS[key]||[]).filter(c=>!ios||(ios>=c[1]&&ios<=c[2])).map(c=>c[0].replace('iPhone ',''));
    if(!cands.length)cands=(IPHONE_MODELS[key]||[]).map(c=>c[0].replace('iPhone ',''));
    if(cands.length)return {label:`iPhone غالبًا ${cands.slice(0,4).join(' أو ')} (تقريبي)`,brand:'Apple',approx:true};
    return {label:modelInfo.model||'iPhone',brand:'Apple',approx:true};
  }
  if(/iPad/i.test(u)||modelInfo.raw==='iPad')return {label:modelInfo.model||'iPad',brand:'Apple',approx:true};
  // Android with hidden model: GPU -> chipset family; browser -> brand.
  const gpu=clean(fp.gpu,120);
  let family='';for(const [re,name] of GPU_FAMILY){if(re.test(gpu)){family=name;break}}
  let brand='';
  if(/SamsungBrowser/i.test(u))brand='Samsung';
  else if(/MiuiBrowser|XiaoMi/i.test(u))brand='Xiaomi';
  else if(/HeyTapBrowser/i.test(u))brand='Oppo/Realme';
  else if(/VivoBrowser/i.test(u))brand='vivo';
  else if(/HuaweiBrowser|HBPC/i.test(u))brand='Huawei';
  else if(/transsion|infinix|tecno/i.test(String(fp.brands||'')))brand='Infinix/Tecno';
  if(brand&&family)return {label:`${brand} غالبًا بمعالج ${family} (تقريبي)`,brand,approx:true};
  if(family)return {label:`تلفون أندرويد غالبًا بمعالج ${family} (تقريبي)`,brand:'',approx:true};
  if(brand)return {label:`${brand} غالبًا (تقريبي)`,brand,approx:true};
  return null;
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
  if(u==='twet'||u==='twet.link'||u==='twetlink')return 'twet';
  if(u)return clean(u,40);
  const r=String(referrer||'').toLowerCase();
  if(!r||r==='direct'||r==='unknown')return 'direct';
  if(r.includes('twet.link')||r==='twet')return 'twet';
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

// ---- Disguised social-preview crawlers (heuristic scoring) ----
// Meta's link-preview fetchers sometimes arrive dressed as a real iPhone
// (Safari UA, JS executed, sendBeacon fired) from US datacenter cities
// (Fort Worth TX, Springfield NE, ...) at link-share/deploy moments, so the
// UA rules above miss them. No single signal is proof — a real person abroad
// shares several — so we SCORE weak signals and exclude only when many
// combine. Egypt traffic is never scored (Ehab's real audience), and a
// foreign visitor with a full, self-consistent fingerprint stays counted:
// foreign(+2) + social-preview pattern(+2) + twet-visit(+1) = 5 < 7.
// Missing/inconsistent fingerprint signals are what push a crawler over.
// Entry events only (pageview / twet-visit); excluded hits bump the same
// «excluded bots» counter and touch no human stat. History is untouched.
const SOCIAL_SOURCES=new Set(['facebook','instagram','whatsapp','telegram','x','linkedin']);
// A real in-app click carries the app's own UA (FBAN/FBAV, Instagram, ...);
// a preview fetch claims the social source but shows a plain browser.
const IN_APP_BROWSER={facebook:'Facebook App',instagram:'Instagram App',tiktok:'TikTok App'};
// Cities hosting Meta datacenters seen in preview traffic (weak signal only:
// real people live in Fort Worth too — never enough on its own).
const META_DC_CITIES=new Set(['fort worth','springfield','prineville','forest city','altoona','los lunas','eagle mountain','huntsville','covington','rosemount','temple','kuna','clonee','odense','lulea','luleå','sarpy','papillion','gallatin','new albion','aiken','cheyenne','richland parish','holly ridge']);
// Expected timezone prefix per country (only countries we can judge safely).
const TZ_PREFIX={US:['America/','Pacific/Honolulu'],EG:['Africa/Cairo'],SA:['Asia/Riyadh'],AE:['Asia/Dubai'],KW:['Asia/Kuwait'],QA:['Asia/Qatar'],GB:['Europe/London'],DE:['Europe/Berlin'],FR:['Europe/Paris'],IT:['Europe/Rome'],ES:['Europe/Madrid'],NL:['Europe/Amsterdam'],CA:['America/'],AU:['Australia/'],IN:['Asia/Kolkata','Asia/Calcutta'],PK:['Asia/Karachi'],TR:['Europe/Istanbul','Asia/Istanbul']};
// iPhone CSS screen sizes (portrait w x h); Safari reports CSS pixels.
const IPHONE_SCREENS=new Set(['320x568','375x667','414x736','375x812','414x896','360x780','390x844','428x926','393x852','430x932','402x874','440x956','412x892','420x912']);
function previewHeuristic(ctx){
  const {type,geoInfo,source,browser,device,ua,body,visitor,headers}=ctx;
  if(type!=='pageview'&&type!=='twet-visit')return null;
  const country=String(geoInfo.country||'').toUpperCase();
  if(!country||country==='UNKNOWN'||country==='EG')return null; // Egypt / unknown geo: never scored
  const fp=(body&&typeof body.fp==='object'&&body.fp)?body.fp:{};
  const num=v=>{const n=Number(v);return Number.isFinite(n)&&n>0?n:0};
  let score=2;const why=['بره مصر ('+country+')'];
  const src={ig:'instagram',fb:'facebook',wa:'whatsapp'}[source]||source;
  // Social-preview pattern: claims a social source, plain browser UA.
  if(SOCIAL_SOURCES.has(src)&&IN_APP_BROWSER[src]!==browser){score+=2;why.push('مصدر سوشيال من غير تطبيقها')}
  else if(type==='twet-visit'&&source==='direct'){score+=1;why.push('دخول مباشر على لينك التتبع')}
  if(type==='twet-visit'){score+=1;why.push('زيارة لينك تتبع واحدة من غير تفاعل')}
  // Missing fingerprint signals (deviceMemory excluded: Safari never sends it).
  const dims=String(body.screen||'').match(/(\d{2,5})x(\d{2,5})/);
  const screen=dims?[Math.min(+dims[1],+dims[2]),Math.max(+dims[1],+dims[2])].join('x'):'';
  const tz=String(fp.tz||'').trim();
  const missing=[!num(fp.cores),!num(fp.touch),!tz,!num(fp.dpr),!num(fp.colorDepth),!screen].filter(Boolean).length;
  if(missing>=3){score+=2;why.push('بصمة جهاز ناقصة ('+missing+' إشارات)')}
  else if(missing===2){score+=1;why.push('بصمة جهاز ناقصة جزئيًا')}
  if(device==='mobile'&&!num(fp.touch)){score+=1;why.push('موبايل من غير لمس')} // phone UA, zero touch points = emulator/crawler
  // Timezone inconsistent with the geo country (datacenter clock).
  const prefixes=TZ_PREFIX[country];
  if(tz&&prefixes&&!prefixes.some(p=>tz.startsWith(p))){score+=2;why.push('منطقة زمنية مش ماشية مع البلد ('+tz+')')}
  else if(/^(UTC|Etc\/UTC|GMT)$/i.test(tz)){score+=1;why.push('منطقة زمنية UTC')}
  // iPhone UA but a screen no iPhone has.
  if(/iPhone/i.test(ua||'')&&screen&&!IPHONE_SCREENS.has(screen)){score+=2;why.push('شاشة مش شاشة آيفون ('+screen+')')}
  // Known Meta datacenter city (+1 only: a real Fort Worth resident with a
  // full fingerprint clicking from Facebook must stay under the threshold).
  const city=String(geoInfo.city||'').toLowerCase().trim();
  if(city&&META_DC_CITIES.has(city)){score+=1;why.push('مدينة داتا سنتر ('+geoInfo.city+')')}
  // Real clients always persist/send a visitor id and Accept-Language.
  if(!visitor||visitor==='unknown'){score+=2;why.push('من غير معرّف جهاز')}
  if(!String(headers['accept-language']||'').trim()){score+=1;why.push('من غير لغة متصفح')}
  const lang=String(body.lang||'').trim().toLowerCase();
  if(!lang||lang==='en'){score+=1;why.push('لغة عامة/ناقصة')}
  const threshold=type==='twet-visit'?7:6;
  return score>=threshold?{score,why}:null;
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


// ---- Same-phone merging (fingerprint) ----
// Ehab enters from Chrome, Instagram, Facebook, WhatsApp on ONE phone, but
// each app/browser has its own visitor id, so he looked like 3 people.
// Model alone would merge DIFFERENT people who own the same model, so we
// require a stronger fingerprint: known model + exact screen + several of
// (pixel ratio, colour depth, language, timezone, touch points, CPU cores,
// device memory, OS major) with NO conflicts among comparable signals.
// Unknown/generic model (incl. iPhone, whose exact model Safari hides)
// never auto-merges — those can be merged manually from the dashboard.
// Merging only aliases future entries to the canonical device; history and
// counters are never deleted or reset.
function fpSignals(b,modelInfo,os,device){
  const fp=(b&&typeof b.fp==='object'&&b.fp)?b.fp:{};
  const num=(v,max)=>{const n=Number(v);return Number.isFinite(n)&&n>0&&n<=max?Math.round(n*100)/100:''};
  const dims=String(b.screen||'').match(/(\d{2,5})x(\d{2,5})/);
  const screen=dims?[Math.min(+dims[1],+dims[2]),Math.max(+dims[1],+dims[2])].join('x'):'';
  const raw=String(modelInfo.raw||'').trim().toLowerCase();
  const model=(device==='mobile'&&raw&&raw!=='iphone'&&raw!=='ipad')?raw:'';
  const osMajor=String(os||'').replace(/(\d+)\.\d+$/,'$1');
  const sig={model,screen,
    dpr:num(fp.dpr,10),colorDepth:num(fp.colorDepth,64),
    lang:String(b.lang||'').toLowerCase().split('-')[0].slice(0,8),
    tz:clean(fp.tz,60)==='unknown'?'':clean(fp.tz,60),
    touch:num(fp.touch,20),cores:num(fp.cores,64),memory:num(fp.memory,64),
    os:osMajor};
  const extra=['dpr','colorDepth','lang','tz','touch','cores','memory','os'].filter(k=>sig[k]!==''&&sig[k]!=null).length;
  sig.eligible=Boolean(model&&screen&&extra>=4);
  return sig;
}
const FP_FIELDS=['dpr','colorDepth','lang','tz','touch','cores','memory','os'];
function fpMatches(a,b){
  if(!a||!b||a.model!==b.model||a.screen!==b.screen)return false;
  let matches=0;
  for(const k of FP_FIELDS){
    const x=a[k],y=b[k];
    if(x===''||x==null||y===''||y==null)continue; // not comparable
    if(String(x)!==String(y))return false;        // any conflict = different phone/person
    matches++;
  }
  // AUTO-merge only on a VERY strong fingerprint: >=6 matching signals
  // including CPU cores or device memory. Weaker look-alikes are only
  // suggested in the dashboard («أجهزة شكلها نفس الشخص») for Ehab to confirm.
  const hw=['cores','memory'].some(k=>a[k]!==''&&a[k]!=null&&String(a[k])===String(b[k]));
  return matches>=6&&hw;
}
async function resolveCanonical(visitor,sig,appLabel,source){
  if(!visitor||visitor==='unknown')return {id:visitor,merged:false,apps:[],aliasCount:0};
  // Manual merge (dashboard) or earlier auto-merge: follow alias chain.
  let cur=visitor,guard=0;
  while(guard++<5){const next=await hget('ehab:alias',cur);if(!next||next===cur)break;cur=next}
  if(cur!==visitor)return {id:cur,merged:true,apps:[appLabel],aliasCount:1,viaAlias:true};
  if(!sig||!sig.eligible)return {id:visitor,merged:false,apps:[appLabel],aliasCount:0};
  const bucket=sig.model+'|'+sig.screen;
  let profiles=[];try{profiles=JSON.parse(await hget('ehab:fpProfiles',bucket)||'[]')}catch{profiles=[]}
  if(!Array.isArray(profiles))profiles=[];
  let p=profiles.find(x=>fpMatches(x.sig,sig));
  if(!p){
    p={canonical:visitor,sig,aliases:[],apps:[appLabel],sources:[source],created:Date.now()};
    profiles.push(p);
    await hset('ehab:fpProfiles',bucket,JSON.stringify(profiles));
    return {id:visitor,merged:false,apps:p.apps,aliasCount:0};
  }
  // Prefer the named device as canonical so Ehab's saved name wins.
  let canonical=p.canonical;
  if(canonical!==visitor){
    const [canonName,myName]=await Promise.all([hget('ehab:deviceNames',canonical),hget('ehab:deviceNames',visitor)]);
    if(myName&&!canonName){
      await hset('ehab:alias',canonical,visitor);
      if(!p.aliases.includes(canonical))p.aliases.push(canonical);
      p.canonical=visitor;canonical=visitor;
    }else{
      await hset('ehab:alias',visitor,canonical);
      if(!p.aliases.includes(visitor))p.aliases.push(visitor);
    }
  }
  if(appLabel&&!p.apps.includes(appLabel))p.apps.push(appLabel);
  if(source&&!p.sources.includes(source))p.sources.push(source);
  for(const k of FP_FIELDS)if((p.sig[k]===''||p.sig[k]==null)&&sig[k]!==''&&sig[k]!=null)p.sig[k]=sig[k];
  await hset('ehab:fpProfiles',bucket,JSON.stringify(profiles));
  let finalId=canonical,guard2=0;
  while(guard2++<5){const next=await hget('ehab:alias',finalId);if(!next||next===finalId)break;finalId=next}
  return {id:finalId,merged:p.aliases.length>0||finalId!==visitor,apps:p.apps,aliasCount:p.aliases.length};
}

// CORS: Ehab's standalone short links site (separate domain) posts its
// twet-visit events here cross-origin. Only these exact origins may read
// responses; tracking itself stays public-by-design (no auth to weaken),
// bot filter and counters unchanged.
const CORS_ORIGINS=new Set([
 'https://e7abashraf.vercel.app',
 'https://ehab-ashraf-links.vercel.app',
 'https://e7ab-links.vercel.app',
]);
function cors(req,res){
 const origin=String(req.headers.origin||'');
 if(CORS_ORIGINS.has(origin)){
   res.setHeader('Access-Control-Allow-Origin',origin);
   res.setHeader('Vary','Origin');
   res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
   res.setHeader('Access-Control-Allow-Headers','Content-Type');
   res.setHeader('Access-Control-Max-Age','86400');
 }
}

export default async function handler(req,res){
 cors(req,res);
 if(req.method==='OPTIONS')return res.status(204).end();
 if(req.method!=='POST')return res.status(405).json({error:'POST only'});
 let b=req.body; if(typeof b==='string'){try{b=JSON.parse(b)}catch{b={}}}
 if(!b||typeof b!=='object'||!Object.keys(b).length){
   // text/plain sendBeacon/fetch bodies may arrive unparsed — read raw stream.
   try{
     const chunks=[];for await(const chunk of req)chunks.push(chunk);
     const raw=Buffer.concat(chunks).toString('utf8');
     if(raw)b=JSON.parse(raw);
   }catch{b=b&&typeof b==='object'?b:{}}
 }
 const type=clean(b.type,20); if(!['pageview','click','section','duration','scroll','exit','heartbeat','twet-visit'].includes(type))return res.status(400).json({error:'bad type'});
 const {day,hour}=cairoNow(); // Egypt time, not UTC
 const uaDevice=deviceFromUA(req.headers['user-agent']);
 // Mobile wins: if either server UA or client (touch/small screen) says phone, it's a phone
 const device=(uaDevice==='mobile'||b.device==='mobile')?'mobile':'desktop';
 let visitor=clean(b.visitor,64);
 const session=clean(b.session,40);
 const source=sourceOf(b.referrer,b.utm);
 const geoInfo=geoOf(req.headers); const geo=geoInfo.label; const browser=browserOf(req.headers['user-agent']);
 // Model sources, best first: Sec-CH-UA-Model header, client-sent hint/UA model, server UA parse.
 const hintModel=cleanModel(req.headers['sec-ch-ua-model']);
 const modelInfo=modelLabel(hintModel||b.model,req.headers['user-agent']);
 const os=osOf(req.headers['user-agent'],b.platform);
 // Exact model wins; only when hidden (or generic iPhone) use inference.
 const exactModel=(modelInfo.model&&modelInfo.raw!=='iPhone'&&modelInfo.raw!=='iPad')?modelInfo.model:'';
 const inferred=(!exactModel&&device==='mobile')?inferModel(b,req.headers['user-agent'],modelInfo,os):null;
 const phoneModel=device==='mobile'?(exactModel||(inferred?inferred.label:'تلفون (الموديل مش ظاهر)')):(modelInfo.model||'');
 const modelApprox=Boolean(inferred&&!exactModel);
 const ev={t:Date.now(),day,hour,type,label:clean(b.label,100),section:clean(b.section,50),referrer:clean(b.referrer,120),source,geo,browser,device,phoneModel,phoneBrand:modelInfo.brand||(inferred?inferred.brand:undefined)||undefined,modelApprox:modelApprox||undefined,os:os||undefined,lang:clean(b.lang,20),screen:clean(b.screen,20),utm:clean(b.utm,80),session,visitor:(visitor&&visitor!=='unknown')?visitor:undefined,kom:geoInfo.kom||undefined,kfs:geoInfo.kfs||undefined,komDistanceKm:geoInfo.komDistanceKm};
 let ident=(visitor&&visitor!=='unknown')?deviceIdentity(visitor):{code:'',color:''};
 if(ident.code){ev.deviceCode=ident.code;ev.deviceColor=ident.color}
 try{
  // Muse's own test traffic never counts: verification opens use
  // ?utm_source=muse-test, and the two verification-browser devices that
  // polluted the panel on 2026-12-30 (جهاز 8585 / جهاز 2976) are ignored
  // outright, so reopening the site from them adds nothing.
  if(String(b.utm||'').toLowerCase()==='muse-test')return res.status(204).end();
  if(ident.code==='جهاز 8585'||ident.code==='جهاز 2976')return res.status(204).end();
  let bot=botReason(req.headers['user-agent'],b);
  if(!bot){
    // Disguised preview crawler? Scored heuristic (foreign + social-preview
    // pattern + missing/inconsistent fingerprint); Egypt never scored.
    const preview=previewHeuristic({type,geoInfo,source,browser,device,ua:req.headers['user-agent'],body:b,visitor,headers:req.headers});
    if(preview)bot='معاينة رابط متنكرة (فحص سوشيال)';
  }
  if(bot){
    // Excluded from ALL human numbers/alerts/events; counted separately only.
    // Entry events bump the counter (pageview + twet-visit alike).
    if(type==='pageview'||type==='twet-visit'){
      await hincr('ehab:bots','total');
      await hincr('ehab:bots:day',day);
      await hincr('ehab:bots:reason',bot);
    }
    return res.status(204).end();
  }
  // Same phone, different app/browser => one canonical person from now on.
  const sig=fpSignals(b,modelInfo,os,device);
  const resolved=await resolveCanonical(visitor,sig,browser,source);
  if(resolved.id&&resolved.id!==visitor){
    ev.mergedFrom=visitor;visitor=resolved.id;ev.visitor=visitor;
    ident=deviceIdentity(visitor);ev.deviceCode=ident.code;ev.deviceColor=ident.color;
  }
  if(resolved.merged)ev.merged=true;
  if(resolved.apps&&resolved.apps.length)ev.entryApps=resolved.apps;
  // Live presence («موجودين دلوقتي»): last-seen per visitor, refreshed by
  // pageview/click/section/heartbeat. NEVER touches any counter, so
  // heartbeats cannot inflate visits/visitors/clicks. Dashboard shows
  // entries seen within ~60s; older entries are pruned there.
  async function touchLive(section){
    if(!visitor||visitor==='unknown')return;
    let prev={};try{prev=JSON.parse(await hget('ehab:live',visitor)||'{}')}catch{prev={}}
    const entry={t:Date.now(),visitor,code:ident.code,color:ident.color,device,phoneModel,modelApprox:modelApprox||undefined,os:os||'',browser,source,geo,
      kom:Boolean(geoInfo.kom),kfs:Boolean(geoInfo.kfs),
      section:clean(section||prev.section||'',50)==='unknown'?'':clean(section||prev.section||'',50)};
    await hset('ehab:live',visitor,JSON.stringify(entry));
  }
  if(type==='heartbeat'){
    if(b.hidden){if(visitor&&visitor!=='unknown')await hdel('ehab:live',visitor)}
    else await touchLive(b.section);
    return res.status(204).end(); // presence only — no counters, no recent-event entry
  }
  if(type==='twet-visit'){
    // Ehab's own tracking link (/e7abashraf -> links.html -> twet.link).
    // Counted in its OWN counters only: portfolio visitors/visits/sources/
    // models/places are never inflated by someone opening the links page.
    // Same visitor id as the portfolio, so a device named in the dashboard
    // is recognised here. Bots already returned above (excluded).
    let effSource=source;
    if(effSource==='direct'){ // in-app browsers often hide the referrer
      if(browser==='Instagram App')effSource='instagram';
      else if(browser==='Facebook App')effSource='facebook';
      else if(browser==='TikTok App')effSource='tiktok';
    }
    ev.source=effSource;ev.twetLink=true;ev.label='دخل من لينك التتبع';
    await hincr('ehab:totals','twetLinkVisits');
    await hincr('ehab:twetlink:day',day);
    await hincr('ehab:twetlink:sources',effSource);
    if(visitor&&visitor!=='unknown'){
      const isNew=await sadd('ehab:visitors:twetlink',visitor);
      ev.newVisitor=Boolean(isNew);
      await sadd('ehab:visitors:twetlink:day:'+day,visitor);
      let m={};try{m=JSON.parse(await hget('ehab:twetlinkDevices',visitor)||'{}')}catch{m={}}
      m={code:ident.code,color:ident.color,device,phoneModel:(modelApprox&&m.phoneModel&&!m.modelApprox)?m.phoneModel:(phoneModel||m.phoneModel||''),modelApprox:(modelApprox&&m.phoneModel&&!m.modelApprox)?undefined:(modelApprox||undefined),
        phoneBrand:modelInfo.brand||m.phoneBrand||'',os:os||m.os||'',browser,
        source:effSource,geo,kom:Boolean(geoInfo.kom),kfs:Boolean(geoInfo.kfs),
        fpSig:sig.eligible||sig.model?sig:(m.fpSig||undefined),screen:ev.screen,lang:ev.lang,
        entryApps:[...new Set([...(Array.isArray(m.entryApps)?m.entryApps:[]),browser,...(resolved.apps||[])])],
        merged:Boolean(resolved.merged||m.merged),
        visits:(m.visits||0)+1,firstT:m.firstT||Date.now(),lastT:Date.now()};
      await hset('ehab:twetlinkDevices',visitor,JSON.stringify(m));
      ev.deviceVisits=m.visits;ev.returning=m.visits>1;
      if(isNew){
        const ownerName=await hget('ehab:deviceNames',visitor);
        await alert(`🔗 ${ownerName?ownerName+' دخل':'حد دخل'} لينك روابطك (تويت لينك) (${device==='mobile'?(phoneModel||'تلفون'):'لاب'}، من ${effSource}${geoInfo.kom?'، 📍 الكوم الطويل':geoInfo.kfs?'، كفر الشيخ':geo!=='unknown'?'، '+geo:''})`);
      }
    }
    await pushRecent(ev);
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
    if(source==='twet'&&visitor&&visitor!=='unknown')await sadd('ehab:visitors:twet',visitor); // came FROM twet.link
    await hincr('ehab:langs',ev.lang);
    await hincr('ehab:browsers',browser);
    if(phoneModel){await hincr('ehab:models',phoneModel);
      if(visitor&&visitor!=='unknown')await sadd('ehab:visitors:model:'+phoneModel,visitor)} // top phone models, unique + visits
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
      meta={code:ident.code,color:ident.color,device,phoneModel:(modelApprox&&meta.phoneModel&&!meta.modelApprox)?meta.phoneModel:(phoneModel||meta.phoneModel||''),modelApprox:(modelApprox&&meta.phoneModel&&!meta.modelApprox)?undefined:(modelApprox||undefined),phoneBrand:modelInfo.brand||meta.phoneBrand||'',os:os||meta.os||'',browser,visits:deviceVisits,days:days.slice(-60),
        firstDay:meta.firstDay||day,lastDay:day,lastT:Date.now(),source,geo,
        ownerName:meta.ownerName||undefined, // never wipe a saved owner name on re-entry
        twetFrom:Boolean(meta.twetFrom||source==='twet'),twetClicks:meta.twetClicks||0,
        lastTwetT:source==='twet'?Date.now():(meta.lastTwetT||undefined),
        fpSig:sig.eligible||sig.model?sig:(meta.fpSig||undefined),screen:ev.screen,lang:ev.lang,
        entryApps:[...new Set([...(Array.isArray(meta.entryApps)?meta.entryApps:[]),browser,...(resolved.apps||[])])],
        merged:Boolean(resolved.merged||meta.merged),
        staySec:meta.staySec||0,lastSessionSec:meta.lastSessionSec||0,journeySessions:meta.journeySessions||0,
        clickTotal:meta.clickTotal||0,clickLabels:Array.isArray(meta.clickLabels)?meta.clickLabels.slice(-20):[],
        whatsappClicksDev:meta.whatsappClicksDev||0,maxScroll:meta.maxScroll||0,
        sectionsSeen:Array.isArray(meta.sectionsSeen)?meta.sectionsSeen.slice(-20):[],lastSection:meta.lastSection||'',
        kom:Boolean(geoInfo.kom),kfs:Boolean(geoInfo.kfs)};
      await hset('ehab:deviceMeta',visitor,JSON.stringify(meta));
      ev.deviceVisits=deviceVisits;ev.deviceDays=days.length;
      ev.returning=deviceVisits>1;ev.returnedAnotherDay=days.length>1;
      if(isNew)await alert(`👀 زائر جديد على البروتفوليو (${device==='mobile'?(phoneModel||'تلفون'):'لاب'}، من ${source}${geoInfo.kom?'، 📍 الكوم الطويل':geoInfo.kfs?'، كفر الشيخ':geo!=='unknown'?'، '+geo:''})`);
    }
  }
  // Per-person journey («قعد قد إيه وضغط على إيه ووصل لفين»): cumulative
  // fields kept inside the device's own deviceMeta record. Pageview rebuilds
  // meta from scratch, so journey fields are preserved there explicitly.
  async function updateJourney(fn){
    if(!visitor||visitor==='unknown')return;
    let m={};try{m=JSON.parse(await hget('ehab:deviceMeta',visitor)||'{}')}catch{m={}}
    if(!m||!m.code)return; // no pageview yet for this device — nothing to attach to
    fn(m);await hset('ehab:deviceMeta',visitor,JSON.stringify(m));
  }
  if(type==='click'){
    await hincr('ehab:totals','click');
    await hincr('ehab:clicks',ev.label); // top button
    const project=clean(b.project,60);
    if(project&&project!=='unknown'){ev.project=project;await hincr('ehab:projects',project);await hincr('ehab:projects:day:'+day,project)}
    if(b.contact&&visitor&&visitor!=='unknown')await sadd('ehab:visitors:contact',visitor); // conversion: any contact click
    const isTwet=Boolean(b.twet)||/twet\.link|twet-link-e7abashraf/i.test(String(b.href||''))||/twet/i.test(ev.label);
    if(isTwet){
      ev.twet=true;
      await hincr('ehab:totals','twetClicks');
      await hincr('ehab:twetday',day);
      if(visitor&&visitor!=='unknown'){
        await sadd('ehab:visitors:twetclick',visitor);
        let m={};try{m=JSON.parse(await hget('ehab:deviceMeta',visitor)||'{}')}catch{m={}}
        if(m&&m.code){m.twetClicks=(m.twetClicks||0)+1;m.lastTwetT=Date.now();await hset('ehab:deviceMeta',visitor,JSON.stringify(m))}
      }
    }
    if(b.whatsapp){
      ev.whatsapp=true;
      await hincr('ehab:totals','whatsappClicks');
      await hincr('ehab:waday',day);
      if(visitor&&visitor!=='unknown')await sadd('ehab:visitors:whatsapp',visitor); // for WhatsApp %
      const ownerName=(visitor&&visitor!=='unknown')?await hget('ehab:deviceNames',visitor):null;
      await alert(`💬 ${ownerName?ownerName+' ضغط':'حد ضغط'} زر واتساب على البروتفوليو (${device==='mobile'?(phoneModel||'تلفون'):'لاب'})`);
    }
    await updateJourney(m=>{
      m.clickTotal=(m.clickTotal||0)+1;
      const lbl=(project&&project!=='unknown')?project:(b.whatsapp?'واتساب':ev.label);
      m.clickLabels=[...(Array.isArray(m.clickLabels)?m.clickLabels:[]),lbl].slice(-20);
      if(b.whatsapp)m.whatsappClicksDev=(m.whatsappClicksDev||0)+1;
      m.lastClickT=Date.now();
    });
  }
  if(type==='section'){await hincr('ehab:totals','section');await hincr('ehab:sections',ev.section);
    await updateJourney(m=>{const seen=new Set(Array.isArray(m.sectionsSeen)?m.sectionsSeen:[]);seen.add(ev.section);
      m.sectionsSeen=[...seen].slice(-20);m.lastSection=ev.section;});
  } // top section
  if(type==='duration'){
    // Client sends visible-seconds deltas; session counted once for the average.
    const secs=Math.max(0,Math.min(3600,Math.round(Number(b.seconds)||0)));
    if(secs>0){
      await hincr('ehab:duration','totalSec',secs);
      await hincr('ehab:duration:day:'+day,'totalSec',secs);
      if(session&&session!=='unknown'&&await sadd('ehab:duration:sessions',session)){
        await hincr('ehab:duration','sessions');await hincr('ehab:duration:day:'+day,'sessions');
      }
      await updateJourney(m=>{m.staySec=(m.staySec||0)+secs;m.lastStayT=Date.now()});
    }
    return res.status(204).end(); // don't flood recent-events with duration pings
  }
  if(type==='scroll'){
    // Milestones 25/50/75/100 once per session (client-side), plus final max depth.
    const pct=Math.max(0,Math.min(100,Math.round(Number(b.pct)||0)));
    if(!b.final&&[25,50,75,100].includes(pct))await hincr('ehab:scroll',String(pct));
    if(pct===100&&visitor&&visitor!=='unknown')await sadd('ehab:visitors:bottom',visitor); // reached bottom, unique
    if(pct===100&&!b.final)await pushRecent({...ev,label:'وصل لآخر الصفحة'}); // for digest/recent only, no extra counter
    if(b.final&&session&&session!=='unknown'&&await sadd('ehab:scroll:sessions',session)){
      await hincr('ehab:scroll','sessions');await hincr('ehab:scroll','maxTotal',pct);
    }
    if(pct>0)await updateJourney(m=>{if(pct>(m.maxScroll||0))m.maxScroll=pct;m.lastScroll=pct});
    return res.status(204).end();
  }
  if(type==='exit'){
    if(visitor&&visitor!=='unknown')await hdel('ehab:live',visitor);
    // Bounce = left in under 10 visible seconds with no click and barely any scroll
    if(session&&session!=='unknown'&&await sadd('ehab:exit:sessions',session)){
      await hincr('ehab:exit','total');
      const secs=Number(b.seconds)||0;
      if(secs<10&&!b.interacted)await hincr('ehab:exit','bounce');
      await updateJourney(m=>{m.lastSessionSec=Math.max(0,Math.min(86400,Math.round(secs)));
        m.journeySessions=(m.journeySessions||0)+1});
    }
    return res.status(204).end();
  }
  if(type==='pageview'||type==='click'||type==='section')await touchLive(type==='section'?ev.section:b.section);
  await pushRecent(ev);
  res.status(204).end();
 }catch(e){res.status(500).json({error:'storage unavailable',persistent})}
}
