const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),path=html.match(/src="(assets\/app[^" ]*\.js)"/)[1],code=fs.readFileSync(path,'utf8');
const fn=code.match(/function observationGesture\(dx,dy\)\{[\s\S]*?\n\}/)[0];
const ctx={};vm.createContext(ctx);vm.runInContext(fn,ctx);
assert.equal(ctx.observationGesture(0,80),1);
assert.equal(ctx.observationGesture(3,-90),-1);
assert.equal(ctx.observationGesture(110,80),0);
assert.equal(ctx.observationGesture(0,12),0);
// Exercise actual layout function: the one data section must move, never clone.
const nodes={};for(const id of ['home','observationSlot','observationData'])nodes[id]={id,append(child){child.parentElement=this}};
ctx.$=id=>nodes[id];ctx.mobileObservations={matches:true};ctx.route={page:'home',body:3};ctx.document={body:{classList:{toggle(){}}}};
vm.runInContext(code.match(/function syncObservationLayout\(\)\{[\s\S]*?\n\}/)[0],ctx);
ctx.syncObservationLayout();assert.equal(nodes.observationData.parentElement,nodes.home);assert.equal(nodes.observationData.hidden,false);
ctx.route.page='observations';ctx.syncObservationLayout();assert.equal(nodes.observationData.parentElement,nodes.observationSlot);assert.equal(nodes.observationData.hidden,false);
ctx.route.page='home';ctx.route.body=4;ctx.syncObservationLayout();assert.equal(nodes.observationData.parentElement,nodes.home);assert.equal(nodes.observationData.hidden,false);
ctx.mobileObservations.matches=false;ctx.route.body=3;ctx.syncObservationLayout();assert.equal(nodes.observationData.hidden,false);
console.log('PASS: vertical direction, diagonal/horizontal rejection, movement threshold, single data DOM, Earth extraction, other planets and desktop restoration');
const events={},timers=[];let opened=0,closed=0,prevented=0,now=1000;
Object.assign(ctx,{Date:{now:()=>now},fadeLayerCue:()=>{},layerTransition:false,paintLayerPull:()=>{},resetLayerPull:()=>{},cancelLayerTransition:()=>{},swipe:null,travel:0,route:{page:'home',viewer:false,sheets:[]},window:{scrollY:0,innerHeight:800,addEventListener:(n,f)=>events[n]=f},document:{documentElement:{scrollHeight:3000},addEventListener:(n,f)=>events[n]=f},setTimeout:f=>{timers.push(f);return timers.length},clearTimeout:()=>{},openObservations:()=>opened++,closeObservations:()=>closed++,mobileObservations:{matches:true,addEventListener:()=>{}}});
vm.runInContext(code.match(/function installObservationGestures\(\)\{[\s\S]*?\n\}/)[0],ctx);ctx.installObservationGestures();
const target={closest:()=>null};const touch=(x,y)=>({target,touches:[{clientX:x,clientY:y}],cancelable:true,preventDefault:()=>prevented++});
events.touchstart(touch(0,0));events.touchmove(touch(5,90));events.touchend();assert.equal(opened,1);assert.equal(prevented,1);
events.touchstart(touch(0,0));events.touchmove(touch(160,90));events.touchend();assert.equal(opened,1);
ctx.window.scrollY=20;events.touchstart(touch(0,0));events.touchmove(touch(0,90));events.touchend();assert.equal(opened,1);
ctx.route.page='observations';ctx.window.scrollY=2200;events.touchstart(touch(0,100));events.touchmove(touch(0,0));events.touchend();assert.equal(closed,1);
events.touchstart(touch(0,0));events.touchmove(touch(150,-30));events.touchend();assert.equal(closed,1);
ctx.route.sheets=['day:20261202'];events.touchstart(touch(0,100));events.touchmove(touch(0,0));events.touchend();assert.equal(closed,1);
console.log('PASS: pull-down opens only at top, horizontal motion ignored, bottom vertical scroll returns, detail dialogs protected');

for(const mobile of [true,false]){
 const initial={matchMedia:()=>({matches:mobile})};vm.createContext(initial);
 vm.runInContext(code.match(/const mobileObservations =[^;]+;/)[0]+code.match(/const SKY =[^;]+;/)[0]+';globalThis.initialPage=SKY.page',initial);
 assert.equal(initial.initialPage,mobile?'observations':'home');
}
console.log('PASS: mobile opens observations; desktop opens planets');

ctx.route.sheets=[];ctx.window.scrollY=2000;events.touchstart(touch(0,100));events.touchmove(touch(0,0));ctx.window.scrollY=2200;events.scroll();events.touchend();assert.equal(closed,1);
// Inertia arriving at bottom cannot close; a new gesture must begin after settling.
events.scroll();assert.equal(closed,1);
events.touchstart(touch(0,100));events.touchmove(touch(0,0));events.touchend();assert.equal(closed,1);
now+=250;events.touchstart(touch(0,100));events.touchmove(touch(0,0));events.touchend();assert.equal(closed,2);
ctx.layerTransition=true;events.touchstart(touch(0,100));events.touchmove(touch(0,0));events.touchend();assert.equal(closed,2);ctx.layerTransition=false;
const wheel=()=>({target,deltaY:120,deltaX:0,cancelable:true,preventDefault(){}});
ctx.window.scrollY=1800;events.wheel(wheel());ctx.window.scrollY=2200;events.scroll();now+=50;events.wheel(wheel());assert.equal(closed,2);
now+=400;events.wheel(wheel());assert.equal(closed,3);
console.log('PASS: arriving/inertia stays on data, fresh settled touch/wheel exits, transition guard');
// Top return needs a new downward pull at the settled top, not a scroll arriving there.
ctx.window.scrollY=120;events.touchstart(touch(0,0));events.touchmove(touch(0,100));ctx.window.scrollY=0;events.scroll();events.touchend();assert.equal(closed,3);
events.touchstart(touch(0,0));events.touchmove(touch(0,100));events.touchend();assert.equal(closed,3);
now+=250;events.touchstart(touch(0,0));events.touchmove(touch(0,45));events.touchend();assert.equal(closed,3);
events.touchstart(touch(0,0));events.touchmove(touch(130,90));events.touchend();assert.equal(closed,3);
events.touchstart(touch(0,0));events.touchmove(touch(0,90));events.touchend();assert.equal(closed,4);
ctx.route.sheets=['day:20261202'];events.touchstart(touch(0,0));events.touchmove(touch(0,90));events.touchend();assert.equal(closed,4);ctx.route.sheets=[];
assert(!html.includes('EARTH OBSERVATORY'));assert(!html.includes('id="observationEntry"'));assert(!html.includes('observation-head'));
console.log('PASS: top pull returns, short/horizontal/mid-scroll/modal gestures do not, permanent entry blocks removed');

// Render the real card selector with lightweight card builders.
const cards={};ctx.$=()=>cards;ctx.BODIES=[{}, {}, {}, {}, {}];ctx.mobileObservations.matches=true;
for(const name of ['weatherCard','compositionCard','tempCard','windCard','pressureCard','missionCard','dynamicsCard','roverCard'])ctx[name]=()=>name+'|';
vm.runInContext(code.match(/function renderCards\(body=route.body\)\{[\s\S]*?\n\}/)[0],ctx);
ctx.route.page='observations';ctx.renderCards(3);assert.equal(cards.innerHTML,'weatherCard|');
ctx.route.page='home';ctx.renderCards(3);assert(!cards.innerHTML.includes('weatherCard'));assert(cards.innerHTML.includes('compositionCard'));
ctx.mobileObservations.matches=false;ctx.renderCards(3);assert(cards.innerHTML.includes('weatherCard'));assert(cards.innerHTML.includes('dynamicsCard'));
console.log('PASS: mobile weather-only page, Earth facts restored, desktop retains both');
{
 const cueProgress=[],frames=[];
 const style={removeProperty(k){delete this[k]}};
 const page={style,animate(k){frames.push(k);return {finished:Promise.resolve()}}};
 const pullContext=vm.createContext({
  layerTransition:false,layerPull:0,pullOrigin:0,rebound:null,route:{page:'observations'},motion:{matches:false},
  layerCue:(text,progress)=>cueProgress.push(progress),fadeLayerCue(){},
  $:()=>page
 });
 vm.runInContext(code.slice(code.indexOf('const layerShift='),code.indexOf('function cancelLayerTransition(')),pullContext);
 vm.runInContext("paintLayerPull('observations',42)",pullContext);
 assert.equal(style.transform,'translate3d(0,21.84px,0)');
 pullContext.resetLayerPull();assert.equal(frames[0][0].transform,'translate3d(0,21.84px,0)');assert.equal(frames[0][1].transform,'translate3d(0,0px,0)');assert.equal(style.transform,undefined);
 assert.deepEqual(cueProgress,[42]);
 assert.equal(pullContext.layerPull,0);
}
(async()=>{
 let changes=0,animations=[];
 const el={style:{removeProperty(){}},animate(frames,options){animations.push({frames,options});return{finished:Promise.resolve(),cancel(){}}}};
 Object.assign(ctx,{layerTransition:false,invalidateScene(){},layerShift:y=>'translate3d(0,'+y+'px,0)',layerToken:0,rebound:null,pullOrigin:0,layerPull:30,layerAnimation:null,motion:{matches:false},$:()=>el,layerCue:()=>{},document:{body:{classList:{add(){},remove(){}}}},change:({page})=>{changes++;ctx.route.page=page}});
 vm.runInContext(code.match(/async function switchObservationLayer\(page\)\{[\s\S]*?\n\}/)[0],ctx);
 ctx.route.page='home';const first=ctx.switchObservationLayer('observations');await ctx.switchObservationLayer('observations');await first;
 assert.equal(changes,1);assert.equal(animations.length,2);assert.equal(ctx.layerTransition,false);assert.equal(animations[0].frames[0].transform,'translate3d(0,30px,0)');
 ctx.motion.matches=true;await ctx.switchObservationLayer('home');assert.equal(changes,2);assert.equal(animations.length,2);
 ctx.motion.matches=false;ctx.route.page='observations';ctx.layerPull=40;await ctx.switchObservationLayer('home');assert.equal(animations[2].frames[0].transform,'translate3d(0,40px,0)');assert.equal(animations[2].frames[1].transform,'translate3d(0,110px,0)');
 console.log('PASS: outgoing/incoming sequence, drag continuity and direction, duplicate transition guard, reduced motion');
})().catch(e=>{console.error(e);process.exitCode=1});
{
 const pending=[],classes=new Set(),cue={hidden:false,classList:{add:x=>classes.add(x)}};
 const fadeCtx={layerCueTimer:0,setTimeout:f=>{pending.push(f);return pending.length},clearTimeout(){},$:()=>cue};vm.createContext(fadeCtx);
 vm.runInContext(code.match(/function fadeLayerCue\(delay=180\)\{[\s\S]*?\n\}/)[0],fadeCtx);fadeCtx.fadeLayerCue();
 assert.equal(cue.hidden,false);pending.shift()();assert(classes.has('is-fading'));assert.equal(cue.hidden,false);pending.shift()();assert.equal(cue.hidden,true);
 console.log('PASS: cue fades before being hidden');
}

{
 let entrances=0;const cue={hidden:true,classList:{remove(){}},style:{setProperty(){}},animate(){entrances++}};
 const cueCtx={layerCueTimer:0,clearTimeout(){},$:()=>cue,motion:{matches:false},fadeLayerCue(){}};vm.createContext(cueCtx);
 vm.runInContext(code.match(/function layerCue\(text,progress\)\{[\s\S]*?\n\}/)[0],cueCtx);
 cueCtx.layerCue('下拉返回行星頁',30);cueCtx.layerCue('放手切換頁面',80);assert.equal(entrances,1);assert.equal(cue.hidden,false);
 console.log('PASS: cue fades in once per reveal without restarting during drag');
}
