{
const $=i=>document.getElementById(i),cl=Sim.cl;
const I={thr:0,lx:0,rx:0,ry:0,g6:true,tp:0,tr:0,tm:0,bp:0,br:0,wind:0};
const G={tx:true,plane:true,bound:true,up:false,led:true,arm:false,cam:0,pause:true,lesson:-1,turn:0,ph:0,over:false,test:false,snd:false,gnd:false,q:'auto',pl:'f22',map:matchMedia('(pointer:coarse)').matches?'campo':'festa',time:'tramonto',crs:-1,gi:0,t0:0,ct:0,smoke:false,menu:true,gate:null,ox:0,go:0,ft:0,vol:.7};
let S=Sim.fresh();
let gpOn=false,ps=true;const touchy=matchMedia('(pointer:coarse)').matches;$('app').classList.toggle('touch',touchy);
/* the same instruction, worded for whatever the person is flying with */
const by=(kb,pad,t)=>gpOn?pad:touchy||typeof gpo==='string'?t:kb;
const HOW={thr:()=>by('hold W','hold R2','left stick up'),cut:()=>by('hold S','hold L2','left stick down'),pull:()=>by('tap ↓','right stick down','right stick down'),push:()=>by('tap ↑','right stick up','right stick up'),l:()=>by('tap ←','right stick left','right stick left'),r:()=>by('tap →','right stick right','right stick right'),go:()=>by('press Enter',ps?'press ✕':'press A','tap Launch')};

/* ---------- scena ---------- */
let R3=null;
try{if(window.THREE)R3=makeScene($('gl'),$('view'),$('pip'))}catch(e){console.error(e)}
if(!R3)$('no3d').hidden=false;
const pre=()=>S.mode==='hand'||S.mode==='ground'&&!S.flown;

/* ---------- suono ---------- */
/* parte al primo clic o tasto, come chiedono i browser */
const fx=(k,x)=>G.snd&&Snd.fx(k,x),beep=(n=1)=>fx(n>1?'bip2':'bip');
const press=(id,v)=>$(id).setAttribute('aria-pressed',!!v);
const MODEL={0:{n:'Realistic'},1:{n:'Easy'}},setE=(v,f)=>{if(guest()&&!f)return only();I.easy=!!+v;seg('cE',I.easy?1:0);$('eE').textContent=I.easy?'Forgiving: it stays steady and hardly ever stalls.':'Stalls, spins, gusts, thermals, torque and a battery that fades. If you keep crashing, start with Easy.';store();if(!f)tell();if(tab==='races')races();if(staged||!open())reset2()};
const setS=(v,sv)=>{G.snd=v;press('snd',v);if(v)Snd.init();Snd.vol(v?G.vol:0);if(sv)store()};
/* registrazione: 4 pose per fotogramma, così il mosso è quello di una cinepresa */
let mr=null;const recUI=v=>{$('rec').hidden=!v;$('app').classList.toggle('recs',v);$('reg').lastElementChild.textContent=v?'Stop':'Record'};
let vq=null,vn=0,vd=0;const record=()=>{if(mr){mr.stop();return}const c=$('gl'),ty=['video/mp4;codecs=avc1.640033','video/webm;codecs=vp9','video/webm'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t));closeMenu();if(!ty||!c.captureStream||!R3){flash("This browser can't record video.");return}
 /* 30 fotogrammi al secondo esatti: ogni immagine viene consegnata al video appena disegnata */
 R3.rec=4;const L=[];let st=c.captureStream(0),tk=st.getVideoTracks()[0];vq=tk&&tk.requestFrame?()=>tk.requestFrame():st.requestFrame?()=>st.requestFrame():null;if(!vq){st=c.captureStream(30);vq=()=>{}}vn=performance.now();vd=0;mr=new MediaRecorder(st,{mimeType:ty,videoBitsPerSecond:24e6});mr.ondataavailable=e=>e.data.size&&L.push(e.data);mr.onstop=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(L,{type:ty}));a.download='flight.'+(ty.includes('mp4')?'mp4':'webm');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2e4);mr=null;R3.rec=0;recUI(false);flash('Video saved to your downloads.')};mr.start();recUI(true)};$('reg').onclick=$('rec').onclick=record;
$('snd').onclick=()=>setS(!G.snd,1);$('vol').oninput=()=>{G.vol=$('vol').value/100;if(!G.snd)setS(true);Snd.vol(G.vol);store()};
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{if(G.snd)Snd.init()},{capture:true});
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
const WINDS={0:{n:'None'},2:{n:'Light'},4:{n:'Medium'},'6.5':{n:'Strong'}},setW=(v,f)=>{if(guest()&&!f)return only();I.wind=+v;seg('cW',v);store();if(!f)tell()};
const crook=v=>{G.crook=v;press('crook',v);const r=()=>(Math.random()<.5?-1:1)*(2+Math.floor(Math.random()*3))*.035;I.br=v?r():0;I.bp=v?r()*.7:0};
$('crook').onclick=()=>crook(!G.crook);
const paus=v=>{G.pause=v};
/* ---------- menu: one panel, opened with Esc ---------- */
const open=()=>!$('menu').hidden,TABS=['fly','races','friends','controls','settings'];let tab='fly',staged=true;
const go=t=>{tab=t;for(const b of $('tabs').children)b.setAttribute('aria-selected',b.dataset.p===t);for(const k of TABS)$('p-'+k).hidden=k!==t;$('body').scrollTop=0;if(t!=='controls')test(false);if(t==='races')races()};
const test=v=>{G.test=v;press('tst',v)};$('tst').onclick=()=>test(!G.test);
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.p)};
/* a flight in progress is only paused; before take-off the plane is shown from close up */
const label=()=>{staged=pre()||G.over;G.menu=open()&&staged;$('resume').textContent=G.over?'Fly again':staged?'Fly':'Resume flight';$('re').hidden=staged;$('resume').parentNode.style.gridTemplateColumns=staged?'1fr':''};
const openMenu=t=>{if(!open()){$('menu').hidden=false;$('app').classList.add('menu');for(const k in kb)delete kb[k];I.lx=I.rx=I.ry=0;paus(true)}go(t||tab);label();$('resume').focus({preventScroll:true})};
const closeMenu=()=>{if(!open())return;$('menu').hidden=true;$('app').classList.remove('menu');$('menu').classList.remove('nav');test(false);G.menu=false;document.activeElement?.blur?.();if(G.over)reset();paus(false)};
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
let lvl=2;const QUAL={0:{n:'Low'},1:{n:'Medium'},2:{n:'High'},auto:{n:'Auto'}},setQ=v=>{G.q=String(v);seg('cQ',G.q);lvl=v==='auto'?(touchy?1:2):+v;R3&&R3.quality(lvl)};
let fsx=false;$('full').onclick=()=>{const d=document;if(d.fullscreenElement){fsx=true;d.exitFullscreen()}else d.documentElement.requestFullscreen?.().then(()=>navigator.keyboard?.lock?.(['Escape'])).catch(()=>{})};
/* where the browser keeps Esc for itself, leaving full screen also opens the menu */
document.addEventListener('fullscreenchange',()=>{const f=!!document.fullscreenElement;press('full',f);if(!f&&!fsx&&!open())openMenu();fsx=false});
$('go').onclick=()=>primary();$('skip').onclick=()=>{G.lesson=-1;seen1();flash('Free flight. Press Esc for planes, maps and races.')};
const seen1=()=>{try{localStorage.setItem('f22first','1')}catch{}};
for(let i=0;i<4;i++){try{$('inv'+i).checked=localStorage.getItem('f22inv'+i)==='1'}catch{}$('inv'+i).onchange=e=>{try{localStorage.setItem('f22inv'+i,e.target.checked?'1':'0')}catch{}}}
/* #perf in the address shows quanto costa ogni effetto alla scheda video */
if(R3)window.motore=R3;let fps=0,cpu=0;const tempi=()=>{const on=/^#(perf|tempi)$/.test(location.hash);if(R3)R3.misura=on;let e=$('tmp');if(!on){e?.remove();return}if(!e){e=document.createElement('pre');e.id='tmp';e.style.cssText='position:fixed;right:10px;bottom:10px;z-index:99;margin:0;padding:10px 12px;background:#0c1b27e6;color:#fff;border-radius:8px;font:13px/1.5 ui-monospace,monospace';document.body.append(e)}const L=Object.entries(R3.tempi()).sort((a,b)=>b[1]-a[1]);e.textContent=L.map(([n,v])=>v.toFixed(2).padStart(6)+' ms  '+n).join('\n')+'\n'+L.reduce((a,[,v])=>a+v,0).toFixed(2).padStart(6)+' ms  graphics card total\n'+cpu.toFixed(2).padStart(6)+' ms  processor\n'+fps.toFixed(0).padStart(6)+' fps at '+R3.size.join('x')};addEventListener('hashchange',tempi);setInterval(()=>/^#(perf|tempi)$/.test(location.hash)&&tempi(),500);
let ft=0,fm='';const flash=t=>{fm=t;ft=performance.now()+3500};
const store=()=>{try{localStorage.setItem('f22sim',JSON.stringify({vr:3,pl:G.pl,m:G.map,tm:G.time,sm:G.smoke,ez:!!I.easy,sn:G.snd,vo:G.vol,g:G.gnd,q:G.q,w:String(I.wind),c:G.cu,x:G.tu,d:$('dir').checked,t:[I.tp,I.tr,I.tm]}))}catch{}};
$('dir').onchange=()=>store();
let sn0=true;try{const d=JSON.parse(localStorage.getItem('f22sim')||'null');if(d){I.wind=[0,2,4,6.5].includes(+d.w)?+d.w:0;if(typeof d.x==='boolean')G.tu=d.x;$('dir').checked=!!d.d;[I.tp,I.tr,I.tm]=d.t.map(Number);G.cam=[0,1,2].includes(+d.c)?+d.c:0;if(Sim.PL[d.pl])G.pl=d.pl;if(MAPS[d.m])G.map=d.m;if(TIMES[d.tm]&&d.vr===3)G.time=d.tm;G.smoke=!!d.sm;I.easy=!!d.ez;if(d.vo>=0&&d.vo<=1)G.vol=+d.vo;if(d.sn===false)sn0=false;G.gnd=!!d.g;if(['auto','0','1','2'].includes(d.q))G.q=d.q}}catch{}
G.tu=G.tu??true;const boot=()=>{setQ(G.q);panel(G.tu);G.cu=G.cam;setCam(G.cam);seg('cW',I.wind);seg('cE',I.easy?1:0);$('eE').textContent=I.easy?'Forgiving: it stays steady and hardly ever stalls.':'Stalls, spins, gusts, thermals, torque and a battery that fades. If you keep crashing, start with Easy.';$('vol').value=G.vol*100;G.snd=sn0;press('snd',sn0);press('smk',G.smoke)};
/* ---------- scelta di aereo, mappa, ora ---------- */
const chips=(id,o,k,f)=>{$(id).innerHTML=Object.keys(o).map(i=>`<button data-v="${i}"><b>${o[i].n}</b>${o[i].d?`<span>${o[i].d}</span>`:''}</button>`).join('');$(id).onclick=e=>{const b=e.target.closest('button');if(b)f(b.dataset.v)};};
const mark=()=>{seg('cP',G.pl);seg('cM',G.map);seg('cT',G.time);gear();const p=Sim.PL[G.pl];for(const[i,v]of[['bV',p.v],['bG',p.g],['bF',p.f]])$(i).style.width=v*100+'%'};
let busy2=0;const world=()=>{if(!R3)return;const n=++busy2;$('load').hidden=false;setTimeout(async()=>{try{await Terra.ready}catch(e){console.error(e);$('no3d').hidden=false;return}if(n!==busy2)return;try{R3.load(G.map,G.time)}catch(e){console.error(e);$('no3d').hidden=false}reset2();label();$('load').hidden=true;ready?.();ready=null},40)};let ready=null;
/* back to the start, without leaving the menu */
const reset2=()=>{const c=G.crs;reset();if(open()){paus(true);label()}};
const setP=v=>{G.pl=v;Sim.setPlane(v);R3?.setPlane(v);if(!Sim.PL[v].gear)G.gnd=false;mark();store();reset2();if(tab==='races')races()};
const guest=()=>Net.role==='guest',only=()=>{const t='The person who created the room picks the map, time, wind and race.';flash(t);nst(t);if(open())go('friends')};
const setM=(v,f)=>{if(G.map===v)return;if(guest()&&!f)return only();G.map=v;mark();store();world();tell()},setT=(v,f)=>{if(G.time===v)return;if(guest()&&!f)return only();G.time=v;mark();store();world();tell()};
const wd=()=>({m:G.map,t:G.time,w:I.wind,e:I.easy?1:0}),tell=()=>Net.role==='host'&&Net.world(wd());
chips('cP',Sim.PL,0,setP);chips('cM',MAPS,0,v=>setM(v));chips('cT',TIMES,0,v=>setT(v));chips('cW',WINDS,0,v=>setW(v));chips('cE',MODEL,0,v=>setE(v));chips('cF',STARTS,0,v=>setG(+v));chips('cC',CAMS,0,v=>{setCam(+v);G.cu=G.cam;store()});chips('cQ',QUAL,0,v=>{setQ(v);store()});boot();
const cyc=(o,v,d)=>{const k=Object.keys(o);return k[(k.indexOf(v)+d+k.length)%k.length]};
$('smk').onclick=()=>{G.smoke=!G.smoke;press('smk',G.smoke);store()};
/* record dei percorsi, in questo browser */
let REC={};try{REC=JSON.parse(localStorage.getItem('f22rec')||'{}')||{}}catch{}
const rk=(c=G.crs)=>[c,G.map,G.pl,...(I.easy?[]:['r'])].join('-'),tf=t=>`${Math.floor(t/60)}:${(t%60).toFixed(1).padStart(4,'0')}`;
const races=()=>{$('courses').innerHTML=Sim.COURSES.map((c,i)=>{const b=REC[rk(i)],p=Sim.len(c.g)/(Sim.plane().vr*1.15);return`<button data-c="${i}"><b>${c.n}</b><span>${c.d}</span><span>Gold: under ${tf(p)}. ${b?'Your best: '+tf(b):'No time yet'}</span></button>`}).join('')};$('courses').onclick=e=>{const b=e.target.closest('button');if(b)race(+b.dataset.c)};
const par=()=>Sim.len(Sim.COURSES[G.crs].g)/(Sim.plane().vr*1.15);


function reset(cold){S=Sim.fresh(G.gnd);G.ox=Net.role?[0,-2.4,2.4,-1.2][Net.me]:0;S.p[0]+=G.ox;G.ft=0;tch=true;lm0=S.mode;I.thr=0;I.lx=I.rx=I.ry=0;G.arm=false;G.over=false;G.turn=0;G.ph=0;G.up=false;G.gi=0;G.ct=0;G.win=null;if(G.lesson>=0)G.lesson=0;setMode(true);R3?.clear();if(G.crs>=0)R3?.setGate(0);
 if(cold){G.plane=false;G.bound=false;power(false)}else{G.plane=true;power(true);G.bound=true}paus(false)}
let tch=true,lm0='';const begin=(l,c,crs=-1)=>{G.go=0;G.lesson=l;G.crs=crs;G.menu=false;if(open()){$('menu').hidden=true;$('app').classList.remove('menu');test(false);document.activeElement?.blur?.()}R3?.course(crs>=0?Sim.COURSES[crs]:null);setCam(crs>=0&&!G.cu?1:G.cu||0);reset(c)};
const race=i=>{if(Net.role&&Net.pals.size){if(guest())return only();Net.race(i,4);return duel(i,4)}begin(-1,false,i)};
/* sfida: stesso percorso, via insieme, vince chi finisce prima */
const duel=(i,d)=>{if(i<0||!Sim.COURSES[i])return;begin(-1,false,i);G.go=performance.now()+d*1000;G.cd=9;res=new Map()};let res=new Map();
$('sL').onclick=()=>begin(0);$('sZ').onclick=()=>begin(0,true);
function primary(){if(open()){const e=document.activeElement;return $('menu').contains(e)&&e.click?e.click():closeMenu()}
 if(G.over)return reset();if(!G.plane){G.plane=true;beep();return}if(!G.tx&&pre()){power(true);return}
 if(!pre())return;if(!G.bound){flash('Finish pairing first: throttle all the way up, then all the way down.');return}
 if(S.mode==='ground'){flash(`You're on the runway: raise the throttle to 80–100% (${HOW.thr()}) and it takes off by itself.`);return}
 if(I.thr<.6){flash(`Not enough throttle to launch. Raise it to 80–100% (${HOW.thr()}).`);return}
 if(G.go>performance.now()){flash('Wait for the start.');return}
 Sim.launch(S);fx('lancio',side())}
const back=()=>open()?closeMenu():reset(),step=d=>{go(TABS[(TABS.indexOf(tab)+d+TABS.length)%TABS.length]);$('menu').classList.add('nav');first1()};
const cut=()=>{I.thr=0;flash('Throttle cut.')};

/* tastiera */
const map={KeyG:()=>setMode(!I.g6),KeyC:camb,KeyH:led,KeyP:toggle,KeyM:toggle,KeyV:record,KeyR:()=>reset(),KeyX:cut,KeyT:()=>setG(!G.gnd),KeyF:()=>$('smk').click(),Digit1:()=>quick2(0),Digit2:()=>quick2(1),Digit3:()=>quick2(2),Digit4:()=>quick2(3),Space:arm,Enter:primary,KeyI:()=>trim('tp',1),KeyK:()=>trim('tp',-1),KeyJ:()=>trim('tr',-1),KeyL:()=>trim('tr',1),KeyU:()=>trim('tm',-1),KeyO:()=>trim('tm',1)};
const held=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&e.detail&&!open())b.blur()});
const ARR={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||!$('load').hidden)return;
 if(e.code==='Escape'){e.preventDefault();if(!e.repeat)toggle();return}
 if(open()){const t=e.target,txt=t.tagName==='INPUT'&&/text|search|^$/.test(t.type);if(txt)return;if(ARR[e.code]){e.preventDefault();nav(...ARR[e.code])}else if((e.code==='KeyP'||e.code==='KeyM')&&!e.repeat)closeMenu();else if(e.code==='Enter'&&!$('menu').contains(t))closeMenu();return}
 if(e.code==='Enter'&&e.target.tagName==='BUTTON'&&e.target.id!=='go')return;
 if(held.includes(e.code)){kb[e.code]=1;e.preventDefault()}else if(map[e.code]){e.preventDefault();if(!e.repeat)map[e.code]()}});
addEventListener('keyup',e=>{delete kb[e.code];if(e.code==='Space'&&e.target.tagName==='BUTTON'&&!open())e.preventDefault()});
addEventListener('blur',()=>{for(const k in kb)delete kb[k]});

/* controller PS5: numeri dei tasti nella mappa standard del browser */
const PAD=[
 ['ls','Left stick','↑↓ throttle, stays where you leave it. ←→ swings the nose'],
 ['rs','Right stick','↓ climb, ↑ dive, ←→ turn'],
 [7,'R2','More throttle: press harder to raise it faster'],[6,'L2','Less throttle'],
 [0,'✕ Cross','Launch, or try again after a crash'],[1,'○ Circle','Restart. In the menu: back'],
 [2,'□ Square','Stunt: then right stick ↓ to loop, ← or → to roll'],[3,'△ Triangle','6G or 3D mode'],
 [9,'Options','Menu'],[8,'Create','Change camera. Hold for 1 second: transmitter on or off'],
 [10,'L3 (press left stick)','Cut the throttle at once'],[11,'R3 (press right stick)','Hand launch or runway'],
 [12,'D-pad ↑','Trim nose down'],[13,'D-pad ↓','Trim nose up'],[14,'D-pad ←','Trim roll left'],[15,'D-pad →','Trim roll right'],
 [4,'L1','Trim yaw left'],[5,'R1','Trim yaw right'],[17,'Touchpad click','Lights']];
$('plist').innerHTML=PAD.map(([k,n,t])=>`<li data-k="${k}"><b>${n}</b><span>${t}</span></li>`).join('');
const M_=(f,a)=>()=>open()?f():a();
const DO={0:primary,1:back,2:arm,3:()=>setMode(!I.g6),4:M_(()=>step(-1),()=>trim('tm',-1)),5:M_(()=>step(1),()=>trim('tm',1)),8:null,9:toggle,10:cut,11:()=>setG(!G.gnd),12:M_(()=>nav(0,-1),()=>trim('tp',1)),13:M_(()=>nav(0,1),()=>trim('tp',-1)),14:M_(()=>nav(-1,0),()=>trim('tr',-1)),15:M_(()=>nav(1,0),()=>trim('tr',1)),17:led};
const MENU=[0,1,4,5,9,12,13,14,15];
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
 if(!g){if(typeof gpo==='string'){gpo=null;I.thr=I.lx=I.rx=I.ry=0;flash('Receiver disconnected.')}if(gpOn){gpOn=false;gpo=null;I.lx=I.rx=I.ry=0;panel(G.tu);if(!pre()&&!G.over)openMenu();flash('Controller disconnected.')}
  pst(blocked?'This window blocks controllers. Open the simulator in its own Chrome or Edge tab.':'No controller found. Connect it and press any button.');return}
 if(REAL.test(g.id)&&g.mapping!=='standard'){if(gpo!==g.id){gpo=g.id;rl=[];panel(G.tu);flash('Real transmitter receiver connected.')}realTx(g);return}
 gpo=g;if(!gpOn){gpOn=true;ps=/054c|dualsense|dualshock|wireless controller|playstation/i.test(g.id)||!/xbox|045e/i.test(g.id);panel(false);pst('Connected: '+g.id.replace(/\(.*/,'').trim());flash('Controller connected. Options opens the menu.');pb=norm(g).b.map(v=>v>.5)}
 const{b,a}=norm(g),z=(v,d=.1)=>Math.abs(v||0)<d?0:(v-Math.sign(v)*d)/(1-d),busy=open();
 const act=a.some(v=>Math.abs(v)>.12);if(act)seen=true;
 if(!busy){const tg=(b[7]||0)-(b[6]||0);if(Math.abs(tg)>.05)I.thr=cl(I.thr+tg*dt*1.1,0,1);
  if(seen){if(!touch.L){I.lx=z(a[0],Math.abs(a[1])>.4?.35:.16);if($('dir').checked)I.thr=cl((1-a[1])/2,0,1);else I.thr=cl(I.thr-z(a[1],.14)*dt*.9,0,1)}
   if(!touch.R&&!Object.keys(kb).length){I.rx=z(a[2]);I.ry=-z(a[3])}if(!act&&!$('dir').checked)seen=false}}
 b.forEach((v,i)=>{const p=v>.5;if(p&&!pb[i]&&DO[i]&&(!busy||MENU.includes(i))&&!(G.test&&i!==1&&i!==9)){if(G.test&&i===1)test(false);else DO[i]()}
  if(i===8&&!busy){if(p){ct=pb[i]?ct+dt:0;if(ct>1&&ct-dt<=1)$('pw').click()}else if(pb[i]&&ct<=1)camb()}pb[i]=p});
 if(open()&&tab==='controls')mapLive(b,a)}
function mapLive(b,a){for(const[k]of PAD){const on=k==='ls'?Math.hypot(a[0],a[1])>.2:k==='rs'?Math.hypot(a[2],a[3])>.2:b[k]>.1;
  for(const e of document.querySelectorAll(`#p-controls [data-k="${k}"]`))e.classList.toggle('on',on)}
 $('mL').setAttribute('transform',`translate(${(a[0]||0)*14},${(a[1]||0)*14})`);$('mR').setAttribute('transform',`translate(${(a[2]||0)*14},${(a[3]||0)*14})`)}
let kr=0;
function keys(dt){if(kb.KeyW)I.thr=cl(I.thr+dt*.8,0,1);if(kb.KeyS)I.thr=cl(I.thr-dt*.8,0,1);
 const n=kb.KeyA||kb.KeyD||kb.ArrowUp||kb.ArrowDown||kb.ArrowLeft||kb.ArrowRight;if(!n&&!kr)return;
 const go=(k,p,m)=>{const t=(kb[p]?.85:0)-(kb[m]?.85:0),d=t-I[k];I[k]+=cl(d,-dt*5,dt*5)};
 if(!touch.L)go('lx','KeyD','KeyA');if(!touch.R){go('rx','ArrowRight','ArrowLeft');go('ry','ArrowUp','ArrowDown')}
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
 if(G.win&&S.mode!=='crash'&&S.mode!=='done')return G.win;
 if(S.mode==='crash'){const h=S.hit;return(h.gate?'You hit the gate. Aim for the middle and correct earlier, with small touches.':h.obj?'You hit something on the ground. Stay above the runway, or fly higher.':h.sf==='acqua'?'Splash! Stay higher near the water.':h.tree?'You hit a tree. Stay over the middle of the field.':h.spin?'It stalled and span. Let go of the right stick, push the nose down and wait for speed before you pull up.':h.al>.3?'Stall: it was flying too slowly. Lower the nose a little and add throttle.':h.pitch<-.32?'It came down nose first. Pull up earlier.':Math.abs(h.roll)>.6?'It touched down with its wings tilted. Level them before you descend.':'It came down too fast. Take the throttle off more slowly and pull up a touch at the end.')+(h.thr>.15?' And cut the throttle before you hit.':'')}
 if(S.mode==='done'){const d=Math.round(Math.hypot(S.p[0],S.p[2]));return`Landed after ${Math.round(S.air)} seconds, ${d} metres from you.`+(S.touch?.tail?' The wind was behind you, though: next time land into it.':S.touch?.b?` It bounced ${S.touch.b===1?'once':S.touch.b+' times'}: come in slower, with the nose slightly up.`:S.touch?.vs<1?' A soft touchdown, great.':' A bit hard: pull up a touch just before the wheels meet the ground.')}
 if(S.stunt)return'Stunt under way. Climb back up afterwards.';
 if(G.arm)return by('Stunt ready: press ↓ to loop, ← or → to roll.','Stunt ready: right stick down to loop, left or right to roll.','Stunt ready: right stick down to loop, left or right to roll.');
 if(S.mode==='fly'){
  if(S.al>.33&&S.air>1)return`It's stalling: lower the nose (${HOW.push()}) and add throttle.`;
  const d=Math.hypot(S.p[0],S.p[2]);
  if(d>110)return"It's getting far away. Turn and bring it back towards you.";
  const f=Sim.rot(S.q,[0,0,-1]);
  if(!G.cam&&d>12&&(f[0]*S.p[0]+f[2]*S.p[2])/d<-.75&&Math.abs(S.roll)>.3)return`It's flying towards you, so left and right look swapped. To level it, steer ${S.roll>0?'left':'right'}, towards the low wing.`}
 if(G.crs>=0&&S.mode!=='hand'&&!pre()){const n=Sim.COURSES[G.crs].g.length;return G.gi?`Gate ${G.gi+1} of ${n}: fly through the orange one.`:'The clock starts at gate 1.'}
 if(G.lesson>=0)return LES[Math.min(G.lesson,LES.length-1)][1]();
 if(S.mode==='hand')return I.thr<.6?`Raise the throttle to 80–100%: ${HOW.thr()}.`:`Ready. To launch, ${HOW.go()}.`;if(pre())return I.thr<.6?`Raise the throttle to 80–100%: ${HOW.thr()}.`:`Keep it straight. Above 25 km/h, lift off gently: ${HOW.pull()}.`;
 return S.mode==='ground'?`On the ground. Cut the throttle to stop: ${HOW.cut()}.`:''}
const K=(k,t)=>`<span><kbd>${k}</kbd>${t}</span>`;let kh='';
function hints(){const on=(pre()||G.over)&&!touchy,t=!on?'':gpOn?K('R2','Throttle')+K(ps?'✕':'A','Launch')+K('Right stick','Steer')+K('Create','Camera')+K('Options','Menu'):K('W','Throttle')+K('Enter',G.over?'Try again':'Launch')+K('↑ ↓ ← →','Steer')+K('C','Camera')+K('Esc','Menu');if(t!==kh){$('keys').innerHTML=kh=t;$('keys').hidden=!t}}
let lm='';
function hud(){const t=coach();if(t!==lm){$('msg').textContent=lm=t}hints();$('skip').hidden=G.lesson<0||G.over;
 const d=Math.hypot(S.p[0],S.p[2]);$('hA').textContent=Math.max(0,S.p[1]-.16).toFixed(0)+' m';$('hV').textContent=(S.mode==='hand'?0:S.V*3.6).toFixed(0)+' km/h';$('hD').textContent=d.toFixed(0)+' m';$('hB').textContent=Math.round(S.bat*100)+'%';
 $('hG').textContent=Math.round(I.thr*100)+'%';$('hM').textContent=G.arm||S.stunt?'Stunt':I.g6?'6G':'3D';$('act').classList.toggle('on',G.arm);if(G.crs>=0){const b=REC[rk()];$('race').hidden=false;$('rT').textContent=tf(G.ct);$('rG').textContent=G.gi+'/'+Sim.COURSES[G.crs].g.length;$('rB').textContent=b?tf(b):'–'}else $('race').hidden=true;
 const g=$('go');g.hidden=!(G.over||pre()&&(!G.plane||!G.tx||G.bound&&S.mode==='hand'));const gt=(G.over?'Try again':!G.plane?'Switch on plane':!G.tx?'Switch on transmitter':'Launch')+(gpOn?(ps?' ✕':' A'):'');if(g.textContent!==gt)g.textContent=gt;$('coach').hidden=!t&&g.hidden;
 const low=S.bat<.2&&!pre(),b=S.lost?(G.tx?'Signal lost':'Transmitter off'):low?'Battery low: land now':d>150?'Weak signal: come back':'';$('bang').hidden=!b;$('bang').textContent=b;
 const on=G.tx&&(G.bound&&!low||performance.now()%500<250);$('lamp').style.opacity=on?1:.15}

/* ---------- ciclo ---------- */
const near=()=>{G.gate=null;const a=$('arrow');if(G.crs<0||G.over||G.menu||G.win||S.mode==='hand'){a.hidden=true;return}const g=Sim.COURSES[G.crs].g[G.gi];if(!g){a.hidden=true;return}G.gate=g;const p=R3.project([g[0],g[1],g[2]]),d=Math.hypot(g[0]-S.p[0],g[1]-S.p[1],g[2]-S.p[2]),off=p.b||Math.abs(p.x)>.86||Math.abs(p.y)>.8;a.hidden=false;let x=p.x,y=p.y;if(off){const m=Math.max(Math.abs(x)/.82,Math.abs(y)/.62,1e-3);x/=m;y/=m}a.style.left=50+x*50+'%';a.style.top=50-y*50+'%';$('aD').textContent=Math.round(d)+' m';$('aI').style.transform=`rotate(${off?Math.atan2(x,y):Math.PI}rad)`;a.classList.toggle('off',off)};
function gates(q){if(S.mode!=='fly'||G.win)return;const C=Sim.COURSES[G.crs].g;if(G.gi&&!G.go)G.ct+=1/240;
 const seen=new Set();C.forEach((g,i)=>{const k=g.join();if(seen.has(k)||S.mode!=='fly')return;seen.add(k);const r=Sim.gate(g,q,S.p);if(r===-1){S.mode='crash';S.hit={gate:1,thr:S.pw,al:0,pitch:0,roll:0}}});if(S.mode!=='fly')return;
 if(Sim.gate(C[G.gi],q,S.p)===1){G.gi++;R3?.setGate(G.gi);fx(G.gi===C.length?'fine':'porta',side());rumble(.3,90);
  if(G.gi===C.length&&G.go){G.ft=Math.max(.01,G.ct);res.set(Net.me,G.ft);rank()}
  else if(G.gi===C.length){const t=G.ct,b=REC[rk()],p=par(),m=t<=p?'Gold':t<=p*1.25?'Silver':t<=p*1.6?'Bronze':'Course complete';const rec=!b||t<b;if(G.map==='festa')fx('applauso',0);if(rec){REC[rk()]=t;try{localStorage.setItem('f22rec',JSON.stringify(REC))}catch{}}G.win=`${m}: ${tf(t)}. ${rec?'New best!':'Your best is '+tf(b)+'.'} ${t>p?'Gold is '+tf(p)+'. ':''}Land, or restart to go again.`}}}
let pt=0,acc=0,fr=16,fc=0,lf=0;
function frame(n){const c0=performance.now();fps+=(1000/Math.max(n-pt,1)-fps)*.05;const dt=Math.min(.05,(n-pt)/1000||0);pt=n;
 pads(dt);keys(dt);
 if(G.go){const l=G.go-n;if(l>0){const c=Math.ceil(l/1000);if(c!==G.cd){G.cd=c;fx('conto')}G.ct=0;if(S.mode!=='hand')I.thr=Math.min(I.thr,.05)}else{if(G.cd){G.cd=0;fx('via');flash(S.mode==='hand'?'Go! Launch.':'Go! Throttle up and take off.')}if(!G.ft)G.ct=-l/1000}}
 const c3=G.go>n?Math.ceil((G.go-n)/1000):G.go&&n-G.go<900?'GO!':'';if($('cnt').textContent!==String(c3)){$('cnt').textContent=c3;$('cnt').hidden=!c3}
 if(!G.pause){
  if(G.tx&&G.plane&&!G.bound){if(I.thr>.92)G.up=true;if(G.up&&I.thr<.04){G.bound=true;G.up=false;beep(2);flash('Paired. The motors are live from now on: mind the propellers.')}}
  S.lost=!G.tx||!G.bound||Math.hypot(...S.p)>200;
  if(G.arm&&S.mode==='fly'){if(Math.abs(I.rx)>.5){S.stunt={k:'roll',s:Math.sign(I.rx),a:0,t:0};G.arm=false}else if(I.ry<-.5){S.stunt={k:'loop',s:1,a:0,t:0};G.arm=false}}
  acc+=dt;while(acc>=1/240){const h=S.head,q=[...S.p];Sim.step(S,I,1/240);acc-=1/240;if(G.crs>=0)gates(q);if(S.mode==='fly'&&!S.stunt)G.turn+=wrap(S.head-h)}
  if(R3&&S.mode==='fly'){const[px,py,pz]=S.p,y=py-Sim.world.h(px,pz),hit=o=>{S.mode='crash';S.hit={...o,thr:S.pw,al:0,pitch:0,roll:0}};for(const[x,z,r]of R3.trees){const dx=px-x,dz=pz-z,q=y>r*.6?r*.55:.4;if(y<r*2&&dx*dx+dz*dz<q*q){hit({tree:1});break}}for(const[x,z,r,h]of R3.solids)if(y<h&&(px-x)**2+(pz-z)**2<r*r){hit({obj:1});break}
   if(G.crs>=0)for(const[x,z]of R3.cones){const q=.75*(1-y/4.4)+.15;if(y<4.4&&(px-x)**2+(pz-z)**2<q*q){hit({obj:1});break}}}
  if(S.mode==='crash'){S.pw=0;S.stunt=null}
  if((S.mode==='crash'||S.mode==='done')&&!G.over){G.over=true;if(S.mode==='crash'){R3?.debris(S);R3?.shake(.5/(1+Math.hypot(...R3.eye().p.map((v,i)=>v-S.p[i]))*.3));fx(S.hit?.sf==='acqua'?'tonfo':'urto',side());rumble(1,350)}else rumble(.35,160)}
  if(S.mode!==lm0){if(lm0==='fly'&&(S.mode==='ground'||S.mode==='done')){fx('tocco',side());if(G.map==='festa'&&S.air>15)fx('applauso',0)}lm0=S.mode}
  if(G.lesson>=0&&G.bound&&G.lesson<LES.length-1&&LES[G.lesson][0]()){G.lesson++;G.turn=0;beep()}}
 if(R3&&G.q==='auto'&&(!G.pause||G.menu)&&!document.hidden){fr=fr*.98+Math.min(n-lf,200)*.02;if(++fc>150&&fr>30&&lvl>0){R3.quality(--lvl);fc=0;fr=16}}lf=n;
 const pl=mates(n);if(R3){R3.setMates(pl,dt);if(G.snd&&Snd.on){const e=R3.eye();Snd.update({...S,pl:G.pl,lx:I.lx},pl.filter(m=>m.on&&m.p&&!m.crash),e,{map:G.map,time:G.time,wind:I.wind,x:e.p[0],y:e.p[1]},dt,G.pause||G.menu)}}
 if(Net.role&&n-snt>45){snt=n;Net.send({p:S.p,q:S.q,v:G.pause?[0,0,0]:S.v,pw:G.pause?0:S.pw,el:S.el,ail:S.ail,lx:I.lx,fl:(S.mode==='fly'||S.mode==='ground'?1:0)|(S.mode==='crash'?2:0)|(G.led?4:0)|(G.smoke?8:0)|16,pl:G.pl,gi:G.gi,ft:G.ft})}
 ui();hud();if(R3){const w=innerWidth;R3.frame(open()&&w>900?$('menu').offsetWidth:0,!open()&&w<=900&&w<innerHeight&&G.tp?innerHeight-$('low').getBoundingClientRect().top:0);vd+=dt;if(!mr||n>=vn-3){R3.draw(S,I,G,vd);vd=0;if(mr){vn=Math.max(vn+1000/30,n-20);vq()}}near()}cpu+=(performance.now()-c0-cpu)*.05;requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!open()&&!pre()&&!G.over)openMenu();Snd.vol(0)}else if(G.snd)Snd.vol(G.vol)});

/* ---------- volo in compagnia ---------- */
let snt=0,INV=null;const hist=new Map(),MCOL=['#ff5a1f','#2f9bff','#35c46a','#f2c230'],QK=['Hi!','Look here!','Nice one!','Race again?'];
/* gli altri aerei: posizione di 120 ms fa, ricostruita fra due messaggi, oppure prolungata per poco se ne manca uno */
function mates(n){if(!Net.role&&!hist.size)return[];for(const i of hist.keys())if(!Net.pals.has(i))hist.delete(i);const o=[];
 for(const[i,p]of Net.pals){let h=hist.get(i);if(!h)hist.set(i,h={b:[],s:null});if(p.s&&p.s!==h.s){h.s=p.s;h.b.push({t:p.at,s:p.s});if(h.b.length>24)h.b.shift()}
  const m={id:i,n:p.n,pl:p.s?.pl||'f22',on:false};o.push(m);if(!h.b.length)continue;const t=n-120,L=h.b;let a=L[0],b=null;for(const e of L)if(e.t<=t)a=e;else{b=e;break}
  const s=a.s,z=b?.s;let P,Q;if(z&&a.t<=t&&Math.hypot(...z.p.map((v,j)=>v-s.p[j]))<15){const k=cl((t-a.t)/(b.t-a.t||1),0,1),d=z.q.reduce((x,v,j)=>x+v*s.q[j],0)<0?-1:1;P=s.p.map((v,j)=>v+(z.p[j]-v)*k);Q=s.q.map((v,j)=>v+(z.q[j]*d-v)*k)}else{const k=cl((t-a.t)/1000,0,.25);P=s.p.map((v,j)=>v+s.v[j]*k);Q=s.q}
  const l=Math.hypot(...Q)||1,f=s.fl,V=Math.hypot(...s.v);m.p=P;m.q=Q.map(v=>v/l);m.v=s.v;m.V=V;for(const k of['pw','el','ail','lx'])m[k]=s[k]+((z?z[k]:s[k])-s[k])*.5;const fw=Sim.rot(m.q,[0,0,-1]);m.al=V>1?Math.acos(cl(fw.reduce((x,v,j)=>x+v*s.v[j],0)/V,-1,1)):0;
  m.fly=!!(f&1);m.crash=!!(f&2);m.led=!!(f&4);m.smoke=!!(f&8);m.on=!!(f&16)&&n-p.at<20000;m.gi=s.gi;m.ft=s.ft;if(s.ft>0&&G.go&&n>G.go&&!res.has(i)){res.set(i,s.ft);rank()}}
 return o}
const nameOf=i=>i===Net.me?'You':Net.pals.get(i)?.n||'Pilot';
const rank=()=>{const L=[...res].sort((a,b)=>a[1]-b[1]);if(!G.ft){flash(`${nameOf(L[0][0])} finished in ${tf(L[0][1])}. Keep going!`);return}const w=L[0][0]===Net.me;G.win=(w?'You won! ':`${nameOf(L[0][0])} won. `)+L.map(([i,t],k)=>`${k+1}. ${nameOf(i)} ${tf(t)}`).join('  ')+(guest()?'':'  For a rematch, open the menu and pick a race.')};
const board=()=>{const b=$('board');b.hidden=!Net.role;if(!Net.role)return;const L=[[Net.me,'You',G.gi,G.ft,S.p,S.mode==='crash'],...[...Net.pals].map(([i,p])=>[i,p.n,p.s?.gi||0,p.s?.ft||0,p.s?.fl&16?p.s.p:null,p.s?.fl&2])].sort((a,b)=>a[0]-b[0]),n=G.crs>=0?Sim.COURSES[G.crs].g.length:0,x=$('bl');while(x.children.length>L.length)x.lastChild.remove();
 L.forEach(([i,nn,g,t,p,c],k)=>{let r=x.children[k];if(!r){r=document.createElement('li');r.append(document.createElement('i'),document.createElement('b'),document.createElement('span'));x.append(r)}r.children[0].style.background=MCOL[i%4];r.children[1].textContent=nn;r.children[2].textContent=c?'crashed':G.go?(t?tf(t):g+'/'+n):!p?'joining':i===Net.me?'':Math.round(Math.hypot(...p.map((v,j)=>v-S.p[j])))+' m'})};
const nst=(t,bad)=>{const e=$('nS');e.textContent=t;e.hidden=!t;e.classList.toggle('bad',!!bad)};
const nui=()=>{const on=!!Net.role;$('nA').hidden=on;$('nB').hidden=!on;$('nC').textContent=Net.code;if($('nU')&&!on)$('nU').hidden=true;for(const b of document.querySelectorAll('#cM button,#cT button,#cW button'))b.style.opacity=guest()?.5:1;const x=$('nP');x.textContent='';if(on)for(const[i,n]of[[Net.me,'You'],...[...Net.pals].map(([i,p])=>[i,p.n])]){const l=document.createElement('li'),d=document.createElement('i');d.style.background=MCOL[i%4];l.append(d,n);x.append(l)}board()};
const quick2=k=>{if(!Net.role)return;Net.quick(k);flash('You: '+QK[k])};
if(Net.on){Object.assign(Net.on,{status:nst,pals:nui,state:()=>{nui();if(Net.role==='guest')begin(-1)},join:n=>{flash(n+' joined the room.');fx('msg')},left:n=>flash(n+' left.'),quick:(n,k)=>{if(QK[k]&&n){flash(n+': '+QK[k]);fx('msg')}},
  world:w=>{if(!w)return;if(MAPS[w.m])setM(w.m,1);if(TIMES[w.t])setT(w.t,1);setW(w.w,1);if(!!w.e!==!!I.easy)setE(w.e,1)},race:(c,d)=>duel(c,d)});
 const nn=()=>{const v=Net.nm($('nN').value);$('nN').value=v;try{localStorage.setItem('f22nome',v)}catch{}return v};try{$('nN').value=localStorage.getItem('f22nome')||''}catch{}
 $('nH').onclick=()=>Net.host(nn(),wd());$('nJ').onclick=()=>Net.join($('nK').value,nn());$('nX').onclick=()=>{Net.quit('You left the room.');history.replaceState(null,'',location.pathname)};$('nK').onkeydown=e=>{if(e.key==='Enter')$('nJ').click()};
 const link=()=>location.origin+location.pathname+'#room='+Net.code;$('nL').onclick=async()=>{const u=link();try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title:'RC Plane Sim',text:'Come fly with me',url:u});return}}catch{return}let ok=false;try{await navigator.clipboard.writeText(u);ok=true}catch{}
  const f=$('nU');f.hidden=false;f.value=u;if(!ok){f.focus();f.select();try{ok=document.execCommand('copy')}catch{}}nst(ok?'Link copied. Send it to your friends.':'Copy the link above and send it to your friends.')};$('nU').onfocus=()=>$('nU').select();
 [...$('qk').children].forEach((b,k)=>b.onclick=()=>quick2(k));setInterval(board,250);
 const inv=()=>{const m=/(?:room|stanza)=([A-Za-z0-9]{5})/.exec(location.hash);if(m&&Net.role!=='host'){$('nK').value=m[1].toUpperCase();nst('You are invited to room '+m[1].toUpperCase()+'. Type your name and press Join.');openMenu('friends');$('nN').focus({preventScroll:true})}};addEventListener('hashchange',inv);nui();INV=inv}
/* first screen: straight to the runway. The first time, with the lesson */
let first=true;try{first=!localStorage.getItem('f22first')&&!localStorage.getItem('f22rec')}catch{}
go('fly');Sim.setPlane(G.pl);R3?.setPlane(G.pl);mark();ready=()=>{begin(first?0:-1);if(first)seen1();INV?.()};world();
requestAnimationFrame(frame);
}
