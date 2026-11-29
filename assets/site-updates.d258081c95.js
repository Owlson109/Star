/* Check the page shell on launch/resume; no polling or service worker. */
(()=>{
 const selector='script[src],link[rel="stylesheet"]';
 const signature=doc=>[...doc.querySelectorAll(selector)].map(e=>e.getAttribute('src')||e.getAttribute('href')).filter(u=>/^assets\//.test(u)).join('|');
 const current=signature(document),button=document.getElementById('siteUpdate');
 let busy=false,lastCheck=0;
 function freshURL(){const url=new URL(location.href);url.searchParams.set('app-update',Date.now().toString(36));return url}
 function reload(){location.replace(freshURL().href)}
 button?.addEventListener('click',reload);
 async function check(){
  if(document.hidden||busy||Date.now()-lastCheck<15000)return;
  busy=true;lastCheck=Date.now();const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
  try{
   const url=new URL('./',location.href);url.searchParams.set('app-check',Date.now().toString(36));
   const response=await fetch(url,{cache:'no-store',signal:controller.signal});
   if(!response.ok)return;
   const next=new DOMParser().parseFromString(await response.text(),'text/html');
   if(!next.getElementById('mast')||!next.getElementById('ribbon'))return;
   const latest=signature(next);if(!latest||latest===current)return;
   if(button)button.textContent='有新版本 · 點此更新';
   if(document.hidden||document.querySelector('dialog[open],#stage.viewing')||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||''))return;
   // A stale CDN response must never trap the user in a reload loop.
   try{const prior=JSON.parse(sessionStorage.getItem('cosmic-shell-update')||'null');if(prior&&(prior.version===latest||Date.now()-prior.at<60000))return;sessionStorage.setItem('cosmic-shell-update',JSON.stringify({version:latest,at:Date.now()}))}catch{return}
   reload();
  }catch{/* Offline or failed checks leave the current page usable. */}
  finally{clearTimeout(timer);busy=false}
 }
 document.addEventListener('visibilitychange',check);window.addEventListener('pageshow',check);check();
})();
