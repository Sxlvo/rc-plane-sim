/* Partita di calcio: due squadre di otto (portiere compreso) e un arbitro. Qui ci sono solo i numeri, niente disegno.
   Le azioni sono scritte come una sequenza di tocchi: chi riceve, dove e quando, dove porta la palla e quando la calcia. Chi non è coinvolto si muove da solo:
   la squadra sale e scende con la palla, i difensori vicini la pressano, i portieri coprono lo specchio e si tuffano.
   Tutta la partita è calcolata una volta al caricamento; poi dove stanno palla, giocatori, cronometro e punteggio dipende soltanto dall'ora della festa, uguale per tutti.
   Campo: x da -28 a 28 (porte), z da -18 a 18. La squadra 0 attacca verso +x */
const Calcio=(()=>{
const NT=8,NP=NT*2+1,DT=.1,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),R=.2;
/* posizioni di base di chi attacca verso +x: portiere, tre difensori, due centrocampisti, due punte */
const BASE=[[-26.8,0],[-15,-9],[-17,0],[-15,9],[-7,-5],[-7,6],[3,-8],[3,8]],KO=[[-26.8,0],[-15,-9],[-17,0],[-15,9],[-8,-5],[-8,6],[-1.2,-.3],[-1.6,5.5]];
/* inizio dell'azione: dal centro o dal portiere; in tutti e due i casi la palla arriva al centrocampista 4 */
const PRE={ko:[[6,0,-.35,0,2.4,-.35,0,0]],gk:[[0,0,-25.6,0,2.6,-24.4,-.6,5]]},PT={ko:3.7,gk:5.2};
/* azioni: [chi, arriva, x, z, lascia, x, z, altezza del passaggio, gesto]; poi il tiro: [istante, x, z, y, esito, tuffo del portiere (z, quota)] */
const PLAY={
 /* ala in fuga, cross dal fondo e colpo di testa */
 cross:{t:[[4,0,-7,-4,1.3,-4,-5,0],[5,2.7,-2,8,4,3,10,0],[7,5.3,10,15,8.3,23.2,15.2,3.4],[6,9.9,22.4,1,9.95,22.5,.9,0,'H']],s:[10.5,28.4,-2.5,1.5,'goal',[-1.2,1.1]]},
 /* triangolo e filtrante: tiro basso sul secondo palo */
 filtrante:{t:[[4,0,-7,-4,1.6,0,-3,0],[6,2.6,8,-2,2.95,8.2,-2.2,0],[4,4.1,11,-8,4.9,14,-8.5,0],[7,6.3,20,-3.4,6.8,21.6,-3.6,0]],s:[7.45,28.4,2.9,.35,'goal',[-1.8,.6]]},
 /* tiro da fuori a giro sotto l'incrocio */
 fuori:{t:[[4,0,-7,-4,1.2,-6,-1,0],[3,2.7,-10,9,3.9,-6,10,0],[5,5.3,3,6,7.7,12.4,2,1.6]],s:[8.75,28.4,-3.1,2.15,'goal',[-2.3,1.7]]},
 /* tiro parato a terra */
 parata:{t:[[4,0,-7,-4,1.4,-3,-6,0],[6,2.9,6,-12,5.6,18,-9,0]],s:[6.4,26.5,-1.8,.8,'parata',[-1.8,.8]]},
 /* tiro che finisce a lato */
 fuoriPorta:{t:[[4,0,-7,-4,1.2,-5,-4,0],[5,2.6,0,7,3.9,6,9,0],[7,5.1,13,12,7.1,20,7.5,1.5]],s:[8,28.6,5.2,1.7,'lato',[2.6,1]]}};
/* la partita: [squadra, azione, specchiata]. Due volte ciascuna delle tre reti diverse, in mezzo parate e tiri fuori */
const MATCH=[[0,'cross',1],[1,'parata',1],[0,'fuoriPorta',-1],[1,'filtrante',1],[0,'fuori',1],[1,'parata',-1],[0,'parata',-1],[1,'cross',-1],[0,'filtrante',-1],[1,'fuoriPorta',1]],END=14;
/* ---- calcolo della partita ---- */
const M=(()=>{const ev=[],ba=[],goals=[],an=Array.from({length:NP},()=>[]),ph=[];let T=3,sc=[0,0],ko=true;
 /* ba: tratti della palla [t0, t1, x0, y0, z0, x1, y1, z1, altezza]; an: impegni di ogni giocatore [arriva, x, z, lascia, x, z]; ev: gesti [t0, t1, chi, gesto, verso] */
 for(const[tm,k,mz]of MATCH){const P=PLAY[k],d=tm?-1:1,id=i=>tm*NT+i,X=x=>x*d,Z=z=>z*mz*d,pre=ko?'ko':'gk',t0=T,L=[...PRE[pre].map(q=>[q[0],t0+q[1],q[2],q[3],t0+q[4],...q.slice(5)]),...P.t.map(q=>[q[0],t0+PT[pre]+q[1],q[2],q[3],t0+PT[pre]+q[4],...q.slice(5)])],S=[t0+PT[pre]+P.s[0],...P.s.slice(1)];
  L.forEach((q,i)=>{const n=L[i+1],hd=q[8]==='H',h0=hd?1.95:pre==='gk'&&!i?.9:R;/* il pallone sta mezzo metro davanti ai piedi, nel verso in cui si va */
   ba.push([q[1],q[4],X(q[2]),h0,Z(q[3]),X(q[5]),h0,Z(q[6]),0,id(q[0])]);an[id(q[0])].push([q[1],X(q[2]),Z(q[3]),q[4],X(q[5]),Z(q[6])]);
   const e=n?[n[1],X(n[2]),n[8]==='H'?1.95:R,Z(n[3])]:[S[0],X(S[1]),S[3],Z(S[2])];ba.push([q[4],e[0],X(q[5]),h0,Z(q[6]),e[1],e[2],e[3],n?q[7]:q[7]*.5]);
   ev.push(hd?[q[1]-.35,q[1]+.35,id(q[0]),13,1]:[q[4]-.22,q[4]+.26,id(q[0]),10,1])});
  const gk=(1-tm)*NT,o=P.s[5];ev.push([S[0]-.45,S[0]+1.5,gk,11,(Math.sign(o[0])||1)*mz]);an[gk].push([S[0]-.5,X(26.6),0,S[0]-.45,X(26.6),0]);an[gk].push([S[0],X(26.7),Z(o[0]),S[0]+1.5,X(26.7),Z(o[0])]);
  const last=L[L.length-1],sh=id(last[0]);let e;
  if(S[4]==='goal'){sc[tm]++;goals.push([S[0],...sc]);e=S[0]+15;/* la palla si ferma nella rete; poi chi ha subìto la riporta al centro */
   ba.push([S[0],S[0]+.5,X(S[1]),S[3],Z(S[2]),X(28.9),R,Z(S[2]*.9),0],[S[0]+.5,S[0]+6,X(28.9),R,Z(S[2]*.9),X(28.7),R,Z(S[2]*.85),0]);const c=(1-tm)*NT+6;an[c].push([S[0]+6,X(27.6),Z(S[2]*.85),S[0]+6.4,X(27.6),Z(S[2]*.85)],[S[0]+13,X(.5),0,S[0]+13.3,X(.45),0]);ba.push([S[0]+6,S[0]+6.4,X(28.2),R,Z(S[2]*.85),X(27.4),1,Z(S[2]*.85),0],[S[0]+6.4,S[0]+13,X(27.4),1,Z(S[2]*.85),0,1,0,0],[S[0]+13,S[0]+13.3,0,1,0,0,R,0,0],[S[0]+13.3,e,0,R,0,0,R,0,0]);
   ph.push([S[0]+.5,S[0]+7.5,tm,sh,X(24),Z(-14)]);ko=true}
  else if(S[4]==='parata'){e=S[0]+4;ba.push([S[0],S[0]+1.6,X(S[1]),S[3],Z(S[2]),X(26.1),.35,Z(S[2]),0],[S[0]+1.6,e,X(26.1),.35,Z(S[2]),X(25.6),.9,0,0]);an[gk].push([e,X(25.6),0,e,X(25.6),0]);ko=false}
  else{/* fuori: la palla rotola oltre il fondo, il portiere va a prenderla e la riporta */e=S[0]+8.5;const z1=Z(S[2]*1.25);ba.push([S[0],S[0]+.5,X(S[1]),S[3],Z(S[2]),X(30.6),R,z1,0],[S[0]+.5,S[0]+4.4,X(30.6),R,z1,X(31),R,z1,0],[S[0]+4.4,S[0]+4.9,X(31),R,z1,X(30.3),1,z1,0],[S[0]+4.9,e,X(30.3),1,z1,X(25.6),.9,0,0]);an[gk].push([S[0]+4.4,X(30.4),z1,S[0]+4.9,X(30.3),z1],[e,X(25.6),0,e,X(25.6),0]);ko=false}
  T=e}
 const len=T+END,n=Math.ceil(len/DT)+1,fin=T;ba.push([fin,len+1,...(a=>[a[5],a[6],a[7],a[5],a[6],a[7]])(ba[ba.length-1]),0]);ba.sort((a,b)=>a[0]-b[0]);
 const A=new Float32Array(n*NP*4),px=new Float64Array(NP),pz=new Float64Array(NP),vx=new Float64Array(NP),vz=new Float64Array(NP),hd=new Float64Array(NP),gt=new Float64Array(NP),B=[0,0,0];
 const ball=(t,o)=>{let q=ba[0];for(const s of ba)if(s[0]<=t)q=s;else break;const u=cl((t-q[0])/(q[1]-q[0]||1),0,1);o[0]=q[2]+(q[5]-q[2])*u;o[2]=q[4]+(q[7]-q[4])*u;o[1]=q[3]+(q[6]-q[3])*u+4*q[8]*u*(1-u);o[3]=q[9]??-1;return o};
 const home=(i,out)=>{const tm=i<NT?0:1,d=tm?-1:1,b=KO[i%NT];out[0]=b[0]*d;out[1]=b[1]*d;return out},H=[0,0];
 for(let i=0;i<NP-1;i++){home(i,H);px[i]=H[0];pz[i]=H[1];hd[i]=i<NT?Math.PI/2:-Math.PI/2}px[NP-1]=2;pz[NP-1]=-8;const pt=new Int32Array(NP);
 for(let s=0;s<n;s++){const t=s*DT;ball(t,B);/* ogni azione: chi attacca in questo momento, e se si festeggia */let at=0,cel=null,wait=t<3;for(const g of ph)if(t>=g[0]&&t<g[0]+14)cel=g;{let q=3;for(const[tm]of MATCH){at=tm;break}}let own=-1,od=1e9;for(let i=0;i<NP-1;i++){const d=(px[i]-B[0])**2+(pz[i]-B[2])**2;if(d<od){od=d;own=i}}at=own<NT?0:1;
  /* i due difensori più vicini alla palla la pressano */const pr=[-1,-1];{let a=1e9,b=1e9;for(let i=0;i<NP-1;i++){if((i<NT?0:1)===at||i%NT===0)continue;const d=(px[i]-B[0])**2+(pz[i]-B[2])**2;if(d<a){b=a;pr[1]=pr[0];a=d;pr[0]=i}else if(d<b){b=d;pr[1]=i}}}
  for(let i=0;i<NP;i++){const tm=i<NT?0:1,d=tm?-1:1,r=i%NT,L=an[i];let tx,tz,sp=4.6,ex=false;while(pt[i]<L.length&&L[pt[i]][3]<t)pt[i]++;const q=L[pt[i]];
   if(i===NP-1){/* arbitro: di lato, a una decina di metri */tx=cl(B[0]-6*Math.sign(B[0]||1),-20,20);tz=cl(B[2]+(B[2]>0?-9:9),-14,14);sp=4}
   else if(cel&&t<cel[1]&&tm===cel[2]&&r){const a=i*2.4;tx=cel[4]+(i===cel[3]?0:Math.cos(a)*1.5);tz=cel[5]+(i===cel[3]?0:Math.sin(a)*1.5);sp=i===cel[3]?6.6:6}
   else if(wait||cel||t>=fin){home(i,H);tx=H[0];tz=H[1];sp=cel&&tm!==cel[2]?1.9:3.4;if(t>=fin){tx*=.5;tz*=.6;sp=1.6}}
   else if(!r){const near=cl((B[0]*-d+4)/24,0,1);tx=-d*(26.9-near*1.1);tz=cl(B[2]*.2,-2.6,2.6);sp=3}
   else if(pr[0]===i||pr[1]===i){const w=pr[0]===i?1.9:4.2;tx=B[0]-d*w;tz=B[2]*(1-w*.03)+(pr[0]===i?0:B[2]>0?-2.2:2.2);sp=pr[0]===i?5.4:5}
   else{const b=BASE[r];tx=d*b[0]*.82+B[0]*.5+(at===tm?d*3.5:-d*1.5);tz=d*b[1]*.95+B[2]*.28;tx=cl(tx,-25,25);tz=cl(tz,-16.6,16.6);if(at===tm){tx+=1.6*Math.sin(t*.5+i*2.1);tz+=1.8*Math.sin(t*.37+i*1.3)}}
   if(q&&t>=q[0]){/* con la palla: la porta dal punto in cui l'ha ricevuta a quello in cui la lascia */const u=cl((t-q[0])/(q[3]-q[0]||1),0,1);vx[i]=(q[4]-q[1])/(q[3]-q[0]||1);vz[i]=(q[5]-q[2])/(q[3]-q[0]||1);if(q[3]-q[0]<.3)vx[i]=vz[i]=0;px[i]=q[1]+(q[4]-q[1])*u;pz[i]=q[2]+(q[5]-q[2])*u;ex=true}
   else if(q){const e=q[0]-t,x=q[1]-px[i],z=q[2]-pz[i],l=Math.hypot(x,z);if(l/e>3.4||e<1.1||l>e*5.2-4){vx[i]=x/e;vz[i]=z/e;px[i]+=vx[i]*Math.min(DT,e);pz[i]+=vz[i]*Math.min(DT,e);ex=true}}
   if(!ex){const x=tx-px[i],z=tz-pz[i],l=Math.hypot(x,z),w=Math.min(sp,l*1.1),k=1-Math.exp(-DT*3.2);let ax=l>.25?x/l*w:0,az=l>.25?z/l*w:0;/* non si sta uno addosso all'altro */for(let j=0;j<NP;j++)if(j!==i){const a=px[i]-px[j],b=pz[i]-pz[j],q2=a*a+b*b;if(q2<2.6&&q2>1e-4){const f=(1.62-Math.sqrt(q2))*1.5/Math.sqrt(q2);ax+=a*f;az+=b*f}}vx[i]+=(ax-vx[i])*k;vz[i]+=(az-vz[i])*k;px[i]+=vx[i]*DT;pz[i]+=vz[i]*DT}
   const v=Math.hypot(vx[i],vz[i]),w=v>1.1&&!(q&&!r)?Math.atan2(vx[i],vz[i]):Math.atan2(B[0]-px[i],B[2]-pz[i]);let dh=w-hd[i];dh=Math.atan2(Math.sin(dh),Math.cos(dh));hd[i]+=dh*(1-Math.exp(-DT*7));gt[i]+=v*DT;const o=(s*NP+i)*4;A[o]=px[i];A[o+1]=pz[i];A[o+2]=hd[i];A[o+3]=gt[i]}}
 return{len,fin,n,A,ba,ev,goals,ph,ball}})();
/* stato a un istante qualsiasi. Scrive in O, sempre lo stesso: p = [x, z, direzione, passi fatti, velocità] per ogni giocatore, a = gesto, w = avanzamento */
const O={t:0,b:[0,0,0,-1],p:new Float32Array(NP*5),a:new Uint8Array(NP),w:new Float32Array(NP),s:[0,0],goal:-1,sec:0,end:false},lerpA=(a,b,f)=>{const d=b-a;return a+Math.atan2(Math.sin(d),Math.cos(d))*f};
const at=T=>{const t=((T%M.len)+M.len)%M.len,f=t/DT,i=Math.min(M.n-2,Math.floor(f)),u=f-i,A=M.A;O.t=t;M.ball(t,O.b);O.a.fill(0);
 for(let j=0;j<NP;j++){const a=(i*NP+j)*4,b=a+NP*4,o=j*5;O.p[o]=A[a]+(A[b]-A[a])*u;O.p[o+1]=A[a+1]+(A[b+1]-A[a+1])*u;O.p[o+2]=lerpA(A[a+2],A[b+2],u);O.p[o+3]=A[a+3]+(A[b+3]-A[a+3])*u;O.p[o+4]=(A[b+3]-A[a+3])/DT}
 for(const e of M.ev){if(t<e[0]||t>e[1])continue;O.a[e[2]]=e[3];O.w[e[2]]=(t-e[0])/(e[1]-e[0])*(e[4]<0?-1:1)}
 O.s[0]=O.s[1]=0;O.goal=-1;for(const g of M.goals)if(t>=g[0]){O.s[0]=g[1];O.s[1]=g[2];if(t<g[0]+6)O.goal=t-g[0]}
 /* chi ha segnato corre con le braccia alzate, poi esultano tutti insieme */for(const g of M.ph)if(t>=g[0]&&t<g[1])for(let j=1;j<NT;j++){const k=g[2]*NT+j;if(!O.a[k])O.a[k]=O.p[k*5+4]>1.4?12:7}
 O.end=t>=M.fin;if(O.end){const w=O.s[0]>O.s[1]?0:O.s[1]>O.s[0]?1:-1;if(w>=0)for(let j=0;j<NT;j++){const k=w*NT+j;if(O.p[k*5+4]<1)O.a[k]=7}}
 O.sec=Math.max(0,Math.min(t,M.fin)-3);
 /* chi la tiene in mano */{const c=O.b[3],h=O.b[1];for(let j=0;j<NP-1;j++)if(!O.a[j]&&h>.6&&h<1.05&&Math.hypot(O.p[j*5]-O.b[0],O.p[j*5+1]-O.b[2])<.5)O.a[j]=14}
 /* la palla al piede sta un po' avanti rispetto a chi la porta */const c=O.b[3];if(c>=0&&O.b[1]<.5){const o=c*5,s=Math.min(.55,.3+O.p[o+4]*.05);O.b[0]+=Math.sin(O.p[o+2])*s;O.b[2]+=Math.cos(O.p[o+2])*s}return O};
return{at,NP,NT,R,get len(){return M.len},get goals(){return M.goals},M}})();
if(typeof module!=='undefined')module.exports=Calcio;
