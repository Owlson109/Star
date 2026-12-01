/* HKO data and navigation regression tests. No network or real alerts are used. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const asset=name=>fs.readFileSync(path.join(root,index.match(new RegExp('src="(assets/'+name+'[^"/]*\\.js)"'))[1]),'utf8');
const js=asset('app.'),requests=[],frames=[],elements={};let now=Date.parse('2026-11-29T12:00:00Z'),failWarnings=false;
const doc={hidden:false,activeElement:null,querySelectorAll:()=>[],getElementById:id=>elements[id]||null};
function element(){
 const el={contains:n=>n===el.track,querySelector:s=>s==='.forecast-track'?el.track:null,childNodes:[]};
 el.track={dataset:{},scrollLeft:0,focus(){doc.activeElement=this}};
 el.isEqualNode=()=>true;
 Object.defineProperty(el,'outerHTML',{set(){throw Error('Weather card must stay mounted')}});
 return el;
}
doc.createElement=()=>({content:{firstElementChild:{}},set innerHTML(html){this.markup=html}});

const warn=(code='WFIRER',extra={})=>({name:'火災危險警告',code,actionCode:'ISSUE',issueTime:'2026-11-28T06:00:00+08:00',updateTime:'2026-11-28T06:00:00+08:00',...extra});
const current={icon:[76],iconUpdateTime:'2026-11-29T18:00:00+08:00',updateTime:'2026-11-29T20:00:00+08:00'};
const localWeather={forecastPeriod:'今晚及明日',forecastDesc:'測試天氣預測',outlook:'測試展望',updateTime:'2026-11-29T19:45:00+08:00'};
const ctx=vm.createContext({window:{},document:doc,localStorage:{getItem:()=>null,setItem(){}},matchMedia:()=>({matches:false}),Intl,URL,Map,Set,AbortController,Date:class extends Date{static now(){return now}},setTimeout,clearTimeout,requestAnimationFrame:cb=>{frames.push(cb);return frames.length},console,
 fetch:async url=>{requests.push(url);const u=new URL(url),key=u.searchParams.get('feed')||({fnd:'forecast',warnsum:'warnings',warningInfo:'warningDetails',rhrread:'current',flw:'localWeather'})[u.searchParams.get('dataType')];if(failWarnings&&key==='warnings')throw Error('Test offline');const raw=key==='forecast'?ctx.window.COSMIC_CATALOG.feeds['hko-forecast']:key==='current'?JSON.stringify(current):key==='localWeather'?JSON.stringify(localWeather):key==='warnings'?JSON.stringify({WFIRE:warn()}):key==='warningDetails'?JSON.stringify({details:[{warningStatementCode:'WFIRE',subtype:'WFIRER',updateTime:warn().updateTime,contents:['測試官方警告內容']}]}):key==='temp'?'Date time,Automatic Weather Station,Air Temperature(degree Celsius)\n202611292000,Sha Tin,23.1\n202611292000,Wetland Park,24.2':'Date time,Automatic Weather Station,Relative Humidity(percent)\n202611292000,Sha Tin,60\n202611292000,Wetland Park,65';return {ok:true,text:async()=>u.searchParams.has('feed')?JSON.stringify({ok:true,feed:key,raw}):raw};}});
vm.runInContext(asset('catalog.'),ctx);vm.runInContext(asset('weather-ui'),ctx);
vm.runInContext(js.slice(0,js.indexOf('// The scene is drawn')),ctx);
vm.runInContext(js.slice(js.indexOf('const forecastDays='),js.indexOf('function compositionCard(')),ctx);
vm.runInContext("const scene={viewer:false};const kpCard=()=>'',flareCard=()=>'',roverCard=()=>'';function refreshFeedSheet(){}",ctx);
vm.runInContext(js.slice(js.indexOf('function patchWeatherNode('),js.indexOf('function ensureRibbon(){')),ctx);
const run=s=>vm.runInContext(s,ctx),parse=(k,data)=>{ctx.raw=JSON.stringify(data);return run(`parseFeed('${k}',raw)`)};
const store=(k,data)=>{ctx.raw=JSON.stringify(data);run(`storeFeed('${k}',raw)`)};
const ui=ctx.window.COSMIC_WEATHER;
for(const code of Object.keys(ui.conditions))assert.notEqual(ui.condition(code).kind,'unknown');
for(const code of Object.keys(ui.warnings)){const m=ui.warning({code});assert(m.label&&m.badge);assert(ui.symbol(m.kind,true).includes('<svg'));}
assert.equal(ui.warning({code:'TC8NE'}).badge,'8');assert.equal(ui.warning({code:'TC8SW'}).label,'八號西南烈風或暴風信號');assert.equal(ui.warning({code:'WRAINB'}).tone,'black');
assert(ui.symbol('fire',true).includes('wx-ember'));assert(ui.symbol('cyclone',true).includes('wx-storm-orbit'));assert(!ui.symbol('rain').includes('wx-downpour'),'Ordinary forecast symbols keep their calmer motion');
const fades={};ctx.edgeTrack={scrollWidth:1000,clientWidth:300,scrollLeft:0,parentElement:{style:{setProperty:(k,v)=>fades[k]=v}}};
run('updateScrollEdges(edgeTrack)');assert.equal(fades['--fade-left'],'0px');assert.notEqual(fades['--fade-right'],'0px');
ctx.edgeTrack.scrollLeft=300;run('updateScrollEdges(edgeTrack)');assert.notEqual(fades['--fade-left'],'0px');assert.notEqual(fades['--fade-right'],'0px');
ctx.edgeTrack.scrollLeft=710;run('updateScrollEdges(edgeTrack)');assert.equal(fades['--fade-right'],'0px','Last card remains fully visible, including elastic overscroll');
ctx.edgeTrack.clientWidth=1000;run('updateScrollEdges(edgeTrack)');assert.equal(fades['--fade-left'],'0px');assert.equal(fades['--fade-right'],'0px','No fading when all dates fit');
// Live updates preserve the DOM node for a reading and keep unchanged weather SVGs.
ctx.reading={nodeName:'#text',nodeType:3,nodeValue:'20°',isEqualNode:()=>false};
ctx.updatedReading={...ctx.reading,nodeValue:'21°'};
run('patchWeatherNode(reading,updatedReading)');assert.equal(ctx.reading.nodeValue,'21°');
let svgSwaps=0;
const svg=(id,kind)=>({nodeName:'svg',nodeType:1,namespaceURI:'svg',matches:s=>s==='svg',isEqualNode:()=>false,getAttribute:()=>null,outerHTML:'<svg class="'+kind+'" id="cw-wx-'+id+'"></svg>',replaceWith(){svgSwaps++}});
ctx.oldIcon=svg(1,'sun');ctx.sameIcon=svg(2,'sun');ctx.otherIcon=svg(3,'rain');
run('patchWeatherNode(oldIcon,sameIcon)');assert.equal(svgSwaps,0);
run('patchWeatherNode(oldIcon,otherIcon)');assert.equal(svgSwaps,1);
// Date transitions affect the detail pane only and respect reduced motion.
const dateFrames=[];
const dateContext=vm.createContext({motion:{matches:false},body:{querySelector(selector){
 assert.equal(selector,'.forecast-day-content');
 return {animate(keyframes){dateFrames.push(keyframes)}};
}}});
vm.runInContext("let forecastDayAnimation;"+js.slice(js.indexOf('function animateForecastDay('),js.indexOf('function renderSheet(')),dateContext);
vm.runInContext("animateForecastDay(body,'2026-11-30','2026-12-01');animateForecastDay(body,'2026-12-01','2026-11-30');motion.matches=true;animateForecastDay(body,'2026-11-30','2026-12-01')",dateContext);
assert.equal(dateFrames.length,2);
assert.equal(dateFrames[0][0].transform,'translateX(10px)');
assert.equal(dateFrames[1][0].transform,'translateX(-10px)');
assert.equal(dateFrames[1][1].opacity,1);
const symbols=Object.keys(ui.conditions).map(c=>ui.symbol(ui.condition(c).kind)).join('');const ids=[...symbols.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'SVG gradients must be unique');
let html=run('weatherCard()');assert.equal((html.match(/class="forecast-tile"/g)||[]).length,7);assert(html.indexOf('station-grid')<html.indexOf('forecast-inline'));assert(!run('forecastStrip()').includes('東北風'));assert(!run('forecastStrip()').includes('相對濕度'));assert(run("forecastDayBody('2026-11-30')").includes('東至東北風'));assert(run("forecastDayBody('2026-11-30')").includes('相對濕度'));
assert(!run('warningList()').includes('目前沒有生效'));assert(run('warningList()').includes('暫未能確認'));
store('warnings',{});assert(run('warningList()').includes('目前沒有生效的天氣警告'));
store('warnings',{WFIRE:warn()});assert(run('warningList()').includes('現正生效'));assert(run('warningList()').includes('紅色火災危險警告'));
assert.equal(parse('warnings',{WFIRE:warn('WFIRER',{actionCode:'CANCEL'})}).length,0);
store('warnings',{WTS:warn('WTS',{expireTime:'2026-11-29T19:59:00+08:00'})});assert.equal(run('activeWarnings().length'),0);
assert.throws(()=>parse('warnings',{error:'Service unavailable'}));assert.throws(()=>parse('warnings',[]));assert.throws(()=>parse('warnings',{WFIRE:{code:'WFIRER'}}));assert.throws(()=>parse('warningDetails',{error:'Bad response'}));
store('warnings',{WFIRE:warn()});now+=300001;assert(!run('liveFeed("warnings")'));assert(run('warningList()').includes('現時狀態待確認'));now-=300001;
store('warnings',{});store('warningDetails',{details:[{warningStatementCode:'WTCPRE8',updateTime:'2026-11-29T19:50:00+08:00',contents:['測試預警']}]});assert.equal(run('activeWarnings()[0].code'),'WTCPRE8');
store('warnings',{WTCSGNL:warn('TC8NE')});assert.equal(run('activeWarnings().length'),1);assert.equal(run('activeWarnings()[0].code'),'TC8NE');
store('warnings',{WRAIN:warn('WRAINR')});store('warningDetails',{details:[{warningStatementCode:'WRAIN',subtype:'WRAINA',updateTime:warn().updateTime,contents:['OUTDATED AMBER']}]});assert(!run("warningBody('WRAINR')").includes('OUTDATED AMBER'));
const original=run('observations.forecast.value');run("observations.forecast.value={at:Date.now(),days:[{date:'2026-12-01',icon:999,weather:'<script>bad()</script>',wind:'<img onerror=x>',low:null,high:null}]}");html=run('forecastStrip()');assert(!html.includes('<script>'));assert(!html.includes('NaN'));assert(html.includes('待報'));assert(!run("forecastDayBody('2026-12-01')").includes('<img onerror'));
ctx.original=original;run('observations.forecast.value=original');
const mountedCard=elements['feed-hk']=element();elements['feed-hk'].track.scrollLeft=290;doc.activeElement=elements['feed-hk'].track;
(async()=>{await run('refreshHK()');while(frames.length)frames.shift()();assert.equal(requests.length,7);assert.equal(new Set(requests).size,7);assert.equal(elements['feed-hk'],mountedCard);assert.equal(elements['feed-hk'].track.scrollLeft,290);assert.equal(doc.activeElement,elements['feed-hk'].track);assert(run('HK_FEEDS.every(k=>!observations[k].controller&&!observations[k].failed)'));assert(run('warningList()').includes('紅色火災危險警告'));failWarnings=true;await run("refreshFeed('warnings')");assert(run('warningList()').includes('現時狀態待確認'));assert(!run('warningList()').includes('目前沒有生效'));console.log('PASS: seven compact days, official icons, unique SVG ids, details, every warning type, cancellation/expiry, stale and offline states, pre-8 announcements, severity matching, safe text, seven-feed refresh, scroll and focus preservation.');})().catch(e=>{console.error(e);process.exitCode=1});
