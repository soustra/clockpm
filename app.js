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
  nightBright:30,shift:true,dustStyle:'vals',geo:true,city:'서울'};
const S=Object.assign({},DEF,store.get('fc_settings',{}));
if(!['vals','dot','glow','off'].includes(S.dustStyle))S.dustStyle='vals';
const save=()=>store.set('fc_settings',S);

/* ---------- flip cards ---------- */
function mkFlip(el){
  el.innerHTML='<div class="half t st"><span></span></div><div class="half b sb"><span></span></div>'+
    '<div class="half t leaf lt" style="display:none"><span></span></div><div class="half b leaf lb" style="display:none"><span></span></div>';
  const q=c=>el.querySelector(c+' span');
  const f={cur:null,st:q('.st'),sb:q('.sb'),lt:q('.lt'),lb:q('.lb'),ltE:el.querySelector('.lt'),lbE:el.querySelector('.lb'),timer:0};
  f.set=function(v,animate){
    if(v===f.cur)return;
    const old=f.cur; f.cur=v;
    clearTimeout(f.timer);
    if(!animate||old==null||document.hidden){
      f.st.textContent=f.sb.textContent=v;f.ltE.style.display=f.lbE.style.display='none';return;}
    f.st.textContent=v;f.sb.textContent=old;f.lt.textContent=old;f.lb.textContent=v;
    [f.ltE,f.lbE].forEach(e=>{e.classList.remove('go');e.style.display='';void e.offsetWidth;e.classList.add('go')});
    f.timer=setTimeout(()=>{f.sb.textContent=v;f.ltE.style.display=f.lbE.style.display='none';
      f.ltE.classList.remove('go');f.lbE.classList.remove('go')},650);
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
function tick(){
  const d=new Date();let h=d.getHours();let ap='';
  if(S.h12){ap=h<12?'오전':'오후';h=h%12||12;}
  FH.set(S.h12?String(h):p2(h),!first);FM.set(p2(d.getMinutes()),!first);first=false;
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
async function fetchDust(){
  const l=await getLoc();
  const url=`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${l.lat}&longitude=${l.lon}&current=pm10,pm2_5&timezone=Asia%2FSeoul`;
  try{const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw new Error(r.status);
    const j=await r.json();const data={j,name:l.name,at:Date.now()};store.set('fc_dust',data);renderDust(data);}
  catch(e){const c=store.get('fc_dust',null);if(c)renderDust(c,true);else{$('dust').classList.add('stale');}}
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
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){reqWake();first=true;FH.cur=FM.cur=null;}});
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
    if(k==='city'||k==='geo'){loc=null;fetchDust();}
  });});
function tick1(){const d=new Date();let h=d.getHours();if(S.h12)h=h%12||12;FH.set(S.h12?String(h):p2(h),false);FM.set(p2(d.getMinutes()),false);$('dateText').textContent=fmtDate(d);$('ampm').textContent=S.h12?(d.getHours()<12?'오전':'오후'):'';}
let gearT=0;
document.addEventListener('click',e=>{if($('panel').contains(e.target)||e.target===$('gear'))return;
  $('gear').classList.add('show');clearTimeout(gearT);gearT=setTimeout(()=>$('gear').classList.remove('show'),3000);reqWake();});
$('gear').addEventListener('click',()=>{$('panel').hidden=false;$('gear').classList.remove('show');});
$('closeP').addEventListener('click',()=>{$('panel').hidden=true});
$('panel').addEventListener('click',e=>{if(e.target===$('panel'))$('panel').hidden=true});
$('fsBtn').addEventListener('click',toggleFS);
$('refreshDust').addEventListener('click',()=>{loc=null;fetchDust()});

/* ---------- init ---------- */
syncUI();applyAll();tick();
const cached=store.get('fc_dust',null);if(cached)renderDust(cached,true);
fetchDust();setInterval(fetchDust,30*60000);
window.addEventListener('online',fetchDust);
reqWake();
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){navigator.serviceWorker.register('sw.js').catch(()=>{});}
})();
