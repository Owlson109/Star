const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),path=html.match(/src="(assets\/app[^" ]*\.js)"/)[1],code=fs.readFileSync(path,'utf8');
const fn=code.match(/function observationGesture\(dx,dy\)\{[\s\S]*?\n\}/)[0];
const ctx={};vm.createContext(ctx);vm.runInContext(fn,ctx);
assert.equal(ctx.observationGesture(0,80),1);
assert.equal(ctx.observationGesture(3,-90),-1);
assert.equal(ctx.observationGesture(110,80),0);
assert.equal(ctx.observationGesture(0,12),0);
// Exercise actual layout function: the one data section must move, never clone.
const nodes={};for(const id of ['home','observationSlot','observationEntry','observationData'])nodes[id]={id,append(child){child.parentElement=this}};
ctx.$=id=>nodes[id];ctx.mobileObservations={matches:true};ctx.route={page:'home',body:3};ctx.document={body:{classList:{toggle(){}}}};
vm.runInContext(code.match(/function syncObservationLayout\(\)\{[\s\S]*?\n\}/)[0],ctx);
ctx.syncObservationLayout();assert.equal(nodes.observationData.parentElement,nodes.home);assert.equal(nodes.observationData.hidden,false);
ctx.route.page='observations';ctx.syncObservationLayout();assert.equal(nodes.observationData.parentElement,nodes.observationSlot);assert.equal(nodes.observationData.hidden,false);
ctx.route.page='home';ctx.route.body=4;ctx.syncObservationLayout();assert.equal(nodes.observationData.parentElement,nodes.home);assert.equal(nodes.observationData.hidden,false);
ctx.mobileObservations.matches=false;ctx.route.body=3;ctx.syncObservationLayout();assert.equal(nodes.observationData.hidden,false);assert.equal(nodes.observationEntry.hidden,true);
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
// Render the real card selector with lightweight card builders.
const cards={};ctx.$=()=>cards;ctx.BODIES=[{}, {}, {}, {}, {}];ctx.mobileObservations.matches=true;
for(const name of ['weatherCard','compositionCard','tempCard','windCard','pressureCard','missionCard','dynamicsCard','roverCard'])ctx[name]=()=>name+'|';
vm.runInContext(code.match(/function renderCards\(body=route.body\)\{[\s\S]*?\n\}/)[0],ctx);
ctx.route.page='observations';ctx.renderCards(3);assert.equal(cards.innerHTML,'weatherCard|');
ctx.route.page='home';ctx.renderCards(3);assert(!cards.innerHTML.includes('weatherCard'));assert(cards.innerHTML.includes('compositionCard'));
ctx.mobileObservations.matches=false;ctx.renderCards(3);assert(cards.innerHTML.includes('weatherCard'));assert(cards.innerHTML.includes('dynamicsCard'));
console.log('PASS: mobile weather-only page, Earth facts restored, desktop retains both');
(async()=>{
 let changes=0,animations=[];
 const el={style:{removeProperty(){}},animate(frames,options){animations.push({frames,options});return{finished:Promise.resolve(),cancel(){}}}};
 Object.assign(ctx,{layerTransition:false,layerToken:0,layerPull:30,layerAnimation:null,motion:{matches:false},$:()=>el,layerCue:()=>{},document:{body:{classList:{add(){},remove(){}}}},change:({page})=>{changes++;ctx.route.page=page}});
 vm.runInContext(code.match(/async function switchObservationLayer\(page\)\{[\s\S]*?\n\}/)[0],ctx);
 ctx.route.page='home';const first=ctx.switchObservationLayer('observations');await ctx.switchObservationLayer('observations');await first;
 assert.equal(changes,1);assert.equal(animations.length,2);assert.equal(ctx.layerTransition,false);assert.equal(animations[0].frames[0].transform,'translateY(30px)');
 ctx.motion.matches=true;await ctx.switchObservationLayer('home');assert.equal(changes,2);assert.equal(animations.length,2);
 console.log('PASS: outgoing/incoming sequence, drag continuity, duplicate transition guard, reduced motion');
})().catch(e=>{console.error(e);process.exitCode=1});
{
 const pending=[],classes=new Set(),cue={hidden:false,classList:{add:x=>classes.add(x)}};
 const fadeCtx={layerCueTimer:0,setTimeout:f=>{pending.push(f);return pending.length},clearTimeout(){},$:()=>cue};vm.createContext(fadeCtx);
 vm.runInContext(code.match(/function fadeLayerCue\(delay=180\)\{[\s\S]*?\n\}/)[0],fadeCtx);fadeCtx.fadeLayerCue();
 assert.equal(cue.hidden,false);pending.shift()();assert(classes.has('is-fading'));assert.equal(cue.hidden,false);pending.shift()();assert.equal(cue.hidden,true);
 console.log('PASS: cue fades before being hidden');
}
