'use strict';
(function(){
const $=id=>document.getElementById(id);
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

const FONTS={
  system:{name:'시스템 기본',css:'system-ui,-apple-system,"Roboto",sans-serif'},
  inter:{name:'Inter Tight',g:'Inter+Tight:wght@400;500;600;700;800;900',css:'"Inter Tight",sans-serif'},
  poppins:{name:'Poppins',g:'Poppins:wght@400;500;600;700;800;900',css:'"Poppins",sans-serif'},
  roboto:{name:'Roboto',g:'Roboto:wght@400;500;700;900',css:'"Roboto",sans-serif'},
  bebas:{name:'Bebas Neue',g:'Bebas+Neue',css:'"Bebas Neue",sans-serif'},
  oswald:{name:'Oswald',g:'Oswald:wght@400;500;600;700',css:'"Oswald",sans-serif'},
  orbitron:{name:'Orbitron',g:'Orbitron:wght@400;500;600;700;800;900',css:'"Orbitron",sans-serif'},
  notokr:{name:'Noto Sans KR',g:'Noto+Sans+KR:wght@400;500;700;900',css:'"Noto Sans KR",sans-serif'},
  jua:{name:'Jua (주아)',g:'Jua',css:'"Jua",sans-serif'},
  dohyeon:{name:'Do Hyeon (도현)',g:'Do+Hyeon',css:'"Do Hyeon",sans-serif'}
};
const THEMES={
  classic:{name:'클래식 다크',bg:'#000',card:'#0e0e0e',digit:'#999',sub:'#8a8a8a',hinge:'#000'},
  light:{name:'클래식 라이트',bg:'#e9e9e9',card:'#fafafa',digit:'#222',sub:'#666',hinge:'#d4d4d4'},
  retro:{name:'레트로',bg:'#2b1d14',card:'#f1e4c8',digit:'#5a3a22',sub:'#7a5a3f',hinge:'#2b1d14'},
  neon:{name:'네온',bg:'#05010d',card:'#0d0820',digit:'#5ff6ff',sub:'#c77dff',hinge:'#05010d',glow:'0 0 .08em #5ff6ff,0 0 .25em #00b7ff'},
  minimal:{name:'미니멀 (카드 없음)',bg:'#000',card:'transparent',digit:'#bbb',sub:'#777',hinge:'transparent',minimal:true},
  amoled:{name:'AMOLED (번인 방지)',bg:'#000',card:'#050505',digit:'#3a3a3a',sub:'#2e2e2e',hinge:'#000'},
  wood:{name:'우드 / 웜',bg:'#1a120b',card:'#3b2716',digit:'#e9c99a',sub:'#b08a5e',hinge:'#1a120b'}
};
const CITIES={
  '서울':[37.5665,126.978],'부산':[35.1796,129.0756],'인천':[37.4563,126.7052],'대구':[35.8714,128.6014],
  '대전':[36.3504,127.3845],'광주':[35.1595,126.8526],'울산':[35.5384,129.3114],'세종':[36.48,127.289],
  '수원':[37.2636,127.0286],'성남':[37.42,127.1265],'고양':[37.6584,126.832],'용인':[37.2411,127.1776],
  '청주':[36.6424,127.489],'전주':[35.8242,127.148],'춘천':[37.8813,127.7298],'강릉':[37.7519,128.8761],
  '창원':[35.2279,128.6811],'포항':[36.019,129.3435],'제주':[33.4996,126.5312]
};
const DEF={font:'inter',weight:'700',size:65,theme:'classic',customOn:false,cDigit:'#999999',cCard:'#0e0e0e',
  h12:false,showSec:true,showDate:true,dateFmt:'yy',bright:100,nightOn:false,nightFrom:'23:00',nightTo:'06:00',
  nightBright:30,shift:true,dustStyle:'vals',geo:true,city:'서울',flipStyle:'retro',flipSound:false};
const S=Object.assign({},DEF,store.get('fc_settings',{}));
if(!['vals','dot','glow','off'].includes(S.dustStyle))S.dustStyle='vals';
if(!['retro','basic','none'].includes(S.flipStyle))S.flipStyle='retro';
const save=()=>store.set('fc_settings',S);

/* ---------- flip cards ---------- */
/* flap sound: synthesized noise clicks (Web Audio), context unlocked on first tap */
let actx=null,noiseBuf=null;
function unlockAudio(){
  if(!S.flipSound)return;
  try{if(!actx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;actx=new AC();
      const n=Math.floor(actx.sampleRate*.05);noiseBuf=actx.createBuffer(1,n,actx.sampleRate);
      const d=noiseBuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);}
    if(actx.state==='suspended')actx.resume();}catch(e){}
}
function click(at,vol,freq){
  const src=actx.createBufferSource();src.buffer=noiseBuf;
  const bp=actx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=freq;bp.Q.value=1.2;
  const g=actx.createGain();g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.001,at+.045);
  src.connect(bp);bp.connect(g);g.connect(actx.destination);src.start(at);src.stop(at+.05);
}
function flapSound(landMs){
  if(!S.flipSound||!actx||actx.state!=='running')return;
  try{const t=actx.currentTime+.01;click(t,.35,2600);click(t+landMs/1000,.18,1800);}catch(e){}
}

/* ---------- flip cards ---------- */
const FLIP_MS={retro:760,basic:650};
function mkFlip(el){
  el.innerHTML='<div class="half t st"><span></span></div><div class="half b sb"><span></span></div>'+
    '<div class="half t leaf lt" style="display:none"><span></span></div><div class="half b leaf lb" style="display:none"><span></span></div>';
  const q=c=>el.querySelector(c+' span');
  const f={cur:null,st:q('.st'),sb:q('.sb'),lt:q('.lt'),lb:q('.lb'),ltE:el.querySelector('.lt'),lbE:el.querySelector('.lb'),timer:0};
  f.finish=function(){clearTimeout(f.timer);if(f.cur!=null)f.st.textContent=f.sb.textContent=f.cur;
    f.ltE.style.display=f.lbE.style.display='none';el.classList.remove('go');};
  f.set=function(v,animate){
    if(v===f.cur)return;
    const old=f.cur; f.cur=v;
    clearTimeout(f.timer);
    if(!animate||old==null||document.hidden||S.flipStyle==='none'){f.finish();return;}
    el.classList.remove('go');
    f.st.textContent=v;f.sb.textContent=old;f.lt.textContent=old;f.lb.textContent=v;
    f.ltE.style.display=f.lbE.style.display='';
    void el.offsetWidth; // restart animations (single reflow per flip)
    el.classList.add('go');
    flapSound(S.flipStyle==='retro'?520:600);
    f.timer=setTimeout(f.finish,FLIP_MS[S.flipStyle]||650);
  };
  return f;
}
const FH=mkFlip($('flipH')),FM=mkFlip($('flipM'));
const DAYS=['일요일','월요일','화요일','수요일','목요일','금요일','토요일'];
const p2=n=>String(n).padStart(2,'0');
function fmtDate(d){const y=d.getFullYear(),m=d.getMonth()+1,dd=d.getDate();
  switch(S.dateFmt){case 'yyyy':return `${y}. ${p2(m)}. ${p2(dd)}.`;case 'md':return `${m}월 ${dd}일`;
    case 'iso':return `${y}-${p2(m)}-${p2(dd)}`;default:return `${String(y).slice(2)}. ${p2(m)}. ${p2(dd)}.`;}}
let first=true;
const DEMO=/[?&]demo=1/.test(location.search);let demoN=0;
function tick(){
  const d=new Date();let h=d.getHours();let ap='';
  if(S.h12){ap=h<12?'오전':'오후';h=h%12||12;}
  if(!DEMO||first){FH.set(S.h12?String(h):p2(h),!first);FM.set(p2(d.getMinutes()),!first);}first=false;
  $('secText').textContent=p2(d.getSeconds());$('ampm').textContent=ap;
  $('dateText').textContent=fmtDate(d);$('dayText').textContent=DAYS[d.getDay()];
  applyDim(d);
  setTimeout(tick,1000-d.getMilliseconds()+5);
}

/* ---------- appearance ---------- */
const root=document.documentElement.style;
function applyFont(){
  const f=FONTS[S.font]||FONTS.system;
  $('gfont').href=f.g?`https://fonts.googleapis.com/css2?family=${f.g}&display=swap`:'';
  root.setProperty('--font',f.css+',system-ui,sans-serif');root.setProperty('--weight',S.weight);
  root.setProperty('--dsize',S.size);
}
function applyTheme(){
  const t=THEMES[S.theme]||THEMES.classic;
  root.setProperty('--bg',t.bg);root.setProperty('--card',S.customOn?S.cCard:t.card);
  root.setProperty('--digit',S.customOn?S.cDigit:t.digit);root.setProperty('--subc',t.sub);
  root.setProperty('--hinge',t.hinge);root.setProperty('--glow',t.glow||'none');
  document.body.classList.toggle('minimal',!!t.minimal);
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t.bg;
}
function applyFlags(){
  const b=document.body.classList;b.toggle('hideSec',!S.showSec);b.toggle('hideDate',!S.showDate);
  ['vals','glow','dot','off'].forEach(s=>b.toggle('dust-'+s,S.dustStyle===s));
  ['retro','basic','none'].forEach(s=>b.toggle('flip-'+s,S.flipStyle===s));
}
const toMin=s=>{const [h,m]=(s||'0:0').split(':').map(Number);return h*60+m};
function applyDim(d){
  let br=S.bright;
  if(S.nightOn){const n=d.getHours()*60+d.getMinutes(),a=toMin(S.nightFrom),b=toMin(S.nightTo);
    const inN=a<=b?(n>=a&&n<b):(n>=a||n<b);if(inN)br=Math.min(br,S.nightBright);}
  $('dim').style.opacity=String(1-br/100);
}
function applyAll(){applyFont();applyTheme();applyFlags();applyDim(new Date());first=true;FH.cur=FM.cur=null;}

/* burn-in shift */
setInterval(()=>{const st=$('stage');if(!S.shift){st.style.transform='';return}
  const r=()=>Math.round(Math.random()*16-8);st.style.transform=`translate(${r()}px,${r()}px)`;},180000);

/* ---------- fine dust ---------- */
const GC={'좋음':'#3b82f6','보통':'#22c55e','나쁨':'#f59e0b','매우나쁨':'#ef4444'};
const RANK=['좋음','보통','나쁨','매우나쁨'];
function g10(v){return v<=30?0:v<=80?1:v<=150?2:3}
function g25(v){return v<=15?0:v<=35?1:v<=75?2:3}
function grade(p10,p25){const a=p10==null?-1:g10(p10),b=p25==null?-1:g25(p25);const r=Math.max(a,b);return r<0?null:RANK[r]}
let loc=null;
function getLoc(){
  return new Promise(res=>{
    const city=CITIES[S.city]||CITIES['서울'];const fb={lat:city[0],lon:city[1],name:S.city};
    if(!S.geo||!navigator.geolocation||!window.isSecureContext)return res(fb);
    if(loc)return res(loc);
    navigator.geolocation.getCurrentPosition(p=>{loc={lat:+p.coords.latitude.toFixed(3),lon:+p.coords.longitude.toFixed(3),name:'현재 위치'};res(loc)},
      ()=>res(fb),{timeout:10000,maximumAge:3600000});
  });
}
let dustBusy=0,dustLast=-Infinity,dustTimer=0;
/* resolves true only when fresh, usable data was rendered */
async function fetchDust(){
  dustBusy++;dustLast=performance.now();
  try{return await loadDust();}finally{dustBusy--;}
}
function schedDust(){clearInterval(dustTimer);dustTimer=setInterval(fetchDust,30*60000);}
async function tapDust(){
  if(dustBusy||performance.now()-dustLast<5000)return;
  const c=$('dust').classList;c.remove('flash');c.add('loading');schedDust();
  let ok=false;
  try{ok=await fetchDust();}finally{c.remove('loading');}
  if(ok)c.add('flash');
}
async function loadDust(){
  const l=await getLoc();
  const url=`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${l.lat}&longitude=${l.lon}&current=pm10,pm2_5&timezone=Asia%2FSeoul`;
  const ac=new AbortController(),to=setTimeout(()=>ac.abort(),15000); // a hung request must not block later taps
  try{const r=await fetch(url,{cache:'no-store',signal:ac.signal});if(!r.ok)throw new Error(r.status);
    const j=await r.json();const data={j,name:l.name,at:Date.now()};store.set('fc_dust',data);renderDust(data);
    return !$('dust').classList.contains('stale');}
  catch(e){const c=store.get('fc_dust',null);if(c)renderDust(c,true);else{$('dust').classList.add('stale');}return false;}
  finally{clearTimeout(to);}
}
function renderDust(data,stale){
  const cur=(data.j||{}).current||{};
  const p10=cur.pm10,p25=cur.pm2_5;
  const g=grade(p10,p25);
  root.setProperty('--dust',g?GC[g]:'#555');
  $('dust').classList.toggle('stale',!!stale||!g);
  $('dustVals').innerHTML=g?`PM10 ${p10!=null?Math.round(p10):'–'} · PM2.5 ${p25!=null?Math.round(p25):'–'}<small>㎍/㎥</small>`:'';
}

/* ---------- wake lock & fullscreen ---------- */
let wl=null;
async function reqWake(){
  if(!('wakeLock' in navigator)){$('wlStatus').textContent='화면 켜짐 유지(Wake Lock) 미지원 — 기기 설정에서 화면 꺼짐 시간을 늘리세요.';return}
  try{wl=await navigator.wakeLock.request('screen');$('wlStatus').textContent='화면 켜짐 유지: 활성';
    wl.addEventListener('release',()=>{$('wlStatus').textContent='화면 켜짐 유지: 해제됨'});}
  catch(e){$('wlStatus').textContent='화면 켜짐 유지 실패: '+e.message+' (HTTPS 필요)';}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){FH.finish();FM.finish();}
  if(document.visibilityState==='visible'){reqWake();first=true;FH.cur=FM.cur=null;}});
function toggleFS(){const d=document,el=d.documentElement;
  try{if(d.fullscreenElement||d.webkitFullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d)}
  else{const p=(el.requestFullscreen||el.webkitRequestFullscreen).call(el);if(p&&p.then)p.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{});}}catch(e){}}

/* ---------- settings UI ---------- */
function fillSelect(id,obj,label){const s=$(id);Object.keys(obj).forEach(k=>{const o=document.createElement('option');o.value=k;o.textContent=label?label(obj[k],k):k;s.appendChild(o)});}
fillSelect('s_font',FONTS,f=>f.name);fillSelect('s_theme',THEMES,t=>t.name);fillSelect('s_city',CITIES);
const keys=Object.keys(DEF);
function syncUI(){keys.forEach(k=>{const e=$('s_'+k);if(!e)return;if(e.type==='checkbox')e.checked=!!S[k];else e.value=S[k];});
  $('o_size').textContent=S.size+'%';$('o_bright').textContent=S.bright+'%';$('o_nightBright').textContent=S.nightBright+'%';}
keys.forEach(k=>{const e=$('s_'+k);if(!e)return;
  e.addEventListener(e.type==='range'||e.type==='color'?'input':'change',()=>{
    S[k]=e.type==='checkbox'?e.checked:(e.type==='range'?+e.value:e.value);
    if(k==='theme'){const t=THEMES[S.theme];if(t.digit.startsWith('#')&&t.digit.length===7)S.cDigit=t.digit;}
    save();syncUI();applyAll();tick1();
    if(k==='flipSound')unlockAudio();
    if(k==='city'||k==='geo'){loc=null;fetchDust();}
  });});
function tick1(){const d=new Date();let h=d.getHours();if(S.h12)h=h%12||12;FH.set(S.h12?String(h):p2(h),false);FM.set(p2(d.getMinutes()),false);$('dateText').textContent=fmtDate(d);$('ampm').textContent=S.h12?(d.getHours()<12?'오전':'오후'):'';}
let gearT=0;
document.addEventListener('click',e=>{if($('panel').contains(e.target)||e.target===$('gear'))return;
  unlockAudio();$('gear').classList.add('show');clearTimeout(gearT);gearT=setTimeout(()=>$('gear').classList.remove('show'),3000);reqWake();});
$('gear').addEventListener('click',()=>{$('panel').hidden=false;$('gear').classList.remove('show');});
$('closeP').addEventListener('click',()=>{$('panel').hidden=true});
$('panel').addEventListener('click',e=>{if(e.target===$('panel'))$('panel').hidden=true});
$('fsBtn').addEventListener('click',toggleFS);
$('refreshDust').addEventListener('click',()=>{loc=null;schedDust();fetchDust()});
/* keep the tap from showing the gear, but still do the global handler's audio/wake-lock work */
$('dust').addEventListener('click',e=>{e.stopPropagation();unlockAudio();reqWake();tapDust();});
$('dust').addEventListener('animationend',e=>{if(e.animationName==='dustFlash')$('dust').classList.remove('flash');});

/* ---------- init ---------- */
syncUI();applyAll();tick();
const cached=store.get('fc_dust',null);if(cached)renderDust(cached,true);
fetchDust();schedDust();
window.addEventListener('online',fetchDust);
reqWake();
/* dev: ?demo=1 flips both cards every 3s with incrementing numbers */
if(DEMO){const fz=/[?&]freeze=(\d+)/.exec(location.search); // &freeze=ms pauses the first flip at that time (screenshots)
  const step=()=>{demoN++;FH.set(p2((demoN*7)%24),true);FM.set(p2(demoN%60),true);};
  if(fz&&document.getAnimations)setTimeout(()=>{FH.finish=FM.finish=()=>{};step();
    document.getAnimations().forEach(a=>{a.pause();a.currentTime=+fz[1];});},500);
  else setInterval(step,3000);}
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){navigator.serviceWorker.register('sw.js').catch(()=>{});}
})();
