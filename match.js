/* Partite a tempo dentro una stanza: squadre, punteggi e controlli. Solo dati e conti: niente rete, niente interfaccia.
   L'unico che decide è chi ospita, che spedisce questo stato a tutti. Le kill invece le tiene ognuno per sé e viaggiano con la sua posizione.
   Il tempo è quello della festa, uguale per tutta la stanza e conservato anche se cambia chi ospita. */
const Match=(()=>{
const CAP=6,DUR=[3,5,10],FORM=[0,2,3],LEAD=4,GRACE=1.5,ROWS=12,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
/* n numero della partita, s 0 volo libero 1 partita 2 finita, f squadre (0 tutti contro tutti), d minuti, z 1 tutti da capo alla partenza,
   a inizio, e fine, T squadra di ogni posto, B kill e P punti rimasti a una squadra quando un pilota ne cambia, G chi è uscito, R classifica finale */
const fresh=()=>({n:0,s:0,f:0,d:5,z:1,a:0,e:0,T:Array(CAP).fill(-1),B:[0,0,0],P:[0,0,0],G:[],R:[]});
/* riga di classifica: [pilota, nome, squadra, kill, morti, punti] */
const row=(r,f)=>Array.isArray(r)&&r.length===6&&typeof r[0]==='string'&&/^[0-9a-f]{12}$/.test(r[0])&&typeof r[1]==='string'&&int(r[2],-1,2)&&int(r[3],0,999)&&int(r[4],0,999)&&int(r[5],0,1e9)?[r[0],Store.name(r[1])||'–',f&&r[2]<f?r[2]:-1,r[3],r[4],r[5]]:null;
const rows=(L,f)=>{if(!Array.isArray(L)||L.length>ROWS)return null;const o=[],s=new Set();for(const r of L){const q=row(r,f);if(!q||s.has(q[0]))return null;s.add(q[0]);o.push(q)}return o};
/* quello che arriva dalla rete: o è tutto a posto, o si butta */
const check=m=>{if(!m||typeof m!=='object'||Array.isArray(m)||!int(m.n,0,65535)||!int(m.s,0,2)||!FORM.includes(m.f)||!DUR.includes(m.d)||!int(m.z,0,1))return null;
 if(!Number.isFinite(m.a)||!Number.isFinite(m.e)||Math.abs(m.a)>1e9||m.e<m.a-LEAD-1||m.e-m.a>DUR[DUR.length-1]*60+1)return null;
 if(!Array.isArray(m.T)||m.T.length!==CAP||!m.T.every(v=>int(v,-1,Math.max(-1,m.f-1)))||!Array.isArray(m.B)||m.B.length!==3||!m.B.every(v=>int(v,-999,999)))return null;
 /* P può mancare: chi ospita con la pagina di ieri non lo spedisce */const P=m.P===undefined?[0,0,0]:m.P;if(!Array.isArray(P)||P.length!==3||!P.every(v=>int(v,-1e9,1e9)))return null;
 const G=rows(m.G,m.f),R=rows(m.R,m.f);return G&&R?{n:m.n,s:m.s,f:m.f,d:m.d,z:m.z,a:m.a,e:m.e,T:[...m.T],B:[...m.B],P:[...P],G,R}:null};
/* ---- squadre ---- */
const size=(M,slots)=>{const c=Array(M.f).fill(0);for(const i of slots)if(M.T[i]>=0)c[M.T[i]]++;return c},small=c=>c.indexOf(Math.min(...c));
/* chi non ha squadra va nella più piccola; con rnd si rimescola tutto */
const deal=(M,slots,rnd)=>{const L=[...slots];if(rnd){for(let i=L.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[L[i],L[j]]=[L[j],L[i]]}M.T.fill(-1)}for(let i=0;i<CAP;i++)if(!M.f||!slots.includes(i)||M.T[i]>=M.f)M.T[i]=-1;if(!M.f)return;
 const c=size(M,L);for(const i of L)if(M.T[i]<0){const t=small(c);M.T[i]=t;c[t]++}};
/* pareggia i numeri spostando meno gente possibile */
const level=(M,slots)=>{if(!M.f)return;deal(M,slots);for(;;){const c=size(M,slots),a=c.indexOf(Math.max(...c)),b=small(c);if(c[a]-c[b]<2)return;M.T[slots.filter(i=>M.T[i]===a).pop()]=b}};
/* a partita in corso le kill e i punti già fatti restano alla squadra di prima */
const move=(M,i,t,kills,pts=0)=>{if(!M.f||!int(t,0,M.f-1)||M.T[i]===t)return false;if(M.s===1&&M.T[i]>=0){const o=M.T[i];M.B[o]+=kills;M.B[t]-=kills;M.P[o]+=pts;M.P[t]-=pts}M.T[i]=t;return true};
/* ---- tempo ---- */
/* fase: '' volo libero, 'pre' conto alla rovescia, 'on' si combatte, 'end' tempo scaduto e si aspetta il risultato, 'over' risultato */
const phase=(M,t)=>!M.s?'':M.s===2?'over':t<M.a?'pre':t<M.e?'on':'end';
/* ---- punteggi ---- */
/* L: righe di chi c'è. Chi è uscito conta ancora per la sua squadra; se è rientrato vale la riga nuova */
const all=(M,L)=>{const s=new Set(L.map(r=>r[0]));return[...L,...M.G.filter(r=>!s.has(r[0]))]};
const teams=(M,L)=>{const o=[...Array(M.f)].map((_,t)=>({t,k:M.B[t],p:M.P[t]}));for(const r of L)if(r[2]>=0&&o[r[2]]){o[r[2]].k+=r[3];o[r[2]].p+=r[5]}for(const q of o){q.k=Math.max(0,q.k);q.p=Math.max(0,q.p)}return o.sort((a,b)=>b.k-a.k||b.p-a.p||a.t-b.t)};
const rank=L=>[...L].sort((a,b)=>b[3]-a[3]||b[5]-a[5]||a[4]-b[4]||(a[0]<b[0]?-1:1));
/* chi vince: più kill, poi più punti. Pari in tutto: pareggio */
const winner=(M,L)=>{if(!L.length)return{t:-1,r:null,tie:true};if(M.f){const q=teams(M,L);return{t:q[0].t,r:null,tie:q[1].k===q[0].k&&q[1].p===q[0].p,q}}const q=rank(L);return{t:-1,r:q[0],tie:q.length>1&&q[1][3]===q[0][3]&&q[1][5]===q[0][5],q}};
/* colori dei piloti, uno per posto, e delle squadre */
const PAL=['#ff5a1f','#2f9bff','#35c46a','#f2c230','#b06bff','#22d3d8'],TEAM=['#ff4438','#3b8dff','#39c56b'],hex=L=>L.map(c=>parseInt(c.slice(1),16));
return{PAL,TEAM,PALH:hex(PAL),TEAMH:hex(TEAM),CAP,DUR,FORM,LEAD,GRACE,ROWS,fresh,check,size,deal,level,move,phase,all,teams,rank,winner}})();
