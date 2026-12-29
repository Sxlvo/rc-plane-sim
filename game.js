{
const $=i=>document.getElementById(i),cl=Sim.cl;
const I={thr:0,lx:0,rx:0,ry:0,g6:true,tp:0,tr:0,tm:0,bp:0,br:0,wind:0};
const G={tx:true,plane:true,bound:true,up:false,led:true,arm:false,cam:0,pause:true,lesson:-1,turn:0,ph:0,over:false,test:false,snd:false,gnd:false,q:'auto',pl:'f22',map:matchMedia('(pointer:coarse)').matches?'campo':'festa',time:'tramonto',crs:-1,gi:0,t0:0,ct:0,smoke:false,score:true,cd:1,ce:.26,cy:0,mz:0,guns:true,ko:0,ev:.7,menu:true,gate:null,ox:0,go:0,ft:0,vol:.7};
let S=Sim.fresh();
let gpOn=false,ps=true;const touchy=matchMedia('(pointer:coarse)').matches;$('app').classList.toggle('touch',touchy);
/* the same instruction, worded for whatever the person is flying with */
const by=(kb,pad,t)=>gpOn?pad:touchy||typeof gpo==='string'?t:kb;
const HOW={thr:()=>by('hold '+kn('up'),'hold '+pn('up'),'left stick up'),cut:()=>by('hold '+kn('dn'),'hold '+pn('dn'),'left stick down'),pull:()=>by('tap '+kn('pu'),'right stick down','right stick down'),push:()=>by('tap '+kn('pd'),'right stick up','right stick up'),l:()=>by('tap '+kn('rl'),'right stick left','right stick left'),r:()=>by('tap '+kn('rr'),'right stick right','right stick right'),go:()=>by('press '+kn('go'),'press '+pn('go'),'tap Launch')};

/* ---------- scena ---------- */
let R3=null;
try{if(window.THREE)R3=makeScene($('gl'),$('view'),$('pip'))}catch(e){console.error(e)}
if(!R3)$('no3d').hidden=false;
const pre=()=>S.mode==='hand'||S.mode==='ground'&&!S.flown;

/* ---------- suono ---------- */
/* parte al primo clic o tasto, come chiedono i browser */
const fx=(k,x,d)=>G.snd&&Snd.fx(k,x,d),beep=(n=1)=>fx(n>1?'bip2':'bip');
const press=(id,v)=>$(id).setAttribute('aria-pressed',!!v);
const MODEL={0:{n:'Realistic'},1:{n:'Easy'}},setE=(v,f)=>{if(guest()&&!f)return only();I.easy=!!+v;seg('cE',I.easy?1:0);$('eE').textContent=I.easy?'Forgiving: it stays steady and hardly ever stalls.':'Stalls, spins, gusts, thermals, torque and a battery that fades. If you keep crashing, start with Easy.';store();if(!f)tell();if(tab==='races')races();if(staged||!open())reset2()};
const setS=(v,sv)=>{G.snd=v;press('snd',v);if(v)Snd.init();Snd.vol(v?G.vol:0);if(sv)store()};
/* registrazione: 4 pose per fotogramma, così il mosso è quello di una cinepresa */
let mr=null;const recUI=v=>{$('rec').hidden=!v;$('app').classList.toggle('recs',v);$('reg').lastElementChild.textContent=v?'Stop':'Record'};
let vq=null,vn=0,vd=0;const record=()=>{if(mr){mr.stop();return}const c=$('gl'),ty=['video/mp4;codecs=avc1.640033','video/webm;codecs=vp9','video/webm'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t));closeMenu();if(!ty||!c.captureStream||!R3){flash("This browser can't record video.");return}
 /* 30 fotogrammi al secondo esatti: ogni immagine viene consegnata al video appena disegnata */
 R3.rec=4;const L=[];let st=c.captureStream(0),tk=st.getVideoTracks()[0];vq=tk&&tk.requestFrame?()=>tk.requestFrame():st.requestFrame?()=>st.requestFrame():null;if(!vq){st=c.captureStream(30);vq=()=>{}}vn=performance.now();vd=0;mr=new MediaRecorder(st,{mimeType:ty,videoBitsPerSecond:24e6});mr.ondataavailable=e=>e.data.size&&L.push(e.data);mr.onstop=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(L,{type:ty}));a.download='flight.'+(ty.includes('mp4')?'mp4':'webm');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2e4);mr=null;R3.rec=0;recUI(false);flash('Video saved to your downloads.')};mr.start();recUI(true)};$('reg').onclick=$('rec').onclick=record;
$('snd').onclick=()=>setS(!G.snd,1);$('vol').oninput=()=>{G.vol=$('vol').value/100;if(!G.snd)setS(true);Snd.vol(G.vol);store()};$('ev').oninput=()=>{G.ev=$('ev').value/100;Snd.engines(G.ev);store()};
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{if(G.snd&&Snd.init())Snd.engines(G.ev)},{capture:true});
/* da che lato dello schermo arriva un suono */
const side=()=>{try{return R3.project(S.p).x*.7}catch{return 0}};

/* ---------- telecomando ---------- */
const kb={},touch={L:0,R:0};
const ui=()=>{const pos=(id,x,y)=>{const k=$(id).firstElementChild;k.style.left=50+x*33+'%';k.style.top=50-y*33+'%'};
 pos('pL',I.lx,I.thr*2-1);pos('pR',I.rx,I.ry);$('gz').textContent=Math.round(I.thr*100)+'%';
 for(const d of document.querySelectorAll('[data-t]')){const v=I[d.dataset.t],o=d.querySelector('output');const n={tm:'Yaw trim',tp:'Pitch trim',tr:'Roll trim'}[d.dataset.t],s=v?(d.dataset.t==='tp'?(v>0?'↑':'↓'):(v>0?'→':'←'))+Math.abs(v):'0';if(o.dataset.v!==s){o.dataset.v=s;o.innerHTML=n+'<br>'+s}}};
for(const id of['L','R']){const e=$('p'+id);let on=null;
 const mv=v=>{const r=e.getBoundingClientRect(),x=cl((v.clientX-r.left-r.width/2)/(r.width*.33),-1,1),y=cl(-(v.clientY-r.top-r.height/2)/(r.height*.33),-1,1);
  if(id==='L'){I.lx=Math.abs(x)<.25?0:x;I.thr=(y+1)/2;if(I.thr<.03)I.thr=0}else{I.rx=x;I.ry=y}};
 e.onpointerdown=v=>{if(on!==null)return;on=v.pointerId;touch[id]=1;e.setPointerCapture(on);mv(v);v.preventDefault()};
 e.onpointermove=v=>v.pointerId===on&&mv(v);
 e.onpointerup=e.onpointercancel=e.onlostpointercapture=v=>{if(v.pointerId!==on)return;on=null;touch[id]=0;if(id==='L')I.lx=0;else I.rx=I.ry=0}}
const trim=(k,d)=>{I[k]=cl(I[k]+d,-6,6);beep();store()};
document.querySelectorAll('[data-t]').forEach(d=>{const[b0,b1]=d.querySelectorAll('button');b0.onclick=()=>trim(d.dataset.t,-1);b1.onclick=()=>trim(d.dataset.t,1)});
const setMode=g=>{I.g6=g;$('mode').textContent=g?'6G':'3D';$('mode').title=g?'6G: levels itself when you let go':'3D: no self-levelling';press('mode',!g)};
$('mode').onclick=()=>setMode(!I.g6);
const arm=()=>{if(!G.tx||!G.bound||S.stunt)return;G.arm=!G.arm;if(G.arm)beep(2)};$('act').onclick=arm;$('trb').onclick=()=>press('trb',$('app').classList.toggle('trims'));
const led=()=>{G.led=!G.led;$('led').setAttribute('aria-pressed',G.led)};$('led').onclick=led;
const power=v=>{G.tx=v;press('pw',v);if(!v&&pre())G.bound=false};
$('pw').onclick=()=>{if(!G.tx&&!G.plane){flash('Switch on the plane first, then the transmitter.');return}power(!G.tx);G.up=false};
const CAMS={0:{n:'Pilot'},1:{n:'Chase'},2:{n:'Onboard'}},setCam=v=>{G.cam=v;seg('cC',v)},seg=(id,v)=>{for(const b of $(id).children)press2(b,b.dataset.v===String(v))},press2=(b,v)=>b.setAttribute('aria-pressed',v);
const camb=()=>{setCam((G.cam+1)%3);G.cu=G.cam;store();flash('Camera: '+['pilot, standing on the ground','chase','onboard'][G.cam])};
/* telecamera che insegue: distanza, altezza e giro attorno all'aereo si regolano con mouse, dita, tasti o cursori */
const camUI=()=>{$('cdR').value=Math.round(Math.log(G.cd/.6)/Math.log(10)*100);$('ceR').value=Math.round((G.ce+.1)/1.3*100)},zoom=k=>{G.cd=cl(G.cd*k,.6,6);camUI();store()},camReset=()=>{G.cd=1;G.ce=.26;G.cy=0;camUI();store()};
$('cdR').oninput=()=>{G.cd=.6*Math.pow(10,$('cdR').value/100);store()};$('ceR').oninput=()=>{G.ce=$('ceR').value/100*1.3-.1;store()};$('cz').onclick=camReset;
{const e=$('gl'),P=new Map();let pd=0;e.style.touchAction='none';e.addEventListener('pointerdown',v=>{if(v.button)return;P.set(v.pointerId,[v.clientX,v.clientY]);try{e.setPointerCapture(v.pointerId)}catch{}pd=0});
 e.addEventListener('pointermove',v=>{const p=P.get(v.pointerId);if(!p)return;const dx=v.clientX-p[0],dy=v.clientY-p[1];p[0]=v.clientX;p[1]=v.clientY;if(P.size>1){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom(pd/Math.max(d,1));pd=d;return}if(G.cam===1){G.drag=true;G.cy=wrap(G.cy-dx*.006);G.ce=cl(G.ce+dy*.005,-.1,1.2)}});
 const up=v=>{if(P.delete(v.pointerId)&&!P.size){G.drag=false;camUI();store()}pd=0};for(const k of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(k,up);
 e.addEventListener('wheel',v=>{v.preventDefault();if(G.cam===1)zoom(Math.exp(cl(v.deltaY,-120,120)*.0016))},{passive:false});e.addEventListener('dblclick',()=>{if(G.cam===1){G.cy=0;G.ce=.26;camUI();store()}})}
const WINDS={0:{n:'None'},2:{n:'Light'},4:{n:'Medium'},'6.5':{n:'Strong'}},setW=(v,f)=>{if(guest()&&!f)return only();I.wind=+v;seg('cW',v);store();if(!f)tell()};
const crook=v=>{G.crook=v;press('crook',v);const r=()=>(Math.random()<.5?-1:1)*(2+Math.floor(Math.random()*3))*.035;I.br=v?r():0;I.bp=v?r()*.7:0};
$('crook').onclick=()=>crook(!G.crook);
const paus=v=>{G.pause=v};
/* ---------- menu: one panel, opened with Esc ---------- */
const open=()=>!$('menu').hidden,TABS=['fly','races','friends','controls','settings'];let tab='fly',staged=true;
const go=t=>{tab=t;for(const b of $('tabs').children)b.setAttribute('aria-selected',b.dataset.p===t);for(const k of TABS)$('p-'+k).hidden=k!==t;$('body').scrollTop=0;if(t!=='controls'){test(false);capEnd();nst2('')}if(t==='races')races()};
const test=v=>{G.test=v;press('tst',v)};$('tst').onclick=()=>test(!G.test);
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.p)};
/* a flight in progress is only paused; before take-off the plane is shown from close up */
const label=()=>{staged=pre()||G.over;G.menu=open()&&staged;$('resume').textContent=G.over?'Fly again':staged?'Fly':'Resume flight';$('re').hidden=staged;$('resume').parentNode.style.gridTemplateColumns=staged?'1fr':''};
const openMenu=t=>{bigMap(false,1);if(!open()){$('menu').hidden=false;$('app').classList.add('menu');for(const k in kb)delete kb[k];I.lx=I.rx=I.ry=0;paus(true)}go(t||tab);label();$('resume').focus({preventScroll:true})};
const closeMenu=()=>{if(!open())return;capEnd();$('menu').hidden=true;$('app').classList.remove('menu');$('menu').classList.remove('nav');test(false);G.menu=false;document.activeElement?.blur?.();if(G.over)reset();paus(false)};
const toggle=()=>open()?closeMenu():openMenu();
$('x').onclick=$('resume').onclick=closeMenu;$('mb').onclick=()=>openMenu();$('re').onclick=()=>{closeMenu();reset()};
/* arrow keys and D-pad move between the controls on the page */
const first1=()=>[...$('p-'+tab).querySelectorAll('button,input')].find(e=>e.offsetParent&&!e.disabled)?.focus();
const nav=(dx,dy)=>{const m=$('menu');m.classList.add('nav');const c=document.activeElement;if(c?.type==='range'&&dx){c.value=+c.value+dx*10;c.dispatchEvent(new Event('input'));return}
 const L=[...m.querySelectorAll('button,input,a')].filter(e=>e.offsetParent&&!e.disabled);if(!L.includes(c)){first1();return}
 const R=c.getBoundingClientRect(),cx=R.left+R.width/2,cy=R.top+R.height/2;let best=null,bd=1e9;for(const e of L){if(e===c)continue;const q=e.getBoundingClientRect(),gx=dx>0?q.left-R.right:dx<0?R.left-q.right:Math.max(0,q.left-cx,cx-q.right),gy=dy>0?q.top-R.bottom:dy<0?R.top-q.bottom:Math.max(0,q.top-cy,cy-q.bottom);if((dx&&gx<-3)||(dy&&gy<-3))continue;const d=dx?gx+gy*5:gy+gx*2;if(d<bd){bd=d;best=e}}
 best?.focus({preventScroll:true});best?.scrollIntoView({block:'nearest'})};
const STARTS={0:{n:'Hand launch'},1:{n:'From the runway'}},setG=v=>{G.gnd=!!v&&!!Sim.PL[G.pl].gear;gear();store();if(staged||!open())reset2()},gear=()=>{const g=!!Sim.PL[G.pl].gear;seg('cF',G.gnd&&g?1:0);$('cF').lastElementChild.disabled=!g;$('noG').hidden=g};
const panel=v=>{G.tp=v;$('app').classList.toggle('notx',!v);press('txb',v)};$('txb').onclick=()=>{panel(!G.tp);G.tu=G.tp;store()};
/* gradini di qualità: [livello, pixel al massimo]. In automatico si scende appena le immagini rallentano e si risale solo se c'è margine */
const TIER=[[0,.6e6],[0,1e6],[1,.8e6],[1,1.3e6],[2,1.6e6],[2,2.3e6],[2,3.1e6]],QUAL={0:{n:'Low'},1:{n:'Medium'},2:{n:'High'},auto:{n:'Auto'}};let tier=touchy?2:4,cap=6,wn=0,wt=0,bad=0,good=0,was=0,calm=0;try{const v=localStorage.getItem('f22tier');if(v!==null&&+v>=0&&+v<=6)tier=Math.round(+v)}catch{}
const setT2=t=>{tier=cl(t,0,6);R3?.quality(...TIER[tier]);bad=good=wn=wt=0;try{localStorage.setItem('f22tier',tier)}catch{}},setQ=v=>{G.q=String(v);seg('cQ',G.q);if(v==='auto'){cap=6;setT2(tier)}else R3?.quality(+v,[.9e6,1.4e6,3.1e6][+v])};
/* una finestra ogni 45 immagini; se scendere non aiuta, il limite non è la scheda video e si torna indietro */
const pace=ms=>{if(ms>1500){wn=wt=0;return}wn++;wt+=ms;if(wn<45&&(wt<1500||wn<4))return;const a=wt/wn;wn=wt=0;if(calm>0){calm--;return}
 if(was){const w=was;was=0;if(a>w.a*.94&&a>18.6){if(++w.n>1){setT2(w.t);cap=w.t;calm=60;return}was=w}}
 if(a>18.6){good=0;if(++bad>1&&tier>0){const t=tier;was=was||{a,t,n:0};cap=Math.max(1,tier-1);setT2(tier-(a>26?2:1));if(t===tier)was=0;calm=1}}else{bad=0;if(a<17.3&&++good>14&&tier<cap&&(S.mode!=='fly'||G.pause||G.menu)){setT2(tier+1);calm=1}}};
let fsx=false;$('full').onclick=()=>{const d=document;if(d.fullscreenElement){fsx=true;d.exitFullscreen()}else d.documentElement.requestFullscreen?.().then(()=>navigator.keyboard?.lock?.(['Escape'])).catch(()=>{})};
/* where the browser keeps Esc for itself, leaving full screen also opens the menu */
document.addEventListener('fullscreenchange',()=>{const f=!!document.fullscreenElement;press('full',f);if(!f&&!fsx&&!open())openMenu();fsx=false});
$('go').onclick=()=>primary();$('skip').onclick=()=>{G.lesson=-1;seen1();flash('Free flight. Press Esc for planes, maps and races.')};
const seen1=()=>{try{localStorage.setItem('f22first','1')}catch{}};
for(let i=0;i<4;i++){try{$('inv'+i).checked=localStorage.getItem('f22inv'+i)==='1'}catch{}$('inv'+i).onchange=e=>{try{localStorage.setItem('f22inv'+i,e.target.checked?'1':'0')}catch{}}}
/* #perf in the address shows quanto costa ogni effetto alla scheda video */
if(R3)window.motore=R3;let fps=0,cpu=0;const tempi=()=>{const on=/^#(perf|tempi)$/.test(location.hash);if(R3)R3.misura=on;let e=$('tmp');if(!on){e?.remove();return}if(!e){e=document.createElement('pre');e.id='tmp';e.style.cssText='position:fixed;right:10px;bottom:10px;z-index:99;margin:0;padding:10px 12px;background:#0c1b27e6;color:#fff;border-radius:8px;font:13px/1.5 ui-monospace,monospace';document.body.append(e)}const L=Object.entries(R3.tempi()).sort((a,b)=>b[1]-a[1]);e.textContent=L.map(([n,v])=>v.toFixed(2).padStart(6)+' ms  '+n).join('\n')+'\n'+L.reduce((a,[,v])=>a+v,0).toFixed(2).padStart(6)+' ms  graphics card total\n'+cpu.toFixed(2).padStart(6)+' ms  processor\n'+fps.toFixed(0).padStart(6)+' fps at '+R3.size.join('x')};addEventListener('hashchange',tempi);setInterval(()=>/^#(perf|tempi)$/.test(location.hash)&&tempi(),500);
let ft=0,fm='';const flash=t=>{fm=t;ft=performance.now()+3500};
const store=()=>{try{localStorage.setItem('f22sim',JSON.stringify({vr:4,pl:G.pl,m:G.map,tm:G.time,sm:G.smoke,sc:G.score,ez:!!I.easy,cd:G.cd,ce:G.ce,mz:G.mz,ev:G.ev,gu:G.guns,sn:G.snd,vo:G.vol,g:G.gnd,q:G.q,w:String(I.wind),c:G.cu,x:G.tu,d:$('dir').checked,t:[I.tp,I.tr,I.tm]}))}catch{}};
$('dir').onchange=()=>store();
let sn0=true;try{const d=JSON.parse(localStorage.getItem('f22sim')||'null');if(d){I.wind=[0,2,4,6.5].includes(+d.w)?+d.w:0;if(typeof d.x==='boolean')G.tu=d.x;$('dir').checked=!!d.d;[I.tp,I.tr,I.tm]=d.t.map(Number);G.cam=[0,1,2].includes(+d.c)?+d.c:0;if(Sim.PL[d.pl])G.pl=d.pl;if(MAPS[d.m])G.map=d.m;if(TIMES[d.tm]&&d.vr>=3)G.time=d.tm;G.smoke=!!d.sm;if(d.sc===false)G.score=false;I.easy=!!d.ez;if(d.cd>=.6&&d.cd<=6)G.cd=+d.cd;if(d.ce>=-.1&&d.ce<=1.2)G.ce=+d.ce;if([0,1,2].includes(d.mz))G.mz=d.mz;if(d.ev>=0&&d.ev<=1)G.ev=+d.ev;if(d.gu===false)G.guns=false;if(d.vo>=0&&d.vo<=1)G.vol=+d.vo;if(d.sn===false)sn0=false;G.gnd=!!d.g;if(d.vr>=4&&['auto','0','1','2'].includes(d.q))G.q=d.q}}catch{}
G.tu=G.tu??true;const boot=()=>{setQ(G.q);panel(G.tu);G.cu=G.cam;setCam(G.cam);seg('cW',I.wind);seg('cE',I.easy?1:0);$('eE').textContent=I.easy?'Forgiving: it stays steady and hardly ever stalls.':'Stalls, spins, gusts, thermals, torque and a battery that fades. If you keep crashing, start with Easy.';press('sco',G.score);$('vol').value=G.vol*100;$('ev').value=G.ev*100;camUI();setGuns(G.guns,1);G.snd=sn0;press('snd',sn0);press('smk',G.smoke)};
/* ---------- scelta di aereo, mappa, ora ---------- */
const chips=(id,o,k,f)=>{$(id).innerHTML=Object.keys(o).map(i=>`<button data-v="${i}"><b>${o[i].n}</b>${o[i].d?`<span>${o[i].d}</span>`:''}</button>`).join('');$(id).onclick=e=>{const b=e.target.closest('button');if(b)f(b.dataset.v)};};
const mark=()=>{seg('cP',G.pl);seg('cM',G.map);seg('cT',G.time);gear();const p=Sim.PL[G.pl];for(const[i,v]of[['bV',p.v],['bG',p.g],['bF',p.f]])$(i).style.width=v*100+'%'};
let busy2=0;const world=()=>{if(!R3)return;const n=++busy2;$('load').hidden=false;setTimeout(async()=>{try{await Terra.ready}catch(e){console.error(e);$('no3d').hidden=false;return}if(n!==busy2)return;try{R3.load(G.map,G.time)}catch(e){console.error(e);$('no3d').hidden=false}reset2();label();R3.warm(S,I,G);$('load').hidden=true;ready?.();ready=null},40)};let ready=null;
/* back to the start, without leaving the menu */
const reset2=()=>{const c=G.crs;reset();if(open()){paus(true);label()}};
const setP=v=>{G.pl=v;Sim.setPlane(v);R3?.setPlane(v);if(!Sim.PL[v].gear)G.gnd=false;mark();store();reset2();if(tab==='races')races()};
const guest=()=>Net.role==='guest',only=()=>{const t='The person who created the room picks the map, time, wind and race.';flash(t);nst(t);if(open())go('friends')};
const setM=(v,f)=>{if(G.map===v)return;if(guest()&&!f)return only();G.map=v;mark();store();world();tell()},setT=(v,f)=>{if(G.time===v)return;if(guest()&&!f)return only();G.time=v;mark();store();world();tell()};
const setGuns=(v,f)=>{if(guest()&&!f)return only();G.guns=!!v;if($('gun'))press('gun',G.guns);if(!f){store();tell()}};if($('gun'))$('gun').onclick=()=>setGuns(!G.guns);
const wd=()=>({m:G.map,t:G.time,w:I.wind,e:I.easy?1:0,g:G.guns?1:0}),tell=()=>Net.role==='host'&&Net.world(wd());
chips('cP',Sim.PL,0,setP);chips('cM',MAPS,0,v=>setM(v));chips('cT',TIMES,0,v=>setT(v));chips('cW',WINDS,0,v=>setW(v));chips('cE',MODEL,0,v=>setE(v));chips('cF',STARTS,0,v=>setG(+v));chips('cC',CAMS,0,v=>{setCam(+v);G.cu=G.cam;store()});chips('cQ',QUAL,0,v=>{setQ(v);store()});boot();
const cyc=(o,v,d)=>{const k=Object.keys(o);return k[(k.indexOf(v)+d+k.length)%k.length]};
$('sco').onclick=()=>{G.score=!G.score;press('sco',G.score);if(!G.score){SC.ls.splice(0).forEach(l=>l.e.remove())}store()};
$('smk').onclick=()=>{G.smoke=!G.smoke;press('smk',G.smoke);store()};
/* record dei percorsi, in questo browser */
let REC={};try{REC=JSON.parse(localStorage.getItem('f22rec')||'{}')||{}}catch{}
const rk=(c=G.crs)=>[c,G.map,G.pl,...(I.easy?[]:['r'])].join('-'),tf=t=>`${Math.floor(t/60)}:${(t%60).toFixed(1).padStart(4,'0')}`;
const races=()=>{$('courses').innerHTML=Sim.COURSES.map((c,i)=>{const b=REC[rk(i)],p=Sim.len(c.g)/(Sim.plane().vr*1.15);return`<button data-c="${i}"><b>${c.n}</b><span>${c.d}</span><span>Gold: under ${tf(p)}. ${b?'Your best: '+tf(b):'No time yet'}</span></button>`}).join('')};$('courses').onclick=e=>{const b=e.target.closest('button');if(b)race(+b.dataset.c)};
const par=()=>Sim.len(Sim.COURSES[G.crs].g)/(Sim.plane().vr*1.15);


function reset(cold){scNew();bigMap(false,1);S=Sim.fresh(G.gnd);G.ox=Net.role?[0,-2.4,2.4,-1.2][Net.me]:0;S.p[0]+=G.ox;G.ft=0;tch=true;lm0=S.mode;I.thr=0;I.lx=I.rx=I.ry=0;G.arm=false;G.over=false;G.turn=0;G.ph=0;G.up=false;G.gi=0;G.ct=0;G.win=null;gunR();if(G.lesson>=0)G.lesson=0;setMode(true);R3?.clear();if(G.crs>=0)R3?.setGate(0);
 if(cold){G.plane=false;G.bound=false;power(false)}else{G.plane=true;power(true);G.bound=true}paus(false)}
let tch=true,lm0='';const begin=(l,c,crs=-1)=>{G.go=0;G.lesson=l;G.crs=crs;G.menu=false;if(open()){$('menu').hidden=true;$('app').classList.remove('menu');test(false);document.activeElement?.blur?.()}R3?.course(crs>=0?Sim.COURSES[crs]:null);setCam(crs>=0&&!G.cu?1:G.cu||0);reset(c)};
const race=i=>{if(Net.role&&Net.pals.size){if(guest())return only();Net.race(i,4);return duel(i,4)}begin(-1,false,i)};
/* sfida: stesso percorso, via insieme, vince chi finisce prima */
const duel=(i,d)=>{if(i<0||!Sim.COURSES[i])return;begin(-1,false,i);G.go=performance.now()+d*1000;G.cd=9;res=new Map()};let res=new Map();
$('sL').onclick=()=>begin(0);$('sZ').onclick=()=>begin(0,true);
function primary(){if(open()){const e=document.activeElement;return $('menu').contains(e)&&e.click?e.click():closeMenu()}
 if(G.over)return reset();if(!G.plane){G.plane=true;beep();return}if(!G.tx&&pre()){power(true);return}
 if(S.mode==='ground'&&S.flown&&S.V<3){Sim.relaunch(S);I.thr=Math.max(I.thr,.8);fx('lancio',side());return}
 if(!pre())return;if(!G.bound){flash('Finish pairing first: throttle all the way up, then all the way down.');return}
 if(S.mode==='ground'){flash(`You're on the runway: raise the throttle to 80–100% (${HOW.thr()}) and it takes off by itself.`);return}
 if(I.thr<.6){flash(`Not enough throttle to launch. Raise it to 80–100% (${HOW.thr()}).`);return}
 if(G.go>performance.now()){flash('Wait for the start.');return}
 Sim.launch(S);fx('lancio',side())}
const back=()=>open()?closeMenu():reset(),step=d=>{go(TABS[(TABS.indexOf(tab)+d+TABS.length)%TABS.length]);$('menu').classList.add('nav');first1()};
const cut=()=>{I.thr=0;flash('Throttle cut.')};

/* tastiera */
/* ogni azione: [id, nome, tasto, tasto del controller, si tiene premuta] ; tutto si può riassegnare nella scheda Controls */
const ACT=[['Flying',[['go','Launch, take off again or try again','Enter',0],['up','Throttle up','KeyW',7,1],['dn','Throttle down','KeyS',6,1],['cut','Cut the throttle','KeyX',10],['pu','Climb','ArrowDown',null,1],['pd','Dive','ArrowUp',null,1],['rl','Turn left','ArrowLeft',null,1],['rr','Turn right','ArrowRight',null,1],['yl','Swing the nose left','KeyA',null,1],['yr','Swing the nose right','KeyD',null,1],['fire','Fire the guns','KeyF',5,1],['stunt','Stunt, then a direction','Space',2],['mode','6G or 3D mode','KeyG',3]]],
['Map and camera',[['map','Open the map','KeyM',17],['mz','Minimap scale','KeyN',null],['cam','Change camera','KeyC',8],['near','Chase camera: near, normal or far','KeyQ',4],['zin','Chase camera nearer','Equal',null],['zout','Chase camera farther','Minus',null],['zres','Reset the chase camera','KeyZ',null]]],
['Plane',[['re','Restart','KeyR',1],['led','Lights','KeyH',11],['smk','Smoke trail','KeyB',null],['start','Hand launch or runway','KeyT',null],['rec','Record a video','KeyV',null],['pw','Transmitter on or off','KeyY',null],['pdn','Trim nose down','KeyI',12],['pup','Trim nose up','KeyK',13],['tl','Trim roll left','KeyJ',14],['tr','Trim roll right','KeyL',15],['yml','Trim yaw left','KeyU',null],['ymr','Trim yaw right','KeyO',null]]]];
const AL=ACT.flatMap(g=>g[1]),HOLD=new Set(AL.filter(a=>a[4]).map(a=>a[0])),DEF=i=>Object.fromEntries(AL.map(a=>[a[0],a[i]]));let BK=DEF(2),BP=DEF(3),KL={};
const FN={go:()=>primary(),cut:()=>cut(),stunt:()=>arm(),mode:()=>setMode(!I.g6),map:()=>bigMap(!bigOn),mz:()=>mapZ(),cam:()=>camb(),near:()=>{G.cd=G.cd<.95?1:G.cd<1.6?2.2:.7;camUI();store();flash('Chase camera: '+(G.cd<.95?'near':G.cd<1.6?'normal':'far'))},zin:()=>zoom(.85),zout:()=>zoom(1.18),zres:()=>camReset(),re:()=>reset(),led:()=>led(),smk:()=>$('smk').click(),start:()=>setG(!G.gnd),rec:()=>record(),pw:()=>$('pw').click(),pdn:()=>trim('tp',1),pup:()=>trim('tp',-1),tl:()=>trim('tr',-1),tr:()=>trim('tr',1),yml:()=>trim('tm',-1),ymr:()=>trim('tm',1)};
/* codici che il controller può avere e tasti che restano fissi */
const okK=c=>typeof c==='string'&&/^[A-Z][A-Za-z0-9]{1,20}$/.test(c)&&!/^(Escape|Tab|Digit[1-4]|F\d+|Meta|Control|Alt)/.test(c),okP=i=>Number.isInteger(i)&&i>=0&&i<18&&i!==9&&i!==16;
try{const d=JSON.parse(localStorage.getItem('f22keys')||'null');if(d){for(const a of AL){const k=a[0];if(d.k&&k in d.k)BK[k]=okK(d.k[k])?d.k[k]:null;if(d.p&&k in d.p)BP[k]=okP(d.p[k])?d.p[k]:null}for(const c in d.l||{})if(okK(c))KL[c]=String(d.l[c]).slice(0,6)}}catch{}
const saveK=()=>{try{localStorage.setItem('f22keys',JSON.stringify({k:BK,p:BP,l:KL}))}catch{}};
const KN={ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Space:'Space',Enter:'Enter',Equal:'+',Minus:'−',ShiftLeft:'Left Shift',ShiftRight:'Right Shift',Backspace:'⌫',NumpadEnter:'Num Enter'},kname=c=>!c?'–':KN[c]||KL[c]||c.replace(/^(Key|Digit)/,'').replace(/^Numpad/,'Num ');
const PSN=['✕','○','□','△','L1','R1','L2','R2','Create','Options','L3','R3','D-pad ↑','D-pad ↓','D-pad ←','D-pad →','PS','Touchpad'],XBN=['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS','D-pad ↑','D-pad ↓','D-pad ←','D-pad →','Xbox','Share'],pname=i=>i==null?'–':(ps?PSN:XBN)[i];
const kn=a=>kname(BK[a]),pn=a=>pname(BP[a]),byK=c=>AL.find(a=>BK[a[0]]===c)?.[0],byP=i=>AL.find(a=>BP[a[0]]===i)?.[0],KH=a=>!!(BK[a]&&kb[BK[a]]),PH=a=>gpOn&&!G.test&&BP[a]!=null&&!!pb[BP[a]];
/* tabella dei comandi: si clicca una casella e si preme il nuovo tasto. Se era già usato, le due azioni se lo scambiano */
let CAP=null;const keyUI=()=>{$('kbT').innerHTML=ACT.map(([t,L])=>`<h3>${t}</h3>`+L.map(([a,n])=>`<div class="kr" data-p="${BP[a]??''}"><span>${n}</span><button data-a="${a}" data-d="k" aria-label="${n}, keyboard: ${kn(a)}">${kn(a)}</button><button data-a="${a}" data-d="p" aria-label="${n}, controller: ${pn(a)}">${pn(a)}</button></div>`).join('')).join('');$('kT').innerHTML=`<kbd>${kn('up')}</kbd><kbd>${kn('dn')}</kbd>`;$('kS').innerHTML=['rl','pd','pu','rr'].map(a=>`<kbd>${kn(a)}</kbd>`).join('')};
const capEnd=()=>{if(!CAP)return;const{a,d}=CAP;CAP=null;$('capS').hidden=true;keyUI();$('kbT').querySelector(`[data-a="${a}"][data-d="${d}"]`)?.focus({preventScroll:true})};
const assign=(a,d,v)=>{const B=d==='k'?BK:BP,o=AL.find(x=>B[x[0]]===v)?.[0];if(o&&o!==a)B[o]=B[a];B[a]=v;saveK();capEnd();nst2(o&&o!==a?`${AL.find(x=>x[0]===o)[1]} now uses ${d==='k'?kn(o):pn(o)}.`:'Saved.')},nst2=t=>{const e=$('capS');e.textContent=t;e.hidden=!t;clearTimeout(nst2.t);if(t&&!CAP)nst2.t=setTimeout(()=>{if(!CAP)e.hidden=true},4500)};
$('kbT').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,d=b.dataset.d;if(CAP)capEnd();if(d==='p'&&!gpOn){nst2('Connect a controller first and press any of its buttons.');return}test(false);CAP={a,d};const q=$('kbT').querySelector(`[data-a="${a}"][data-d="${d}"]`);q.classList.add('cap');q.textContent=d==='k'?'Press a key':'Press a button';q.focus({preventScroll:true});nst2(d==='k'?'Press the new key. Esc cancels, Backspace leaves it empty.':'Press the new button on the controller. Esc or Options cancels.')};
$('kbR').onclick=()=>{BK=DEF(2);BP=DEF(3);saveK();keyUI();nst2('All controls are back to the original ones.')};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&e.detail&&!open())b.blur()});
const ARR={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
addEventListener('keydown',e=>{if(CAP){e.preventDefault();e.stopPropagation();if(e.repeat)return;if(e.code==='Escape'){capEnd();nst2('');return}if(CAP.d!=='k')return;if(e.code==='Backspace'){assign(CAP.a,'k',null);return}if(!okK(e.code)){nst2('That key is reserved. Try another one.');return}if(e.key.length===1&&e.key!==' ')KL[e.code]=e.key.toUpperCase();assign(CAP.a,'k',e.code);return}
 if(e.ctrlKey||e.metaKey||e.altKey||!$('load').hidden)return;
 if(e.code==='Escape'){e.preventDefault();if(!e.repeat)bigOn?bigMap(false):toggle();return}
 if(bigOn){const c=e.code;if(ARR[c]){bigPan(...ARR[c]);e.preventDefault()}else if(e.key==='+'||c==='Equal')bigZ(.8);else if(e.key==='-'||c==='Minus')bigZ(1.25);else if(c===BK.map&&!e.repeat)bigMap(false);return}
 if(open()){const t=e.target,txt=t.tagName==='INPUT'&&/text|search|^$/.test(t.type);if(txt)return;if(ARR[e.code]){e.preventDefault();nav(...ARR[e.code])}else if(e.code==='Enter'&&!$('menu').contains(t))closeMenu();return}
 if(e.code==='Enter'&&e.target.tagName==='BUTTON'&&e.target.id!=='go')return;
 const a=byK(e.code);if(a){e.preventDefault();if(HOLD.has(a))kb[e.code]=1;else if(!e.repeat)FN[a]()}else if(/^Digit[1-4]$/.test(e.code)){if(!e.repeat)quick2(e.code[5]-1)}else if(e.key==='+')FN.zin();else if(e.key==='-')FN.zout()});
addEventListener('keyup',e=>{delete kb[e.code];if(e.code==='Space'&&e.target.tagName==='BUTTON'&&!open())e.preventDefault()});
addEventListener('blur',()=>{for(const k in kb)delete kb[k]});

/* nel menu i tasti del controller sono fissi: frecce per muoversi, ✕ per scegliere, ○ per tornare, L1 e R1 per le schede */
const NAVB={0:()=>primary(),1:()=>back(),4:()=>step(-1),5:()=>step(1),12:()=>nav(0,-1),13:()=>nav(0,1),14:()=>nav(-1,0),15:()=>nav(1,0)};
/* alcuni browser danno i tasti PlayStation in ordine grezzo: qui li rimetto a posto */
function norm(g){const bt=g.buttons.map(b=>b.value||+b.pressed),a=g.axes;
 if(g.mapping==='standard'||!/054c|dualsense|dualshock|wireless controller/i.test(g.id))return{b:bt,a:[a[0],a[1],a[2],a[3]]};
 const o=[1,2,0,3,4,5,6,7,8,9,10,11],b=o.map(i=>bt[i]||0);for(let i=12;i<18;i++)b[i]=0;b[16]=bt[12]||0;b[17]=bt[13]||0;
 const six=a.length>=6;if(a.length>9){const h=a[9];if(h<=1.01){const d=Math.round((h+1)*3.5);b[12]=+[7,0,1].includes(d);b[15]=+[1,2,3].includes(d);b[13]=+[3,4,5].includes(d);b[14]=+[5,6,7].includes(d)}}
 else if(bt.length>=18)for(let i=0;i<4;i++)b[12+i]=bt[14+i]||0;
 return{b,a:six?[a[0],a[1],a[2],a[5]]:[a[0],a[1],a[2],a[3]]}}
let pb=[],seen=false,ct=0,gpo=null;
const rumble=(s,ms)=>{try{gpo?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:s,weakMagnitude:s})?.catch?.(()=>{})}catch{}};
const pst=t=>{if($('gpS').textContent!==t)$('gpS').textContent=t};
let blocked=false;try{const pp=document.permissionsPolicy||document.featurePolicy;if(pp&&pp.features?.().includes('gamepad')&&!pp.allowsFeature('gamepad'))blocked=true}catch{}
/* telecomando vero dell'F22S, letto dal ricevitore Arduino (4 assi, tasti = stato di 6G, acrobazia, luci, acceso) */
const REAL=/2341|2a03|1b4f|leonardo|pro micro|arduino|f22s/i;let rl=[];
function realTx(g){const b=g.buttons.map(v=>v.pressed),a=[0,1,2,3].map(i=>(g.axes[i]||0)*($('inv'+i).checked?-1:1)),z=v=>Math.abs(v||0)<.06?0:v,ch=i=>b[i]!==rl[i];
 pst(b[3]?'F22S transmitter connected. Move the sticks to try it.':'Receiver connected. Switch on the F22S transmitter, with the plane off.');
 if(ch(3)&&!open()){if(b[3]!==G.tx)power(b[3]);if(!b[3])flash('Real transmitter off or out of range.')}
 if(b[3]&&!open()){I.thr=cl((1-a[1])/2,0,1);if(I.thr<.03)I.thr=0;I.lx=z(a[0]);I.rx=z(a[2]);I.ry=-z(a[3]);
  if(I.g6!==b[0])setMode(b[0]);if(ch(1)&&b[1]&&!G.arm)arm();if(ch(2)&&rl.length)led()}
 rl=b}
function pads(dt){let g=null;try{g=[...navigator.getGamepads()].find(p=>p&&p.connected)}catch{blocked=true}
 if(!g){if(typeof gpo==='string'){gpo=null;I.thr=I.lx=I.rx=I.ry=0;flash('Receiver disconnected.')}if(gpOn){gpOn=false;gpo=null;if(CAP?.d==='p')capEnd();I.lx=I.rx=I.ry=0;panel(G.tu);if(!pre()&&!G.over)openMenu();flash('Controller disconnected.')}
  pst(blocked?'This window blocks controllers. Open the simulator in its own Chrome or Edge tab.':'No controller found. Connect it and press any button.');return}
 if(REAL.test(g.id)&&g.mapping!=='standard'){if(gpo!==g.id){gpo=g.id;rl=[];panel(G.tu);flash('Real transmitter receiver connected.')}realTx(g);return}
 gpo=g;if(!gpOn){gpOn=true;ps=/054c|dualsense|dualshock|wireless controller|playstation/i.test(g.id)||!/xbox|045e/i.test(g.id);panel(false);pst('Connected: '+g.id.replace(/\(.*/,'').trim());keyUI();flash(`Controller connected. ${pname(9)} opens the menu.`);pb=norm(g).b.map(v=>v>.5)}
 const{b,a}=norm(g),z=(v,d=.1)=>Math.abs(v||0)<d?0:(v-Math.sign(v)*d)/(1-d),busy=open()||bigOn;
 if(bigOn){const zx=(b[7]||0)-(b[6]||0);if(Math.abs(zx)>.08)bigZ(Math.exp(-zx*dt*1.6));const u=z(a[0],.15)+z(a[2],.15),w=z(a[1],.15)+z(a[3],.15);if(u||w)bigPan(u*dt*5,w*dt*5)}
 const act=a.some(v=>Math.abs(v)>.12);if(act)seen=true;
 if(!busy){const tg=(b[BP.up]||0)-(b[BP.dn]||0);if(Math.abs(tg)>.05)I.thr=cl(I.thr+tg*dt*1.1,0,1);
  if(seen){if(!touch.L){I.lx=z(a[0],Math.abs(a[1])>.4?.35:.16);if($('dir').checked)I.thr=cl((1-a[1])/2,0,1);else I.thr=cl(I.thr-z(a[1],.14)*dt*.9,0,1)}
   if(!touch.R&&!['pu','pd','rl','rr'].some(k=>KH(k)||PH(k))){I.rx=z(a[2]);I.ry=-z(a[3])}if(!act&&!$('dir').checked)seen=false}}
 b.forEach((v,i)=>{const p=v>.5,on=p&&!pb[i];pb[i]=p;
  if(on&&CAP){if(CAP.d==='p'){if(i===9){capEnd();nst2('')}else if(okP(i))assign(CAP.a,'p',i)}return}
  if(on&&G.test){if(i===1)test(false);if(i!==9)return}
  if(on&&i===9){bigOn?bigMap(false):toggle();return}
  if(bigOn){if(on&&(i===1||i===BP.map))bigMap(false);return}
  if(open()){if(on&&NAVB[i])NAVB[i]();return}
  /* il tasto della telecamera, tenuto premuto un secondo, spegne o accende il telecomando */
  if(i===BP.cam){if(on)ct=1e-6;else if(p&&ct){ct+=dt;if(ct>1){ct=0;$('pw').click()}}else if(!p&&ct){ct=0;camb()}return}
  if(on){const k=byP(i);if(k&&!HOLD.has(k))FN[k]()}});
 if(open()&&tab==='controls')mapLive(b,a)}
function mapLive(b,a){for(const k of['ls','rs',0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,17]){const on=k==='ls'?Math.hypot(a[0],a[1])>.2:k==='rs'?Math.hypot(a[2],a[3])>.2:b[k]>.1;
  for(const e of document.querySelectorAll(`#p-controls [data-k="${k}"]`))e.classList.toggle('on',on);for(const e of $('kbT').querySelectorAll(`[data-p="${k}"]`))e.classList.toggle('on',on)}
 $('mL').setAttribute('transform',`translate(${(a[0]||0)*14},${(a[1]||0)*14})`);$('mR').setAttribute('transform',`translate(${(a[2]||0)*14},${(a[3]||0)*14})`)}
let kr=0;
function keys(dt){if(KH('up'))I.thr=cl(I.thr+dt*.8,0,1);if(KH('dn'))I.thr=cl(I.thr-dt*.8,0,1);if(bigOn)return;const H=a=>KH(a)||PH(a);
 const n=['yl','yr','pu','pd','rl','rr'].some(H);if(!n&&!kr)return;
 const go=(k,p,m)=>{const t=(H(p)?.85:0)-(H(m)?.85:0),d=t-I[k];I[k]+=cl(d,-dt*5,dt*5)};
 if(!touch.L)go('lx','yr','yl');if(!touch.R){go('rx','rr','rl');go('ry','pd','pu')}
 kr=n||Math.abs(I.lx)+Math.abs(I.rx)+Math.abs(I.ry)>.001}

/* ---------- istruttore ---------- */
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const LES=[
[()=>I.thr>=.8||S.flown,()=>(G.gnd?'The runway is clear. ':'')+`Raise the throttle to 80–100%: ${HOW.thr()}.`],
[()=>S.flown,()=>G.gnd?(S.V*3.6<25?'Keep it straight and let it speed up.':`Now lift off gently: ${HOW.pull()}.`):`Now launch: ${HOW.go()}. The plane leaves level, into the wind.`],
[()=>S.p[1]>15,()=>`Climb gently to 15 metres: ${HOW.pull()}.`],
[()=>I.thr<=.55&&I.thr>.2,()=>`Good. Ease the throttle back to 40–50%: ${HOW.cut()}.`],
[()=>G.turn>2.5,()=>`Make a half turn left with small touches: ${HOW.l()}. Add a little climb to hold your height.`],
[()=>G.turn<-2.5,()=>`Now a half turn right: ${HOW.r()}. Keep it close and don't let it sink.`],
[()=>false,()=>'Land on the runway: nose pointing away from you, wings level, and slowly take off the throttle.']];
function coach(){
 const n=performance.now();if(ft>n)return fm;
 if(!G.plane)return'Throttle at zero, plane level. Switch the plane on first.';
 if(pre()&&!G.tx)return'Now switch the transmitter on.';
 if(!G.bound)return G.up?'And now all the way down.':'The light is flashing: it is looking for the plane. Move the throttle all the way up, then all the way down.';
 if(pre()&&!I.g6&&I.thr<.05)return"You're in 3D mode. For your first flights, switch to 6G: it levels itself.";
 if(G.win&&S.mode!=='crash')return G.win;
 if(S.mode==='crash'){const h=S.hit;return(h.shot?`${h.shot} shot you down. Back in the air in a moment.`:h.gate?'You hit the gate. Aim for the middle and correct earlier, with small touches.':h.obj?'You hit something. Leave a little more room, or go slower through tight gaps.':h.sf==='acqua'?'Splash! Stay higher near the water.':h.tree?'You hit a tree. Stay over the middle of the field.':h.spin?'It stalled and span. Let go of the right stick, push the nose down and wait for speed before you pull up.':h.al>.3?'Stall: it was flying too slowly. Lower the nose a little and add throttle.':h.pitch<-.32?'It came down nose first. Pull up earlier.':Math.abs(h.roll)>.6?'It touched down with its wings tilted. Level them before you descend.':'It came down too fast. Take the throttle off more slowly and pull up a touch at the end.')+(h.thr>.15&&!h.shot?' And cut the throttle before you hit.':'')+(G.score&&SC.t>0?` Score ${SC.t}, best ${SC.b}.`:'')}
 if(S.rest>.3){const d=Math.round(Math.hypot(S.p[0],S.p[2]));return(S.touch?.tail?'Landed, but with the wind behind you: next time land into it.':S.touch?.b?`Landed after ${S.touch.b===1?'a bounce':S.touch.b+' bounces'}: come in slower, with the nose slightly up.`:S.touch?.vs<1?`Soft landing, ${d} metres from you.`:'Landed, a bit hard: pull up a touch just before the wheels meet the ground.')+` ${S.hp<100||S.bat<.99?'Recharging and repairing. ':''}To fly again, ${by('press '+kn('go'),'press '+pn('go'),'tap Take off')}${Sim.PL[G.pl].gear?' or raise the throttle':''}.`}
 if(S.stunt)return'Stunt under way. Climb back up afterwards.';
 if(G.arm)return by(`Stunt ready: press ${kn('pu')} to loop, ${kn('rl')} or ${kn('rr')} to roll.`,'Stunt ready: right stick down to loop, left or right to roll.','Stunt ready: right stick down to loop, left or right to roll.');
 if(S.mode==='fly'){
  if(S.al>.33&&S.air>1)return`It's stalling: lower the nose (${HOW.push()}) and add throttle.`;
  const d=Math.hypot(S.p[0],S.p[2]);
  if(!G.cam&&d>130)return`It's hard to see from here. ${by('Press '+kn('cam'),'Press '+pn('cam'),'Open the menu')} for the chase camera and explore the map.`;
  const f=Sim.rot(S.q,[0,0,-1]);
  if(!G.cam&&d>12&&(f[0]*S.p[0]+f[2]*S.p[2])/d<-.75&&Math.abs(S.roll)>.3)return`It's flying towards you, so left and right look swapped. To level it, steer ${S.roll>0?'left':'right'}, towards the low wing.`}
 if(G.crs>=0&&S.mode!=='hand'&&!pre()){const n=Sim.COURSES[G.crs].g.length;return G.gi?`Gate ${G.gi+1} of ${n}: fly through the orange one.`:'The clock starts at gate 1.'}
 if(G.lesson>=0)return LES[Math.min(G.lesson,LES.length-1)][1]();
 if(S.mode==='hand')return I.thr<.6?`Raise the throttle to 80–100%: ${HOW.thr()}.`:`Ready. To launch, ${HOW.go()}.`;if(pre())return I.thr<.6?`Raise the throttle to 80–100%: ${HOW.thr()}.`:`Keep it straight. Above 25 km/h, lift off gently: ${HOW.pull()}.`;
 return S.mode==='ground'?`On the ground. Cut the throttle to stop: ${HOW.cut()}.`:''}
const K=(k,t)=>`<span><kbd>${k}</kbd>${t}</span>`;let kh='';const hin=()=>gpOn?K(pn('up'),'Throttle')+K(pn('go'),G.over?'Try again':'Launch')+K('Right stick','Steer')+K(pn('cam'),'Camera')+K(pn('map'),'Map')+K(pn('fire'),'Fire')+K(pname(9),'Menu'):K(kn('up'),'Throttle')+K(kn('go'),G.over?'Try again':'Launch')+K(['rl','pd','pu','rr'].map(kn).join(' '),'Steer')+K(kn('cam'),'Camera')+K(kn('map'),'Map')+K(kn('fire'),'Fire')+K('Esc','Menu');
function hints(){const on=(pre()||G.over)&&!touchy,t=!on?'':hin();if(t!==kh){$('keys').innerHTML=kh=t;$('keys').hidden=!t}}
let lm='';
function hud(){const t=coach();if(t!==lm){$('msg').textContent=lm=t}hints();$('skip').hidden=G.lesson<0||G.over;if(G.lesson===LES.length-1&&S.rest>3)G.lesson=-1;
 const d=Math.hypot(S.p[0],S.p[2]);const tx=(i,v)=>{const e=$(i);if(e.textContent!==v)e.textContent=v},bar=(i,v,lo)=>{const e=$(i);e.style.transform=`scaleX(${v.toFixed(3)})`;e.parentNode.classList.toggle('lo',!!lo)};
 tx('hV',(S.mode==='hand'?0:S.V*3.6).toFixed(0));tx('hA',Math.max(0,S.p[1]-.16).toFixed(0));tx('hD',(d<1000?d.toFixed(0)+' m':(d/1000).toFixed(1)+' km')+' away');tx('hG',Math.round(I.thr*100)+'%');tx('hB',Math.round(S.bat*100)+'%');tx('hH',Math.ceil(S.hp)+'%');bar('xG',I.thr);bar('xB',S.bat,S.bat<.2);bar('xH',S.hp/100,S.hp<35);
 /* orizzonte e livella: la bolla va verso l'ala più alta, come in una livella vera */
 {const f=Sim.rot(S.q,[0,0,-1]),a=Sim.rot(S.q,[1,0,0]),u=Sim.rot(S.q,[0,1,0]),ro=Math.atan2(-a[1],u[1])*57.296,pi=Math.asin(cl(f[1],-1,1))*57.296,lv=Math.abs(ro)<4;$('hz').setAttribute('transform',`rotate(${(-ro).toFixed(1)}) translate(0 ${(cl(pi,-60,60)*.85).toFixed(1)})`);$('bk').setAttribute('transform',`rotate(${(-ro).toFixed(1)})`);$('bub').style.left=(50-cl(ro/35,-1,1)*37).toFixed(1)+'%';$('att').classList.toggle('ok',lv);tx('hR',lv?'Wings level':`${Math.abs(ro).toFixed(0)}° ${ro>0?'right':'left'}`)}
 tx('hP',G.score&&SC.t?SC.t+' pts':'');tx('hM',G.arm||S.stunt?'Stunt':I.g6?'6G':'3D');$('act').classList.toggle('on',G.arm);if(G.crs>=0){const b=REC[rk()];$('race').hidden=false;$('rT').textContent=tf(G.ct);$('rG').textContent=G.gi+'/'+Sim.COURSES[G.crs].g.length;$('rB').textContent=b?tf(b):'–'}else $('race').hidden=true;
 const g=$('go');g.hidden=!(G.over||S.rest>.8||pre()&&(!G.plane||!G.tx||G.bound&&S.mode==='hand'));const gt=(G.over?'Try again':S.rest>.8?'Take off':!G.plane?'Switch on plane':!G.tx?'Switch on transmitter':'Launch')+(gpOn?' '+pn('go'):'');if(g.textContent!==gt)g.textContent=gt;$('coach').hidden=!t&&g.hidden;
 const low=S.bat<.2&&!pre(),b=S.lost?(G.tx?'Out of range: signal lost':'Transmitter off'):low?'Battery low: land to recharge':d>1600||S.p[1]>620?'Edge of the map: turn back':'';$('bang').hidden=!b;$('bang').textContent=b;
 const on=G.tx&&(G.bound&&!low||performance.now()%500<250);$('lamp').style.opacity=on?1:.15}

/* ---------- ciclo ---------- */
const near=()=>{G.gate=null;const a=$('arrow');if(G.crs<0||G.over||G.menu||G.win||S.mode==='hand'){a.hidden=true;return}const g=Sim.COURSES[G.crs].g[G.gi];if(!g){a.hidden=true;return}G.gate=g;const p=R3.project([g[0],g[1],g[2]]),d=Math.hypot(g[0]-S.p[0],g[1]-S.p[1],g[2]-S.p[2]),off=p.b||Math.abs(p.x)>.86||Math.abs(p.y)>.8;a.hidden=false;let x=p.x,y=p.y;if(off){const m=Math.max(Math.abs(x)/.82,Math.abs(y)/.62,1e-3);x/=m;y/=m}a.style.left=50+x*50+'%';a.style.top=50-y*50+'%';$('aD').textContent=Math.round(d)+' m';$('aI').style.transform=`rotate(${off?Math.atan2(x,y):Math.PI}rad)`;a.classList.toggle('off',off)};
function gates(q){if(S.mode!=='fly'||G.win)return;const C=Sim.COURSES[G.crs].g;if(G.gi&&!G.go)G.ct+=1/240;
 const seen=new Set();C.forEach((g,i)=>{const k=g.join();if(seen.has(k)||S.mode!=='fly')return;seen.add(k);const r=Sim.gate(g,q,S.p);if(r===-1){S.mode='crash';S.hit={gate:1,thr:S.pw,al:0,pitch:0,roll:0}}});if(S.mode!=='fly')return;
 if(Sim.gate(C[G.gi],q,S.p)===1){G.gi++;award('Gate',10);R3?.setGate(G.gi);fx(G.gi===C.length?'fine':'porta',side());rumble(.3,90);
  if(G.gi===C.length&&G.go){G.ft=Math.max(.01,G.ct);res.set(Net.me,G.ft);rank()}
  else if(G.gi===C.length){const t=G.ct,b=REC[rk()],p=par(),m=t<=p?'Gold':t<=p*1.25?'Silver':t<=p*1.6?'Bronze':'Course complete';const rec=!b||t<b;if(G.map==='festa')fx('applauso',0);award('Course complete',100);if(rec){REC[rk()]=t;try{localStorage.setItem('f22rec',JSON.stringify(REC))}catch{}}G.win=`${m}: ${tf(t)}. ${rec?'New best!':'Your best is '+tf(b)+'.'} ${t>p?'Gold is '+tf(p)+'. ':''}Land, or restart to go again.`}}}
let pt=0,acc=0,lf=0,mt=0,ld0=0;const busy3=n=>{if(!$('load').hidden)ld0=n;return n-ld0<2500},camD=p=>{try{return Math.hypot(...R3.eye().p.map((v,i)=>v-p[i]))}catch{return 0}};
function frame(n){const c0=performance.now();fps+=(1000/Math.max(n-pt,1)-fps)*.05;const dt=Math.min(.05,(n-pt)/1000||0);pt=n;
 pads(dt);keys(dt);
 if(G.go){const l=G.go-n;if(l>0){const c=Math.ceil(l/1000);if(c!==G.cd){G.cd=c;fx('conto')}G.ct=0;if(S.mode!=='hand')I.thr=Math.min(I.thr,.05)}else{if(G.cd){G.cd=0;fx('via');flash(S.mode==='hand'?'Go! Launch.':'Go! Throttle up and take off.')}if(!G.ft)G.ct=-l/1000}}
 const c3=G.go>n?Math.ceil((G.go-n)/1000):G.go&&n-G.go<900?'GO!':'';if($('cnt').textContent!==String(c3)){$('cnt').textContent=c3;$('cnt').hidden=!c3}
 if(!G.pause){
  if(G.tx&&G.plane&&!G.bound){if(I.thr>.92)G.up=true;if(G.up&&I.thr<.04){G.bound=true;G.up=false;beep(2);flash('Paired. The motors are live from now on: mind the propellers.')}}
  S.lost=!G.tx||!G.bound||Math.hypot(S.p[0],S.p[2])>1800||S.p[1]>700;
  if(G.arm&&S.mode==='fly'){if(Math.abs(I.rx)>.5){S.stunt={k:'roll',s:Math.sign(I.rx),a:0,t:0};G.arm=false}else if(I.ry<-.5){S.stunt={k:'loop',s:1,a:0,t:0};G.arm=false}}
  const p0=[...S.p],q0=S.q,m0=S.mode,vy=S.v[1];acc+=dt;while(acc>=1/240){const h=S.head,q=[...S.p];Sim.step(S,I,1/240);acc-=1/240;if(G.crs>=0)gates(q);if(S.mode==='fly'&&!S.stunt)G.turn+=wrap(S.head-h)}
  if(R3&&S.mode==='fly'){const[px,py,pz]=S.p,y=py-Sim.world.h(px,pz),hit=o=>{S.mode='crash';S.hit={...o,thr:S.pw,al:0,pitch:0,roll:0}};for(const[x,z,r]of R3.trees){const dx=px-x,dz=pz-z,q=y>r*.6?r*.5:.3;if(y<r*2&&dx*dx+dz*dz<q*q){hit({tree:1});break}}const t=S.mode==='fly'?R3.touch(p0,S.p,S.q):[0,1];if(t[0])hit({obj:1});SC.nr=t[1];
   if(G.crs>=0)for(const[x,z]of R3.cones){const q=.75*(1-y/4.4)+.15;if(y<4.4&&(px-x)**2+(pz-z)**2<q*q){hit({obj:1});break}}}
  if(R3&&S.mode==='ground'&&m0==='ground'&&S.V>4&&R3.touch(p0,S.p,S.q)[0]){S.mode='crash';S.hit={obj:1,thr:S.pw,al:0,pitch:0,roll:0}}
  points(p0,q0,m0,vy,dt,n);
  if(S.mode==='crash'){S.pw=0;S.stunt=null}
  if(S.mode==='crash'&&!G.over){G.over=true;G.ov=n;{const h=S.hit||{};/* urto forte: esplode */h.boom=!h.shot&&h.sf!=='acqua'&&((h.vs||0)>4||(h.V??S.V)>(h.sf?11:8.5));R3?.debris(S);R3?.shake((h.shot||h.boom?1.1:.5)/(1+Math.hypot(...R3.eye().p.map((v,i)=>v-S.p[i]))*.3));fx(S.hit?.shot||S.hit?.boom?'esplosione':S.hit?.sf==='acqua'?'tonfo':'urto',side(),camD(S.p));rumble(1,350)}}
  if(G.over&&Net.role&&!G.go&&n-G.ov>(S.hit?.shot||S.hit?.boom?4200:3200))reset();
  if(S.mode!==lm0){if(lm0==='fly'&&S.mode==='ground'){fx('tocco',side());rumble(.35,160);if(G.map==='festa'&&SC.air>15)fx('applauso',0)}lm0=S.mode}
  if(G.lesson>=0&&G.bound&&G.lesson<LES.length-1&&LES[G.lesson][0]()){G.lesson++;G.turn=0;beep()}}
 if(R3&&G.q==='auto'&&!mr&&!document.hidden&&$('load').hidden&&!busy3(n))pace(n-lf);lf=n;
 const pl=mates(n);guns(n,dt,pl);if(R3){R3.setMates(pl,dt);if(G.snd&&Snd.on){const e=R3.eye();Snd.update({...S,pl:G.pl,lx:I.lx},pl.filter(m=>m.on&&m.p&&!m.crash),e,{map:G.map,time:G.time,wind:I.wind,x:e.p[0],y:e.p[1],z:e.p[2]},dt,G.pause||G.menu)}}
 if(Net.role&&n-snt>45){snt=n;Net.send({p:S.p,q:S.q,v:G.pause?[0,0,0]:S.v,pw:G.pause?0:S.pw,el:S.el,ail:S.ail,lx:I.lx,fl:(S.mode==='fly'||S.mode==='ground'?1:0)|(S.mode==='crash'?2:0)|(G.led?4:0)|(G.smoke?8:0)|16|(GN.on?32:0)|(safe()?64:0)|(S.mode==='crash'&&S.hit?.boom?128:0),pl:G.pl,gi:G.gi,ft:G.ft,hp:S.hp,ko:G.ko})}
 ui();hud();if(R3){const w=innerWidth;R3.frame(open()&&w>900?$('menu').offsetWidth:0,!open()&&w<=900&&w<innerHeight&&G.tp?innerHeight-$('low').getBoundingClientRect().top:0);vd+=dt;if(!mr||n>=vn-3){R3.draw(S,I,G,vd);vd=0;if(mr){vn=Math.max(vn+1000/30,n-20);vq()}}near();marks(pl,n);if(n-mt>70){mt=n;radar(pl)}}cpu+=(performance.now()-c0-cpu)*.05;requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!open()&&!pre()&&!G.over)openMenu();Snd.sleep(true)}else Snd.sleep(false)});

/* ---------- mitragliatrice ---------- */
const GN={am:60,rl:0,nx:0,on:false,L:[],lk:null,tr:false,lt:-1e9,hf:0},HA=new Map(),HR=new Map(),MAG=60;
const gunR=()=>{GN.am=MAG;GN.rl=0;GN.on=false},safe=()=>G.pause||S.mode!=='fly'||S.air<4,racing=()=>G.crs>=0||!!G.go,armed=()=>S.mode==='fly'&&G.tx&&!S.lost&&!racing()&&(!Net.role||G.guns)&&!G.pause;
const shoot=(p,q,pl,c,own,to)=>{const[nb,dm,,gp]=Sim.PL[pl].gun,f=Sim.rot(q,[0,0,-1]),x=Sim.rot(q,[1,0,0]);let v=f;if(to){const d=Math.hypot(...to.p.map((a,i)=>a-p[i])),t=d/95,w=to.p.map((a,i)=>a+to.v[i]*t-p[i]),l=Math.hypot(...w)||1;v=w.map(a=>a/l)}
 for(let k=0;k<nb;k++){const o=nb>1?(k?1:-1)*gp:0,a=v.map(z=>(z+(Math.random()-.5)*.011)*95),s=p.map((z,i)=>z+f[i]*.4+x[i]*o);GN.L.push({p:s,v:a,t:0,c,own,dm});R3?.flash(s,f.map(z=>z*6))}};
function guns(n,dt,pl){const P=Sim.PL[G.pl],f=Sim.rot(S.q,[0,0,-1]),ok=armed();GN.lk=null;let ba=.1;
 if(ok&&Net.role)for(const m of pl){if(!m.on||!m.p||!m.fly||m.crash||m.safe)continue;const w=m.p.map((v,i)=>v-S.p[i]),d=Math.hypot(...w);if(d>130||d<1)continue;const a=Math.acos(cl(w.reduce((s,v,i)=>s+v*f[i],0)/d,-1,1))-.6/d;if(a<ba){ba=a;GN.lk=m}}
 const want=ok&&!open()&&!bigOn&&(KH('fire')||PH('fire')||GN.tr||touchy&&GN.lk&&ba<.06);if(GN.rl&&n>GN.rl){GN.rl=0;GN.am=MAG}
 GN.on=!!want&&!GN.rl;if(want)GN.lt=n;if(GN.on&&n>=GN.nx){GN.nx=Math.max(GN.nx+1000/P.gun[2],n-30);shoot(S.p,S.q,G.pl,[1.7,.62,.12],1,ba<.09?GN.lk:null);fx('colpo',side(),camD(S.p));rumble(.12,40);if(--GN.am<=0){GN.rl=n+2200;fx('scarico')}}
 for(const m of pl)if(m.on&&m.fire&&m.fly&&!m.crash&&m.p&&n>=(m.g=HR.get('g'+m.id)||0)){HR.set('g'+m.id,n+1000/Sim.PL[m.pl].gun[2]);let t=null,b=.09;const h=Sim.rot(m.q,[0,0,-1]);for(const o of[{p:S.p,v:S.v,ok:!safe()},...pl.filter(o=>o!==m&&o.on&&o.p&&!o.crash).map(o=>({p:o.p,v:o.v,ok:1}))]){if(!o.ok)continue;const w=o.p.map((v,i)=>v-m.p[i]),d=Math.hypot(...w)||1,a=Math.acos(cl(w.reduce((s,v,i)=>s+v*h[i],0)/d,-1,1));if(d<130&&a<b){b=a;t=o}}shoot(m.p,m.q,m.pl,[1.7,.3,.12],0,t);fx('colpo',(R3?.project(m.p).x||0)*.7,camD(m.p))}
 for(const m of pl){const k='x'+m.id,w=m.on&&m.p&&m.crash&&(m.hp<=0||m.bm);if(w&&!HR.get(k)){const d=camD(m.p);fx('esplosione',(R3?.project(m.p).x||0)*.7,d);R3?.shake(.7/(1+d*.12))}HR.set(k,w)}
 const st=G.pause?0:dt;for(let i=GN.L.length-1;i>=0;i--){const b=GN.L[i],a=b.p;b.p=a.map((v,k)=>v+b.v[k]*st);b.t+=st;let dead=b.t>1.35;const gy=Sim.world.h(b.p[0],b.p[2]);if(b.p[1]<gy){dead=true;R3?.spark([b.p[0],gy+.05,b.p[2]],Sim.world.surf(b.p[0],b.p[2]))}
  else if(!dead)for(const m of pl){if(!m.on||!m.p||m.crash||!m.fly)continue;const w=b.p.map((v,k)=>v-a[k]),l2=w.reduce((s,v)=>s+v*v,0)||1,u=cl(m.p.reduce((s,v,k)=>s+(v-a[k])*w[k],0)/l2,0,1),d=Math.hypot(...m.p.map((v,k)=>v-a[k]-w[k]*u));if(b.t>.02&&d<(m.pl==='f22'?.6:.85)){dead=true;R3?.spark(m.p,'hit');if(b.own&&!m.safe){HA.set(m.id,(HA.get(m.id)||0)+b.dm);GN.hm=n;award('Hit',5);fx('segno')}break}}
  if(dead)GN.L.splice(i,1)}
 if(n-GN.hf>120){GN.hf=n;for(const[i,d]of HA)Net.hit?.(i,+d.toFixed(1));HA.clear()}if(R3)R3.shots=GN.L;
 const war=armed()&&(Net.role||n-GN.lt<4000);$('hud').classList.toggle('war',!!war);if(war){$('hN').textContent=GN.rl?'Reloading':'Ammo '+GN.am}
 const rt=$('ret'),sh=war&&G.cam&&!S.stunt;rt.hidden=!sh;if(sh){const q=R3.project(GN.lk?GN.lk.p:S.p.map((v,i)=>v+f[i]*45));rt.style.left=50+q.x*50+'%';rt.style.top=50-q.y*50+'%';rt.classList.toggle('lk',!!GN.lk);rt.classList.toggle('hm',n-(GN.hm||0)<140)}
 $('fire').hidden=!(touchy&&armed());$('hurt').style.opacity=cl(1-(n-(GN.ht||-1e9))/450,0,1)*.35}
/* un amico dichiara di avermi colpito: vale solo se è vicino e non spara più in fretta del possibile */
function hurt(i,d){const n=performance.now(),a=hist.get(i)?.b.at(-1)?.s;if(!Net.role||!G.guns||racing()||safe()||!a||Math.hypot(...a.p.map((v,k)=>v-S.p[k]))>220)return;const h=HR.get(i)||{t:n,s:0};if(n-h.t>1000){h.t=n;h.s=0}if((h.s+=d)>75)return;HR.set(i,h);
 S.hp-=d*100/Sim.PL[G.pl].hp;GN.ht=n;fx('preso');rumble(.5,80);R3?.shake(.06);if(S.hp<=0){S.hp=0;S.mode='crash';S.hit={shot:nameOf(i),thr:0,al:0,pitch:0,roll:0};Net.kill(i)}}
{const e=$('fire'),v=x=>q=>{GN.tr=x;q.preventDefault()};e.onpointerdown=v(true);e.onpointerup=e.onpointercancel=e.onpointerleave=v(false)}

/* ---------- amici segnati sullo schermo ---------- */
const mk=new Map();
function marks(pl,n){const box=$('mk');for(const[i,e]of mk)if(!pl.some(m=>m.id===i&&m.on&&m.p)){e.remove();mk.delete(i)}
 for(const m of pl){if(!m.on||!m.p)continue;let e=mk.get(m.id);if(!e){e=document.createElement('div');e.innerHTML='<svg viewBox="0 0 40 40" width="26" height="26" aria-hidden="true"><path d="M20 3L35 33L20 25L5 33Z" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg><b></b><span></span><i><u></u></i>';e.style.setProperty('--c',MCOL[m.id%4]);box.append(e);mk.set(m.id,e)}
  const d=Math.hypot(...m.p.map((v,k)=>v-S.p[k])),q=R3.project([m.p[0],m.p[1]+.25,m.p[2]]),off=q.b||Math.abs(q.x)>.94||Math.abs(q.y)>.9;let x=q.x,y=q.y;if(off){const k=Math.max(Math.abs(x)/.9,Math.abs(y)/.7,1e-3);x/=k;y/=k}
  e.className=off?'off':'';e.style.left=50+x*50+'%';e.style.top=50-y*50+'%';e.children[0].style.transform=`rotate(${off?Math.atan2(x,y):Math.PI}rad)`;const t=m.n;if(e.children[1].textContent!==t)e.children[1].textContent=t;const u=m.crash?'down':Math.round(d)+' m';if(e.children[2].textContent!==u)e.children[2].textContent=u;e.children[3].hidden=!G.guns||racing()||m.crash;e.children[3].firstChild.style.width=(m.hp??100)+'%'}}

/* ---------- minimappa: nord in alto, l'aereo al centro ---------- */
const MZ=[170,480,1900],mapZ=()=>{G.mz=(G.mz+1)%3;store();radar(lastP)};let lastP=[];$('map').onclick=()=>bigMap(true);
const arrow=(x,a,b,h,col,s)=>{x.save();x.translate(a,b);x.rotate(h);x.beginPath();x.moveTo(0,-s);x.lineTo(s*.72,s*.8);x.lineTo(0,s*.42);x.lineTo(-s*.72,s*.8);x.closePath();x.fillStyle=col;x.strokeStyle='#fff';x.lineWidth=1.6;x.lineJoin='round';x.fill();x.stroke();x.restore()},mine=()=>Net.role?MCOL[Net.me%4]:'#ff5a1f',hdg=q=>{const f=Sim.rot(q,[0,0,-1]);return Math.atan2(f[0],-f[2])};
/* terreno, confine e porte: comune alla minimappa e alla mappa grande. (cx, cz) al centro, z pixel per metro */
const paint=(x,W,H,cx,cz,z)=>{const M=R3.mini,X=v=>(v-cx)*z,Y=v=>(v-cz)*z;x.fillStyle='#2b3b46';x.fillRect(-W/2,-H/2,W,H);x.imageSmoothingEnabled=true;x.drawImage(M.all,X(-M.MR),Y(-M.MR),2*M.MR*z,2*M.MR*z);x.drawImage(M.near,X(-M.MD),Y(-M.MD),2*M.MD*z,2*M.MD*z);x.strokeStyle='#ff5a1f';x.lineWidth=2;x.setLineDash([6,5]);x.beginPath();x.arc(X(0),Y(0),1800*z,0,7);x.stroke();x.setLineDash([]);
 if(G.crs>=0){const C=Sim.COURSES[G.crs].g;C.forEach((g,i)=>{if(i===G.gi)return;x.fillStyle='#ffffffb0';x.beginPath();x.arc(X(g[0]),Y(g[2]),2.4,0,7);x.fill()});const g=C[G.gi];if(g){x.fillStyle='#ff5a1f';x.strokeStyle='#fff';x.lineWidth=1.5;x.beginPath();x.arc(X(g[0]),Y(g[2]),5,0,7);x.fill();x.stroke()}}return[X,Y]};
const fit=(c,w,h)=>{const dp=Math.min(devicePixelRatio||1,2),a=Math.round(w*dp),b=Math.round(h*dp);if(c.width!==a||c.height!==b){c.width=a;c.height=b}const x=c.getContext('2d');x.setTransform(dp,0,0,dp,w/2*dp,h/2*dp);return x};
function radar(pl){lastP=pl;if(bigOn){bigDraw();return}const c=$('map').firstElementChild;if(!R3.mini||!c.getClientRects().length)return;const w=c.clientWidth,x=fit(c,w,w),r=w/2,R0=MZ[G.mz];x.clearRect(-r,-r,w,w);x.save();x.beginPath();x.arc(0,0,r-1,0,7);x.clip();const[X,Y]=paint(x,w,w,S.p[0],S.p[2],r/R0);
 for(const m of pl){if(!m.on||!m.p||m.crash)continue;let a=X(m.p[0]),b=Y(m.p[2]),h=hdg(m.q),s=7;const d=Math.hypot(a,b),e=r-9;if(d>e){a*=e/d;b*=e/d;h=Math.atan2(a,-b);s=5.5}arrow(x,a,b,h,MCOL[m.id%4],s)}
 arrow(x,0,0,hdg(S.q),mine(),8);x.restore();const t=R0>=1000?'Whole map':R0+' m';if($('mzt').textContent!==t)$('mzt').textContent=t}
/* mappa grande: il volo aspetta, come nel menu */
const POI={festa:[[112,-112,'Church'],[-122,-112,'Big wheel'],[24,-150,'Stage'],[-104,-68,'Control tower'],[-108,-28,'Hangars'],[68,-45,'Market'],[-62,-18,'Campsite']],campo:[[-420,-520,'Wind turbines'],[62,-52,'Food stands'],[66,-22,'Clubhouse']],costa:[[112,-150,'Lighthouse'],[50,-40,'Beach']],monti:[[-122,-70,'Lake']],deserto:[[-150,-190,'Rock arch'],[82,8,'Wind pump']]};
/* ---------- punti: piccoli premi, scritti in piccolo sotto gli strumenti ---------- */
const SC={t:0,b:0,nr:1,cl:0,ct:0,low:0,inv:0,ro:0,lo:0,r0:0,l0:0,gp:new Map(),ls:[]};try{SC.b=Math.max(0,Math.round(+localStorage.getItem('f22best')||0))}catch{}
const award=(t,v)=>{if(!G.score||G.menu||!(v>0))return;v=Math.round(v);SC.t+=v;if(SC.t>SC.b){SC.b=SC.t;SC.sv=1}const n=performance.now(),l=SC.ls.at(-1),box=$('pts');if(l&&l.t===t&&n-l.at<1600){l.v+=v;l.at=n;l.e.textContent=`+${l.v} ${t}`;l.e.classList.remove('off');return}const e=document.createElement('span');e.textContent=`+${v} ${t}`;box.append(e);SC.ls.push({t,v,at:n,e});while(SC.ls.length>3)SC.ls.shift().e.remove()};
const scOut=()=>{if(SC.sv){SC.sv=0;try{localStorage.setItem('f22best',SC.b)}catch{}}},scNew=()=>{scOut();SC.t=0;SC.low=SC.inv=SC.ro=SC.lo=SC.cl=0;SC.gp.clear()};
const points=(p0,q0,m0,vy,dt,n)=>{for(const l of SC.ls)if(n-l.at>1700)l.e.classList.add('off');while(SC.ls.length&&n-SC.ls[0].at>2200)SC.ls.shift().e.remove();if(!R3||!G.score)return;if(S.mode==='crash'){scOut();SC.low=SC.inv=SC.ro=SC.lo=SC.cl=0;return}
 /* atterraggio */if(m0==='fly'&&S.mode==='ground'){const run=Math.abs(S.p[0])<4.2&&S.p[2]<3&&S.p[2]>-96;if(SC.air>8&&-vy<1.6)award(-vy<.7?'Smooth landing':'Landing',(-vy<.7?60:30)+(run?20:0));SC.ro=SC.lo=0;scOut()}
 if(S.mode!=='fly'){SC.air=S.mode==='ground'?0:SC.air;return}SC.air=S.air;
 const u=Sim.rot(S.q,[0,1,0]),u0=Sim.rot(q0,[0,1,0]),f=Sim.rot(S.q,[0,0,-1]),x=Sim.rot(S.q,[1,0,0]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 /* giri completi attorno alla fusoliera e in verticale */
 const dr=Math.asin(cl(dot(x,u0),-1,1)),dl=Math.asin(cl(dot(f,u0),-1,1)),k=S.stunt?.5:1;
 if(Math.abs(dr)>dt*.8){if(Math.sign(dr)!==Math.sign(SC.ro))SC.ro=0;SC.ro+=dr;SC.r0=0}else if((SC.r0+=dt)>.5)SC.ro=0;
 if(Math.abs(dl)>dt*.7){if(Math.sign(dl)!==Math.sign(SC.lo))SC.lo=0;SC.lo+=dl;SC.l0=0}else if((SC.l0+=dt)>.5)SC.lo=0;
 if(Math.abs(SC.ro)>6.1){SC.ro=0;award('Roll',30*k)}if(Math.abs(SC.lo)>6){SC.lo=0;award('Loop',50*k)}
 /* passaggio radente e volo rovescio: si premia alla fine */
 const y=S.p[1]-Math.max(Sim.world.h(S.p[0],S.p[2]),0);if(y<1.3&&S.V>8&&S.air>2.5)SC.low+=dt;else{if(SC.low>1.2&&y>=1.3)award('Low pass',Math.min(60,SC.low*12));if(y>=1.3||S.V<=8)SC.low=0}
 if(u[1]<-.55&&!S.stunt)SC.inv+=dt;else{if(SC.inv>1.5)award('Inverted flight',Math.min(80,SC.inv*12));SC.inv=0}
 /* passaggi stretti */
 for(let i=0;i<R3.gaps.length;i++){const[t,v,a,b,c,ry,w,h]=R3.gaps[i],s=Math.sin(ry),z=Math.cos(ry),d0=(p0[0]-a)*s+(p0[2]-c)*z,d1=(S.p[0]-a)*s+(S.p[2]-c)*z;if(d0*d1>0||d0===d1||Math.abs(d0)>9)continue;const q=d0/(d0-d1),X=p0[0]+(S.p[0]-p0[0])*q-a,Y=p0[1]+(S.p[1]-p0[1])*q-b,Z=p0[2]+(S.p[2]-p0[2])*q-c;if(Math.abs(X*z-Z*s)>w/2||Math.abs(Y)>h/2)continue;const k2=t+Math.round(a)+Math.round(c);if(n-(SC.gp.get(k2)||-1e9)<8000)continue;SC.gp.set(k2,n);SC.ct=n+1500;SC.cl=0;award(t+(u[1]<-.4?', inverted':''),v*(u[1]<-.4?1.5:1));fx('porta',side())}
 /* sfiorato qualcosa senza toccarlo */
 if(SC.nr<.75&&S.V>7&&S.air>1.5&&n>SC.ct)SC.cl=n;else if(SC.cl&&SC.nr>=1){if(n-SC.cl>220){SC.cl=0;SC.ct=n+2500;award('Close call',15)}}
 SC.nr=1};
let bigOn=false;const BM={x:0,z:0,r:260};
const bigMap=(v,q)=>{if(v===bigOn||v&&(!R3||!R3.mini||open()||!$('load').hidden))return;bigOn=v;$('big').hidden=!v;$('app').classList.toggle('bigm',v);for(const k in kb)delete kb[k];I.lx=I.rx=I.ry=0;if(v){BM.x=S.p[0];BM.z=S.p[2];BM.r=cl(Math.hypot(S.p[0],S.p[2])*1.3,260,1900);paus(true);bigDraw();$('bX').focus({preventScroll:true})}else{document.activeElement?.blur?.();if(!q)paus(false)}};
const bigZ=k=>{BM.r=cl(BM.r*k,60,2100);bigDraw()},bigPan=(a,b)=>{BM.x=cl(BM.x+a*BM.r*.16,-1900,1900);BM.z=cl(BM.z+b*BM.r*.16,-1900,1900);bigDraw()};
function bigDraw(){const c=$('bC'),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const x=fit(c,w,h),z=Math.min(w,h)/2/BM.r,[X,Y]=paint(x,w,h,BM.x,BM.z,z);const LB=[],lab=(a,b,t,col,big)=>{x.font=(big?'600 16px':'600 14px')+' Barlow,sans-serif';x.textAlign='center';x.textBaseline='alphabetic';const w2=x.measureText(t).width/2+4,q=[a-w2,b-15,a+w2,b+5];if(LB.some(o=>q[0]<o[2]&&q[2]>o[0]&&q[1]<o[3]&&q[3]>o[1]))return;LB.push(q);x.lineWidth=4;x.strokeStyle='#0c1b27';x.lineJoin='round';x.strokeText(t,a,b);x.fillStyle=col;x.fillText(t,a,b)};
 for(const m of lastP){if(!m.on||!m.p||m.crash)continue;const a=X(m.p[0]),b=Y(m.p[2]);arrow(x,a,b,hdg(m.q),MCOL[m.id%4],10);lab(a,b-16,m.n,'#fff',1)}
 const a=X(S.p[0]),b=Y(S.p[2]);arrow(x,a,b,hdg(S.q),mine(),12);lab(a,b-18,'You','#fff',1);
 if(z>.22){for(const[a,b,t]of[[0,14,'Runway'],...(POI[G.map]||[])]){x.fillStyle='#fff';x.strokeStyle='#0c1b27';x.lineWidth=2;x.beginPath();x.arc(X(a),Y(b),3.5,0,7);x.fill();x.stroke();lab(X(a),Y(b)-9,t,'#fff')}}
 if(z>.22&&R3){const done=new Set();for(const[t,,a,,c]of R3.gaps){const k=t+Math.round(a/7)+','+Math.round(c/7);if(done.has(k))continue;done.add(k);x.save();x.translate(X(a),Y(c));x.rotate(Math.PI/4);x.fillStyle='#ff5a1f';x.strokeStyle='#0c1b27';x.lineWidth=2;x.beginPath();x.rect(-4,-4,8,8);x.fill();x.stroke();x.restore();if(!/tent|hangar|stage|wheel|tower/.test(t)&&!done.has(t)){done.add(t);const l=t.replace(/^(Through|Under|Between|Across) (the |a )?/,'');lab(X(a),Y(c)-9,l[0].toUpperCase()+l.slice(1),'#ffd0bd')}}}
 /* scala */const q=[10,20,50,100,200,500,1000].find(v=>v*z>60)||1000,y0=h/2-16,x0=-w/2+16;x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.moveTo(x0,y0-6);x.lineTo(x0,y0);x.lineTo(x0+q*z,y0);x.lineTo(x0+q*z,y0-6);x.stroke();x.textAlign='left';x.font='600 14px Barlow,sans-serif';x.fillStyle='#fff';x.fillText(q>=1000?'1 km':q+' m',x0+4,y0-10)}
$('bX').onclick=()=>bigMap(false);$('bP').onclick=()=>bigZ(.7);$('bM').onclick=()=>bigZ(1.43);$('bY').onclick=()=>{BM.x=S.p[0];BM.z=S.p[2];bigDraw()};
{const e=$('bC'),P=new Map();let pd=0;e.style.touchAction='none';e.onpointerdown=v=>{P.set(v.pointerId,[v.clientX,v.clientY]);try{e.setPointerCapture(v.pointerId)}catch{}pd=0};e.onpointermove=v=>{const p=P.get(v.pointerId);if(!p)return;const dx=v.clientX-p[0],dy=v.clientY-p[1];p[0]=v.clientX;p[1]=v.clientY;if(P.size>1){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)bigZ(pd/Math.max(d,1));pd=d;return}const z=Math.min(e.clientWidth,e.clientHeight)/2/BM.r;BM.x=cl(BM.x-dx/z,-1900,1900);BM.z=cl(BM.z-dy/z,-1900,1900);bigDraw()};e.onpointerup=e.onpointercancel=e.onlostpointercapture=v=>{P.delete(v.pointerId);pd=0};e.addEventListener('wheel',v=>{v.preventDefault();bigZ(Math.exp(cl(v.deltaY,-120,120)*.002))},{passive:false})}

/* ---------- volo in compagnia ---------- */
let snt=0,INV=null;const hist=new Map(),MCOL=['#ff5a1f','#2f9bff','#35c46a','#f2c230'],QK=['Hi!','Look here!','Nice one!','Race again?'];
/* gli altri aerei: posizione di 120 ms fa, ricostruita fra due messaggi, oppure prolungata per poco se ne manca uno */
function mates(n){if(!Net.role&&!hist.size)return[];for(const i of hist.keys())if(!Net.pals.has(i))hist.delete(i);const o=[];
 for(const[i,p]of Net.pals){let h=hist.get(i);if(!h)hist.set(i,h={b:[],s:null});if(p.s&&p.s!==h.s){h.s=p.s;h.b.push({t:p.at,s:p.s});if(h.b.length>24)h.b.shift()}
  const m={id:i,n:p.n,pl:p.s?.pl||'f22',on:false};o.push(m);if(!h.b.length)continue;const t=n-120,L=h.b;let a=L[0],b=null;for(const e of L)if(e.t<=t)a=e;else{b=e;break}
  const s=a.s,z=b?.s;let P,Q;if(z&&a.t<=t&&Math.hypot(...z.p.map((v,j)=>v-s.p[j]))<15){const k=cl((t-a.t)/(b.t-a.t||1),0,1),d=z.q.reduce((x,v,j)=>x+v*s.q[j],0)<0?-1:1;P=s.p.map((v,j)=>v+(z.p[j]-v)*k);Q=s.q.map((v,j)=>v+(z.q[j]*d-v)*k)}else{const k=cl((t-a.t)/1000,0,.25);P=s.p.map((v,j)=>v+s.v[j]*k);Q=s.q}
  const l=Math.hypot(...Q)||1,f=s.fl,V=Math.hypot(...s.v);m.p=P;m.q=Q.map(v=>v/l);m.v=s.v;m.V=V;for(const k of['pw','el','ail','lx'])m[k]=s[k]+((z?z[k]:s[k])-s[k])*.5;const fw=Sim.rot(m.q,[0,0,-1]);m.al=V>1?Math.acos(cl(fw.reduce((x,v,j)=>x+v*s.v[j],0)/V,-1,1)):0;
  m.fly=!!(f&1);m.crash=!!(f&2);m.led=!!(f&4);m.smoke=!!(f&8);m.on=!!(f&16)&&n-p.at<20000;m.gi=s.gi;m.ft=s.ft;m.hp=s.hp;m.ko=s.ko;m.fire=!!(f&32);m.safe=!!(f&64);m.bm=!!(f&128);if(s.ft>0&&G.go&&n>G.go&&!res.has(i)){res.set(i,s.ft);rank()}}
 return o}
const nameOf=i=>i===Net.me?'You':Net.pals.get(i)?.n||'Pilot';
const rank=()=>{const L=[...res].sort((a,b)=>a[1]-b[1]);if(!G.ft){flash(`${nameOf(L[0][0])} finished in ${tf(L[0][1])}. Keep going!`);return}const w=L[0][0]===Net.me;G.win=(w?'You won! ':`${nameOf(L[0][0])} won. `)+L.map(([i,t],k)=>`${k+1}. ${nameOf(i)} ${tf(t)}`).join('  ')+(guest()?'':'  For a rematch, open the menu and pick a race.')};
const board=()=>{const b=$('board');b.hidden=!Net.role;if(!Net.role)return;const L=[[Net.me,'You',G.gi,G.ft,S.p,S.mode==='crash'],...[...Net.pals].map(([i,p])=>[i,p.n,p.s?.gi||0,p.s?.ft||0,p.s?.fl&16?p.s.p:null,p.s?.fl&2])].sort((a,b)=>a[0]-b[0]),n=G.crs>=0?Sim.COURSES[G.crs].g.length:0,x=$('bl');while(x.children.length>L.length)x.lastChild.remove();
 L.forEach(([i,nn,g,t,p,c],k)=>{let r=x.children[k];if(!r){r=document.createElement('li');r.append(document.createElement('i'),document.createElement('b'),document.createElement('span'));x.append(r)}r.children[0].style.background=MCOL[i%4];r.children[1].textContent=nn;r.children[1].textContent=nn+(G.guns&&!G.go?(i===Net.me?G.ko:Net.pals.get(i)?.s?.ko||0)?' ★'+(i===Net.me?G.ko:Net.pals.get(i).s.ko):'':'');r.children[2].textContent=c?'down':G.go?(t?tf(t):g+'/'+n):!p?'joining':i===Net.me?'':Math.round(Math.hypot(...p.map((v,j)=>v-S.p[j])))+' m'})};
const nst=(t,bad)=>{const e=$('nS');e.textContent=t;e.hidden=!t;e.classList.toggle('bad',!!bad)};
const nui=()=>{const on=!!Net.role;$('nA').hidden=on;$('nB').hidden=!on;$('nC').textContent=Net.code;if($('nU')&&!on)$('nU').hidden=true;for(const b of document.querySelectorAll('#cM button,#cT button,#cW button'))b.style.opacity=guest()?.5:1;const x=$('nP');x.textContent='';if(on)for(const[i,n]of[[Net.me,'You'],...[...Net.pals].map(([i,p])=>[i,p.n])]){const l=document.createElement('li'),d=document.createElement('i');d.style.background=MCOL[i%4];l.append(d,n);x.append(l)}board()};
const quick2=k=>{if(!Net.role)return;Net.quick(k);flash('You: '+QK[k])};
if(Net.on){Object.assign(Net.on,{status:nst,pals:nui,state:()=>{nui();G.ko=0;if(Net.role==='guest')begin(-1)},hit:hurt,kill:(i,b)=>{if(b===Net.me){G.ko++;award('Shot down',150);flash('You shot down '+nameOf(i)+'!');fx('abbattuto')}else if(nameOf(b)&&b!==i)flash(`${nameOf(b)} shot down ${nameOf(i)}.`)},join:n=>{flash(n+' joined the room.');fx('msg')},left:n=>flash(n+' left.'),quick:(n,k)=>{if(QK[k]&&n){flash(n+': '+QK[k]);fx('msg')}},
  world:w=>{if(!w)return;if(MAPS[w.m])setM(w.m,1);if(TIMES[w.t])setT(w.t,1);setW(w.w,1);if(!!w.e!==!!I.easy)setE(w.e,1);setGuns(w.g,1)},race:(c,d)=>duel(c,d)});
 const nn=()=>{const v=Net.nm($('nN').value);$('nN').value=v;try{localStorage.setItem('f22nome',v)}catch{}return v};try{$('nN').value=localStorage.getItem('f22nome')||''}catch{}
 $('nH').onclick=()=>Net.host(nn(),wd());$('nJ').onclick=()=>Net.join($('nK').value,nn());$('nX').onclick=()=>{Net.quit('You left the room.');history.replaceState(null,'',location.pathname)};$('nK').onkeydown=e=>{if(e.key==='Enter')$('nJ').click()};
 const link=()=>location.origin+location.pathname+'#room='+Net.code;$('nL').onclick=async()=>{const u=link();try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title:'RC Plane Sim',text:'Come fly with me',url:u});return}}catch{return}let ok=false;try{await navigator.clipboard.writeText(u);ok=true}catch{}
  const f=$('nU');f.hidden=false;f.value=u;if(!ok){f.focus();f.select();try{ok=document.execCommand('copy')}catch{}}nst(ok?'Link copied. Send it to your friends.':'Copy the link above and send it to your friends.')};$('nU').onfocus=()=>$('nU').select();
 [...$('qk').children].forEach((b,k)=>b.onclick=()=>quick2(k));setInterval(board,250);
 const inv=()=>{const m=/(?:room|stanza)=([A-Za-z0-9]{5})/.exec(location.hash);if(m&&Net.role!=='host'){$('nK').value=m[1].toUpperCase();nst('You are invited to room '+m[1].toUpperCase()+'. Type your name and press Join.');openMenu('friends');$('nN').focus({preventScroll:true})}};addEventListener('hashchange',inv);nui();INV=inv}
/* first screen: straight to the runway. The first time, with the lesson */
let first=true;try{first=!localStorage.getItem('f22first')&&!localStorage.getItem('f22rec')}catch{}
keyUI();go('fly');Sim.setPlane(G.pl);R3?.setPlane(G.pl);mark();ready=()=>{begin(first?0:-1);if(first)seen1();INV?.()};world();
requestAnimationFrame(frame);
}
