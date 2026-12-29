/* Volo in compagnia: collegamento diretto fra browser (WebRTC, libreria PeerJS). Chi crea la stanza fa da centro, fino a 4 piloti. */
const Net=(()=>{
const PRE='simulatore-f22s-1-',AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789',MAX=4,num=Number.isFinite,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
let peer=null,role='',code='',me=0,name='Pilota',links=new Map(),pals=new Map(),up=null,W=null,on={},tm=null,gen=0;
const say=(t,bad)=>on.status?.(t,bad);
const nm=s=>String(s??'').replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,14)||'Pilota';
/* stato: posizione 3, assetto 4, velocità 3, gas, quota, alettoni, motori, segnali, aereo, porte, tempo finale */
const KEYS=['f22','tr','ac','al','av'];
function state(d){if(!Array.isArray(d)||d.length!==18||!d.every(num))return null;const q=d.slice(3,7),m=Math.hypot(...q);if(m<.5||m>1.5)return null;
 return{p:d.slice(0,3).map(v=>cl(v,-1500,1500)),q:q.map(v=>v/m),v:d.slice(7,10).map(v=>cl(v,-80,80)),pw:cl(d[10],0,1),el:cl(d[11],-1,1),ail:cl(d[12],-1,1),lx:cl(d[13],-1,1),fl:d[14]&31,pl:KEYS[d[15]]||'f22',gi:cl(d[16]|0,0,99),ft:cl(d[17],0,9999)}}
const pack=o=>[...o.p.map(v=>+v.toFixed(2)),...o.q.map(v=>+v.toFixed(4)),...o.v.map(v=>+v.toFixed(2)),+o.pw.toFixed(2),+o.el.toFixed(2),+o.ail.toFixed(2),+o.lx.toFixed(2),o.fl,Math.max(0,KEYS.indexOf(o.pl)),o.gi|0,+(o.ft||0).toFixed(2)];
const add=(i,n)=>{pals.set(i,{id:i,n:nm(n),s:null,at:performance.now()});on.pals?.()},del=i=>{const p=pals.get(i);if(p){pals.delete(i);on.pals?.();on.left?.(p.n)}};
const tx=(c,m)=>{try{if(c?.open)c.send(m)}catch{}},all=(m,but)=>{for(const[i,l]of links)if(i!==but)tx(l.c,m)};
const got=(i,d)=>{const s=state(d),p=pals.get(i);if(s&&p){p.s=s;p.at=performance.now()}};
const world=w=>w&&typeof w==='object'?{m:String(w.m),t:String(w.t),w:cl(+w.w||0,0,7)}:null;
function quit(msg,bad){gen++;clearInterval(tm);const p=peer;peer=null;links.clear();pals.clear();up=null;role='';code='';me=0;setTimeout(()=>{try{p?.destroy()}catch{}},120);on.pals?.();on.state?.();if(msg)say(msg,bad)}
function beat(){clearInterval(tm);tm=setInterval(()=>{const n=performance.now();if(role==='host'){all({t:'p'});for(const[i,l]of links)if(n-l.at>15000){try{l.c.close()}catch{}links.delete(i);del(i);all({t:'x',i})}}else if(up){tx(up,{t:'p'});if(n-up.at>15000)quit('Collegamento perso con chi ha creato la stanza.',1)}},2000)}
const make=id=>{const cfg=window.F22NET||{};return id?new Peer(id,cfg):new Peer(cfg)};
const err=e=>({'peer-unavailable':'Stanza non trovata: controlla il codice o chiedi un nuovo link.','unavailable-id':'','browser-incompatible':'Questo browser non supporta il collegamento diretto.','network':'Il server di incontro non risponde. Riprova tra poco.','server-error':'Il server di incontro non risponde. Riprova tra poco.','webrtc':'La rete blocca il collegamento diretto. Prova da un\'altra rete o dal telefono.'})[e?.type]??'Collegamento non riuscito. Riprova.';
function host(n,w,tries=0){quit();name=nm(n);W=w;const g=++gen;code=[...crypto.getRandomValues(new Uint8Array(5))].map(b=>AB[b%AB.length]).join('');say('Creo la stanza…');
 try{peer=make(PRE+code)}catch{say('Questo browser non supporta il collegamento diretto.',1);return}
 peer.on('open',()=>{if(g!==gen)return;role='host';me=0;beat();on.state?.();say('Stanza pronta: manda il link al tuo amico.')});
 peer.on('error',e=>{if(g!==gen)return;if(e.type==='unavailable-id'&&tries<4)return host(n,w,tries+1);if(role==='host'&&e.type!=='browser-incompatible'){if(e.type!=='network'&&e.type!=='peer-unavailable')say(err(e),1);return}quit(err(e),1)});
 peer.on('disconnected',()=>{if(g===gen&&role==='host')setTimeout(()=>{try{if(g===gen&&peer&&!peer.destroyed)peer.reconnect()}catch{}},1500)});
 peer.on('connection',c=>{let i=0,cnt=0,sec=0;c.on('data',m=>{if(g!==gen||!m||typeof m!=='object')return;const now=performance.now();if(now-sec>1000){sec=now;cnt=0}if(++cnt>80)return;
   if(m.t==='hi'&&!i){for(let k=1;k<MAX;k++)if(!links.has(k)){i=k;break}if(!i){tx(c,{t:'full'});setTimeout(()=>c.close(),400);return}links.set(i,{c,at:now});tx(c,{t:'wel',i,w:W,ps:[[0,name],...[...pals].map(([k,p])=>[k,p.n])]});add(i,m.n);all({t:'j',i,n:pals.get(i).n},i);on.join?.(pals.get(i).n);return}
   const l=links.get(i);if(!i||!l||l.c!==c)return;l.at=now;if(m.t==='s'){got(i,m.d);const p=pals.get(i);if(p?.s)all({t:'s',i,d:pack(p.s)},i)}else if(m.t==='q'&&num(m.k)){all({t:'q',i,k:m.k|0},i);on.quick?.(pals.get(i)?.n,m.k|0)}});
  const bye=()=>{if(g===gen&&i&&links.get(i)?.c===c){links.delete(i);del(i);all({t:'x',i})}};c.on('close',bye);c.on('error',bye)})}
function join(cd,n){cd=String(cd).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);if(cd.length!==5){say('Il codice ha 5 caratteri.',1);return}quit();name=nm(n);const g=++gen;say('Cerco la stanza '+cd+'…');
 try{peer=make()}catch{say('Questo browser non supporta il collegamento diretto.',1);return}
 const late=setTimeout(()=>{if(g===gen&&role!=='guest')quit('Il collegamento diretto non riesce. Può dipendere dalla rete: provate con un\'altra connessione, per esempio l\'hotspot del telefono.',1)},20000);
 peer.on('error',e=>{if(g!==gen||role==='guest')return;clearTimeout(late);quit(err(e),1)});
 peer.on('open',()=>{if(g!==gen)return;const c=peer.connect(PRE+cd,{serialization:'json',reliable:true});c.at=performance.now();c.on('open',()=>tx(c,{t:'hi',n:name}));
  c.on('data',m=>{if(g!==gen||!m||typeof m!=='object')return;c.at=performance.now();
   if(m.t==='full'){clearTimeout(late);quit('La stanza è piena: al massimo 4 piloti.',1)}
   else if(m.t==='wel'&&!up){clearTimeout(late);up=c;role='guest';code=cd;me=cl(m.i|0,1,3);if(Array.isArray(m.ps))for(const p of m.ps.slice(0,4))if(Array.isArray(p)&&num(p[0]))add(p[0]|0,p[1]);W=world(m.w);beat();on.state?.();on.world?.(W);say('Collegato alla stanza '+cd+'.')}
   else if(!up)return;else if(m.t==='s'){got(m.i|0,m.d)}else if(m.t==='j'&&num(m.i)){add(cl(m.i|0,1,3),m.n);on.join?.(nm(m.n))}else if(m.t==='x')del(m.i|0);else if(m.t==='w'){W=world(m.w);on.world?.(W)}else if(m.t==='r'&&num(m.c))on.race?.(cl(m.c|0,-1,2),cl(+m.d||4,1,8));else if(m.t==='q'&&num(m.k))on.quick?.(pals.get(m.i|0)?.n,m.k|0)});
  c.on('close',()=>{if(g===gen&&role==='guest')quit('Chi ha creato la stanza è uscito. Continui da solo.',1)})})}
return{on,host,join,quit,nm,get role(){return role},get code(){return code},get me(){return me},get pals(){return pals},
 send(o){const d=pack(o);if(role==='host')all({t:'s',i:0,d});else if(up)tx(up,{t:'s',d})},
 world(w){W=w;if(role==='host')all({t:'w',w})},race(c,d){if(role==='host')all({t:'r',c,d})},
 quick(k){if(role==='host')all({t:'q',i:0,k});else if(up)tx(up,{t:'q',k})}}})();
addEventListener('pagehide',()=>Net.quit());
