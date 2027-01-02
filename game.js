/* Il gioco: ciclo principale, comandi, menu, mappe, armi e volo in compagnia.
   La fisica sta in sim.js, il disegno in scene.js, le preferenze in store.js, i testi in i18n.js. */
{
const $=i=>document.getElementById(i),cl=Sim.cl,t=I18n.t;
/* costruisce elementi senza mai passare per innerHTML */
const el=(tag,p,...kids)=>{const e=document.createElement(tag);if(p)for(const k in p){if(k==='class')e.className=p[k];else if(k==='data')Object.assign(e.dataset,p[k]);else e.setAttribute(k,p[k])}e.append(...kids);return e};
const I={thr:0,lx:0,rx:0,ry:0,g6:true,tp:0,tr:0,tm:0,bp:0,br:0,wind:Store.get('wind'),easy:Store.get('easy')};
const G={tx:true,plane:true,bound:true,up:false,led:true,arm:false,cam:Store.get('view'),pause:true,lesson:-1,turn:0,over:false,test:false,title:true,menu:2,
 pl:Store.get('plane'),time:Store.get('time'),gnd:Store.get('runway'),q:Store.get('quality'),nb:Store.get('clouds'),smoke:Store.get('smoke'),score:Store.get('score'),guns:true,arms:2,rl:2,bmp:true,cap:6,rn:-1,snd:Store.get('sound'),vol:Store.get('volume'),ev:Store.get('engine'),
 cd:Store.get('chaseD'),ce:Store.get('chaseH'),cy:0,mz:Store.get('mapZoom'),ko:0,dth:0,mn:0,ox:0,ov:0,crook:false,fd:null};
[I.tp,I.tr,I.tm]=Store.get('trims');
/* partita a tempo in corso nella stanza (match.js). ph è la fase di questo fotogramma, fr i conti del volo libero messi da parte */
let MT=Match.fresh();const mt={ph:'',fr:null,sh:0,cd:-1,tk:-1};
/* compagni di squadra: niente danni, niente aggancio. Fuori da una partita non ci sono squadre */
const team=i=>MT.s&&MT.f?MT.T[i]??-1:-1,same=(a,b)=>a!==b&&team(a)>=0&&team(a)===team(b),ally=i=>same(Net.me,i),col=i=>team(i)>=0?Match.TEAM[team(i)]:Match.PAL[i%6];
/* prima del via, a tempo scaduto e durante il risultato le armi tacciono e non si può essere colpiti */
const hold0=()=>mt.ph!==''&&mt.ph!=='on';
let S=Sim.fresh();
let gpOn=false,ps=true;const touchy=Store.touch;$('app').classList.toggle('touch',touchy);
/* la stessa istruzione, detta per la tastiera, il controller o lo schermo */
const by=(kb,pad,tc)=>gpOn?pad:touchy||typeof gpo==='string'?tc:kb;
const hold=a=>by(t('how.hold',{k:kn(a)}),t('how.hold',{k:pn(a)}),''),HOW={thr:()=>by(t('how.hold',{k:kn('up')}),BP.up==null?t('how.lu'):t('how.hold',{k:pn('up')}),t('how.lu')),cut:()=>by(t('how.hold',{k:kn('dn')}),BP.dn==null?t('how.ld'):t('how.hold',{k:pn('dn')}),t('how.ld')),pull:()=>by(t('how.tap',{k:kn('pu')}),t('how.rd'),t('how.rd')),push:()=>by(t('how.tap',{k:kn('pd')}),t('how.ru'),t('how.ru')),l:()=>by(t('how.tap',{k:kn('rl')}),t('how.rl'),t('how.rl')),r:()=>by(t('how.tap',{k:kn('rr')}),t('how.rr'),t('how.rr')),go:()=>by(t('how.press',{k:kn('go')}),t('how.press',{k:pn('go')}),t('how.go')),off:()=>by(t('how.press',{k:kn('go')}),t('how.press',{k:pn('go')}),t('how.off')),cam:()=>by(t('how.pressC',{k:kn('cam')}),t('how.pressC',{k:pn('cam')}),t('how.menu'))};

/* ---------- scena ---------- */
let R3=null;
try{if(window.THREE){R3=makeScene($('gl'),$('view'),$('pip'));R3.clouds(+Store.get('clouds'));R3.distance(+Store.get('dist'))}}catch(e){console.error('3D',e)}
if(!R3){$('no3d').hidden=false;$('load').hidden=true}
const pre=()=>S.mode==='hand'||S.mode==='ground'&&!S.flown;

/* ---------- messaggi brevi ---------- */
let ft=0,fm='';const flash=m=>{fm=m;ft=performance.now()+3500};

/* ---------- suono: parte al primo clic o tasto, come chiedono i browser ---------- */
const dec=v=>v.toLocaleString(I18n.lang,{maximumFractionDigits:2}),fx=(k,x,d,r)=>G.snd&&Snd.fx(k,x,d,r),beep=(n=1)=>fx(n>1?'bip2':'bip');
const press=(id,v)=>$(id).setAttribute('aria-pressed',!!v);
const setS=(v,sv)=>{G.snd=v;press('snd',v);if(v&&sv)Snd.init();Snd.vol(v?G.vol:0);if(sv)Store.set('sound',v)};
$('snd').onclick=()=>setS(!G.snd,1);$('vol').oninput=()=>{G.vol=$('vol').value/100;if(!G.snd)setS(true,1);Snd.vol(G.vol);Store.set('volume',G.vol)};$('ev').oninput=()=>{G.ev=$('ev').value/100;Snd.engines(G.ev);Store.set('engine',G.ev)};
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{if(G.snd&&Snd.init()){Snd.vol(G.vol);Snd.engines(G.ev)}},{capture:true});
/* da che lato dello schermo arriva un suono */
const side=(p=S.p)=>{try{return R3.project(p).x*.7}catch{return 0}},camD=p=>{try{const e=R3.eye().p;return Math.hypot(e[0]-p[0],e[1]-p[1],e[2]-p[2])}catch{return 0}};

/* ---------- registrazione: in volo solo numeri (replay.js), il video nasce dopo ---------- */
const mmss=v=>{const q=Math.max(0,Math.floor(v+1e-6));return Math.floor(q/60)+':'+String(q%60).padStart(2,'0')};
const mm2=v=>mmss(v).padStart(5,'0');let recT=-1;
/* due registrazioni, mai insieme: il volo (solo numeri, poi il drone) e lo schermo (quello che si vede). SCR.on: 1 si prepara, 2 registra */
const SCR={on:0,id:0,t:0,max:0,r:null,B:null,nm:'',say:''},recNow=()=>Replay.on?'d':SCR.on?'s':'';
const recUI=()=>{const k=recNow();$('rec').hidden=!k;$('app').classList.toggle('recs',!!k);if(k)tx($('recK'),t('rec.k.'+k));
 for(const[q,a,b]of[['d','reg','hRd'],['s','sreg','hRs']]){$(a+'B').textContent=t(k===q?'set.rec.s':'set.rec.b');$(b).textContent=t((k===q?'home.stop.':'home.rec.')+q);$(b).classList.toggle('on',k===q);$(a).disabled=$(b).disabled=!!k&&k!==q}
 $('zN').textContent=SCR.say;$('zN').hidden=!SCR.say;$('zA').hidden=!SCR.B;const h=!Replay.has;$('hRep').hidden=$('rpO').hidden=h;if(!h)$('hRepV').textContent=$('rpOB').textContent=mmss(Math.round(Replay.dur()))};
const recTick=v=>{const q=Math.floor(v);if(q!==recT){recT=q;tx($('recT'),mm2(q))}},recGo=()=>{recT=-1;recTick(0);recUI();beep()};
const recEnd=full=>{Replay.stop();recUI();beep();flash(Replay.has?t(full?'rec.full':'rec.done',{d:mmss(Math.round(Replay.dur()))}):t('rec.short'))};
const recOut=()=>{if(open()){if(G.title)play();else closeMenu()}};
const recDrone=()=>{if(RP.on||!R3)return;if(Replay.on)return recEnd();if(SCR.on)return;recOut();Replay.start(+Store.get('vmax'));recGo();flash(t('rec.on',{d:mmss(+Store.get('vmax'))}))};
/* schermo: R3 passa l'immagine appena disegnata, senza HUD né menu. In pausa il tempo del video si ferma */
const recScreen=async()=>{if(RP.on||!R3)return;if(SCR.on)return scrEnd();if(Replay.on)return;const id=++SCR.id;recOut();SCR.on=1;SCR.t=0;SCR.max=+Store.get('smax');SCR.B=null;SCR.say='';recGo();let r=null;
 try{const q=vSize('s'),k=await Video.kind(q.w,q.h,q.f||hz(),q.b,true);if(k){SCR.ext=k.ext;r=await Video.screen(k,{w:q.w,h:q.h,fps:q.f,bits:q.b,reset:R3.reset})}}catch(e){console.error('video',e)}
 if(SCR.id!==id||SCR.on!==1){r?.stop();return}if(!r){SCR.on=0;recUI();scrSay('rp.x.no');return}
 SCR.r=r;SCR.on=2;flash(t('scr.on',{d:mmss(SCR.max)}))};
const scrSay=(k,v)=>{SCR.say=t(k,v);flash(SCR.say);recUI()},grab=c=>SCR.r?.grab(c,SCR.t);
/* si può fermare dal controller o da sola alla durata massima: nessun clic, quindi niente finestre di salvataggio. Il file resta qui finché non se ne registra un altro */
const scrEnd=async full=>{const r=SCR.r,on=SCR.on,d=SCR.t,id=SCR.id,nm=vName()+'.'+SCR.ext;if(!on)return;SCR.on=0;SCR.r=null;if(R3)R3.after=null;recUI();beep();if(on<2){scrSay('scr.short');return}r.hold(false);flash(t(full?'scr.full':'scr.wait'));
 try{const v=await r.stop();if(!v){if(SCR.id===id)scrSay(r.err?'scr.err':'scr.short');return}const w=await Video.save(v.blob,nm,Store.get('ssave'));if(SCR.id!==id)return;SCR.B=v.blob;SCR.nm=nm;scrSay(w.where==='dir'?'scr.dir':'scr.down',{d:w.label||'',t:mmss(Math.round(d)),s:dec(Math.round(v.size/1e5)/10)})}
 catch(e){console.error('video',e);if(SCR.id===id)scrSay('scr.err')}};
/* a ogni immagine del gioco, prima del disegno */
const scrTick=raw=>{if(SCR.on!==2)return;const go=!open()&&!G.pause&&raw>0&&raw<1000;SCR.r.hold(!go);R3.after=go?grab:null;if(SCR.r.err){scrEnd();return}if(!go)return;SCR.t+=raw/1000;if(SCR.t>=SCR.max)scrEnd(1);else recTick(SCR.t)};
/* Create e F9: se si registra si ferma, altrimenti si sceglie cosa. La scelta dura 4 secondi; RQ.e sono i tasti del controller presi dalla scelta, che non valgono per altro finché non si lasciano */
const RQ={on:false,tm:0,e:new Set()},rq=v=>{clearTimeout(RQ.tm);RQ.on=v;$('rq').hidden=!v;if(!v)return;tx($('rqA'),gpOn?pname(0):'1');tx($('rqB'),gpOn?pname(2):'2');RQ.tm=setTimeout(()=>rq(false),4000)},rqGo=k=>{rq(false);k==='s'?recScreen():recDrone()};
const recStop=()=>Replay.on?recEnd():scrEnd(),record=()=>{if(RP.on||!R3)return;if(recNow())recStop();else{rq(!RQ.on);beep()}};
const rqPad=b=>{for(const i of RQ.e)if(!(b[i]>.5))RQ.e.delete(i);if(!RQ.on)return;for(const[i,k]of[[0,'s'],[2,'d']])if(b[i]>.5&&!pb[i]){RQ.e.add(i);pb[i]=true;rqGo(k);return}};
$('reg').onclick=$('hRd').onclick=$('rqD').onclick=()=>{rq(false);recDrone()};$('hRs').onclick=$('rqS').onclick=()=>{rq(false);recScreen()};$('rec').onclick=()=>{if(recNow())recStop()};
$('sreg').onclick=async()=>{/* qui c'è un clic: se la cartella chiede conferma lo fa adesso, non in volo */if(!SCR.on&&Store.get('ssave')==='dir'&&Video.folder.name)await Video.folder.grant();recScreen()};
$('zA').onclick=async()=>{if(!SCR.B)return;try{const w=await Video.saveAs(SCR.B,SCR.nm);if(w){SCR.say=t('scr.again',{f:w.name});recUI()}}catch(e){console.error('video',e);SCR.say=t('scr.err');recUI()}};
/* colpi, scintille, scoppi e rottami passano tutti da qui: durante la registrazione se ne prende nota */
if(R3){const{spark,blast,debris}=R3;R3.spark=(p,k)=>{if(Replay.on)Replay.ev(Replay.SPARK,p,null,Math.max(0,Replay.KIND.indexOf(k)));spark(p,k)};R3.blast=p=>{if(Replay.on)Replay.ev(Replay.BLAST,p);blast(p)};R3.debris=S=>{if(Replay.on)Replay.ev(Replay.WRECK,S.p,S.v,S.hit?.shot||S.hit?.boom?1:0,S.hit?.sf==='acqua'?1:0);debris(S)}}

/* ---------- telecomando sullo schermo ---------- */
const kb={},touch={L:0,R:0},trims=[...document.querySelectorAll('[data-t]')].map(d=>({k:d.dataset.t,o:d.querySelector('output'),b:d.querySelectorAll('button')})),kL=$('pL').firstElementChild,kR=$('pR').firstElementChild;let uL='',uR='',uG='';
const knob=(k,x,y)=>{k.style.transform=`translate(${(x*97).toFixed(1)}%,${(-y*97).toFixed(1)}%)`};
const ui=()=>{if(!G.tp)return;let v=I.lx.toFixed(2)+I.thr.toFixed(2);if(v!==uL){uL=v;knob(kL,I.lx,I.thr*2-1);$('gz').textContent=Math.round(I.thr*100)+'%'}v=I.rx.toFixed(2)+I.ry.toFixed(2);if(v!==uR){uR=v;knob(kR,I.rx,I.ry)}};
const trimUI=()=>{for(const{k,o}of trims){const v=I[k];o.textContent=t('trim.'+k)+'\n'+(v?(k==='tp'?(v>0?'↑':'↓'):(v>0?'→':'←'))+Math.abs(v):'0')}};
for(const id of['L','R']){const e=$('p'+id);let on=null;
 const mv=v=>{const r=e.getBoundingClientRect(),x=cl((v.clientX-r.left-r.width/2)/(r.width*.33),-1,1),y=cl(-(v.clientY-r.top-r.height/2)/(r.height*.33),-1,1);
  if(id==='L'){I.lx=Math.abs(x)<.25?0:x;I.thr=(y+1)/2;if(I.thr<.03)I.thr=0}else{I.rx=x;I.ry=y}};
 e.onpointerdown=v=>{if(on!==null)return;on=v.pointerId;touch[id]=1;e.setPointerCapture(on);mv(v);v.preventDefault()};
 e.onpointermove=v=>v.pointerId===on&&mv(v);
 e.onpointerup=e.onpointercancel=e.onlostpointercapture=v=>{if(v.pointerId!==on)return;on=null;touch[id]=0;if(id==='L')I.lx=0;else I.rx=I.ry=0}}
const setTrim=()=>{Store.set('trims',[I.tp,I.tr,I.tm]);trimUI()},trim=(k,d)=>{I[k]=cl(I[k]+d,-6,6);beep();setTrim()};
for(const{k,b}of trims){b[0].onclick=()=>trim(k,-1);b[1].onclick=()=>trim(k,1)}
const setMode=g=>{I.g6=g;$('mode').textContent=g?'6G':'3D';$('mode').title=t(g?'tx.6g':'tx.3d');press('mode',!g)};$('mode').onclick=()=>FN.mode();
const arm=()=>{if(!G.tx||!G.bound||S.stunt)return;G.arm=!G.arm;if(G.arm)beep(2)};$('act').onclick=arm;$('trb').onclick=()=>press('trb',$('app').classList.toggle('trims'));
const led=()=>{G.led=!G.led;press('led',G.led)};$('led').onclick=led;
const power=v=>{G.tx=v;press('pw',v);if(!v&&pre())G.bound=false};
$('pw').onclick=()=>{if(!G.tx&&!G.plane){flash(t('msg.planefirst'));return}power(!G.tx);G.up=false};
const panel=v=>{G.tp=v;$('app').classList.toggle('notx',!v);press('txb',v);uL=uR=''};$('txb').onclick=()=>{Store.set('sticks',!Store.get('sticks'));panel(touchy||Store.get('sticks'));press('txb',Store.get('sticks'))};

/* ---------- visuali ---------- */
const seg=(id,v)=>{for(const b of $(id).children)b.setAttribute('aria-pressed',b.dataset.v===String(v))};
const setCam=v=>{G.cam=v;seg('cC',v)},camb=()=>{setCam((G.cam+1)%3);Store.set('view',G.cam);flash(t('msg.view',{v:t(`cam.${G.cam}.f`)}))};
/* telecamera che insegue: distanza, altezza e giro si regolano con mouse, dita, tasti o cursori */
const camUI=()=>{$('cdR').value=Math.round(Math.log(G.cd/.6)/Math.log(10)*100);$('ceR').value=Math.round((G.ce+.1)/1.3*100)},camSv=()=>{Store.set('chaseD',G.cd);Store.set('chaseH',G.ce);camUI()},zoom=k=>{G.cd=cl(G.cd*k,.6,6);camSv()},camReset=()=>{G.cd=Store.def('chaseD');G.ce=Store.def('chaseH');G.cy=0;camSv()};
$('cdR').oninput=()=>{G.cd=cl(.6*Math.pow(10,$('cdR').value/100),.6,6);Store.set('chaseD',G.cd)};$('ceR').oninput=()=>{G.ce=cl($('ceR').value/100*1.3-.1,-.1,1.2);Store.set('chaseH',G.ce)};$('cz').onclick=camReset;
{const e=$('gl'),P=new Map();let pd=0;e.style.touchAction='none';e.addEventListener('pointerdown',v=>{if(v.button)return;P.set(v.pointerId,[v.clientX,v.clientY]);try{e.setPointerCapture(v.pointerId)}catch{}pd=0});
 e.addEventListener('pointermove',v=>{const p=P.get(v.pointerId);if(!p)return;const dx=v.clientX-p[0],dy=v.clientY-p[1];p[0]=v.clientX;p[1]=v.clientY;if(P.size>1){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)RP.on?RP.z+=Math.log(pd/Math.max(d,1)):zoom(pd/Math.max(d,1));pd=d;return}if(RP.on){/* il mondo segue il dito, come su una mappa */const k=Replay.Dr.f*.01745/innerHeight;RP.a+=dx*k;RP.b+=dy*k;return}if(G.cam===1){G.drag=true;G.cy=wrap(G.cy-dx*.006);G.ce=cl(G.ce+dy*.005,-.1,1.2)}});
 e.addEventListener('click',()=>{/* senza tastiera non c'è H: un tocco riporta la barra */if(RP.on&&touchy&&G.nohud)hudOff(false)});const up=v=>{if(P.delete(v.pointerId)&&!P.size){G.drag=false;if(!RP.on)camSv()}pd=0};for(const k of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(k,up);
 e.addEventListener('wheel',v=>{v.preventDefault();if(RP.on)RP.z+=cl(v.deltaY,-120,120)*.0013;else if(G.cam===1)zoom(Math.exp(cl(v.deltaY,-120,120)*.0016))},{passive:false});e.addEventListener('dblclick',()=>{if(G.cam===1&&!RP.on){G.cy=0;G.ce=Store.def('chaseH');camSv()}})}

/* ---------- scelte del mondo e dell'aereo ---------- */
const guest=()=>Net.role==='guest',only=()=>{const m=t('mp.only');flash(m);nst(m);if(open())show('friends')};
/* regole della stanza: arms 0 nessuna arma, 1 mitragliatrici, 2 anche missili; rl partenza 0 a mano, 1 dalla pista, 2 ognuno sceglie; bmp urti in volo; cap piloti; rn nuvole */
const wd=()=>({t:G.time,w:I.wind,e:I.easy?1:0,g:G.arms,n:G.rn<0?+G.nb:G.rn,l:G.rl,c:G.cap,b:G.bmp?1:0}),tell=()=>Net.role==='host'&&Net.world(wd());
const keepW=(k,v,f)=>{if(!f)Store.set(k,v)};
const setW=(v,f)=>{if(guest()&&!f)return only();I.wind=+v;seg('cW',v);keepW('wind',I.wind,f);if(!f)tell()};
const setE=(v,f)=>{if(guest()&&!f)return only();if(!f&&stuck())return;const c=I.easy!==!!+v;I.easy=!!+v;seg('cE',I.easy?1:0);$('eE').textContent=t(`model.${I.easy?1:0}.d`);keepW('easy',I.easy,f);if(!f)tell();if(c&&(staged||!open()))restart()};
const setArms=v=>{if(v===G.arms)return;G.arms=v;G.guns=v>0;MS.fr=1;MS.n=mMax()};
/* da dove si parte: in stanza può deciderlo chi ospita */
const onRw=()=>Net.role&&G.rl<2?!!G.rl&&!!Sim.PL[G.pl].gear:G.gnd;
/* applica mondo e regole di una stanza senza toccare le preferenze salvate */
const applyW=w=>{const c=w.t!==G.time,r0=onRw();setW(w.w,1);setE(w.e,1);setArms(w.g);G.rl=w.l;G.bmp=!!w.b;G.cap=w.c;if(w.n!==G.rn){G.rn=w.n;setN(w.n)}if(c){G.time=w.t;mark();world()}else if(onRw()!==r0&&pre())restart();gear();roomUI()};
/* le stesse voci servono prima di creare la stanza (si preparano soltanto) e dopo, quando chi ospita le cambia al volo */
let RO=Store.get('room');const ROK=['t','w','n','e','g','l','b','c'],roomW=()=>Net.role?wd():RO||(RO={t:G.time,w:I.wind,e:I.easy?1:0,g:Store.get('guns')?2:0,n:+G.nb,l:2,c:6,b:1}),
 roomUI=()=>{if(!$('nO'))return;const w=roomW();for(const k of ROK){seg('r_'+k,w[k]);for(const b of $('r_'+k).children)b.style.opacity=guest()?.5:1}const on=!!Net.role;$('nOt').textContent=t(on?'mp.rules':'mp.start');$('nOd').textContent=t(on?guest()?'mp.only':'mp.rules.d':'mp.start.d')},
 setR=(k,v)=>{if(guest())return only();const w={...roomW(),[k]:k==='t'?v:+v};if(Net.role){if(k==='t'&&stuck())return;applyW(w);tell()}else RO=w;Store.set('room',w);roomUI()};
const setT=(v,f)=>{if(G.time===v)return;if(guest()&&!f)return only();if(!f&&stuck())return;G.time=v;keepW('time',v,f);mark();world();tell()};
const gear=()=>{const g=!!Sim.PL[G.pl].gear;seg('cF',onRw()&&g?1:0);if($('cF').lastElementChild)$('cF').lastElementChild.disabled=!g;$('noG').hidden=g},setG=v=>{if(Net.role&&G.rl<2)return only();if(!open()&&stuck())return;G.gnd=!!v&&!!Sim.PL[G.pl].gear;Store.set('runway',G.gnd);gear();if(staged&&!fight()||!open())restart()};
const setP=v=>{if(!Sim.PL[v]||v===G.pl||stuck())return;const m0=mMax();if(MS.n!==Math.floor(MS.fr*m0+1e-6))MS.fr=m0?MS.n/m0:1;G.pl=v;Sim.setPlane(v);R3?.setPlane(v);Hud.plane(Sim.PL[v]);if(!Sim.PL[v].gear)G.gnd=false;Store.set('plane',v);/* in stanza cambiare aereo conserva la quota di missili rimasti, per difetto: a pieno carico si resta pieni, a metà non si ricarica */if(!Net.role)MS.fr=1;MS.n=Math.floor(MS.fr*mMax()+1e-6);mark();restart()};
const crook=v=>{G.crook=v;press('crook',v);Store.set('crook',v);const r=()=>(Math.random()<.5?-1:1)*(2+Math.floor(Math.random()*3))*.035;I.br=v?r():0;I.bp=v?r()*.7:0};$('crook').onclick=()=>crook(!G.crook);
/* stick del controller: quanto rispondono al centro e quanta zona morta. A fondo corsa si arriva sempre */
for(const[i,k,a,b]of[['snR','sensR',.4,1.8],['snL','sensL',.4,1.8],['snD','dead',.04,.3]]){const e=$(i);e.value=Math.round((Store.get(k)-a)/(b-a)*100);e.oninput=()=>Store.set(k,a+(b-a)*e.value/100)}
$('trim0').onclick=()=>{I.tp=I.tr=I.tm=0;setTrim();$('trim0').lastElementChild.textContent='✓';setTimeout(()=>{$('trim0').lastElementChild.textContent=t('set.reset')},1200)};
$('smk').onclick=()=>{G.smoke=!G.smoke;press('smk',G.smoke);Store.set('smoke',G.smoke)};
$('sco').onclick=()=>{G.score=!G.score;press('sco',G.score);if(!G.score)SC.ls.splice(0).forEach(l=>l.e.remove());Store.set('score',G.score)};
$('vib').onclick=()=>{const v=!Store.get('rumble');Store.set('rumble',v);press('vib',v);if(v)rumble(.5,.5,180,3)};
/* modalità video: via tutto quello che sta sopra l'immagine. Da tastiera un avviso di un secondo e mezzo, dal menu niente */
const hudOff=(v,key)=>{Store.set('nohud',v);press('nhd',v);$('app').classList.toggle('nohud',G.nohud=v);const e=$('hudN');clearTimeout(e.tm);e.hidden=!(v&&key);if(v&&key){e.textContent=t('msg.nohud',{k:kn('hud')});e.tm=setTimeout(()=>{e.hidden=true},1500)}};$('nhd').onclick=()=>hudOff(!Store.get('nohud'));
/* DualSense: il riquadro compare solo dove il browser lo sa collegare */
const dsUI=()=>{$('dsB').hidden=!DSense.ok;$('dsB').lastElementChild.textContent=t(DSense.on?'ctl.ds.off':'ctl.ds.b');const e=$('dsS');e.textContent=t(!DSense.ok?'ctl.ds.no':DSense.on?DSense.bt?'ctl.ds.bt':'ctl.ds.usb':dsUI.m||'ctl.ds.d')};DSense.watch(()=>{dsUI.m='';dsUI()});$('dsB').onclick=async()=>{if(DSense.on)return DSense.bye();const r=await DSense.ask();dsUI.m=r==='err'?'ctl.ds.err':'';dsUI()};DSense.back();
const hintOn=v=>{Store.set('hints',v);press('hin',v)};$('hin').onclick=()=>hintOn(!Store.get('hints'));$('sta').onclick=()=>{const v=!Store.get('stats');Store.set('stats',v);press('sta',v);$('app').classList.toggle('st',v)};$('hintX').onclick=()=>hintOn(false);
/* ora, vento e modalità di partenza: solo quelle, il resto delle preferenze non si tocca */
$('quick').onclick=()=>{if(guest())return only();if(stuck())return;G.lesson=-1;if(G.crook)crook(false);setW(Store.def('wind'));setE(Store.def('easy')?1:0);G.gnd=Store.def('runway');Store.set('runway',G.gnd);gear();const h=Store.def('time'),c=h!==G.time;G.time=Store.set('time',h);mark();if(c)world();else restart();tell();const e=$('quickS');e.textContent=t('set.quick.ok');e.hidden=false;clearTimeout(e.tm);e.tm=setTimeout(()=>{e.hidden=true},4000)};
/* frequenza dello schermo, dal ritmo migliore visto finora: 60 Hz se non si vede di meglio */
let hzT=16.67;const RB=new Float32Array(48);let rbN=0;const seeHz=ms=>{if(ms<4||ms>60)return;RB[rbN++]=ms;if(rbN<48)return;rbN=0;RB.sort();const m=RB[12];/* un quarto delle immagini arriva con questo ritmo: è quello dello schermo */if(m<hzT-.8)hzT=Math.max(m,6.9)};
/* gradini di qualità: [livello, pixel al massimo]. In automatico si scende appena le immagini rallentano e si risale solo se c'è margine */
/* quantità di nuvole: si applica subito */
/* distanza di rendering: cambia subito, senza ricaricare la mappa */
const setDs=v=>{seg('cD',String(v));rdA()};
const setN=v=>{G.nb=String(v);seg('cN',G.nb);R3?.clouds(+v)};
const TIER=[[0,.6e6],[0,1e6],[1,.8e6],[1,1.3e6],[2,1.6e6],[2,2.3e6],[2,3.1e6]];let tier=Store.get('tier2'),cap=6,wn=0,wt=0,bad=0,good=0,was=0,calm=0;
/* la distanza scelta; con la qualità Auto scende da sola insieme al resto quando il computer non ce la fa */
const rdA=()=>R3?.distance(Math.min(+Store.get('dist'),G.q==='auto'?[0,1,1,2,3,3,3][tier]:3));
const setT2=v=>{tier=cl(v,0,6);R3?.quality(...TIER[tier]);rdA();bad=good=wn=wt=0;Store.set('tier2',tier)},setQ=v=>{G.q=String(v);seg('cQ',G.q);rdA();if(G.q==='auto'){cap=6;setT2(tier)}else if(G.q==='lite')R3?.quality(0,.8e6,true);else R3?.quality(+v,[.9e6,1.4e6,3.1e6][+v])};
/* una finestra ogni 45 immagini; se scendere non aiuta, il limite non è la scheda video e si torna indietro */
let slow=60;const pace=ms=>{seeHz(ms);if(ms>120){wn=wt=0;calm=Math.max(calm,1);return}wn++;wt+=ms;if(wn<45&&(wt<1500||wn<4))return;const a=wt/wn;wn=wt=0;if(calm>0){calm--;return}
 /* schermi veloci: si rinuncia a un po' di risoluzione per i 90-120 fotogrammi, mai ai dettagli (gradino 4) */
 const lag=a>18.6,fast=!lag&&hzT<15&&a>hzT*1.18,low=lag?0:4;
 if(was){if(a<was.a*.94||!lag&&!fast)was=0;else if(tier<=low){/* sceso fin qui senza guadagno: il limite non è la scheda video. Si torna su e si riprova sempre più di rado */setT2(was.t);cap=was.t;was=0;calm=slow;slow=Math.min(960,slow*2);return}}
 if(lag||fast&&tier>4){good=0;if((was||++bad>1)&&tier>low){const q=tier;was=was||{a,t:q};cap=Math.max(low,1,tier-1);setT2(Math.max(low,tier-(a>26?2:1)));calm=1}}
 else{bad=0;if(a<(tier>3?Math.min(17.3,hzT*1.06):17.3)&&++good>(S.mode!=='fly'||G.pause||G.menu?14:34)&&tier<cap){setT2(tier+1);calm=1}}};
let fsx=false;$('full').onclick=()=>{const d=document;if(d.fullscreenElement){fsx=true;d.exitFullscreen()}else d.documentElement.requestFullscreen?.().then(()=>navigator.keyboard?.lock?.(['Escape'])).catch(()=>{})};
/* dove il browser tiene Esc per sé, uscire dallo schermo intero apre anche il menu */
document.addEventListener('fullscreenchange',()=>{const f=!!document.fullscreenElement;press('full',f);if(!f&&!fsx&&!open()&&!RP.on)openMenu();fsx=false});
[0,1,2,3].forEach(i=>{const e=$('inv'+i);e.checked=Store.get('invert')[i];e.onchange=()=>{const a=Store.get('invert');a[i]=e.checked;Store.set('invert',a)}});$('dir').checked=Store.get('throttleStays');$('dir').onchange=()=>Store.set('throttleStays',$('dir').checked);

/* elenchi di scelte: [valore, testo, descrizione] */
const chips=(id,L,f)=>{const c=$(id),cur=[...c.children].find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.v;c.replaceChildren(...L.map(([v,n,d])=>{const b=el('button',{data:{v}},el('b',null,n));if(d)b.append(el('span',null,d));return b}));c.onclick=e=>{const b=e.target.closest('button');if(b)f(b.dataset.v)};if(cur!==undefined)seg(id,cur)};
const FLEET=['f22','tr','cs','cb','ex','mu','ac','al','av'];
const mark=()=>{seg('cP',G.pl);seg('cT',G.time);gear();const p=Sim.PL[G.pl];$('bV').style.width=p.v*100+'%';$('bG').style.width=p.g*100+'%';$('bF').style.width=p.f*100+'%';$('plD').textContent=t(`pl.${G.pl}.d`);{const[nb,dm,rt,,mg,rl]=p.gun,W=(i,v)=>{$(i).style.width=cl(v,4,100)+'%'};$('plW').textContent=t(`pl.${G.pl}.w`);W('wBD',Math.sqrt(dm/13)*100);W('wBC',nb*rt/34*100);W('wBL',(1.6-p.mis[1])/1.05*100);$('wA').textContent=dec(mg)+' s';$('wR').textContent=dec(rl)+' s';$('wM').textContent=p.mis[0];$('wL').textContent=dec(p.mis[1])+' s'}$('plB').textContent=(p.b*100).toFixed(0)+' cm';$('plM').textContent=(p.m*1000).toFixed(0)+' g';
 $('hPlaneV').textContent=t('pl.'+G.pl);$('hWorldV').textContent=t('time.'+G.time)+', '+t('world.wind').toLowerCase()+' '+t('wind.'+I.wind).toLowerCase()};
/* tutto ciò che contiene testo generato: si rifà quando cambia la lingua */
const roomChips=()=>{if(!$('nO'))return;const L={t:Object.keys(TIMES).map(k=>[k,t('time.'+k)]),w:['0','2','4','6.5'].map(k=>[k,t('wind.'+k)]),n:[0,1,2,3].map(k=>[k,t('cl.'+k)]),e:[0,1].map(k=>[k,t('model.'+k)]),g:[0,1,2].map(k=>[k,t('arms.'+k)]),l:[2,0,1].map(k=>[k,t('start.'+k)]),b:[1,0].map(k=>[k,t('on.'+k)]),c:[2,3,4,5,6].map(k=>[k,String(k)])};for(const k of ROK)chips('r_'+k,L[k],v=>setR(k,v));roomUI();mtChips()};
function texts(){chips('cP',FLEET.map(k=>[k,t('pl.'+k)]),setP);chips('cT',Object.keys(TIMES).map(k=>[k,t('time.'+k)]),v=>setT(v));chips('cW',['0','2','4','6.5'].map(k=>[k,t('wind.'+k)]),v=>setW(v));chips('cF',[[0,t('start.0')],[1,t('start.1')]],v=>setG(+v));chips('cE',[[0,t('model.0')],[1,t('model.1')]],v=>setE(v));chips('cC',[0,1,2].map(k=>[k,t('cam.'+k)]),v=>{setCam(+v);Store.set('view',+v)});chips('cN',['0','1','2','3'].map(k=>[k,t('cl.'+k)]),v=>{setN(v);Store.set('clouds',v)});chips('cD',['0','1','2','3'].map(k=>[k,t('ds.'+k)]),v=>{Store.set('dist',v);setDs(v)});chips('cQ',['auto','lite','0','1','2'].map(k=>[k,t('q.'+k)]),v=>{setQ(v);Store.set('quality',v)});
 for(const id of['cL','hLang']){chips(id,Object.entries(I18n.langs),v=>{Store.set('lang',v);I18n.set(v)});seg(id,I18n.lang)}
 seg('cW',I.wind);seg('cE',I.easy?1:0);$('eE').textContent=t(`model.${I.easy?1:0}.d`);seg('cC',G.cam);seg('cQ',G.q);seg('cN',G.nb);seg('cD',Store.get('dist'));vidUI();setMode(I.g6);trimUI();roomChips();mark();keyUI();dsUI();label();nui();mtRes();Hud.paint();R3?.textUI();lm='';kh='';nst.redo?.()}
/* numeri grandi con lo spazio fra le migliaia */
const fmt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'\u202f');let tipN=Math.floor(Math.random()*8);

/* ---------- titolo, pausa e pannelli ---------- */
const TABS=['sim','controls','view','graphics','video','audio','general'],HEAD={result:'mt.over',plane:'plane.title',world:'world.title',friends:'mp.title',settings:'set.title'};let scr='home',tab='sim',staged=true;
const open=()=>scr!==null,paus=v=>{G.pause=v};
/* il volo in corso si ferma e basta; prima del lancio si vede l'aereo da vicino; nel titolo si gira sopra la mappa */
const label=()=>{staged=G.title||pre()||G.over;G.menu=!open()?0:scr==='plane'?1:G.title?2:staged?1:0;$('hSt').textContent=G.title?'':t('home.paused');$('hTag').hidden=!G.title;$('hPlay').textContent=t(G.title?'home.play':G.over?'home.again':staged?'plane.fly':'home.resume');if(!G.title&&staged&&!G.over)$('hPlay').textContent=t('home.play');$('hRe').hidden=G.title||staged;$('hRec').hidden=G.title;$('hTitle').hidden=G.title;$('hInf').hidden=G.title;if(!G.title)$('hInf').replaceChildren(...[[t('pl.'+G.pl)],[t('map.festa')],[t('hud.tot',{n:fmt(SC.sum)})],...(Net.role?[[t('board.k',{n:G.ko})]]:[])].map(([v])=>el('span',null,v)));$('hSchool').hidden=!G.title;if(scr==='home')$('hTip').textContent=t('tip.'+tipN);$('pT').textContent=HEAD[scr]?t(HEAD[scr]):'';$('pGo').textContent=t(scr==='plane'?'plane.fly':scr==='result'?'mt.fly':'home.play')};
const go=k=>{tab=k;for(const b of $('tabs').children)b.setAttribute('aria-selected',b.dataset.p===k);for(const q of TABS)$('s-'+q).hidden=scr!=='settings'||q!==k;$('body').scrollTop=0;if(k!=='controls'||scr!=='settings'){test(false);capEnd();nst2('')}};
const test=v=>{G.test=v;press('tst',v)};$('tst').onclick=()=>test(!G.test);$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.p)};
const show=k=>{scr=k;$('app').classList.toggle('menu',k!==null);$('home').hidden=k!=='home';$('panel').hidden=!k||k==='home';$('panel').classList.toggle('nar',k==='plane');$('tabs').hidden=k!=='settings';for(const q of['plane','world','friends','result'])$('s-'+q).hidden=q!==k;$('pFoot').hidden=!(k==='plane'||k==='result'||k==='friends'&&Net.role);go(tab);label();if(k==='home'){$('hPlay').focus({preventScroll:true});pick1($('hPlay'))}else if(k)$('pBack').focus({preventScroll:true})};
/* nel titolo e in pausa c'è sempre una sola voce scelta, piena di arancione: segue mouse, frecce e controller */
const pick1=e=>{for(const b of $('hNav').children)b.classList.toggle('cur',b===e)};
$('hNav').addEventListener('pointerover',e=>{const b=e.target.closest('button');if(b&&e.pointerType!=='touch'){b.focus({preventScroll:true});pick1(b)}});$('hNav').addEventListener('focusin',e=>pick1(e.target));
/* in combattimento non ci si mette in pausa: in pausa si è intoccabili. force: la scheda è nascosta, il gioco è fermo comunque */
const openMenu=(k='home',force)=>{if(!open()&&!force&&stuck('p'))return;tipN=(tipN+1)%8;bigMap(false,1);if(!open()){for(const c in kb)delete kb[c];I.lx=I.rx=I.ry=0;paus(true)}show(k)};
const closeMenu=()=>{if(!open())return;capEnd();for(const k of['home','panel'])$(k).classList.remove('nav');test(false);const tt=G.title;G.title=false;show(null);document.activeElement?.blur?.();if(tt)begin(-1);else if(G.over)reset();paus(false)};
/* si gioca: la prima volta con la lezione */
const play=()=>{const f=G.title&&Store.get('first');closeMenu();if(f){Store.set('first',false);begin(0)}},lesson=()=>{if(stuck())return;Store.set('first',false);G.title=false;show(null);begin(0);paus(false)};
const backM=()=>{if(scr==='home'){if(!G.title)closeMenu()}else show('home')},toggle=()=>open()?backM():openMenu();
$('hPlay').onclick=$('pGo').onclick=play;$('hRe').onclick=()=>{if(stuck())return;closeMenu();reset()};$('hPlane').onclick=()=>show('plane');$('hWorld').onclick=()=>show('world');$('hFriends').onclick=()=>show('friends');$('hSet').onclick=()=>show('settings');$('hSchool').onclick=lesson;$('hTitle').onclick=()=>{if(Net.role)Net.quit('mp.s.left');G.title=true;G.lesson=-1;reset();paus(true);show('home')};$('pBack').onclick=backM;$('mb').onclick=()=>openMenu();
/* frecce della tastiera e del controller: si passa al comando più vicino in quella direzione */
const box0=()=>scr==='home'?$('home'):$('panel'),seen0=e=>e.offsetParent&&!e.disabled,first1=()=>[...$('body').querySelectorAll('button,input')].find(seen0)?.focus();
const nav=(dx,dy)=>{const m=box0();m.classList.add('nav');const c=document.activeElement;if(c?.type==='range'&&dx){c.value=+c.value+dx*10;c.dispatchEvent(new Event('input'));return}
 const L=[...m.querySelectorAll('button,input,a')].filter(seen0);if(!L.includes(c)){(scr==='home'?$('hPlay'):L[0])?.focus();return}
 const R=c.getBoundingClientRect(),cx=R.left+R.width/2,cy=R.top+R.height/2;let best=null,bd=1e9;for(const e of L){if(e===c)continue;const q=e.getBoundingClientRect(),gx=dx>0?q.left-R.right:dx<0?R.left-q.right:Math.max(0,q.left-cx,cx-q.right),gy=dy>0?q.top-R.bottom:dy<0?R.top-q.bottom:Math.max(0,q.top-cy,cy-q.bottom);if((dx&&gx<-3)||(dy&&gy<-3))continue;const d=dx?gx+gy*5:gy+gx*2;if(d<bd){bd=d;best=e}}
 best?.focus({preventScroll:true});best?.scrollIntoView({block:'nearest'})};
const step=d=>{if(scr!=='settings')return;go(TABS[(TABS.indexOf(tab)+d+TABS.length)%TABS.length]);$('panel').classList.add('nav');first1()};
$('go').onclick=()=>primary();$('skip').onclick=()=>{G.lesson=-1;flash(t('msg.free'))};

/* ---------- partenza, riavvio ---------- */
let busy2=0;const world=()=>{if(!R3)return;const n=++busy2;$('load').hidden=false;setTimeout(async()=>{try{await Terra.ready}catch(e){console.error('terreno',e);$('no3d').hidden=false;return}if(n!==busy2)return;try{R3.load(G.time)}catch(e){console.error('mondo',e);$('no3d').hidden=false}restart();label();R3.warm(S,I,G);$('load').hidden=true;ready?.();ready=null},40)};let ready=null;
/* torna alla partenza senza uscire dal menu */
/* in combattimento non si riparte: né nei dieci secondi dopo un colpo, né con un missile addosso */
const mMax=()=>Net.role&&G.arms<2?0:Sim.PL[G.pl].mis[0],fight=()=>{if(!Net.role||!G.guns||S.mode==='crash'||G.over||pre())return 0;if(MS.L.some(m=>m.to===Net.me&&!m.lost&&!m.pend))return -1;return HL.l>0&&mateOf(HL.i)?.k===HL.k?Math.ceil(HL.l):0},
 stuck=(k='')=>{const f=fight();if(!f)return false;const s=f<0?t('msg.stuckm'+k):t('msg.stuck'+k,{s:f});if(open()){const e=$('hStuck');e.textContent=s;e.hidden=false;clearTimeout(e.tm);e.tm=setTimeout(()=>{e.hidden=true},2600)}else flash(s);beep?.();return true},tryRe=()=>{if(!stuck())reset()};
const restart=()=>{reset();if(open()){paus(true);label()}};
let tch=true,lm0='';
function reset(cold){scNew();bigMap(false,1);S=Sim.fresh(onRw());G.ox=Net.role?[0,-2.4,2.4,-1.2,1.2,-3.6][Net.me]:0;S.p[0]+=G.ox;tch=true;lm0=S.mode;I.thr=0;I.lx=I.rx=I.ry=0;G.arm=false;G.over=false;G.turn=0;G.up=false;gunR();MS.L.length=0;MS.k=0;HL.l=0;if(!Net.role){MS.fr=1;MS.n=mMax()}if(G.lesson>=0)G.lesson=0;setMode(true);R3?.clear();
 if(cold){G.plane=false;G.bound=false;power(false)}else{G.plane=true;power(true);G.bound=true}paus(false)}
const begin=(l,c)=>{G.lesson=l;setCam(Store.get('view'));reset(c)};
function primary(){if(open()){const e=document.activeElement;return box0().contains(e)&&e.click?e.click():play()}
 if(G.over)return reset();if(!G.plane){G.plane=true;beep();return}if(!G.tx&&pre()){power(true);return}
 if(S.mode==='ground'&&S.flown&&(S.rest>.3||S.V<3&&S.pw<.3)){Sim.relaunch(S);I.thr=Math.max(I.thr,.8);fx('lancio',side());return}
 if(!pre())return;if(!G.bound){flash(t('msg.pairfirst'));return}
 if(S.mode==='ground'){flash(t('msg.runway',{h:HOW.thr()}));return}
 if(I.thr<.6){flash(t('msg.more',{h:HOW.thr()}));return}
 Sim.launch(S);fx('lancio',side())}
const back=()=>open()?backM():tryRe(),cut=()=>{I.thr=0;flash(t('msg.cut'))};

/* ---------- comandi: [azione, tasto, tasto del controller, si tiene premuto]; si cambiano tutti nelle impostazioni ---------- */
const ACT=[['fly',[['go','Enter',0],['up','KeyW',null,1],['dn','KeyS',null,1],['cut','KeyX',10],['pu','ArrowDown',null,1],['pd','ArrowUp',null,1],['rl','ArrowLeft',null,1],['rr','ArrowRight',null,1],['yl','KeyA',null,1],['yr','KeyD',null,1],['fire','KeyF',7,1],['boost','ShiftLeft',4,1],['mis','KeyE',6],['stunt','Space',null],['mode','KeyG',3]]],
['view',[['map','KeyM',17],['mz','KeyN',null],['cam','KeyC',5],['near','KeyQ',null],['zin','Equal',null],['zout','Minus',null],['zres','KeyZ',null],['hint','KeyP',null],['hud','KeyH',null],['rec','F9',8]]],
['plane',[['re','KeyR',1],['led','KeyV',null],['smk','KeyB',null],['start','KeyT',null],['pw','KeyY',null],['pdn','KeyI',12],['pup','KeyK',13],['tl','KeyJ',14],['tr','KeyL',15],['yml','KeyU',null],['ymr','KeyO',null]]]];
const AL=ACT.flatMap(g=>g[1]),HOLD=new Set(AL.filter(a=>a[3]).map(a=>a[0])),DEF=i=>Object.fromEntries(AL.map(a=>[a[0],a[i]])),an=a=>t('act.'+a);
/* nuovo schema del controller: gas solo sulla levetta, R2 spara, L2 missili, R1 visuale, Create registra, ✕ ACRO in volo. I tasti del controller salvati
   con lo schema di prima ripartono da quello nuovo, una volta sola; quelli della tastiera restano, tranne H (nasconde l'HUD) e V */
if(Store.get('padV')<2){Store.set('pads',{});const k={...Store.get('keys')};if(k.led==='KeyH')k.led='KeyV';if(k.rec==='KeyV'||k.rec===null)k.rec='F9';Store.set('keys',k);Store.set('padV',2)}
const BK={...DEF(1),...Store.get('keys')},BP={...DEF(2),...Store.get('pads')},KL={...Store.get('labels')};
/* chi aveva già cambiato i comandi: le azioni aggiunte dopo non rubano tasti scelti a mano */
{const a=Store.get('keys')||{},b=Store.get('pads')||{};for(const k of['boost','mis','hud'])for(const[B,q]of[[BK,a],[BP,b]])if(B[k]!=null&&!(k in q)&&Object.keys(B).some(z=>z!==k&&B[z]===B[k]))B[k]=null}
const FN={mis:()=>launchM(),go:()=>primary(),cut:()=>cut(),stunt:()=>arm(),mode:()=>{/* l'ACRO in attesa si annulla: si torna alla modalità appena scelta */G.arm=false;setMode(!I.g6)},hud:()=>hudOff(!Store.get('nohud'),1),map:()=>bigMap(!bigOn),mz:()=>mapZ(),cam:()=>camb(),near:()=>{G.cd=G.cd<.95?1:G.cd<1.6?2.2:.7;camSv();flash(t(G.cd<.95?'msg.near':G.cd<1.6?'msg.normal':'msg.far'))},zin:()=>zoom(.85),zout:()=>zoom(1.18),zres:()=>camReset(),hint:()=>hintOn(!Store.get('hints')),re:()=>tryRe(),led:()=>led(),smk:()=>$('smk').click(),start:()=>setG(!G.gnd),rec:()=>record(),pw:()=>$('pw').click(),pdn:()=>trim('tp',1),pup:()=>trim('tp',-1),tl:()=>trim('tr',-1),tr:()=>trim('tr',1),yml:()=>trim('tm',-1),ymr:()=>trim('tm',1)};
const saveK=()=>{Store.set('keys',{...BK});Store.set('pads',{...BP});Store.set('labels',{...KL})};
const KN={ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Equal:'+',Minus:'−',Backspace:'⌫'},KT=['Space','Enter','ShiftLeft','ShiftRight'],kname=c=>!c?'–':KT.includes(c)?t('key.'+c):KN[c]||KL[c]||(/^Numpad/.test(c)?t('key.num',{k:c.slice(6)==='Enter'?t('key.Enter'):c.slice(6)}):c.replace(/^(Key|Digit)/,''));
const PSN=['✕','○','□','△','L1','R1','L2','R2','Create','Options','L3','R3','D-pad ↑','D-pad ↓','D-pad ←','D-pad →','PS','Touchpad'],XBN=['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS','D-pad ↑','D-pad ↓','D-pad ←','D-pad →','Xbox','Share'],pname=i=>i==null?'–':(ps?PSN:XBN)[i];
const kn=a=>kname(BK[a]),/* R3 lancia missili come prima, finché non gli si dà un altro compito; ✕ in volo arma l'ACRO se l'ACRO non ha un tasto suo */
 r3=()=>!byP(11)&&BP.mis!=null&&BP.mis!==11,pn=a=>a==='stunt'&&BP.stunt==null?pname(BP.go):pname(BP[a])+(a==='mis'&&r3()?' / '+pname(11):''),byK=c=>AL.find(a=>BK[a[0]]===c)?.[0],byP=i=>AL.find(a=>BP[a[0]]===i)?.[0],KH=a=>!!(BK[a]&&kb[BK[a]]),PH=a=>gpOn&&!G.test&&BP[a]!=null&&!!pb[BP[a]]&&!RQ.e.has(BP[a]),key=s=>el('kbd',null,s);
/* tabella dei comandi: si clicca una casella e si preme il nuovo tasto. Se era già usato, le due azioni se lo scambiano */
const SA={up:'L ↑',dn:'L ↓',yl:'L ←',yr:'L →',pu:'R ↓',pd:'R ↑',rl:'R ←',rr:'R →'};/* dove un comando sta sulle levette */let CAP=null;const keyUI=()=>{$('kbT').replaceChildren(...ACT.flatMap(([g,L])=>[el('h3',null,t('act.g.'+g)),...L.map(([a])=>el('div',{class:'kr',data:{p:(a==='stunt'?BP.stunt??BP.go:BP[a])??''}},el('span',null,an(a)),el('button',{data:{a,d:'k'},'aria-label':t('cap.aria.k',{a:an(a),k:kn(a)})},kn(a)),el('button',{data:{a,d:'p'},'aria-label':t('cap.aria.p',{a:an(a),k:pn(a)})},BP[a]==null&&SA[a]||pn(a))))]));$('kT').replaceChildren(key(kn('up')),key(kn('dn')));$('kS').replaceChildren(...['rl','pd','pu','rr'].map(a=>key(kn(a))));kh=''};
const cell=(a,d)=>$('kbT').querySelector(`[data-a="${a}"][data-d="${d}"]`),capEnd=()=>{if(!CAP)return;const{a,d}=CAP;CAP=null;$('capS').hidden=true;keyUI();cell(a,d)?.focus({preventScroll:true})};
const assign=(a,d,v)=>{const B=d==='k'?BK:BP,o=AL.find(x=>B[x[0]]===v)?.[0];if(o&&o!==a)B[o]=B[a];B[a]=v;saveK();capEnd();nst2(o&&o!==a?t('cap.swap',{a:an(o),k:d==='k'?kn(o):pn(o)}):t('cap.ok'))},nst2=m=>{const e=$('capS');e.textContent=m;e.hidden=!m;clearTimeout(nst2.t);if(m&&!CAP)nst2.t=setTimeout(()=>{if(!CAP)e.hidden=true},4500)};
$('kbT').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,d=b.dataset.d;if(CAP)capEnd();if(d==='p'&&!gpOn){nst2(t('cap.nopad'));return}test(false);CAP={a,d};const q=cell(a,d);q.classList.add('cap');q.textContent=t(d==='k'?'cap.key':'cap.btn');q.focus({preventScroll:true});nst2(t(d==='k'?'cap.key.d':'cap.btn.d'))};
$('kbR').onclick=()=>{Object.assign(BK,DEF(1));Object.assign(BP,DEF(2));saveK();keyUI();nst2(t('cap.reset'))};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&e.detail&&!open())b.blur()});
const ARR={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
addEventListener('keydown',e=>{if(CAP){e.preventDefault();e.stopPropagation();if(e.repeat)return;if(e.code==='Escape'){capEnd();nst2('');return}if(CAP.d!=='k')return;if(e.code==='Backspace'){assign(CAP.a,'k',null);return}if(!Store.okKey(e.code)){nst2(t('cap.res'));return}if(e.key.length===1&&e.key!==' ')KL[e.code]=e.key.toUpperCase();assign(CAP.a,'k',e.code);return}
 if(e.ctrlKey||e.metaKey||e.altKey||!$('load').hidden)return;
 if(RP.on){rpKey(e);return}
 if(RQ.on&&!open()){const c=e.code,k=/^(Digit|Numpad)1$/.test(c)?'s':/^(Digit|Numpad)2$/.test(c)?'d':'';if(k||c==='Escape'){e.preventDefault();if(!e.repeat)k?rqGo(k):rq(false);return}}
 if(e.code==='Escape'){e.preventDefault();if(!e.repeat)bigOn?bigMap(false):toggle();return}
 if(bigOn){const c=e.code;if(ARR[c]){bigPan(...ARR[c]);e.preventDefault()}else if(e.key==='+'||c==='Equal')bigZ(.8);else if(e.key==='-'||c==='Minus')bigZ(1.25);else if(c===BK.map&&!e.repeat)bigMap(false);return}
 if(open()){const q=e.target;if(q.tagName==='INPUT'&&/text|search|^$/.test(q.type))return;if(ARR[e.code]){e.preventDefault();nav(...ARR[e.code])}else if(e.code==='Enter'&&!box0().contains(q))play();return}
 if(e.code==='Enter'&&e.target.tagName==='BUTTON'&&e.target.id!=='go')return;
 const a=byK(e.code);if(a){e.preventDefault();if(HOLD.has(a))kb[e.code]=1;else if(!e.repeat)FN[a]()}else if(e.key==='+')FN.zin();else if(e.key==='-')FN.zout()});
addEventListener('keyup',e=>{delete kb[e.code];if(e.code==='Space'&&e.target.tagName==='BUTTON'&&!open())e.preventDefault()});
addEventListener('blur',()=>{for(const k in kb)delete kb[k]});

/* nel menu i tasti del controller sono fissi: frecce per muoversi, ✕ per scegliere, ○ per tornare, L1 e R1 per le schede */
const NAVB={0:()=>primary(),1:()=>backM(),4:()=>step(-1),5:()=>step(1),12:()=>nav(0,-1),13:()=>nav(0,1),14:()=>nav(-1,0),15:()=>nav(1,0)};
/* alcuni browser danno i tasti PlayStation in ordine grezzo: qui li rimetto a posto */
function norm(g){const bt=g.buttons.map(b=>b.value||+b.pressed),a=g.axes;
 if(g.mapping==='standard'||!/054c|dualsense|dualshock|wireless controller/i.test(g.id))return{b:bt,a:[a[0],a[1],a[2],a[3]]};
 const o=[1,2,0,3,4,5,6,7,8,9,10,11],b=o.map(i=>bt[i]||0);for(let i=12;i<18;i++)b[i]=0;b[16]=bt[12]||0;b[17]=bt[13]||0;
 const six=a.length>=6;if(a.length>9){const h=a[9];if(h<=1.01){const d=Math.round((h+1)*3.5);b[12]=+[7,0,1].includes(d);b[15]=+[1,2,3].includes(d);b[13]=+[3,4,5].includes(d);b[14]=+[5,6,7].includes(d)}}
 else if(bt.length>=18)for(let i=0;i<4;i++)b[12+i]=bt[14+i]||0;
 return{b,a:six?[a[0],a[1],a[2],a[5]]:[a[0],a[1],a[2],a[3]]}}
/* curva dello stick: 1 lineare, sotto più morbida al centro, sopra più pronta */
const stk=(v,s)=>s===1?v:Math.sign(v)*Math.pow(Math.abs(v),1/s);let curH=0;const padCur=v=>{if(curH!==v){curH=v;document.documentElement.classList.toggle('pad-on',!!v)}};addEventListener('mousemove',e=>{if(e.movementX||e.movementY)padCur(0)});
let padN='',pb=[],seen=false,gpo=null;
/* vibrazione: s motore pesante, w motore leggero, pr precedenza. Un effetto debole non interrompe uno forte ancora in corso */
let rmT=0,rmP=0;const rumble=(s,w,ms,pr=1)=>{if(!gpOn||!Store.get('rumble'))return;const n=performance.now();if(pr<rmP&&n<rmT)return;rmP=pr;rmT=n+ms;try{const a=gpo?.vibrationActuator;if(a?.playEffect)a.playEffect('dual-rumble',{duration:ms,strongMagnitude:s,weakMagnitude:w})?.catch?.(()=>{})}catch{}};
/* effetti continui: un fremito leggero prima dello stallo e uno fine sotto il boost */
let feT=0;const feel=n=>{if(!gpOn||G.pause||n<feT)return;feT=n+90;if(S.mode!=='fly')return;const k=S.air>.8?Math.abs(S.al||0)/Sim.PL[G.pl].st:0;if(k>.8)rumble(.05,Math.min(.38,.1+(k-.8)*.9),110,0);else if(S.bo>.5)rumble(.04,.14,110,0)};
/* grilletti adattivi e luce del DualSense: qui si decide lo stato, dualsense.js spedisce solo quando cambia */
const sense=n=>{if(!DSense.on)return;const ok=armed()&&!open()&&!bigOn,w=ok&&mMax()>0,bl=n%360<180,red=S.mode==='fly'&&(MS.in||S.bat<.12);
 DSense.set(!ok?0:GN.ov?3:n-GN.rd<220?4:GN.on?2:1,Math.round(Sim.PL[G.pl].gun[2]),!w?0:MS.n<=0?3:!Net.role||MS.on?1:2,red?bl?0xff0000:0x180000:MS.on?0x00ff30:G.arm||S.stunt?0xff6a00:I.g6?0x0070ff:0x8a10ff)};
const pst=t=>{if($('gpS').textContent!==t)$('gpS').textContent=t};
let blocked=false;try{const pp=document.permissionsPolicy||document.featurePolicy;if(pp&&pp.features?.().includes('gamepad')&&!pp.allowsFeature('gamepad'))blocked=true}catch{}
/* telecomando vero dell'F22S, letto dal ricevitore Arduino (4 assi, tasti = stato di 6G, acrobazia, luci, acceso) */
const REAL=/2341|2a03|1b4f|leonardo|pro micro|arduino|f22s/i;let rl=[];
function realTx(g){const b=g.buttons.map(v=>v.pressed),a=[0,1,2,3].map(i=>(g.axes[i]||0)*($('inv'+i).checked?-1:1)),z=v=>Math.abs(v||0)<.06?0:v,ch=i=>b[i]!==rl[i];
 pst(b[3]?t('ctl.tx.on'):t('ctl.tx.off'));
 if(ch(3)&&!open()){if(b[3]!==G.tx)power(b[3]);if(!b[3])flash(t('msg.realoff'))}
 if(b[3]&&!open()){I.thr=cl((1-a[1])/2,0,1);if(I.thr<.03)I.thr=0;I.lx=z(a[0]);I.rx=z(a[2]);I.ry=-z(a[3]);
  if(I.g6!==b[0])setMode(b[0]);if(ch(1)&&b[1]&&!G.arm)arm();if(ch(2)&&rl.length)led()}
 rl=b}
function pads(dt){let g=null;try{g=[...navigator.getGamepads()].find(p=>p&&p.connected)}catch{blocked=true}
 if(!g){if(typeof gpo==='string'){gpo=null;I.thr=I.lx=I.rx=I.ry=0;flash(t('msg.recvoff'))}if(gpOn){gpOn=false;gpo=null;if(CAP?.d==='p')capEnd();I.lx=I.rx=I.ry=0;panel(touchy||Store.get('sticks'));if(!pre()&&!G.over&&!open())openMenu();flash(t('msg.padoff'))}
  pst(t(blocked?'ctl.blocked':'ctl.none'));return}
 if(REAL.test(g.id)&&g.mapping!=='standard'){if(gpo!==g.id){gpo=g.id;rl=[];flash(t('msg.recvon'))}realTx(g);return}
 gpo=g;if(!gpOn){gpOn=true;ps=/054c|dualsense|dualshock|wireless controller|playstation/i.test(g.id)||!/xbox|045e/i.test(g.id);panel(false);padN=g.id.replace(/\(.*/,'').trim().slice(0,40);keyUI();flash(t('msg.padon',{k:pname(9)}));pb=norm(g).b.map(v=>v>.5)}
 pst(t('ctl.found',{n:padN}));const{b,a}=norm(g),z=(v,d=.1)=>Math.abs(v||0)<d?0:(v-Math.sign(v)*d)/(1-d),busy=open()||bigOn;rqPad(b);const bv=i=>RQ.e.has(i)?0:b[i]||0;
 if(bigOn){const zx=(b[7]||0)-(b[6]||0);if(Math.abs(zx)>.08)bigZ(Math.exp(-zx*dt*1.6));const u=z(a[0],.15)+z(a[2],.15),w=z(a[1],.15)+z(a[3],.15);if(u||w)bigPan(u*dt*5,w*dt*5)}
 const dl=Store.get('dead'),act=a.some(v=>Math.abs(v)>dl);if(act)seen=true;/* si gioca col controller: via la freccia del mouse, finché non lo si muove */if(act||b.some(v=>v>.5))padCur(1);
 if(!busy){const tg=bv(BP.up)-bv(BP.dn);if(Math.abs(tg)>.05)I.thr=cl(I.thr+tg*dt*1.1,0,1);
  if(seen){if(!touch.L){I.lx=stk(z(a[0],Math.max(Store.get('dead'),Math.abs(a[1])>.4?.35:.06)),Store.get('sensL'));if($('dir').checked)I.thr=cl((1-a[1])/2,0,1);else I.thr=cl(I.thr-z(a[1],Math.max(dl,.14))*dt*.9,0,1)}
   if(!touch.R&&!['pu','pd','rl','rr'].some(k=>KH(k)||PH(k))){const d=Store.get('dead'),e=Store.get('sensR');I.rx=stk(z(a[2],d),e);I.ry=-stk(z(a[3],d),e)}if(!act&&!$('dir').checked){/* stick lasciati: i comandi tornano esattamente al centro */seen=false;if(!touch.L)I.lx=0;if(!touch.R)I.rx=I.ry=0}}}
 b.forEach((v,i)=>{const p=v>.5,on=p&&!pb[i];pb[i]=p;
  if(on&&CAP){if(CAP.d==='p'){if(i===9){capEnd();nst2('')}else if(Store.okBtn(i))assign(CAP.a,'p',i)}return}
  if(on&&G.test){if(i===1)test(false);if(i!==9)return}
  if(on&&i===9){bigOn?bigMap(false):toggle();return}
  if(bigOn){if(on&&(i===1||i===BP.map||i===17))bigMap(false);return}
  if(open()){if(on&&NAVB[i])NAVB[i]();return}
  if(on){let k=byP(i);/* lo stesso tasto: a terra lancia e conferma, in volo arma l'ACRO. Il secondo d'attesa evita di armarla con un doppio tocco al lancio */if(k==='go'&&BP.stunt==null&&S.mode==='fly'&&!G.over)k=S.air>1?'stunt':'';if(k){if(!HOLD.has(k))FN[k]()}else if(k===undefined){if(i===17)bigMap(true);else if(i===11&&r3())launchM()}}});
 if(scr==='settings'&&tab==='controls')mapLive(b,a)}
function mapLive(b,a){for(const k of['ls','rs',0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,17]){const on=k==='ls'?Math.hypot(a[0],a[1])>.2:k==='rs'?Math.hypot(a[2],a[3])>.2:b[k]>.1;
  for(const e of document.querySelectorAll(`#padMap [data-k="${k}"]`))e.classList.toggle('on',on);for(const e of $('kbT').querySelectorAll(`[data-p="${k}"]`))e.classList.toggle('on',on)}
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
[()=>I.thr>=.8||S.flown,()=>t(G.gnd?'les.0r':'les.0',{h:HOW.thr()})],
[()=>S.flown,()=>G.gnd?(S.V*3.6<25?t('les.1s'):t('les.1r',{h:HOW.pull()})):t('les.1',{h:HOW.go()})],
[()=>S.p[1]>15,()=>t('les.2',{h:HOW.pull()})],
[()=>I.thr<=.55&&I.thr>.2,()=>t('les.3',{h:HOW.cut()})],
[()=>G.turn>2.5,()=>t('les.4',{h:HOW.l()})],
[()=>G.turn<-2.5,()=>t('les.5',{h:HOW.r()})],
[()=>false,()=>t('les.6')]];
/* perché è caduto */
const why=h=>h.shot?t(h.mis?'cr.mis':'cr.shot',{n:h.shot}):h.air?t('cr.air',{n:h.air}):h.obj?t('cr.obj'):h.sf==='acqua'?t('cr.water'):h.wall?t('cr.slope'):h.tree?t('cr.tree'):h.spin?t('cr.spin'):h.al>.3?t('cr.stall'):h.pitch<-.32?t('cr.nose'):Math.abs(h.roll)>.6?t('cr.tilt'):t('cr.hard');
function coach(n){
 if(ft>n)return fm;
 if(!G.plane)return t('co.planeon');
 if(pre()&&!G.tx)return t('co.txon');
 if(!G.bound)return t(G.up?'co.pairdn':'co.pairup');
 if(pre()&&!I.g6&&I.thr<.05)return t('co.3d');
 if(S.mode==='crash'){const h=S.hit;return why(h)+(h.by?t('cr.by',{n:h.by}):'')}
 if(S.rest>.3){const c=S.touch,b=c?.b;return(c?.tail?t('ld.tail'):b?t(b===1?'ld.bounce1':'ld.bounce',{n:b}):c?.vs<1?t('ld.soft',{d:Math.round(Math.hypot(S.p[0],S.p[2]))}):t('ld.hard'))+(S.hp<100||S.bat<.99?t('ld.fix'):'')+t(Sim.PL[G.pl].gear?'ld.again2':'ld.again',{h:HOW.off()})}
 if(S.stunt)return t('co.stunt');
 if(G.arm)return gpOn||touchy?t('co.armp'):t('co.armk',{a:kn('pu'),b:kn('rl'),c:kn('rr')});
 if(S.mode==='fly'){
  if(S.al>.33&&S.air>1)return t('co.stall',{h:HOW.push()});
  const d=Math.hypot(S.p[0],S.p[2]);
  if(!G.cam&&d>130)return t('co.far',{h:HOW.cam()});
  if(!G.cam&&d>12&&Math.abs(S.roll)>.3){const f=Sim.rot(S.q,[0,0,-1]);if((f[0]*S.p[0]+f[2]*S.p[2])/d<-.75)return t(S.roll>0?'co.swapl':'co.swapr')}}
 if(G.lesson>=0)return LES[Math.min(G.lesson,LES.length-1)][1]();
 if(S.mode==='hand')return I.thr<.6?t('les.0',{h:HOW.thr()}):t('co.ready',{h:HOW.go()});if(pre())return I.thr<.6?t('les.0',{h:HOW.thr()}):t('co.roll',{h:HOW.pull()});
 return S.mode==='ground'?t('co.ground',{h:HOW.cut()}):''}
/* i tasti che servono, accanto alla minimappa: solo prima del decollo, a terra e nei primi secondi di volo */
let kh='';
function hints(){const on=Store.get('hints')&&!touchy&&!open()&&(pre()||G.over||S.rest>.8||S.air<7);if($('hint').hidden===on)$('hint').hidden=!on;if(!on)return;const rest=S.rest>.8,go=G.over?'k.again':rest?'k.off':'k.launch',st=pre()||G.over||rest,k=(gpOn?'p':'k')+go+(st?1:0)+I18n.lang;
 if(k===kh)return;kh=k;const L=[[gpOn?BP.up==null?t('key.ls'):pn('up'):kn('up')+' '+kn('dn'),'k.thr'],[gpOn?t('key.rs'):['rl','pd','pu','rr'].map(kn).join(' '),'k.steer'],...(st?[[gpOn?pn('go'):kn('go'),go]]:[[gpOn?pn('boost'):kn('boost'),'k.boost'],[gpOn?pn('stunt'):kn('stunt'),'k.stunt']]),[gpOn?pn('cam'):kn('cam'),'k.view'],[gpOn?pname(9):'Esc','k.menu']];$('hintK').replaceChildren(...L.flatMap(([a,b])=>[key(a),el('span',null,t(b))]))}
/* un solo avviso alla volta, sempre nello stesso posto. Quelli che spiegano spariscono da soli; restano gli allarmi, la lezione e il motivo di uno schianto */
let tsT=0,tsB=false;function toast(n,m){const bad=!!warn,s=warn||m,les=G.lesson>=0&&!bad&&ft<=n;if(s!==lm){tx($('msg'),lm=s);tsT=n}const stay=bad||les||S.mode==='crash'||ft>n||!G.plane||!G.tx||!G.bound||G.arm||S.stunt,on=!!s&&!open()&&(stay||Store.get('hints')&&n-tsT<5500),e=$('toast');if(e.hidden===on)e.hidden=!on;if(!on)return;if(tsB!==bad){tsB=bad;e.classList.toggle('bad',bad)}tx($('tStep'),les?Math.min(G.lesson+1,LES.length)+'/'+LES.length:'');$('skip').hidden=!les||G.over}

/* ---------- strumenti: gli stessi dati per i quadranti e per l'abitacolo ---------- */
const FD=G.fd={spd:0,alt:0,vs:0,thr:0,bat:1,roll:0,pitch:0,hdg:0,home:0,warn:false,g:1,bf:1,hp:1,mode:'6G',arm:'',heat:0,pts:'',lock:false,lk:false,hit:false,an:{}},gV=[0,0,0];let gT=0;const DEG=57.29578;let vsS=0,warn='',lm='',hT=0,ins=false;
const tx=(e,v)=>{if(e.textContent!==v)e.textContent=v},E_={M:$('hM'),D:$('hD'),P:$('hP'),N:$('hN'),go:$('go'),hud:$('hud'),vs:$('vS')};
/* barre dei sistemi: valore, colore e numero cambiano solo quando serve */
const BAR=Object.fromEntries(['hp','th','ba','bo','ht'].map(k=>{const e=$('y_'+k);return[k,{e,u:e.querySelector('u'),b:e.querySelector('b'),v:-1,c:''}]})),bar=(k,v,c)=>{const o=BAR[k],n=Math.round(v*100);if(o.v!==n){o.v=n;o.u.style.transform=`scaleX(${Math.max(0,n/100)})`;o.b.textContent=n+'%'}if(o.c!==c){o.e.classList.remove(o.c||'_');if(c)o.e.classList.add(c);o.c=c}};
function data(dt){const q=S.q,x=q[0],y=q[1],z=q[2],w=q[3],fx=-2*(x*z+w*y),fy=2*(w*x-y*z),fz=2*(x*x+y*y)-1,rx=2*(x*y+w*z),uy=1-2*(x*x+z*z);
 FD.spd=S.mode==='hand'?0:S.V*3.6;FD.alt=Math.max(0,S.p[1]-.16);vsS+=((S.mode==='fly'&&!G.pause?S.v[1]:0)-vsS)*Math.min(1,dt*6);FD.vs=vsS;FD.thr=I.thr;FD.bat=S.bat;FD.roll=Math.atan2(-rx,uy)*DEG;FD.pitch=Math.asin(cl(fy,-1,1))*DEG;FD.hdg=(Math.atan2(fx,-fz)*DEG+360)%360;FD.home=(Math.atan2(-S.p[0],S.p[2]+40)*DEG+360)%360;FD.bf=S.bf;FD.hp=S.hp/100;
 /* fattore di carico: accelerazione vera, gravità compresa, lungo l'asse verticale dell'aereo. Media su almeno 50 millesimi */gT+=dt;if(gT>=.05){if(S.mode==='fly'&&!G.pause){const ux=2*(x*y-w*z),uz=2*(y*z+w*x),n=((S.v[0]-gV[0])/gT*ux+((S.v[1]-gV[1])/gT+9.81)*uy+(S.v[2]-gV[2])/gT*uz)/9.81;FD.g+=(cl(n,-6,12)-FD.g)*.45}else FD.g+=(1-FD.g)*.3;for(let k=0;k<3;k++)gV[k]=S.v[k];gT=0}}
/* spie dell'abitacolo: [testo, colore o '' se spenta, lampeggia]. Ognuna dice qualcosa di vero sul volo in corso */
let stT=0;function lampsUI(){const n=performance.now(),a=FD.an,P=Sim.PL[G.pl],st=G.arm||S.stunt,fly=S.mode==='fly',war=warOn(n),set=(k,s,c,b=0)=>{const o=a[k]||(a[k]=['','',0,0]);o[0]=s;o[1]=c;o[2]=b};
 if(fly&&S.air>.8&&Math.abs(S.al||0)>P.st*.85)stT=n+650;set('mode',t(st?'an.stunt':I.g6?'an.6g':'an.3d'),st?'v':I.g6?'g':'a');set('boost',t('an.boost'),S.bo>.3?'b':S.bl||S.bf<.1?'a':S.bf>=1?'g':'',!(S.bo>.3)&&(S.bl||S.bf<.1));
 set('stall',t('an.stall'),fly&&n<stT?'r':'',1);set('bat',t('an.bat'),S.bat<.2?'r':S.bat<.4?'a':'',S.bat<.2);
 set('lock',t('an.lock'),MS.c?MS.on?'g':'a':'',!MS.on);set('missile',t('an.missile'),MS.in?'r':'',1);
 set('gun',t(GN.ov?'hud.over':'an.gun'),GN.ov?'r':GN.h>.5?'a':armed()&&S.air>=4?'g':'',GN.ov);a.gun[3]=Math.round(GN.h*20)/20;set('msl',t('an.msl')+' '+MS.n,MS.n>0?armed()&&S.air>=4?'g':'':'a');
 FD.mode=a.mode[0];FD.heat=GN.h;FD.arm=armed()?(GN.ov?t('hud.over'):Math.round(GN.h*100)+'%')+' / '+MS.n:'';FD.pts=G.score&&SC.t?t('hud.pts',{n:SC.t})+(SC.cx>1&&n<SC.cu?'  ×'+SC.cx:''):'';FD.lock=MS.on;FD.lk=!!GN.lk;FD.hit=n-GN.hm<140}
function hud(n,dt){data(dt);const m=coach(n);const d=Math.hypot(S.p[0],S.p[2]),low=S.bat<.2&&!pre();warn=S.lost?t(G.tx?'warn.range':'warn.txoff'):low?t('warn.bat'):d>1250||S.p[1]>620?t('warn.edge'):'';FD.warn=!!warn||!!MS.in;
 const now=!!R3?.inside&&!open();if(now!==ins){ins=now;$('app').classList.toggle('inside',ins)}
 if(G.lesson===LES.length-1&&S.rest>3)G.lesson=-1;
 const again=t(G.over?'btn.again':S.rest>.8?'btn.off':!G.plane?'btn.plane':!G.tx?'btn.tx':'btn.launch')+(gpOn?' '+pn('go'):''),gone=!(G.over||S.rest>.8||pre()&&(!G.plane||!G.tx||G.bound&&S.mode==='hand'));
 toast(n,m);if(E_.go.hidden!==gone)E_.go.hidden=gone;tx(E_.go,again);
 if(ins){lampsUI();mfd(n);return}
 Hud.update(FD);hints();
 sysUI();if(n-hT<100)return;hT=n;$('app').classList.toggle('air',S.mode==='fly');tx(E_.D,t('hud.away',{d:d<1000?d.toFixed(0)+' m':(d/1000).toFixed(1)+' km'}));tx(E_.P,G.score&&SC.sum?t('hud.pts',{n:fmt(SC.t)})+(SC.sum>SC.t?' · '+t('hud.tot',{n:fmt(SC.sum)}):''):'');tx(E_.M,G.arm||S.stunt?t('hud.stunt'):I.g6?'6G':'3D');$('act').classList.toggle('on',G.arm);
 const vv=vsS>.15?'▲':vsS<-.15?'▼':'';tx(E_.vs,(vv?vv+' ':'')+Math.abs(vsS).toFixed(1));const on=G.tx&&(G.bound&&!low||n%500<250);$('lamp').style.opacity=on?1:.15}
const sysUI=()=>{bar('hp',S.hp/100,S.hp<30?'lo':S.hp<60?'mid':'');bar('th',I.thr,S.bo>.3?'on':'');bar('ba',S.bat,S.bat<.2?'lo':S.bat<.4?'mid':'');bar('bo',S.bf,S.bl||S.bf<.1?'lo':S.bo>.3?'on':'')};
/* schermo nel cruscotto: mappa in movimento, stato e messaggi. Sei volte al secondo */
let mT=0;const pc0=v=>Math.ceil(v*100)+'%';
/* colori degli schermi: [fondo, testo, accento, titoli, tinta della mappa] */
const TH={f22:['#04100b','#b8ffd4','#7dffb0','#5fae86','#3fa873'],av:['#041013','#c8fff8','#2fe6d6','#5fb8b0',''],mu:['#10120c','#e6edb4','#ffd24a','#a9b07c','#7fa04a'],al:['#0a0d0f','#ffffff','#ffd24a','#9fb0ba',''],cb:['#0a0e12','#ffffff','#ffcf3a','#9fb0ba',''],tr:['#0d1210','#f4f1e2','#ffc65a','#a9b3a4',''],cs:['#070d12','#f3f7fa','#ff9a3a','#8fb3c7',''],ac:['#0a0b0c','#ffffff','#ffc400','#a8adb0',''],ex:['#0a0b0c','#ffffff','#ff5a3c','#a8adb0','']};
/* schermo di bordo: si disegnano solo le zone che quell'aereo mostra (REG in cockpit.js) */
function mfd(n){const ck=R3.cockpit;if(!ck||n-mT<160)return;mT=n;const x=ck.mf.x,u=ck.use,[bg,fg,ac,ti,tint]=TH[ck.k],F=(z,w=600)=>`${w} ${z}px ${Dials.F}`,war=warOn(n),hp=S.hp/100,on=G.score&&SC.cx>1&&n<SC.cu,d=Math.hypot(S.p[0],S.p[2]),dist=t('hud.away',{d:d<1000?d.toFixed(0)+' m':(d/1000).toFixed(1)+' km'}),mode=G.arm||S.stunt?t('hud.stunt'):I.g6?'6G':'3D';
 const tw=(s,X,Y,z,c,al='left',mx)=>{x.fillStyle=c;x.font=F(z);x.textAlign=al;x.fillText(s,X,Y,mx)},zone=(k,X,Y,w,h,f)=>{if(!u.has(k))return;x.save();x.setTransform(1,0,0,1,0,0);x.beginPath();x.rect(X,Y,w,h);x.clip();x.translate(X,Y);x.fillStyle=bg;x.fillRect(0,0,w,h);x.textBaseline='middle';f(w,h);x.restore()},
  bar=(X,Y,w,h,v,c,l,s)=>{x.fillStyle='rgba(255,255,255,.1)';x.fillRect(X,Y,w,h);x.fillStyle=c;x.fillRect(X,Y,w*cl(v,0,1),h);if(l){tw(l,X+8,Y+h/2+1,h*.72,'#fff');tw(s,X+w-8,Y+h/2+1,h*.72,'#fff','right')}},
  cH=hp<.3?'#ff3b2f':hp<.6?'#e8a02c':'#2f9e4c',cB=S.bl||S.bf<.1?'#ff3b2f':S.bo>.3?'#ffb03a':'#3f8fe0',cE=S.bat<.2?'#ff3b2f':S.bat<.4?'#e8a02c':'#4a8f5c',cH2=GN.ov?n%400<200?'#ff3b2f':'#7a1a12':GN.h>.8?'#ff3b2f':GN.h>.5?'#e8a02c':'#7d8790',lH=t(GN.ov?'hud.over':'hud.ht'),sH=GN.ov?'':pc0(GN.h),pc=pc0;
 zone('map',0,0,400,400,(w,h)=>{if(!R3.mini)return;x.translate(w/2,h/2);radarIn(x,w,h,tint&&(()=>{/* fosfori: una sola tinta per la mappa; sopra, gli altri aerei restano del loro colore */x.globalCompositeOperation='saturation';x.fillStyle='#808080';x.fillRect(-w/2,-h/2,w,h);x.globalCompositeOperation='multiply';x.fillStyle=tint;x.fillRect(-w/2,-h/2,w,h);x.globalCompositeOperation='source-over';x.strokeStyle=ac;x.globalAlpha=.5;x.lineWidth=2;for(const r of[w*.16,w*.32,w*.48]){x.beginPath();x.arc(0,0,r,0,7);x.stroke()}x.beginPath();x.moveTo(-w/2,0);x.lineTo(w/2,0);x.moveTo(0,-h/2);x.lineTo(0,h/2);x.stroke();if(ck.k==='mu'){/* scansione */const a=n*.0016%6.283;x.globalAlpha=.8;x.lineWidth=4;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*w*.5,Math.sin(a)*w*.5);x.stroke()}x.globalAlpha=1}))});
 zone('score',400,0,312,80,(w,h)=>{const s=String(G.score?SC.t:0);if(ck.k==='mu'){/* contatore a rulli */const q=s.padStart(6,'0').slice(-6);for(let i=0;i<6;i++){const X=6+i*40,g=x.createLinearGradient(0,4,0,h-4);g.addColorStop(0,'#050505');g.addColorStop(.5,'#3a3a34');g.addColorStop(1,'#050505');x.fillStyle=g;x.fillRect(X,6,37,h-12);tw(q[i],X+18.5,h/2+3,56,i<6-s.length?'#77786a':'#f2f0dc','center')}}else{tw(t('hud.score'),10,h/2+2,28,ti);const l=x.measureText(t('hud.score')).width;tw(s,20+l,h/2+2,50,ac)}
  if(on){x.fillStyle=ac;x.fillRect(w-62,8,56,h-24);tw('×'+SC.cx,w-34,h/2-3,38,'#10130f','center');x.fillRect(0,h-9,w*cl((SC.cu-n)/5000,0,1),7);if(ck.k!=='mu')tw('+'+SC.cs,w-68,h/2+2,26,fg,'right')}});
 zone('sys',400,80,312,160,w=>{bar(8,4,w-16,35,hp,cH,t('hud.health'),pc(hp));bar(8,43,w-16,35,S.bf,cB,t('hud.boost'),pc(S.bf));bar(8,82,w-16,35,S.bat,cE,t('hud.bat'),pc(S.bat));bar(8,121,w-16,35,GN.h,cH2,lH,sH)});
 zone('info',400,320,312,80,w=>{tw(mode,10,24,32,ac);tw(dist,w-8,24,28,fg,'right');if(Net.role)tw(t('board.k',{n:G.ko}),10,61,27,ti);tw(t('hud.mis',{n:MS.n}),w-8,61,27,ti,'right',w*.38)});
 zone('flt',712,0,312,312,(w,h)=>{const cell=(X,Y,l,s,z=58)=>{tw(l,X,Y,21,ti);tw(s,X,Y+42,z,fg)};x.strokeStyle=ti;x.globalAlpha=.35;x.lineWidth=2;x.beginPath();x.moveTo(w/2,14);x.lineTo(w/2,206);x.moveTo(12,110);x.lineTo(w-12,110);x.moveTo(12,206);x.lineTo(w-12,206);x.stroke();x.globalAlpha=1;cell(16,24,'km/h',String(Math.round(FD.spd)));cell(w/2+16,24,'m',String(Math.round(FD.alt)));cell(16,126,'m/s',(FD.vs>=0?'+':'')+FD.vs.toFixed(1),50);cell(w/2+16,126,t('hud.n')+' °',String(Math.round(FD.hdg)%360).padStart(3,'0'),50);bar(16,214,w-32,28,I.thr,ac,'','');tw(t('hud.thr')+' '+Math.round(I.thr*100)+'%',24,229,21,I.thr>.45?'#0a0f0d':'#fff');bar(16,246,w-32,28,GN.h,cH2,lH,sH);tw(mode,16,293,30,ac);tw(dist,w-14,293,25,fg,'right');});
 zone('sy2',712,312,200,200,w=>{if(G.score){tw(t('hud.score'),8,18,19,ti);tw(String(SC.t),8,46,36,ac);if(on){x.fillStyle=ac;x.fillRect(w-54,8,46,34);tw('×'+SC.cx,w-31,26,28,'#0b120e','center');x.fillRect(8,64,(w-16)*cl((SC.cu-n)/5000,0,1),4);tw('+'+SC.cs,w-58,46,19,fg,'right')}}else tw(mode,8,36,32,ac);bar(8,74,w-16,24,hp,cH,t('hud.health'),pc(hp));bar(8,102,w-16,24,S.bf,cB,t('hud.boost'),pc(S.bf));bar(8,130,w-16,24,S.bat,cE,t('hud.bat'),pc(S.bat));
  /* arma e missili */bar(8,166,w-96,24,GN.h,cH2,GN.ov?'!!!':t('hud.ht'),sH);for(let i=0;i<4;i++){if(i>=mMax())break;x.fillStyle=i<MS.n?ac:'rgba(255,255,255,.16)';const X=w-20-i*20;x.beginPath();x.moveTo(X,162);x.lineTo(X+5,170);x.lineTo(X+5,190);x.lineTo(X+9,196);x.lineTo(X-9,196);x.lineTo(X-5,190);x.lineTo(X-5,170);x.fill()}});
 ck.mf.t.needsUpdate=true}

/* ---------- armi ---------- */
/* h calore da 0 a 1, ov surriscaldata: non spara finché non scende sotto HOT, rd quando è tornata pronta */
const HOT=.3,GN={h:0,ov:false,rd:-1e9,nx:0,ps:-1e9,on:false,L:[],lk:null,tr:false,lt:-1e9,hf:0,hm:0},HA=new Map(),HR=new Map();
const gunR=()=>{GN.h=0;GN.ov=false;GN.on=false},
 /* si raffredda da sola appena si smette di sparare. In pausa da soli il tempo è fermo, in stanza no */
 cool=(n,dt)=>{if(!GN.h||G.pause&&!Net.role||n<GN.nx+140)return;GN.h=Math.max(0,GN.h-dt/Sim.PL[G.pl].gun[5]);if(GN.ov&&GN.h<=HOT){GN.ov=false;GN.rd=n;fx('pronta');rumble(.1,.35,70)}},
 safe=()=>G.pause||S.mode!=='fly'||S.air<4||hold0(),armed=()=>S.mode==='fly'&&G.tx&&!S.lost&&(!Net.role||G.guns)&&!G.pause&&!hold0(),warOn=n=>armed()&&(!!Net.role||n-GN.lt<4000);
/* by: posto di chi spara, così i colpi attraversano i suoi compagni */const shoot=(p,q,pl,c,own,to,by=-1)=>{const[nb,dm,,gp,,,bv,sp]=Sim.PL[pl].gun,f=Sim.rot(q,[0,0,-1]),x=Sim.rot(q,[1,0,0]);let v=f;if(to){const d=Math.hypot(...to.p.map((a,i)=>a-p[i])),t=d/bv,w=to.p.map((a,i)=>a+to.v[i]*t-p[i]),l=Math.hypot(...w)||1;v=w.map(a=>a/l)}
 for(let k=0;k<nb;k++){const o=nb>1?(k?1:-1)*gp:0,a=v.map(z=>(z+(Math.random()-.5)*sp)*bv),s=p.map((z,i)=>z+f[i]*.4+x[i]*o);GN.L.push({p:s,v:a,t:0,c,own,dm,by,e:Replay.on?Replay.ev(Replay.SHOT,s,a,c[0],c[1],c[2]):-1});R3?.flash(s,f.map(z=>z*6))}};
function guns(n,dt,pl){const ok=armed(),want=ok&&!open()&&!bigOn&&(KH('fire')||PH('fire')||GN.tr);GN.lk=null;seek(n,dt,pl);cool(n,dt);
 if(!Net.role&&!want&&!GN.L.length){GN.on=false;gunUI(n,armed()&&(MS.L.length||MS.n<mMax())?Sim.rot(S.q,[0,0,-1]):null);return}
 const P=Sim.PL[G.pl],f=Sim.rot(S.q,[0,0,-1]);let ba=.1;
 if(ok&&Net.role)for(const m of pl){if(!m.on||!m.fly||m.crash||m.safe||ally(m.id))continue;const a0=m.p[0]-S.p[0],a1=m.p[1]-S.p[1],a2=m.p[2]-S.p[2],d=Math.hypot(a0,a1,a2);if(d>130||d<1)continue;const a=Math.acos(cl((a0*f[0]+a1*f[1]+a2*f[2])/d,-1,1))-.6/d;if(a<ba){ba=a;GN.lk=m}}
 const fire=want||ok&&touchy&&GN.lk&&ba<.06;
 GN.on=!!fire&&!GN.ov;if(fire)GN.lt=n;/* anche la raffica più corta arriva subito agli altri */if(GN.on&&n-GN.ps>400)post(n,1);if(GN.on&&n>=GN.nx){GN.nx=Math.max(GN.nx+1000/P.gun[2],n-30);shoot(S.p,S.q,G.pl,[1.7,.62,.12],1,ba<.09?GN.lk:null,Net.role?Net.me:-1);fx('colpo',side(),camD(S.p),P.gun[8]);rumble(...(P.gun[1]>=4?[.5,.35]:P.gun[1]>3?[.3,.4]:[.12,.42]),Math.min(70,620/P.gun[2]));if((GN.h+=1/(P.gun[4]*P.gun[2]))>=.9999){GN.h=1;GN.ov=true;GN.on=false;fx('rovente',side());rumble(.75,.5,260,2)}}
 for(const m of pl)if(m.on&&m.fire&&m.fly&&!m.crash&&n>=(HR.get('g'+m.id)||0)){HR.set('g'+m.id,n+1000/Sim.PL[m.pl].gun[2]);let g=null,b=.09;const h=Sim.rot(m.q,[0,0,-1]);for(const o of[{p:S.p,v:S.v,ok:!safe()&&!ally(m.id)},...pl.filter(o=>o!==m&&o.on&&!o.crash&&!same(o.id,m.id)).map(o=>({p:o.p,v:o.v,ok:1}))]){if(!o.ok)continue;const w=o.p.map((v,i)=>v-m.p[i]),d=Math.hypot(...w)||1,a=Math.acos(cl(w.reduce((s,v,i)=>s+v*h[i],0)/d,-1,1));if(d<130&&a<b){b=a;g=o}}shoot(m.p,m.q,m.pl,[1.7,.3,.12],0,g,m.id);fx('colpo',side(m.p),camD(m.p),Sim.PL[m.pl].gun[8])}
 for(const m of pl){const k='x'+m.id,w=m.on&&m.crash&&(m.hp<=0||m.bm);if(w&&!HR.get(k)){const d=camD(m.p);fx('esplosione',side(m.p),d);R3?.shake(.7/(1+d*.12))}HR.set(k,w)}
 const st=G.pause?0:dt;for(let i=GN.L.length-1;i>=0;i--){const b=GN.L[i],p=b.p,a0=p[0],a1=p[1],a2=p[2],w0=b.v[0]*st,w1=b.v[1]*st,w2=b.v[2]*st;p[0]+=w0;p[1]+=w1;p[2]+=w2;b.t+=st;let dead=b.t>1.35;const wl=R3&&st?R3.wall([a0,a1,a2],p):-1,gy=Sim.world.h(p[0],p[2],p[1]);if(p[1]<gy&&wl<0){dead=true;R3?.spark([p[0],gy+.05,p[2]],Sim.world.surf(p[0],p[2],p[1]))}
  else if(!dead)for(const m of pl){if(!m.on||m.crash||!m.fly||b.by>=0&&same(b.by,m.id))continue;const l2=w0*w0+w1*w1+w2*w2||1,u=cl(((m.p[0]-a0)*w0+(m.p[1]-a1)*w1+(m.p[2]-a2)*w2)/l2,0,1),d=Math.hypot(m.p[0]-a0-w0*u,m.p[1]-a1-w1*u,m.p[2]-a2-w2*u);if(b.t>.02&&(wl<0||u<=wl)&&d<(m.pl==='f22'?.6:.85)){dead=true;R3?.spark(m.p,'hit');if(b.own&&!m.safe){HA.set(m.id,(HA.get(m.id)||0)+b.dm);GN.hm=n;award('pt.hit',5);fx('segno')}break}}
  if(!dead&&wl>=0){dead=true;R3.spark([a0+w0*wl,a1+w1*wl,a2+w2*wl],'muro')}
  /* missili nemici: nessun aiuto alla mira. Contano solo i colpi che passano davvero sulla sagoma, due se pesanti, tre se leggeri */
  if(!dead&&b.own&&st)for(let j=MS.L.length-1;j>=0;j--){const m=MS.L[j];if(m.own||m.lost||m.pend||m.by===Net.me||ally(m.by))continue;const r0=w0-m.v[0]*st,r1=w1-m.v[1]*st,r2=w2-m.v[2]*st,l2=r0*r0+r1*r1+r2*r2||1,e0=m.p[0]-m.v[0]*st-a0,e1=m.p[1]-m.v[1]*st-a1,e2=m.p[2]-m.v[2]*st-a2,/* il missile si è già mosso in questo fotogramma: si riparte da dov'era, come il colpo */u=cl((e0*r0+e1*r1+e2*r2)/l2,0,1);if(Math.hypot(e0-r0*u,e1-r1*u,e2-r2*u)>MIS.hb)continue;dead=true;R3?.spark(m.p,'hit');GN.hm=n;fx('segno');if((m.hs=(m.hs||0)+1)>=(b.dm>=4?2:3)){Net.mdown(m.by,m.n);boomM(j);award('pt.int',80);flash(t('ms.int'))}break}
  if(dead){Replay.end(b.e);GN.L.splice(i,1)}}
 if(n-GN.hf>200&&HA.size){GN.hf=n;for(const[i,d]of HA)Net.hit(i,d);HA.clear()}if(R3)R3.shots=GN.L;gunUI(n,f)}
let wO=null;function gunUI(n,f){const war=warOn(n);if(war!==wO){wO=war;E_.hud.classList.toggle('war',war)}if(war){bar('ht',GN.h,GN.ov||GN.h>.8?'lo':GN.h>.5?'mid':'');tx(E_.N,t(GN.ov?'hud.over':'hud.heat'));if(gunUI.v!==GN.ov)E_.N.parentNode.classList.toggle('ov',gunUI.v=GN.ov)}const mx=mMax(),mk=MS.n+G.pl+mx;if(gunUI.m!==mk){gunUI.m=mk;const h=$('hMs');while(h.children.length>mx)h.lastChild.remove();while(h.children.length<mx)h.append(el('i'));[...h.children].forEach((e,i)=>e.classList.toggle('no',i>=MS.n))}
 const rt=$('ret'),sh=war&&G.cam&&!S.stunt&&!!f&&!(ins&&G.pl==='f22');/* l'F-22S in cabina ha già il suo visore */if(rt.hidden===sh)rt.hidden=!sh;if(sh){const q=R3.project(GN.lk?GN.lk.p:[S.p[0]+f[0]*45,S.p[1]+f[1]*45,S.p[2]+f[2]*45]);rt.style.left=50+q.x*50+'%';rt.style.top=50-q.y*50+'%';rt.classList.toggle('lk',!!GN.lk);rt.classList.toggle('ov',GN.ov);rt.classList.toggle('hit',n-(GN.hm||0)<140)}
 const fr=!(touchy&&armed());if($('fire').hidden!==fr)$('fire').hidden=fr;const nm=!(touchy&&armed()&&MS.n>0);if($('mis').hidden!==nm)$('mis').hidden=nm;const nb=!(touchy&&(S.mode==='fly'||S.mode==='ground')&&!G.over);if($('boost').hidden!==nb)$('boost').hidden=nb;const o=Math.max(cl(1-(n-(GN.ht||-1e9))/450,0,1)*.45,MS.in?.16+.16*Math.sin(n*.02):0,S.hp<30&&S.mode==='fly'?.12+.06*Math.sin(n*.006):0);if(o!==gunUI.o)$('hurt').style.opacity=gunUI.o=o}
/* un amico dichiara di avermi colpito: vale solo se è vicino e non spara più in fretta del possibile */
function hurt(i,d){const n=performance.now(),a=mateOf(i);if(!Net.role||!G.guns||safe()||!a||ally(i)||Math.hypot(a.p[0]-S.p[0],a.p[1]-S.p[1],a.p[2]-S.p[2])>220)return;const h=HR.get(i)||{t:n,s:0};if(n-h.t>1000){h.t=n;h.s=0}{const[nb,dm,rt]=Sim.PL[a.pl].gun;/* non più di quanto il suo aereo può sparare in un secondo */if((h.s+=d)>nb*dm*rt*1.25+dm)return}HR.set(i,h);
 S.hp-=d*100/Sim.PL[G.pl].hp;GN.ht=n;fx('preso');rumble(.6,.3,90,2);R3?.shake(.06);mark10(i,0);downed(i,0)}
/* chi mi ha colpito per ultimo: se entro dieci secondi di volo mi schianto da solo, l'abbattimento è suo. In pausa il tempo non scorre */
const HL={i:-1,k:'',l:0,w:0},mark10=(i,w)=>{HL.i=i;HL.k=mateOf(i)?.k;HL.l=10;HL.w=w};
const downed=(i,w)=>{if(S.hp>0)return;S.hp=0;S.mode='crash';S.hit={shot:nameOf(i),mis:w,thr:0,al:0,pitch:0,roll:0};Net.kill(i,w);feed(i,Net.me,w)};
for(const[id,k]of[['fire','tr'],['boost','bt'],['mis','mt']]){const e=$(id),v=x=>q=>{GN[k]=x;if(x&&id==='mis')launchM();q.preventDefault()};e.onpointerdown=v(true);e.onpointerup=e.onpointercancel=e.onpointerleave=v(false)}

/* ---------- missili ----------
   Da uno a quattro secondo l'aereo, si ricaricano solo con un abbattimento. Si tiene l'avversario nel mirino per agganciarlo, poi si lancia.
   Tutti simulano lo stesso volo, ma se il missile colpisce lo decide solo l'aereo inseguito.
   Curva meno di un aereo: un'acrobazia, il 3D o una virata stretta all'ultimo lo fanno passare oltre. */
const MS={n:Sim.PL[G.pl].mis[0],fr:1,L:[],c:null,k:0,on:false,id:0,in:null,al:0,sk:0},MIS={v:31,w:.855,life:5,r:.9,lead:.54,fov:.35,hb:.6};/* virata e anticipo ridotti del 10% */
const boomM=j=>{const m=MS.L[j],c=camD(m.p);R3?.blast(m.p);fx('scoppio',side(m.p),c);R3?.shake(.22/(1+c*.1));if(m.to===Net.me)MS.al=0;MS.L.splice(j,1)};
/* manovra che confonde il missile */
function seek(n,dt,pl){let b=null,ba=.17;if(armed()&&Net.role&&MS.n>0&&!open()){const f=Sim.rot(S.q,[0,0,-1]);for(const m of pl){if(!m.on||!m.fly||m.crash||m.safe||ally(m.id))continue;const x=m.p[0]-S.p[0],y=m.p[1]-S.p[1],z=m.p[2]-S.p[2],d=Math.hypot(x,y,z);if(d>170||d<9)continue;const a=Math.acos(cl((x*f[0]+y*f[1]+z*f[2])/d,-1,1))-(m===MS.c?.05:0);if(a<ba){ba=a;b=m}}}
 if(b!==MS.c){MS.c=b;MS.k=0}if(b)MS.k=Math.min(1,MS.k+dt/Sim.PL[G.pl].mis[1]);const on=!!b&&MS.k>=1;if(on&&!MS.on)fx('aggancio');else if(b&&!on&&n>MS.sk){MS.sk=n+190;fx('cerca')}MS.on=on;
 const e=$('sk');if(e.hidden===!!b)e.hidden=!b;if(b){const q=R3.project(b.p),z=(on?1:2.1-1.1*MS.k).toFixed(2);if(q.b)e.hidden=true;e.style.transform=`translate(${(innerWidth*(.5+q.x*.5)).toFixed(1)}px,${(innerHeight*(.5-q.y*.5)).toFixed(1)}px) scale(${z})`;e.classList.toggle('on',on)}
 fly2(n,G.pause&&!Net.role?0:dt,pl)}
function launchM(){if(!armed()||open()||S.air<1)return;if(MS.n<=0){flash(t('ms.none'));fx('scarico');return}if(Net.role&&!MS.on){flash(t('ms.lock'));return}
 const f=Sim.rot(S.q,[0,0,-1]),u=Sim.rot(S.q,[0,1,0]),v0=Math.max(S.V,9)+7,p=S.p.map((v,i)=>v+f[i]*.55-u[i]*.12),v=f.map(a=>a*v0),to=Net.role?MS.c.id:-1;MS.n--;MS.fr=MS.n/mMax();MS.id=(MS.id+1)%1e6;GN.lt=performance.now();
 MS.L.push({n:MS.id,by:Net.role?Net.me:0,to,p,v,t:0,own:true});if(Net.role)Net.missile(MS.id,to,p,v);fx('missile',side(),camD(S.p));rumble(.7,.45,190,2);R3?.shake(.05);MS.k=0}
/* volo dei missili: accelerano, girano verso il bersaglio quanto possono, si perdono se vengono confusi */
/* il missile vira al massimo di MIS.w radianti al secondo e vede solo davanti a sé: si semina uscendo dalla sua curva, non c'è altro modo.
   Restituisce la distanza minima dal bersaglio durante il passo, così non lo attraversa fra un'immagine e l'altra */
function homing(m,q,dt){const V=Math.min(MIS.v,Math.hypot(...m.v)+26*dt),e=[0,1,2].map(k=>q.p[k]-m.p[k]),d=Math.hypot(...e)||1e-3,tl=Math.min(d/V,1.2)*MIS.lead,a=e.map((v,k)=>v+q.v[k]*tl),la=Math.hypot(...a)||1,l=Math.hypot(...m.v)||1,h=m.v.map(v=>v/l);
 if(m.t>.5&&(h[0]*e[0]+h[1]*e[1]+h[2]*e[2])/d<MIS.fov){m.lost=true;return d}
 const an=Math.acos(cl((h[0]*a[0]+h[1]*a[1]+h[2]*a[2])/la,-1,1)),w=Math.min(1,MIS.w*dt/Math.max(an,1e-3)),s=h.map((v,k)=>v*(1-w)+a[k]/la*w),ls=Math.hypot(...s)||1;for(let k=0;k<3;k++)m.v[k]=s[k]/ls*V;
 const r=[0,1,2].map(k=>q.v[k]-m.v[k]),u=cl(-(e[0]*r[0]+e[1]*r[1]+e[2]*r[2])/(r[0]*r[0]+r[1]*r[1]+r[2]*r[2]||1),0,dt);return Math.hypot(e[0]+r[0]*u,e[1]+r[1]*u,e[2]+r[2]*u)}
function fly2(n,dt,pl){let inc=null,near=1e9;for(let i=MS.L.length-1;i>=0;i--){const m=MS.L[i],me=Net.role&&m.to===Net.me,q=m.to<0?null:me?{p:S.p,v:G.pause?ZERO:S.v,ok:S.mode==='fly'&&S.air>=4}:(o=>o?{p:o.p,v:o.v,ok:o.on&&o.fly&&!o.crash}:null)(mateOf(m.to));m.t+=dt;if(m.pend){if(q&&n-m.pend<700){for(let k=0;k<3;k++)m.p[k]=q.p[k];continue}m.pend=0;m.lost=true}let d=1e9,dead=false;
  if(q&&q.ok&&!m.lost){if(me)m.sn=true;d=homing(m,q,dt);if(m.lost){if(me)missed(m)}else if(d<MIS.r){if(me){dead=true;struck(m)}else m.pend=n}else if(me&&d<near){near=d;inc=m}}
  else{const V=Math.min(MIS.v,Math.hypot(...m.v)+26*dt),l=Math.hypot(...m.v)||1;for(let k=0;k<3;k++)m.v[k]*=V/l;if(m.lost)m.v[1]-=5*dt}
  for(let k=0;k<3;k++)m.p[k]+=m.v[k]*dt;const g=Sim.world.h(m.p[0],m.p[2],m.p[1]);if(m.t>MIS.life||m.p[1]<g+.05||m.t>.12&&R3&&R3.near(m.p,.35)<.25)dead=true;
  if(dead){if(me&&!m.lost&&!(d<MIS.r))missed(m);R3?.blast(m.p);const c=camD(m.p);fx('scoppio',side(m.p),c);R3?.shake(.22/(1+c*.1));MS.L.splice(i,1)}}
 if(R3)R3.missiles=MS.L.some(m=>m.pend)?MS.L.filter(m=>!m.pend):MS.L;MS.in=inc;const w=$('mw');if(w.hidden===!!inc)w.hidden=!inc;
 {const e=$('mkr'),q=inc?R3.project(inc.p):null,on=!!q&&!q.b;if(e.hidden===on)e.hidden=!on;if(on)e.style.transform=`translate(${(innerWidth*(.5+q.x*.5)).toFixed(1)}px,${(innerHeight*(.5-q.y*.5)).toFixed(1)}px)`}
 if(inc){if(n>MS.al){MS.al=n+cl(near*9,95,460);fx('allarme')}const q=R3.project(inc.p),a=Math.atan2(q.x*innerWidth,q.y*innerHeight);$('mwA').style.transform=`rotate(${a.toFixed(2)}rad)`;tx($('mwD'),Math.round(near)+' m')}}
/* mancato: se ti ha inseguito in volo (sn) e sei ancora intero, la schivata vale sempre, comunque tu l'abbia fatta */
const missed=m=>{Net.mres(m.by,m.n,false);if(m.sn&&S.mode!=='crash')dodged()};
/* scheda nascosta: il gioco si ferma, quindi un missile già in arrivo va a segno subito */
const hideM=()=>{if(!Net.role||S.mode!=='fly'||S.air<4)return;for(let i=MS.L.length-1;i>=0;i--){const m=MS.L[i];if(m.to===Net.me&&!m.lost){MS.L.splice(i,1);struck(m)}}};
const dodged=()=>{MS.al=0;fx('schivato');award('pt.dodge',60);if(!G.score||G.pause)flash(t('ms.dodge'))};
function struck(m){const a=mateOf(m.by),n=performance.now();Net.mres(m.by,m.n,true);if(!a||!G.guns||ally(m.by)||hold0())return;S.hp-=Sim.PL[a.pl].mis[2]*100/Sim.PL[G.pl].hp;GN.ht=n;for(let k=0;k<3;k++)S.w[k]+=(Math.random()-.5)*5;fx('preso');rumble(1,.8,300,3);R3?.shake(.3);mark10(m.by,1);downed(m.by,1)}
/* missile di un altro pilota: si accetta solo se parte da dove si trova lui e se gliene restano */
Object.assign(Net.on,{missile:(i,k,to,p,v,age)=>{const a=mateOf(i);if(!a||G.arms<2||MS.L.length>13||hold0()||same(i,to)||MS.L.some(m=>m.by===i&&m.n===k)||Math.hypot(p[0]-a.p[0],p[1]-a.p[1],p[2]-a.p[2])>40)return;const e=age/1000;MS.L.push({n:k,by:i,to,p:p.map((q,j)=>q+v[j]*e),v:[...v],t:e,own:false});fx('missile',side(p),camD(p))},
 mres:(i,by,k,h)=>{const j=MS.L.findIndex(m=>m.by===by&&m.n===k&&m.to===i),m=MS.L[j];if(h&&m){const p=mateOf(i)?.p||m.p;R3?.blast(p);fx('scoppio',side(p),camD(p));MS.L.splice(j,1)}else if(m){m.lost=true;m.pend=0}if(by!==Net.me)return;if(h){GN.hm=performance.now();fx('segno');award('pt.mis',60)}else flash(t('ms.miss',{n:nameOf(i)}))},
 /* qualcuno dichiara di aver distrutto un missile a colpi: vale se era a portata e se negli ultimi tre secondi il suo stato diceva che sparava.
    Lo sparo è segnato all'arrivo del pacchetto, non al fotogramma. Niente controllo di mira: un colpo vola più di un secondo, intanto chi spara può aver virato */
 mdown:(i,by,k)=>{const j=MS.L.findIndex(m=>m.by===by&&m.n===k),m=MS.L[j],a=mateOf(i);if(!m||!a||!G.guns||same(i,by)||performance.now()-(Net.pals.get(i)?.gun??-1e9)>3000||Math.hypot(a.p[0]-m.p[0],a.p[1]-m.p[1],a.p[2]-m.p[2])>230)return;if(m.to===Net.me)flash(t('ms.saved',{n:nameOf(i)}));else if(by===Net.me)flash(t('ms.shot',{n:nameOf(i)}));boomM(j)}});

/* ---------- urti in volo fra piloti ----------
   Se ne accorge per primo uno dei due: calcola normale e impulso, applica la sua metà e manda l'altra all'amico.
   Chi riceve controlla che l'altro sia davvero lì; per lo stesso contatto si reagisce una volta sola. */
const BT=new Map(),SG=[0,0,0],segD=(a,u,la,b,v,lb)=>{/* distanza fra due segmenti centrati in a e b, lungo u e v. In SG il punto a metà fra i due più vicini */const w0=a[0]-b[0],w1=a[1]-b[1],w2=a[2]-b[2],k=u[0]*v[0]+u[1]*v[1]+u[2]*v[2],d=u[0]*w0+u[1]*w1+u[2]*w2,e=v[0]*w0+v[1]*w1+v[2]*w2,D=1-k*k;let s=D>1e-5?cl((k*e-d)/D,-la,la):0,r=cl(k*s+e,-lb,lb);s=cl(k*r-d,-la,la);for(let j=0;j<3;j++)SG[j]=(a[j]+u[j]*s+b[j]+v[j]*r)/2;return Math.hypot(w0+u[0]*s-v[0]*r,w1+u[1]*s-v[1]*r,w2+u[2]*s-v[2]*r)};
/* mezza ala e mezza fusoliera. L'F22S è disegnato il doppio del vero perché si veda da terra: per gli urti vale quello che si vede */
const bodyR=k=>{const b=Sim.PL[k].b;return k==='f22'?[.31,.42]:[b*.48,b*.4]};
/* le quattro coppie ala e fusoliera di due aerei: vero se si toccano, e SG è il punto */
const cross=(a,f,x,[wa,la],b,g,y,[wb,lb])=>segD(a,f,la,b,g,lb)<.23||segD(a,x,wa,b,y,wb)<.12||segD(a,f,la,b,y,wb)<.17||segD(a,x,wa,b,g,lb)<.17;
function bumps(pl,n,p0,dt){if(!Net.role||!G.bmp||safe()||G.pause)return;let f=null,x=null;for(const m of pl){if(!m.on||!m.fly||m.crash||m.safe||m.age>450||n-(BT.get(m.id)||-1e9)<1100)continue;const A=bodyR(G.pl),B=bodyR(m.pl),mv=Math.hypot(S.v[0]-m.v[0],S.v[1]-m.v[1],S.v[2]-m.v[2])*dt,R0=Math.max(...A)+Math.max(...B)+.5+mv;if(Math.abs(m.p[0]-S.p[0])>R0||Math.abs(m.p[1]-S.p[1])>R0||Math.abs(m.p[2]-S.p[2])>R0)continue;
  f=f||Sim.rot(S.q,[0,0,-1]);x=x||Sim.rot(S.q,[1,0,0]);const g=Sim.rot(m.q,[0,0,-1]),y=Sim.rot(m.q,[1,0,0])/* più passi quando ci si incrocia veloci, uno ogni 12 centimetri */,ns=cl(Math.ceil(mv/.12),3,12);let hit=false,r0=null;for(let i=1;i<=ns&&!hit;i++){const k=1-i/ns,a=[S.p[0]+(p0[0]-S.p[0])*k,S.p[1]+(p0[1]-S.p[1])*k,S.p[2]+(p0[2]-S.p[2])*k],b=[m.p[0]-m.v[0]*dt*k,m.p[1]-m.v[1]*dt*k,m.p[2]-m.v[2]*dt*k];hit=cross(a,f,x,A,b,g,y,B);if(hit)r0=SG.map((v,j)=>v-a[j])}if(!hit)continue;
  let N=[S.p[0]-m.p[0],S.p[1]-m.p[1],S.p[2]-m.p[2]],l=Math.hypot(...N);if(l<.02){N=[0,1,0];l=1}N=N.map(v=>v/l);const r=S.v.map((v,i)=>v-m.v[i]),vr=r[0]*N[0]+r[1]*N[1]+r[2]*N[2],V=Math.hypot(...r),ma=Sim.PL[G.pl].m,mb=Sim.PL[m.pl].m,j=1.35*Math.max(-vr,.35*V,1)/(1/ma+1/mb);
  Net.bump(m.id,N.map(v=>-v),j,V);clash(m.id,N,j,V,r0)}}
/* la mia metà dell'urto: spinta, rotazione, danno; oltre un certo colpo l'aereo cade */
function clash(i,N,j,V,r){const n=performance.now(),m=Sim.PL[G.pl].m,dv=Math.min(j/m,26),a=mateOf(i);BT.set(i,n);if(safe())return;S.stunt=null;
 /* punto di contatto rispetto al mio centro: se me lo dice l'altro pilota lo ricavo dalle due sagome */
 if(!r&&a){let q=1e9;const X=k=>Sim.rot(k,[1,0,0]),Z=k=>Sim.rot(k,[0,0,-1]),A=bodyR(G.pl),B=bodyR(a.pl);for(const[u,l]of[[Z(S.q),A[1]],[X(S.q),A[0]]])for(const[v,o]of[[Z(a.q),B[1]],[X(a.q),B[0]]]){const d=segD(S.p,u,l,a.p,v,o);if(d<q){q=d;r=SG.map((c,k)=>c-S.p[k])}}}r=r||[0,0,0];/* il punto resta sulla mia sagoma anche se nel frattempo ci siamo allontanati */{const l=Math.hypot(...r),M=Math.max(...bodyR(G.pl));if(l>M)r=r.map(c=>c*M/l)}
 /* aggancio d'ala: la forza applicata lontano dal centro trascina indietro quell'ala, quindi imbarda e rolla */
 {const w=[0,1,2].map(k=>S.v[k]-(a?.v[k]||0)),l=Math.hypot(...w)||1,h=bodyR(G.pl)[0],iq=[-S.q[0],-S.q[1],-S.q[2],S.q[3]],R=Sim.rot(iq,r),F=Sim.rot(iq,[0,1,2].map(k=>N[k]*dv-w[k]/l*Math.min(dv,l*.3)));S.w[0]+=cl((R[1]*F[2]-R[2]*F[1])/h*.5,-5,5);S.w[1]+=cl((R[2]*F[0]-R[0]*F[2])/h*.9,-7,7);S.w[2]+=cl((R[0]*F[1]-R[1]*F[0])/h*.9,-9,9)}
 for(let k=0;k<3;k++)S.v[k]+=N[k]*dv;const L=Sim.rot([-S.q[0],-S.q[1],-S.q[2],S.q[3]],N);S.w[2]+=cl(-L[0]*dv*1.1,-9,9);S.w[0]+=cl(L[1]*dv*.6,-6,6);S.w[1]+=cl(-L[0]*dv*.35,-4,4);
 const hard=dv>7||V>17;S.hp=hard?0:Math.max(4,S.hp-dv*9);GN.ht=n;const p=S.p.map((c,k)=>c+r[k]);for(let k=0;k<3;k++)R3?.spark(p,'hit');R3?.shake(hard?.5:.18);fx(hard?'urto':'preso',side(),camD(S.p));rumble(hard?1:.5,hard?.8:.4,hard?320:130,3);
 if(hard){S.mode='crash';S.hit={air:nameOf(i),boom:true,thr:0,al:0,pitch:0,roll:0};flash(t('mp.crash',{n:nameOf(i)}));ft-=1500}else flash(t('mp.bump',{n:nameOf(i)}))}
/* l'amico se n'è accorto prima di me */
const bumped=(i,N,j,V)=>{const n=performance.now(),a=mateOf(i);if(!G.bmp||!a||!a.on||n-(BT.get(i)||-1e9)<1100||Math.hypot(a.p[0]-S.p[0],a.p[1]-S.p[1],a.p[2]-S.p[2])>9+Math.hypot(...S.v)*.35)return;clash(i,N,j,V)};

/* ---------- amici segnati sullo schermo ---------- */
const mk=new Map(),SVG='http://www.w3.org/2000/svg';
const mkTag=m=>{const s=document.createElementNS(SVG,'svg'),p=document.createElementNS(SVG,'path');s.setAttribute('viewBox','0 0 40 40');p.setAttribute('d','M20 3L35 33L20 25L5 33Z');p.setAttribute('stroke','#fff');p.setAttribute('stroke-width','3');p.setAttribute('stroke-linejoin','round');s.append(p);const b=el('b'),d=el('span'),u=el('u'),i=el('i',null,u),e=el('div',null,s,b,d,i);$('mk').append(e);return{e,s,b,d,i,u,f:null,c:''}};
/* le frecce ai bordi non finiscono sotto i riquadri: misure rilette quattro volte al secondo */
let bxT=0,BX=[];const boxes=n=>{if(n-bxT<250)return BX;bxT=n;BX=['hint','board','map','sys','pfd','toast'].map($).filter(e=>e.offsetParent).map(e=>[e.offsetLeft,e.offsetTop,e.offsetLeft+e.offsetWidth,e.offsetTop+e.offsetHeight]);return BX};
function marks(pl,n){if(!pl.length&&!mk.size)return;for(const[i,o]of mk)if(!pl.some(m=>m.id===i&&m.on)){o.e.remove();mk.delete(i)}if(open())return;const W=innerWidth,H=innerHeight;
 for(const m of pl){if(!m.on)continue;let o=mk.get(m.id);if(!o)mk.set(m.id,o=mkTag(m));const d=Math.hypot(m.p[0]-S.p[0],m.p[1]-S.p[1],m.p[2]-S.p[2]),q=R3.project([m.p[0],m.p[1]+.25,m.p[2]]),off=q.b||Math.abs(q.x)>.94||Math.abs(q.y)>.9;let x=q.x,y=q.y;if(off){const k=Math.max(Math.abs(x)/.9,Math.abs(y)/.58,1e-3);x/=k;y/=k}
  const al=ally(m.id),c=(off?'off':'')+(al?' ally':''),cc=col(m.id);if(o.f!==c)o.e.className=o.f=c;if(o.c!==cc)o.e.style.setProperty('--c',o.c=cc);let X=W*(.5+x*.5);const Y=H*(.5-y*.5);if(off)for(const b of boxes(n))if(X>b[0]-36&&X<b[2]+36&&Y>b[1]-40&&Y<b[3]+40)X=b[0]>W/2?b[0]-36:b[2]+36;o.e.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,${off?-50:-100}%)`;o.s.style.transform=`rotate(${(off?Math.atan2(x,y):Math.PI).toFixed(2)}rad)`;tx(o.b,m.n);tx(o.d,m.crash?t('mp.down'):m.pz?t('mp.paused'):Math.round(d)+' m');o.e.classList.toggle('pz',!!m.pz);const h=!G.guns||m.crash;if(o.i.hidden!==h)o.i.hidden=h;o.u.style.width=m.hp+'%'}}

/* ---------- minimappa: nord in alto, l'aereo al centro ---------- */
const MZ=[170,480,1500],mapZ=()=>{G.mz=(G.mz+1)%3;Store.set('mapZoom',G.mz);radar()};$('map').onclick=()=>bigMap(true);
const arrow=(x,a,b,h,col,s)=>{x.save();x.translate(a,b);x.rotate(h);x.beginPath();x.moveTo(0,-s);x.lineTo(s*.72,s*.8);x.lineTo(0,s*.42);x.lineTo(-s*.72,s*.8);x.closePath();x.fillStyle=col;x.strokeStyle='#fff';x.lineWidth=1.6;x.lineJoin='round';x.fill();x.stroke();x.restore()},mine=()=>Net.role?col(Net.me):'#ff5a1f',hdg=q=>Math.atan2(-2*(q[0]*q[2]+q[3]*q[1]),1-2*(q[0]*q[0]+q[1]*q[1]));
/* terreno e confine: comuni alla minimappa e alla mappa grande. (cx, cz) al centro, z pixel per metro */
const paint=(x,W,H,cx,cz,z)=>{const M=R3.mini,X=v=>(v-cx)*z,Y=v=>(v-cz)*z;x.fillStyle='#2b3b46';x.fillRect(-W/2,-H/2,W,H);x.imageSmoothingEnabled=true;x.drawImage(M.all,X(-M.MR),Y(-M.MR),2*M.MR*z,2*M.MR*z);x.drawImage(M.near,X(-M.MD),Y(-M.MD),2*M.MD*z,2*M.MD*z);x.strokeStyle='#ff5a1f';x.lineWidth=2;x.setLineDash([6,5]);x.beginPath();x.arc(X(0),Y(0),1400*z,0,7);x.stroke();x.setLineDash([]);return[X,Y]};
const fit=(c,w,h)=>{const dp=Math.min(devicePixelRatio||1,2),a=Math.round(w*dp),b=Math.round(h*dp);if(c.width!==a||c.height!==b){c.width=a;c.height=b}const x=c.getContext('2d');x.setTransform(dp,0,0,dp,w/2*dp,h/2*dp);return x};
const friends=(x,X,Y,e,k)=>{for(const m of ML){if(!m.on||m.crash)continue;let a=X(m.p[0]),b=Y(m.p[2]),h=hdg(m.q),s=7*k;const d=Math.hypot(a,b);if(d>e){a*=e/d;b*=e/d;h=Math.atan2(a,-b);s=5.5*k}arrow(x,a,b,h,col(m.id),s)}};
/* mongolfiere in volo: cerchietti, così si evitano o si cercano */
const bals=(x,X,Y,r)=>{if(!R3)return;x.fillStyle='#ffc93a';x.strokeStyle='#0c1b27';x.lineWidth=r*.35;for(const b of R3.balloons){x.beginPath();x.arc(X(b.x),Y(b.z),r,0,7);x.fill();x.stroke()}};
const radarIn=(x,w,h,mid)=>{const[X,Y]=paint(x,w,h,S.p[0],S.p[2],h/2/MZ[G.mz]);if(mid)mid();bals(x,X,Y,5);friends(x,X,Y,h/2-14,2);arrow(x,0,0,hdg(S.q),mine(),17)};
const mc=$('map').firstElementChild;function radar(){if(bigOn){bigDraw();return}if(ins||open()||!R3?.mini)return;const w=mc.clientWidth;if(!w)return;const x=fit(mc,w,w),r=w/2,R0=MZ[G.mz];x.clearRect(-r,-r,w,w);x.save();x.beginPath();x.arc(0,0,r-1,0,7);x.clip();const[X,Y]=paint(x,w,w,S.p[0],S.p[2],r/R0);bals(x,X,Y,2.6);friends(x,X,Y,r-9,1);arrow(x,0,0,hdg(S.q),mine(),8);x.restore();tx($('mzt'),R0>=1000?t('hud.all'):R0+' m')}
/* mappa grande: il volo aspetta, come nel menu */
const POI=[[225,-20,'central'],[66,-262,'arena'],[-38,-263,'site'],[-110,180,'aqueduct'],[206,170,'observatory'],[204,-68,'ptower'],[190,-20,'arch'],[-24,209,'lakest'],[-235,14,'farmst'],[108,-62,'town'],[113,-112,'church'],[8,-192,'station'],[24,-163,'stage'],[63,-45,'market'],[-131,-120,'wheel'],[-67,-166,'circus'],[-77,-70,'tower'],[-73,-33,'hangars'],[-124,-28,'village'],[-22,82,'camp'],[-22,132,'lake'],[48,95,'pitch'],[-140,96,'farm'],[-84,120,'bal'],[-236,-196,'castle'],[262,-236,'turbines']];
let bigOn=false;const BM={x:0,z:0,r:260};
const bigMap=(v,q)=>{if(v===bigOn||v&&(!R3||!R3.mini||open()||!$('load').hidden||stuck('p')))return;bigOn=v;$('big').hidden=!v;$('app').classList.toggle('bigm',v);for(const k in kb)delete kb[k];I.lx=I.rx=I.ry=0;if(v){BM.x=S.p[0];BM.z=S.p[2];BM.r=cl(Math.hypot(S.p[0],S.p[2])*1.3,230,1500);paus(true);bigDraw();$('bX').focus({preventScroll:true})}else{document.activeElement?.blur?.();if(!q)paus(false)}};
const bigZ=k=>{BM.r=cl(BM.r*k,60,1700);bigDraw()},bigPan=(a,b)=>{BM.x=cl(BM.x+a*BM.r*.16,-1500,1500);BM.z=cl(BM.z+b*BM.r*.16,-1500,1500);bigDraw()};
function bigDraw(){const c=$('bC'),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const x=fit(c,w,h),z=Math.min(w,h)/2/BM.r,[X,Y]=paint(x,w,h,BM.x,BM.z,z);const LB=[],LQ=[],lab=(...k)=>LQ.push(k),text=(a,b,s,col,big)=>{x.font=(big?'600 16px':'600 14px')+' Barlow,system-ui,sans-serif';x.textAlign='center';x.textBaseline='alphabetic';const w2=x.measureText(s).width/2+4,q=[a-w2,b-15,a+w2,b+5];if(LB.some(o=>q[0]<o[2]&&q[2]>o[0]&&q[1]<o[3]&&q[3]>o[1]))return;LB.push(q);x.lineWidth=4;x.strokeStyle='#0c1b27';x.lineJoin='round';x.strokeText(s,a,b);x.fillStyle=col;x.fillText(s,a,b)};
 bals(x,X,Y,4.5);for(const m of ML){if(!m.on||m.crash)continue;const a=X(m.p[0]),b=Y(m.p[2]);arrow(x,a,b,hdg(m.q),col(m.id),10);lab(a,b-16,m.n,'#fff',1)}
 const a=X(S.p[0]),b=Y(S.p[2]);arrow(x,a,b,hdg(S.q),mine(),12);lab(a,b-18,t('mp.you'),'#fff',1);
 if(z>.22){for(const[a,b,k]of[[0,14,'runway'],...POI]){x.fillStyle='#fff';x.strokeStyle='#0c1b27';x.lineWidth=2;x.beginPath();x.arc(X(a),Y(b),3.5,0,7);x.fill();x.stroke();lab(X(a),Y(b)-9,t('poi.'+k),'#fff')}
  /* rombi arancioni sui passaggi */const done=new Set();for(const[k,,a,,c]of R3.gaps){const q=k+Math.round(a/7)+','+Math.round(c/7);if(done.has(q))continue;done.add(q);x.save();x.translate(X(a),Y(c));x.rotate(Math.PI/4);x.fillStyle='#ff5a1f';x.strokeStyle='#0c1b27';x.lineWidth=2;x.beginPath();x.rect(-4,-4,8,8);x.fill();x.stroke();x.restore();const s='gap.'+k+'.s';if(s in I18n.dict.en&&!done.has(k)){done.add(k);lab(X(a),Y(c)-9,t(s),'#ffd0bd')}}}
 for(const k of LQ)text(...k);
 /* scala */const q=[10,20,50,100,200,500,1000].find(v=>v*z>60)||1000,y0=h/2-16,x0=-w/2+16;x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.moveTo(x0,y0-6);x.lineTo(x0,y0);x.lineTo(x0+q*z,y0);x.lineTo(x0+q*z,y0-6);x.stroke();x.textAlign='left';x.font='600 14px Barlow,system-ui,sans-serif';x.fillStyle='#fff';x.fillText(q>=1000?'1 km':q+' m',x0+4,y0-10)}
$('bX').onclick=()=>bigMap(false);$('bP').onclick=()=>bigZ(.7);$('bM').onclick=()=>bigZ(1.43);$('bY').onclick=()=>{BM.x=S.p[0];BM.z=S.p[2];bigDraw()};
{const e=$('bC'),P=new Map();let pd=0;e.style.touchAction='none';e.onpointerdown=v=>{P.set(v.pointerId,[v.clientX,v.clientY]);try{e.setPointerCapture(v.pointerId)}catch{}pd=0};e.onpointermove=v=>{const p=P.get(v.pointerId);if(!p)return;const dx=v.clientX-p[0],dy=v.clientY-p[1];p[0]=v.clientX;p[1]=v.clientY;if(P.size>1){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)bigZ(pd/Math.max(d,1));pd=d;return}const z=Math.min(e.clientWidth,e.clientHeight)/2/BM.r;BM.x=cl(BM.x-dx/z,-1500,1500);BM.z=cl(BM.z-dy/z,-1500,1500);bigDraw()};e.onpointerup=e.onpointercancel=e.onlostpointercapture=v=>{P.delete(v.pointerId);pd=0};e.addEventListener('wheel',v=>{v.preventDefault();bigZ(Math.exp(cl(v.deltaY,-120,120)*.002))},{passive:false})}

/* ---------- punti: piccoli premi del volo libero ---------- */
const SC={t:0,sum:0,b:Store.get('best'),nr:1,cl:0,ct:0,low:0,inv:0,ro:0,lo:0,r0:0,l0:0,air:0,gp:new Map(),ls:[],cx:0,cu:0,cs:0,ks:0,kt:-1e9};
/* premi in serie entro 5 secondi: il moltiplicatore sale fino a 5. I singoli colpi a segno non contano per la serie */
const award=(k,v,vars)=>{if(!G.score||open()||!(v>0))return;const n=performance.now(),small=k==='pt.hit';if(!small){SC.cx=n<SC.cu?Math.min(5,SC.cx+1):1;if(SC.cx===1)SC.cs=0;SC.cu=n+5000}v=Math.round(v*(small?1:SC.cx));if(!small)SC.cs+=v;SC.t+=v;SC.sum+=v;if(SC.t>SC.b){SC.b=SC.t;SC.sv=1}if(!small)fx('punto',0,SC.cx);
 const s=t(k,vars),l=SC.ls.at(-1);if(l&&l.t===s&&n-l.at<1600){l.v+=v;l.at=n;l.e.firstChild.textContent='+'+l.v;l.e.classList.remove('off');l.o=0;return}
 const e=el('span',{class:small?'s':k==='pt.dodge'||k==='pt.int'?'big':''},el('b',null,'+'+v),el('em',null,s));$('pts').append(e);SC.ls.push({t:s,v,at:n,e});while(SC.ls.length>2)SC.ls.shift().e.remove();if(!small)comboUI(1)};
const comboUI=p=>{const e=$('combo'),on=SC.cx>1&&performance.now()<SC.cu;if(e.hidden===on)e.hidden=!on;if(!on)return;tx($('cbN'),'×'+SC.cx);tx($('cbS'),'+'+SC.cs);if(p){e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}};
/* la serie finisce: si vede il totale e si riparte da uno */
const comboT=n=>{if(!SC.cx)return;if(n>SC.cu){if(SC.cx>1){fx('combo');flash(t('pt.combo',{x:SC.cx,n:SC.cs}))}SC.cx=0;comboUI();return}if(SC.cx>1)$('cbU').style.transform=`scaleX(${((SC.cu-n)/5000).toFixed(3)})`};
/* ---------- abbattimenti: annuncio al centro ed elenco di chi ha colpito chi ---------- */
const PG={0:'M2 9h13l3-3h4v6h-4l-3-1H9l-2 5H3l2-5H2z',1:'M2 12l5-2h9l6 2-6 2H7zM5 7l4 3H6zM5 17l4-3H6z'},ico=(d,c)=>{const s=document.createElementNS(SVG,'svg'),p=document.createElementNS(SVG,'path');s.setAttribute('viewBox','0 0 24 24');if(c)s.setAttribute('class',c);p.setAttribute('d',d);s.append(p);return s};
const feed=(a,b,w)=>{const f=$('feed'),N=i=>{const e=el('b',null,nameOf(i));e.style.color=col(i);return e},e=el('div',{class:a===Net.me?'me':''},N(a),ico(PG[w?1:0]),N(b));f.prepend(e);while(f.children.length>4)f.lastChild.remove();setTimeout(()=>e.classList.add('off'),5200);setTimeout(()=>e.remove(),5800)};
const killed=(i,w)=>{const n=performance.now();SC.ks=n-SC.kt<14000?SC.ks+1:1;SC.kt=n;const s0=SC.sum;award('pt.kill',150);fx('kill');const mx=mMax(),mg=mx-MS.n;if(mg>0)fx('missili');MS.n=mx;MS.fr=1;rumble(.5,.8,240,2);R3?.shake(.1);const e=$('kill');$('klN').textContent=nameOf(i);$('klS').textContent=SC.ks>1?t('kill.'+Math.min(SC.ks,4)):'';$('klS').hidden=SC.ks<2;$('klM').textContent=(G.score?t('kill.tot',{v:SC.sum-s0,n:fmt(SC.sum)})+(mg>0?' · ':''):'')+(mg>0?t(mg>1?'ms.full':'ms.full1',{n:mg}):'');e.hidden=false;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');clearTimeout(e.tm);e.tm=setTimeout(()=>{e.hidden=true},3000)};
const scOut=()=>{if(SC.sv){SC.sv=0;Store.set('best',SC.b)}},scNew=()=>{scOut();SC.t=0;SC.low=SC.inv=SC.ro=SC.lo=SC.cl=0;SC.cx=0;comboUI();SC.gp.clear()};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const points=(p0,q0,m0,vy,dt,n)=>{if(hold0()){SC.low=SC.inv=SC.ro=SC.lo=SC.cl=0;return}comboT(n);while(SC.ls.length&&n-SC.ls[0].at>2200)SC.ls.shift().e.remove();for(const l of SC.ls)if(n-l.at>1700&&!l.o){l.o=1;l.e.classList.add('off')}if(!R3||!G.score)return;if(S.mode==='crash'){scOut();SC.low=SC.inv=SC.ro=SC.lo=SC.cl=0;return}
 if(S.car&&S.rest>.8&&SC.dk!==S.car.ti){SC.dk=S.car.ti;award('pt.deck',250);fx('applauso')}
 /* atterraggio */if(m0==='fly'&&S.mode==='ground'){const run=Math.abs(S.p[0])<4.2&&S.p[2]<3&&S.p[2]>-96,iv=S.touch?.vs??-vy;/* velocità contro il terreno, non in verticale: vale anche sui pendii */if(SC.air>8&&iv<1.6)award(iv<.7?'pt.smooth':'pt.land',(iv<.7?60:30)+(run?20:0));SC.ro=SC.lo=0;scOut()}
 if(S.mode!=='fly'){SC.air=S.mode==='ground'?0:SC.air;return}SC.air=S.air;
 const u=Sim.rot(S.q,[0,1,0]),u0=Sim.rot(q0,[0,1,0]),f=Sim.rot(S.q,[0,0,-1]),x=Sim.rot(S.q,[1,0,0]);
 /* giri completi attorno alla fusoliera e in verticale */
 const dr=Math.asin(cl(dot(x,u0),-1,1)),dl=Math.asin(cl(dot(f,u0),-1,1)),k=S.stunt?.5:1;
 if(Math.abs(dr)>dt*.8){if(Math.sign(dr)!==Math.sign(SC.ro))SC.ro=0;SC.ro+=dr;SC.r0=0}else if((SC.r0+=dt)>.5)SC.ro=0;
 if(Math.abs(dl)>dt*.7){if(Math.sign(dl)!==Math.sign(SC.lo))SC.lo=0;SC.lo+=dl;SC.l0=0}else if((SC.l0+=dt)>.5)SC.lo=0;
 if(Math.abs(SC.ro)>6.1){SC.ro=0;award('pt.roll',30*k)}if(Math.abs(SC.lo)>6){SC.lo=0;award('pt.loop',50*k)}
 /* passaggio radente e volo rovescio: si premia alla fine */
 const y=S.p[1]-Math.max(Sim.world.h(S.p[0],S.p[2],S.p[1]),0);if(y<1.3&&S.V>8&&S.air>2.5)SC.low+=dt;else{if(SC.low>1.2&&y>=1.3)award('pt.low',Math.min(60,SC.low*12));if(y>=1.3||S.V<=8)SC.low=0}
 if(u[1]<-.55&&!S.stunt)SC.inv+=dt;else{if(SC.inv>1.5)award('pt.invert',Math.min(80,SC.inv*12));SC.inv=0}
 /* passaggi stretti */
 /* dentro una carrozza e di nuovo fuori, in volo; oppure fermi su un treno in corsa */{const c=S.mode==='fly'?Rail.inside(S.p):-1;if(c>=0){if(!(SC.tw>=0)){SC.tw=c;SC.tn=n}}else if(SC.tw>=0){if(S.mode==='fly'&&n-SC.tn<6000&&n-(SC.gp.get('train')||-1e9)>5000){SC.gp.set('train',n);SC.ct=n+1500;award('gap.train',300);fx('porta',side())}SC.tw=-1}
  if(S.air>3&&!S.car)SC.dk=-1}
 for(let i=0;i<R3.gaps.length;i++){const[c0,v,a,b,c,ry,w,h]=R3.gaps[i];if(ry==='h'){/* anello orizzontale: si passa in verticale */if((p0[1]-b)*(S.p[1]-b)>0||p0[1]===S.p[1])continue;const q=Math.hypot(S.p[0]-a,S.p[2]-c);if(q<w||q>h||n-(SC.gp.get(c0)||-1e9)<8000)continue;SC.gp.set(c0,n);SC.ct=n+1500;SC.cl=0;award('gap.'+c0,v,{t:t('gap.'+c0)});fx('porta',side());continue}const s=Math.sin(ry),z=Math.cos(ry),d0=(p0[0]-a)*s+(p0[2]-c)*z,d1=(S.p[0]-a)*s+(S.p[2]-c)*z;if(d0*d1>0||d0===d1||Math.abs(d0)>9)continue;const q=d0/(d0-d1),X=p0[0]+(S.p[0]-p0[0])*q-a,Y=p0[1]+(S.p[1]-p0[1])*q-b,Z=p0[2]+(S.p[2]-p0[2])*q-c;if(Math.abs(X*z-Z*s)>w/2||Math.abs(Y)>h/2)continue;const k2=c0+Math.round(a)+Math.round(c);if(n-(SC.gp.get(k2)||-1e9)<8000)continue;SC.gp.set(k2,n);SC.ct=n+1500;SC.cl=0;const g=t('gap.'+c0),r=u[1]<-.4;award(r?'pt.inv':'gap.'+c0,v*(r?1.5:1),{t:g});fx('porta',side())}
 /* sfiorato qualcosa senza toccarlo */
 if(SC.nr<.75&&S.V>7&&S.air>1.5&&n>SC.ct)SC.cl=n;else if(SC.cl&&SC.nr>=1){if(n-SC.cl>220){SC.cl=0;SC.ct=n+2500;award('pt.close',15)}}
 SC.nr=1};

/* ---------- ciclo ----------
   La fisica va a passi fissi di 1/240 s; l'aereo si disegna nella posizione esatta del fotogramma, senza scatti fra un passo e l'altro. */
let bOn=false,bFull=true,sT=0,pt=0,acc=0,lf=0,rdT=0,ld0=0,est=16.67,drift=0,fps=0,cpu=0,wT=0;const VP=[0,0,0],VQ=[0,0,0,1],P0=[0,0,0],Q0=[0,0,0,1];
/* assetto dopo t secondi alla rotazione attuale: stessa formula della fisica */
const spin=(q,w,t)=>{const h=t/2,[x,y,z,W]=q,[a,b,c]=w;VQ[0]=x+h*(W*a+y*c-z*b);VQ[1]=y+h*(W*b+z*a-x*c);VQ[2]=z+h*(W*c+x*b-y*a);VQ[3]=W-h*(x*a+y*b+z*c);const l=Math.hypot(VQ[0],VQ[1],VQ[2],VQ[3]);for(let k=0;k<4;k++)VQ[k]/=l;return VQ};
const busy3=n=>{if(!$('load').hidden)ld0=n;return n-ld0<2500};
/* i tempi del browser tremano di qualche decimo: si segue il ritmo dello schermo e si recupera piano la differenza */
const clock=raw=>{if(!(raw>0))return 0;if(raw>100){drift=0;return 50}est+=(raw-est)*.04;let d=raw;if(Math.abs(raw-est)<est*.35){d=est+drift*.12;drift=cl(drift+raw-d,-8,8)}else drift=0;return Math.min(d,50)};
const crash=n=>{G.over=true;G.ov=n;if(mt.ph==='on')G.dth++;const h=S.hit||{};/* urto forte: esplode */h.boom=h.boom||!h.shot&&h.sf!=='acqua'&&((h.vs||0)>4||(h.V??S.V)>(h.sf?11:8.5));if(Net.role&&G.guns&&!h.shot&&!h.air&&HL.l>0&&!ally(HL.i)&&mateOf(HL.i)?.k===HL.k){h.by=nameOf(HL.i);Net.kill(HL.i,HL.w);feed(HL.i,Net.me,HL.w)}HL.l=0;
 const big=h.shot||h.boom;R3?.debris(S);R3?.shake((big?1.1:.5)/(1+camD(S.p)*.3));fx(big?'esplosione':h.sf==='acqua'?'tonfo':'urto',side(),camD(S.p));rumble(1,big?.9:.5,big?480:300,3)};
const strike=o=>{S.mode='crash';S.hit={...o,thr:S.pw,al:0,pitch:0,roll:0}};
function frame(n){requestAnimationFrame(frame);const c0=performance.now(),raw=n-pt;pt=n;if(RP.on){replayT(n,raw);return}fps+=(1000/Math.max(raw,1)-fps)*.05;const dt=clock(raw)/1000;/* in pausa da soli si ferma anche il mondo: il treno non scappa da sotto l'aereo. In stanza l'ora è di tutti */if(G.pause&&!Net.role&&!pre()&&wT)Net.hold(wT);else wT=Net.clock();R3?.tick(wT);mtTick(n);
 pads(dt);keys(dt);const pl=mates(n,dt);
 I.bo=!open()&&!bigOn&&(KH('boost')||PH('boost')||!!GN.bt);
 if(!G.pause){
  if(G.tx&&G.plane&&!G.bound){if(I.thr>.92)G.up=true;if(G.up&&I.thr<.04){G.bound=true;G.up=false;beep(2);flash(t('msg.paired'))}}
  S.lost=!G.tx||!G.bound||Math.hypot(S.p[0],S.p[2])>1400||S.p[1]>700;
  if(G.arm&&S.mode==='fly'){if(Math.abs(I.rx)>.5){S.stunt={k:'roll',s:Math.sign(I.rx),a:0,t:0};G.arm=false}else if(I.ry<-.5){S.stunt={k:'loop',s:1,a:0,t:0};G.arm=false}}
  P0[0]=S.p[0];P0[1]=S.p[1];P0[2]=S.p[2];const m0=S.mode,vy=S.v[1],q0=Q0;for(let k=0;k<4;k++)q0[k]=S.q[k];acc+=dt;HL.l-=dt;while(acc>=1/240){const h=S.head;Sim.world.e=1/240-acc;Sim.step(S,I,1/240);acc-=1/240;if(S.mode==='fly'&&!S.stunt)G.turn+=wrap(S.head-h)}
  if(HL.l>0&&(S.rest>.8||S.mode==='ground'&&S.hp>=100))HL.l=0;/* riparato a terra: il vecchio colpo non conta più */
  if(R3&&S.mode==='fly'){if(R3.treeHit(P0,S.p))strike({tree:1});const h=S.mode==='fly'?R3.touch(P0,S.p,S.q):[0,1];if(h[0])strike({obj:1});SC.nr=h[1]}
  else if(R3&&S.mode==='ground'&&m0==='ground'&&S.V>4&&R3.touch(P0,S.p,S.q)[0])strike({obj:1});
  if(S.bo>.4&&!bOn){bOn=true;fx('boost',side(),camD(S.p));rumble(.45,.35,180)}else if(S.bo<.1)bOn=false;if(S.bf>=1&&!bFull){bFull=true;if(S.mode==='fly')fx('pieno')}else if(S.bf<.9)bFull=false;
  if(S.mode==='fly')bumps(pl,n,P0,dt);points(P0,q0,m0,vy,dt,n);
  if(S.mode==='crash'){S.pw=0;S.stunt=null;if(!G.over)crash(n)}
  if(G.over&&Net.role&&n-G.ov>(S.hit?.shot||S.hit?.boom?4200:3200))reset();
  if(S.mode!==lm0){if(lm0==='fly'&&S.mode==='ground'){fx('tocco',side());{/* più forte se l'atterraggio è duro */const k=cl((S.touch?.vs??1)/2.3,.15,1);rumble(.2+.5*k,.15+.25*k,90+90*k,2)}if(SC.air>15)fx('applauso',0)}lm0=S.mode}
  if(G.lesson>=0&&G.bound&&G.lesson<LES.length-1&&LES[G.lesson][0]()){G.lesson++;G.turn=0;beep()}}
 if(R3&&G.q==='auto'&&!document.hidden&&$('load').hidden&&!busy3(n))pace(n-lf);lf=n;
 guns(n,dt,pl);feel(n);sense(n);if(R3){R3.setMates(pl,dt);if(G.snd&&Snd.on){const e=R3.eye();SO.pl=G.pl;SO.lx=I.lx;SO.p=S.p;SO.v=S.v;SO.q=S.q;SO.pw=S.pw;SO.V=S.V;SO.mode=S.mode;SO.al=S.al;SO.hp=S.hp;SE.time=G.time;SE.wind=I.wind;SE.x=e.p[0];SE.y=e.p[1];SE.z=e.p[2];Snd.update(Object.assign(SO,S,{pl:G.pl,lx:I.lx}),pl.filter(m=>m.on&&!m.crash),e,SE,dt,G.pause||G.menu)}}
 if(Replay.on&&!G.pause){if(Replay.tick(dt,S,I,G,pl,MS.L,wT))recEnd(1);else recTick(Replay.time)}if(RQ.on&&(open()||bigOn))rq(false);scrTick(raw);
 post(n);ui();hud(n,dt);if(n-sT>500){sT=n;const e=$('stat'),on=Store.get('stats');if(e.hidden===on)e.hidden=!on;if(on){const p=[...Net.pals.values()].filter(q=>q.ok).map(q=>q.rtt);tx(e,Math.round(fps)+' FPS'+(Net.role?' · '+(p.length?Math.round(Math.max(...p))+' ms':'– ms'):''))}}
 if(R3){const w=innerWidth;R3.frame(!open()||w<=900?0:scr==='home'?(G.menu===1?Math.min(420,w*.3):0):$('panel').offsetWidth,!open()&&w<=900&&w<innerHeight&&G.tp?innerHeight-$('low').getBoundingClientRect().top:0);
  {const keep=S.p,kq=S.q;if(!G.pause&&(S.mode==='fly'||S.mode==='ground')){VP[0]=keep[0]+S.v[0]*acc;VP[1]=keep[1]+S.v[1]*acc;VP[2]=keep[2]+S.v[2]*acc;S.p=VP;if(S.mode==='fly')S.q=spin(kq,S.w,acc)}R3.draw(S,I,G,dt);S.p=keep;S.q=kq}marks(pl,n);if(n-rdT>90){rdT=n;radar()}}
 cpu+=(performance.now()-c0-cpu)*.05}
const SO={},SE={};
let hidT=0;document.addEventListener('visibilitychange',()=>{clearTimeout(hidT);if(document.hidden){hideM();const f=()=>{if(document.hidden&&!open()&&!RP.on&&!pre()&&!G.over&&S.mode!=='crash'){HL.l=0;openMenu('home',1);post(performance.now(),1)}};/* in combattimento nascondere la scheda non è una via d'uscita: si resta bersaglio finché la finestra non scade */if(fight())hidT=setTimeout(f,Math.max(1,HL.l)*1000);else f();SCR.r?.hold(true);/* il ciclo sta per fermarsi: gli altri devono sapere subito che sono in pausa */post(performance.now(),1);Snd.sleep(true)}else Snd.sleep(false)});
/* #perf nell'indirizzo mostra quanto costa ogni passaggio alla scheda video */
if(R3){const on=()=>location.hash==='#perf',upd=()=>{R3.misura=on();let e=$('perf');if(!on()){e?.remove();return}if(!e){e=el('pre',{id:'perf'});document.body.append(e)}const L=Object.entries(R3.tempi()).sort((a,b)=>b[1]-a[1]);e.textContent=L.map(([n,v])=>v.toFixed(2).padStart(6)+' ms  '+n).join('\n')+'\n'+L.reduce((a,[,v])=>a+v,0).toFixed(2).padStart(6)+' ms  '+t('perf.gpu')+'\n'+cpu.toFixed(2).padStart(6)+' ms  '+t('perf.cpu')+'\n'+t('perf.fps',{n:fps.toFixed(0).padStart(6),s:R3.size.join('x')})};addEventListener('hashchange',upd);setInterval(()=>{if(on())upd()},500)}

/* ---------- cameraman: la clip registrata, rivista da un drone ----------
   Il volo resta fermo dov'era. La scena riceve gli stessi dati di sempre, ma letti dalla clip: aerei, colpi, missili, scoppi e ora della festa */
const RP={on:false,t:0,play:false,sp:1,mode:'free',ex:0,stop:false,a:0,b:0,z:0,wT:0,pb:[],dt:0,last:0,msg:0},RG={menu:0,cam:3,led:true,plane:true,smoke:false,pause:false,nohud:true,drone:null},RI={lx:0,wind:0};
const rpSay=(m,bad)=>{const e=$('rpM');e.textContent=m||'';e.hidden=!m;e.classList.toggle('bad',!!bad)};
const rpUI=()=>{const d=Replay.dur();$('rpP').textContent=RP.play?'❚❚':'▶';$('rpP').setAttribute('aria-label',t(RP.play?'rp.pause':'rp.play'));$('rpT').textContent=mmss(RP.t)+' / '+mmss(Math.round(d));if(document.activeElement!==$('rpS')||RP.play)$('rpS').value=Math.round(RP.t/(d||1)*1000);seg('rpV',RP.sp);seg('rpK',RP.mode);press('rpL',Replay.Dr.track);$('rpL').hidden=RP.mode!=='free';$('rpH').textContent=t(RP.mode==='free'?gpOn?'rp.h.pad':touchy?'rp.h.touch':'rp.h.key':'rp.h.auto')};
/* eventi fra due istanti: gli stessi effetti e gli stessi suoni del volo vero */
const rpFire=(a,b,mute)=>Replay.fire(a,b,(k,p,v,x,y)=>{const P=[p[0],p[1],p[2]],V=[v[0],v[1],v[2]],s=(n,...r)=>mute||fx(n,side(P),camD(P),...r);if(k===Replay.SHOT){R3.flash(P,V.map(c=>c*.06));s('colpo',1)}else if(k===Replay.SPARK)R3.spark(P,Replay.KIND[x]);else if(k===Replay.BLAST){R3.blast(P);s('scoppio')}else if(k===Replay.WRECK){R3.debris({p:P,v:V,hit:{boom:!!x,sf:y?'acqua':''}});s(x?'esplosione':y?'tonfo':'urto')}});
/* salto nella clip: via fumo e rottami del punto di prima. Quelli di uno schianto di poco fa si rimettono per terra */
const rpSeek=v=>{const d=Replay.dur();RP.t=cl(v,0,d);/* gli amici già abbattuti in quel punto non esplodono di nuovo */Replay.at(RP.t);R3.setMates(Replay.mates,0);R3.clear(true);let w=-1;Replay.fire(RP.t-20,RP.t,(k,p,q,x,y,at)=>{if(k===Replay.WRECK)w=at});if(w>=0){RP.pl=Replay.at(w).pl;R3.setPlane(RP.pl);rpFire(w-1e-4,w,1);R3.settle(Math.min(6,RP.t-w))}rpUI()};
const rpCam=(t,live,dt)=>RP.mode==='auto'?Replay.auto(t):live?Replay.drone(RP.q,dt,Replay.pos(t,RP.l)):Replay.shot(t);RP.q={f:0,r:0,u:0,a:0,b:0,z:0,s:1};RP.l=[0,0,0];
/* disegna l'istante t; dt è il tempo di clip trascorso dall'immagine prima */
const rpDraw=(tt,dt,cam)=>{const s=Replay.at(tt);if(s.pl!==RP.pl){RP.pl=s.pl;R3.setPlane(s.pl)}Net.role||Net.hold(s.wT);R3.tick(s.wT);R3.setMates(Replay.mates,dt);R3.shots=Replay.shots(tt);R3.missiles=Replay.missiles;RG.led=s.led;RG.smoke=s.smoke;RG.pause=!(dt>0);RG.drone=cam;RI.lx=s.lx;RI.wind=s.wind;R3.draw(s,RI,RG,dt)};
const replayOn=()=>{if(RP.on||!Replay.has||!R3||!R3.mini||!$('load').hidden||stuck('r'))return;if(Replay.on)recEnd();if(SCR.on)scrEnd();RP.wT=wT;RP.tt=G.title;if(open()){G.title=false;show(null);label()}paus(true);HL.l=0;for(const k in kb)delete kb[k];I.lx=I.rx=I.ry=0;document.activeElement?.blur?.();
 RP.on=true;RP.pl=G.pl;RP.play=false;RP.a=RP.b=RP.z=0;RP.pb=[];$('app').classList.add('replay');$('rp').hidden=false;rpSay('');MS.L.length=GN.L.length=0;R3.frame(0,0);Replay.at(0);Replay.plan({h:(x,z,y)=>Sim.world.h(x,z,y),near:R3.near,wall:R3.wall});Replay.from(Replay.auto(0));RP.mode='free';rpSeek(0);RP.play=true;rpUI()};
/* uscita: si rimette ogni cosa com'era, e degli aerei della clip non resta niente in memoria */
const replayOff=()=>{if(!RP.on||RP.ex)return;RP.on=false;$('app').classList.remove('replay');$('rp').hidden=true;R3.setMates([],0);R3.shots=R3.missiles=[];R3.clear(true);R3.setPlane(G.pl);if(!Net.role){Net.hold(RP.wT);wT=RP.wT}R3.tick(wT);recUI();if(G.over)reset();G.title=RP.tt;openMenu(mt.sh?'result':'home',1);mt.sh=0};
const rpMode=m=>{if(m===RP.mode)return;if(m==='free')Replay.from(Replay.auto(RP.t));RP.mode=m;rpUI()},rpPlay=()=>{if(RP.ex)return;if(!RP.play&&RP.t>=Replay.dur()-.02)rpSeek(0);RP.play=!RP.play;rpUI()},rpTrack=()=>{const d=Replay.Dr;d.track=!d.track;d.oy=d.ox=0;d.ty=d.y;d.tx=d.x;rpUI()},rpStep=d=>{rpSeek(RP.t+d)};
const RK={Space:rpPlay,Enter:rpPlay,ArrowLeft:()=>rpStep(-2),ArrowRight:()=>rpStep(2),KeyT:()=>RP.mode==='free'&&rpTrack(),KeyC:()=>rpMode(RP.mode==='free'?'auto':'free'),Escape:()=>replayOff(),Home:()=>rpSeek(0)},RM=['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ShiftLeft'];
const rpKey=e=>{if(RP.ex){if(e.code==='Escape'&&!e.repeat)RP.stop=true;return}const c=e.code;if(c===BK.hud){if(!e.repeat)hudOff(!Store.get('nohud'),1);e.preventDefault();return}if(c==='Tab'||e.target.id==='rpS'&&/^Arrow|Home|End/.test(c))return;if((c==='Enter'||c==='Space')&&e.target.tagName==='BUTTON')return;if(RM.includes(c)){kb[c]=1;e.preventDefault()}else if(RK[c]&&(!e.repeat||c.startsWith('Arrow'))){e.preventDefault();RK[c]()}};
/* leve e tasti del controller nel replay: volo del drone a sinistra, testa a destra, grilletti per lo zoom */
const PB={0:rpPlay,1:()=>replayOff(),3:()=>rpMode(RP.mode==='free'?'auto':'free'),9:()=>replayOff(),11:()=>RP.mode==='free'&&rpTrack(),14:()=>rpStep(-2),15:()=>rpStep(2)};
function rpPad(q,dt){let g=null;try{g=[...navigator.getGamepads()].find(p=>p&&p.connected&&!(REAL.test(p.id)&&p.mapping!=='standard'))}catch{}if(!g)return;const{b,a}=norm(g),z=v=>Math.abs(v||0)<.1?0:(v-Math.sign(v)*.1)/.9;if(a.some(v=>Math.abs(v)>.2)||b.some(v=>v>.5))padCur(1);if(!gpOn){gpOn=true;rpUI()}
 b.forEach((v,i)=>{const p=v>.5,on=p&&!RP.pb[i];RP.pb[i]=p;pb[i]=p;if(on&&PB[i]&&RP.on&&!RP.ex)PB[i]()});q.f-=z(a[1]);q.r+=z(a[0]);q.u+=(b[5]||0)-(b[4]||0);const k=Replay.Dr.f*.034*dt;q.a-=z(a[2])*k;q.b-=z(a[3])*k;q.z+=((b[6]||0)-(b[7]||0))*dt*1.3}
function replayT(n,raw){const dt=clock(raw)/1000;mates(n,dt);post(n);if(RP.ex)return;const q=RP.q,K=c=>kb[c]?1:0;q.f=K('KeyW')-K('KeyS');q.r=K('KeyD')-K('KeyA');q.u=K('KeyE')-K('KeyQ');q.s=K('ShiftLeft')?3:1;q.a=RP.a;q.b=RP.b;q.z=RP.z;RP.a=RP.b=RP.z=0;rpPad(q,dt);if(!RP.on)return;for(const k of['f','r','u'])q[k]=cl(q[k],-1,1);
 const d=Replay.dur(),t0=RP.t;let h=0;if(RP.play){RP.t=Math.min(d,t0+dt*RP.sp);h=RP.t-t0;rpFire(t0,RP.t);if(RP.t>=d)RP.play=false}const c=rpCam(RP.t,1,dt);if(RP.mode==='free')Replay.take(t0,RP.t);rpDraw(RP.t,h,c);
 if(G.snd&&Snd.on){const e=R3.eye(),s=Replay.at(RP.t);SE.time=G.time;SE.wind=s.wind;SE.x=e.p[0];SE.y=e.p[1];SE.z=e.p[2];Snd.update(Object.assign(SO,s,{p:s.p,v:s.v}),Replay.mates.filter(m=>!m.crash),e,SE,dt,!RP.play)}
 if(n-RP.last>150||!RP.play&&RP.was){RP.last=n;rpUI()}RP.was=RP.play}
/* ---------- esportazione ---------- */
/* ritmo dello schermo: il valore comune più vicino a quello misurato, o quello subito sopra se il gioco sta andando più piano */
const hz=()=>{const f=1000/est;return[60,75,90,100,120,144,165,240].find(v=>v>=f*.96)||240};
/* v il drone, s lo schermo: stesse voci, impostazioni separate. Il drone riprende in 16:9; lo schermo tiene la forma di quello che si vede, col lato corto a 720 o 1080 */
const vSize=p=>{const res=Store.get(p+'res'),F=Store.get(p+'fps'),c=$('gl'),b=+Store.get(p+'bit')*1e6,f=F==='native'?p==='s'?0:hz():+F;let w=c.width,h=c.height;if(res!=='native'){const s=+res,L=s*(p==='s'?Math.max(w,h)/Math.min(w,h):16/9),wide=p==='s'?w>=h:innerWidth>=innerHeight;[w,h]=wide?[L,s]:[s,L]}/* H.264 vuole misure pari; la lettura dello schermo una larghezza multipla di 4 */return{w:Math.round(w)&(p==='s'?~3:~1),h:Math.round(h)&~1,f,b}};
const vName=()=>{const z=new Date(),p=L=>L.map(v=>String(v).padStart(2,'0'));return'skyfair-'+p([z.getFullYear(),z.getMonth()+1,z.getDate()]).join('-')+'-'+p([z.getHours(),z.getMinutes(),z.getSeconds()]).join('')};
const rpExport=async()=>{if(RP.ex||!RP.on)return;const{w,h,f,b}=vSize('v'),d=Replay.dur(),sp=RP.sp,total=Math.max(1,Math.round(d/sp*f)),nm=vName();
 RP.ex=1;RP.play=false;RP.stop=false;rpSay('');const k0=await Video.kind(w,h,f,b);if(!k0){RP.ex=0;rpSay(t('rp.x.no'),1);return}let out;try{out=await Video.target(Store.get('vsave'),nm+'.'+k0.ext,k0.type)}catch{out=null}if(!out){RP.ex=0;return}
 const t0=RP.t,bar=v=>{$('rpU').style.transform=`scaleX(${v.toFixed(3)})`;$('rpN').textContent=Math.round(v*100)+'%'};$('app').classList.add('export');$('rpG').hidden=false;bar(0);let r=null,bad=false;
 try{R3.video(w,h,G.q==='lite'||G.q==='0'?0:f<60?4:f<100?2:0);rpSeek(0);let last=0;/* due immagini a vuoto: la scena alla nuova misura si assesta prima del primo fotogramma */for(let i=0;i<2;i++)rpDraw(0,0,rpCam(0));
  r=await Video.run(k0,{canvas:$('gl'),w,h,fps:f,bits:b,total,out,stopped:()=>RP.stop,step:bar,draw:i=>{const v=Math.min(d,i/f*sp);rpFire(last,v,1);rpDraw(v,i?v-last||1e-4:0,rpCam(v));last=v}});if(r){const q=await out.done(nm+'.'+k0.ext,k0.type);rpSay(t('rp.x.'+q.where,{f:q.name,d:q.label||'',s:(r.size/1e6).toLocaleString(I18n.lang,{maximumFractionDigits:1}),n:r.frames,c:r.codec}))}else{await out.drop();rpSay(t('rp.x.stop'))}}
 catch(e){console.error('video',e);bad=true;await out.drop?.();rpSay(t('rp.x.err'),1)}
 R3.video(0);$('app').classList.remove('export');$('rpG').hidden=true;RP.ex=0;rpSeek(t0);return bad?null:r};
$('rpP').onclick=rpPlay;$('rpS').oninput=()=>{RP.play=false;rpSeek($('rpS').value/1000*Replay.dur())};$('rpL').onclick=rpTrack;$('rpX').onclick=()=>replayOff();$('rpE').onclick=()=>rpExport();$('rpC').onclick=()=>{RP.stop=true};$('hRep').onclick=$('rpO').onclick=()=>replayOn();
/* impostazioni del video */
const vidUI=()=>{recUI();const L={rB:['vbit',['4','8','16','24'],k=>t('v.b.'+k)+' · '+k+' Mbps'],rF:['vfps',['30','60','native'],k=>k==='native'?t('v.natf')+' · '+hz()+' fps':k+' fps'],rR:['vres',['720','1080','native'],k=>k==='native'?t('v.nat'):k+'p'],rD:['vmax',['30','60','120','180','300'],k=>mmss(+k)],rW:['vsave',Video.pick?['down','ask','dir']:['down'],k=>t('v.w.'+k)],
  zB:['sbit',['4','8','16','24'],k=>t('v.b.'+k)+' · '+k+' Mbps'],zF:['sfps',['30','60','native'],k=>k==='native'?t('v.natf'):k+' fps'],zR:['sres',['720','1080','native'],k=>k==='native'?t('v.nat'):k+'p'],zD:['smax',['30','60','120','180','300'],k=>mmss(+k)],zW:['ssave',Video.pick?['down','dir']:['down'],k=>t('v.w.'+k)]};
 for(const[id,[k,V,f]]of Object.entries(L)){chips(id,V.map(v=>[v,f(v)]),async v=>{/* cartella già scelta ma da riconfermare: basta un sì, senza sceglierla di nuovo */if(/save$/.test(k)&&v==='dir'&&!(Video.folder.name&&!await Video.folder.ok()?await Video.folder.grant():await Video.folder.choose()))return;Store.set(k,v);vidUI()});seg(id,Video.pick||!/save$/.test(k)?Store.get(k):'down')}
 $('rBn').textContent=t('v.mb',{n:+Store.get('vbit')*7.5});$('zBn').textContent=t('v.mb',{n:+Store.get('sbit')*7.5});const wn=(id,k)=>{const w=Video.pick?Store.get(k):'down';$(id).textContent=t(w==='dir'&&!Video.folder.name?'v.w.none':!Video.pick?'v.w.only':'v.w.'+w+'.d',{d:Video.folder.name});return w==='dir'&&!!Video.folder.name};wn('rWn','vsave');if(wn('zWn','ssave'))Video.folder.ok().then(v=>{if(!v&&Store.get('ssave')==='dir')$('zWn').textContent=t('v.w.again',{d:Video.folder.name})});
 chips('rpV',['0.25','0.5','1','2'].map(k=>[k,k.replace('.',I18n.lang==='it'?',':'.')+'×']),v=>{RP.sp=+v;rpUI()});chips('rpK',['free','auto'].map(k=>[k,t('rp.m.'+k)]),rpMode);rpUI()};Video.folder.load().then(()=>{if(Video.folder.name)vidUI()});

/* ---------- volo in compagnia ---------- */
let INV=null;const ML=[],mateOf=i=>ML.find(m=>m.id===i);
/* cosa sanno di me gli altri. Si prepara a ogni immagine; quando spedirlo lo decide net.js, due volte al secondo se sono fermo nel menu */
const OUT={p:null,q:null,v:null,pw:0,el:0,ail:0,lx:0,fl:0,pl:'',hp:100,ko:0,pt:0,de:0,mn:0,t:0},ZERO=[0,0,0];
const post=(n,f)=>{if(!Net.role)return;const o=OUT;o.t=performance.now();o.p=S.p;o.q=S.q;o.v=G.pause?ZERO:S.v;o.pw=G.pause?0:S.pw;o.el=S.el;o.ail=S.ail;o.lx=I.lx;o.pl=G.pl;o.hp=S.hp;o.ko=G.ko;o.pt=SC.sum;o.de=G.dth;o.mn=G.mn;o.fl=(S.mode==='fly'||S.mode==='ground'?1:0)|(S.mode==='crash'?2:0)|(G.led?4:0)|(G.smoke?8:0)|(G.title?0:16)|(GN.on?32:0)|(safe()?64:0)|(S.mode==='crash'&&S.hit?.boom?128:0)|(S.bo>.3?256:0)|(G.pause&&!G.title?512:0);Net.pump(G.pause?500:0,f)};Net.on.pull=()=>{if(!OUT.p)return null;if(GN.on)GN.ps=performance.now();return OUT};
/* gli altri aerei, disegnati dove sono adesso e non dove erano: dall'ultimo messaggio si prosegue con velocità, accelerazione
   e rotazione, poi la posizione mostrata raggiunge quella stimata senza scatti. Gli stessi dati servono agli urti. */
const qm=(a,b,o)=>{const[x,y,z,w]=a,[X,Y,Z,W]=b;o[0]=w*X+x*W+y*Z-z*Y;o[1]=w*Y-x*Z+y*W+z*X;o[2]=w*Z+x*Y-y*X+z*W;o[3]=w*W-x*X-y*Y-z*Z;return o},qt=[0,0,0,1],qd=[0,0,0,1];
function mates(n,dt){for(let i=ML.length-1;i>=0;i--)if(Net.pals.get(ML[i].id)?.k!==ML[i].k)ML.splice(i,1);
 for(const[i,p]of Net.pals){let m=mateOf(i);if(!m)ML.push(m={id:i,k:p.k,n:p.n,on:false,p:[0,-99,0],q:[0,0,0,1],v:[0,0,0],a:[0,0,0],w:[0,0,0],s:null,pl:'f22',hp:100,age:0});const s=p.s;if(!s)continue;
  if(s!==m.s){const o=m.s,h=o?(s.c-o.c)/1000:0;if(h>.02&&h<.4){for(let k=0;k<3;k++)m.a[k]=cl((s.v[k]-o.v[k])/h,-30,30);/* rotazione fra gli ultimi due stati */qt[0]=-o.q[0];qt[1]=-o.q[1];qt[2]=-o.q[2];qt[3]=o.q[3];qm(s.q,qt,qd);const g=qd[3]<0?-1:1,l=Math.hypot(qd[0],qd[1],qd[2]),r=l>1e-5?2*Math.atan2(l,qd[3]*g)*g/l/h:0;for(let k=0;k<3;k++)m.w[k]=cl(qd[k]*r,-11,11)}else m.a.fill(0),m.w.fill(0);const f=s.fl;m.fly=!!(f&1);m.crash=!!(f&2);m.led=!!(f&4);m.smoke=!!(f&8);m.fire=!!(f&32);m.safe=!!(f&64);m.bm=!!(f&128);m.bst=!!(f&256);m.pz=!!(f&512);m.pl=s.pl;m.hp=s.hp;/* conti di un'altra partita non valgono in questa */{const k=!G.mn||s.mn===G.mn;m.ko=k?s.ko:0;m.pt=k?s.pt:0;m.de=k?s.de:0}m.n=p.n;m.s=s}
  /* età del dato: con gli orologi confrontati è esatta, altrimenti si stima dal tempo di arrivo */
  m.tm=team(i)+1;const age=cl(p.ok?n+p.off-s.c:n-p.at+60,0,1500);m.age=age;const live=!m.crash&&m.fly,e=live?Math.min(age,450)/1000:0,er=Math.min(e,.22),v=s.v;m.on=!!(s.fl&16)&&n-p.at<12000;
  const T0=s.p[0]+v[0]*e+m.a[0]*e*e*.5,T1=Math.max(s.p[1]+v[1]*e+m.a[1]*e*e*.5,Sim.world.h(s.p[0],s.p[2],s.p[1])),T2=s.p[2]+v[2]*e+m.a[2]*e*e*.5;
  if(live&&age<450)for(let k=0;k<3;k++)m.p[k]+=v[k]*dt;const d0=T0-m.p[0],d1=T1-m.p[1],d2=T2-m.p[2],c=Math.hypot(d0,d1,d2)>7||!live?1:1-Math.exp(-dt*9);m.p[0]+=d0*c;m.p[1]+=d1*c;m.p[2]+=d2*c;
  {const x=m.w[0]*er,y=m.w[1]*er,z=m.w[2]*er,l=Math.hypot(x,y,z),h=l>1e-6?Math.sin(l/2)/l:0;qt[0]=x*h;qt[1]=y*h;qt[2]=z*h;qt[3]=Math.cos(l/2);qm(qt,s.q,qd);const g=qd[0]*m.q[0]+qd[1]*m.q[1]+qd[2]*m.q[2]+qd[3]*m.q[3]<0?-1:1,k=c===1?1:1-Math.exp(-dt*14);let L=0;for(let j=0;j<4;j++){m.q[j]+=(qd[j]*g-m.q[j])*k;L+=m.q[j]*m.q[j]}L=Math.sqrt(L)||1;for(let j=0;j<4;j++)m.q[j]/=L}
  for(let k=0;k<3;k++)m.v[k]=v[k];m.V=Math.hypot(v[0],v[1],v[2]);const f=1-Math.exp(-dt*12);m.pw=(m.pw||0)+(s.pw-(m.pw||0))*f;m.bo=(m.bo||0)+((m.bst&&live?1:0)-(m.bo||0))*f;m.el=(m.el||0)+(s.el-(m.el||0))*f;m.ail=(m.ail||0)+(s.ail-(m.ail||0))*f;m.lx=s.lx;
  const q=m.q,fx=-2*(q[0]*q[2]+q[3]*q[1]),fy=2*(q[3]*q[0]-q[1]*q[2]),fz=2*(q[0]*q[0]+q[1]*q[1])-1;m.al=m.V>1?Math.acos(cl((fx*v[0]+fy*v[1]+fz*v[2])/m.V,-1,1)):0}
 return ML}
const nameOf=i=>i===Net.me?t('mp.you'):Net.pals.get(i)?.n||t('mp.pilot');
const li=(i,...k)=>{const d=el('i',{class:'dot'});d.style.background=team0(i);return el('li',null,d,...k)};
/* tabellone: in testa chi ha più abbattimenti. Si vede anche in cabina */
const board=()=>{const b=$('board');b.hidden=!Net.role;if(!Net.role||open())return;const L=[[Net.me,t('mp.you'),null,S.mode==='crash',G.ko,S.hp,SC.sum],...ML.map(m=>[m.id,m.n,m,m.crash,m.ko||0,m.hp,m.pt||0])].sort((a,b)=>b[4]-a[4]||b[6]-a[6]||a[0]-b[0]),x=$('bl');while(x.children.length>L.length)x.lastChild.remove();
 L.forEach(([i,nn,m,c,k,hp,pp],j)=>{let r=x.children[j];if(!r){r=el('li',null,el('i',{class:'pc'}),el('div',null,el('b'),el('span')),el('i',{class:'ph'},el('u')),el('strong'),el('em'));x.append(r)}const[pc,tb,ph,st,em]=r.children;tx(em,fmt(pp));r.className=(m?'':'me')+(c?' ko':'');pc.style.background=col(i);tx(tb.children[0],nn);tx(tb.children[1],c?t('mp.down'):!m?t('mp.host'+(Net.role==='host'?'':'0')):!m.on?t('mp.joining'):m.pz?t('mp.paused'):Math.round(Math.hypot(m.p[0]-S.p[0],m.p[1]-S.p[1],m.p[2]-S.p[2]))+' m');ph.hidden=!G.guns;ph.firstChild.style.transform=`scaleX(${(c?0:hp/100).toFixed(2)})`;ph.classList.toggle('lo',hp<35);st.hidden=!G.guns;tx(st,String(k))})};
/* ---------- squadre e partite a tempo ----------
   Decide chi ospita e lo stato arriva a tutti (match.js). Se la stanza passa di mano, chi la eredita ha già squadre, tempo e punteggi. */
const slots=()=>[Net.me,...Net.pals.keys()],mnOf=m=>m.n%255+1,team0=i=>MT.f&&MT.T[i]>=0?Match.TEAM[MT.T[i]]:Match.PAL[i%6];
const mph=()=>MT.s===1&&!Net.timed?'pre':Match.phase(MT,wT);
/* righe di classifica di chi è in stanza adesso */
const mtRows=()=>{const k=mnOf(MT),L=[[Net.id,Net.name,MT.f?MT.T[Net.me]:-1,G.mn===k?G.ko:0,G.mn===k?G.dth:0,G.mn===k?Math.round(SC.sum):0]];for(const p of Net.pals.values()){const s=p.s?.mn===k?p.s:null;L.push([p.k,p.n,MT.f?MT.T[p.id]:-1,s?.ko||0,s?.de||0,s?.pt||0])}return L};
/* chi ospita cambia lo stato su una copia, lo applica e lo spedisce */
const mtDo=f=>{if(Net.role!=='host')return;const m=structuredClone(MT);f(m);mtSet(m);Net.match(MT)};
const mtClear=()=>{MS.L.length=0;MS.k=0;MS.c=null;HL.l=0;HA.clear();GN.L.length=0};
function mtSet(m){const o=MT;MT=m;if(m.s===1&&G.mn!==mnOf(m))mtBegin(m);else if(m.s===2&&o.s!==2)mtOver();else if(!m.s&&o.s)mtFree();mt.ph=mph();nui();mtRes()}
/* una partita nuova: abbattimenti e punti da zero; quelli del volo libero tornano dopo */
function mtBegin(m){mt.fr=mt.fr||{ko:G.ko,sum:SC.sum};G.ko=G.dth=0;G.mn=mnOf(m);scNew();SC.sum=0;mt.sh=0;mt.cd=mt.tk=-1;mtClear();$('feed').replaceChildren();$('kill').hidden=true;gunR();bigMap(false);
 /* chi entra a partita cominciata è appena partito: non lo si rimanda indietro */
 if(Net.timed&&Net.clock()>m.a+1)return;S.hp=100;S.bat=1;MS.fr=1;MS.n=mMax();if(document.hidden||RP.on)return;if(open())closeMenu();if(m.z||G.over||pre())reset()}
function mtOver(){scOut();mtClear();if(RP.on){mt.sh=1;return}mtRes();openMenu('result',1)}
function mtFree(){if(mt.fr){G.ko=mt.fr.ko;SC.sum=mt.fr.sum;mt.fr=null}G.mn=G.dth=0;mt.sh=0;if(scr==='result')closeMenu();flash(t('mt.free'))}
const mtReset=()=>{MT=Match.fresh();if(mt.mk&&Net.role==='host')Object.assign(MT,Store.get('match'));mt.mk=0;mt.ph='';mt.fr=null;mt.sh=0;G.mn=G.dth=0;if(scr==='result')show('home')};
/* qualcuno arriva: se è chi era uscito vale la sua riga nuova; entra nella squadra con meno piloti */
function mtSeat(i,k){MT.G=MT.G.filter(r=>r[0]!==k);if(Net.role==='host')mtDo(m=>Match.deal(m,slots()))}
/* qualcuno esce: quello che ha fatto resta nel conto della sua squadra. Se ne prende nota tutti, così il conto sopravvive anche a chi ospita */
function mtGone(p){if(MT.s===1&&p.s&&p.s.mn===mnOf(MT)&&!MT.G.some(r=>r[0]===p.k)){if(MT.G.length>=Match.ROWS){const r=MT.G.shift();if(r[2]>=0){MT.B[r[2]]+=r[3];MT.P[r[2]]+=r[5]}}MT.G.push([p.k,p.n,MT.f?MT.T[p.id]:-1,p.s.ko,p.s.de,p.s.pt])}MT.T[p.id]=-1}
/* una volta al secondo, anche con la scheda nascosta */
function mtBeat(){if(Net.role!=='host')return;if(!mtEnd())Net.match(MT)}mtBeat.q=()=>{if(Net.role==='host'&&MT.s===1)mtEnd()};
/* tempo scaduto: un attimo perché arrivino gli ultimi abbattimenti, poi il risultato ufficiale, uguale per tutti */
function mtEnd(){if(MT.s!==1||Net.clock()<MT.e+Match.GRACE)return false;mtDo(m=>{const A=Match.all(m,mtRows()),q=Match.teams(m,A);m.R=Match.rank(A).slice(0,Match.ROWS);m.G=[];m.B=[0,0,0];m.P=[0,0,0];for(const r of Match.teams(m,m.R)){const z=q.find(z=>z.t===r.t);m.B[r.t]=z.k-r.k;m.P[r.t]=z.p-r.p}m.s=2});return true}
const mtCan=()=>{const L=slots();return L.length>1&&(!MT.f||Match.size(MT,L).filter(Boolean).length>1)};
const mtStart=()=>{if(Net.role!=='host'||MT.s===1||!mtCan())return;if(!G.arms)setR('g',2);mtDo(m=>{m.n=(m.n+1)%65536;m.s=1;m.a=Net.clock()+Match.LEAD;m.e=m.a+m.d*60;m.B=[0,0,0];m.P=[0,0,0];m.G=[];m.R=[];Match.deal(m,slots())})};
const mtStop=()=>{if(MT.s===1)mtDo(m=>{const c=Net.clock();m.a=Math.min(m.a,c);m.e=Math.max(m.a,Math.min(m.e,c))})};
const mtOpt=(k,v)=>{if(guest())return only();if(MT.s===1&&k==='f')return;mtDo(m=>{m[k]=+v;if(k==='f'){if(m.s===2){m.s=0;m.R=[]}m.T.fill(-1);Match.deal(m,slots())}});Store.set('match',{f:MT.f,d:MT.d,z:MT.z})};
/* ogni immagine: fase, conto alla rovescia e tempo che resta */
function mtTick(n){const p=mph();if(p!==mt.ph){const o=mt.ph;mt.ph=p;if(p==='on'&&o==='pre'){fx('via');mt.go=n+900}if(p==='end'){mtClear();fx('fine');flash(t('mt.time'))}}
 const on=!!p&&p!=='over',b=$('mtb');if(b.hidden===on){b.hidden=!on;$('app').classList.toggle('match',on)}const c=$('cdn');if(!on){if(!c.hidden)c.hidden=true;return}
 const pre=p==='pre'&&Net.timed,k=pre?Math.ceil(MT.a-wT):0,s=k>3?t(MT.f?'mt.you':'mt.ffa.go',{n:t('team.'+team(Net.me))}):k>0?String(k):p==='on'&&n<(mt.go||0)?t('mt.go'):'';if(c.hidden===!!s)c.hidden=!s;if(s)tx(c,s);c.classList.toggle('big',k<4);if(pre&&k<4&&k!==mt.cd&&k>0){mt.cd=k;fx('conto');c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop')}
 const r=p==='on'?Math.max(0,Math.ceil(MT.e-wT)):p==='pre'?MT.d*60:0;if(r!==mt.tk){mt.tk=r;tx($('mtT'),mmss(r));$('mtT').classList.toggle('lo',p==='on'&&r<=20);if(p==='on'&&r<=5&&r>0)fx('conto')}if(n-(mt.sc||0)>250){mt.sc=n;mtBar()}}
const plate=(c,n,k,me)=>{const e=el('span',me?{class:'me'}:null,el('i'),el('em',null,n),el('b',null,String(k)));e.firstChild.style.background=c;return e};
function mtBar(){const L=mtRows();let a;if(MT.f)a=Match.teams(MT,Match.all(MT,L)).sort((x,y)=>x.t-y.t).map(q=>[Match.TEAM[q.t],t('team.'+q.t),q.k,q.t===MT.T[Net.me]]);else{const R=Match.rank(L),j=R.findIndex(r=>r[0]===Net.id),q=(r,i)=>[r[0]===Net.id?mine():col(Net.pals.size?[...Net.pals.values()].find(p=>p.k===r[0])?.id??0:0),(i+1)+'. '+(r[0]===Net.id?t('mp.you'):r[1]),r[3],r[0]===Net.id];a=[q(R[0],0)];if(j>0)a.push(q(R[j],j));else if(R[1])a.push(q(R[1],1))}
 const s=JSON.stringify(a);if(s===mt.bar)return;mt.bar=s;$('mtS').replaceChildren(...a.map(q=>plate(...q)))}
/* ---- in stanza: squadre e pulsanti ---- */
const picks=(i,n)=>{if(!MT.f)return[];const host=Net.role==='host',ok=host||i===Net.me&&MT.s!==1;return[el('span',{class:'tp',role:'group','aria-label':t('mt.team.a',{n})},...[...Array(MT.f)].map((_,k)=>{const b=el('button',{data:{i,k},'aria-pressed':MT.T[i]===k},t('team.'+k));b.style.setProperty('--c',Match.TEAM[k]);b.disabled=!ok;return b}))]};
function mtRoom(){if(!$('nM'))return;const on=!!Net.role,host=Net.role==='host',run=MT.s===1;$('nM').hidden=!on;if(!on)return;seg('mF',MT.f);seg('mD',MT.d);seg('mZ',MT.z);for(const k of['mF','mD','mZ'])for(const b of $(k).children)b.style.opacity=host&&!(run&&k==='mF')?1:.5;
 $('mTw').hidden=!host||!MT.f||run;$('mGo').hidden=!host;$('mGo').textContent=t(run?'mt.stop':'mt.start');$('mGo').classList.toggle('go',!run);const c=run||mtCan();$('mGo').disabled=!c;$('mN').textContent=t(!host?run?'mt.n.run':'mt.n.guest':run?'mt.n.run':!c?MT.f&&Net.pals.size?'mt.n.teams':'mt.n.two':G.arms?'mt.n.host':'mt.n.arms')}
const mtChips=()=>{if(!$('nM'))return;chips('mF',[[0,t('mt.f.0')],[2,t('mt.f.2')],[3,t('mt.f.3')]],v=>mtOpt('f',v));chips('mD',Match.DUR.map(k=>[k,t('mt.min',{n:k})]),v=>mtOpt('d',v));chips('mZ',[[1,t('mt.z.1')],[0,t('mt.z.0')]],v=>mtOpt('z',v));mtRoom()};
if($('nM')){$('mB').onclick=()=>mtDo(m=>Match.level(m,slots()));$('mS').onclick=()=>mtDo(m=>Match.deal(m,slots(),Math.random));$('mGo').onclick=()=>MT.s===1?mtStop():mtStart();
 $('nP').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const i=+b.dataset.i,k=+b.dataset.k;if(Net.role==='host'){const r=mtRows().find(q=>q[0]===(i===Net.me?Net.id:Net.pals.get(i)?.k));mtDo(m=>Match.move(m,i,k,r?.[3]||0,r?.[5]||0))}else if(i===Net.me)Net.pick(k)}}
/* ---- risultato ---- */
function mtRes(){if(MT.s!==2)return;const w=Match.winner(MT,MT.R),host=Net.role==='host',mvp=Match.rank(MT.R)[0];
 $('rsW').textContent=!MT.R.length||w.tie?t('mt.tie'):MT.f?t('mt.win.t',{n:t('team.'+w.t)}):w.r[0]===Net.id?t('mt.win.me'):t('mt.win.p',{n:w.r[1]});$('rsW').style.color=w.tie?'':MT.f?Match.TEAM[w.t]:'';
 $('rsS').replaceChildren(...(MT.f?w.q.map(q=>plate(Match.TEAM[q.t],t('team.'+q.t),q.k,q.t===MT.T[Net.me])):[]));
 const o=MT.f?w.q.map(q=>q.t):[-1],L=MT.f?o.flatMap(k=>Match.rank(MT.R.filter(r=>r[2]===k))).concat(MT.R.filter(r=>r[2]<0)):Match.rank(MT.R),id=k=>k===Net.id?Net.me:[...Net.pals.values()].find(p=>p.k===k)?.id,tr=(g,...k)=>el('tr',g?{class:g}:null,...k);
 $('rsT').replaceChildren(el('thead',null,tr('',el('th',null,t('mt.c.p')),el('th',null,t('board.kt')),el('th',null,t('mt.c.d')),el('th',null,t('hud.score')))),el('tbody',null,...L.map(r=>{const i=id(r[0]),d=el('i',{class:'dot'});d.style.background=r[2]>=0?Match.TEAM[r[2]]:i===undefined?'#8a97a1':Match.PAL[i%6];const n=el('td',null,d,el('b',null,r[0]===Net.id?r[1]+' ('+t('mp.you').toLowerCase()+')':r[1]));if(mvp&&r[0]===mvp[0]&&mvp[3]>0)n.append(el('mark',null,'MVP'));if(i===undefined)n.append(el('small',null,t('mt.left')));return tr(r[0]===Net.id?'me':'',n,el('td',null,String(r[3])),el('td',null,String(r[4])),el('td',null,fmt(r[5])))})));
 {const q=w.q;$('rsP').hidden=w.tie||!q||q.length<2||(MT.f?q[0].k!==q[1].k:q[0][3]!==q[1][3])}$('rsB').hidden=!host;$('rsN').hidden=host;$('rsA').disabled=!mtCan()}
$('rsA').onclick=mtStart;$('rsF').onclick=()=>mtDo(m=>{m.s=0;m.R=[];m.G=[];m.B=[0,0,0];m.P=[0,0,0]});
/* messaggio di stato della stanza, rifatto se cambia la lingua */
const nst=(m,bad)=>{const e=$('nS');if(!e)return;e.textContent=m;e.hidden=!m;e.classList.toggle('bad',!!bad)},nsk=(k,v,bad)=>{nst.redo=()=>nst(t(k,v),bad);nst.redo()};
const nui=()=>{const on=!!Net.role;if($('nA')&&$('nA').hidden!==on)$('body').scrollTop=0;$('hFriendsV').textContent=on?Net.code:'';if(!$('nA'))return;$('nA').hidden=on;$('nB').hidden=!on;$('nH').hidden=on;roomUI();$('nC').textContent=Net.code;if(!on)$('nU').hidden=true;for(const b of document.querySelectorAll('#cT button,#cW button,#cE button'))b.style.opacity=guest()?.5:1;$('nP').replaceChildren(...(on?[[Net.me,t('mp.you')],...[...Net.pals].map(([i,p])=>[i,p.n])].map(([i,n])=>li(i,el('b',null,n),...picks(i,n))):[]));mtRoom();$('pFoot').hidden=!(scr==='plane'||scr==='result'||scr==='friends'&&on);board()};
let wasG=false,lent=false;Object.assign(Net.on,{status:nsk,pals:nui,state:()=>{mtReset();nui();G.ko=0;SC.sum=SC.t;MS.fr=1;MS.n=mMax();MS.L.length=0;BT.clear();const g=Net.role==='guest';if(g&&!wasG||Net.role&&pre())restart();/* uscendo tornano le mie scelte, anche se nel frattempo la stanza era passata a me */if(Net.role)lent=true;else if(lent){lent=false;G.rn=-1;applyW({t:Store.get('time'),w:Store.get('wind'),e:Store.get('easy')?1:0,g:2,n:+Store.get('clouds'),l:2,c:6,b:1});G.rn=-1}wasG=g},hit:hurt,bump:bumped,
 /* la stanza passa di mano: mondo, punti e missili restano come sono */heir:(n,o)=>{wasG=Net.role==='guest';if(wasG)lent=true;if(Net.role==='host')mtDo(m=>Match.deal(m,slots()));nui();flash((o?t('mp.out',{n:o})+' ':'')+t(n?'mp.heir2':'mp.heir',{n}));fx('msg')},
 match:mtSet,seat:mtSeat,gone:mtGone,beat:mtBeat,pick:(i,w)=>{if(MT.s!==1&&w<MT.f)mtDo(m=>Match.move(m,i,w,0))},
 kill:(i,b,w)=>{if(!G.guns||b===i||same(i,b)||mt.ph==='pre'||mt.ph==='over')return;feed(b,i,w);if(b===Net.me){G.ko++;killed(i,w)}},join:n=>{flash(t('mp.in',{n}));fx('msg')},left:n=>flash(t('mp.out',{n})),
 world:w=>{if(w)applyW(w)}});
if($('nA')){const nn=()=>{const v=Store.set('name',Store.name($('nN').value))||'';$('nN').value=v;return v};$('nN').value=Store.get('name');
 $('nH').onclick=()=>{const w=roomW();mt.mk=1;Net.host(nn(),w);lent=true;applyW(w)};$('nJ').onclick=()=>Net.join($('nK').value,nn());$('nX').onclick=()=>{Net.quit('mp.s.left');history.replaceState(null,'',location.pathname+location.search)};$('nK').onkeydown=e=>{if(e.key==='Enter')$('nJ').click()};
 const link=()=>location.origin+location.pathname+'#room='+Net.code;$('nL').onclick=async()=>{const u=link();try{if(navigator.share&&touchy){await navigator.share({title:t('app.name'),text:t('mp.share'),url:u});return}}catch{return}let ok=false;try{await navigator.clipboard.writeText(u);ok=true}catch{}
  const f=$('nU');f.hidden=false;f.value=u;if(!ok){f.focus();f.select();try{ok=document.execCommand('copy')}catch{}}nsk(ok?'mp.s.copied':'mp.s.copy')};$('nU').onfocus=()=>$('nU').select();setInterval(()=>{board();mtBeat.q?.()},250);
 /* invito nell'indirizzo: solo caratteri ammessi, il resto si ignora */
 INV=()=>{const m=/^#room=([A-Za-z0-9]{8})$/.exec(location.hash);if(!m||Net.role==='host')return;const c=Net.clean(m[1]);if(!Net.valid(c))return;$('nK').value=c;nsk('mp.s.invited',{c});openMenu('friends');$('nN').focus({preventScroll:true})};addEventListener('hashchange',INV)}
$('cold').onclick=()=>{if(stuck())return;G.title=false;Store.set('first',false);show(null);begin(0,true)};

/* ---------- avvio ---------- */
/* ---------- salvataggi: automatici nel browser, più una copia su file ---------- */
{const say=(k,v,bad)=>{const e=$('svS');e.textContent=t(k,v);e.hidden=false;e.classList.toggle('bad',!!bad)};
$('svN').onclick=async()=>{const ok=Store.kept();try{await navigator.storage?.persist?.()}catch{}say(ok?'save.ok':'save.off',{h:new Date().toLocaleTimeString(I18n.lang,{hour:'2-digit',minute:'2-digit'})},!ok)};
$('svO').onclick=()=>{const u=URL.createObjectURL(new Blob([Store.dump()],{type:'application/json'})),a=el('a',{href:u,download:'skyfair-settings.json'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5e3);say('save.out.ok')};
$('svI').onclick=()=>$('svF').click();$('svF').onchange=async()=>{const f=$('svF').files[0];$('svF').value='';if(!f)return;const n=f.size<65536?Store.load(await f.text().catch(()=>'')):0;if(!n)return say('save.bad',null,1);say('save.in.ok');setTimeout(()=>location.reload(),900)}}
Hud.build();Hud.plane(Sim.PL[G.pl]);I18n.on(texts);I18n.set(Store.get('lang'));
setQ(G.q);panel(touchy||Store.get('sticks'));press('txb',Store.get('sticks'));setCam(G.cam);press('sco',G.score);press('hin',Store.get('hints'));press('sta',Store.get('stats'));$('app').classList.toggle('st',Store.get('stats'));press('vib',Store.get('rumble'));hudOff(Store.get('nohud'));press('smk',G.smoke);$('vol').value=G.vol*100;$('ev').value=G.ev*100;camUI();press('snd',G.snd);if(Store.get('crook'))crook(true);press('crook',G.crook);
Sim.setPlane(G.pl);R3?.setPlane(G.pl);mark();show('home');ready=()=>{INV?.()};world();
requestAnimationFrame(frame);
;Object.assign(window,{G,I,R3,Store,openMenu,closeMenu,setCam});Object.defineProperty(window,'S',{get:()=>S});window.EV=c=>eval(c)}