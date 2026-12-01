
'use strict';
const $ = id => document.getElementById(id);
const DATA = window.COSMIC_CATALOG;
const BODIES = DATA.planets;
const mobileObservations = matchMedia('(max-width:760px)');
const SKY = {page:mobileObservations.matches?'observations':'home', body:3, host:3, viewer:false, sheets:[]};
let route = {...SKY}, moonQuery='', stationQuery='', currentPhoto=null;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const safe = str => String(str??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d=6)=>Number(n).toLocaleString('en-US',{maximumFractionDigits:d}).replace('-','−');
const pad=n=>String(n).padStart(2,'0');
const hkParts = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function hkDate(t){const v=Object.fromEntries(hkParts.formatToParts(t).map(p=>[p.type,p.value]));return v.year+'-'+v.month+'-'+v.day+' '+v.hour+':'+v.minute}
const keyify=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const local={
 get(k){try{return JSON.parse(localStorage.getItem('cosmic-weather.web.1.'+k))}catch{return null}},
 set(k,v){try{localStorage.setItem('cosmic-weather.web.1.'+k,JSON.stringify(v))}catch{/* A restricted browser can still use in-memory readings. */}}
};
const IC={
brand:'<circle cx="12" cy="12" r="6.1"/><ellipse cx="12" cy="12" rx="11.3" ry="3.5" transform="rotate(-32 12 12)"/><path d="M16.6 3v2.7M15.2 4.35h2.8"/>',
radar:'<circle cx="12" cy="12" r="8.7"/><path d="M12 12l6.3-6.3M12 6a6 6 0 1 0 6 6"/><circle cx="12" cy="12" r="1.3"/>',
orbit:'<ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="2"/><circle cx="19.8" cy="5.6" r="1.5" fill="currentColor"/>',
moons:'<path d="M14.8 6.6A7 7 0 1 0 18 17 7.7 7.7 0 0 1 14.8 6.6Z"/><circle cx="19" cy="5" r="2"/>',
expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
collapse:'<path d="M9 4v5H4m11-5v5h5m0 6h-5v5M9 20v-5H4"/>',
box:'<path d="m12 2.8 8.5 4.7v9L12 21.2l-8.5-4.7v-9L12 2.8Zm0 9.6 8.2-4.6m-8.2 4.6L3.8 7.8M12 12.4v8.3"/>',
ne:'<path d="M6 18 18 6M7 6h11v11"/>',left:'<path d="m14.5 5-7 7 7 7"/>',right:'<path d="m9.5 5 7 7-7 7"/>',
grip:'<g fill="currentColor" stroke="none"><circle cx="8" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="8" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="8" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></g>',
list:'<rect x="3" y="4" width="5" height="5" rx="1"/><rect x="3" y="14" width="5" height="5" rx="1"/><path d="M12 6.5h9m-9 10h9"/>',
book:'<path d="M12 6C8 3.5 4 4.1 2.8 4.7v13c2-.9 6.1-1.3 9.2 1.3 3.1-2.6 7.2-2.2 9.2-1.3v-13c-1.2-.6-5.2-1.2-9.2 1.3Zm0 .2v12"/>',
weather:'<path d="M7 18.6h10.9a3.8 3.8 0 0 0 0-7.6 5.6 5.6 0 0 0-10.7 1 3.3 3.3 0 1 0-.2 6.6Z"/><path d="M4.4 8.6A3.7 3.7 0 0 1 10 5.2M2 4.7l1 .7M6.7 2v1.4M11.7 2.7l-.7 1.2"/>',
air:'<circle cx="6" cy="14" r="2.8"/><circle cx="16" cy="6" r="2.8"/><circle cx="18" cy="18" r="2.8"/><path d="m8.2 12 5.5-4M8.6 15l6.5 2.2M16.5 8.8l1 6.5"/>',
temp:'<path d="M9 14.8V6a3 3 0 0 1 6 0v8.8a4.5 4.5 0 1 1-6 0Z"/><path d="M12 8v9"/><circle cx="12" cy="18" r="1.1" fill="currentColor"/>',
wind:'<path d="M3 9h11a3.3 3.3 0 1 0-3.3-3.3M2.5 13h16a2.8 2.8 0 1 0-2.8-2.8M5 17h7a2.8 2.8 0 1 1-2.8 2.8"/>',
gauge:'<path d="M4.5 18.8a9.3 9.3 0 1 1 15 0H4.5Z"/><path d="m12 14 5-5M4 13h2M7 6.8l1.3 1.4M12 4.8v1.9"/><circle cx="12" cy="14" r="1.2"/>',
mission:'<path d="m9.5 8.3 6.3 6.3-4.1 4.2-6.4-6.4 4.2-4.1Zm2 2L15 7m-1.4-4.2a5.4 5.4 0 0 0 7.5 7.6l-7.5-7.6ZM5.6 15.4l-3 3 3 3 3-3"/>',
search:'<circle cx="10.3" cy="10.3" r="6.2"/><path d="m15.2 15.2 5 5"/>',
refresh:'<path d="M20.1 10a8.3 8.3 0 1 0-.9 6.3M20.3 4.6v5.8h-5.7"/>',
drop:'<path d="M12 2.5c-1.9 4.2-6.7 8.4-6.7 12.6a6.7 6.7 0 0 0 13.4 0c0-4.2-4.8-8.4-6.7-12.6Z"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M7.5 3v4.5m9-4.5v4.5M3 10h18"/>',
sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3m15 0h3M4.6 4.6l2 2m10.8 10.8 2 2m0-14.8-2 2m-10.8 10.8-2 2"/>',
wave:'<path d="M2 13h4l3-8 5 14 3.4-9 1.3 3H22"/>',
close:'<path d="m6 6 12 12M18 6 6 18"/>',pause:'<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="3.2"/>',play:'<path d="m8.5 5 10.3 7-10.3 7V5Z" fill="currentColor" stroke-width="1"/>',
plus:'<path d="M4.5 12h15M12 4.5v15"/>',minus:'<path d="M4.5 12h15"/>',reset:'<path d="M4 4v5h5M4.4 9a8 8 0 1 1 .5 7"/>',check:'<path d="m4.5 12 4.5 4.5 10.5-11"/>',
chevron:'<path d="m5 9 7 7 7-7"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 10.8v6.2M12 7h.1"/>',pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>'
};
const icon=n=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(IC[n]||IC.info)+'</svg>';
function fillIcons(root=document){root.querySelectorAll('[data-icon]').forEach(e=>{e.innerHTML=icon(e.dataset.icon)})}
// Asset URLs are content-versioned, independently cached and fetched only when used.
const ASSETS=window.COSMIC_ASSETS;
const whenAsset=()=>Promise.resolve();
function moonPhotoSrc(id){return ' loading="lazy" src="'+asset('moon-'+id)+'"'}
async function assetBlob(key){
 const response=await fetch(asset(key));
 if(!response.ok)throw Error('Image unavailable: '+key);
 return response.blob();
}
function asset(key){return ASSETS[key]||''}
function releaseAsset(key){/* HTTP cache owns external image bytes. */}
const portrait=(p,cls='')=>'<img alt="" class="'+cls+'" width="48" height="48" draggable="false" src="'+asset('portrait-'+p.id)+'">';
const unit=(v,u)=>safe(v)+'<span class="unit">'+safe(u)+'</span>';
function external(title,url){
 try{const u=new URL(url);if(u.protocol!=='https:')return ''}catch{return ''}
 return '<a class="source-link" href="'+safe(url)+'" target="_blank" rel="noopener noreferrer">'+safe(title)+icon('ne')+'</a>';
}
const reflink=key=>DATA.refs[key]?external(...DATA.refs[key]):'';
const note=t=>'<p class="note">'+safe(t)+'</p>';
const facts=rows=>'<dl class="factrows">'+rows.filter(a=>a&&a.length&&a[1]!=null&&a[1]!=='').map(([k,v])=>'<div><dt>'+safe(k)+'</dt><dd>'+safe(v)+'</dd></div>').join('')+'</dl>';
function card(title,sym,body,opts={}){
 return '<article class="card '+(opts.cls||'')+'"'+(opts.id?' id="'+opts.id+'"':'')+'><div class="card-head"><div class="card-lead"><span class="icbox">'+icon(sym)+'</span><div><h3>'+safe(title)+'</h3>'+(opts.sub?'<div class="sub">'+safe(opts.sub)+'</div>':'')+'</div></div>'+(opts.action||'')+'</div>'+body+'</article>';
}
const button=(action,label,sym,cls='action',extra='')=>'<button class="'+cls+'" data-act="'+action+'" '+extra+'>'+(sym?icon(sym):'')+safe(label)+'</button>';
const moonsOf=host=>DATA.moons[BODIES[host]?.id]||[];
const moonTitle=m=>m.zh||m.name||m.designation;
const moonKey=(m)=>keyify([m.zh,m.name,m.designation,m.number,m.id].join(' '));
const MOON_INDEX=new Map(Object.values(DATA.moons).flat().map(m=>[m.id,m]));
let noticeTimer=0;
function notice(msg){$('notice').textContent=msg;$('notice').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,3400)}
function setClock(){const val=hkDate(Date.now());$('hkt').textContent=val.slice(-5);$('hkt').dateTime=new Date().toISOString();$('hkt').title='香港時間 '+val}
fillIcons();

// Parse the official formats before committing a response. Each channel has its own data, timestamp and cancellation.
const hkURL='https://data.weather.gov.hk/weatherAPI/';
const swpc='https://services.swpc.noaa.gov/';
const WX=window.COSMIC_WEATHER;
const HK_FEEDS=['temp','rh','forecast','current','localWeather','warnings','warningDetails'];
const FEEDS={
 temp:[hkURL+'hko_data/regional-weather/latest_1min_temperature.csv','temperature'],
 rh:[hkURL+'hko_data/regional-weather/latest_1min_humidity.csv','humidity'],
 forecast:[hkURL+'opendata/weather.php?dataType=fnd&lang=tc','hko-forecast'],
 current:[hkURL+'opendata/weather.php?dataType=rhrread&lang=tc',null],
 localWeather:[hkURL+'opendata/weather.php?dataType=flw&lang=tc',null],
 warnings:[hkURL+'opendata/weather.php?dataType=warnsum&lang=tc',null],
 warningDetails:[hkURL+'opendata/weather.php?dataType=warningInfo&lang=tc',null],
 flares:[swpc+'json/goes/primary/xray-flares-7-day.json','flares'],
 kp:[swpc+'products/noaa-planetary-k-index.json','kp'],
 rover:['https://mars.nasa.gov/rss/api/?feed=weather&category=msl&feedtype=json&ver=1.0',null]
};
const observations={};
let selectedStation=local.get('station');
const stationNames=new Map(DATA.stations.map(s=>[s[0],s]));
const stationInfo=id=>stationNames.get(id)||[id,id,''];
const strictNumber=value=>{
 if((typeof value!=='string'&&typeof value!=='number')||String(value).trim()==='')return null;
 const n=Number(value);return Number.isFinite(n)?n:null;
};
function date8(s){
 if(!/^\d{8}$/.test(s))return null;
 const iso=s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6,8),t=Date.parse(iso+'T12:00:00Z');
 return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===iso?iso:null;
}
function utc(s){if(typeof s!=='string'||!s)return null;let v=s.replace(' ','T');if(!/(Z|[+-]\d\d:\d\d)$/i.test(v))v+='Z';const t=Date.parse(v);return Number.isFinite(t)?t:null}
function parseFeed(key,raw){
 if(key==='temp'||key==='rh'){
  const lines=raw.replace(/^\uFEFF/,'').trim().split(/\r?\n/);const header=lines.shift()||'';
  if(!header.includes(key==='temp'?'Air Temperature':'Relative Humidity'))throw Error('CSV 欄位不符');
  const records=Object.create(null);
  for(const line of lines){
   const row=line.split(',').map(s=>s.trim().replace(/^"|"$/g,''));
   const [stamp,name,reading]=row, value=strictNumber(reading);if(row.length!==3||!name||name==='__proto__'||!/^\d{12}$/.test(stamp)||value===null)continue;
   if(key==='rh'?value<0||value>100:value< -90||value>65)continue;
   const day=date8(stamp.slice(0,8));if(!day||+stamp.slice(8,10)>23||+stamp.slice(10)>59)continue;
   const at=Date.parse(day+'T'+stamp.slice(8,10)+':'+stamp.slice(10)+':00+08:00');
   if(!records[name]||records[name].at<=at)records[name]={value,at};
  }
  if(!Object.keys(records).length)throw Error('沒有有效站點');
  return records;
 }
 const data=JSON.parse(raw);
 if(key==='warnings'){
  if(!data||typeof data!=='object'||Array.isArray(data))throw Error('警告資料格式不符');
  const items=[];
  for(const [group,r] of Object.entries(data)){
   if(!/^W[A-Z0-9]+$/.test(group)||!r||typeof r!=='object'||typeof r.code!=='string'||typeof r.name!=='string'||!r.name.trim()||!r.actionCode||utc(r.updateTime)===null)throw Error('警告資料不完整');
   if(r.actionCode==='CANCEL'||r.code==='CANCEL')continue;
   if(!/^[A-Z0-9]+$/.test(r.code))throw Error('警告代碼不符');
   items.push({group,code:r.code,name:r.name,type:r.type||'',issued:utc(r.issueTime),updated:utc(r.updateTime),expires:utc(r.expireTime)});
  }
  return items;
 }
 if(key==='warningDetails'){
  if(!data||typeof data!=='object'||Array.isArray(data)||(data.details!==undefined&&!Array.isArray(data.details)))throw Error('警告詳情格式不符');
  if(!data.details&&Object.keys(data).length)throw Error('警告詳情不完整');
  return (data.details||[]).map(r=>{
   if(!r||typeof r.warningStatementCode!=='string'||!Array.isArray(r.contents)||!r.contents.every(s=>typeof s==='string')||utc(r.updateTime)===null)throw Error('警告詳情不完整');
   return {group:r.warningStatementCode,code:r.subtype||r.warningStatementCode,contents:r.contents,updated:utc(r.updateTime)};
  });
 }
 if(key==='current'){
  const at=utc(data.updateTime),codes=(Array.isArray(data.icon)?data.icon:[]).map(strictNumber).filter(n=>Number.isInteger(n)&&WX.conditions[n]);
  if(at===null||!codes.length)throw Error('現時天氣資料不完整');
  return {at,iconAt:utc(data.iconUpdateTime)||at,codes};
 }
 if(key==='localWeather'){
  const at=utc(data.updateTime);if(at===null||typeof data.forecastDesc!=='string'||!data.forecastDesc.trim())throw Error('本港天氣預測不完整');
  return {at,period:data.forecastPeriod||'本港天氣預測',description:data.forecastDesc,outlook:data.outlook||'',situation:data.generalSituation||''};
 }
 if(key==='forecast'){
  const at=utc(data.updateTime);if(at===null||!Array.isArray(data.weatherForecast))throw Error('預報資料不完整');
  const records=new Map();
  for(const r of data.weatherForecast){if(!r||typeof r!=='object')continue;
   const date=date8(String(r.forecastDate||''));if(!date||typeof r.forecastWeather!=='string'||!r.forecastWeather.trim())continue;
   const read=(s,u)=>r[s]?.unit===u?strictNumber(r[s].value):null;
   if(!records.has(date)) records.set(date,{date,weather:r.forecastWeather,wind:r.forecastWind||'',icon:strictNumber(r.ForecastIcon),low:read('forecastMintemp','C'),high:read('forecastMaxtemp','C'),rhLow:read('forecastMinrh','percent'),rhHigh:read('forecastMaxrh','percent'),psr:r.PSR||''});
  }
  if(!records.size)throw Error('沒有有效預報');
  return {at,days:[...records.values()].sort((a,b)=>a.date.localeCompare(b.date))};
 }
 if(key==='flares'){
  if(!Array.isArray(data))throw Error('耀斑資料不完整');
  const records=new Map();
  for(const r of data){if(!r||typeof r!=='object')continue;const start=utc(r.begin_time);if(start===null||records.has(start))continue;
   const peak=utc(r.max_time),end=utc(r.end_time);
   records.set(start,{start,peak:peak!==null&&peak>=start?peak:null,end:end!==null&&end>=Math.max(start,peak||0)?end:null,cls:/^[ABCMX]\d+(\.\d+)?$/.test(r.max_class)?r.max_class:null,sat:/^\d+$/.test(r.satellite)?r.satellite:null});
  }
  if(data.length&&!records.size)throw Error('沒有有效耀斑資料');
  return [...records.values()].sort((a,b)=>b.start-a.start).slice(0,3);
 }
 if(key==='kp'){
  if(!Array.isArray(data))throw Error('Kp 格式不符');
  const head=Array.isArray(data[0])?data[0].map(x=>String(x).toLowerCase()):[];
  const read=(r,k)=>Array.isArray(r)?r[head.indexOf(k.toLowerCase())]:r[k]??r[k.toLowerCase()];
  const values=data.filter(r=>r&&typeof r==='object').map(r=>({at:utc(read(r,'time_tag')),kp:strictNumber(read(r,'Kp'))})).filter(r=>r.at!==null&&r.kp!==null&&r.kp>=0&&r.kp<=9).sort((a,b)=>b.at-a.at);
  if(!values.length)throw Error('沒有有效地磁指數');return values;
 }
 if(!Array.isArray(data.soles))throw Error('缺少火星日紀錄');
 const valid=[];
 for(const r of data.soles){if(!r||typeof r!=='object')continue;
  const sol=strictNumber(r.sol),date=r.terrestrial_date;
  if(!Number.isInteger(sol)||sol<0||typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!date8(date.replaceAll('-','')))continue;
  const air=v=>{const n=strictNumber(v);return n!==null&&n>=-273.15?n:null};
  const low=air(r.min_temp),high=air(r.max_temp),pressure=strictNumber(r.pressure),pa=pressure!==null&&pressure>0?pressure:null;
  if((low===null&&high===null&&pa===null)||(low!==null&&high!==null&&low>high))continue;
  valid.push({sol,date,low,high,pa});
 }
 if(!valid.length)throw Error('沒有有效火星日');return valid.sort((a,b)=>b.sol-a.sol)[0];
}
function initFeeds(){
 for(const [key,[,seed]] of Object.entries(FEEDS)){
  let value=seed?parseFeed(key,DATA.feeds[seed]):null,at=null;
  const old=local.get(key);
  if(old?.raw){try{const saved=parseFeed(key,old.raw);
   const stamp=v=>!v?0:key==='temp'||key==='rh'?Math.max(...Object.values(v).map(r=>r.at)):['forecast','current','localWeather'].includes(key)?v.at:['warnings','warningDetails'].includes(key)?old.at||0:key==='kp'?v[0]?.at||0:key==='flares'?v[0]?.start||0:v.sol;
   if(stamp(saved)>=stamp(value)||key==='flares'&&!saved.length){value=saved;at=old.at}
  }catch{/* Corrupted storage falls back to the dated bundle. */}}
  observations[key]={value,at,failed:false,controller:null,base:at?'cache':'seed'};
 }
}
function storeFeed(key,raw,via='online'){
 let value=parseFeed(key,raw);const f=observations[key];
 if((key==='temp'||key==='rh')&&f.value){
  const latest=v=>Math.max(...Object.values(v).map(s=>s.at));
  if(latest(value)<latest(f.value))throw Error('較早的觀測');
 }
 if(['forecast','current','localWeather'].includes(key)&&f.value&&value.at<f.value.at)throw Error('較早的預報');
 if(key==='rover'&&f.value){
  const prev=f.value;if(value.sol<prev.sol)return;
  if(value.sol===prev.sol&&value.date===prev.date){
   value={...value,low:value.low??prev.low,high:value.high??prev.high,pa:value.pa??prev.pa};
   if(value.low!==null&&value.high!==null&&value.low>value.high)throw Error('高低溫不一致');
  }
 }
 if(key==='rover')raw=JSON.stringify({soles:[{sol:value.sol,terrestrial_date:value.date,min_temp:value.low,max_temp:value.high,pressure:value.pa}]});
 f.value=value;f.at=Date.now();f.base=via;f.failed=false;local.set(key,{raw,at:f.at});
}
let feedRedraw=0;
function feedChanged(){
 if(feedRedraw)return;
 feedRedraw=requestAnimationFrame(()=>{feedRedraw=0;if(route.page==='home'||route.page==='observations')updateFeedCards();const top=route.sheets.at(-1);
 if(top==='forecast'||top==='station'||/^(day|warning|currentWeather)(:|$)/.test(top||''))refreshFeedSheet(top)});
}
// Dedicated read-only relay; only public HKO feeds are available at this endpoint.
const WEATHER_RELAY='https://script.google.com/macros/s/AKfycbyZYLUjL_qdY5wD4ckLffHPkeDTUxI2Uq3X4dx3PnsJTAcPs5nF9Zxhbo0W8w2fpzTh/exec';
function feedSources(key){
 const direct={url:FEEDS[key][0],relay:false,timeout:12000};
 const relay={url:WEATHER_RELAY+'?feed='+encodeURIComponent(key),relay:true,timeout:20000};
 // CSV endpoints do not grant browser CORS access. Retry the relay once for transient failures.
 return key==='temp'||key==='rh'?[relay,relay]:key==='forecast'?[direct,relay]:[direct];
}
async function readFeedSource(key,source,signal){
 const attempt=new AbortController();
 const cancel=()=>attempt.abort(signal.reason);
 if(signal.aborted)cancel();else signal.addEventListener('abort',cancel,{once:true});
 const timer=setTimeout(()=>attempt.abort('timeout'),source.timeout);
 try{
  const response=await fetch(source.url,{signal:attempt.signal,mode:'cors',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'follow'});
  if(!response.ok)throw Error('HTTP '+response.status);
  const text=await response.text();
  if(attempt.signal.aborted)throw Error('連線逾時');
  if(!source.relay)return text;
  let payload;try{payload=JSON.parse(text)}catch{throw Error('中轉服務回應格式不符')}
  if(payload.ok!==true||payload.feed!==key||typeof payload.raw!=='string')throw Error('官方資料暫時無法取得');
  return payload.raw;
 }catch(error){
  if(attempt.signal.aborted&&!signal.aborted)throw Error('連線逾時');
  throw error;
 }finally{clearTimeout(timer);signal.removeEventListener('abort',cancel)}
}
async function refreshFeed(key){
 const f=observations[key];if(f.controller||document.hidden)return;
 const ctrl=new AbortController();f.controller=ctrl;f.failed=false;f.error='';feedChanged();
 try{
  const sources=feedSources(key);
  for(const [index,source] of sources.entries()){
   try{
    const raw=await readFeedSource(key,source,ctrl.signal);
    if(document.hidden||f.controller!==ctrl||ctrl.signal.aborted)return;
    storeFeed(key,raw);break;
   }catch(error){if(index===sources.length-1||ctrl.signal.aborted||document.hidden)throw error}
  }
 }catch(error){
  if(f.controller===ctrl&&!document.hidden&&!ctrl.signal.aborted){
   f.failed=true;f.error=error.message==='Failed to fetch'?'連線失敗':String(error.message||'連線失敗');
  }
 }finally{if(f.controller===ctrl){f.controller=null;feedChanged()}}
}
const refreshHK=()=>Promise.all(HK_FEEDS.map(refreshFeed));
const refreshSun=()=>Promise.all(['flares','kp'].map(refreshFeed));
function cancelFeeds(){for(const f of Object.values(observations)){const c=f.controller;if(c){f.controller=null;c.abort()}}}
function statusText(keys){
 const entries=keys.map(k=>observations[k]);
 if(entries.some(f=>f.controller))return '正在查詢官方資料…';
 const failed=entries.filter(f=>f.failed).length;
 if(failed===entries.length&&entries.every(f=>!f.value))return '未能連接資料來源，暫無已儲存紀錄。';
 if(failed){const names={temp:'氣溫',rh:'濕度',forecast:'預報',current:'現時天氣',localWeather:'本港預測',warnings:'天氣警告',warningDetails:'警告詳情',kp:'Kp',flares:'耀斑',rover:'火星測站'};return keys.filter(k=>observations[k].failed).map(k=>names[k]+(observations[k].error?'（'+observations[k].error+'）':'')).join('、')+'未能更新，保留上次紀錄；請查看資料時間並重試。'}
 if(entries.every(f=>f.base==='seed'))return entries.some(f=>f.value)?'隨附歷史紀錄':'尚未查詢';
 const at=Math.max(...entries.map(f=>f.at||0));return '最近取得 '+hkDate(at)+' HKT';
}
const availableStations=()=>[...new Set([...Object.keys(observations.temp.value),...Object.keys(observations.rh.value)])];
function feedButton(keys,act,title='更新'){const busy=keys.some(k=>observations[k].controller);return button(act,busy?'更新中':title,'refresh','smallbtn refresh',busy?'disabled':'')}
function importLink(keys){return keys.some(k=>observations[k].failed)?button('feedFiles','載入官方資料檔','book','textbtn','data-keys="'+keys.join(',')+'"'):''}
initFeeds();

// The scene is drawn to one texture. The optical pass samples that exact texture in CSS-pixel coordinates.
const stage=$('stage'), lens=$('lens');
const TAU=Math.PI*2, rad=Math.PI/180;
const offscreen=()=>document.createElement('canvas');
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function quatMul(a,b){return [
 a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],
 a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]]}
function turn(ax,ay,az,a){const s=Math.sin(a/2);return [ax*s,ay*s,az*s,Math.cos(a/2)]}
function matInverseQ(q){const n=Math.hypot(...q)||1,x=-q[0]/n,y=-q[1]/n,z=-q[2]/n,w=q[3]/n;
 return [1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)];}
const identity=()=>[0,0,0,1];
const demoBodies=[[1.35,0,0,0],[.30,3,.048,.8],[.42,4.4,.036,2.5],[.45,5.9,.0285,4.6],[.35,7.4,.023,5.6],[.92,9.5,.017,3.4],[.76,12,.013,1.8],[.61,14.8,.010,.25],[.60,17.8,.008,4.15]];
const scene={w:0,h:0,active:true,visible:true,viewer:false,system:false,idx:3,focus:3,playing:!motion.matches,zoom:1,systemZoom:1,orient:identity(),az:.3,el:.72,time:0,frame:0,last:0,dirty:true,poses:[],blend:null,labels:[],dragging:false};
const glass={dx:0,dy:0,x:0,y:0,w:0,h:0,shear:0,velocity:0,held:null,px:0,py:0,hover:0};
let travel=0;
let skyArt=null,bgCanvas=offscreen(),gpu=null,soft=null,bgDirty=true,screenCanvas=$('space'),lastHD='',bookmarkedFocus=null;
const images=new Map(),pending=new Map();
function loadImage(key){if(images.has(key))return Promise.resolve(images.get(key));if(pending.has(key))return pending.get(key);
 const work=whenAsset(key).then(async()=>{
  if(key.startsWith('hd-')&&key!==lastHD)throw Error('superseded');
  if(key.startsWith('hd-')&&typeof createImageBitmap==='function'&&gpu){
   const width=[2560,8192,4096,8192,8192,4096,4096,2048,2048][BODIES.findIndex(p=>key==='hd-'+p.id)];
   const target=Math.min(width,gpu.limit),opts={resizeWidth:target,resizeHeight:target/2,resizeQuality:'high',premultiplyAlpha:'none'};
   try{return await createImageBitmap(await assetBlob(key),opts)}catch{/* Fall back to standard WebP decoding. */}
  }
  return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error(key));im.src=asset(key)});
 }).then(im=>{images.set(key,im);return im}).finally(()=>pending.delete(key));
 pending.set(key,work);return work;}
function requestMap(key){if(images.has(key)||pending.has(key))return;loadImage(key).then(()=>{if(!key.startsWith('hd-')||key===lastHD)invalidateScene();else forgetHD(key)}).catch(()=>{})}
function forgetHD(key){if(key===lastHD)return;gpu?.drop(key);images.get(key)?.close?.();images.delete(key);releaseAsset(key)}
function mapKey(i){const id=BODIES[i].id,low='lo-'+id,mid='mid-'+id,hd='hd-'+id;
 requestMap(low);
 if(!scene.system&&i===(scene.viewer?scene.focus:scene.idx)){
  requestMap(mid);
  if(scene.viewer&&scene.zoom>=1.3&&gpu&&gpu.limit>2048){
   if(lastHD!==hd){const old=lastHD;lastHD=hd;if(old)forgetHD(old)}
   requestMap(hd);if(images.has(hd))return hd;
  }
  if(images.has(mid))return mid;
 }
 return low;
}
function heroPose(){
 const w=scene.w,h=scene.h,small=innerWidth<=600&&!(innerWidth>innerHeight&&innerHeight<441);
 const x=small?w*.722:w*(w<720?.737:.721),y=small?h*.326:h*.484;
 const r=small?Math.min(w*.245,h*.249):Math.min(w*.211,h*.395);
 const idx=scene.idx;
 let scale=idx===6?.79:idx===5?1.12:idx===0?1.05:1;
 return {i:idx,x:x+travel*29,y,r:r*scale*(1-Math.abs(travel)*.07),z:0};
}
function focusPose(){const h=scene.h,w=scene.w;const availableH=h-(h<480?100:164);
 const base=Math.min(w*.38,Math.max(69,availableH*.43));return {i:scene.focus,x:w*.5,y:(h-(h<480?12:20))*.5,r:base*scene.zoom*(scene.focus===6?.69:1),z:0}}
function projectionSystem(){
 const w=scene.w,h=scene.h,top=h<450?44:60,bottom=h<450?83:w<640?147:117;
 const height=Math.max(72,h-top-bottom),cx=w*.5,cy=top+height*.5;
 const c=Math.cos(scene.az),s=Math.sin(scene.az),ce=Math.cos(scene.el),se=Math.sin(scene.el);
 const k=Math.min(w*.432,height*.445/(.28+.76*Math.abs(se)))/18.6*scene.systemZoom;
 function project(x,y,z){const side=c*x-s*z,front=s*x+c*z,depth=ce*front+se*y;
  const pers=1/(1-depth/75);return{x:cx+side*k*pers,y:cy+(front*se-y*ce)*k*pers,z:depth,scale:k*pers}}
 return {project,cx,cy};
}
let paths=[];
function systemPoses(){
 const {project}=projectionSystem();const pts=[];paths=[];
 for(let i=0;i<9;i++){
  const [radius,axis,speed,init]=demoBodies[i];const inc=i===1?.07:.018,a=init+scene.time*speed;
  const position=an=>project(Math.cos(an)*axis,Math.sin(an)*axis*Math.sin(inc),Math.sin(an)*axis*Math.cos(inc));
  const pt=position(a);pts.push({i,x:pt.x,y:pt.y,r:Math.max(i===0?4.5:2.2,radius*pt.scale),z:pt.z});
  if(i)paths.push(Array.from({length:81},(_,j)=>position(j*TAU/80)));
 }
 return pts.sort((a,b)=>a.z-b.z);
}
function setLensPosition(){
 const w=scene.w,h=scene.h;if(!w||scene.viewer)return;
 const lw=lens.offsetWidth,lh=lens.offsetHeight,small=innerWidth<=600&&!(innerWidth>innerHeight&&innerHeight<441),edge=small?8:16;
 const x=small?w*.91-lw:w*.884-lw*.72,y=small?h*.556-lh*.52:h*.75-lh*.47;
 glass.w=lw;glass.h=lh;glass.x=clamp(x+glass.dx,edge,Math.max(edge,w-lw-edge));glass.y=clamp(y+glass.dy,edge,Math.max(edge,h-lh-edge));
 glass.dx=glass.x-x;glass.dy=glass.y-y;
 lens.style.setProperty('--lens-x',glass.x.toFixed(2)+'px');lens.style.setProperty('--lens-y',glass.y.toFixed(2)+'px');
 lens.style.transform='skewX('+glass.shear.toFixed(5)+'rad)';
}
function drawBackdrop(){
 const W=scene.w,H=scene.h,scale=Math.min(devicePixelRatio||1,1.55);
 bgCanvas.width=Math.max(2,Math.round(W*scale));bgCanvas.height=Math.max(2,Math.round(H*scale));
 const c=bgCanvas.getContext('2d');c.setTransform(scale,0,0,scale,0,0);c.fillStyle='#0c1520';c.fillRect(0,0,W,H);
 if(skyArt){const cover=Math.max(W/skyArt.width,H/skyArt.height);c.drawImage(skyArt,(W-skyArt.width*cover)*.5,(H-skyArt.height*cover)*.5,skyArt.width*cover,skyArt.height*cover)}
 if(!scene.viewer){
  const {x,y,r}=heroPose();
  const fog=c.createRadialGradient(x-r*.36,y-r*.3,r*.4,x,y,r*1.85);fog.addColorStop(0,'#77cdd222');fog.addColorStop(1,'#3c8da000');c.fillStyle=fog;c.fillRect(0,0,W,H);
  c.save();c.translate(x,y);c.rotate(-.31);
  for(const [rx,ry,color,dashed] of [[2.72,.87,'#8eb9c74b',false],[2.82,.91,'#92c3c434',true],[1.70,1.23,'#8ea1aa29',false]]){
   c.beginPath();c.strokeStyle=color;c.lineWidth=.8;c.setLineDash(dashed?[2,8]:[]);c.ellipse(0,0,r*rx,r*ry,0,0,TAU);c.stroke();
  }
  c.setLineDash([]);c.restore();
  c.strokeStyle='#9ab9c95e';c.lineWidth=.85;
  for(const [nx,ny] of [[.54,.19],[.925,.26],[.59,.87],[.43,.66]]){const cx=W*nx,cy=H*ny;c.beginPath();c.moveTo(cx-3,cy);c.lineTo(cx+3,cy);c.moveTo(cx,cy-3);c.lineTo(cx,cy+3);c.stroke()}
  const horiz=c.createLinearGradient(0,0,W*.59,0);horiz.addColorStop(0,'#08111bd1');horiz.addColorStop(.52,'#0b131c80');horiz.addColorStop(1,'#0b132000');c.fillStyle=horiz;c.fillRect(0,0,W,H);
 }
 gpu?.upload('backdrop',bgCanvas,true);bgDirty=false;
}
const vertShader=`attribute vec2 a;uniform vec2 uRes;uniform vec4 rect;varying vec2 uv;
void main(){uv=a;vec2 p=(rect.xy+a*rect.zw)/uRes;gl_Position=vec4(2.*p.x-1.,1.-2.*p.y,0.,1.);}`;
const bgShader=`precision highp float;varying vec2 uv;uniform sampler2D tex;void main(){gl_FragColor=texture2D(tex,uv);}`;
const bodyShader=`precision highp float;
varying vec2 uv;uniform sampler2D tex,ringMap;uniform mat3 invPose;uniform float extent,phase,kind,dist,lightAmp;uniform vec3 glow,lightDir;
void main(){
 vec2 p=(uv*2.-1.)*vec2(extent,-extent);float q=dot(p,p),l=sqrt(q);float solar=1.-step(.5,abs(kind));
 vec3 origin=vec3(0.,0.,dist),ray=normalize(vec3(p/sqrt(dist*dist-1.),-1.));float od=dot(origin,ray),b=od*od-dot(origin,origin)+1.;
 vec4 body=vec4(0.);float bodyT=10000.;
 if(b>=0.){bodyT=-od-sqrt(max(0.,b));vec3 n=normalize(origin+bodyT*ray);vec3 loc=invPose*n;
  vec2 mapUV=vec2(fract(atan(loc.x,loc.z)/6.2831853+phase),acos(clamp(loc.y,-1.,1.))/3.14159265);
  vec3 col=texture2D(tex,mapUV).rgb;float diffuse=max(0.,dot(n,lightDir));
  float rim=pow(clamp(1.-max(0.,dot(n,-ray)),0.,1.),3.5);
  float limb=clamp(dot(n,normalize(lightDir+vec3(.0,.0,.24)))*.85+.25,0.,1.);
  vec3 lit=col*(.18+(.72+.22*lightAmp)*sqrt(diffuse))+glow*rim*(.14+.62*limb);
  body=vec4(mix(lit,col*(1.03+.10*diffuse),solar),1.);
 }else if(l<1.18){float air=exp(-(l-1.)*(solar>.5?20.:53.));float side=clamp(.42+dot(normalize(vec3(p,.01)),lightDir)*.56,.06,1.);
  body=vec4(glow,air*mix(side*.63,.54,solar));
 }
 if(kind>5.5&&kind<6.5){
  vec3 ro=invPose*origin,rd=invPose*ray;
  if(abs(rd.y)>.0005){float rt=-ro.y/rd.y;vec3 pp=ro+rt*rd;float rr=length(pp.xz);
   if(rt>0.&&rt<bodyT&&rr>1.18&&rr<2.27){vec4 ring=texture2D(ringMap,vec2((rr-1.18)/1.09,.5));ring.rgb*=.95;
    float alpha=ring.a+body.a*(1.-ring.a);
    body=vec4((ring.rgb*ring.a+body.rgb*body.a*(1.-ring.a))/max(.0001,alpha),alpha);
   }
  }
 }
 if(body.a<.001)discard;gl_FragColor=body;
}`;
const lensShader=`precision highp float;varying vec2 uv;uniform sampler2D tex;uniform vec2 uRes;uniform vec4 lensBox;uniform float radius,shear,hover;uniform vec2 pointer;
vec3 sceneAt(vec2 p){return texture2D(tex,clamp(vec2(p.x/uRes.x,1.-p.y/uRes.y),0.,1.)).rgb;}
void main(){
 vec2 px=uv*uRes;vec3 exterior=sceneAt(px);if(lensBox.z<1.){gl_FragColor=vec4(exterior,1.);return;}
 vec2 c=lensBox.xy+.5*lensBox.zw, p=px-c;
 p.x-=p.y*shear;vec2 q=abs(p)-.5*lensBox.zw+radius,m=max(q,0.);
 float sd=length(m)+min(max(q.x,q.y),0.)-radius;
 if(sd>1.){gl_FragColor=vec4(exterior,1.);return;}
 vec2 grad=length(m)>.0001?normalize(m)*sign(p):(q.x>q.y?vec2(sign(p.x),0.):vec2(0.,sign(p.y)));
 grad=normalize(vec2(grad.x,grad.y-grad.x*shear));float shoulder=smoothstep(-11.,-.45,sd);
 float ph=hover*exp(-length(px-pointer)/55.);
 float angle=shoulder*(1.08+.14*ph);vec3 normal=vec3(grad*sin(angle),cos(angle));
 vec3 ray=refract(vec3(0.,0.,-1.),normal,1./1.46);
 vec2 offset=(17.+4.*ph)*ray.xy/max(-ray.z,.15);
 vec3 trans=sceneAt(px+offset);vec3 reflected=sceneAt(px+grad*(24.+radius*.4));
 float fres=.028+.45*pow(1.-normal.z,1.4);
 vec3 lens=sqrt(mix(trans*trans,reflected*reflected,fres));
 float shin=pow(max(0.,dot(grad,normalize(vec2(-.68,-.74)))),4.)+.45*pow(max(0.,dot(grad,normalize(vec2(.7,.65)))),5.);
 lens=lens*vec3(.978,1.,1.012)+vec3(.016,.027,.036)+shoulder*vec3(.14,.18,.20)*shin;
 gl_FragColor=vec4(mix(exterior,lens,1.-smoothstep(-.7,.65,sd)),1.);
}`;
const lineVertex=`attribute vec2 a;uniform vec2 uRes;void main(){vec2 p=a/uRes;gl_Position=vec4(2.*p.x-1.,1.-2.*p.y,0.,1.);}`;
function makeGPU(canvas){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
 if(!gl)return null;
 const precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT);
 if(!precision||!precision.precision)return null;
 function program(v,f){
  const make=(type,src)=>{const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh};
  const vs=make(gl.VERTEX_SHADER,v),fs=make(gl.FRAGMENT_SHADER,f),prog=gl.createProgram();gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.linkProgram(prog);gl.deleteShader(vs);gl.deleteShader(fs);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
  const look=new Map();return {use(){gl.useProgram(prog)},a:gl.getAttribLocation(prog,'a'),u(n){if(!look.has(n))look.set(n,gl.getUniformLocation(prog,n));return look.get(n)}};
 }
 const back=program(vertShader,bgShader),body=program(vertShader,bodyShader),lensPass=program(vertShader,lensShader),line=program(lineVertex,'precision mediump float; void main(){gl_FragColor=vec4(.48,.69,.76,.34);}');
 const quad=gl.createBuffer(),lineBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
 const textures=new Map(),maxSize=gl.getParameter(gl.MAX_TEXTURE_SIZE);
 const budget=navigator.deviceMemory? (navigator.deviceMemory<=2?2048:navigator.deviceMemory<=4?4096:8192):4096;
 const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
 function setupTex(tex){gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
 function upload(k,img,replace=false){
  if(!replace&&textures.has(k))return textures.get(k);
  const tex=textures.get(k)||gl.createTexture();setupTex(tex);
  const cap=Math.min(maxSize,k.startsWith('hd-')?budget:maxSize);
  let src=img;
  if(img.width>cap||img.height>cap){const cc=offscreen(),s=Math.min(cap/img.width,cap/img.height);cc.width=Math.max(1,Math.round(img.width*s));cc.height=Math.max(1,Math.round(img.height*s));cc.getContext('2d').drawImage(img,0,0,cc.width,cc.height);src=cc}
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
  const pot=n=>(n&(n-1))===0;
  if(pot(src.width)&&pot(src.height)&&k!=='backdrop'&&k!=='rings'){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))}
  textures.set(k,tex);return tex;
 }
 function drop(k){if(textures.has(k)){gl.deleteTexture(textures.get(k));textures.delete(k)}}
 const fbo=gl.createFramebuffer(),target=gl.createTexture();let pw=0,ph=0;
 function ensureTarget(w,h){
  if(w===pw&&h===ph)return;pw=w;ph=h;canvas.width=w;canvas.height=h;
  setupTex(target);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,target,0);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('場景緩衝區未能建立');
 }
 function bind(unit,tex){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex)}
 function begin(prog,buffer=quad){prog.use();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(prog.a);gl.vertexAttribPointer(prog.a,2,gl.FLOAT,false,0,0);gl.uniform2f(prog.u('uRes'),scene.w,scene.h)}
 const rectangle=(pr,x,y,w,h)=>gl.uniform4f(pr.u('rect'),x,y,w,h);
 const color=i=>{const hex=BODIES[i].tint;return i===3?[.36,.68,1.]:[1,3,5].map(j=>parseInt(hex.slice(j,j+2),16)/255)};
 function render(poses){
  const dpr=Math.min(devicePixelRatio||1,scene.viewer?2:1.85,Math.sqrt(3700000/(scene.w*scene.h)),maxSize/scene.w,maxSize/scene.h);
  ensureTarget(Math.max(2,Math.round(scene.w*dpr)),Math.max(2,Math.round(scene.h*dpr)));
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,pw,ph);gl.disable(gl.BLEND);
  begin(back);rectangle(back,0,0,scene.w,scene.h);bind(0,textures.get('backdrop'));gl.uniform1i(back.u('tex'),0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  if(scene.system&&paths.length){begin(line,lineBuffer);for(const path of paths){gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(path.flatMap(p=>[p.x,p.y])),gl.DYNAMIC_DRAW);gl.drawArrays(gl.LINE_STRIP,0,path.length)}}
  begin(body);
  for(const p of poses){if(p.r<.75)continue;
   const map=mapKey(p.i),im=images.get(map);if(!im)continue;
   const mapTex=upload(map,im),rings=images.get('rings'),ringTex=rings?upload('rings',rings):mapTex;
   bind(0,mapTex);bind(1,ringTex);gl.uniform1i(body.u('tex'),0);gl.uniform1i(body.u('ringMap'),1);
   const extent=p.i===6?2.60:1.21, r=p.r*extent;
   rectangle(body,p.x-r,p.y-r,2*r,2*r);
   const light=lighting(p);gl.uniform3fv(body.u('lightDir'),light);gl.uniform3fv(body.u('glow'),color(p.i));gl.uniform1f(body.u('kind'),p.i);
   gl.uniform1f(body.u('dist'),scene.viewer&&!scene.system?Math.max(2.6,6.2-scene.zoom*.35):12.);
   gl.uniform1f(body.u('extent'),extent);gl.uniform1f(body.u('phase'),spinPhase(p.i));gl.uniform1f(body.u('lightAmp'),sunlight(p.i));
   gl.uniformMatrix3fv(body.u('invPose'),false,poseMatrix(p.i));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  }
  gl.activeTexture(gl.TEXTURE0);gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);begin(lensPass);rectangle(lensPass,0,0,scene.w,scene.h);bind(0,target);gl.uniform1i(lensPass.u('tex'),0);
  gl.uniform4f(lensPass.u('lensBox'),glass.x,glass.y,scene.viewer?0:glass.w,glass.h);gl.uniform1f(lensPass.u('radius'),glass.w<150?16:20);gl.uniform1f(lensPass.u('shear'),glass.shear);gl.uniform1f(lensPass.u('hover'),glass.hover);gl.uniform2f(lensPass.u('pointer'),glass.px,glass.py);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 }
 return {upload,drop,render,gl,limit:Math.min(maxSize,budget)};
}
function poseMatrix(i){
 const p=BODIES[i];const base=quatMul(turn(0,0,1,p.tilt),turn(1,0,0,i===6?-.36:-.15));
 return matInverseQ(scene.viewer&&!scene.system?quatMul(scene.orient,base):base);
}
function sunlight(i){return i===0?1:clamp(.68+.078*Math.log2(1/(BODIES[i].orbit[0]**2)),.22,1)}
function lighting(p){let dir=[-.63,.47,.63];if(scene.system&&p.i){const s=scene.poses.find(q=>q.i===0);if(s)dir=[(s.x-p.x)/Math.max(1,scene.w*.25),(p.y-s.y)/Math.max(1,scene.h*.25),clamp((s.z-p.z)/14,-.7,.7)+.27]}const n=Math.hypot(...dir)||1;return dir.map(q=>q/n)}
function spinPhase(i){return BODIES[i].phase-scene.time/(i?(BODIES[i].orbit[7]*3):82)}
function makeSoftware(){
 const canvas=offscreen();canvas.id='skyFallback';screenCanvas.after(canvas);screenCanvas.hidden=true;
 const ctx=canvas.getContext('2d'),raw=offscreen(),c=raw.getContext('2d'),maps=new Map(),tiles=new Map();
 function sampleMap(key){if(maps.has(key))return maps.get(key);const im=images.get(key);if(!im)return null;
  const a=offscreen();a.width=Math.min(im.width,900);a.height=Math.max(2,Math.round(im.height*a.width/im.width));const ac=a.getContext('2d');ac.drawImage(im,0,0,a.width,a.height);const pix=ac.getImageData(0,0,a.width,a.height);maps.set(key,pix);return pix}
 function globe(p){
  const key='lo-'+BODIES[p.i].id;requestMap(key);const map=sampleMap(key);if(!map)return;
  const ext=p.i===6?2.40:1.09,side=clamp(Math.round(p.r*ext*2),12,scene.viewer?430:330);
  let tile=tiles.get(p.i);if(!tile){tile=offscreen();tiles.set(p.i,tile)}
  if(tile.width!==side||tile.height!==side){tile.width=side;tile.height=side}
  const tc=tile.getContext('2d'),out=tc.createImageData(side,side),buf=out.data,mat=poseMatrix(p.i),phase=spinPhase(p.i),li=lighting(p),ring=p.i===6?sampleMap('rings'):null;
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
   const nx=((x+.5)/side*2-1)*ext,ny=(1-(y+.5)/side*2)*ext,qq=nx*nx+ny*ny;
   const z=Math.sqrt(Math.max(0,1-qq)),idx=(y*side+x)*4;
   if(qq<=1){
    const lx=mat[0]*nx+mat[3]*ny+mat[6]*z,ly=mat[1]*nx+mat[4]*ny+mat[7]*z,lz=mat[2]*nx+mat[5]*ny+mat[8]*z;
    const u=Math.atan2(lx,lz)/TAU+phase,tx=Math.min(map.width-1,Math.floor((u-Math.floor(u))*map.width)),ty=Math.min(map.height-1,Math.floor(Math.acos(clamp(ly,-1,1))/Math.PI*map.height)),k=(ty*map.width+tx)*4;
    const lum=p.i?.18+.88*Math.sqrt(Math.max(0,nx*li[0]+ny*li[1]+z*li[2])):1.05;
    const rim=p.i?((1-z)**3.8)*Math.max(0,-nx*.6+ny*.47+.33):0;
    for(let j=0;j<3;j++)buf[idx+j]=map.data[k+j]*lum+rim*[81,128,178][j];
    buf[idx+3]=255;
   }else if(qq<1.16){
    const air=Math.exp(-(Math.sqrt(qq)-1)*(p.i?53:25))*clamp(.35+(-nx*.63+ny*.47)*.6,.07,1);
    const glow=p.i===0?[245,148,47]:[115,176,211];for(let j=0;j<3;j++)buf[idx+j]=glow[j];buf[idx+3]=air*170;
   }
   if(ring&&Math.abs(mat[7])>.004){
    const rz=-(mat[1]*nx+mat[4]*ny)/mat[7],lx=mat[0]*nx+mat[3]*ny+mat[6]*rz,lz=mat[2]*nx+mat[5]*ny+mat[8]*rz,rr=Math.hypot(lx,lz);
    if(rr>1.18&&rr<2.27&&(qq>1||rz>z)){const k=(Math.floor(ring.height/2)*ring.width+Math.min(ring.width-1,Math.floor((rr-1.18)/1.09*ring.width)))*4;
     const a=ring.data[k+3]/255,under=buf[idx+3]/255,al=a+under*(1-a);for(let j=0;j<3;j++)buf[idx+j]=(buf[idx+j]*under*(1-a)+ring.data[k+j]*a)/Math.max(.001,al);buf[idx+3]=al*255;}
   }
  }
  tc.putImageData(out,0,0);c.drawImage(tile,p.x-p.r*ext,p.y-p.r*ext,p.r*ext*2,p.r*ext*2);
 }
 function render(poses){
  const w=Math.max(2,Math.round(scene.w)),h=Math.max(2,Math.round(scene.h));if(w!==raw.width||h!==raw.height){raw.width=canvas.width=w;raw.height=canvas.height=h}
  c.drawImage(bgCanvas,0,0,w,h);
  if(scene.system){c.strokeStyle='#7db0bb68';c.lineWidth=.8;for(const path of paths){c.beginPath();path.forEach((v,i)=>i?c.lineTo(v.x,v.y):c.moveTo(v.x,v.y));c.stroke()}}
  for(const p of poses)globe(p);
  ctx.drawImage(raw,0,0);
  if(!scene.viewer){
   const {x,y,w:ww,h:hh}=glass,rr=ww<150?16:20,step=3;
   ctx.save();ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,ww,hh,rr);else ctx.rect(x,y,ww,hh);ctx.clip();
   for(let j=0;j<hh;j+=step){for(let i=0;i<ww;i+=step){
    const u=i+step*.5-ww/2,v=j+step*.5-hh/2,qx=Math.abs(u)-ww/2+rr,qy=Math.abs(v)-hh/2+rr,xx=Math.max(0,qx),yy=Math.max(0,qy),len=Math.hypot(xx,yy);
    const sd=len+Math.min(0,Math.max(qx,qy))-rr;if(sd< -11||sd>1)continue;
    const dx=(len?xx/len:qx>qy?1:0)*Math.sign(u),dy=(len?yy/len:qy>=qx?1:0)*Math.sign(v);
    const t=clamp((sd+11)/11,0,1),tilt=t*t*(3-2*t)*1.08,off=17*Math.tan(tilt-Math.asin(Math.sin(tilt)/1.46));
    ctx.drawImage(raw,clamp(x+i-dx*off,0,w-step),clamp(y+j-dy*off,0,h-step),step,step,x+i,y+j,step+.3,step+.3);
   }}ctx.restore();
  }
 }
 return {render,canvas};
}
function enableFallback(){
 gpu=null;if(!soft)soft=makeSoftware();soft.canvas.hidden=false;screenCanvas.hidden=true;bgDirty=true;invalidateScene();
}
function sizeScene(){
 if(!stage.offsetWidth)return;const w=stage.clientWidth,h=stage.clientHeight;
 if(scene.w===w&&scene.h===h)return;scene.w=w;scene.h=h;bgDirty=true;setLensPosition();invalidateScene();
}
function invalidateScene(){scene.dirty=true;if(!scene.frame&&scene.visible&&scene.active&&!document.hidden)scene.frame=requestAnimationFrame(renderScene)}
function morphTo(from){scene.blend=!motion.matches&&from?.length?{from:from.map(v=>({...v})),at:performance.now(),duration:600}:null;invalidateScene()}
function blendPoses(target,time){const blend=scene.blend;if(!blend)return target;let t=clamp((time-blend.at)/blend.duration,0,1);
 if(t===1){scene.blend=null;return target}t=t*t*(3-2*t);
 const previous=new Map(blend.from.map(p=>[p.i,p])),dest=new Set(target.map(p=>p.i));
 const selected=target.find(p=>p.i===scene.focus)||target[0];const anchor=previous.get(scene.focus)||blend.from[0];
 const out=target.map(p=>{const q=previous.get(p.i)||{...anchor,r:0.01};return {...p,x:q.x+(p.x-q.x)*t,y:q.y+(p.y-q.y)*t,r:q.r+(p.r-q.r)*t}});
 for(const q of blend.from)if(!dest.has(q.i))out.unshift({...q,x:q.x+(selected.x-q.x)*t,y:q.y+(selected.y-q.y)*t,r:q.r*(1-t)});
 return out;
}
function positionLabels(poses){
 const root=$('labels');if(!scene.system||scene.blend){if(root.childElementCount)root.replaceChildren();return}
 if(root.childElementCount!==9){root.innerHTML=BODIES.map((p,i)=>'<button data-viewbody="'+i+'" aria-label="演示'+p.name+'">'+p.name+'</button>').join('')}
 const top=scene.h<450?50:64,bot=scene.h-(scene.h<450?88:scene.w<650?144:113),occupied=[],boxes=[];
 for(const p of [...poses].sort((a,b)=>b.r-a.r)){
  const el=root.children[p.i],w=el.offsetWidth||37,h=el.offsetHeight||24,r=p.r+3;
  const candidates=[[0,r+3],[-w/2,-r-h-3],[r+4,-h/2],[-r-w-5,-h/2],[-w/2,r+5]];
  for(let d=1;d<=5;d++)for(let a=0;a<8;a++){const ang=a*Math.PI/4;candidates.push([Math.cos(ang)*(r+12*d)-w/2,Math.sin(ang)*(r+11*d)-h/2])}
  let best=null,bestScore=Infinity;
  for(const [dx,dy] of candidates){const x=clamp(p.x+dx,3,scene.w-w-3),y=clamp(p.y+dy,top,Math.max(top,bot-h)),b={x,y,w,h};
   let penalty=occupied.reduce((v,q)=>v+Math.max(0,Math.min(x+w+3,q.x+q.w)-Math.max(x-3,q.x))*Math.max(0,Math.min(y+h+2,q.y+q.h)-Math.max(y-2,q.y)),0)*20;
   for(const q of poses){const ex=clamp(q.x,x,x+w),ey=clamp(q.y,y,y+h);penalty+=Math.max(0,q.r+2-Math.hypot(q.x-ex,q.y-ey))*80}
   penalty+=Math.hypot(x+w/2-p.x,y+h/2-p.y);if(penalty<bestScore){best=b;bestScore=penalty}
  }
  occupied.push(best);el.style.transform='translate('+best.x.toFixed(1)+'px,'+best.y.toFixed(1)+'px)';boxes.push([p,best]);
 }
 // Thin leaders attach a displaced name to its body even as the projection changes.
 let overlay=$('leaders');if(!overlay){overlay=document.createElementNS('http://www.w3.org/2000/svg','svg');overlay.id='leaders';overlay.setAttribute('aria-hidden','true');overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';root.before(overlay)}
 overlay.removeAttribute('hidden');overlay.replaceChildren(...boxes.flatMap(([p,b])=>{const x=clamp(p.x,b.x,b.x+b.w),y=clamp(p.y,b.y,b.y+b.h),dist=Math.hypot(x-p.x,y-p.y);
  if(dist<=p.r+6)return [];const l=document.createElementNS('http://www.w3.org/2000/svg','line');
  for(const [k,v] of Object.entries({x1:p.x+(x-p.x)*p.r/dist,y1:p.y+(y-p.y)*p.r/dist,x2:x,y2:y,stroke:'#a0c2cf77','stroke-width':.7}))l.setAttribute(k,v);return [l]}));
}
function renderScene(now){
 scene.frame=0;if(!scene.active||!scene.visible||document.hidden||!scene.w||!scene.h){scene.last=0;return}
 const animated=scene.viewer?scene.playing:!motion.matches&&!layerTransition&&!layerPull&&!rebound;
 const spring=Math.abs(glass.shear)+Math.abs(glass.velocity)>.002;
 const cap=gpu?(scene.viewer?60:30):(scene.viewer?17:13),dt=scene.last?Math.min(.09,(now-scene.last)/1000):0;
 if(!scene.dirty&&!spring&&!scene.blend&&(!animated||now-scene.last<1000/cap-1)){
  if(animated)scene.frame=requestAnimationFrame(renderScene);return;
 }
 scene.dirty=false;scene.last=now;if(animated)scene.time+=dt;
 if(spring&&!scene.viewer){const delta=Math.min(dt||.016,.032);glass.velocity+=(-glass.shear*200-glass.velocity*23)*delta;glass.shear+=glass.velocity*delta;if(Math.abs(glass.velocity)+Math.abs(glass.shear)<.002){glass.velocity=glass.shear=0}setLensPosition()}
 if(bgDirty)drawBackdrop();
 let poses=scene.viewer?(scene.system?systemPoses():[focusPose()]):[heroPose()];poses=blendPoses(poses,now);
 scene.poses=poses;
 try{(gpu||soft).render(poses)}catch(err){if(!gpu)throw err;enableFallback();soft.render(poses)}
 if(scene.viewer&&scene.system)positionLabels(poses);
 else{if($('labels').childElementCount)$('labels').replaceChildren();if($('leaders'))$('leaders').setAttribute('hidden','')}
 if(animated||spring||scene.blend||scene.dirty)scene.frame=requestAnimationFrame(renderScene);
}
function initScene(){
 try{gpu=makeGPU(screenCanvas)}catch{gpu=null}
 if(!gpu)enableFallback();
 screenCanvas.addEventListener('webglcontextlost',e=>{e.preventDefault();enableFallback()});
 screenCanvas.addEventListener('webglcontextrestored',()=>{try{gpu=makeGPU(screenCanvas);if(gpu){screenCanvas.hidden=false;if(soft)soft.canvas.hidden=true;bgDirty=true;invalidateScene()}}catch{enableFallback()}});
 loadImage('sky').then(im=>{skyArt=im;bgDirty=true;invalidateScene();if(route.page==='orbit')wakeOrbit()});
 requestMap('rings');sizeScene();
 new ResizeObserver(sizeScene).observe(stage);
 new IntersectionObserver(entries=>{scene.visible=scene.viewer||entries[0].isIntersecting;scene.last=0;if(scene.visible)invalidateScene()},{rootMargin:'48px'}).observe(stage);
}
function scopeView(active){
 const priorRect=stage.getBoundingClientRect(),priorPoses=scene.poses.map(p=>({...p}));
 if(active){
  bookmarkedFocus=document.activeElement;$('sceneSlot').style.height=priorRect.height+'px';
  stage.classList.add('viewing');document.body.classList.add('viewing');scene.viewer=true;scene.visible=true;scene.system=false;scene.focus=scene.idx;
  scene.zoom=1;scene.orient=identity();scene.playing=!motion.matches;scene.az=.3;scene.el=.72;scene.systemZoom=1;
 }else{
  scene.viewer=false;scene.system=false;scene.blend=null;stage.classList.remove('viewing');document.body.classList.remove('viewing');$('sceneSlot').style.height='';
  if(lastHD){const key=lastHD;lastHD='';forgetHD(key)}
 }
 scene.last=0;bgDirty=true;sizeScene();setLensPosition();updateViewerUI();invalidateScene();
 if(active){stage.setAttribute('role','dialog');stage.setAttribute('aria-modal','true');$('mast').inert=true;for(const n of [$('ribbon'),...document.querySelectorAll('.ribbon-title,#home>section,footer')])n.inert=true;
  $('viewerTop').querySelector('button').focus({preventScroll:true});
 }else{stage.removeAttribute('role');stage.removeAttribute('aria-modal');$('mast').inert=false;for(const n of [$('ribbon'),...document.querySelectorAll('.ribbon-title,#home>section,footer')])n.inert=false;bookmarkedFocus?.focus?.({preventScroll:true})}
 if(!motion.matches&&priorRect.width&&priorRect.height){
  const to=stage.getBoundingClientRect();
  const prior=priorPoses.map(p=>({...p,x:p.x+priorRect.left-to.left,y:p.y+priorRect.top-to.top}));
  morphTo(prior);
  if(active&&stage.animate){
   const clip='inset('+Math.max(0,priorRect.top-to.top)+'px '+Math.max(0,to.right-priorRect.right)+'px '+Math.max(0,to.bottom-priorRect.bottom)+'px '+Math.max(0,priorRect.left-to.left)+'px round 20px)';
   stage.getAnimations().forEach(a=>a.cancel());stage.animate([{clipPath:clip},{clipPath:'inset(0 round 0px)'}],{duration:470,easing:'cubic-bezier(.2,.75,.22,1)'});
  }
 }
}
function updateViewerUI(){
 $('viewerTop').hidden=$('viewerControls').hidden=!scene.viewer;
 if(!scene.viewer)return;
 const p=BODIES[scene.focus];$('viewName').textContent=scene.system?'太陽系 · 3D 演示':p.name+' · '+p.en;
 $('systemButton').innerHTML=icon(scene.system?'box':'orbit')+(scene.system?'返回'+p.name:'太陽系');
 $('viewPicker').hidden=!scene.system;if(scene.system&&!$('viewPicker').childElementCount)$('viewPicker').innerHTML=BODIES.map((p,i)=>'<button data-viewbody="'+i+'">'+p.name+'</button>').join('');
 $('viewHint').textContent=scene.system?'拖動改變視角 · 點選天體拉近 · 大小與距離經視覺化調整':'拖動旋轉 · 雙指縮放及扭轉 · 雙擊重設';
 $('zoomText').textContent=(scene.system?scene.systemZoom:scene.zoom).toFixed(2)+'×';
 $('viewPlay').innerHTML=icon(scene.playing?'pause':'play');$('viewPlay').setAttribute('aria-label',scene.playing?'暫停演示':'播放演示');$('viewPlay').title=scene.playing?'暫停演示':'播放演示';
}
function setSystem(value){const from=scene.poses;scene.system=value;scene.systemZoom=1;if(!value){scene.zoom=1;scene.orient=identity()}updateViewerUI();morphTo(from)}
function focusBody(i){const from=scene.poses;scene.focus=i;scene.system=false;scene.zoom=1;scene.orient=identity();updateViewerUI();morphTo(from)}
function zoomView(factor){
 if(scene.system)scene.systemZoom=clamp(scene.systemZoom*factor,.65,1.7);
 else{scene.zoom=clamp(scene.zoom*factor,.38,5);if(scene.zoom<=.46){setSystem(true);return}}
 updateViewerUI();invalidateScene();
}
function resetView(){scene.orient=identity();scene.zoom=scene.systemZoom=1;scene.az=.3;scene.el=.72;updateViewerUI();invalidateScene()}
function rotateView(dx,dy,roll=0){
 if(scene.system){scene.az+=dx*.007+roll;scene.el=clamp(scene.el-dy*.006,-1.47,1.47)}
 else{const q=quatMul(turn(0,0,1,-roll),quatMul(turn(1,0,0,dy*.008),turn(0,1,0,dx*.008)));scene.orient=quatMul(q,scene.orient)}
 invalidateScene();
}
function installSceneInput(){
 const pointers=new Map();let moved=false,lastTap=0,start=null;
 const pair=()=>{const [a,b]=[...pointers.values()];return b?{d:Math.hypot(a.x-b.x,a.y-b.y),angle:Math.atan2(b.y-a.y,b.x-a.x)}:null};
 const xy=e=>{const box=stage.getBoundingClientRect();return{x:e.clientX-box.left,y:e.clientY-box.top}};
 stage.addEventListener('pointerdown',e=>{
  if(!scene.viewer||e.target.closest('button'))return;
  const p=xy(e);stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,p);if(pointers.size===1){start=p;moved=false}else moved=true;
 });
 stage.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;
  const p=xy(e),prev=pointers.get(e.pointerId),old=pair();pointers.set(e.pointerId,p);const now=pair();
  if(Math.hypot(p.x-start.x,p.y-start.y)>4)moved=true;
  if(old&&now&&old.d>5){zoomView(now.d/old.d);const angle=Math.atan2(Math.sin(now.angle-old.angle),Math.cos(now.angle-old.angle));rotateView(0,0,angle)}
  else if(moved)rotateView(p.x-prev.x,p.y-prev.y);
 });
 function end(e,cancel){
  if(!pointers.has(e.pointerId))return;const p=xy(e);pointers.delete(e.pointerId);
  if(!pointers.size&&!moved&&!cancel){
   if(scene.system){const hits=scene.poses.map(q=>[q,Math.hypot(q.x-p.x,q.y-p.y)]);let hit=hits.filter(([q,d])=>d<=q.r).sort((a,b)=>b[0].z-a[0].z)[0]||hits.filter(([q,d])=>d<=Math.max(16,q.r)).sort((a,b)=>a[1]-b[1])[0];if(hit){focusBody(hit[0].i);lastTap=0;return}}
   const now=performance.now();if(lastTap&&now-lastTap<310)resetView();lastTap=now;
  }if(!pointers.size)start=null;
 }
 stage.addEventListener('pointerup',e=>end(e,false));stage.addEventListener('pointercancel',e=>end(e,true));stage.addEventListener('lostpointercapture',e=>{pointers.delete(e.pointerId)});
 stage.addEventListener('wheel',e=>{if(!scene.viewer||e.target.closest('#viewPicker'))return;e.preventDefault();zoomView(Math.exp(-clamp(e.deltaY,-120,120)*.0023))},{passive:false});
 const reflect=e=>{const p=xy(e);glass.px=p.x;glass.py=p.y;glass.hover=1;invalidateScene()};
 lens.addEventListener('pointerenter',reflect);lens.addEventListener('pointerleave',()=>{if(!glass.held){glass.hover=0;invalidateScene()}});
 lens.addEventListener('pointerdown',e=>{if(glass.held)return;e.preventDefault();lens.focus({preventScroll:true});lens.setPointerCapture(e.pointerId);glass.held={id:e.pointerId,x:e.clientX,y:e.clientY};reflect(e)});
 lens.addEventListener('pointermove',e=>{reflect(e);const hold=glass.held;if(!hold||hold.id!==e.pointerId)return;
  const dx=e.clientX-hold.x,dy=e.clientY-hold.y;glass.dx+=dx;glass.dy+=dy;hold.x=e.clientX;hold.y=e.clientY;
  if(!motion.matches)glass.velocity=clamp(glass.velocity-dx*.014,-1.3,1.3);
  setLensPosition();invalidateScene();
 });
 function release(){glass.held=null;glass.hover=0;invalidateScene()}
 lens.addEventListener('pointerup',release);lens.addEventListener('pointercancel',release);lens.addEventListener('lostpointercapture',release);
 lens.addEventListener('keydown',e=>{
  const step=e.shiftKey?22:8;if(e.key==='Home')glass.dx=glass.dy=0;
  else if(e.key==='ArrowLeft')glass.dx-=step;else if(e.key==='ArrowRight')glass.dx+=step;else if(e.key==='ArrowUp')glass.dy-=step;else if(e.key==='ArrowDown')glass.dy+=step;else return;
  e.preventDefault();e.stopPropagation();setLensPosition();invalidateScene();
 });
}

const forecastDays=()=>{const today=hkDate(Date.now()).slice(0,10);return (observations.forecast.value?.days||[]).filter(r=>r.date>=today).slice(0,7)};
const weekday=date=>'星期'+'日一二三四五六'[new Date(date+'T12:00:00Z').getUTCDay()];
const tempText=n=>n==null?'—':fmt(n)+'°';
const weatherFor=r=>{const m=WX.condition(r.icon);return m.kind==='unknown'?{...m,label:r.weather||m.label}:m};
const liveFeed=key=>{const f=observations[key];return !!f.value&&f.base==='online'&&!f.failed&&f.at<=Date.now()&&Date.now()-f.at<300000};
function activeWarnings(){
 const items=(observations.warnings.value||[]).filter(w=>!w.expires||w.expires>Date.now());
 if(liveFeed('warnings')&&liveFeed('warningDetails')&&!items.some(w=>/^TC(?:8|9|10)/.test(w.code))){
  const pre=observations.warningDetails.value.find(w=>w.group==='WTCPRE8'&&w.code!=='CANCEL');
  if(pre&&!items.some(w=>w.code==='WTCPRE8'))items.push({group:'WTCPRE8',code:'WTCPRE8',name:WX.warning({code:'WTCPRE8'}).label,issued:pre.updated,updated:pre.updated,expires:null});
 }
 const rank={WTMW:0,TC10:1,TC9:2,WRAINB:3,WL:4,TC8NE:5,TC8SE:5,TC8SW:5,TC8NW:5,WRAINR:6};
 return items.sort((a,b)=>(rank[a.code]??20)-(rank[b.code]??20)||a.code.localeCompare(b.code));
}
function warningList(){
 const f=observations.warnings,fresh=liveFeed('warnings'),items=activeWarnings();
 const state=fresh?'現正生效':f.value?'上次記錄 · 狀態待確認':f.controller?'正在查詢':'暫未取得';
 const stamp=f.at?'核對 '+hkDate(f.at)+' HKT':'香港天文台';
 const heading='<div class="warning-heading"><h4 id="warningHeading">天氣警告 <span class="warning-state">'+state+'</span></h4><span>'+stamp+'</span></div>';
 const empty=fresh?'目前沒有生效的天氣警告':f.controller?'正在取得天文台警告…':'暫未能確認警告狀態，請按「更新」或查看天文台。';
 const cards=items.map(w=>{const m=WX.warning(w);return '<li><button class="warning-chip tone-'+m.tone+'" data-warning="'+safe(w.code)+'" aria-haspopup="dialog"><span class="warning-emblem">'+WX.symbol(m.kind,true)+'<span class="warning-badge">'+m.badge+'</span></span><span class="warning-copy"><strong>'+safe(m.label)+'</strong><span>'+safe(fresh?'生效中 · 點選詳情':'上次記錄 · 點選詳情')+'</span></span>'+icon('chevron')+'</button></li>'}).join('');
 return '<section class="warning-region" aria-labelledby="warningHeading" data-live="'+fresh+'">'+heading+(cards?'<ul class="warning-track">'+cards+'</ul>':'<p class="warning-empty">'+icon(fresh?'check':'info')+empty+'</p>')+(!fresh&&items.length?'<p class="warning-caution">以上為上次取得的警告，現時狀態待確認。</p>':'')+'</section>';
}
function currentWeather(){
 const f=observations.current,r=f.value,fresh=r&&!f.failed&&Date.now()-r.at<7200000;
 const labels=r?r.codes.map(c=>WX.condition(c).label).join('、'):'現時天氣待更新';
 return '<button class="current-weather" data-act="currentWeather" aria-haspopup="dialog"><span class="current-symbol">'+WX.symbol(r?WX.condition(r.codes[0]).kind:'unknown')+'</span><span class="current-copy"><span class="eyebrow">'+(fresh?'現在 · 全港天氣':'全港天氣 · 待確認')+'</span><strong>'+safe(labels)+'</strong><span>'+(r?'圖示更新 '+hkDate(r.iconAt)+' HKT':'由香港天文台提供')+'</span></span><span class="current-more">本港天氣詳情 '+icon('chevron')+'</span></button>';
}
function forecastStrip(){
 const f=observations.forecast,rec=f.value,today=hkDate(Date.now()).slice(0,10),days=forecastDays();
 const heading='<div class="forecast-heading"><div><span class="eyebrow">THE WEEK AHEAD</span><h4 id="forecastHeading">全港七天天氣預報</h4></div><span class="forecast-hint" id="forecastHint">左右滑動 · 點選詳情</span></div>';
 const day=r=>{const m=weatherFor(r),label=r.date===today?'今天':weekday(r.date);return '<li class="forecast-day"><button class="forecast-tile" data-day="'+r.date+'" data-today="'+(r.date===today)+'" aria-haspopup="dialog" aria-label="'+safe(label+' '+r.date+'，'+m.label+'，最高 '+(r.high==null?'待報':fmt(r.high)+' 度')+'，最低 '+(r.low==null?'待報':fmt(r.low)+' 度')+'，查看詳情')+'"><span class="forecast-date"><b>'+label+'</b><time datetime="'+r.date+'">'+r.date.slice(5).replace('-',' / ')+'</time></span><span class="forecast-art">'+WX.symbol(m.kind)+'</span><strong class="forecast-condition">'+safe(m.label)+'</strong><span class="forecast-temps"><strong>'+tempText(r.high)+'</strong><span>'+tempText(r.low)+'</span></span><span class="forecast-temp-label">最高 / 最低 °C</span><span class="forecast-open">查看詳情</span></button></li>'};
 const empty=f.controller?'正在取得七天天氣預報…':rec?'已儲存的預報已過期，請按上方「更新」。':'暫無預報資料，請按上方「更新」。';
 return '<section class="forecast-inline" aria-labelledby="forecastHeading" aria-busy="'+Boolean(f.controller)+'">'+heading+(days.length?'<div class="forecast-viewport"><ol class="forecast-track" tabindex="0" aria-label="全港七天天氣預報，左右捲動查看" aria-describedby="forecastHint">'+days.map(day).join('')+'</ol></div>':'<p class="forecast-empty">'+empty+'</p>')+'<p class="forecast-issued">'+(rec?'天文台發出 '+hkDate(rec.at)+' HKT':'香港天文台')+(days.length&&days.length<7?' · 目前有 '+days.length+' 天有效預報':'')+'</p></section>';
}
function forecastDayBody(date){
 const r=forecastDays().find(r=>r.date===date);if(!r)return '<p class="weather-unavailable">這一天的預報已不在有效日期內。請返回列表查看最新預報。</p>';
 const m=weatherFor(r),humidity=r.rhLow!=null&&r.rhHigh!=null?fmt(r.rhLow)+'–'+fmt(r.rhHigh)+'%':'待報';
 return '<div class="weather-detail" data-weather-panel="'+safe(date)+'"><div class="day-selector" aria-label="選擇預報日期">'+forecastDays().map(d=>'<button data-day="'+d.date+'"'+(d.date===date?' aria-current="date"':'')+' aria-label="'+weekday(d.date)+' '+d.date+'">'+weekday(d.date).replace('星期','週')+'<span>'+d.date.slice(8)+'</span></button>').join('')+'</div><div class="forecast-day-content"><div class="weather-detail-hero"><span class="detail-weather-art">'+WX.symbol(m.kind)+'</span><div><span class="eyebrow">'+safe(weekday(date))+' · '+date.slice(5).replace('-',' / ')+'</span><h3>'+safe(m.label)+'</h3><p class="detail-temps"><strong>'+tempText(r.high)+'</strong><span>'+tempText(r.low)+'</span><small>°C</small></p><span class="detail-caption">最高 / 最低</span></div></div><p class="detail-description">'+safe(r.weather)+'</p><dl class="weather-metrics"><div class="metric-wind"><dt>'+icon('wind')+'風向及風力</dt><dd>'+safe(r.wind||'待報')+'</dd></div><div><dt>'+icon('drop')+'相對濕度</dt><dd>'+humidity+'</dd></div><div><dt>'+icon('weather')+'顯著降雨概率</dt><dd>'+safe(r.psr||'待報')+'</dd></div></dl><p class="detail-source">香港天文台 · 全港預報<br>發出 '+hkDate(observations.forecast.value.at)+' HKT</p></div></div>';
}
function currentWeatherBody(){
 const r=observations.localWeather.value,c=observations.current.value;
 return '<div class="weather-detail"><div class="weather-detail-hero"><span class="detail-weather-art">'+WX.symbol(c?WX.condition(c.codes[0]).kind:'unknown')+'</span><div><span class="eyebrow">HONG KONG · 現時天氣</span><h3>'+safe(c?c.codes.map(n=>WX.condition(n).label).join('、'):'資料待報')+'</h3><p class="detail-caption">'+(c?'圖示更新 '+hkDate(c.iconAt)+' HKT':'請更新天氣資料')+'</p></div></div>'+(r?'<h3>'+safe(r.period)+'</h3><p class="detail-description">'+safe(r.description)+'</p>'+(r.outlook?'<h3>展望</h3><p class="detail-description">'+safe(r.outlook)+'</p>':'')+'<p class="detail-source">香港天文台 · 發出 '+hkDate(r.at)+' HKT</p>':'<p class="weather-unavailable">本港天氣預測暫未取得，請返回並按「更新」。</p>')+'</div>';
}
function warningBody(code){
 const w=activeWarnings().find(w=>w.code===code),fresh=liveFeed('warnings');
 if(!w)return '<div class="weather-unavailable">'+icon('info')+'這項警告已不在最新取得的有效警告列表中。<p>請返回查看最新狀態。</p></div>';
 const m=WX.warning(w),detail=observations.warningDetails.value?.find(r=>r.group===w.group&&r.code===w.code&&r.updated>=(w.issued||0)),detailFresh=liveFeed('warningDetails');
 return '<div class="weather-detail tone-'+m.tone+'"><div class="warning-detail-hero"><span class="warning-emblem">'+WX.symbol(m.kind,true)+'<span class="warning-badge">'+m.badge+'</span></span><div><span class="eyebrow">HONG KONG OBSERVATORY</span><h3>'+safe(m.label)+'</h3><p>'+safe(fresh?'現正生效':'上次記錄 · 現時狀態待確認')+'</p></div></div><dl class="warning-times">'+(w.issued?'<div><dt>發出</dt><dd>'+hkDate(w.issued)+' HKT</dd></div>':'')+'<div><dt>更新</dt><dd>'+hkDate(w.updated)+' HKT</dd></div>'+(w.expires?'<div><dt>有效至</dt><dd>'+hkDate(w.expires)+' HKT</dd></div>':'')+'</dl><div class="warning-bulletin"><h3>天文台警告內容</h3>'+(!fresh?'<p class="warning-caution">警告狀態待確認，請更新資料或查看天文台。</p>':'')+(detail?(!detailFresh?'<p class="warning-caution">以下為上次取得的內容。</p>':'')+detail.contents.map(p=>'<p>'+safe(p)+'</p>').join(''):'<p>詳細內容暫未取得，請查看天文台最新公布。</p>')+'</div>'+external('查看天文台最新警告','https://www.hko.gov.hk/tc/wservice/warning/warn.htm')+'<p class="detail-source">警告資料：香港天文台 · 動態圖示：本站設計</p></div>';
}
let weatherObserver=null,forecastEdgeObserver=null,forecastEdgeResizeBound=false;
const observedWeather=new Set(), observedForecastTracks=new Set();
function updateScrollEdges(track){
 const viewport=track.parentElement;if(!viewport)return;
 const end=Math.max(0,track.scrollWidth-track.clientWidth),left=Math.max(0,Math.min(end,track.scrollLeft));
 viewport.style.setProperty('--fade-left',Math.min(28,left)+'px');
 viewport.style.setProperty('--fade-right',Math.min(28,end-left)+'px');
}
function observeForecastEdges(){
 if(!forecastEdgeObserver&&'ResizeObserver' in window)forecastEdgeObserver=new ResizeObserver(entries=>entries.forEach(e=>updateScrollEdges(e.target)));
 for(const track of observedForecastTracks){
  if(track.isConnected)continue;
  forecastEdgeObserver?.unobserve(track);
  observedForecastTracks.delete(track);
 }
 if(!forecastEdgeResizeBound&&!forecastEdgeObserver){window.addEventListener?.('resize',()=>document.querySelectorAll('.forecast-track').forEach(updateScrollEdges),{passive:true});forecastEdgeResizeBound=true}
 document.querySelectorAll('.forecast-track').forEach(track=>{
  if(!track.dataset.edgesBound){track.addEventListener('scroll',()=>updateScrollEdges(track),{passive:true});track.dataset.edgesBound='true'}
  if(!observedForecastTracks.has(track)){
   forecastEdgeObserver?.observe(track);
   observedForecastTracks.add(track);
  }
  updateScrollEdges(track);
 });
}
function observeWeatherMotion(){
 observeForecastEdges();
 if(!('IntersectionObserver' in window))return;
 if(!weatherObserver)weatherObserver=new IntersectionObserver(entries=>{for(const e of entries)e.target.dataset.running=e.isIntersecting?'true':'false'},{rootMargin:'40px'});
 for(const el of observedWeather){
  if(el.isConnected)continue;
  weatherObserver.unobserve(el);
  observedWeather.delete(el);
 }
 document.querySelectorAll('.wx-symbol,.warning-chip').forEach(el=>{
  if(observedWeather.has(el))return;
  el.dataset.running='false';
  observedWeather.add(el);
  weatherObserver.observe(el);
 });
}
function openWeatherDetail(name,element){
 if(element?.getBoundingClientRect){const r=element.getBoundingClientRect();$('sheet').style.setProperty('--weather-origin',Math.round(r.top+r.height/2<innerHeight/2?-24:24)+'px')}
 const top=route.sheets.at(-1);
 if(top===name)return;
 if(top?.startsWith('day:')&&name.startsWith('day:')){change({sheets:[...route.sheets.slice(0,-1),name]},false);return}
 openSheet(name);
}

function weatherCard(){
 const keys=HK_FEEDS;
 const stations=[...new Set([selectedStation,'Sha Tin','Wetland Park'].filter(x=>typeof x==='string'&&x))];
 const rows=stations.map(id=>{
  const t=observations.temp.value[id],rh=observations.rh.value[id],name=stationInfo(id)[1];
  const stamps=t&&rh&&t.at===rh.at?hkDate(t.at):[(t?'氣溫 '+hkDate(t.at):''),(rh?'濕度 '+hkDate(rh.at):'')].filter(Boolean).join(' / ');
  return '<div class="station"><b>'+safe(id==='Wetland Park'?'天水圍':name)+'</b><small>'+safe(id==='Wetland Park'?'濕地公園站':id)+'</small><strong>'+(t?unit(fmt(t.value),'°C'):'<span class="fine">氣溫待報</span>')+'</strong><span class="rh">'+icon('drop')+(rh?fmt(rh.value)+'%':'濕度待報')+'</span><time>'+safe(stamps||'暫無本站讀數')+'</time></div>';
 }).join('');
 return card('香港分區天氣','weather','<div class="station-grid">'+rows+'</div>'+currentWeather()+warningList()+forecastStrip()+'<div class="card-foot">'+button('station','搜尋地區','search','textbtn')+'</div><div class="data-state" role="status">'+safe(statusText(keys))+'</div>'+importLink(keys),{id:'feed-hk',cls:'hk wide',sub:'香港天文台 · 測站觀測 · 香港時間',action:feedButton(keys,'refreshHK')});
}
function compositionCard(p){
 const cols=p.id==='mercury',bars=['#96d9cb','#8bb6d5','#b3acd0','#d4ad91'];
 const rows=p.gases.map((g,i)=>{
  const value=cols?(g.limit?'&lt; ':'')+fmt(g.value)+(g.other!=null?' – '+fmt(g.other):''):fmt(g.value)+'%';
  return '<div class="gas"><div class="hrow"><b>'+safe(g.formula)+'<small>'+safe(g.name)+'</small></b><span class="num">'+value+'</span></div>'+(!cols?'<div class="track" aria-hidden="true"><span style="width:'+Math.min(100,g.value)+'%;background:'+bars[i%4]+'"></span></div>':'')+'</div>';
 }).join('');
 return card(cols?'外逸層成分':'大氣成分','air',rows+note(p.gasNote)+(!cols&&p.gases.some(g=>g.other!=null)?'<p class="fine">'+safe(p.gases.filter(g=>g.other!=null).map(g=>g.formula+' ±'+g.other).join('、'))+' 個百分點</p>':''),{sub:cols?'柱豐度 · 10⁶ 個/cm²':'按體積百分比'});
}
function tempCard(p){
 return card(p.tempCaption,'temp',facts(p.temps.map(t=>[t.label,(t.approx?'約 ':'')+fmt(t.value)+' °C']))+note(p.tempNote)+'<h4>無防護時的環境</h4>'+note(p.exposure),{cls:'third',sub:p.base+' '+fmt(p.mean)+' °C'});
}
function windCard(p){
 const peak=p.winds.reduce((a,b)=>!a||b[2]>a[2]?b:a,null);
 return card('風速','wind',peak?'<p class="meter">'+unit(fmt(peak[2]),'m/s')+'</p><p class="fine">'+safe(peak[0])+'上限</p>'+facts(p.winds.map(([k,lo,hi])=>[k,(lo==null?'可達 ':fmt(lo)+'–')+fmt(hi)+' m/s'])):'<div class="meter">不適用</div>'+note('水星的外逸層接近真空。'),{cls:'third'});
}
function pressureCard(p){
 const a=p.pressure;let main,ratio;
 if(!a){main=unit('1','bar');ratio='參考氣壓層 · 約 0.987 atm'}
 else if(a.upper){main=unit('≲5 × 10⁻¹⁵','bar');ratio='近表面上限 · ≲4.9 × 10⁻¹⁵ atm'}
 else{main=a.value<.01?unit(fmt(a.value*1000),'mbar'):unit(fmt(a.value),'bar');ratio=a.context+' · 約 '+(a.value/1.01325).toFixed(a.value<.01?5:a.value>5?1:2)+' atm'}
 return card('氣壓','gauge','<p class="meter">'+main+'</p><p class="fine">'+safe(ratio)+'</p>'+note(p.pressNote),{cls:'third'});
}
function missionCard(p){
 const m=p.mission,ms=m.measure?facts(m.measure.map(([val,u,l,,approx])=>[l,(approx?'約 ':'')+fmt(val)+' '+u])):'';
 return card('任務觀測紀錄','mission','<p class="tag">'+safe(m.date)+(m.sol?' · SOL '+safe(m.sol):'')+'</p><b>'+safe(m.name)+'</b><p class="fine">'+safe(m.instrument)+' · '+safe(m.place)+'</p>'+note(m.note)+ms+reflink(m.source),{cls:'mission'});
}
function dynamicsCard(p){
 const o=p.orbit,rows=[['赤道有效重力',fmt(p.gravity)+' m/s²'],['軌道半長軸',o[0].toFixed(3)+' AU'],['恆星公轉週期',fmt(o[6])+' 地球日'],['恆星自轉週期',fmt(Math.abs(o[7]))+' 小時'+(o[7]<0?' · 逆行':'')],['本版收錄天然衛星',moonsOf(BODIES.indexOf(p)).length+' 顆']];
 return card('重力與軌道','orbit',facts(rows)+'<div class="card-foot">'+button('orbit','查看軌道','orbit','textbtn')+button('moons','查看衛星','moons','textbtn')+'</div>');
}
function roverCard(){const f=observations.rover,r=f.value;
 const body=r?'<p class="meter">Sol '+fmt(r.sol)+'</p><p class="fine">'+safe(r.date)+' · 地球日期</p>'+facts([['最高氣溫',r.high!=null?fmt(r.high)+' °C':'缺測'],['最低氣溫',r.low!=null?fmt(r.low)+' °C':'缺測'],['氣壓',r.pa!=null?fmt(r.pa)+' Pa':'缺測']]):note('按「更新測站」讀取好奇號最近發佈的火星日、氣溫與氣壓。');
 return card('好奇號測站','wave',body+'<div class="data-state">'+safe(statusText(['rover']))+'</div>'+importLink(['rover'])+reflink('rems'),{id:'feed-rover',cls:'wide',sub:'蓋爾隕石坑 · REMS',action:feedButton(['rover'],'refreshRover','更新測站')});
}
function flareCard(){
 const records=observations.flares.value,latest=records[0];
 const content=latest?'<p class="meter">'+safe(latest.cls||'峰值待報')+'</p><p class="fine">'+(latest.sat?'GOES-'+safe(latest.sat)+' · ':'')+'最近一宗</p>'+facts([['開始',hkDate(latest.start)],['峰值',latest.peak?hkDate(latest.peak):'待報'],['結束',latest.end?hkDate(latest.end):'待報']])+records.slice(1).map(r=>'<div class="datapair"><small>'+safe(hkDate(r.start))+'</small><b class="num">'+safe(r.cls||'待定級')+'</b></div>').join(''):note('本次查詢時段內未有耀斑紀錄。');
 return card('太陽耀斑','sun',content+'<div class="data-state">'+safe(statusText(['flares']))+'</div>'+importLink(['flares','kp'])+reflink('goes'),{id:'feed-flares',sub:'GOES 軟 X 射線 · 香港時間',action:feedButton(['flares','kp'],'refreshSun')});
}
function kpCard(){
 const all=observations.kp.value,v=all[0],storm=all.find(r=>r.kp>=5);
 const report=storm?'最近達風暴級的三小時時段為 '+hkDate(storm.at)+' 至 '+hkDate(storm.at+10800000)+'，Kp '+fmt(storm.kp)+'。':'自 '+hkDate(all.at(-1).at)+' 起，所列時段均低於風暴門檻 Kp 5。';
 const bars=all.slice(0,24).reverse().map(r=>'<span style="height:'+Math.max(3,r.kp/9*100)+'%;background:'+(r.kp>=5?'#e7b783':'#88bfbf')+'" title="'+safe(hkDate(r.at))+' · Kp '+fmt(r.kp)+'"></span>').join('');
 return card('地球地磁活動','wave','<p class="meter">'+unit(fmt(v.kp),'Kp')+'</p><p class="fine">時段起點 '+hkDate(v.at)+' HKT</p><div class="kp-bars" aria-label="最近 '+Math.min(24,all.length)+' 個三小時地磁時段">'+bars+'</div>'+note(report)+'<div class="data-state">'+safe(statusText(['kp']))+'</div>'+reflink('geomagnetic'),{id:'feed-kp',sub:'NOAA · 三小時行星地磁指數'});
}
function solarImageCard(){
 return card('日面影像','sun','<img class="solar-photo" src="'+asset('sdo-thumb')+'" alt="太陽動力學天文台拍攝的歷史耀斑"><p class="meter">X8.7</p><p class="fine">2024-05-15 00:51 HKT · 耀斑峰值</p>'+note('日面取自 NASA 太陽動力學天文台（SDO）的歷史影像。畫面加快自轉，背面以同一幅影像延展作示意。')+reflink('sdo')+reflink('sun'),{cls:'wide',sub:'NASA / SDO · 歷史觀測'});
}
function renderCards(body=route.body){
 const p=BODIES[body];
 if(route.page==='observations'){$('cards').innerHTML=weatherCard();return}
 if(!body){$('cards').innerHTML=flareCard()+kpCard()+solarImageCard();return}
 const earth=body===3, mars=body===4;
 const thermal=tempCard(p),wind=windCard(p),pressure=pressureCard(p);
 $('cards').innerHTML=earth?(mobileObservations.matches?'':weatherCard())+compositionCard(p)+thermal+wind+pressure+missionCard(p)+dynamicsCard(p):
 compositionCard(p)+missionCard(p)+thermal+wind+pressure+(mars?roverCard():'')+dynamicsCard(p);
}
// Keep weather controls and scrollers mounted while their readings update.
function patchWeatherNode(current,next){
 if(current.isEqualNode(next))return;
 if(current.nodeName!==next.nodeName||current.namespaceURI!==next.namespaceURI){
  current.replaceWith(next);
  return;
 }
 if(current.nodeType!==1){
  current.nodeValue=next.nodeValue;
  return;
 }
 for(const key of ['data-day','data-warning','data-act']){
  if(current.getAttribute(key)!==next.getAttribute(key)){
   current.replaceWith(next);
   return;
  }
 }
 if(current.matches('svg')){
  // Generated weather gradients have unique IDs; their serial does not change the artwork.
  const artwork=el=>el.outerHTML.replace(/cw-wx-\d+/g,'cw-wx').replace(/ data-running="(?:true|false)"/g,'');
  if(artwork(current)!==artwork(next))current.replaceWith(next);
  return;
 }
 const runtimeAttribute=name=>name==='data-running'||name==='data-edges-bound'||
  (name==='style'&&current.matches('.forecast-viewport'));
 for(const name of current.getAttributeNames()){
  if(!runtimeAttribute(name)&&!next.hasAttribute(name))current.removeAttribute(name);
 }
 for(const {name,value} of next.attributes){
  if(!runtimeAttribute(name)&&current.getAttribute(name)!==value)current.setAttribute(name,value);
 }
 patchWeatherChildren(current,next);
}
function patchWeatherChildren(current,next){
 const children=[...next.childNodes];
 for(const [i,child] of children.entries()){
  if(current.childNodes[i])patchWeatherNode(current.childNodes[i],child);
  else current.append(child);
 }
 while(current.childNodes.length>children.length)current.lastChild.remove();
}
function patchWeatherMarkup(element,markup,wholeCard=false){
 const template=document.createElement('template');
 template.innerHTML=markup;
 if(wholeCard)patchWeatherNode(element,template.content.firstElementChild);
 else patchWeatherChildren(element,template.content);
}
function updateFeedCards(){
 if(route.viewer)return;
 const builders={'feed-hk':weatherCard,'feed-kp':kpCard,'feed-flares':flareCard,'feed-rover':roverCard};
 for(const [id,builder] of Object.entries(builders)){const el=$(id);if(!el)continue;const active=el.contains(document.activeElement)?document.activeElement:null,act=active?.dataset.act,day=active?.dataset.day,warning=active?.dataset.warning;
  const track=el.querySelector('.forecast-track'),scroll=track?.scrollLeft||0,trackFocused=track===document.activeElement;
  const warnings=el.querySelector('.warning-track'),warningScroll=warnings?.scrollLeft||0;
  if(id==='feed-hk')patchWeatherMarkup(el,builder(),true);
  else el.outerHTML=builder();
  const next=$(id),nextTrack=next.querySelector('.forecast-track');
  if(nextTrack!==track&&nextTrack){nextTrack.scrollLeft=scroll;if(trackFocused)nextTrack.focus({preventScroll:true})}
  const nextWarnings=next.querySelector('.warning-track');if(nextWarnings&&nextWarnings!==warnings)nextWarnings.scrollLeft=warningScroll;
  const selector=day?'[data-day="'+day+'"]':warning?'[data-warning="'+warning+'"]':act?'[data-act="'+act+'"]':null;
  if(selector&&active!==document.activeElement)next.querySelector(selector)?.focus({preventScroll:true})}
 observeWeatherMotion();
}
let ribbonEdgeObserver=null;
function ensureRibbon(){
 if($('ribbon').childElementCount!==9)$('ribbon').innerHTML=BODIES.map((p,i)=>'<button class="bodychip" data-body="'+i+'" aria-label="觀測'+safe(p.name)+'">'+portrait(p)+'<span>'+safe(p.name)+'</span></button>').join('');
 const track=$('ribbon');
 if(!track.dataset.edgesBound){
  const update=()=>updateScrollEdges(track);
  track.addEventListener('scroll',update,{passive:true});
  if('ResizeObserver' in window){ribbonEdgeObserver=new ResizeObserver(update);ribbonEdgeObserver.observe(track)}
  else window.addEventListener('resize',update,{passive:true});
  track.dataset.edgesBound='true';
 }
 updateScrollEdges(track);
}
function renderPlanet(){
 const idx=route.body,p=BODIES[idx];scene.idx=idx;
 document.documentElement.style.setProperty('--bodyTint',p.tint);
 $('className').textContent=p.group;$('catalogNo').textContent=idx?'SOL / '+pad(idx):'SOL / 00';
 $('heroName').textContent=p.name;$('latin').textContent=p.en;$('condition').textContent=p.condition;$('avgLabel').textContent=p.base;
 $('avgVal').innerHTML=unit((idx?'':'約 ')+fmt(p.mean),'°C');$('diamLabel').textContent=idx?'赤道直徑':'直徑';$('diamVal').innerHTML=idx?unit(fmt(p.diameter),'km'):unit('約 140 萬','km');
 $('lensLabel').textContent=idx?'距日半長軸':'歷史耀斑峰值';$('lensValue').innerHTML=idx?p.orbit[0].toFixed(3)+' <em>AU</em>':'X8.7 <em>GOES</em>';
 lens.setAttribute('aria-label',$('lensLabel').textContent+' '+$('lensValue').textContent+'。可拖曳或用方向鍵移動，Home 鍵復位');
 $('compactTitle').textContent=p.name+' · '+(idx?'':'約 ')+fmt(p.mean)+' °C';
 $('globeHit').setAttribute('aria-label','開啟'+p.name+' 3D 演示');
 $('passage').children[0].disabled=!idx;$('passage').children[1].disabled=idx===8;
 ensureRibbon();[...$('ribbon').children].forEach((e,i)=>e.setAttribute('aria-pressed',String(i===idx)));
 const wrap=$('ribbon'),active=wrap.children[idx];if(wrap.scrollWidth>wrap.clientWidth){const target=active.offsetLeft-wrap.offsetLeft+active.offsetWidth/2-wrap.clientWidth/2;wrap.scrollTo({left:Math.max(0,target),behavior:'instant'})}
 updateScrollEdges(wrap);
 renderCards();bgDirty=true;setLensPosition();invalidateScene();document.title=p.name+' · 宇宙氣象台';
}
let moonLimit=48;
function renderMoons(){
 const p=BODIES[route.host],all=moonsOf(route.host);
 $('moons').innerHTML='<div class="page-head"><div><span class="kicker">SATELLITE ATLAS</span><h1>衛星圖鑑</h1><p>八大行星的天然衛星 · 本版收錄 456 顆</p></div></div><div class="host-strip" aria-label="選擇母行星">'+BODIES.slice(1).map((q,i)=>'<button data-host="'+(i+1)+'" aria-pressed="'+(route.host===i+1)+'">'+portrait(q)+safe(q.name)+'</button>').join('')+'</div><section class="moon-shell"><div class="moon-top"><div><h2>'+safe(p.name)+'的衛星</h2><div id="moonCount" class="searchcount"></div></div><label class="search">'+icon('search')+'<input type="search" autocomplete="off" id="moonSearch" value="'+safe(moonQuery)+'" placeholder="搜尋中英文名稱或編號" aria-label="搜尋衛星名稱或編號" '+(!all.length?'disabled':'')+'></label></div><div id="moonResults"></div></section>';
 updateMoonResults();document.title=p.name+'的衛星 · 宇宙氣象台';
}
function updateMoonResults(){
 const p=BODIES[route.host],all=moonsOf(route.host),needle=keyify(moonQuery),items=all.filter(m=>!needle||moonKey(m).includes(needle));
 $('moonCount').textContent=needle?items.length+' / '+all.length+' 顆':p.en.toUpperCase()+'  /  '+all.length+' 顆';
 const tiles=items.slice(0,moonLimit).map(m=>'<button class="moontile" data-moon="'+safe(m.id)+'">'+(m.photo?'<img loading="lazy" width="48" height="48" alt="" src="'+asset('sm-'+m.id)+'">':'<span class="moon-placeholder">'+icon('moons')+'</span>')+'<span><b>'+safe(moonTitle(m))+'</b><small>'+safe([m.name!==moonTitle(m)?m.name:'',m.designation!==moonTitle(m)?m.designation:'',m.number||m.year].filter(Boolean).join(' · '))+'</small></span>'+icon('right')+'</button>').join('');
 $('moonResults').innerHTML=items.length?'<div class="moongrid">'+tiles+'</div>'+(items.length>moonLimit?button('moreMoons','顯示更多（餘下 '+(items.length-moonLimit)+' 顆）','plus','action more'):''):'<div class="empty">'+(all.length?'找不到符合「'+safe(moonQuery)+'」的衛星。':p.name+'沒有天然衛星。')+'</div>';
}
function renderSourceList(){
 const body=route.page==='observations'?3:route.body,p=BODIES[body];
 if(route.page==='moons')return '<p class="lede">衛星名單、平均半徑及軌道採用原版圖鑑收錄的資料。任務照片的個別署名見各衛星詳情。</p>'+['discovery','elements','physical'].map(reflink).join('')+external('NASA · 月球資料','https://science.nasa.gov/moon/facts/');
 const links=body?[p.id+'Sheet','means','diameters','definitions',...p.temps.map(t=>t.source),...p.winds.map(w=>w[3]),p.mission.source,'standard','suit']:['sun','sdo','goes','geomagnetic'];
 if(p.id==='mars')links.push('rems','remsPds');if(p.id==='earth')links.push('hko');
 return '<p class="lede">'+(body?'首頁均溫採用 NASA 跨行星比較表。分層溫度、測站紀錄及任務觀測保留各自的量度條件。':'太陽日面沿用 NASA／SDO 歷史影像。太陽及地磁活動讀數來自 NOAA。')+'</p><h3>數據與觀測</h3>'+[...new Set(links.filter(Boolean))].map(reflink).join('')+'<h3>影像與玻璃效果</h3><p class="fine">八顆行星貼圖由 Solar System Scope / INOVE 製作，採用 CC BY 4.0 授權。地球沿用原版合成的靜態雲層。本版重新壓縮貼圖，並製作縮圖、光照和球面投影。土星環取自 NASA VTAD，太陽與衛星影像按各項署名展示。</p>'+['art','artLicense','saturnRings','sdo','glass'].map(reflink).join('');
}
function catalogMarkup(){
 return '<div class="cataloggrid">'+BODIES.map((p,i)=>'<button class="catalogitem" data-body="'+i+'" aria-pressed="'+(i===route.body)+'">'+portrait(p)+'<span><b>'+p.name+'</b> <small>'+p.en+' · '+(i?p.orbit[0].toFixed(3)+' AU':'太陽系恆星')+'</small><span class="deg">'+(i?'':'約 ')+fmt(p.mean)+' °C</span><small class="mini-info">'+safe(p.base)+' · '+safe(p.condition)+'</small></span>'+icon('right')+'</button>').join('')+'</div>';
}
function stationResults(){
 const term=keyify(stationQuery),available=availableStations(),values=available.map(stationInfo).filter(s=>!term||keyify(s.join(' ')).includes(term)).sort((a,b)=>a[1].localeCompare(b[1],'zh-HK'));
 return values.length?values.map(([id,name])=>{const t=observations.temp.value[id],rh=observations.rh.value[id];return '<button class="stationchoice" data-station="'+safe(id)+'"><span><b>'+safe(name)+'</b><small>'+safe(id)+'</small></span><span class="reading">'+(t?fmt(t.value)+' °C':'氣溫待報')+'<small>'+(rh?fmt(rh.value)+'%':'濕度待報')+'</small></span>'+icon(id===selectedStation?'check':'right')+'</button>'}).join(''):'<p class="empty">找不到符合的觀測站。</p>';
}
function forecastBody(){
 const f=observations.forecast,rec=f.value,today=hkDate(Date.now()).slice(0,10);const active=rec.days.filter(x=>x.date>=today).slice(0,7);
 const day=r=>{const wd='日一二三四五六'[new Date(r.date+'T12:00:00Z').getUTCDay()];
 const range=[r.low==null?'':'低 '+fmt(r.low)+'°',r.high==null?'':'高 '+fmt(r.high)+'°C'].filter(Boolean).join('　');
 return '<article class="outlook"><div class="hrow"><b>'+safe(r.date)+'（'+wd+'）</b><strong>'+range+'</strong></div><p>'+safe(r.weather)+'</p><div class="fine">'+safe(r.wind)+'</div><div class="fine">'+safe([r.rhLow!==null&&r.rhHigh!==null?'相對濕度 '+fmt(r.rhLow)+'–'+fmt(r.rhHigh)+'%':'',r.psr?'顯著降雨概率 '+r.psr:''].filter(Boolean).join(' · '))+'</div></article>'};
 return '<div class="hrow"><span class="fine">發出時間 '+hkDate(rec.at)+' HKT</span>'+feedButton(['forecast'],'refreshForecast','重新整理')+'</div><p class="data-state">'+safe(statusText(['forecast']))+'</p>'+(active.length?active.map(day).join(''):'<p class="empty">已有預報已過期，暫無有效預報日。</p><details><summary>查看上次預報（歷史紀錄）</summary>'+rec.days.slice(0,7).map(day).join('')+'</details>')+importLink(['forecast'])+reflink('hko');
}
function moonBody(m){
 const lead=m.photo?'<button class="photo-open" data-photo="'+safe(m.id)+'" aria-label="放大'+safe(moonTitle(m))+'影像"><img alt="'+safe(m.photo.caption)+'" '+moonPhotoSrc(m.id)+'><span>'+icon('expand')+'放大</span></button><p class="photo-info">'+safe(m.photo.caption)+'<small>'+safe(m.photo.credit)+'</small></p>':'<p class="fine">本版圖鑑暫未收錄這顆衛星的近照。</p>';
 const rows=[['英文名稱',m.name],['永久編號',m.number],['臨時編號',m.designation],['發現年份',m.year],['發現者',m.discoverer],['平均半徑',m.radius?fmt(m.radius)+' 公里':''],['軌道半長軸',m.axis?fmt(m.axis)+' 公里':''],['平均公轉週期',m.period?fmt(m.period)+' 地球日':'']];
 return lead+(m.note?'<p class="lede">'+safe(m.note)+'</p>':'')+'<h3>觀測資料</h3>'+facts(rows)+'<h3>資料來源</h3>'+(m.science?external('NASA · '+moonTitle(m),m.science):'')+(m.photo?external(m.photo.title,m.photo.source):'')+reflink('discovery')+(m.axis||m.period?reflink('elements'):'')+(m.radius?reflink('physical'):'');
}
function feedFileBody(keys){
 const names={temp:'分區氣溫 CSV',rh:'分區濕度 CSV',forecast:'全港預報 JSON',current:'現時天氣 JSON',localWeather:'本港天氣預測 JSON',warnings:'天氣警告摘要 JSON',warningDetails:'天氣警告詳情 JSON',flares:'太陽耀斑 JSON',kp:'地磁指數 JSON',rover:'好奇號 REMS JSON'};
 return '<p class="lede">如果瀏覽器無法直接更新，可開啟官方資料，儲存 CSV 或 JSON 後載入。畫面會保留檔案內的觀測時間。</p>'+keys.filter(k=>FEEDS[k]).map(k=>'<div class="import-row">'+external(names[k],FEEDS[k][0])+'<label class="smallbtn">選取檔案<input type="file" data-feedfile="'+safe(k)+'" aria-label="載入'+safe(names[k])+'" accept=".csv,.json,.txt,text/csv,application/json,text/plain"></label></div>').join('')+'<p id="importStatus" role="status" class="fine"></p>';
}
let sheetFocus=null,sheetFocusSelector=null,sheetExitAnimation=null,forecastDayAnimation=null;
let sheetEntryFrame=0,sheetRefreshTimer=0, sheetContentSettlesAt=0;
const savedSheetScroll=new Map();
function animateForecastDay(body,previousDate,date){
 if(motion.matches)return;
 const content=body.querySelector('.forecast-day-content');
 if(!content?.animate)return;
 const direction=date>previousDate?1:-1;
 forecastDayAnimation=content.animate(
  [{opacity:.45,transform:'translateX('+(direction*10)+'px)'},{opacity:1,transform:'translateX(0)'}],
  {duration:240,easing:'cubic-bezier(.2,.75,.25,1)'}
 );
}
function renderSheet(prev=[]){
 const stack=route.sheets,top=stack.at(-1),previous=prev.at(-1);
 const dialog=$('sheet'),sheetBody=$('sheetBody'),closeButton=$('sheetClose');
 clearTimeout(sheetRefreshTimer);
 sheetContentSettlesAt=0;
 forecastDayAnimation?.cancel();
 forecastDayAnimation=null;
 if(prev.length)savedSheetScroll.set(prev.join('|'),sheetBody.scrollTop);
 if(!top){
  cancelAnimationFrame(sheetEntryFrame);
  const finish=()=>{if(route.sheets.length)return;dialog.close();sheetExitAnimation?.cancel();sheetExitAnimation=null;dialog.classList.remove('weather-closing');document.body.classList.remove('has-sheet');const target=sheetFocus?.isConnected?sheetFocus:sheetFocusSelector?document.querySelector(sheetFocusSelector):null;if(target)target.focus({preventScroll:true});else $('sheetClose').blur();sheetFocus=null;sheetFocusSelector=null;observeWeatherMotion()};
  if(dialog.open){
   if((mobileObservations.matches||dialog.dataset.weather==='true')&&!motion.matches&&dialog.animate){
    const mobile=mobileObservations.matches;
    const start=getComputedStyle(dialog).transform;
    const distance=mobile?Math.max(0,innerHeight-dialog.getBoundingClientRect().top):24;
    dialog.classList.add('weather-closing');
    sheetExitAnimation=dialog.animate(
     mobile?[{transform:start},{transform:'translateY('+distance+'px) '+(start==='none'?'':start)}]:
     [{opacity:1,transform:'translateY(0) scale(1)'},{opacity:0,transform:'translateY(24px) scale(.96)'}],
     {duration:220,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}
    );
    sheetExitAnimation.finished.then(finish).catch(()=>{});
   }else finish();
  }
  currentPhoto=null;return;
 }
 if(sheetExitAnimation){sheetExitAnimation.cancel();sheetExitAnimation=null}dialog.classList.remove('weather-closing');
 const wasOpen=dialog.open;if(!wasOpen){sheetFocus=document.activeElement;const d=sheetFocus?.dataset;sheetFocusSelector=d?.day?'[data-day="'+d.day+'"]':d?.warning?'[data-warning="'+d.warning+'"]':d?.act?'[data-act="'+d.act+'"]':null;savedSheetScroll.clear()}
 const [kind,id]=top.split(':');let title='',kicker='',body='';
 const revealWeather=kind==='day'||kind==='currentWeather';
 dialog.dataset.weather=String(revealWeather||kind==='warning');
 dialog.classList.toggle('weather-sheet-reveal',revealWeather);
 if(kind==='catalog'){title='天體列表';kicker='CELESTIAL CATALOGUE';body=catalogMarkup()}
 else if(kind==='sources'){title='資料及影像來源';kicker='REFERENCES';body=renderSourceList()}
 else if(kind==='station'){title='搜尋香港觀測站';kicker='HONG KONG OBSERVATORY';body='<label class="search">'+icon('search')+'<input id="stationSearch" autocomplete="off" type="search" placeholder="地名、測站或英文名稱" aria-label="搜尋觀測站" value="'+safe(stationQuery)+'"></label><div class="stationlist" id="stationList">'+stationResults()+'</div>'}
 else if(kind==='forecast'){title='香港七天天氣預報';kicker='HONG KONG FORECAST';body=forecastBody()}
 else if(kind==='day'){title=weekday(id)+' · '+id.slice(5).replace('-','月')+'日';kicker='DAILY FORECAST';body=forecastDayBody(id)}
 else if(kind==='warning'){title='天氣警告';kicker='OFFICIAL WEATHER WARNING';body=warningBody(id)}
 else if(kind==='currentWeather'){title='本港天氣';kicker='HONG KONG WEATHER';body=currentWeatherBody()}
 else if(kind==='files'){title='載入官方資料檔';kicker='OBSERVATION DATA';body=feedFileBody((id||'').split(','))}
 else if(kind==='moon'){const m=MOON_INDEX.get(id);if(!m)return;title=moonTitle(m);kicker=m.name&&m.name!==title?m.name.toUpperCase():BODIES[route.host].en.toUpperCase()+' / SATELLITE';body=moonBody(m)}
 else if(kind==='photo'){const m=MOON_INDEX.get(id);if(!m?.photo)return;title=moonTitle(m)+'影像';kicker='MISSION PHOTOGRAPH';body='<div class="photozoom" id="photoZoom"><img id="photoImage" '+moonPhotoSrc(id)+' alt="'+safe(m.photo.caption)+'"></div><div class="btnrow photo-tools">'+button('photoOut','縮小','minus','smallbtn')+'<output id="photoFactor" class="num">1×</output>'+button('photoIn','放大','plus','smallbtn')+button('photoReset','重設','reset','smallbtn')+'</div><p class="photo-info">'+safe(m.photo.caption)+'<small>'+safe(m.photo.credit)+'</small></p>'}
 const dateChanged=wasOpen&&kind==='day'&&previous?.startsWith('day:')&&previous!==top;
 $('sheetTitle').textContent=title;
 $('sheetKicker').textContent=kicker;
 if(dateChanged)patchWeatherMarkup(sheetBody,body);
 else sheetBody.innerHTML=body;
 $('sheetBack').hidden=stack.length<=1;
 if(!wasOpen){
  closeButton.toggleAttribute('autofocus',dialog.dataset.weather==='true');
  document.body.classList.add('has-sheet');
  const slide=revealWeather&&mobileObservations.matches&&!motion.matches;
  dialog.classList.toggle('sheet-before-open',slide);
  dialog.showModal();
  if(slide){
   // Establish the off-screen position in the native top layer before starting the transition.
   sheetEntryFrame=requestAnimationFrame(()=>{
    sheetEntryFrame=requestAnimationFrame(()=>dialog.classList.remove('sheet-before-open'));
   });
  }
 }
 if(kind==='photo')initPhoto();else currentPhoto=null;
 sheetBody.scrollTop=stack.length<prev.length?savedSheetScroll.get(stack.join('|'))||0:0;
 if(kind==='station'&&matchMedia('(pointer:fine)').matches)$('stationSearch').focus({preventScroll:true});
 else if(dateChanged){
  const dayButton=sheetBody.querySelector('[data-day="'+id+'"]');
  if(dayButton&&document.activeElement!==dayButton)dayButton.focus({preventScroll:true});
  animateForecastDay(sheetBody,previous.slice(4),id);
 }else if(document.activeElement!==closeButton)closeButton.focus({preventScroll:true});
 // Let the first paint or date transition settle before late feed results change the text.
 if(dialog.dataset.weather==='true'&&(!wasOpen||dateChanged)){
  const settleTime=wasOpen?240:mobileObservations.matches?(revealWeather?320:240):460;
  sheetContentSettlesAt=performance.now()+settleTime;
 }
 observeWeatherMotion();
}
function refreshFeedSheet(top){
 if(top==='station'&&$('stationList')){$('stationList').innerHTML=stationResults();return}
 if(top==='forecast'){const el=$('sheetBody'),t=el.scrollTop,open=el.querySelector('details')?.open,act=el.contains(document.activeElement)?document.activeElement.dataset.act:null;el.innerHTML=forecastBody();if(open&&el.querySelector('details'))el.querySelector('details').open=true;el.scrollTop=t;if(act)el.querySelector('[data-act="'+act+'"]')?.focus({preventScroll:true})}
 if(/^(day|warning|currentWeather)(:|$)/.test(top||'')){
  clearTimeout(sheetRefreshTimer);
  const remaining=sheetContentSettlesAt-performance.now();
  if(remaining>0){
   sheetRefreshTimer=setTimeout(()=>{
    if(route.sheets.at(-1)===top)refreshFeedSheet(top);
   },Math.ceil(remaining));
   return;
  }
  const [kind,id]=top.split(':');
  const body=$('sheetBody'),active=document.activeElement;
  const day=body.contains(active)?active.dataset.day:null;
  patchWeatherMarkup(body,kind==='day'?forecastDayBody(id):kind==='warning'?warningBody(id):currentWeatherBody());
  if(day&&!active.isConnected)body.querySelector('[data-day="'+day+'"]')?.focus({preventScroll:true});
  observeWeatherMotion();
 }
}
function initPhoto(){
 const box=$('photoZoom'),img=$('photoImage'),pts=new Map();let scale=1,x=0,y=0,tapped=0,moved=false,origin;
 function draw(){
  const bw=box.clientWidth,bh=box.clientHeight,ratio=img.naturalWidth?Math.min(bw/img.naturalWidth,bh/img.naturalHeight):1;
  x=clamp(x,-Math.max(0,((img.naturalWidth*ratio||bw)*scale-bw)/2),Math.max(0,((img.naturalWidth*ratio||bw)*scale-bw)/2));
  y=clamp(y,-Math.max(0,((img.naturalHeight*ratio||bh)*scale-bh)/2),Math.max(0,((img.naturalHeight*ratio||bh)*scale-bh)/2));
  img.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';$('photoFactor').textContent=fmt(scale,1)+'×';
 }
 const zoom=f=>{scale=clamp(scale*f,1,6);draw()};currentPhoto={zoom,reset(){scale=1;x=y=0;draw()}};
 const distance=()=>{const [a,b]=pts.values();return b?Math.hypot(a.x-b.x,a.y-b.y):0};
 box.addEventListener('pointerdown',e=>{const p={x:e.clientX,y:e.clientY};if(!pts.size){moved=false;origin=p}else moved=true;pts.set(e.pointerId,p);box.setPointerCapture(e.pointerId)});
 box.addEventListener('pointermove',e=>{const old=pts.get(e.pointerId);if(!old)return;const d=distance(),p={x:e.clientX,y:e.clientY};pts.set(e.pointerId,p);
  if(Math.hypot(p.x-origin.x,p.y-origin.y)>4)moved=true;
  if(pts.size===2&&d>2)zoom(distance()/d);else if(scale>1){x+=p.x-old.x;y+=p.y-old.y;draw()}});
 box.addEventListener('pointerup',e=>{pts.delete(e.pointerId);if(!pts.size&&!moved){const now=performance.now();if(tapped&&now-tapped<320){scale=scale>1?1:2.5;draw()}tapped=now}});
 box.addEventListener('pointercancel',e=>{pts.delete(e.pointerId)});box.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15)},{passive:false});
}

const DAY=86400000,EPOCH=946728000000;
const orbitState={days:(Date.now()-EPOCH)/DAY,rate:30,actualRate:30,playing:!motion.matches,selected:3,frame:0,last:0,lastDate:'',cached:null,pulse:null,points:[],marker:null,flight:null,observer:null};
function projectionFor(p){
 const [a,e,i,node,peri,L,days]=p.orbit,ang=(peri-node)*rad,n=node*rad,c=Math.cos(i*rad),b=a*Math.sqrt(1-e*e);
 const xx=a*(Math.cos(ang)*Math.cos(n)-Math.sin(ang)*c*Math.sin(n)),xy=b*(-Math.sin(ang)*Math.cos(n)-Math.cos(ang)*c*Math.sin(n)),yx=a*(Math.cos(ang)*Math.sin(n)+Math.sin(ang)*c*Math.cos(n)),yy=b*(-Math.sin(ang)*Math.sin(n)+Math.cos(ang)*c*Math.cos(n));
 return {a,at(E){const m=Math.cos(E)-e,s=Math.sin(E);return[xx*m+xy*s,yx*m+yy*s]},
 pos(t){const m=((L-peri)*rad+(t%days)*TAU/days)%TAU;let E=m;for(let i=0;i<7;i++){const d=(E-e*Math.sin(E)-m)/(1-e*Math.cos(E));E-=d;if(Math.abs(d)<1e-13)break}return this.at(E)}};
}
const projections=BODIES.slice(1).map(projectionFor);
function orbitPanel(){
 const o=orbitState,p=BODIES[o.selected];
 return '<div class="card"><h3>模擬速度</h3><div class="btnrow speed"><button class="iconbutton" data-act="orbitPlay" aria-label="'+(o.playing?'暫停模擬':'繼續模擬')+'" title="'+(o.playing?'暫停模擬':'繼續模擬')+'">'+icon(o.playing?'pause':'play')+'</button>'+[1,30,365].map(n=>'<button class="smallbtn" data-speed="'+n+'" aria-pressed="'+(o.rate===n)+'">'+n+' 日/秒</button>').join('')+'</div><p class="note">公轉週期按比例顯示，軌道間距已壓縮。</p></div><div class="card"><h3>選擇行星</h3><div class="orbit-select">'+BODIES.slice(1).map((b,i)=>'<button class="chip" aria-pressed="'+(o.selected===i+1)+'" data-orbitbody="'+(i+1)+'">'+b.name+'</button>').join('')+'</div><div class="orbit-summary">'+portrait(p)+'<div><strong>'+p.name+'</strong><p>'+p.en+' · '+p.group+'</p></div></div>'+facts([['軌道半長軸',p.orbit[0].toFixed(3)+' AU'],['恆星公轉週期',fmt(p.orbit[6])+' 地球日'],['赤道直徑',fmt(p.diameter)+' km']])+button('orbitDetail','查看'+p.name+'氣象','ne','textbtn')+'</div>';
}
function renderOrbit(){
 const last=$('orbitCanvas');if(orbitState.observer&&last)orbitState.observer.unobserve(last);
 $('orbit').innerHTML='<div class="page-head"><div><span class="kicker">ORBITAL MECHANICS</span><h1>太陽系軌道</h1><p>八顆行星共用一個模擬時鐘，以 J2000 軌道根數推演。</p></div></div><div class="orbit-layout"><div class="orbit-plot"><canvas id="orbitCanvas" aria-label="八大行星軌道模擬，亦可使用旁邊的行星按鈕選擇。"></canvas><div class="plot-hud"><span>模擬日期</span><time id="simDay"></time></div></div><div class="orbit-aside" id="orbitPanel">'+orbitPanel()+'</div></div>';
 orbitState.cached=null;orbitState.last=0;orbitState.lastDate='';$('simDay').textContent=new Date(EPOCH+orbitState.days*DAY).toISOString().slice(0,10)+' UTC';document.title='太陽系軌道 · 宇宙氣象台';
 const c=$('orbitCanvas');orbitState.observer??=new ResizeObserver(()=>{orbitState.cached=null;wakeOrbit()});orbitState.observer.observe(c);
 c.addEventListener('click',e=>{const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 const best=orbitState.points.map((p,j)=>({i:j+1,d:Math.hypot(p.x-x,p.y-y)})).filter(q=>q.d<25).sort((a,b)=>a.d-b.d)[0];if(best)pickOrbit(best.i)});
 wakeOrbit();
}
function updateOrbitPanel(){const el=$('orbitPanel');if(!el)return;const d=document.activeElement?.dataset,selector=d?.speed?'[data-speed="'+d.speed+'"]':d?.orbitbody?'[data-orbitbody="'+d.orbitbody+'"]':d?.act==='orbitPlay'?'[data-act="orbitPlay"]':null;
 el.innerHTML=orbitPanel();if(selector)el.querySelector(selector)?.focus({preventScroll:true})}
function pickOrbit(i){const o=orbitState;o.flight=!motion.matches&&o.marker?{at:performance.now(),from:{...o.marker}}:null;o.selected=i;o.cached=null;updateOrbitPanel();wakeOrbit()}
function setOrbitSpeed(n){const o=orbitState;if(o.rate===n)return;
 o.pulse=!motion.matches?{at:performance.now(),from:o.actualRate,to:n,out:n>o.rate}:null;o.rate=n;if(!o.pulse)o.actualRate=n;updateOrbitPanel();wakeOrbit()}
function wakeOrbit(){if(route.page==='orbit'&&!document.hidden&&!orbitState.frame)orbitState.frame=requestAnimationFrame(drawOrbit)}
function makeChartCache(w,h,dpr){
 const img=offscreen();img.width=Math.round(w*dpr);img.height=Math.round(h*dpr);const c=img.getContext('2d');c.scale(dpr,dpr);
 c.fillStyle='#0c1722';c.fillRect(0,0,w,h);if(skyArt){c.globalAlpha=.58;c.drawImage(skyArt,0,0,w,h);c.globalAlpha=1}
 const cx=w/2,cy=(h+19)/2,side=Math.min(w-16,h-43);
 const point=(pair,pr)=>{const s=side*.46*(.14+.82*Math.log(pr.a/.38709893)/Math.log(30.06896348/.38709893))/pr.a;return{x:cx+pair[0]*s,y:cy-pair[1]*s}};
 c.lineWidth=.65;c.strokeStyle='#7895a336';c.setLineDash([2,6]);c.beginPath();c.moveTo(cx,28);c.lineTo(cx,h-7);c.moveTo(10,cy);c.lineTo(w-10,cy);c.stroke();c.setLineDash([]);
 for(const [i,pr] of projections.entries()){
  c.lineWidth=i+1===orbitState.selected?1.2:.75;c.strokeStyle=i+1===orbitState.selected?BODIES[i+1].tint+'a6':'#91a2b372';c.beginPath();
  for(let j=0;j<=160;j++){const p=point(pr.at(j/160*TAU),pr);if(j)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y)}c.stroke();
 }
 const sun=c.createRadialGradient(cx,cy,1,cx,cy,18);sun.addColorStop(0,'#ffcc80bd');sun.addColorStop(1,'#edce8800');c.fillStyle=sun;c.fillRect(cx-18,cy-18,36,36);c.fillStyle='#ffcf84';c.beginPath();c.arc(cx,cy,4.3,0,TAU);c.fill();
 return {img,w,h,dpr,cx,cy,side,point};
}
function drawOrbit(now){
 const o=orbitState;o.frame=0;if(route.page!=='orbit'||document.hidden||route.sheets.length){o.last=0;return}
 const canvas=$('orbitCanvas');if(!canvas)return;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const dt=o.last?Math.min(.16,(now-o.last)/1000):0;o.last=now;const prev=o.actualRate;let wave=1;
 if(o.pulse){wave=clamp((now-o.pulse.at)/880,0,1);const s=clamp((now-o.pulse.at)/720,0,1);o.actualRate=o.pulse.from+(o.rate-o.pulse.from)*s*s*(3-2*s);if(wave>=1)o.pulse=null}
 if(o.playing)o.days+=dt*(o.actualRate+prev)*.5;
 const d=Math.min(devicePixelRatio||1,2);
 if(!o.cached||o.cached.w!==w||o.cached.h!==h||o.cached.dpr!==d){o.cached=makeChartCache(w,h,d);canvas.width=o.cached.img.width;canvas.height=o.cached.img.height}
 const cc=o.cached,c=canvas.getContext('2d');c.setTransform(1,0,0,1,0,0);c.drawImage(cc.img,0,0);c.setTransform(d,0,0,d,0,0);
 if(o.pulse){c.strokeStyle='rgba(156,226,211,'+Math.sin(wave*Math.PI)*.42+')';c.lineWidth=2;c.beginPath();c.arc(cc.cx,cc.cy,cc.side*.5*(o.pulse.out?wave:1-wave),0,TAU);c.stroke()}
 o.points=projections.map((pr,i)=>{const point=cc.point(pr.pos(o.days),pr);c.fillStyle=BODIES[i+1].tint;c.beginPath();c.arc(point.x,point.y,i+1===o.selected?5:3.6,0,TAU);c.fill();return point});
 const target=o.points[o.selected-1];let m=target;
 if(o.flight){const t=clamp((now-o.flight.at)/440,0,1),k=t*t*(3-2*t);m={x:o.flight.from.x+(target.x-o.flight.from.x)*k,y:o.flight.from.y+(target.y-o.flight.from.y)*k};if(t>=1)o.flight=null}
 o.marker=m;c.strokeStyle=BODIES[o.selected].tint;c.lineWidth=1.3;c.beginPath();c.arc(m.x,m.y,10,0,TAU);c.stroke();
 c.font='12px sans-serif';c.fillStyle='#edf6f4';c.textAlign=m.x>w-66?'right':'left';c.fillText(BODIES[o.selected].name,m.x+(m.x>w-66?-14:14),m.y+4);
 const day=new Date(EPOCH+o.days*DAY).toISOString().slice(0,10);if(o.lastDate!==day){o.lastDate=day;$('simDay').textContent=day+' UTC'}
 if(o.playing||o.flight||o.pulse)wakeOrbit();
}

const pageScroll=new Map(),docId='cw-'+Math.random().toString(36).slice(2);
let noHistory=false,suppressClickUntil=0,lastToday=hkDate(Date.now()).slice(0,10);
try{history.scrollRestoration='manual';history.replaceState({cw:docId,r:route},'')}catch{noHistory=true}
function change(patch,push=true){
 const next={...route,...patch};
 if(!noHistory){try{history[push?'pushState':'replaceState']({cw:docId,r:next},'')}catch{noHistory=true}}
 applyRoute(next);
}
function stepBack(all=false){
 if(sheetExitAnimation||($('sheet').open&&!route.sheets.length))return;
 const n=all?route.sheets.length:1;
 if(!noHistory){history.go(-n);return}
 if(route.sheets.length)change({sheets:route.sheets.slice(0,-n)},false);else if(route.viewer)change({viewer:false},false);else change({page:'home'},false);
}
window.addEventListener('popstate',e=>{if(e.state?.cw===docId){cancelLayerTransition();applyRoute(e.state.r)}});
function openSheet(name){if(route.sheets.at(-1)===name)return;if(name==='station')stationQuery='';change({sheets:[...route.sheets,name]})}
function nav(page){
 if(layerTransition)return;
 if(page==='home'&&route.page==='observations'){closeObservations();return}
 if(route.viewer||route.sheets.length)return;
 if(page==='moons'){const host=route.page==='observations'?3:route.body||3;if(route.page!==page){moonQuery='';moonLimit=48;change({page,host})}}
 else if(page!==route.page){if(page==='orbit')orbitState.selected=route.page==='observations'?3:route.body||3;change({page})}
 else window.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'});
}
function setPlanet(i){
 if(!Number.isInteger(i)||i<0||i>8)return;
 const hadSheet=route.sheets.length;
 if(hadSheet&&!noHistory){
  // Close the catalogue's browser history entry, then select on the restored observation page.
  addEventListener('popstate',()=>change({page:'home',body:i,host:i||3,sheets:[]},false),{once:true});history.go(-hadSheet);
 }else change({page:'home',body:i,host:i||3,sheets:[]},route.page!=='home'&&!hadSheet);
}
function applyRoute(next,initial=false){
 if(next.page==='observations'&&!mobileObservations.matches)next={...next,page:'home',body:3};
 if(rebound&&route.page!==next.page){rebound.cancel();rebound=null;pullOrigin=0}
 const prev=route,pageChanged=initial||prev.page!==next.page,planetChanged=initial||prev.body!==next.body;
 if(!initial&&pageChanged)pageScroll.set(prev.page,window.scrollY);
 route=next;
 syncObservationLayout();
 if(prev.viewer&&!next.viewer)scopeView(false);
 if(pageChanged){for(const id of ['home','orbit','moons','observations'])$(id).hidden=id!==next.page;document.querySelectorAll('[data-nav]').forEach(b=>{if(b.dataset.nav===(next.page==='observations'?'home':next.page))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})}
 scene.active=next.page==='home'&&!next.sheets.length;
 if(!scene.active)scene.last=0;
 if(next.page==='home'&&(pageChanged||planetChanged)){
  renderPlanet();
  if(planetChanged&&!initial&&!motion.matches)$('heroCopy').animate?.([{opacity:.55,translate:'7px 0'},{opacity:1,translate:'0 0'}],{duration:260,easing:'ease-out'});
 }else if(next.page==='observations'&&pageChanged){renderCards(3);document.title='地球觀測數據 · 宇宙氣象台'}
 else if(next.page==='orbit'&&pageChanged)renderOrbit();
 else if(next.page==='moons'&&(pageChanged||prev.host!==next.host))renderMoons();
 if(next.viewer&&!prev.viewer)scopeView(true);
 if(initial||JSON.stringify(prev.sheets)!==JSON.stringify(next.sheets))renderSheet(prev.sheets);
 if(!next.sheets.length&&next.page==='orbit')wakeOrbit();
 if(!next.viewer&&prev.viewer)updateFeedCards();
 if(pageChanged&&!initial){window.scrollTo(0,next.page==='observations'||prev.page==='observations'?0:pageScroll.get(next.page)||0);$('content').focus({preventScroll:true})}
 if(next.page==='home')requestAnimationFrame(()=>{sizeScene();invalidateScene()});
 observeWeatherMotion();
 updateCompact();
}
function updateCompact(){const label=$('compactTitle');label.hidden=route.viewer||route.page!=='home'||stage.getBoundingClientRect().bottom>$('mast').getBoundingClientRect().bottom+5;$('mast').classList.toggle('compact',!label.hidden)}
const actions={
 observations:openObservations,returnPlanets:closeObservations,
 home:()=>nav('home'),orbit:()=>nav('orbit'),moons:()=>nav('moons'),catalog:()=>openSheet('catalog'),sources:()=>openSheet('sources'),prev:()=>setPlanet(route.body-1),next:()=>setPlanet(route.body+1),
 showcase:()=>{if(!route.viewer)change({viewer:true})},exitView:()=>stepBack(),system:()=>setSystem(!scene.system),zoomIn:()=>zoomView(1.28),zoomOut:()=>zoomView(1/1.28),viewReset:resetView,
 viewPlay:()=>{scene.playing=!scene.playing;scene.last=0;updateViewerUI();invalidateScene()},
 station:()=>openSheet('station'),forecast:()=>openSheet('forecast'),currentWeather:el=>openWeatherDetail('currentWeather',el),refreshHK,refreshSun,refreshForecast:()=>refreshFeed('forecast'),refreshRover:()=>refreshFeed('rover'),
 feedFiles:el=>openSheet('files:'+el.dataset.keys),sheetClose:()=>stepBack(true),sheetBack:()=>stepBack(),photoIn:()=>currentPhoto?.zoom(1.35),photoOut:()=>currentPhoto?.zoom(1/1.35),photoReset:()=>currentPhoto?.reset(),
 orbitDetail:()=>setPlanet(orbitState.selected),orbitPlay:()=>{orbitState.playing=!orbitState.playing;orbitState.last=0;updateOrbitPanel();wakeOrbit()},moreMoons:()=>{moonLimit+=64;updateMoonResults()},
 fullscreen:async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen();else notice('此瀏覽器可使用 3D 演示的滿版檢視。')}catch{notice('目前瀏覽器限制系統全螢幕，可繼續使用滿版演示。')}}
};
document.addEventListener('click',e=>{
 if(layerTransition){e.preventDefault();return}
 const b=e.target.closest('button');if(!b)return;
 if(performance.now()<suppressClickUntil&&b.dataset.act==='showcase'){e.preventDefault();return}
 if(b.dataset.act){actions[b.dataset.act]?.(b);return}
 if(b.dataset.day){openWeatherDetail('day:'+b.dataset.day,b);return}
 if(b.dataset.warning){openWeatherDetail('warning:'+b.dataset.warning,b);return}
 if(b.dataset.nav){nav(b.dataset.nav);return}
 if(b.dataset.body!==undefined){setPlanet(+b.dataset.body);return}
 if(b.dataset.host){if(+b.dataset.host!==route.host){moonQuery='';moonLimit=48;change({host:+b.dataset.host},false)}return}
 if(b.dataset.moon){openSheet('moon:'+b.dataset.moon);return}
 if(b.dataset.photo){openSheet('photo:'+b.dataset.photo);return}
 if(b.dataset.station){selectedStation=b.dataset.station;local.set('station',selectedStation);updateFeedCards();stepBack();return}
 if(b.dataset.viewbody!==undefined){focusBody(+b.dataset.viewbody);return}
 if(b.dataset.speed){setOrbitSpeed(+b.dataset.speed);return}
 if(b.dataset.orbitbody){pickOrbit(+b.dataset.orbitbody)}
});
document.addEventListener('input',e=>{if(e.target.id==='stationSearch'){stationQuery=e.target.value;$('stationList').innerHTML=stationResults()}else if(e.target.id==='moonSearch'){moonQuery=e.target.value;moonLimit=48;updateMoonResults()}});
document.addEventListener('change',async e=>{
 const key=e.target.dataset.feedfile,file=e.target.files?.[0];if(!key||!FEEDS[key]||!file)return;pickingFeedFile=false;
 const label=$('importStatus');try{if(file.size>12000000)throw Error('檔案過大');const raw=await file.text();const f=observations[key];
  parseFeed(key,raw);if(f.controller){f.controller.abort();f.controller=null}storeFeed(key,raw,'file');feedChanged();if(label)label.textContent='已載入官方資料檔。';
 }catch{if(label)label.textContent='未能辨認這份資料，請選擇相應的官方 CSV 或 JSON 檔。'}
 e.target.value='';
});
$('sheet').addEventListener('cancel',e=>{e.preventDefault();stepBack()});
$('sheet').addEventListener('click',e=>{if(e.target!==$('sheet'))return;const r=$('sheet').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)stepBack(true)});
document.addEventListener('keydown',e=>{
 if(layerTransition){e.preventDefault();return}
 if(route.sheets.length||e.target.matches('input,select,textarea')||e.target.closest('.forecast-track,.warning-track')||e.altKey||e.ctrlKey||e.metaKey)return;
 if(scene.viewer){
  if(e.key==='Tab'){const buttons=[...stage.querySelectorAll('button:not([disabled])')].filter(b=>b.offsetParent!==null&&b.tabIndex>=0);const first=buttons[0],last=buttons.at(-1);
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}return}
  if(e.key==='Escape')stepBack();else if(e.key==='+'||e.key==='=')zoomView(1.2);else if(e.key==='-')zoomView(1/1.2);else if(e.key==='Home')resetView();
  else if(e.key==='ArrowLeft')rotateView(-15,0);else if(e.key==='ArrowRight')rotateView(15,0);else if(e.key==='ArrowUp')rotateView(0,-15);else if(e.key==='ArrowDown')rotateView(0,15);else return;
  e.preventDefault();
 }else if(route.page==='home'&&e.target!==lens&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();setPlanet(route.body+(e.key==='ArrowLeft'?-1:1))}
});

// The same data DOM moves between desktop inline layout and the mobile upper page.
function syncObservationLayout(){
 const open=route.page==='observations';
 const data=$('observationData'),slot=open?$('observationSlot'):$('home');
 if(data.parentElement!==slot)slot.append(data);
 data.hidden=false;
 document.body.classList.toggle('observations-open',open);
}
let layerTransition=false,layerAnimation=null,layerToken=0,layerPull=0,layerCueTimer=0;
function fadeLayerCue(delay=180){
 clearTimeout(layerCueTimer);
 layerCueTimer=setTimeout(()=>{const cue=$('layerCue');cue.classList.add('is-fading');layerCueTimer=setTimeout(()=>{cue.hidden=true},420)},delay);
}
function layerCue(text,progress){
 clearTimeout(layerCueTimer);const cue=$('layerCue'),entering=cue.hidden;cue.classList.remove('is-fading');if(cue.textContent!==text)cue.textContent=text;cue.hidden=false;
 if(entering&&!motion.matches)cue.animate?.([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:200,easing:'ease-out'});
 fadeLayerCue(1600);
 cue.style.setProperty('--progress',String(Math.min(1,Math.abs(progress)/72)));
}
let rebound=null,pullOrigin=0;
const layerShift=y=>'translate3d(0,'+y+'px,0)';
function layerOffset(el){
 const transform=getComputedStyle(el).transform;
 return transform==='none'?0:new DOMMatrixReadOnly(transform).m42;
}
function paintLayerPull(page,dy){
 if(layerTransition||motion.matches)return;
 const el=$(page);
 if(rebound){
  pullOrigin=layerOffset(el);
  rebound.cancel();rebound=null;
 }
 layerPull=pullOrigin+Math.sign(dy)*Math.min(110,Math.abs(dy)*.52);
 el.style.transform=layerShift(layerPull);
 layerCue(Math.abs(dy)>=72?'放手切換頁面':page==='home'?'下拉開啟觀測數據':dy>0?'下拉返回行星頁':'繼續上滑返回行星頁',dy);
}
function resetLayerPull(){
 const from=layerPull;
 if(!from||layerTransition)return;
 layerPull=0;pullOrigin=0;
 fadeLayerCue(0);
 const el=$(route.page);
 el.style.removeProperty('transform');
 if(!motion.matches){
  const animation=el.animate([{transform:layerShift(from)},{transform:layerShift(0)}],{duration:340,easing:'cubic-bezier(.16,1,.3,1)'});
  rebound=animation;
  animation.finished.then(()=>{if(rebound===animation){rebound=null;if(route.page==='home')invalidateScene()}},()=>{});
 }
}
function cancelLayerTransition(){
 layerToken++;layerAnimation?.cancel();layerAnimation=null;layerTransition=false;
 document.body.classList.remove('layer-switching');
 rebound?.cancel();rebound=null;pullOrigin=0;
 for(const id of ['home','observations'])$(id).style.removeProperty('transform');
 layerPull=0;clearTimeout(layerCueTimer);$('layerCue').hidden=true;
}
async function switchObservationLayer(page){
 if(layerTransition)return;
 if(motion.matches){resetLayerPull();change({page},page==='observations');return}
 const token=++layerToken,origin=route.page,out=$(origin),direction=layerPull?Math.sign(layerPull):page==='observations'?1:-1;
 layerTransition=true;document.body.classList.add('layer-switching');
 layerCue(page==='observations'?'地球觀測數據':'返回行星頁',72);
 try{
  const startOffset=rebound?layerOffset(out):layerPull;
  rebound?.cancel();rebound=null;pullOrigin=0;
  layerAnimation=out.animate([{transform:layerShift(startOffset)},{transform:layerShift(direction*Math.max(110,Math.abs(startOffset)))}],{duration:220,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'});
  await layerAnimation.finished;
  if(token!==layerToken)return;
  layerAnimation.cancel();out.style.removeProperty('transform');layerPull=0;
  change({page},page==='observations');
  const distance=Math.min(300,window.innerHeight*.38),incoming=$(page);
  layerAnimation=incoming.animate([{transform:layerShift(-direction*distance)},{transform:layerShift(direction*5),offset:.8},{transform:layerShift(0)}],{duration:560,easing:'cubic-bezier(.16,1,.3,1)'});
  await layerAnimation.finished;
 }catch{/* A back navigation or resize can cancel the active animation. */}
 finally{if(token===layerToken){layerAnimation=null;layerTransition=false;document.body.classList.remove('layer-switching');fadeLayerCue();if(route.page==='home')invalidateScene()}}
}
function openObservations(){
 if(!mobileObservations.matches||route.viewer||route.sheets.length||route.page!=='home'||layerTransition)return;
 swipe=null;travel=0;suppressClickUntil=performance.now()+900;
 switchObservationLayer('observations');
}
function closeObservations(){
 if(route.page!=='observations'||route.sheets.length||layerTransition)return;
 switchObservationLayer('home');
}
function observationGesture(dx,dy){
 if(Math.abs(dy)<18||Math.abs(dy)<Math.abs(dx)*1.5)return 0;
 return dy>0?1:-1;
}
function installObservationGestures(){
 let start=null,lastScrollAt=-Infinity,wheelAt=-Infinity,wheelReady=false,wheelDistance=0;
 const atBottom=()=>window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-6;
 const blocked=target=>target.closest(route.page==='observations'?'input,select,textarea,dialog':'#lens,.ribbon,button:not(#globeHit),a,input,select,textarea,dialog');
 document.addEventListener('touchstart',e=>{
  if(layerTransition||!mobileObservations.matches||route.viewer||route.sheets.length||e.touches.length!==1||blocked(e.target)){start=null;return}
  const t=e.touches[0];start={x:t.clientX,y:t.clientY,top:window.scrollY<=1&&Date.now()-lastScrollAt>180,bottom:atBottom()&&Date.now()-lastScrollAt>180,page:route.page,dy:0};
 },{passive:true});
 document.addEventListener('touchmove',e=>{
  if(!start||e.touches.length!==1){start=null;resetLayerPull();return}
  const t=e.touches[0],dx=t.clientX-start.x,dy=t.clientY-start.y,axis=observationGesture(dx,dy);start.dy=dy;start.axis=axis;
  if(start.page==='home'&&start.top&&axis===1){if(e.cancelable)e.preventDefault();swipe=null;travel=0;paintLayerPull('home',dy)}
  if(start.page==='observations'&&((start.top&&axis===1)||(start.bottom&&axis===-1))){if(e.cancelable)e.preventDefault();paintLayerPull('observations',dy)}
 },{passive:false});
 document.addEventListener('touchend',()=>{
  if(start?.page==='home'&&start.top&&start.axis===1&&start.dy>72)openObservations();
  else if(start?.page==='observations'&&((start.top&&start.axis===1&&start.dy>72)||(start.bottom&&start.axis===-1&&start.dy<-72)))closeObservations();
  else resetLayerPull();
  start=null;
 },{passive:true});
 document.addEventListener('touchcancel',()=>{start=null;resetLayerPull()},{passive:true});
 // Reaching the bottom never navigates. Only a new gesture after settling can exit.
 window.addEventListener('scroll',()=>{lastScrollAt=Date.now()},{passive:true});
 window.addEventListener('wheel',e=>{
  const now=Date.now(),fresh=now-wheelAt>300;wheelAt=now;
  if(fresh){wheelReady=atBottom()&&now-lastScrollAt>180;wheelDistance=0}
  if(layerTransition||!mobileObservations.matches||route.page!=='observations'||route.sheets.length||blocked(e.target))return;
  if(e.deltaY<=Math.abs(e.deltaX)){wheelReady=false;return}
  if(wheelReady){if(e.cancelable)e.preventDefault();wheelDistance+=e.deltaY;if(wheelDistance>90){wheelReady=false;closeObservations()}}
 },{passive:false});
 mobileObservations.addEventListener('change',()=>{
  cancelLayerTransition();
  if(!mobileObservations.matches&&route.page==='observations')change({page:'home',body:3},false);
  else{syncObservationLayout();if(route.page==='home')renderCards();observeWeatherMotion()}
 });
}

let swipe=null;
function listenSwipe(){
 const home=$('home');
 home.addEventListener('pointerdown',e=>{
  if(scene.viewer||e.target.closest('#lens,.ribbon,.forecast-track,.warning-track,button:not(#globeHit),input,a,dialog')||e.button!==0){swipe=null;return}
  swipe={id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now()};
 });
 home.addEventListener('pointermove',e=>{if(!swipe||e.pointerId!==swipe.id||motion.matches||!stage.contains(e.target))return;
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.3){travel=clamp(dx/Math.max(90,scene.w*.30),-1,1);invalidateScene()}
 });
 home.addEventListener('pointerup',e=>{if(!swipe||e.pointerId!==swipe.id)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y,t=performance.now()-swipe.at;swipe=null;travel=0;invalidateScene();
  if(t<950&&Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.5){suppressClickUntil=performance.now()+430;setPlanet(route.body+(dx<0?1:-1))}
 });home.addEventListener('pointercancel',()=>{swipe=null;travel=0;invalidateScene()});
}
let lastForeground=!document.hidden, pickingFeedFile=false;
document.addEventListener('click',e=>{if(e.target.matches('[data-feedfile]'))pickingFeedFile=true},true);
document.addEventListener('cancel',e=>{if(e.target.matches('[data-feedfile]'))pickingFeedFile=false},true);
function foreground(visible){
 if(visible)requestAnimationFrame(()=>{const ribbon=$('ribbon');if(ribbon)updateScrollEdges(ribbon);document.querySelectorAll('.forecast-track').forEach(updateScrollEdges)});
 document.documentElement.classList.toggle('weather-paused',!visible);
 if(lastForeground===visible)return;lastForeground=visible;scene.last=orbitState.last=0;
 if(!visible)cancelLayerTransition();
 if(visible){if(!pickingFeedFile&&!route.sheets.at(-1)?.startsWith('files:')){
   if(route.page!=='observations'&&(route.page!=='home'||route.body!==3||route.viewer||route.sheets.length))change({...SKY,sheets:[]},false);
  }
  setClock();refreshHK();invalidateScene();wakeOrbit();
 }else cancelFeeds();
}
document.addEventListener('visibilitychange',()=>foreground(!document.hidden));
window.addEventListener('pagehide',()=>foreground(false));window.addEventListener('pageshow',()=>foreground(!document.hidden));
motion.addEventListener?.('change',()=>{scene.playing=!motion.matches;orbitState.playing=!motion.matches;scene.blend=null;glass.velocity=glass.shear=0;updateViewerUI();if(route.page==='orbit')updateOrbitPanel();wakeOrbit();invalidateScene()});
document.addEventListener('fullscreenchange',()=>{document.querySelector('.fullbutton').innerHTML=icon(document.fullscreenElement?'collapse':'expand');sizeScene()});
let scrollFrame=0;window.addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;updateCompact()})},{passive:true});
let lastWarningView='';
setInterval(()=>{if(document.hidden)return;setClock();const today=hkDate(Date.now()).slice(0,10),warningView=JSON.stringify([liveFeed('warnings'),activeWarnings().map(w=>w.code)]);if(today!==lastToday||warningView!==lastWarningView){lastToday=today;lastWarningView=warningView;if(route.page==='home'||route.page==='observations')updateFeedCards();const top=route.sheets.at(-1);if(top==='forecast'||/^(day|warning|currentWeather)(:|$)/.test(top||''))refreshFeedSheet(top)}},15000);
DATA.refs.diameters=['NASA · Planetary Fact Sheet (Metric)','https://nssdc.gsfc.nasa.gov/planetary/factsheet/'];
initScene();installSceneInput();listenSwipe();installObservationGestures();applyRoute(route,true);setClock();if(!document.hidden)refreshHK();
