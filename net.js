/* Volo in compagnia, fino a 6 piloti. Tutto passa dal relay (relay.js), cifrato fra i giocatori con AES-GCM:
   dal codice della stanza si ricavano la chiave e il nome del canale, che il relay vede solo come un numero a caso.
   Chi crea la stanza tiene l'elenco dei piloti e sceglie il mondo; se esce, il posto passa al pilota con il numero più basso. Ogni pacchetto è controllato prima di usarlo. */
const Net=(()=>{
const AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789',LEN=8,CAP=6,VER=17,num=Number.isFinite,int=Number.isInteger,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),now=()=>performance.now();
const KEYS=['f22','tr','ac','al','av','cs','cb','ex','mu'],TIMESET=['giorno','tramonto','sera'],WINDSET=[0,2,4,6.5];
let link=null,role='',code='',me=0,myId='',name='',host='',W=null,gen=0,seq=0,key=null,room='',url='',tick=0,ivP=null,ivN=0,chain=Promise.resolve(),retry=0,joinT=0;
/* passaggio dell'host. epoch cresce a ogni passaggio; wait da quando si aspetta l'erede; skip gli eredi che non hanno risposto;
   lapse ultima volta che questa scheda si è svegliata o ricollegata; gone nome di chi ospitava */
let epoch=0,wait=0,lapse=-1e9,last=0,gone='';const skip=new Set(),met=new Set();/* met: chi è già stato in stanza, così se torna non finisce fra gli sconosciuti */
/* ora della festa: decide dove stanno mongolfiere, trenino, auto e giostre. Ognuno parte dalla propria, poi chi entra segue quella di chi ospita:
   wo scarto dal mio orologio, ho scarto dichiarato da chi ospita. Se la stanza passa di mano il nuovo host tiene l'ora che aveva già */
let wo=Date.now()%864e5-performance.now(),ho=null,hl=0;
const clock=()=>{const t=now();if(role==='guest'&&ho!==null){const h=pals.get(ids.get(host));if(h?.ok){const d=h.off+ho-wo;wo+=Math.abs(d)>1500?d:d*Math.min(1,(t-hl)/700)}}hl=t;return(t+wo)/1000},hold=T=>{/* fuori da una stanza l'ora si può fermare */if(!live())wo=T*1000-now()};
const on={},pals=new Map(),ids=new Map(),gate=new Map(),lastSeq=new Map(),enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const say=(k,v,bad)=>on.status?.(k,v,bad),nm=s=>Store.name(s)||I18n.t('mp.pilot');
/* ---- controlli sui pacchetti ---- */
/* stato: posizione 3, assetto 4, velocità 3, gas, quota, alettoni, motori, segnali, aereo, vita, abbattuti, punti, numero della partita, volte che è caduto */
function state(d){if(!Array.isArray(d)||d.length!==21||!d.every(num))return null;const m=Math.hypot(d[3],d[4],d[5],d[6]);if(m<.5||m>1.5||!int(d[14])||!KEYS[d[15]])return null;
 return{p:[cl(d[0],-2300,2300),cl(d[1],-60,1500),cl(d[2],-2300,2300)],q:[d[3]/m,d[4]/m,d[5]/m,d[6]/m],v:[cl(d[7],-80,80),cl(d[8],-80,80),cl(d[9],-80,80)],pw:cl(d[10],0,1),el:cl(d[11],-1,1),ail:cl(d[12],-1,1),lx:cl(d[13],-1,1),fl:d[14]&2047,pl:KEYS[d[15]],hp:cl(d[16],0,100),ko:cl(Math.trunc(d[17]),0,999),pt:cl(Math.trunc(d[18]),0,1e9),mn:cl(Math.trunc(d[19]),0,255),de:cl(Math.trunc(d[20]),0,999)}}
const r2=v=>Math.round(v*100)/100,r4=v=>Math.round(v*1e4)/1e4;
/* lo stesso stato in 62 byte: ora di chi spedisce, poi i 21 numeri, ognuno con la precisione che gli serve.
   Un pacchetto è: 2, numero d'ordine, 1 se c'è lo stato, lo stato, e in coda l'elenco degli altri messaggi in JSON */
const HEAD=6,SLEN=62,I16=v=>cl(Math.round(v),-32767,32767);
const pack=(w,o,t)=>{w.setFloat64(0,t);let i=8;for(let k=0;k<3;k++,i+=4)w.setFloat32(i,o.p[k]);for(let k=0;k<4;k++,i+=2)w.setInt16(i,I16(o.q[k]*32767));for(let k=0;k<3;k++,i+=2)w.setInt16(i,I16(o.v[k]*400));
 w.setInt16(34,I16(o.pw*32767));w.setInt16(36,I16(o.el*32767));w.setInt16(38,I16(o.ail*32767));w.setInt16(40,I16(o.lx*32767));w.setUint16(42,o.fl);w.setUint8(44,Math.max(0,KEYS.indexOf(o.pl)));w.setUint8(45,o.hp>0?Math.max(1,Math.round(o.hp)):0);w.setUint16(46,cl(o.ko,0,999));w.setUint32(48,cl(o.pt,0,1e9));w.setUint8(52,o.mn);w.setUint16(53,cl(o.de,0,999))};
const unpack=w=>{const g=[];for(let k=0;k<3;k++)g.push(w.getFloat32(8+k*4));for(let k=0;k<4;k++)g.push(w.getInt16(20+k*2)/32767);for(let k=0;k<3;k++)g.push(w.getInt16(28+k*2)/400);for(let k=0;k<4;k++)g.push(w.getInt16(34+k*2)/32767);g.push(w.getUint16(42),w.getUint8(44),w.getUint8(45),w.getUint16(46),w.getUint32(48),w.getUint8(52),w.getUint16(53));return{c:w.getFloat64(0),d:g}};
/* mondo e regole della stanza: ora, vento, modello di volo facile, armi (0 nessuna, 1 mitragliatrici, 2 anche missili), nuvole, partenza (0 a mano, 1 pista, 2 libera), piloti al massimo, urti in volo */
const has=(v,a,b)=>int(v)&&v>=a&&v<=b;
const world=w=>w&&typeof w==='object'&&TIMESET.includes(w.t)&&WINDSET.includes(w.w)&&has(w.g,0,2)&&has(w.n,0,3)&&has(w.l,0,2)&&has(w.c,2,CAP)?{t:w.t,w:w.w,e:w.e?1:0,g:w.g,n:w.n,l:w.l,c:w.c,b:w.b?1:0}:null;
const roster=a=>{if(!Array.isArray(a)||!a.length||a.length>CAP)return null;const o=[],s=new Set();for(const p of a){if(!Array.isArray(p)||!int(p[0])||p[0]<0||p[0]>=CAP||s.has(p[0])||typeof p[1]!=='string'||!/^[0-9a-f]{12}$/.test(p[1])||typeof p[2]!=='string')return null;s.add(p[0]);o.push([p[0],p[1],nm(p[2])])}return o};
/* secchio che si riempie nel tempo: al massimo n al secondo, con una riserva */
const bucket=(k,n,cap)=>{let b=gate.get(k);const t=now();if(!b){if(gate.size>80){for(const[q,o]of gate)if(t-o.t>20000)gate.delete(q);if(gate.size>120)return false}gate.set(k,b={v:cap,t})}b.v=Math.min(cap,b.v+(t-b.t)*n/1000);b.t=t;if(b.v<1)return false;b.v--;return true};
/* ---- cifratura ---- */
async function derive(c){const m=await crypto.subtle.importKey('raw',enc.encode(c),'PBKDF2',false,['deriveBits']),b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('rc-plane-sim/'+VER),iterations:150000},m,384));return{key:await crypto.subtle.importKey('raw',b.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),room:[...b.slice(32)].map(v=>v.toString(16).padStart(2,'0')).join('')}}
const aad=id=>enc.encode(VER+'/'+id);
async function seal(b,id){const iv=new Uint8Array(12);iv.set(ivP);new DataView(iv.buffer).setUint32(8,++ivN);const c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(id)},key,b)),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return o}
/* ---- spedizione ----
   I relay pubblici contano i pacchetti, non i byte: oltre una certa frequenza li buttano o li fanno aspettare. Quindi tutto quello che c'è da dire
   viaggia insieme: ogni pacchetto porta la posizione più fresca e i messaggi in attesa. Un gettone per pacchetto, CONFIG.rate al secondo, tre di scorta
   così un colpo o un abbattimento non aspetta il turno della posizione. */
const RATE=cl(CONFIG.rate||9,2,40),EVERY=1000/Math.max(1,RATE-1),FULL=3,Q=[],FAST=new Set(['k','h','m','e','z','c','x','hi','full','g','q']);let tok=FULL,tokT=0,sentT=-1e9,kT=0;
const ready=t=>{tok=Math.min(FULL,tok+Math.max(0,t-tokT)*RATE/1000);tokT=t;return tok>=1};
const body=(st,L,i)=>{const j=L.length?enc.encode(JSON.stringify(L)):[],b=new Uint8Array(HEAD+(st?SLEN:0)+j.length),w=new DataView(b.buffer);b[0]=2;w.setUint32(1,i);b[5]=st?1:0;if(st)pack(new DataView(b.buffer,HEAD,SLEN),st,now());b.set(j,HEAD+(st?SLEN:0));return b};
/* in fila: la cifratura è asincrona e un pacchetto che ne supera un altro verrebbe scartato come replica */
let line=Promise.resolve();const tx=()=>{const t=now();clearTimeout(kT);kT=0;if(!link?.open||!key||!ready(t))return again();const st=live()?on.pull?.():null,L=[];let n=0;while(Q.length&&L.length<16){const m=typeof Q[0]==='function'?Q[0]():Q[0],z=JSON.stringify(m).length;if(L.length&&n+z>900)break;n+=z;L.push(m);Q.shift()}if(!st&&!L.length)return;tok--;sentT=t;
 const g=gen,b=body(st,L,++seq);line=line.then(async()=>{const K=link;if(g!==gen||!K?.open||!key)return;const o=await seal(b,myId);if(g===gen&&K===link)K.publish(myId,o)}).catch(()=>{});if(Q.length)again()};
/* qualcosa aspetta e nessuno passa a prenderlo: succede nei menu, o con la scheda nascosta */
const again=()=>{if(kT||!Q.length||!role)return;kT=setTimeout(()=>{kT=0;if(link?.open)tx();else again()},Math.max(20,tok<1?(1-tok)*1000/RATE:0))};
const out=m=>{if(Q.length>40)Q.splice(0,Q.length-40);Q.push(m);if(typeof m==='object'&&FAST.has(m.t)){if(ready(now())&&link?.open)tx();else again()}else if(!kT)kT=setTimeout(()=>{kT=0;tx()},EVERY)};
/* chiamata a ogni immagine: dice quando è il momento di spedire la posizione. gap la dirada, per esempio in pausa */
const pump=(gap=0,force)=>{const t=now();if(!live()||!link?.open)return;if(force||t-sentT>=Math.max(EVERY-4,gap))if(ready(t))tx()};
/* saluto già pronto: si spedisce subito anche mentre la pagina si chiude */
let bye=null;const goodbye=async()=>{const g=gen,o=await seal(body(null,[{t:'x'}],4294967295),myId);if(g===gen)bye=o};
function got(id,b){if(id===myId||!/^[0-9a-f]{12}$/.test(id)||b.length<30||b.length>1800)return;if(!(ids.has(id)||id===host||met.has(id)?bucket('r'+id,45,70):bucket('?',12,20)))return;const g=gen;
 /* si decifrano insieme ma si leggono in ordine: dopo il caricamento di una mappa l'arretrato si smaltisce subito */if(!key)return;const raw=crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12),additionalData:aad(id)},key,b.subarray(12)).catch(()=>null);
 chain=chain.then(async()=>{const c=await raw;if(g!==gen||!c)return;const a=new Uint8Array(c);if(a.length<HEAD||a[0]!==2||a[5]>1)return;const w=new DataView(c),i=w.getUint32(1),st=a[5]?HEAD+SLEN:HEAD;if(a.length<st)return;let L=[];if(a.length>st)try{L=JSON.parse(dec.decode(a.subarray(st)))}catch{return}if(!Array.isArray(L)||L.length>16)return;
  /* i pacchetti già visti o fuori ordine si scartano */if(i<=(lastSeq.get(id)||0))return;if(lastSeq.size>24&&!lastSeq.has(id))lastSeq.clear();lastSeq.set(id,i);if(a[5]){const{c,d}=unpack(new DataView(a.buffer,HEAD,SLEN));flew(id,c,d)}for(const m of L){if(g!==gen)return;if(m&&typeof m==='object'&&!Array.isArray(m))read(id,m)}}).catch(()=>{})}
/* la posizione di un pilota */
function flew(id,c,d){const i=ids.get(id),p=i===undefined?null:pals.get(i),t=now();if(!p)return;p.at=t;p.gr=0;if(!bucket('s'+i,45,70)||!num(c))return;const s=state(d);if(s&&c>p.st){s.c=c;p.st=c;p.s=s;if(s.fl&32)p.gun=t}}
/* ---- messaggi ---- */
const list=()=>[[me,myId,name],...[...pals.values()].map(p=>[p.id,p.k,p.n])],tell=()=>out({t:'r',e:epoch,w:W,o:r2(wo),ps:list()});
const add=(i,k,n)=>{pals.set(i,{id:i,k,n,s:null,at:now(),gr:0,st:0,off:0,rtt:1e9,pk:[]});ids.set(k,i);if(met.size>17)met.clear();met.add(k);on.seat?.(i,k);on.pals?.()},drop=(i,hush)=>{const p=pals.get(i);if(!p)return;pals.delete(i);ids.delete(p.k);on.gone?.(p);on.pals?.();if(!hush)on.left?.(p.n)};
const beHost=()=>{role='host';host=myId;epoch++;wait=0;skip.clear();tell();on.heir?.('',gone);gone='';say('mp.s.heir')};
/* chi ospitava non c'è più: tocca al numero più basso fra i rimasti. Se non sono io aspetto il suo elenco */
const succ=()=>{const c=Math.min(me,...[...pals].filter(([,p])=>!skip.has(p.k)).map(([i])=>i));if(c===me)return beHost();host=pals.get(c).k;ho=null;wait=now()};
/* la stanza va avanti senza di me: rientro come un nuovo arrivato */
const ask=()=>{role='joining';host='';wait=0;skip.clear();pals.clear();ids.clear();on.pals?.();let k=0;const hi=()=>{if(role!=='joining')return clearInterval(joinT);if(++k>5)return quit('mp.s.none',null,1);out({t:'hi',n:name})};clearInterval(joinT);hi();joinT=setInterval(hi,1500)};
/* un elenco da chi non era l'host vale se la stanza è passata a lui: numero di passaggio più alto e vecchio host uscito o muto.
   Due eredi nello stesso momento: resta il numero più basso. Chi ospita cede solo se è appena tornato da un'assenza o se nessuno gli parla più */
const yields=(e,slot,t)=>{const h=role==='host'?me:ids.get(host)??CAP;if(e===epoch&&e>0)return slot<h;if(e<=epoch)return false;if(role==='host')return t-lapse<30000||[...pals.values()].every(q=>t-q.at>8000);const p=pals.get(h);return!!wait||!p||t-p.at>8000};
function read(id,m){const i=ids.get(id),p=i===undefined?null:pals.get(i),t=now();
 if(m.t==='hi'){if(role!=='host'||typeof m.n!=='string'||!bucket('hi',4,6))return;if(p){tell();return}/* stanza piena: lascia il posto chi tace da più di 15 secondi */const top=W?.c||CAP;if(pals.size>=top-1)for(const[k,o]of[...pals])if(t-o.at>15000){drop(k);break}if(pals.size<top-1)for(let k=0;k<CAP;k++)if(k!==me&&!pals.has(k)){add(k,id,nm(m.n));tell();on.join?.(pals.get(k).n);return}out({t:'full',to:id});return}
 if(m.t==='full'){if(role==='joining'&&m.to===myId)quit('mp.s.full',null,1);return}
 if(m.t==='r'){if(!bucket('ro'+id,4,8))return;const L=roster(m.ps),w=world(m.w),e=int(m.e)&&m.e>=0&&m.e<1e6?m.e:0,from=L?.find(q=>q[1]===id);if(!w||!from)return;const mine=L.find(q=>q[1]===myId);
  if(role!=='joining'){const was=role==='host'||id!==host;if(was&&!yields(e,from[0],t)||!was&&e<epoch)return;/* fuori dall'elenco, o con il mio numero dato a un altro: si rientra */if(!mine||mine[0]!==me)return ask();
   if(was||wait){/* chi ospitava prima esce in silenzio: il suo avviso coprirebbe quello del nuovo host */const o=pals.get(ids.get(host));if(o&&o.k!==id&&!L.some(q=>q[1]===o.k)){gone=gone||o.n;drop(o.id,1)}
    /* chi cede il posto continua a volare: stessi punti, stessi missili */host=id;wait=0;skip.clear();role='guest';on.heir?.(from[2],gone);gone=''}epoch=e}
  const o=num(m.o)&&Math.abs(m.o)<1e12?m.o:null;if(role==='joining'){if(!mine)return;ho=o;role='guest';host=id;epoch=e;me=mine[0];clearInterval(joinT);for(const q of L)if(q[1]!==myId)add(q[0],q[1],q[2]);W=w;beat();on.state?.();on.world?.(W);say('mp.s.joined',{c:code});sync(1);return}
  for(const q of L){if(q[1]===myId)continue;const o=pals.get(q[0]);if(o&&o.k===q[1])continue;if(o)drop(q[0],1);add(q[0],q[1],q[2]);on.join?.(q[2]);sync(1)}for(const[k,o]of[...pals])if(!L.some(q=>q[1]===o.k))drop(k);
  ho=o;const h=ids.get(host),hp=pals.get(h);if(hp){hp.at=t;hp.gr=0}if(JSON.stringify(w)!==JSON.stringify(W)){W=w;on.world?.(W)}return}
 if(!p)return;p.at=t;p.gr=0;
 /* orologi: chi riceve un ping risponde con il proprio tempo; vale la misura col giro più breve */
 if(m.t==='p'){if(num(m.c)&&bucket('p'+i,3,6))out(()=>{const c=now();return{t:'o',to:i,a:m.c,c:r2(c),h:r2(c-t)}});return}
 if(m.t==='o'){if(m.to!==me||!num(m.a)||!num(m.c)||!num(m.h)||m.h<0||m.h>2000||m.a>t||t-m.a>4000)return;/* h è quanto la risposta ha aspettato il suo turno: non è viaggio */const r=t-m.a-m.h;if(r<0)return;p.pk.push([r,m.c+r/2-t]);if(p.pk.length>8)p.pk.shift();const L=[...p.pk].sort((x,y)=>x[0]-y[0]);/* ping mostrato: il valore di mezzo, non il migliore */p.rtt=L[L.length>>1][0];p.off=L[0][1];p.ok=true;return}
 /* partita e squadre: le decide chi ospita */
 if(m.t==='g'){if(id===host&&bucket('g'+i,4,10)){const g=Match.check(m.g);if(g)on.match?.(g)}return}
 if(m.t==='q'){if(role==='host'&&bucket('q'+i,3,6)&&has(m.w,0,2))on.pick?.(i,m.w);return}
 /* missile distrutto a colpi: un limite suo, così non finisce nella coda dei colpi */
 if(m.t==='z'){if(bucket('z'+i,2,12)&&int(m.n)&&int(m.by)&&m.by>=0&&m.by<CAP&&m.by!==i)on.mdown?.(i,m.by,m.n);return}
 if(!bucket('e'+i,8,12))return;
 if(m.t==='x'){const h=id===host;if(h)gone=p.n;drop(i);if(role==='host')tell();else if(h)succ();return}
 if(m.t==='h'){if(m.to===me&&num(m.d))on.hit?.(i,cl(m.d,1,40));return}
 if(m.t==='k'){if(int(m.by)&&m.by>=0&&m.by<CAP)on.kill?.(i,m.by,m.w===1?1:0);return}
 /* missile: partenza dichiarata da chi lancia, esito deciso da chi è inseguito */
 if(m.t==='m'){const v=q=>Array.isArray(q)&&q.length===3&&q.every(num);if(bucket('m'+i,.4,5)&&int(m.n)&&m.n>=0&&m.n<1e6&&int(m.to)&&m.to>=0&&m.to<CAP&&m.to!==i&&v(m.p)&&v(m.v)&&num(m.c)&&Math.hypot(...m.v)<70)on.missile?.(i,m.n,m.to,m.p.map(q=>cl(q,-2300,2300)),m.v,cl(t+p.off-m.c,0,400));return}
 if(m.t==='e'){if(int(m.n)&&int(m.by)&&m.by>=0&&m.by<CAP&&m.by!==i)on.mres?.(i,m.by,m.n,m.h===1);return}
 /* urto in volo: normale e impulso calcolati da chi se ne accorge per primo */
 if(m.t==='c'){if(m.to===me&&Array.isArray(m.n)&&m.n.length===3&&m.n.every(num)&&num(m.j)&&num(m.v)&&Math.abs(Math.hypot(...m.n)-1)<.02)on.bump?.(i,m.n,cl(m.j,0,60),cl(m.v,0,120))}}
const sync=n=>{for(let k=0;k<(n?4:1);k++)setTimeout(()=>{if(role&&role!=='joining')out(()=>({t:'p',c:r2(now())}))},k*280)};
/* ---- vita della stanza ---- */
/* silenzio tollerato: una scheda in secondo piano può svegliarsi una volta al minuto, e una mappa può metterci un po' a caricarsi */
const MUTE=75000;
function beat(){clearInterval(tick);last=now();let k=0;tick=setInterval(()=>{const t=now(),gap=t-last;last=t;k++;if(gap>8000)lapse=t;/* dopo un'assenza mia do dieci secondi agli altri per farsi sentire */if(gap>3000)for(const p of pals.values())if(!p.gr){p.gr=1;p.at=Math.max(p.at,t-MUTE+10000)}if(!link?.open)return;if(k%3===0)sync();if(role==='host'){tell();for(const[i,p]of[...pals])if(t-p.at>MUTE){drop(i);tell()}}else if(role==='guest'){const h=pals.get(ids.get(host));
  if(wait){if(!h||t-wait>4000){if(h)skip.add(h.k);succ()}}else if(!h||t-h.at>MUTE){if(h){gone=h.n;drop(h.id)}succ()}if(role==='guest'&&t-sentT>700)out({t:'a'})}on.beat?.()},1000)}
function quit(k,v,bad){const L=link;if(L){if(L.open&&bye)L.publish(myId,bye);L.close()}bye=null;gen++;Q.length=0;clearTimeout(kT);kT=0;tok=FULL;clearInterval(tick);clearInterval(joinT);link=null;pals.clear();ids.clear();gate.clear();lastSeq.clear();role='';code='';me=0;host='';ho=null;epoch=0;wait=0;lapse=-1e9;gone='';skip.clear();met.clear();key=null;W=null;on.pals?.();on.state?.();if(k)say(k,v,bad)}
/* apre il canale; se cade durante il volo riprova per qualche secondo */
function dial(g,ok,fail){let up=false;try{link=Relay(url,'rcps'+VER+'/'+room,{open(){if(g!==gen)return;up=true;if(retry){retry=0;lapse=now();say('mp.s.back')}ok()},message(id,b){if(g===gen)got(id,b)},close(){if(g!==gen)return;if(!up&&!retry)return fail();if(retry===0){retry=now();say('mp.s.lost',null,1)}if(now()-retry>20000)return quit('mp.s.dead',null,1);setTimeout(()=>{if(g===gen)dial(g,ok,fail)},900)}})}catch{fail()}}
const able=()=>{if(window.WebSocket&&window.crypto?.subtle)return true;say('mp.s.old',null,1);return false};
const start=(n)=>{quit();name=nm(n);myId=[...crypto.getRandomValues(new Uint8Array(6))].map(v=>v.toString(16).padStart(2,'0')).join('');ivP=crypto.getRandomValues(new Uint8Array(8));ivN=0;seq=0;retry=0;return++gen};
/* il primo carattere del codice dice quale relay usare, così chi entra trova subito quello giusto */
const relayOf=c=>CONFIG.relays[AB.indexOf(c[0])%CONFIG.relays.length];
/* scelta del relay: si aprono tutti insieme e si misura quanto ci mette un messaggio a tornare indietro. Un ping fra due piloti costa il doppio dell'eco,
   quindi un relay lontano si paga due volte. Se un'apertura fallisce si ritenta subito: un singhiozzo non deve spedire la stanza dall'altra parte del mondo */
const FAR=1e9,trial=(u,stop)=>new Promise(ok=>{const v=[];let L=null,t0=0,over=false;const end=()=>{if(over)return;over=true;clearTimeout(tm);try{L?.close()}catch{}ok(v.length?Math.min(...v):FAR)},tm=setTimeout(end,2600),go=()=>{t0=now();L.publish('e',new Uint8Array(1))};stop.add(end);
 try{L=Relay(u,'rcps'+VER+'/e'+[...crypto.getRandomValues(new Uint8Array(12))].map(q=>q.toString(16).padStart(2,'0')).join(''),{open:go,message(i){if(over||i!=='e')return;v.push(now()-t0);if(v.length<4)go();else end()},close:end})}catch{end()}});
/* indici dei relay dal più vicino al più lontano, con l'eco in millesimi. Appena uno risponde in fretta non si aspettano gli altri: le loro prove si chiudono subito */
const rank=()=>new Promise(ok=>{const R=CONFIG.relays.map(()=>FAR),stop=new Set();let done=false;const out=()=>{if(done)return;done=true;ok(R.map((ms,k)=>[k,ms]).sort((a,b)=>a[1]-b[1]));for(const f of stop)f()};Promise.all(CONFIG.relays.map(async(u,k)=>{R[k]=await trial(u,stop);if(R[k]===FAR&&!done)R[k]=await trial(u,stop);/* se gli altri tacciono non si aspetta più di un secondo e mezzo */if(R[k]<90)out();else if(R[k]<FAR)setTimeout(out,1500)})).then(out)});
async function make(n,w){if(!able())return;const g=start(n);W=world(w);say('mp.s.creating');const N=CONFIG.relays.length,order=await rank();if(g!==gen)return;const go=async q=>{if(q>=N)return quit('mp.s.relay',null,1);const[k,echo]=order[q];const firsts=[...AB].filter((c,i)=>i%N===k),rnd=a=>{let v;do v=crypto.getRandomValues(new Uint8Array(1))[0];while(v>=256-256%a.length);return a[v%a.length]};code=rnd(firsts);while(code.length<LEN)code+=rnd(AB);url=CONFIG.relays[k];const d=await derive(code);if(g!==gen)return;key=d.key;room=d.room;goodbye();
  dial(g,()=>{if(!role){role='host';me=0;host=myId;beat();on.state?.();if(echo>100&&echo<FAR)say('mp.s.slow',{n:Math.round(echo*2)});else say('mp.s.ready')}if(role==='host')tell();else out({t:'a'})},()=>go(q+1))};go(0)}
const clean=c=>String(c??'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,LEN),valid=c=>c.length===LEN&&[...c].every(x=>AB.includes(x));
async function join(c,n){c=clean(c);if(!valid(c)){say('mp.s.badcode',null,1);return}if(!able())return;const g=start(n);code=c;say('mp.s.looking',{c});url=relayOf(c);const d=await derive(c);if(g!==gen)return;key=d.key;room=d.room;role='joining';goodbye();
 /* un relay pubblico ogni tanto non apre al primo colpo: si riprova prima di arrendersi */let tries=0;const go=()=>dial(g,()=>{if(role!=='joining'){out({t:'a'});return}let k=0;const hi=()=>{if(role!=='joining')return clearInterval(joinT);if(++k>6)return quit('mp.s.none',null,1);out({t:'hi',n:name})};clearInterval(joinT);hi();joinT=setInterval(hi,1500)},()=>{if(++tries>3)quit('mp.s.relay',null,1);else setTimeout(()=>{if(g===gen)go()},400)});go()}
const live=()=>role==='host'||role==='guest';
addEventListener('pagehide',()=>quit());
return{on,clock,hold,host:make,join,quit,clean,valid,LEN,get role(){return live()?role:''},get code(){return live()?code:''},get me(){return me},get id(){return myId},get name(){return name},get pals(){return pals},/* l'ora della stanza è quella giusta: chi ospita ce l'ha sempre, gli altri dopo il primo confronto */get timed(){return role==='host'||ho!==null&&!!pals.get(ids.get(host))?.ok},
 pump,/* partita: chi ospita la spedisce a tutti, gli altri possono chiedere una squadra */match(g){if(role==='host')out({t:'g',g})},pick(w){if(role==='guest')out({t:'q',w})},world(w){W=world(w)||W;if(role==='host')tell()},
 /* colpi a segno: li dichiara chi spara, chi li riceve li verifica e toglie la vita */
 hit(to,d){if(live())out({t:'h',to,d:r2(d)})},kill(by,w){if(live())out({t:'k',by,w:w?1:0})},missile(n,to,p,v){if(live())out({t:'m',n,to,p:p.map(r2),v:v.map(r2),c:r2(now())})},mres(by,n,h){if(live())out({t:'e',by,n,h:h?1:0})},mdown(by,n){if(live())out({t:'z',by,n})},bump(to,n,j,v){if(live())out({t:'c',to,n:n.map(r4),j:r2(j),v:r2(v)})}}})();
