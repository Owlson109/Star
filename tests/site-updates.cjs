const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=readFileSync('index.html','utf8'),path=html.match(/src="(assets\/site-updates[^" ]*\.js)"/)[1],code=readFileSync(path,'utf8');
async function scenario({next='new',fail=false,blocked=false,prior=null,hidden=false}={}){
 let replacements=[],requests=[],click;const events={},stored={};if(prior)stored['cosmic-shell-update']=JSON.stringify(prior);
 const button={textContent:'更新網頁版本',addEventListener:(n,f)=>click=f};
 const nodes=v=>[{getAttribute:k=>k==='src'?'assets/app.'+v+'.js':null}];
 const doc={hidden,activeElement:{tagName:'BODY'},querySelectorAll:()=>nodes('old'),getElementById:()=>button,querySelector:()=>blocked?{}:null,addEventListener:(n,f)=>events[n]=f};
 const ctx={document:doc,window:{addEventListener:(n,f)=>events[n]=f},location:{href:'https://example.org/Star/#home',replace:u=>replacements.push(u)},URL,Date,AbortController,setTimeout,clearTimeout,sessionStorage:{getItem:k=>stored[k]||null,setItem:(k,v)=>stored[k]=v},DOMParser:class{parseFromString(){return{querySelectorAll:()=>nodes(next),getElementById:()=>next==='invalid'?null:{}}}},fetch:async(u,o)=>{requests.push(o);if(fail)throw Error('offline');return{ok:true,text:async()=>''}}};
 vm.runInNewContext(code,ctx);await new Promise(r=>setImmediate(r));return{replacements,requests,button,click,events};
}
(async()=>{
 let r=await scenario({next:'old'});assert.equal(r.replacements.length,0);assert.equal(r.requests[0].cache,'no-store');
 r=await scenario();assert.equal(r.replacements.length,1);assert(r.replacements[0].includes('app-update='));assert(r.replacements[0].endsWith('#home'));
 for(const opts of [{fail:true},{next:'invalid'},{blocked:true},{hidden:true},{prior:{version:'assets/app.new.js',at:0}},{prior:{version:'other',at:Date.now()}}])assert.equal((await scenario(opts)).replacements.length,0);
 r=await scenario({blocked:true});assert(r.button.textContent.includes('有新版本'));r.click();assert.equal(r.replacements.length,1);
 await r.events.pageshow();assert.equal(r.requests.length,1,'Coalesce pageshow / visibility events');
 console.log('PASS: unchanged/changed shell, uncached request, offline, invalid page, hidden page, active dialog, reload-loop guard, manual refresh and event coalescing');
})();
