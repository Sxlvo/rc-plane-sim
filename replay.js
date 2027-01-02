/* Registrazione del volo e cameraman. In volo si scrivono solo numeri, in vettori preparati prima di cominciare: niente lettura
   dell'immagine, niente codifica, niente memoria nuova a ogni fotogramma. Dopo, la clip si rivede con le stesse leggi del mondo
   (l'ora della festa è registrata anche lei) e da qualunque punto di vista. Qui non si tocca né la scena né l'interfaccia. */
const Replay=(()=>{
const HZ=60,PLK=['f22','tr','cs','cb','ex','mu','ac','al','av'],MODE=['hand','ground','fly','crash'],cl=(v,a,b)=>Math.max(a,Math.min(b,v));
/* una riga: il mio aereo (O numeri), fino a cinque amici (M ciascuno), fino a otto missili (K ciascuno) */
const O=20,NM=5,M=20,NK=8,K=7,ROW=O+NM*M+NK*K,NE=49152,EW=12;
let D=null,T=null,WT=null,EV=null,CT=null,CS=null,n=0,cap=0,ne=0,on=false,rt=0,nx=0,max=60;
const start=sec=>{max=sec;const q=Math.ceil(sec*HZ)+120;if(q!==cap){cap=q;D=new Float32Array(cap*ROW);T=new Float64Array(cap);WT=new Float64Array(cap);CT=new Float32Array(cap*6);CS=new Uint8Array(cap)}EV=EV||new Float32Array(NE*EW);CS.fill(0);n=ne=0;rt=nx=0;ic=0;sh.length=0;on=true};
const stop=()=>{on=false};
/* chiamata a ogni immagine del volo: scrive al massimo 60 righe al secondo. Restituisce true quando la clip è piena */
const tick=(dt,S,I,G,ML,MS,wT)=>{if(!on)return false;rt+=dt;if(rt<nx)return false;if(rt>=max||n>=cap){on=false;return true}nx=Math.max(nx+1/HZ,rt-.5/HZ);
 const o=n*ROW,p=S.p,q=S.q,v=S.v;let cut=0;if(n){const a=o-ROW,h=rt-T[n-1],d=Math.hypot(p[0]-D[a],p[1]-D[a+1],p[2]-D[a+2]),V=Math.max(Math.hypot(v[0],v[1],v[2]),Math.hypot(D[a+7],D[a+8],D[a+9]));if(d>(V+10)*h*1.8+.8||PLK[D[a+17]]!==G.pl)cut=128}
 T[n]=rt;WT[n]=wT;D[o]=p[0];D[o+1]=p[1];D[o+2]=p[2];D[o+3]=q[0];D[o+4]=q[1];D[o+5]=q[2];D[o+6]=q[3];D[o+7]=v[0];D[o+8]=v[1];D[o+9]=v[2];D[o+10]=S.pw;D[o+11]=S.bo;D[o+12]=S.el;D[o+13]=S.ail;D[o+14]=I.lx;D[o+15]=S.al||0;D[o+16]=S.hp;D[o+17]=PLK.indexOf(G.pl);
 D[o+18]=Math.max(0,MODE.indexOf(S.mode))|(G.led?8:0)|(G.smoke?16:0)|(S.hit?.shot||S.hit?.boom?32:0)|(S.hit?.sf==='acqua'?64:0)|cut;D[o+19]=I.wind;
 for(let i=0;i<NM;i++){const a=o+O+i*M,m=ML[i];if(!m||!m.on){D[a]=-1;continue}/* numero del pilota e, sopra, la sua squadra */D[a]=m.id+8*(m.tm||0);for(let k=0;k<3;k++){D[a+1+k]=m.p[k];D[a+8+k]=m.v[k]}for(let k=0;k<4;k++)D[a+4+k]=m.q[k];D[a+11]=m.pw;D[a+12]=m.bo;D[a+13]=m.el;D[a+14]=m.ail;D[a+15]=m.lx||0;D[a+16]=m.hp;D[a+17]=PLK.indexOf(m.pl);D[a+18]=(m.fly?1:0)|(m.crash?2:0)|(m.led?4:0)|(m.smoke?8:0)|(m.bm?16:0);D[a+19]=m.al||0}
 for(let i=0;i<NK;i++){const a=o+O+NM*M+i*K,m=MS[i];if(!m||m.pend){D[a]=-1;continue}D[a]=m.n*8+(m.by||0);for(let k=0;k<3;k++){D[a+1+k]=m.p[k];D[a+4+k]=m.v[k]}}
 n++;return false};
/* cose che succedono una volta: [tempo, tipo, x y z, vx vy vz, tre numeri, fine] */
const SHOT=1,SPARK=2,BLAST=3,WRECK=4,KIND=['','hit','muro','acqua'];
const ev=(k,p,v,a=0,b=0,c=0)=>{if(!on||ne>=NE)return -1;const o=ne*EW;EV[o]=rt;EV[o+1]=k;for(let j=0;j<3;j++){EV[o+2+j]=p[j];EV[o+5+j]=v?v[j]:0}EV[o+8]=a;EV[o+9]=b;EV[o+10]=c;EV[o+11]=rt+1.35;return ne++},
 end=i=>{if(on&&i>=0&&i<ne)EV[i*EW+11]=rt};

/* ---------- lettura ---------- */
const dur=()=>n>1?T[n-1]:0;let ic=0;
const row=t=>{/* riga che precede t: di solito è quella di prima o la successiva */if(ic>n-2)ic=Math.max(0,n-2);if(T[ic]<=t&&(ic+1>=n||T[ic+1]>t))return ic;if(ic+2<n&&T[ic+1]<=t&&T[ic+2]>t)return++ic;let a=0,b=n-1;while(b-a>1){const m=a+b>>1;T[m]<=t?a=m:b=m}return ic=Math.min(a,Math.max(0,n-2))};
/* curva morbida fra due righe: passa dai punti con la velocità registrata */
const herm=(a,b,va,vb,h,u)=>{const u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*a+(u3-2*u2+u)*va*h+(-2*u3+3*u2)*b+(u3-u2)*vb*h};
const quat=(a,b,u,o)=>{const s=D[a]*D[b]+D[a+1]*D[b+1]+D[a+2]*D[b+2]+D[a+3]*D[b+3]<0?-1:1;let l=0;for(let k=0;k<4;k++){o[k]=D[a+k]*(1-u)+D[b+k]*s*u;l+=o[k]*o[k]}l=Math.sqrt(l)||1;for(let k=0;k<4;k++)o[k]/=l};
/* posizione del mio aereo al tempo t, e solo quella */
const pos=(t,o)=>{t=cl(t,T[0],dur());const i=row(t),a=i*ROW,b=a+ROW,h=T[i+1]-T[i]||1,u=D[b+18]&128?0:cl((t-T[i])/h,0,1);for(let k=0;k<3;k++)o[k]=h<.3?herm(D[a+k],D[b+k],D[a+7+k],D[b+7+k],h,u):D[a+k]+(D[b+k]-D[a+k])*u;return o};
const S={p:[0,0,0],q:[0,0,0,1],v:[0,0,0],w:[0,0,0],pw:0,bo:0,el:0,ail:0,al:0,hp:100,V:0,mode:'fly',flown:true,hit:null,pl:'f22',lx:0,led:true,smoke:false,wind:0,wT:0},HB={boom:true},HW={sf:'acqua'},HN={};
const mk=()=>({id:0,on:true,p:[0,0,0],q:[0,0,0,1],v:[0,0,0],pw:0,bo:0,el:0,ail:0,lx:0,al:0,hp:100,pl:'f22',fly:true,crash:false,led:true,smoke:false,bm:false,pz:false,V:0}),MP=Array.from({length:NM},mk),mates=[],KP=Array.from({length:NK},()=>({k:0,p:[0,0,0],v:[0,0,0],sm:0})),missiles=[];
/* tutto lo stato al tempo t, sempre negli stessi oggetti */
const at=t=>{t=cl(t,T[0],dur());const i=row(t),a=i*ROW,b=a+ROW,h=T[i+1]-T[i]||1,u0=cl((t-T[i])/h,0,1),cut=D[b+18]&128,u=cut?0:u0,L=k=>D[a+k]+(D[b+k]-D[a+k])*u;
 for(let k=0;k<3;k++){S.p[k]=h<.3?herm(D[a+k],D[b+k],D[a+7+k],D[b+7+k],h,u):L(k);S.v[k]=L(7+k)}quat(a+3,b+3,u,S.q);S.pw=L(10);S.bo=L(11);S.el=L(12);S.ail=L(13);S.lx=L(14);S.al=L(15);S.hp=L(16);S.pl=PLK[D[a+17]]||'f22';const f=D[a+18];S.mode=MODE[f&7]||'fly';S.led=!!(f&8);S.smoke=!!(f&16);S.hit=S.mode==='crash'?f&32?HB:f&64?HW:HN:null;S.wind=D[a+19];S.V=Math.hypot(S.v[0],S.v[1],S.v[2]);{const d=WT[i+1]-WT[i];S.wT=WT[i]+(Math.abs(d)<1?d*u0:0)}
 mates.length=0;for(let j=0;j<NM;j++){const c=a+O+j*M,id=D[c];if(id<0)continue;let e=b+O+j*M;if(D[e]!==id)e=c;const m=MP[j];m.id=id&7;m.tm=id>>3;const far=Math.hypot(D[e+1]-D[c+1],D[e+2]-D[c+2],D[e+3]-D[c+3])>6,w=far?0:u0,Q=k=>D[c+k]+(D[e+k]-D[c+k])*w;for(let k=0;k<3;k++){m.p[k]=Q(1+k);m.v[k]=Q(8+k)}quat(c+4,e+4,w,m.q);m.pw=Q(11);m.bo=Q(12);m.el=Q(13);m.ail=Q(14);m.lx=Q(15);m.hp=Q(16);m.pl=PLK[D[c+17]]||'f22';const g=D[c+18];m.fly=!!(g&1);m.crash=!!(g&2);m.led=!!(g&4);m.smoke=!!(g&8);m.bm=!!(g&16);m.al=D[c+19];m.V=Math.hypot(m.v[0],m.v[1],m.v[2]);mates.push(m)}
 missiles.length=0;for(let j=0;j<NK;j++){const c=a+O+NM*M+j*K,id=D[c];if(id<0)continue;/* si riconosce dal numero: nella riga dopo può stare in un altro posto */let e=-1;for(let z=0;z<NK&&e<0;z++)if(D[b+O+NM*M+z*K]===id)e=b+O+NM*M+z*K;const m=KP[j];if(m.k!==id){m.k=id;m.sm=0}for(let k=0;k<3;k++){m.v[k]=D[c+4+k];m.p[k]=e<0?D[c+1+k]+m.v[k]*u0*h:D[c+1+k]+(D[e+1+k]-D[c+1+k])*u0}missiles.push(m)}
 return S};
/* colpi in volo al tempo t */
const sh=[],SP=Array.from({length:224},()=>({p:[0,0,0],v:[0,0,0],t:0,c:[0,0,0]}));
const evAt=t=>{/* primo evento dopo t */let a=0,b=ne;while(a<b){const m=a+b>>1;EV[m*EW]<=t?a=m+1:b=m}return a};
const shots=t=>{sh.length=0;for(let i=evAt(t)-1;i>=0&&sh.length<224;i--){const o=i*EW,d=t-EV[o];if(d>1.4)break;if(EV[o+1]!==SHOT||t>EV[o+11])continue;const b=SP[sh.length];b.t=d;for(let k=0;k<3;k++){b.v[k]=EV[o+5+k];b.p[k]=EV[o+2+k]+b.v[k]*d;b.c[k]=EV[o+8+k]}sh.push(b)}return sh};
/* eventi accaduti fra due istanti, in ordine */
const P3=[0,0,0],V3=[0,0,0],fire=(a,b,f)=>{for(let i=evAt(a);i<ne;i++){const o=i*EW;if(EV[o]>b)break;for(let k=0;k<3;k++){P3[k]=EV[o+2+k];V3[k]=EV[o+5+k]}f(EV[o+1],P3,V3,EV[o+8],EV[o+9],EV[o])}};

/* ---------- cameraman automatico ----------
   La clip è divisa in inquadrature di pochi secondi. Ognuna è una funzione del tempo e basta: andare avanti, indietro, piano o esportare dà sempre la stessa ripresa */
const TAU=6.28319,A=[0,0,0],B=[0,0,0],F=[0,0,0],C={p:[0,0,0],l:[0,0,0],f:50};let SQ=[],W=null;
const mean=(t0,t1,o)=>{o[0]=o[1]=o[2]=0;for(let i=0;i<6;i++){pos(t0+(t1-t0)*(i+.5)/6,A);for(let k=0;k<3;k++)o[k]+=A[k]/6}return o};
/* rotta media attorno a t, orizzontale: dalla strada fatta, o dal muso se è quasi fermo */
const head=(t,o)=>{const a=pos(t-.45,A),x=a[0],z=a[2],b=pos(t+.25,A),dx=b[0]-x,dz=b[2]-z,l=Math.hypot(dx,dz);const i=row(cl(t,T[0],dur()))*ROW,q0=D[i+3],q1=D[i+4],q2=D[i+5],q3=D[i+6],fx=-2*(q0*q2+q3*q1),fz=2*(q0*q0+q1*q1)-1,w=cl((l-.6)/2,0,1),u=dx/(l||1)*w+fx*(1-w),v=dz/(l||1)*w+fz*(1-w),L=Math.hypot(u,v)||1;o[0]=u/L;o[1]=0;o[2]=v/L;return o};
const floor=(x,y,z,m)=>{/* appoggio morbido: sotto una certa quota la camera rallenta e si ferma, non sbatte */const h=W.h(x,z,y)+m,d=y-h;return d>1.5?y:h+(d<-4?0:1.5*Math.exp((d-1.5)/1.5))};
const plan=w=>{W=w;SQ=[];const end0=dur();let t=0,i=0,sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,kinds=['chase','fly','orbit','lead','fly','chase','side','fly'];
 const cuts=[];for(let r=1;r<n;r++)if(D[r*ROW+18]&128||(D[r*ROW+18]&7)===3&&(D[(r-1)*ROW+18]&7)!==3)cuts.push([T[r],(D[r*ROW+18]&7)===3]);
 while(t<end0-.01){let e=Math.min(end0,t+4.6+rnd()*2.8);if(end0-e<2.2)e=end0;let boom=false;for(const[c,x]of cuts)if(c>t+.05&&c<e){/* uno schianto si guarda fino in fondo, una ripartenza cambia inquadratura */if(x){e=Math.min(end0,c+4);boom=true}else e=c;break}
  const sgn=rnd()<.5?-1:1,V=Math.hypot(...pos(t+.6,[0,0,0]).map((v,k)=>v-pos(t+.1,B)[k]))/.5;let k=boom?'fly':V<2.5?'orbit':kinds[i%kinds.length];const s={t0:t,t1:e,k,a:rnd()*TAU,w:(.3+rnd()*.25)*sgn,s:sgn,r:3.3+rnd()*1.2,h:.7+rnd()*.8};
  if(k==='fly'){/* a terra o a mezz'aria lungo la strada dell'aereo, in un punto da cui lo si vede davvero */const tm=boom?cuts.find(c=>c[0]>t)[0]-.1:t+(e-t)*.56,c=pos(tm,[0,0,0]),f=head(tm,[0,0,0]),v=Math.max(V,4);let ok=null;
   for(const d of[1,1.7,2.6])for(const g of[sgn,-sgn])for(const dy of[-1.1,-.2,1.3]){if(ok)break;const D0=cl(v*.3,3.2,8)*d+(boom?4:0),x=c[0]-f[2]*g*D0,z=c[2]+f[0]*g*D0,y=Math.max(c[1]+dy*d,W.h(x,z,c[1])+1.3),p=[x,y,z];if(W.near(p,1.2)<.9)continue;let clear=0;for(const u of[-.9,0,.7])if(W.wall(p,pos(tm+u,[0,0,0]))<0)clear++;if(clear>=2)ok=p}
   if(ok){s.p=ok;s.d=f;s.v=boom?0:v*.1;s.tm=tm;s.b=boom?tm+.1:0}else s.k='orbit'}
  SQ.push(s);t=e;i++}};
const SZ={f22:.9,tr:1.15,cs:1.15,cb:1.25,ex:1,mu:1.1,ac:1,al:1.6,av:1};
const auto=t=>{const s=SQ.find(q=>t<q.t1)||SQ[SQ.length-1],u=t-s.t0,z=SZ[S.pl]||1,p=C.p,l=C.l;pos(t,l);
 if(s.k==='fly'){for(let k=0;k<3;k++)p[k]=s.p[k]+s.d[k]*(t-s.tm)*s.v;if(s.b&&t>s.b){/* dopo lo scoppio lo sguardo scende con i rottami */const k=cl((t-s.b-.35)/1.2,0,1),e=k*k*(3-2*k);l[1]+=(Math.min(l[1],W.h(l[0],l[2],l[1])+.7)-l[1])*e}const d=Math.hypot(l[0]-p[0],l[1]-p[1],l[2]-p[2]);C.f=cl(Math.atan(1.3*z/Math.max(d,.5))*114.6,s.b?42:13,60)}
 else if(s.k==='orbit'){mean(t-.25,t+.25,B);const a=s.a+s.w*u,r=s.r*z;p[0]=B[0]+Math.sin(a)*r;p[2]=B[2]+Math.cos(a)*r;p[1]=B[1]+s.h+.35*Math.sin(u*.6);C.f=48}
 else{/* vicino all'aereo ma con l'elastico: il punto d'appoggio è la media della strada appena fatta */const c=s.k==='chase';mean(t-(c?.36:.42),t+(c?.04:.3),B);head(t,F);const d=c?-1.75*z:s.k==='lead'?3*z:.4,w=(c?.9*Math.sin(u*.55+s.a):s.k==='lead'?1.3*s.s:(3+.5*Math.sin(u*.7))*s.s)*z,y=c?.75+.2*Math.sin(u*.4):s.k==='lead'?.3:.35+.5*Math.sin(u*.5+s.a);p[0]=B[0]+F[0]*d-F[2]*w;p[2]=B[2]+F[2]*d+F[0]*w;p[1]=B[1]+y*z;C.f=c?52:44;if(c){l[0]+=F[0]*.8;l[2]+=F[2]*.8}}
 p[1]=floor(p[0],p[1],p[2],.45);return C};

/* ---------- drone libero ----------
   Un punto con la sua inerzia e una testa stabilizzata. Con «inquadra aereo» la testa segue l'aereo e la leva destra sposta solo l'inquadratura */
const Dr={p:[0,3,0],v:[0,0,0],y:0,x:0,ty:0,tx:0,oy:0,ox:0,f:50,tf:50,track:true};const turn=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const aim=(p,l)=>{const x=l[0]-p[0],y=l[1]-p[1],z=l[2]-p[2];return[Math.atan2(x,z),Math.atan2(y,Math.hypot(x,z))]};
const from=c=>{/* riparte da dove stava la camera di prima */for(let k=0;k<3;k++){Dr.p[k]=c.p[k];Dr.v[k]=0}const[a,b]=aim(c.p,c.l);Dr.y=Dr.ty=a;Dr.x=Dr.tx=b;Dr.oy=Dr.ox=0;Dr.f=Dr.tf=c.f};
/* q: f avanti, r destra, u su (da -1 a 1), a e b giro della testa in radianti, z zoom, s velocità */
const drone=(q,dt,l)=>{const d=Dr,sn=Math.sin(d.y),cs=Math.cos(d.y),V=13*q.s*(.35+.65*cl(d.f/50,.3,1.4)),k=1-Math.exp(-dt/.36),g=1-Math.exp(-dt/.13);const tv=[(sn*q.f-cs*q.r)*V,q.u*V*.7,(cs*q.f+sn*q.r)*V];for(let j=0;j<3;j++){d.v[j]+=(tv[j]-d.v[j])*k;d.p[j]+=d.v[j]*dt}
 const R=Math.hypot(d.p[0],d.p[2]);if(R>1500){d.p[0]*=1500/R;d.p[2]*=1500/R}d.p[1]=Math.min(700,d.p[1]);const y=floor(d.p[0],d.p[1],d.p[2],.4);if(y>d.p[1]){d.p[1]=y;if(d.v[1]<0)d.v[1]*=.5}
 if(d.track){d.oy=cl(d.oy+q.a,-.55,.55);d.ox=cl(d.ox+q.b,-.4,.4);const[a,b]=aim(d.p,l);d.ty=a+d.oy;d.tx=b+d.ox}else{d.ty+=q.a;d.tx+=q.b}d.tx=cl(d.tx,-1.5,1.5);d.y+=turn(d.y,d.ty)*g;d.x+=(d.tx-d.x)*g;d.tf=cl(d.tf*Math.exp(q.z),9,95);d.f+=(d.tf-d.f)*(1-Math.exp(-dt/.16));return pose(d.p,d.y,d.x,d.f)};
const pose=(p,y,x,f)=>{const c=Math.cos(x);for(let k=0;k<3;k++)C.p[k]=p[k];C.l[0]=p[0]+Math.sin(y)*c*9;C.l[1]=p[1]+Math.sin(x)*9;C.l[2]=p[2]+Math.cos(y)*c*9;C.f=f;return C};
/* la ripresa: mentre la clip scorre il volo del drone resta scritto, un punto ogni sessantesimo di clip. Ripassandoci sopra si rifà solo quel pezzo */
const take=(a,b)=>{const i0=cl(Math.round(a*HZ),0,cap-1),i1=cl(Math.round(b*HZ),0,cap-1);for(let i=Math.min(i0,i1);i<=i1;i++){const o=i*6;CT[o]=Dr.p[0];CT[o+1]=Dr.p[1];CT[o+2]=Dr.p[2];CT[o+3]=Dr.y;CT[o+4]=Dr.x;CT[o+5]=Dr.f;CS[i]=1}},taken=()=>{let c=0;const N=Math.min(cap,Math.ceil(dur()*HZ)+1);for(let i=0;i<N;i++)c+=CS[i];return N?c/N:0};
/* la ripresa riletta. Dove il drone non è mai passato resta fermo nel punto più vicino, e se deve seguire l'aereo lo segue */
const shot=t=>{const N=Math.min(cap,Math.ceil(dur()*HZ)+1),x=cl(t*HZ,0,N-1),i=Math.floor(x),u=x-i;if(CS[i]&&CS[Math.min(i+1,N-1)]){const a=i*6,b=Math.min(i+1,N-1)*6,far=Math.hypot(CT[a]-CT[b],CT[a+1]-CT[b+1],CT[a+2]-CT[b+2])>4,w=far?0:u,L=k=>CT[a+k]+(CT[b+k]-CT[a+k])*w;B[0]=L(0);B[1]=L(1);B[2]=L(2);return pose(B,CT[a+3]+turn(CT[a+3],CT[b+3])*w,L(4),L(5))}
 let j=-1;for(let d=0;d<N&&j<0;d++){if(i-d>=0&&CS[i-d])j=i-d;else if(i+d<N&&CS[i+d])j=i+d}if(j<0)return pose(Dr.p,Dr.y,Dr.x,Dr.f);const o=j*6;B[0]=CT[o];B[1]=CT[o+1];B[2]=CT[o+2];if(Dr.track){pos(t,A);const[a,b]=aim(B,A);return pose(B,a+Dr.oy,b+Dr.ox,CT[o+5])}return pose(B,CT[o+3],CT[o+4],CT[o+5])};
return{HZ,start,stop,tick,ev,end,SHOT,SPARK,BLAST,WRECK,KIND,get on(){return on},get time(){return rt},get has(){return!on&&n>30},dur,at,shots,fire,pos,mates,missiles,plan,auto,drone,from,take,taken,shot,Dr,get info(){return{righe:n,eventi:ne,byte:(D?.byteLength||0)+(EV?.byteLength||0)+(CT?.byteLength||0),riprese:SQ.map(s=>s.k+'@'+s.t0.toFixed(1))}}}})();
