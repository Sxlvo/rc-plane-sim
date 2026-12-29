{
const $=i=>document.getElementById(i),cl=Sim.cl;
const I={thr:0,lx:0,rx:0,ry:0,g6:true,tp:0,tr:0,tm:0,bp:0,br:0,wind:0};
const G={tx:true,plane:true,bound:true,up:false,led:true,arm:false,cam:0,pause:true,lesson:-1,turn:0,ph:0,over:false,snd:false,gnd:false,q:'auto',pl:'f22',map:'campo',time:'tramonto',crs:-1,gi:0,t0:0,ct:0,smoke:false,menu:true,gate:null,ox:0,go:0,ft:0,vol:.7};
let S=Sim.fresh();
const btn=t=>gpOn?` (${t})`:'';let gpOn=false,ps=true;

/* ---------- scena ---------- */
let R3=null;
try{if(window.THREE)R3=makeScene($('gl'),$('view'),$('pip'))}catch(e){console.error(e)}
if(!R3)$('no3d').hidden=false;
const pre=()=>S.mode==='hand'||S.mode==='ground'&&!S.flown;

/* ---------- suono ---------- */
/* parte al primo clic o tasto, come chiedono i browser */
const fx=(k,x)=>G.snd&&Snd.fx(k,x),beep=(n=1)=>fx(n>1?'bip2':'bip');
const setS=(v,sv)=>{G.snd=v;$('snd').setAttribute('aria-pressed',v);$('snd').textContent='Suono: '+(v?'sì':'no');if(v)Snd.init();Snd.vol(v?G.vol:0);if(sv)store()};
/* registrazione: 4 pose per fotogramma, così il mosso è quello di una cinepresa */
let mr=null;$('reg').onclick=()=>{if(mr){mr.stop();return}const c=$('gl'),ty=['video/mp4;codecs=avc1.640033','video/webm;codecs=vp9','video/webm'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t));if(!ty||!c.captureStream||!R3){flash('Questo browser non registra video.');return}
 R3.rec=4;const L=[];mr=new MediaRecorder(c.captureStream(60),{mimeType:ty,videoBitsPerSecond:24e6});mr.ondataavailable=e=>e.data.size&&L.push(e.data);mr.onstop=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(L,{type:ty}));a.download='volo.'+(ty.includes('mp4')?'mp4':'webm');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2e4);mr=null;R3.rec=0;$('reg').textContent='Registra video';$('reg').setAttribute('aria-pressed',false)};mr.start();$('reg').textContent='Ferma e salva';$('reg').setAttribute('aria-pressed',true);if(open())show()};
$('snd').onclick=()=>setS(!G.snd,1);$('vol').oninput=()=>{G.vol=$('vol').value/100;if(!G.snd)setS(true);Snd.vol(G.vol);store()};
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{if(G.snd)Snd.init()},{capture:true});
/* da che lato dello schermo arriva un suono */
const side=()=>{try{return R3.project(S.p).x*.7}catch{return 0}};

/* ---------- telecomando ---------- */
const kb={},touch={L:0,R:0};
const ui=()=>{const pos=(id,x,y)=>{const k=$(id).firstElementChild;k.style.left=50+x*33+'%';k.style.top=50-y*33+'%'};
 pos('pL',I.lx,I.thr*2-1);pos('pR',I.rx,I.ry);$('gz').textContent=Math.round(I.thr*100)+'%';
 for(const d of document.querySelectorAll('[data-t]')){const v=I[d.dataset.t],o=d.querySelector('output');const n={tm:'Motori',tp:'Su/giù',tr:'Sin/des'}[d.dataset.t],s=v?(d.dataset.t==='tp'?(v>0?'↑':'↓'):(v>0?'→':'←'))+Math.abs(v):'0';if(o.dataset.v!==s){o.dataset.v=s;o.innerHTML=n+'<br>'+s}}};
for(const id of['L','R']){const e=$('p'+id);let on=null;
 const mv=v=>{const r=e.getBoundingClientRect(),x=cl((v.clientX-r.left-r.width/2)/(r.width*.33),-1,1),y=cl(-(v.clientY-r.top-r.height/2)/(r.height*.33),-1,1);
  if(id==='L'){I.lx=Math.abs(x)<.25?0:x;I.thr=(y+1)/2;if(I.thr<.03)I.thr=0}else{I.rx=x;I.ry=y}};
 e.onpointerdown=v=>{if(on!==null)return;on=v.pointerId;touch[id]=1;e.setPointerCapture(on);mv(v);v.preventDefault()};
 e.onpointermove=v=>v.pointerId===on&&mv(v);
 e.onpointerup=e.onpointercancel=e.onlostpointercapture=v=>{if(v.pointerId!==on)return;on=null;touch[id]=0;if(id==='L')I.lx=0;else I.rx=I.ry=0}}
const trim=(k,d)=>{I[k]=cl(I[k]+d,-6,6);beep();store()};
document.querySelectorAll('[data-t]').forEach(d=>{const[b0,b1]=d.querySelectorAll('button');b0.onclick=()=>trim(d.dataset.t,-1);b1.onclick=()=>trim(d.dataset.t,1)});
const setMode=g=>{I.g6=g;$('mode').textContent=g?'6G (verso di te)':'3D (in avanti)';$('mode').setAttribute('aria-pressed',!g)};
$('mode').onclick=()=>setMode(!I.g6);
const arm=()=>{if(!G.tx||!G.bound||S.stunt)return;G.arm=!G.arm;if(G.arm)beep(2)};$('act').onclick=arm;
const led=()=>{G.led=!G.led;$('led').setAttribute('aria-pressed',G.led)};$('led').onclick=led;
const power=v=>{G.tx=v;$('pw').textContent=v?'Acceso':'Spento';$('pw').setAttribute('aria-pressed',v);if(!v&&pre())G.bound=false};
$('pw').onclick=()=>{if(!G.tx&&!G.plane){flash('Accendi prima l\'aereo, poi il telecomando.');return}power(!G.tx);G.up=false};
const setCam=v=>{G.cam=v;$('cam').textContent='Vista: '+['pilota','inseguimento','a bordo'][v]};const camb=()=>{setCam((G.cam+1)%3);G.cu=G.cam;store()};$('cam').onclick=camb;
$('wind').onchange=()=>{if(guest()){$('wind').value=I.wind;only();return}I.wind=+$('wind').value;store();tell();$('wind').blur()};
const crook=v=>{G.crook=v;$('crook').setAttribute('aria-pressed',v);const r=()=>(Math.random()<.5?-1:1)*(2+Math.floor(Math.random()*3))*.035;I.br=v?r():0;I.bp=v?r()*.7:0};
$('crook').onclick=()=>{crook(!G.crook);flash(G.crook?'Ora l\'aereo tira da un lato: correggilo con i trim.':'Aereo di nuovo dritto.')};
const paus=v=>{G.pause=v;$('pause').setAttribute('aria-pressed',v)};$('pause').onclick=()=>paus(!G.pause);
const pan=['help','pad'],open=()=>pan.find(i=>!$(i).hidden);
const show=i=>{for(const p of pan)$(p).hidden=p!==i;if(i)paus(true);else if($('start').hidden)paus(false)};
$('hb').onclick=()=>show('help');$('pb').onclick=$('sP').onclick=()=>show('pad');for(const b of document.querySelectorAll('.close'))b.onclick=()=>show();
const setG=v=>{G.gnd=v&&!!Sim.PL[G.pl].gear;if(v&&!G.gnd)flash('Questo aereo non ha il carrello: si lancia a mano.');$('from').textContent='Partenza: '+(G.gnd?'da terra':'a mano');store()};
$('from').onclick=()=>{setG(!G.gnd);if($('start').hidden)reset()};
const panel=v=>{G.tp=v;$('app').classList.toggle('notx',!v);$('txb').setAttribute('aria-pressed',v)};$('txb').onclick=()=>panel(!G.tp);
let lvl=2;const setQ=v=>{G.q=v;$('qual').value=v;lvl=v==='auto'?(matchMedia('(pointer:coarse)').matches?1:2):+v;R3&&R3.quality(lvl)};$('qual').onchange=()=>{setQ($('qual').value);store()};
$('full').onclick=()=>{const d=document;(d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen?.())?.catch?.(()=>{})};
$('re').onclick=()=>reset();$('go').onclick=()=>primary();
for(let i=0;i<4;i++){try{$('inv'+i).checked=localStorage.getItem('f22inv'+i)==='1'}catch{}$('inv'+i).onchange=e=>{try{localStorage.setItem('f22inv'+i,e.target.checked?'1':'0')}catch{}}}
/* #tempi nell'indirizzo mostra quanto costa ogni effetto alla scheda video */
if(R3)window.motore=R3;let fps=0,cpu=0;const tempi=()=>{const on=location.hash==='#tempi';if(R3)R3.misura=on;let e=$('tmp');if(!on){e?.remove();return}if(!e){e=document.createElement('pre');e.id='tmp';e.style.cssText='position:fixed;right:10px;bottom:10px;z-index:99;margin:0;padding:10px 12px;background:#0c1b27e6;color:#fff;border-radius:8px;font:13px/1.5 ui-monospace,monospace';document.body.append(e)}const L=Object.entries(R3.tempi()).sort((a,b)=>b[1]-a[1]);e.textContent=L.map(([n,v])=>v.toFixed(2).padStart(6)+' ms  '+n).join('\n')+'\n'+L.reduce((a,[,v])=>a+v,0).toFixed(2).padStart(6)+' ms  totale scheda video\n'+cpu.toFixed(2).padStart(6)+' ms  processore\n'+fps.toFixed(0).padStart(6)+' fps a '+R3.size.join('x')};addEventListener('hashchange',tempi);setInterval(()=>location.hash==='#tempi'&&tempi(),500);
let ft=0,fm='';const flash=t=>{fm=t;ft=performance.now()+3500};
const store=()=>{try{localStorage.setItem('f22sim',JSON.stringify({vr:3,pl:G.pl,m:G.map,tm:G.time,sm:G.smoke,sn:G.snd,vo:G.vol,g:G.gnd,q:G.q,w:$('wind').value,c:G.cam,d:$('dir').checked,t:[I.tp,I.tr,I.tm]}))}catch{}};
$('dir').onchange=store;
let sn0=true;try{const d=JSON.parse(localStorage.getItem('f22sim')||'null');if(d){$('wind').value=d.w;I.wind=+$('wind').value||0;$('dir').checked=!!d.d;[I.tp,I.tr,I.tm]=d.t.map(Number);setCam([0,1,2].includes(+d.c)?+d.c:0);if(Sim.PL[d.pl])G.pl=d.pl;if(MAPS[d.m])G.map=d.m;if(TIMES[d.tm]&&d.vr===3)G.time=d.tm;G.smoke=!!d.sm;if(d.vo>=0&&d.vo<=1)G.vol=+d.vo;if(d.sn===false)sn0=false;G.gnd=!!d.g;if(['auto','0','1','2'].includes(d.q))G.q=d.q}}catch{}
setQ(G.q);panel(true);G.cu=G.cam;$('vol').value=G.vol*100;G.snd=sn0;$('snd').setAttribute('aria-pressed',sn0);$('snd').textContent='Suono: '+(sn0?'sì':'no');
/* ---------- scelta di aereo, mappa, ora ---------- */
const chips=(id,o,k,f)=>{$(id).innerHTML=Object.keys(o).map(i=>`<button data-v="${i}"><b>${o[i].n}</b>${o[i].d?`<span>${o[i].d}</span>`:''}</button>`).join('');$(id).onclick=e=>{const b=e.target.closest('button');if(b)f(b.dataset.v)};};
const mark=()=>{for(const[id,v]of[['cP',G.pl],['cM',G.map],['cT',G.time]])for(const b of $(id).children)b.setAttribute('aria-pressed',b.dataset.v===v);const p=Sim.PL[G.pl];for(const[i,v]of[['bV',p.v],['bG',p.g],['bF',p.f]])$(i).style.width=v*100+'%'};
let busy2=0;const world=()=>{if(!R3)return;const n=++busy2;$('load').hidden=false;setTimeout(async()=>{try{await Terra.ready}catch(e){console.error(e);$('no3d').hidden=false;return}if(n!==busy2)return;try{R3.load(G.map,G.time)}catch(e){console.error(e);$('no3d').hidden=false}S=Sim.fresh(true);$('load').hidden=true},40)};
const setP=v=>{G.pl=v;Sim.setPlane(v);R3?.setPlane(v);if(!Sim.PL[v].gear)G.gnd=false;$('from').textContent='Partenza: '+(G.gnd?'da terra':'a mano');S=Sim.fresh(true);mark();store()};
const guest=()=>Net.role==='guest',only=()=>{flash('Mappa, ora, vento e sfide li sceglie chi ha creato la stanza.');nst('Mappa, ora, vento e sfide li sceglie chi ha creato la stanza.')};
const setM=(v,f)=>{if(G.map===v)return;if(guest()&&!f)return only();G.map=v;mark();store();world();tell()},setT=(v,f)=>{if(G.time===v)return;if(guest()&&!f)return only();G.time=v;mark();store();world();tell()};
const wd=()=>({m:G.map,t:G.time,w:I.wind}),tell=()=>Net.role==='host'&&Net.world(wd());
chips('cP',Sim.PL,0,setP);chips('cM',MAPS,0,v=>setM(v));chips('cT',TIMES,0,v=>setT(v));
const cyc=(o,v,d)=>{const k=Object.keys(o);return k[(k.indexOf(v)+d+k.length)%k.length]};
$('smk').onclick=()=>{G.smoke=!G.smoke;$('smk').setAttribute('aria-pressed',G.smoke);store()};$('smk').setAttribute('aria-pressed',G.smoke);
const menu=()=>{G.menu=true;G.over=false;G.crs=-1;R3?.course(null);R3?.clear();S=Sim.fresh(true);I.thr=0;$('start').hidden=false;$('app').classList.add('menu');paus(true);mark()};$('mn').onclick=menu;$('app').classList.add('menu');
setP(G.pl);world();
/* record dei percorsi, in questo browser */
let REC={};try{REC=JSON.parse(localStorage.getItem('f22rec')||'{}')||{}}catch{}
const rk=()=>[G.crs,G.map,G.pl].join('-'),tf=t=>`${Math.floor(t/60)}:${(t%60).toFixed(1).padStart(4,'0')}`;
$('courses').innerHTML=Sim.COURSES.map((c,i)=>`<button data-c="${i}"><b>${c.n}</b><span>${c.d}</span></button>`).join('');$('courses').onclick=e=>{const b=e.target.closest('button');if(b)race(+b.dataset.c)};
const par=()=>Sim.len(Sim.COURSES[G.crs].g)/(Sim.plane().vr*1.15);


function reset(cold){S=Sim.fresh(G.gnd);G.ox=Net.role?[0,-2.4,2.4,-1.2][Net.me]:0;S.p[0]+=G.ox;G.ft=0;tch=true;lm0=S.mode;I.thr=0;I.lx=I.rx=I.ry=0;G.arm=false;G.over=false;G.turn=0;G.ph=0;G.up=false;G.gi=0;G.ct=0;G.win=null;if(G.lesson>=0)G.lesson=0;setMode(true);R3?.clear();if(G.crs>=0)R3?.setGate(0);
 if(cold){G.plane=false;G.bound=false;power(false)}else{G.plane=true;power(true);G.bound=true}paus(false)}
let tch=true,lm0='';const begin=(l,c,crs=-1)=>{G.go=0;G.lesson=l;G.crs=crs;G.menu=false;$('start').hidden=true;$('app').classList.remove('menu');R3?.course(crs>=0?Sim.COURSES[crs]:null);setCam(crs>=0&&!G.cu?1:G.cu||0);reset(c)};
const race=i=>{if(Net.role&&Net.pals.size){if(guest())return only();Net.race(i,4);return duel(i,4)}begin(-1,false,i)};
/* sfida: stesso percorso, via insieme, vince chi finisce prima */
const duel=(i,d)=>{if(open())show();if(i<0||!Sim.COURSES[i])return;begin(-1,false,i);G.go=performance.now()+d*1000;G.cd=9;res=new Map()};let res=new Map();
$('sL').onclick=()=>begin(0);$('sF').onclick=()=>begin(-1);$('sZ').onclick=()=>begin(0,true);
function primary(){if(open())return show();if(!$('start').hidden)return begin(0);
 if(G.over)return reset();if(!G.plane){G.plane=true;beep();return}if(!G.tx&&pre()){power(true);return}
 if(!pre())return;if(!G.bound){flash('Prima completa il collegamento: gas tutto su, poi tutto giù.');return}
 if(S.mode==='ground'){flash('Sei in pista: porta il gas all\'80–100% e decolla da solo.');return}
 if(I.thr<.6){flash('Troppo poco gas per lanciare: portalo all\'80–100%.');return}
 if(G.go>performance.now()){flash('Aspetta il via.');return}
 Sim.launch(S);fx('lancio',side())}
const quick=()=>{if(!$('start').hidden)begin(-1);else arm()},cold=()=>{if(!$('start').hidden)race(0);else setMode(!I.g6)};
const back=()=>{if(open())show();else if($('start').hidden){if(performance.now()-(G.bk||0)<700)menu();else{G.bk=performance.now();reset()}}};
const cut=()=>{I.thr=0;flash('Gas a zero.')};

/* tastiera */
const map={KeyG:()=>setMode(!I.g6),KeyC:camb,KeyH:led,KeyP:()=>paus(!G.pause),KeyR:()=>reset(),KeyX:cut,KeyT:()=>$('from').click(),KeyF:()=>$('smk').click(),Digit1:()=>quick2(0),Digit2:()=>quick2(1),Digit3:()=>quick2(2),Digit4:()=>quick2(3),KeyM:()=>menu(),Space:arm,Enter:primary,KeyI:()=>trim('tp',1),KeyK:()=>trim('tp',-1),KeyJ:()=>trim('tr',-1),KeyL:()=>trim('tr',1),KeyU:()=>trim('tm',-1),KeyO:()=>trim('tm',1)};
const held=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&e.detail)b.blur()});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/SELECT|INPUT/.test(e.target.tagName))return;
 if(open()){if(e.code==='Escape')show();return}
 if(!$('start').hidden&&e.code!=='Enter')return;
 if((e.code==='Enter'||e.code==='Space')&&e.target.tagName==='BUTTON'&&!$('start').hidden)return;
 if(held.includes(e.code)){kb[e.code]=1;e.preventDefault()}else if(map[e.code]){e.preventDefault();if(!e.repeat)map[e.code]()}});
addEventListener('keyup',e=>{delete kb[e.code];if(e.code==='Space'&&e.target.tagName==='BUTTON'&&$('start').hidden)e.preventDefault()});
addEventListener('blur',()=>{for(const k in kb)delete kb[k]});

/* controller PS5: numeri dei tasti nella mappa standard del browser */
const PAD=[
 ['ls','Stick sinistro','↑↓ gas: resta dove lo lasci. ←→ motori: ruota il muso'],
 ['rs','Stick destro','↓ muso su, ↑ muso giù, ←→ vira'],
 [7,'R2','Più gas: quanto premi, tanto sale in fretta'],[6,'L2','Meno gas'],
 [0,'✕ Croce','Lancia, accende aereo e telecomando, riprova'],[1,'○ Cerchio','Ricomincia. Premuto due volte: torna al menu'],
 [2,'□ Quadrato','Acrobazia: due bip, poi stick destro ↓, ← o →'],[3,'△ Triangolo','Leva 3D / 6G'],
 [12,'Croce ↑','Trim su: abbassa il muso'],[13,'Croce ↓','Trim giù: alza il muso'],[14,'Croce ←','Trim a sinistra'],[15,'Croce →','Trim a destra'],
 [4,'L1','Trim motori a sinistra'],[5,'R1','Trim motori a destra'],
 [10,'L3 (premi lo stick sinistro)','Gas subito a zero: emergenza'],[11,'R3 (premi lo stick destro)','Partenza da terra o a mano'],
 [17,'Touchpad (clic)','Luci dell\'aereo'],[8,'Create','Vista pilota, inseguimento, a bordo. Tenuto 1 secondo: accende o spegne il telecomando'],[9,'Options','Pausa']];
$('plist').innerHTML=PAD.map(([k,n,t])=>`<li data-k="${k}"><b>${n}</b><span>${t}</span></li>`).join('');
const DO={0:primary,1:back,2:quick,3:cold,4:()=>inM()?race(1):trim('tm',-1),5:()=>inM()?setT(cyc(TIMES,G.time,1)):trim('tm',1),8:null,9:()=>open()?show():$('start').hidden&&paus(!G.pause),10:cut,11:()=>$('from').click(),12:()=>inM()?setM(cyc(MAPS,G.map,-1)):trim('tp',1),13:()=>inM()?setM(cyc(MAPS,G.map,1)):trim('tp',-1),14:()=>inM()?setP(cyc(Sim.PL,G.pl,-1)):trim('tr',-1),15:()=>inM()?setP(cyc(Sim.PL,G.pl,1)):trim('tr',1),17:led};
const inM=()=>!$('start').hidden&&!open();
const MENU=[0,1,2,3,4,5,9,12,13,14,15];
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
 pst(b[3]?'Telecomando dell\'F22S collegato: muovi gli stick per provarlo.':'Ricevitore collegato. Accendi il telecomando dell\'F22S, con l\'aereo spento.');
 if(ch(3)&&$('start').hidden){if(b[3]!==G.tx)power(b[3]);if(!b[3])flash('Telecomando vero spento o fuori portata.')}
 if(b[3]&&!open()&&$('start').hidden){I.thr=cl((1-a[1])/2,0,1);if(I.thr<.03)I.thr=0;I.lx=z(a[0]);I.rx=z(a[2]);I.ry=-z(a[3]);
  if(I.g6!==b[0])setMode(b[0]);if(ch(1)&&b[1]&&!G.arm)arm();if(ch(2)&&rl.length)led()}
 rl=b}
function pads(dt){let g=null;try{g=[...navigator.getGamepads()].find(p=>p&&p.connected)}catch{blocked=true}
 if(!g){if(typeof gpo==='string'){gpo=null;I.thr=I.lx=I.rx=I.ry=0;flash('Ricevitore scollegato.')}if(gpOn){gpOn=false;gpo=null;I.lx=I.rx=I.ry=0;panel(true);if(!pre()&&!G.over)paus(true);flash('Controller scollegato.')}
  pst(blocked?'Questa finestra blocca i controller. Apri il simulatore in una scheda di Chrome o Edge.':'Nessun controller rilevato. Collegalo e premi un tasto qualsiasi.');return}
 if(REAL.test(g.id)&&g.mapping!=='standard'){if(gpo!==g.id){gpo=g.id;rl=[];panel(true);flash('Ricevitore del telecomando vero collegato.')}realTx(g);return}
 gpo=g;if(!gpOn){gpOn=true;ps=/054c|dualsense|dualshock|wireless controller|playstation/i.test(g.id)||!/xbox|045e/i.test(g.id);panel(false);pst('Collegato: '+g.id.replace(/\(.*/,'').trim());flash('Controller collegato. Mappa dei tasti in Controller PS5.');pb=norm(g).b.map(v=>v>.5)}
 const{b,a}=norm(g),z=(v,d=.1)=>Math.abs(v||0)<d?0:(v-Math.sign(v)*d)/(1-d),busy=open()||!$('start').hidden;
 const act=a.some(v=>Math.abs(v)>.12);if(act)seen=true;
 if(!busy){const tg=(b[7]||0)-(b[6]||0);if(Math.abs(tg)>.05)I.thr=cl(I.thr+tg*dt*1.1,0,1);
  if(seen){if(!touch.L){I.lx=z(a[0],Math.abs(a[1])>.4?.35:.16);if($('dir').checked)I.thr=cl((1-a[1])/2,0,1);else I.thr=cl(I.thr-z(a[1],.14)*dt*.9,0,1)}
   if(!touch.R&&!Object.keys(kb).length){I.rx=z(a[2]);I.ry=-z(a[3])}if(!act&&!$('dir').checked)seen=false}}
 b.forEach((v,i)=>{const p=v>.5;if(p&&!pb[i]&&DO[i]&&(!busy||MENU.includes(i)&&(open()?[0,1,9].includes(i):true))&&!(open()==='pad'&&i!==1&&i!==9))DO[i]();
  if(i===8&&!busy){if(p){ct=pb[i]?ct+dt:0;if(ct>1&&ct-dt<=1)$('pw').click()}else if(pb[i]&&ct<=1)camb()}pb[i]=p});
 if(open()==='pad')mapLive(b,a)}
function mapLive(b,a){for(const[k]of PAD){const on=k==='ls'?Math.hypot(a[0],a[1])>.2:k==='rs'?Math.hypot(a[2],a[3])>.2:b[k]>.1;
  for(const e of document.querySelectorAll(`#pad [data-k="${k}"]`))e.classList.toggle('on',on)}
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
[()=>I.thr>=.8||S.flown,()=>G.gnd?'Muso controvento, pista libera. Porta il gas (stick sinistro) all\'80–100%.':'Porta il gas (stick sinistro) all\'80–100%.'],
[()=>S.flown,()=>G.gnd?(S.V*3.6<25?'Tienilo dritto in pista e lascialo accelerare.':'Ora tira appena lo stick destro verso di te: si stacca.'):`Premi Lancia${btn('✕')}: l'aereo parte in piano, controvento.`],
[()=>S.p[1]>15,()=>'Tira appena lo stick destro verso di te (giù) e sali a 15 metri.'],
[()=>I.thr<=.55&&I.thr>.2,()=>'Bene. Ora riduci il gas al 40–50%.'],
[()=>G.turn>2.5,()=>'Vira a sinistra di mezzo giro: tocchi piccoli, con un filo di stick verso di te per tenere la quota.'],
[()=>G.turn<-2.5,()=>'Ora mezzo giro a destra. Tienilo vicino e non farlo scendere.'],
[()=>false,()=>'Atterra sulla pista: controvento (muso lontano da te), ali in piano, e togli gas lentamente.']];
function coach(){
 const n=performance.now();if(ft>n)return fm;
 if(!G.plane)return'Gas a zero, aereo in piano. Accendi prima l\'aereo.';
 if(pre()&&!G.tx)return`Ora accendi il telecomando${btn('✕')||' (tasto al centro)'}.`;
 if(!G.bound)return G.up?'E ora tutto giù.':'La spia lampeggia: cerca l\'aereo. Porta il gas tutto su, poi tutto giù.';
 if(pre()&&!I.g6&&I.thr<.05)return'Sei in 3D. Per i primi voli metti la leva su 6G.';
 if(G.win&&S.mode!=='crash'&&S.mode!=='done')return G.win;
 if(S.mode==='crash'){const h=S.hit;return(h.gate?'Hai toccato la porta: punta al centro e correggi prima, con tocchi piccoli.':h.obj?'Hai urtato un ostacolo a terra. Tieniti sopra la pista o più in alto.':h.sf==='acqua'?'In acqua! Tieniti più alto vicino alla riva.':h.tree?'Hai preso un albero. Tieniti al centro del prato.':h.al>.3?'Stallo: era troppo lento. Muso un po\' giù e più gas.':h.pitch<-.32?'È caduto di muso. Tira prima lo stick destro verso di te.':Math.abs(h.roll)>.6?'Ha toccato con le ali inclinate. Raddrizzalo prima di scendere.':'Discesa troppo veloce. Togli il gas più lentamente e tira appena alla fine.')+(h.thr>.15?' E prima dell\'urto: gas a zero.':'')}
 if(S.mode==='done'){const d=Math.round(Math.hypot(S.p[0],S.p[2]));return`Atterrato in ${Math.round(S.air)} secondi, a ${d} metri da te.`+(S.touch?.tail?' Col vento alle spalle però: la prossima volta controvento.':S.touch?.vs<1?' Tocco morbido, ottimo.':' Un po\' duro: tira appena prima di toccare.')}
 if(S.stunt)return'Giro di 360°. Poi riprendi quota.';
 if(G.arm)return'Acrobazia pronta: stick destro giù, a sinistra o a destra.';
 if(S.mode==='fly'){
  if(S.al>.33&&S.air>1)return'Sta stallando: stick destro un po\' avanti e più gas.';
  const d=Math.hypot(S.p[0],S.p[2]);
  if(d>110)return'Sta andando lontano: gira e riportalo verso di te.';
  const f=Sim.rot(S.q,[0,0,-1]);
  if(!G.cam&&d>12&&(f[0]*S.p[0]+f[2]*S.p[2])/d<-.75&&Math.abs(S.roll)>.3)return`Viene verso di te: per raddrizzarlo sposta lo stick verso l'ala bassa, a ${S.roll>0?'sinistra':'destra'}.`}
 if(G.crs>=0&&S.mode!=='hand'&&!pre()){const n=Sim.COURSES[G.crs].g.length;return G.gi?`Porta ${G.gi+1} di ${n}: attraversa quella arancione.`:'Il tempo parte quando passi la porta 1.'}
 if(G.lesson>=0)return LES[Math.min(G.lesson,LES.length-1)][1]();
 if(S.mode==='hand')return`Gas all'80–100%, poi Lancia${btn('✕')}.`;if(pre())return'Gas all\'80–100%, tienilo dritto e oltre 25 km/h tira appena lo stick destro.';
 return S.mode==='ground'?'È a terra. Gas a zero per fermarlo.':'Volo libero.'}
let lm='';
function hud(){const t=coach();if(t!==lm)$('msg').textContent=lm=t;
 const d=Math.hypot(S.p[0],S.p[2]);$('hA').textContent=Math.max(0,S.p[1]-.16).toFixed(0)+' m';$('hV').textContent=(S.mode==='hand'?0:S.V*3.6).toFixed(0)+' km/h';$('hD').textContent=d.toFixed(0)+' m';$('hB').textContent=Math.round(S.bat*100)+'%';
 $('hG').textContent=Math.round(I.thr*100)+'%';$('hM').textContent=G.arm||S.stunt?'Acrobazia':I.g6?'6G':'3D';if(G.crs>=0){const b=REC[rk()];$('race').hidden=false;$('rT').textContent=tf(G.ct);$('rG').textContent=G.gi+'/'+Sim.COURSES[G.crs].g.length;$('rB').textContent=b?tf(b):'–'}else $('race').hidden=true;
 const g=$('go');g.hidden=!(G.over||pre()&&(!G.plane||!G.tx||G.bound&&S.mode==='hand'));const gt=(G.over?'Riprova':!G.plane?'Accendi aereo':!G.tx?'Accendi telecomando':'Lancia')+(gpOn?(ps?' ✕':' A'):'');if(g.textContent!==gt)g.textContent=gt;
 const low=S.bat<.2&&!pre(),b=S.lost?(G.tx?'Segnale perso':'Telecomando spento'):low?'Spia lampeggiante: batteria bassa, atterra':d>150?'Segnale debole':'';$('bang').hidden=!b;$('bang').textContent=b;
 const on=G.tx&&(G.bound&&!low||performance.now()%500<250);$('lamp').style.opacity=on?1:.15}

/* ---------- ciclo ---------- */
const near=()=>{G.gate=null;const a=$('arrow');if(G.crs<0||G.over||G.menu||G.win||S.mode==='hand'){a.hidden=true;return}const g=Sim.COURSES[G.crs].g[G.gi];if(!g){a.hidden=true;return}G.gate=g;const p=R3.project([g[0],g[1],g[2]]),d=Math.hypot(g[0]-S.p[0],g[1]-S.p[1],g[2]-S.p[2]),off=p.b||Math.abs(p.x)>.86||Math.abs(p.y)>.8;a.hidden=false;let x=p.x,y=p.y;if(off){const m=Math.max(Math.abs(x)/.82,Math.abs(y)/.62,1e-3);x/=m;y/=m}a.style.left=50+x*50+'%';a.style.top=50-y*50+'%';$('aD').textContent=Math.round(d)+' m';$('aI').style.transform=`rotate(${off?Math.atan2(x,y):Math.PI}rad)`;a.classList.toggle('off',off)};
function gates(q){if(S.mode!=='fly'||G.win)return;const C=Sim.COURSES[G.crs].g;if(G.gi&&!G.go)G.ct+=1/240;
 const seen=new Set();C.forEach((g,i)=>{const k=g.join();if(seen.has(k)||S.mode!=='fly')return;seen.add(k);const r=Sim.gate(g,q,S.p);if(r===-1){S.mode='crash';S.hit={gate:1,thr:S.pw,al:0,pitch:0,roll:0}}});if(S.mode!=='fly')return;
 if(Sim.gate(C[G.gi],q,S.p)===1){G.gi++;R3?.setGate(G.gi);fx(G.gi===C.length?'fine':'porta',side());rumble(.3,90);
  if(G.gi===C.length&&G.go){G.ft=Math.max(.01,G.ct);res.set(Net.me,G.ft);rank()}
  else if(G.gi===C.length){const t=G.ct,b=REC[rk()],p=par(),m=t<=p?'Oro':t<=p*1.25?'Argento':t<=p*1.6?'Bronzo':'Percorso completato';const rec=!b||t<b;if(rec){REC[rk()]=t;try{localStorage.setItem('f22rec',JSON.stringify(REC))}catch{}}G.win=`${m}: ${tf(t)}. ${rec?'Nuovo record!':'Record '+tf(b)+'.'} ${t>p?'Per l\'oro serve '+tf(p)+'. ':''}Ora puoi atterrare o ricominciare.`}}}
let pt=0,acc=0,fr=16,fc=0,lf=0;
function frame(n){const c0=performance.now();fps+=(1000/Math.max(n-pt,1)-fps)*.05;const dt=Math.min(.05,(n-pt)/1000||0);pt=n;
 pads(dt);keys(dt);
 if(G.go){const l=G.go-n;if(l>0){const c=Math.ceil(l/1000);if(c!==G.cd){G.cd=c;fx('conto')}G.ct=0;if(S.mode!=='hand')I.thr=Math.min(I.thr,.05)}else{if(G.cd){G.cd=0;fx('via');flash(S.mode==='hand'?'Via! Lancia.':'Via! Gas e decolla.')}if(!G.ft)G.ct=-l/1000}}
 const c3=G.go>n?Math.ceil((G.go-n)/1000):G.go&&n-G.go<900?'VIA!':'';if($('cnt').textContent!==String(c3)){$('cnt').textContent=c3;$('cnt').hidden=!c3}
 if(!G.pause){
  if(G.tx&&G.plane&&!G.bound){if(I.thr>.92)G.up=true;if(G.up&&I.thr<.04){G.bound=true;G.up=false;beep(2);flash('Collegati. Da ora i motori sono attivi: attento alle eliche.')}}
  S.lost=!G.tx||!G.bound||Math.hypot(...S.p)>200;
  if(G.arm&&S.mode==='fly'){if(Math.abs(I.rx)>.5){S.stunt={k:'roll',s:Math.sign(I.rx),a:0,t:0};G.arm=false}else if(I.ry<-.5){S.stunt={k:'loop',s:1,a:0,t:0};G.arm=false}}
  acc+=dt;while(acc>=1/240){const h=S.head,q=[...S.p];Sim.step(S,I,1/240);acc-=1/240;if(G.crs>=0)gates(q);if(S.mode==='fly'&&!S.stunt)G.turn+=wrap(S.head-h)}
  if(R3&&S.mode==='fly'){const[px,py,pz]=S.p,y=py-Sim.world.h(px,pz),hit=o=>{S.mode='crash';S.hit={...o,thr:S.pw,al:0,pitch:0,roll:0}};for(const[x,z,r]of R3.trees){const dx=px-x,dz=pz-z,q=y>r*.6?r*.55:.4;if(y<r*2&&dx*dx+dz*dz<q*q){hit({tree:1});break}}for(const[x,z,r,h]of R3.solids)if(y<h&&(px-x)**2+(pz-z)**2<r*r){hit({obj:1});break}
   if(G.crs>=0)for(const[x,z]of R3.cones){const q=.75*(1-y/4.4)+.15;if(y<4.4&&(px-x)**2+(pz-z)**2<q*q){hit({obj:1});break}}}
  if(S.mode==='crash'){S.pw=0;S.stunt=null}
  if((S.mode==='crash'||S.mode==='done')&&!G.over){G.over=true;if(S.mode==='crash'){R3?.debris(S);R3?.shake(.5/(1+Math.hypot(...R3.eye().p.map((v,i)=>v-S.p[i]))*.3));fx(S.hit?.sf==='acqua'?'tonfo':'urto',side());rumble(1,350)}else rumble(.35,160)}
  if(S.mode!==lm0){if(lm0==='fly'&&(S.mode==='ground'||S.mode==='done'))fx('tocco',side());lm0=S.mode}
  if(G.lesson>=0&&G.bound&&G.lesson<LES.length-1&&LES[G.lesson][0]()){G.lesson++;G.turn=0;beep()}}
 if(R3&&G.q==='auto'&&(!G.pause||G.menu)&&!document.hidden){fr=fr*.98+Math.min(n-lf,200)*.02;if(++fc>150&&fr>30&&lvl>0){R3.quality(--lvl);fc=0;fr=16}}lf=n;
 const pl=mates(n);if(R3){R3.setMates(pl,dt);if(G.snd&&Snd.on){const e=R3.eye();Snd.update({...S,pl:G.pl,lx:I.lx},pl.filter(m=>m.on&&m.p&&!m.crash),e,{map:G.map,time:G.time,wind:I.wind,x:e.p[0],y:e.p[1]},dt,G.pause||G.menu)}}
 if(Net.role&&n-snt>45){snt=n;Net.send({p:S.p,q:S.q,v:G.pause?[0,0,0]:S.v,pw:G.pause?0:S.pw,el:S.el,ail:S.ail,lx:I.lx,fl:(S.mode==='fly'||S.mode==='ground'?1:0)|(S.mode==='crash'?2:0)|(G.led?4:0)|(G.smoke?8:0)|(G.menu?0:16),pl:G.pl,gi:G.gi,ft:G.ft})}
 ui();hud();if(R3){R3.draw(S,I,G,dt);near()}cpu+=(performance.now()-c0-cpu)*.05;requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){paus(true);Snd.vol(0)}else if(G.snd)Snd.vol(G.vol)});

/* ---------- volo in compagnia ---------- */
let snt=0,room='';const hist=new Map(),MCOL=['#ff5a1f','#2f9bff','#35c46a','#f2c230'],QK=['Ciao!','Guarda qui!','Bella manovra!','Un\'altra sfida?'];
/* gli altri aerei: posizione di 120 ms fa, ricostruita fra due messaggi, oppure prolungata per poco se ne manca uno */
function mates(n){if(!Net.role&&!hist.size)return[];for(const i of hist.keys())if(!Net.pals.has(i))hist.delete(i);const o=[];
 for(const[i,p]of Net.pals){let h=hist.get(i);if(!h)hist.set(i,h={b:[],s:null});if(p.s&&p.s!==h.s){h.s=p.s;h.b.push({t:p.at,s:p.s});if(h.b.length>24)h.b.shift()}
  const m={id:i,n:p.n,pl:p.s?.pl||'f22',on:false};o.push(m);if(!h.b.length)continue;const t=n-120,L=h.b;let a=L[0],b=null;for(const e of L)if(e.t<=t)a=e;else{b=e;break}
  const s=a.s,z=b?.s;let P,Q;if(z&&a.t<=t&&Math.hypot(...z.p.map((v,j)=>v-s.p[j]))<15){const k=cl((t-a.t)/(b.t-a.t||1),0,1),d=z.q.reduce((x,v,j)=>x+v*s.q[j],0)<0?-1:1;P=s.p.map((v,j)=>v+(z.p[j]-v)*k);Q=s.q.map((v,j)=>v+(z.q[j]*d-v)*k)}else{const k=cl((t-a.t)/1000,0,.25);P=s.p.map((v,j)=>v+s.v[j]*k);Q=s.q}
  const l=Math.hypot(...Q)||1,f=s.fl,V=Math.hypot(...s.v);m.p=P;m.q=Q.map(v=>v/l);m.v=s.v;m.V=V;for(const k of['pw','el','ail','lx'])m[k]=s[k]+((z?z[k]:s[k])-s[k])*.5;const fw=Sim.rot(m.q,[0,0,-1]);m.al=V>1?Math.acos(cl(fw.reduce((x,v,j)=>x+v*s.v[j],0)/V,-1,1)):0;
  m.fly=!!(f&1);m.crash=!!(f&2);m.led=!!(f&4);m.smoke=!!(f&8);m.on=!!(f&16)&&n-p.at<20000;m.gi=s.gi;m.ft=s.ft;if(s.ft>0&&G.go&&n>G.go&&!res.has(i)){res.set(i,s.ft);rank()}}
 return o}
const nameOf=i=>i===Net.me?'Tu':Net.pals.get(i)?.n||'Pilota';
const rank=()=>{const L=[...res].sort((a,b)=>a[1]-b[1]);if(!G.ft){flash(`${nameOf(L[0][0])} ha finito in ${tf(L[0][1])}. Continua!`);return}const w=L[0][0]===Net.me;G.win=(w?'Hai vinto! ':`Ha vinto ${nameOf(L[0][0])}. `)+L.map(([i,t],k)=>`${k+1}. ${nameOf(i)} ${tf(t)}`).join('  ')+(guest()?'':'  Per la rivincita: Menu, poi scegli il percorso.')};
const board=()=>{const b=$('board');b.hidden=!Net.role;if(!Net.role)return;const L=[[Net.me,'Tu',G.gi,G.ft,S.p,S.mode==='crash'],...[...Net.pals].map(([i,p])=>[i,p.n,p.s?.gi||0,p.s?.ft||0,p.s?.fl&16?p.s.p:null,p.s?.fl&2])].sort((a,b)=>a[0]-b[0]),n=G.crs>=0?Sim.COURSES[G.crs].g.length:0,x=$('bl');while(x.children.length>L.length)x.lastChild.remove();
 L.forEach(([i,nn,g,t,p,c],k)=>{let r=x.children[k];if(!r){r=document.createElement('li');r.append(document.createElement('i'),document.createElement('b'),document.createElement('span'));x.append(r)}r.children[0].style.background=MCOL[i%4];r.children[1].textContent=nn;r.children[2].textContent=c?'caduto':G.go?(t?tf(t):g+'/'+n):!p?'nel menu':i===Net.me?'':Math.round(Math.hypot(...p.map((v,j)=>v-S.p[j])))+' m'})};
const nst=(t,bad)=>{const e=$('nS');e.textContent=t;e.hidden=!t;e.classList.toggle('bad',!!bad)};
const nui=()=>{const on=!!Net.role;$('nA').hidden=on;$('nB').hidden=!on;$('nC').textContent=Net.code;if($('nU')&&!on)$('nU').hidden=true;for(const b of document.querySelectorAll('#cM button,#cT button'))b.style.opacity=guest()?.5:1;const x=$('nP');x.textContent='';if(on)for(const[i,n]of[[Net.me,'Tu'],...[...Net.pals].map(([i,p])=>[i,p.n])]){const l=document.createElement('li'),d=document.createElement('i');d.style.background=MCOL[i%4];l.append(d,n);x.append(l)}board()};
const quick2=k=>{if(!Net.role)return;Net.quick(k);flash('Hai scritto: '+QK[k])};
if(Net.on){Object.assign(Net.on,{status:nst,pals:nui,state:()=>{nui();if(Net.role&&G.pause&&!G.menu)paus(false)},join:n=>{flash(n+' è entrato nella stanza.');fx('msg')},left:n=>flash(n+' è uscito.'),quick:(n,k)=>{if(QK[k]&&n){flash(n+': '+QK[k]);fx('msg')}},
  world:w=>{if(!w)return;if(MAPS[w.m])setM(w.m,1);if(TIMES[w.t])setT(w.t,1);I.wind=w.w;$('wind').value=String(w.w)},race:(c,d)=>duel(c,d)});
 const nn=()=>{const v=Net.nm($('nN').value);$('nN').value=v;try{localStorage.setItem('f22nome',v)}catch{}return v};try{$('nN').value=localStorage.getItem('f22nome')||''}catch{}
 $('nH').onclick=()=>Net.host(nn(),wd());$('nJ').onclick=()=>Net.join($('nK').value,nn());$('nX').onclick=()=>{Net.quit('Sei uscito dalla stanza.');history.replaceState(null,'',location.pathname)};$('nK').onkeydown=e=>{if(e.key==='Enter')$('nJ').click()};
 const link=()=>location.origin+location.pathname+'#stanza='+Net.code;$('nL').onclick=async()=>{const u=link();try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title:'Simulatore F22S',text:'Vola con me',url:u});return}}catch{return}let ok=false;try{await navigator.clipboard.writeText(u);ok=true}catch{}
  const f=$('nU');f.hidden=false;f.value=u;if(!ok){f.focus();f.select();try{ok=document.execCommand('copy')}catch{}}nst(ok?'Link copiato: mandalo al tuo amico.':'Copia il link qui sopra e mandalo al tuo amico.')};$('nU').onfocus=()=>$('nU').select();
 $('qk').onchange=()=>{const v=$('qk').value;$('qk').value='';$('qk').blur();if(v!=='')quick2(+v)};setInterval(board,250);
 const inv=()=>{const m=/stanza=([A-Za-z0-9]{5})/.exec(location.hash);if(m&&Net.role!=='host'){$('nK').value=m[1].toUpperCase();nst('Sei stato invitato nella stanza '+m[1].toUpperCase()+'. Scrivi il tuo nome e premi Entra.');menu();$('nB').parentNode.scrollIntoView();$('nN').focus({preventScroll:true})}};addEventListener('hashchange',inv);inv();nui()}
requestAnimationFrame(frame);
}
