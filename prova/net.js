/* Volo in compagnia: collegamento diretto fra browser (WebRTC, libreria PeerJS). Chi crea la stanza fa da centro, fino a 4 piloti. */
const Net=(()=>{
const PRE='simulatore-f22s-2-',AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789',MAX=4,num=Number.isFinite,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
let peer=null,role='',code='',me=0,name='Pilot',links=new Map(),pals=new Map(),up=null,W=null,on={},tm=null,gen=0;
const say=(t,bad)=>on.status?.(t,bad);
const nm=s=>String(s??'').replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,14)||'Pilot';
/* stato: posizione 3, assetto 4, velocità 3, gas, quota, alettoni, motori, segnali, aereo, porte, tempo finale */
const KEYS=['f22','tr','ac','al','av'];
function state(d){if(!Array.isArray(d)||d.length!==20||!d.every(num))return null;const q=d.slice(3,7),m=Math.hypot(...q);if(m<.5||m>1.5)return null;
 return{p:d.slice(0,3).map(v=>cl(v,-2300,2300)),q:q.map(v=>v/m),v:d.slice(7,10).map(v=>cl(v,-80,80)),pw:cl(d[10],0,1),el:cl(d[11],-1,1),ail:cl(d[12],-1,1),lx:cl(d[13],-1,1),fl:d[14]&255,pl:KEYS[d[15]]||'f22',gi:cl(d[16]|0,0,99),ft:cl(d[17],0,9999),hp:cl(d[18],0,100),ko:cl(d[19]|0,0,999)}}
const pack=o=>[...o.p.map(v=>+v.toFixed(2)),...o.q.map(v=>+v.toFixed(4)),...o.v.map(v=>+v.toFixed(2)),+o.pw.toFixed(2),+o.el.toFixed(2),+o.ail.toFixed(2),+o.lx.toFixed(2),o.fl,Math.max(0,KEYS.indexOf(o.pl)),o.gi|0,+(o.ft||0).toFixed(2),Math.round(o.hp??100),o.ko|0];
const add=(i,n)=>{pals.set(i,{id:i,n:nm(n),s:null,at:performance.now()});on.pals?.()},del=i=>{const p=pals.get(i);if(p){pals.delete(i);on.pals?.();on.left?.(p.n)}};
const tx=(c,m)=>{try{if(c?.open)c.send(m)}catch{}},all=(m,but)=>{for(const[i,l]of links)if(i!==but)tx(l.c,m)};
const got=(i,d)=>{const s=state(d),p=pals.get(i);if(s&&p){p.s=s;p.at=performance.now()}};
const world=w=>w&&typeof w==='object'?{m:String(w.m),t:String(w.t),w:cl(+w.w||0,0,7),e:w.e?1:0,g:w.g===0?0:1}:null;
function quit(msg,bad){gen++;clearInterval(tm);const p=peer;peer=null;links.clear();pals.clear();up=null;role='';code='';me=0;setTimeout(()=>{try{p?.destroy()}catch{}},120);on.pals?.();on.state?.();if(msg)say(msg,bad)}
function beat(){clearInterval(tm);tm=setInterval(()=>{const n=performance.now();if(role==='host'){all({t:'p'});for(const[i,l]of links)if(n-l.at>15000){try{l.c.close()}catch{}links.delete(i);del(i);all({t:'x',i})}}else if(up){tx(up,{t:'p'});if(n-up.at>15000)quit('Lost the connection to the room\'s creator.',1)}},2000)}
const make=id=>{const cfg=window.F22NET||{};return id?new Peer(id,cfg):new Peer(cfg)};
const err=e=>({'peer-unavailable':'Room not found. Check the code or ask for a new link.','unavailable-id':'','browser-incompatible':'This browser doesn\'t support direct connections.','network':'The matchmaking server isn\'t answering. Try again in a moment.','server-error':'The matchmaking server isn\'t answering. Try again in a moment.','webrtc':'Your network blocks direct connections. Try another network or your phone.'})[e?.type]??'Couldn\'t connect. Try again.';
function host(n,w,tries=0){quit();name=nm(n);W=w;const g=++gen;code=[...crypto.getRandomValues(new Uint8Array(5))].map(b=>AB[b%AB.length]).join('');say('Creating the room…');
 try{peer=make(PRE+code)}catch{say('This browser doesn\'t support direct connections.',1);return}
 peer.on('open',()=>{if(g!==gen)return;role='host';me=0;beat();on.state?.();say('Room ready. Send the link to your friends.')});
 peer.on('error',e=>{if(g!==gen)return;if(e.type==='unavailable-id'&&tries<4)return host(n,w,tries+1);if(role==='host'&&e.type!=='browser-incompatible'){if(e.type!=='network'&&e.type!=='peer-unavailable')say(err(e),1);return}quit(err(e),1)});
 peer.on('disconnected',()=>{if(g===gen&&role==='host')setTimeout(()=>{try{if(g===gen&&peer&&!peer.destroyed)peer.reconnect()}catch{}},1500)});
 peer.on('connection',c=>{let i=0,cnt=0,sec=0;c.on('data',m=>{if(g!==gen||!m||typeof m!=='object')return;const now=performance.now();if(now-sec>1000){sec=now;cnt=0}if(++cnt>80)return;
   if(m.t==='hi'&&!i){for(let k=1;k<MAX;k++)if(!links.has(k)){i=k;break}if(!i){tx(c,{t:'full'});setTimeout(()=>c.close(),400);return}links.set(i,{c,at:now});tx(c,{t:'wel',i,w:W,ps:[[0,name],...[...pals].map(([k,p])=>[k,p.n])]});add(i,m.n);all({t:'j',i,n:pals.get(i).n},i);on.join?.(pals.get(i).n);return}
   const l=links.get(i);if(!i||!l||l.c!==c)return;l.at=now;if(m.t==='s'){got(i,m.d);const p=pals.get(i);if(p?.s)all({t:'s',i,d:pack(p.s)},i)}else if(m.t==='h'&&num(m.to)&&num(m.d)){const to=m.to|0,d=cl(m.d,1,40);if(to===i)return;if(to===0)on.hit?.(i,d);else tx(links.get(to)?.c,{t:'h',i,d})}else if(m.t==='k'&&num(m.by)){const by=cl(m.by|0,0,3);all({t:'k',i,by},i);on.kill?.(i,by)}else if(m.t==='q'&&num(m.k)){all({t:'q',i,k:m.k|0},i);on.quick?.(pals.get(i)?.n,m.k|0)}});
  const bye=()=>{if(g===gen&&i&&links.get(i)?.c===c){links.delete(i);del(i);all({t:'x',i})}};c.on('close',bye);c.on('error',bye)})}
function join(cd,n){cd=String(cd).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);if(cd.length!==5){say('The code has 5 characters.',1);return}quit();name=nm(n);const g=++gen;say('Looking for room '+cd+'…');
 try{peer=make()}catch{say('This browser doesn\'t support direct connections.',1);return}
 const late=setTimeout(()=>{if(g===gen&&role!=='guest')quit('The direct connection isn\'t working, probably because of the network. Try another one, such as a phone hotspot.',1)},20000);
 peer.on('error',e=>{if(g!==gen||role==='guest')return;clearTimeout(late);quit(err(e),1)});
 peer.on('open',()=>{if(g!==gen)return;const c=peer.connect(PRE+cd,{serialization:'json',reliable:true});c.at=performance.now();c.on('open',()=>tx(c,{t:'hi',n:name}));
  c.on('data',m=>{if(g!==gen||!m||typeof m!=='object')return;c.at=performance.now();
   if(m.t==='full'){clearTimeout(late);quit('The room is full: 4 pilots at most.',1)}
   else if(m.t==='wel'&&!up){clearTimeout(late);up=c;role='guest';code=cd;me=cl(m.i|0,1,3);if(Array.isArray(m.ps))for(const p of m.ps.slice(0,4))if(Array.isArray(p)&&num(p[0]))add(p[0]|0,p[1]);W=world(m.w);beat();on.state?.();on.world?.(W);say('Joined room '+cd+'.')}
   else if(!up)return;else if(m.t==='s'){got(m.i|0,m.d)}else if(m.t==='j'&&num(m.i)){add(cl(m.i|0,1,3),m.n);on.join?.(nm(m.n))}else if(m.t==='x')del(m.i|0);else if(m.t==='w'){W=world(m.w);on.world?.(W)}else if(m.t==='r'&&num(m.c))on.race?.(cl(m.c|0,-1,2),cl(+m.d||4,1,8));else if(m.t==='h'&&num(m.i)&&num(m.d))on.hit?.(m.i|0,cl(m.d,1,40));else if(m.t==='k'&&num(m.by))on.kill?.(m.i|0,m.by|0);else if(m.t==='q'&&num(m.k))on.quick?.(pals.get(m.i|0)?.n,m.k|0)});
  c.on('close',()=>{if(g===gen&&role==='guest')quit('The room\'s creator left. You carry on solo.',1)})})}
return{on,host,join,quit,nm,get role(){return role},get code(){return code},get me(){return me},get pals(){return pals},
 send(o){const d=pack(o);if(role==='host')all({t:'s',i:0,d});else if(up)tx(up,{t:'s',d})},
 world(w){W=w;if(role==='host')all({t:'w',w})},race(c,d){if(role==='host')all({t:'r',c,d})},
 /* colpi a segno: li dichiara chi spara, chi li riceve li verifica e toglie la vita */
 hit(to,d){if(role==='host')tx(links.get(to)?.c,{t:'h',i:0,d});else if(up)tx(up,{t:'h',to,d})},
 kill(by){if(role==='host')all({t:'k',i:0,by});else if(up)tx(up,{t:'k',by})},
 quick(k){if(role==='host')all({t:'q',i:0,k});else if(up)tx(up,{t:'q',k})}}})();
addEventListener('pagehide',()=>Net.quit());
