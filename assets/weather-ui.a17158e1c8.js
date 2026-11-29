/* Original, animated vector symbols. Meanings follow the HKO icon/code tables. */
'use strict';
window.COSMIC_WEATHER=(()=>{
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const conditions={
  50:['陽光充沛','sun'],51:['間有陽光','sun-cloud'],52:['短暫陽光','sun-cloud-many'],53:['間有陽光幾陣驟雨','sun-rain'],54:['短暫陽光有驟雨','sun-rain-more'],
  60:['多雲','clouds'],61:['密雲','overcast'],62:['微雨','drizzle'],63:['雨','rain'],64:['大雨','heavy-rain'],65:['雷暴','thunder'],
  70:['天色良好','moon'],71:['天色良好','moon'],72:['天色良好','moon'],73:['天色良好','full-moon'],74:['天色良好','moon'],75:['天色良好','moon'],76:['大致多雲','cloud-moon'],77:['天色大致良好','cloud-moon'],
  80:['大風','wind'],81:['乾燥','dry'],82:['潮濕','humid'],83:['霧','fog'],84:['薄霧','mist'],85:['煙霞','haze'],90:['熱','hot'],91:['暖','warm'],92:['涼','cool'],93:['冷','cold']
 };
 const condition=code=>{const v=conditions[code];return v?{label:v[0],kind:v[1]}:{label:'天氣資料待報',kind:'unknown'}};
 const warnings={
  WRAINA:['黃色暴雨警告信號','rain','amber','黃雨'],WRAINR:['紅色暴雨警告信號','rain','red','紅雨'],WRAINB:['黑色暴雨警告信號','rain','black','黑雨'],
  WFIREY:['黃色火災危險警告','fire','amber','黃色'],WFIRER:['紅色火災危險警告','fire','red','紅色'],
  WTS:['雷暴警告','thunder','amber','雷暴'],WMSGNL:['強烈季候風信號','wind','cyan','季候風'],
  WHOT:['酷熱天氣警告','heat','orange','酷熱'],WCOLD:['寒冷天氣警告','cold','blue','寒冷'],WFROST:['霜凍警告','frost','blue','霜凍'],
  WFNTSA:['新界北部水浸特別報告','flood','cyan','水浸'],WL:['山泥傾瀉警告','landslip','amber','山泥'],WTMW:['海嘯警告','tsunami','red','海嘯'],
  TC1:['一號戒備信號','cyclone','cyan','1'],TC3:['三號強風信號','cyclone','amber','3'],
  TC8NE:['八號東北烈風或暴風信號','cyclone','red','8'],TC8SE:['八號東南烈風或暴風信號','cyclone','red','8'],TC8SW:['八號西南烈風或暴風信號','cyclone','red','8'],TC8NW:['八號西北烈風或暴風信號','cyclone','red','8'],
  TC9:['九號烈風或暴風風力增強信號','cyclone','red','9'],TC10:['十號颶風信號','cyclone','red','10'],WTCPRE8:['預警八號熱帶氣旋警告信號之特別報告','cyclone','amber','預警8']
 };
 const warning=w=>{const v=warnings[w.code];return v?{label:v[0],kind:v[1],tone:v[2],badge:v[3]}:{label:w.name||'天氣警告',kind:'alert',tone:'amber',badge:'注意'}};
 let serial=0;
 function symbol(kind,warningMode=false){
  const id='cw-wx-'+(++serial),url=s=>'url(#'+id+'-'+s+')';
  const defs='<defs><radialGradient id="'+id+'-aura"><stop stop-color="currentColor" stop-opacity=".34"/><stop offset=".58" stop-color="currentColor" stop-opacity=".12"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient><linearGradient id="'+id+'-cloud" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#f1fbff"/><stop offset=".5" stop-color="#c2dce7"/><stop offset="1" stop-color="#7199b1"/></linearGradient><linearGradient id="'+id+'-sun" x1="0" y1="0" x2=".4" y2="1"><stop stop-color="#fff3bd"/><stop offset=".5" stop-color="#ffd17b"/><stop offset="1" stop-color="#f6974d"/></linearGradient><linearGradient id="'+id+'-rain" x2="0" y2="1"><stop stop-color="#b3efff"/><stop offset="1" stop-color="#53a7e8"/></linearGradient><linearGradient id="'+id+'-moon" x2=".7" y2="1"><stop stop-color="#eff8ff"/><stop offset="1" stop-color="#7eaccf"/></linearGradient></defs>';
  const sun=(small=false)=>'<g transform="'+(small?'translate(-7 -11) scale(.88)':'translate(0 0)')+'"><g class="wx-rays" style="transform-origin:50px 48px" stroke="#ffd48a" stroke-width="2.8" stroke-linecap="round">'+Array.from({length:8},(_,i)=>'<path d="M50 15v6" transform="rotate('+i*45+' 50 48)"/>').join('')+'</g><circle cx="50" cy="48" r="21" fill="'+url('sun')+'"/><path d="M35 43a16 16 0 0 1 16-11" fill="none" stroke="#fff8df" stroke-width="2" stroke-linecap="round" opacity=".7"/></g>';
  const moon=full=>full?'<g class="wx-float"><circle cx="52" cy="44" r="23" fill="'+url('moon')+'"/><circle cx="45" cy="35" r="5" fill="#7297af" opacity=".25"/><circle cx="60" cy="51" r="7" fill="#7297af" opacity=".2"/></g>':'<g class="wx-float"><path d="M60 19a27 27 0 1 0 20 37 28 28 0 0 1-20-37Z" fill="'+url('moon')+'"/><path class="wx-twinkle" d="M26 22v8m-4-4h8m45-11v6m-3-3h6" stroke="#c8e9ff" stroke-width="1.8" stroke-linecap="round"/></g>';
  const cloud=(back=false)=>'<g class="'+(back?'wx-cloud-back':'wx-cloud')+'"'+(back?' transform="translate(-4 -12) scale(.94)" opacity=".5"':'')+'><path d="M24 67c-10 0-14-7-13-14 1-8 7-12 14-12 4-13 18-18 29-11 5 3 8 8 9 13 12-5 24 3 24 13 0 7-6 11-14 11Z" fill="'+url('cloud')+'"/><path d="M19 51c1-3 4-5 8-5m5-5c4-9 17-12 24-4" stroke="#fff" stroke-width="1.7" stroke-linecap="round" fill="none" opacity=".55"/></g>';
  // Warning-only accents stay inside the icon; the official label and badge stay still.
  const motes=(cls,points)=>points.map(([x,y,dx,dy,delay],i)=>'<circle class="'+cls+'" cx="'+x+'" cy="'+y+'" r="'+(i%3===0?2.1:1.4)+'" fill="currentColor" style="--dx:'+dx+'px;--dy:'+dy+'px;animation-delay:'+delay+'s"/>').join('');
  function warningAccents(){
   const halo='<circle class="wx-alert-aura" cx="50" cy="50" r="46" fill="'+url('aura')+'"/>';
   if(kind==='fire')return halo+motes('wx-ember',[[26,67,-5,-32,-.2],[65,59,8,-35,-1.1],[38,38,-8,-22,-.8],[73,70,9,-29,-1.6],[52,27,3,-17,-.5],[18,75,-4,-25,-1.8],[82,50,4,-24,-1.3]]);
   if(kind==='rain'||kind==='thunder')return halo+'<g fill="none" stroke="currentColor" stroke-linecap="round">'+[18,29,42,57,72,84].map((x,i)=>'<path class="wx-downpour" d="M'+x+' 69l-5 13" stroke-width="'+(i%2?1.8:2.7)+'" style="animation-delay:'+(-i*.19)+'s"/>').join('')+'<ellipse class="wx-splash" cx="33" cy="92" rx="10" ry="2"/><ellipse class="wx-splash" cx="72" cy="91" rx="9" ry="2" style="animation-delay:-.6s"/></g>';
   if(kind==='cyclone')return halo+'<g class="wx-storm-orbit" fill="none" stroke="currentColor" stroke-linecap="round" opacity=".65"><path d="M11 40a40 40 0 0 1 63-24M89 58a40 40 0 0 1-65 27" stroke-width="2"/><path d="M14 34a42 42 0 0 1 9-12M86 65a42 42 0 0 1-9 12" stroke-width="4"/></g><circle class="wx-storm-eye" cx="50" cy="49" r="7" fill="currentColor" opacity=".2"/>';
   if(kind==='wind')return halo+'<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">'+[23,44,71].map((y,i)=>'<path class="wx-gust-trail" d="M8 '+y+'h17m9 0h7" style="animation-delay:'+(-i*.45)+'s"/>').join('')+'</g>';
   if(kind==='heat')return halo+'<g fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round">'+[19,76,89].map((x,i)=>'<path class="wx-heat-trail" d="M'+x+' 78q-7-8 0-16t0-16" style="animation-delay:'+(-i*.7)+'s"/>').join('')+'</g>';
   if(kind==='cold'||kind==='frost')return halo+motes('wx-ice-mote',[[15,23,5,32,-.8],[78,18,-8,29,-2.1],[31,9,3,25,-1.4],[86,44,-5,25,-.2],[13,57,6,22,-2.7],[67,75,-4,16,-1.8]]);
   if(kind==='flood'||kind==='tsunami')return halo+motes('wx-foam',[[19,63,-6,-11,-.2],[35,60,-5,-16,-.8],[62,62,9,-12,-1.1],[82,65,6,-17,-1.6]])+'<ellipse class="wx-tide" cx="50" cy="88" rx="35" ry="4" fill="none" stroke="currentColor" stroke-width="2"/>';
   if(kind==='landslip')return halo+motes('wx-debris',[[58,38,18,25,-.2],[67,51,16,24,-1],[75,65,12,21,-1.6],[42,43,20,26,-.7]]);
   return halo+'<circle class="wx-alert-ring" cx="50" cy="48" r="35" fill="none" stroke="currentColor" stroke-width="2"/>';
  }
  const rain=(heavy=false)=>'<g fill="none" stroke="'+(warningMode?'currentColor':url('rain'))+'" stroke-width="'+(heavy?'3.8':'3')+'" stroke-linecap="round">'+[31,48,65].map((x,i)=>'<path class="wx-rain" style="animation-delay:'+(-i*.55)+'s" d="M'+x+' 73l-4 9"/>').join('')+'</g>';
  const wind='<g class="wx-wind" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><path d="M16 36h46c13 0 13-18 1-18-6 0-9 4-9 7M11 49h65c14 0 14-20 2-20M24 63h34c13 0 13 19 2 19-5 0-8-3-8-7"/></g>';
  const snow='<g class="wx-snow" stroke="currentColor" stroke-width="3" stroke-linecap="round">'+[0,60,120].map(a=>'<g transform="rotate('+a+' 50 48)"><path d="M50 20v56M43 26l7 7 7-7M43 70l7-7 7 7"/></g>').join('')+'</g>';
  const bolt='<path class="wx-bolt" d="M49 55 37 76h11l-5 17 24-28H54l6-10Z" fill="#ffd989" stroke="#ffedba" stroke-width="1" stroke-linejoin="round"/>';
  const waves='<g class="wx-waves" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M10 65q10-9 20 0t20 0t20 0t20 0M10 78q10-9 20 0t20 0t20 0t20 0"/></g>';
  const thermo='<g stroke="currentColor" stroke-width="3" fill="none"><path d="M43 57V28a7 7 0 0 1 14 0v29a13 13 0 1 1-14 0Z"/><path class="wx-mercury" d="M50 35v30" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="69" r="6" fill="currentColor" stroke="none"/></g>';
  let art='';
  if(kind==='sun'||kind==='warm')art=sun();
  else if(kind.startsWith('sun-'))art=sun(true)+(kind==='sun-cloud-many'||kind==='sun-rain-more'?cloud(true):'')+cloud()+(kind.includes('rain')?rain():'');
  else if(kind==='moon'||kind==='full-moon')art=moon(kind==='full-moon');
  else if(kind==='cloud-moon')art='<g transform="translate(13 -8) scale(.8)">'+moon(false)+'</g>'+cloud();
  else if(['clouds','overcast','drizzle','rain','heavy-rain','thunder'].includes(kind))art=(kind==='overcast'||kind==='heavy-rain'?cloud(true):'')+cloud()+(kind==='thunder'?bolt:kind==='clouds'||kind==='overcast'?'':rain(kind==='heavy-rain'));
  else if(kind==='wind')art=wind;
  else if(kind==='cold')art='<g transform="translate(-9 0)">'+thermo+'</g><g transform="translate(48 25) scale(.42)">'+snow+'</g>';
  else if(kind==='frost'||kind==='cool')art=snow;
  else if(['fog','mist','haze'].includes(kind))art=(kind==='haze'?'<g opacity=".5">'+sun(true)+'</g>':cloud(true))+'<g class="wx-mist" stroke="#b5cbd2" stroke-width="4" stroke-linecap="round"><path d="M16 54h65M24 66h63M13 78h58"/></g>';
  else if(kind==='humid')art='<g class="wx-float"><path d="M50 15C44 32 28 44 28 61a22 22 0 0 0 44 0C72 44 56 32 50 15Z" fill="'+url('rain')+'"/><path d="M36 62c0 8 5 13 12 14" fill="none" stroke="#d9f9ff" stroke-width="3" stroke-linecap="round"/></g>';
  else if(kind==='hot'||kind==='heat')art='<g opacity=".45" transform="translate(-6 -8) scale(.7)">'+sun()+'</g>'+thermo;
  else if(kind==='dry')art=sun(true)+'<path d="m30 67 15-7 9 9 16-9M45 60l-6 17m15-8 7 12" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>';
  else if(kind==='fire')art='<path class="wx-flame" d="M50 12c6 20 22 22 14 39 7-3 9-10 9-15 15 17 14 44-7 52-29 10-49-8-44-28 2-9 9-17 13-22-1 12 2 16 5 19 14-12 11-23 10-45Z" fill="currentColor"/><path class="wx-flame-core" d="M52 45c1 15 18 20 10 32-8 12-23 4-24-5 0-10 9-15 14-27Z" fill="#fff0c7"/>';
  else if(kind==='cyclone')art='<g class="wx-cyclone" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M21 66C2 35 38 7 63 21M78 31c21 32-13 60-41 47" stroke-width="8"/><path d="M24 63c-13-23 11-46 34-39m16 10c14 25-11 47-33 42" stroke-width="3" opacity=".4"/><ellipse cx="50" cy="49" rx="15" ry="13" transform="rotate(-35 50 49)" stroke-width="7"/></g>';
  else if(kind==='flood')art='<path d="m25 47 25-22 25 22M32 43v20h36V43M47 63V48h10v15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'+waves;
  else if(kind==='tsunami')art='<path class="wx-wave-crest" d="M17 65c30-3 12-50 43-49 13 0 22 13 17 24-2-13-21-9-18 3 3 13 14 18 25 22" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>'+waves;
  else if(kind==='landslip')art='<path d="M12 78 42 21 79 78Z" fill="currentColor" opacity=".2"/><path d="M12 78 42 21 79 78" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><g class="wx-rocks" fill="currentColor"><path d="m51 30 8 2 2 7-7 4-6-6Zm10 18 8-3 6 6-4 7-8-2Zm10 18 9-4 8 7-5 9-11-1Z"/></g>';
  else art='<circle cx="50" cy="48" r="29" stroke="currentColor" stroke-width="2.5" fill="none"/><path d="M50 32v22m0 11v1" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>';
  return '<svg class="wx-symbol wx-kind-'+escape(kind)+(warningMode?' wx-warning':'')+'" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+defs+(warningMode?warningAccents():'')+art+'</svg>';
 }
 return {condition,warning,symbol,conditions,warnings};
})();
