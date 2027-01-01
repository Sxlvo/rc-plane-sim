/* Ferrovia: un anello a doppio binario attorno alla festa. Qui ci sono solo i numeri (percorso, quote, orario, carrozze), uguali per tutti:
   la scena li disegna, la fisica li usa per appoggiare l'aereo su binari, viadotto, gallerie e tetti dei treni in corsa.
   Dove sta un treno dipende soltanto dall'ora della festa. */
const Rail=(()=>{
/* percorso [x, quota del binario, z]; nord il viadotto, est e sud in piano, sotto la collina dell'osservatorio e sotto il castello */
const PT=[[-106,9.1,-208],[-50,9.1,-208],[0,9.1,-208],[50,9.1,-208],[106,9.1,-208],[158,8.3,-207],[202,6.2,-192],[229,3.8,-156],[239,1.5,-108],[241,.4,-60],[241,.35,-20],[240,.35,24],[238,.35,70],[231,.6,112],[214,.9,152],[183,.8,190],[138,.5,212],[84,.35,221],[30,.35,223],[-24,.35,223],[-84,.35,219],[-140,.35,207],[-190,.35,184],[-226,.35,150],[-245,.35,106],[-250,.35,60],[-251,.35,14],[-251,.5,-34],[-251,1.4,-78],[-249,2.9,-118],[-242,4.4,-154],[-224,6,-186],[-190,7.6,-204],[-148,8.8,-208]];
const HW=5.7,OFF=2.5;/* mezza sede, distanza di ogni binario dall'asse */
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const X=[],Y=[],Z=[],UX=[],UZ=[],K=[];let N=0,LEN=0,base=()=>0,GR=new Map(),TUN=[];
/* Catmull-Rom chiusa, poi un campione ogni metro */
{const n=PT.length,S=[];for(let i=0;i<n;i++){const a=PT[(i+n-1)%n],b=PT[i],c=PT[(i+1)%n],d=PT[(i+2)%n],D=(p,q)=>Math.max(1e-3,Math.sqrt(Math.hypot(p[0]-q[0],p[2]-q[2]))),t1=D(a,b),t2=t1+D(b,c),t3=t2+D(c,d);for(let k=0;k<40;k++){const t=t1+(t2-t1)*k/40,q=[0,1,2].map(j=>{const L=(p,r,u,v)=>(p*(v-t)+r*(t-u))/(v-u),A1=L(a[j],b[j],0,t1),A2=L(b[j],c[j],t1,t2),A3=L(c[j],d[j],t2,t3);return L(L(A1,A2,0,t2),L(A2,A3,t1,t3),t1,t2)});S.push(q)}}
 let L=0;const A=[0];for(let i=1;i<=S.length;i++){const p=S[i-1],q=S[i%S.length];L+=Math.hypot(q[0]-p[0],q[2]-p[2]);A.push(L)}N=Math.round(L);LEN=N;let j=0;for(let i=0;i<N;i++){const t=i/N*L;while(A[j+1]<t)j++;const f=(t-A[j])/(A[j+1]-A[j]),p=S[j],q=S[(j+1)%S.length];X.push(p[0]+(q[0]-p[0])*f);Y.push(p[1]+(q[1]-p[1])*f);Z.push(p[2]+(q[2]-p[2])*f)}
 /* quota addolcita */for(let r=0;r<3;r++){const T=Y.slice();for(let i=0;i<N;i++){let s=0;for(let k=-7;k<=7;k++)s+=T[(i+k+N)%N];Y[i]=s/15}}
 for(let i=0;i<N;i++){const a=(i+1)%N,b=(i+N-1)%N,x=X[a]-X[b],z=Z[a]-Z[b],l=Math.hypot(x,z);UX.push(x/l);UZ.push(z/l)}}
const wr=s=>((s%LEN)+LEN)%LEN;
/* punto dell'asse al metro s, spostato di o verso destra (guardando avanti) */
const at=(s,o=0,r=[0,0,0,0,0])=>{s=wr(s);const i=Math.floor(s)%N,j=(i+1)%N,f=s-Math.floor(s),x=UX[i]+(UX[j]-UX[i])*f,z=UZ[i]+(UZ[j]-UZ[i])*f;r[0]=X[i]+(X[j]-X[i])*f-z*o;r[1]=Y[i]+(Y[j]-Y[i])*f;r[2]=Z[i]+(Z[j]-Z[i])*f+x*o;r[3]=x;r[4]=z;return r};
/* K: 0 terrapieno o trincea, 1 viadotto, 2 galleria */
const init=h=>{base=h;TUN=[];for(let i=0;i<N;i++){const c=Math.min(h(X[i],Z[i]),h(X[i]-UZ[i]*5,Z[i]+UX[i]*5),h(X[i]+UZ[i]*5,Z[i]-UX[i]*5))-Y[i];K[i]=X[i]>-106.6&&X[i]<106.6&&Z[i]<-200?1:c>8.4?2:0}
 for(let i=0;i<N;i++)if(K[i]===2&&K[(i+N-1)%N]!==2){let n=0;while(K[(i+n)%N]===2&&n<N)n++;TUN.push([i,n])}
 GR=new Map();for(let i=0;i<N;i++)for(let a=Math.floor((X[i]-22)/8);a<=Math.floor((X[i]+22)/8);a++)for(let b=Math.floor((Z[i]-22)/8);b<=Math.floor((Z[i]+22)/8);b++){const k=a*4096+b,l=GR.get(k);l?l.push(i):GR.set(k,[i])}};
/* punto dell'asse più vicino: [indice, scarto di lato (destra positivo), quota] */
const NR=[0,0,0];const near=(x,z)=>{const l=GR.get(Math.floor(x/8)*4096+Math.floor(z/8));if(!l)return null;let b=-1,d=1e9;for(const i of l){const a=x-X[i],c=z-Z[i],q=a*a+c*c;if(q<d){d=q;b=i}}if(d>484)return null;const a=x-X[b],c=z-Z[b],al=a*UX[b]+c*UZ[b],j=al>0?(b+1)%N:(b+N-1)%N;NR[0]=b;NR[1]=c*UX[b]-a*UZ[b];NR[2]=Y[b]+(Y[j]-Y[b])*Math.min(1,Math.abs(al));return NR};
/* quota su cui ci si appoggia in x, z stando all'altezza y. g: terreno. Sotto il viadotto e sopra le gallerie si resta sul terreno */
const h=(x,z,y,g)=>{const n=near(x,z);if(!n)return g;const d=Math.abs(n[1]),t=n[2]+.12,k=K[n[0]];
 if(k===1)return d<HW-.4&&y>t-1?t:g;if(k===2)return d<HW&&y<t+7.6?t:g;
 if(d<HW)return t;return t>g?Math.max(g,t-(d-HW)/1.35):g};
/* normale della sede in quel punto, o null se non ci si appoggia ai binari: segue solo la salita della linea, mai lo scalino laterale del bordo */
const nrm=(x,z,y)=>{const n=near(x,z);if(!n)return null;const d=Math.abs(n[1]),t=n[2]+.12,i=n[0],k=K[i];if(!(k===1?d<HW-.4&&y>t-1:k===2?d<HW&&y<t+7.6:d<HW))return null;const g=(Y[(i+2)%N]-Y[(i+N-2)%N])/4,l=Math.hypot(g,1);return[-UX[i]*g/l,1/l,-UZ[i]*g/l]};
const inTun=(x,z,y)=>{const n=near(x,z);return!!n&&K[n[0]]===2&&Math.abs(n[1])<HW+.3&&y<n[2]+7.6};
/* ---- orario ----  dir 1 sul binario destro, -1 sull'altro. I treni della stessa direzione fanno le stesse fermate: non si raggiungono mai */
const ST=[['est',241,-20],['lago',-24,223],['ovest',-251,14]].map(([n,x,z])=>{let b=0,d=1e9;for(let i=0;i<N;i++){const q=Math.hypot(X[i]-x,Z[i]-z);if(q<d){d=q;b=i}}return{n,s:b}});
const VM=9,AC=.7,DW=9;
const TT=(()=>{const sp=new Float64Array(N);for(let i=0;i<N;i++){let d=1e9;for(const q of ST){const a=Math.abs(i+.5-q.s);d=Math.min(d,a,N-a)}sp[i]=Math.min(VM,Math.sqrt(2*AC*Math.max(d,.12)))}
 const mk=dir=>{const T=new Float64Array(N+1),W=[];let t=0;for(let k=0;k<N;k++){T[k]=t;const i=dir>0?k:N-1-k;if(ST.some(q=>dir>0?q.s===i:q.s===i+1)){W.push([k,t]);t+=DW;}T[k]=t;t+=1/sp[i]}T[N]=t;return{T,W,P:t}};return{1:mk(1),'-1':mk(-1)}})();
/* metro percorso all'istante t (0..P) */
const pos=(Q,t)=>{const P=Q.P;t=((t%P)+P)%P;for(const[k,a]of Q.W)if(t>=a&&t<a+DW)return k;let lo=0,hi=N;while(hi-lo>1){const m=(lo+hi)>>1;if(Q.T[m]<=t)lo=m;else hi=m}const e=lo+1<=N?Q.T[lo+1]:P,w=Q.W.find(q=>q[0]===lo+1),e1=w?w[1]:e;return lo+Math.min(1,(t-Q.T[lo])/Math.max(1e-6,e1-Q.T[lo]))};
/* ---- carrozze ----  L lunga, H tetto su cui si atterra (dal binario), F pavimento interno se la carrozza è aperta, B ingombri solidi [x lungo, y, z di lato, mezze misure] */
const W2=1.75,FL=1.2,RF=4.75,CE=4.35;
const open=(L,n)=>{const B=[[0,.62,0,L/2,.34,1.5],[0,CE+.03,0,L/2,.03,W2]];for(const s of[-1,1]){for(let i=0;i<=n;i++)B.push([-L/2+.12+i*(L-.24)/n,(FL+CE)/2,s*(W2-.08),.1,(CE-FL)/2,.08]);B.push([0,FL+.12,s*(W2-.08),L/2,.2,.07])}return B};
const CAR={
vap:{L:13.6,H:0,B:[[0,1.9,0,6.6,1.5,1.2],[-3.6,2.6,0,1.6,1.5,1.4],[3.9,4.1,0,.3,.7,.3]]},
die:{L:13,H:4.3,B:[[0,2.1,0,6.4,1.7,1.5]]},
ele:{L:15,H:4.55,B:[[0,2.2,0,7.4,1.85,1.55]]},
bel:{L:15,H:RF,F:FL,B:open(15,3)},
pan:{L:16,H:RF,F:FL,B:open(16,4)},
con:{L:14,H:4,B:[[0,.7,0,6.9,.4,1.5],[0,2.5,0,6.2,1.15,1.3]]},
pia:{L:14,H:1.3,B:[[0,.65,0,6.9,.3,1.5]]},
cis:{L:13,H:0,B:[[0,2.3,0,6.1,1.4,1.4]]}};
/* convogli: direzione, ritardo (frazione del giro), carrozze dalla testa */
const TR=[[1,0,['vap','bel','bel','bel','bel']],[1,.35,['ele','pan','pan','pan','pan','ele']],[1,.68,['die','con','pia','cis','con','pia']],[-1,.12,['ele','pan','pan','pan','ele']],[-1,.6,['die','bel','bel','pia','bel','bel']]].map(([d,f,c])=>{let o=0;const L=c.map(k=>{const q={k,o:o+CAR[k].L/2};o+=CAR[k].L+.7;return q});return{d,f,c:L,len:o}});
const CARS=[];TR.forEach((t,ti)=>t.c.forEach((c,i)=>CARS.push({k:c.k,C:CAR[c.k],t,ti,o:c.o,i,last:i===t.c.length-1,x:0,y:0,z:0,ux:1,uz:0,p:0,vx:0,vy:0,vz:0,om:0,s:0})));
/* il treno si ferma con il centro del convoglio in stazione */
const head=(t,T)=>{const Q=TT[t.d];return t.d*(pos(Q,T+t.f*Q.P))+(t.d>0?0:N)+t.d*t.len/2};
const pa=[0,0,0,0,0],pb=[0,0,0,0,0],pose=(c,T,o)=>{const S=head(c.t,T)-c.t.d*c.o,h2=c.C.L*.34,q=c.t.d*OFF;at(S+c.t.d*h2,q,pa);at(S-c.t.d*h2,q,pb);const x=pa[0]-pb[0],y=pa[1]-pb[1],z=pa[2]-pb[2],l=Math.hypot(x,z);o.x=(pa[0]+pb[0])/2;o.y=(pa[1]+pb[1])/2+.12;o.z=(pa[2]+pb[2])/2;o.ux=x/l;o.uz=z/l;o.p=y/l;return o};
/* posizioni e velocità di tutte le carrozze a quest'ora */
let T0=-1;const q1={},tick=T=>{if(T===T0)return;T0=T;for(const c of CARS){pose(c,T,c);pose(c,T-.02,q1);c.vx=(c.x-q1.x)*50;c.vy=(c.y-q1.y)*50;c.vz=(c.z-q1.z)*50;c.om=Math.atan2(c.ux*q1.uz-c.uz*q1.ux,c.ux*q1.ux+c.uz*q1.uz)*50}};
/* coordinate dentro la carrozza dopo e secondi: lungo, su, di lato */
const loc=[0,0,0],into=(c,x,y,z,e)=>{const a=x-c.x-c.vx*e,b=z-c.z-c.vz*e,k=c.om*e,ux=c.ux+c.uz*k,uz=c.uz-c.ux*k;loc[0]=a*ux+b*uz;loc[1]=y-c.y-c.vy*e-loc[0]*c.p;loc[2]=b*ux-a*uz;return loc};
/* piattaforma mobile sotto l'aereo: tetto o pavimento di una carrozza, con la velocità di quel punto. e: secondi passati dall'ultimo tick */
const PF={h:0,v:[0,0,0],om:0,car:null,in:false};
const plat=(p,e)=>{for(const c of CARS){const a=p[0]-c.x,b=p[2]-c.z;if(a*a+b*b>100)continue;const C=c.C;if(!C.H)continue;const q=into(c,p[0],p[1],p[2],e);if(Math.abs(q[0])>C.L/2+.3||Math.abs(q[2])>W2+.05)continue;let f=-1,i=false;if(q[1]>C.H-.4)f=C.H;else if(C.F&&q[1]>C.F-.4&&q[1]<CE)f=C.F,i=true;if(f<0)continue;
  PF.h=c.y+c.vy*e+q[0]*c.p+f;PF.v[0]=c.vx+c.om*b;PF.v[1]=c.vy;PF.v[2]=c.vz-c.om*a;PF.om=c.om;PF.car=c;PF.in=i;return PF}return null};
/* distanza dalle parti solide dei treni */
const dist=(x,y,z)=>{let d=3.5;for(const c of CARS){const a=x-c.x,b=z-c.z;if(a*a+b*b>144)continue;const q=into(c,x,y,z,0);if(q[1]>9||q[1]<-3)continue;for(const e of c.C.B){const u=Math.abs(q[0]-e[0])-e[3],v=Math.abs(q[1]-e[1])-e[4],w=Math.abs(q[2]-e[2])-e[5],g=u>0||v>0||w>0?Math.hypot(Math.max(u,0),Math.max(v,0),Math.max(w,0)):Math.max(u,v,w);if(g<d)d=g}}return d};
/* carrozza aperta in cui ci si trova, o -1 */
const inside=p=>{for(let i=0;i<CARS.length;i++){const c=CARS[i];if(!c.C.F)continue;const a=p[0]-c.x,b=p[2]-c.z;if(a*a+b*b>90)continue;const q=into(c,p[0],p[1],p[2],0);if(Math.abs(q[0])<c.C.L/2&&Math.abs(q[2])<W2&&q[1]>FL&&q[1]<CE)return i}return-1};
return{X,Y,Z,UX,UZ,K,get N(){return N},HW,OFF,at,init,near,h,nrm,inTun,get tun(){return TUN},ST,TR,CARS,CAR,tick,plat,dist,inside,W2,FL,RF,CE,TT,get base(){return base}}})();
if(typeof module!=='undefined')module.exports=Rail;
