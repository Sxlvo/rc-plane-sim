/* Preferenze salvate nel browser. Ogni voce ha un valore di partenza e un controllo: quello che manca, è vecchio
   o non ha senso torna al valore di partenza, senza toccare il resto. */
const Store=(()=>{
const KEY='rcps',VER=1,touch=(()=>{try{return matchMedia('(pointer:coarse)').matches}catch{return false}})();
const one=(d,...L)=>({d,ok:v=>L.includes(v)?v:undefined}),bool=d=>({d,ok:v=>typeof v==='boolean'?v:undefined}),num=(d,a,b)=>({d,ok:v=>typeof v==='number'&&Number.isFinite(v)&&v>=a&&v<=b?v:undefined}),int=(d,a,b)=>({d,ok:v=>Number.isInteger(v)&&v>=a&&v<=b?v:undefined});
/* nomi: via caratteri di controllo, invisibili e parentesi angolari */
const name=s=>String(s??'').replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g,'').replace(/\s+/g,' ').trim().slice(0,14);
const code=c=>typeof c==='string'&&/^[A-Z][A-Za-z0-9]{1,20}$/.test(c)&&!/^(Escape|Tab|F(?!9$)\d+|Meta|Control|Alt)/.test(c),btn=i=>Number.isInteger(i)&&i>=0&&i<18&&i!==9&&i!==16;
const table=(f,len)=>({d:null,ok:v=>{if(!v||typeof v!=='object'||Array.isArray(v))return undefined;const o={};let n=0;for(const k of Object.keys(v)){if(!/^[A-Za-z][A-Za-z0-9]{0,20}$/.test(k)||++n>len)continue;const q=f(v[k],k);if(q!==undefined)o[k]=q}return o}});
const S={
 lang:one((()=>{try{return/^it\b/i.test(navigator.language)?'it':'en'}catch{return'en'}})(),'it','en'),
 plane:one('f22','f22','tr','cs','cb','ac','ex','mu','al','av'),time:one('tramonto','giorno','tramonto','sera'),wind:one(0,0,2,4,6.5),runway:bool(false),
 view:one(0,0,1,2),chaseD:num(1,.6,6),chaseH:num(.26,-.1,1.2),
 hints:bool(true),score:bool(true),sticks:bool(touch),mapZoom:one(0,0,1,2),
 quality:one('auto','auto','0','1','2','lite'),clouds:one('2','0','1','2','3'),dist:one(touch?'1':'2','0','1','2','3'),tier2:int(touch?2:4,0,6),stats:bool(false),smoke:bool(false),
 easy:bool(false),crook:bool(false),guns:bool(true),trims:{d:[0,0,0],ok:v=>Array.isArray(v)&&v.length===3&&v.every(x=>Number.isInteger(x)&&Math.abs(x)<=6)?[...v]:undefined},
 sensR:num(1,.4,1.8),sensL:num(1,.4,1.8),dead:num(.1,.04,.3),
 sound:bool(true),volume:num(.7,0,1),engine:num(.7,0,1),
 keys:table(v=>v===null||code(v)?v:undefined,60),pads:table(v=>v===null||btn(v)?v:undefined,60),labels:table((v,k)=>code(k)&&typeof v==='string'?v.slice(0,6):undefined,60),
 rumble:bool(true),dsense:bool(true),padV:int(0,0,9),nohud:bool(false),
 /* video: milioni di bit al secondo, fotogrammi al secondo, altezza, secondi massimi, dove salvare. v la clip del drone, s lo schermo */vbit:one('8','4','8','16','24'),vfps:one('60','30','60','native'),vres:one('1080','720','1080','native'),vmax:one('60','30','60','120','180','300'),vsave:one('down','down','ask','dir'),
 sbit:one('8','4','8','16','24'),sfps:one('60','30','60','native'),sres:one('1080','720','1080','native'),smax:one('60','30','60','120','180','300'),ssave:one('down','down','dir'),
 invert:{d:[false,false,false,false],ok:v=>Array.isArray(v)&&v.length===4&&v.every(x=>typeof x==='boolean')?[...v]:undefined},throttleStays:bool(false),
 name:{d:'',ok:v=>typeof v==='string'?name(v):undefined},first:bool(true),
 /* ultima partita preparata: squadre, minuti, ripartenza */match:{d:{f:0,d:5,z:1},ok:v=>v&&typeof v==='object'&&[0,2,3].includes(v.f)&&[3,5,10].includes(v.d)&&(v.z===0||v.z===1)?{f:v.f,d:v.d,z:v.z}:undefined},
 /* ultime regole scelte per una stanza */room:{d:null,ok:v=>{const i=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;return v&&typeof v==='object'&&['giorno','tramonto','sera'].includes(v.t)&&[0,2,4,6.5].includes(v.w)&&i(v.e,0,1)&&i(v.g,0,2)&&i(v.n,0,3)&&i(v.l,0,2)&&i(v.c,2,6)&&i(v.b,0,1)?{t:v.t,w:v.w,e:v.e,g:v.g,n:v.n,l:v.l,c:v.c,b:v.b}:undefined}},best:int(0,0,1e9)};
const read=k=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v&&typeof v==='object'&&!Array.isArray(v)?v:null}catch{return null}},raw=k=>{try{return localStorage.getItem(k)}catch{return null}};
/* prima versione del gioco: si recupera quello che ha ancora senso, poi le vecchie voci spariscono */
const OLD=['f22sim','f22keys','f22rec','f22first','f22best','f22tier','f22nome','f22inv0','f22inv1','f22inv2','f22inv3'];
function legacy(){const d=read('f22sim'),k=read('f22keys'),o={};if(!OLD.some(q=>raw(q)!==null))return null;
 if(d)Object.assign(o,{plane:d.pl,time:d.tm,smoke:d.sm,score:d.sc,easy:d.ez,chaseD:d.cd,chaseH:d.ce,mapZoom:d.mz,engine:d.ev,guns:d.gu,sound:d.sn,volume:d.vo,runway:d.g,quality:d.vr>=4?String(d.q):undefined,wind:+d.w,view:+d.c,sticks:d.x,throttleStays:d.d,trims:d.t});
 if(k)Object.assign(o,{keys:k.k,pads:k.p,labels:k.l});if(raw('f22first')==='1'||raw('f22rec')!==null)o.first=false;if(raw('f22best'))o.best=Math.round(+raw('f22best'));if(raw('f22nome'))o.name=raw('f22nome');o.invert=[0,1,2,3].map(i=>raw('f22inv'+i)==='1');return o}
const V={};let tm=0;
/* se il browser blocca localStorage le preferenze restano nel nome della scheda: resistono a un ricaricamento, non alla chiusura */
const TAG=KEY+':',named=()=>{try{if(!window.name.startsWith(TAG))return null;const v=JSON.parse(window.name.slice(TAG.length));return v&&typeof v==='object'&&!Array.isArray(v)?v:null}catch{return null}};
const save=()=>{clearTimeout(tm);tm=0;const j=JSON.stringify({ver:VER,...V});try{localStorage.setItem(KEY,j);if(window.name.startsWith(TAG))window.name=''}catch{try{window.name=TAG+j}catch{}}};
{const src=read(KEY)||named(),old=src?null:legacy(),d=src||old||{};for(const k in S){const v=Object.hasOwn(d,k)?S[k].ok(d[k]):undefined;V[k]=v===undefined?structuredClone(S[k].d):v}if(old){save();try{OLD.forEach(k=>localStorage.removeItem(k))}catch{}}}
addEventListener('pagehide',()=>tm&&save());
return{name,touch,okKey:code,okBtn:btn,def:k=>structuredClone(S[k].d),get:k=>V[k],
 set(k,v){const q=S[k]?.ok(v);if(q===undefined)return V[k];V[k]=q;if(!tm)tm=setTimeout(save,250);return q},flush:save,
 /* il browser conserva davvero i dati? si scrive, si rilegge e si confronta */
 kept(){save();const v=read(KEY);return!!v&&Object.keys(S).every(k=>JSON.stringify(v[k])===JSON.stringify(V[k]))},
 /* copia su file: solo le preferenze, nello stesso formato */
 dump:()=>JSON.stringify({app:'rc-plane-sim',ver:VER,...V},null,1),
 /* da file: ogni voce passa dagli stessi controlli, quelle sconosciute si ignorano. Dice quante ne ha prese */
 load(txt){let d;try{d=JSON.parse(txt)}catch{return 0}if(!d||typeof d!=='object'||Array.isArray(d)||d.app!=='rc-plane-sim')return 0;let n=0;for(const k in S){if(!Object.hasOwn(d,k))continue;const v=S[k].ok(d[k]);if(v!==undefined){V[k]=v;n++}}if(n)save();return n}}})();
