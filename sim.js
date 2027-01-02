/* Fisica del volo (nomi e descrizioni degli aerei stanno in i18n.js). Assi: x destra, y su, -z avanti. */
const Sim=(()=>{
/* m massa, rs ½ρS, c0/ca portanza, st stallo, d0/dk resistenza, t spinta N, vp velocità dell'elica, vr velocità di riferimento,
   e/a/y efficacia di quota, alettoni, imbardata; h altezza del carrello, bat consumo, hp resistenza ai colpi, gun e mis in ARM */
const PL={
f22:{v:.5,g:.65,f:.55,m:.075,rs:.0276,c0:.22,ca:3.3,st:.34,d0:.05,dk:.2,t:.73,vp:19,vr:7.5,e:1,a:1,y:1,h:.16,gear:1,bat:1,hp:100,b:0.32,tq:0,tc:1.1},
tr:{ru:1,v:.3,g:.35,f:1,m:.35,rs:.112,c0:.3,ca:3.7,st:.38,d0:.055,dk:.15,t:2.7,vp:16,vr:7.4,e:.8,a:.6,y:.9,h:.2,gear:1,bat:.7,hp:130,dih:2.2,b:1.3,tq:1.1,tc:0.5},
ac:{ru:1,v:.7,g:1,f:.35,m:.5,rs:.123,c0:.08,ca:3.8,st:.36,d0:.05,dk:.16,t:8.2,vp:24,vr:9.5,e:1.35,a:1.45,y:1.7,h:.2,gear:1,bat:1.2,hp:100,dih:.3,b:1.1,tq:3.2,tc:0},
al:{ru:1,v:.4,g:.3,f:.75,m:.4,rs:.16,c0:.32,ca:4.6,st:.27,d0:.02,dk:.06,t:2,vp:15,vr:7,e:.75,a:.5,y:.9,h:.09,gear:0,bat:.5,hp:90,dih:1.8,b:2,tq:0.7,tc:0.4},
av:{v:1,g:.8,f:.3,m:.36,rs:.099,c0:.12,ca:3.5,st:.36,d0:.028,dk:.15,t:4.6,vp:31,vr:9.5,e:1.05,a:1.25,y:.6,h:.09,gear:0,bat:1.2,hp:80,dih:.5,b:1,tq:1.6,tc:0},
cs:{ru:1,v:.42,g:.35,f:.95,m:.55,rs:.135,c0:.3,ca:3.8,st:.37,d0:.05,dk:.13,t:3.9,vp:19,vr:8.4,e:.8,a:.6,y:.9,h:.2,gear:1,bat:.7,hp:130,dih:2,b:1.31,tq:1.2,tc:.45},
cb:{ru:1,v:.25,g:.4,f:.95,m:.38,rs:.176,c0:.34,ca:3.9,st:.38,d0:.06,dk:.13,t:2.5,vp:14,vr:6.3,e:.8,a:.55,y:1,h:.2,gear:1,bat:.6,hp:110,dih:1.9,b:1.42,tq:1,tc:.4},
ex:{ru:1,v:.75,g:1,f:.3,m:.55,rs:.122,c0:.04,ca:3.9,st:.37,d0:.045,dk:.15,t:9,vp:25,vr:10,e:1.4,a:1.6,y:1.8,h:.2,gear:1,bat:1.2,hp:100,dih:.2,b:1.04,tq:3.3,tc:0},
mu:{ru:1,v:.9,g:.7,f:.4,m:.75,rs:.144,c0:.14,ca:4,st:.33,d0:.032,dk:.12,t:8.2,vp:30,vr:11,e:.95,a:1.05,y:1,h:.2,gear:1,bat:1.1,hp:140,dih:.9,b:1.2,tq:3,tc:.3}};
let P=PL.f22;const setPlane=k=>{P=PL[k]||PL.f22};
/* il mondo dice altezza del suolo (y: da che altezza si guarda, conta sotto i ponti e in galleria) e tipo di superficie.
   nrm: normale già nota in quel punto (la sede dei binari), altrimenti si ricava dalle altezze attorno.
   plat: piattaforma che si muove sotto l'aereo, cioè un treno; e: secondi fra questo passo e l'ultima posizione dei treni */
const world={th:[],h:()=>0,nrm:null,plat:null,e:0,surf:(x,z)=>onRw([x,0,z])?'pista':'erba'};
/* pendenza del terreno: la normale, da quattro altezze attorno al punto. Sotto un grado vale come piano */
/* armi, un profilo per aereo. gun: canne, danno per colpo, raffiche al secondo, distanza fra le canne, secondi di fuoco continuo da fredda al surriscaldamento, secondi per raffreddarsi da rovente a fredda, velocità dei colpi, dispersione, tono dello sparo
   mis: missili a bordo, secondi per agganciare, danno */
const ARM={
f22:{gun:[2,1.8,17,.055,6,2.2,120,.008,1.12],mis:[4,.75,36]},/* cannone rapidissimo, si raffredda prima di tutti, e quattro missili */
mu:{gun:[2,4.4,8,.5,6.6,2.8,95,.012,.72],mis:[2,1.3,44]},/* sei mitragliatrici pesanti nelle ali: pochi istanti nel mirino bastano, e reggono la raffica più lunga */
av:{gun:[2,2,13,.05,4.4,2.7,108,.009,1.15],mis:[2,.55,34]},/* aggancio fulmineo */
ac:{gun:[1,4.2,10,.05,3.2,2.9,95,.011,1],mis:[1,1,42]},/* leggeri: contano le virate */
ex:{gun:[1,3.2,14,.05,2.9,2.6,100,.012,1.08],mis:[1,.85,42]},
tr:{gun:[1,4.5,9,.05,4.8,3.4,95,.009,.95],mis:[2,1.05,42]},/* equilibrato */
cs:{gun:[1,4.5,9,.05,5.2,3.8,95,.01,.95],mis:[3,1.2,40]},/* più lento, ma con un missile in più per difendersi */
cb:{gun:[1,4.2,10,.05,5.6,4.6,95,.012,.92],mis:[2,1.15,42]},/* raffiche lunghe, ma poi ci mette molto a raffreddarsi */
al:{gun:[1,13,2.6,.05,3.9,3.2,160,.0018,.62],mis:[2,.95,42]}};/* tiratore: pochi colpi, precisi e pesanti */
for(const k in ARM)Object.assign(PL[k],ARM[k]);
const UP=[0,1,0],slope=(x,z,y)=>{const R=world.nrm&&world.nrm(x,z,y);if(R)return R[1]>.9998?UP:R;const e=.75,h=world.h,a=(h(x-e,z,y)-h(x+e,z,y))/(2*e),b=(h(x,z-e,y)-h(x,z+e,y))/(2*e),l=Math.hypot(a,1,b);return l<1.0002?UP:[a/l,1/l,b/l]},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)), G=9.81;
/* o: dove scrivere il risultato. I passi di fisica sono 240 al secondo: usano sempre gli stessi vettori, senza crearne di nuovi */
const rot=(q,v,o)=>{const x=q[0],y=q[1],z=q[2],w=q[3],a=v[0],b=v[1],c=v[2],tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);
 if(!o)return[a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx];o[0]=a+w*tx+y*tz-z*ty;o[1]=b+w*ty+z*tx-x*tz;o[2]=c+w*tz+x*ty-y*tx;return o};
const inv=(q,o)=>{if(!o)return[-q[0],-q[1],-q[2],q[3]];o[0]=-q[0];o[1]=-q[1];o[2]=-q[2];o[3]=q[3];return o};
const AF=[0,0,-1],AR=[1,0,0],AU=[0,1,0],vF=[0,0,0],vR=[0,0,0],vU=[0,0,0],vA=[0,0,0],vB=[0,0,0],vD=[0,0,0],vL=[0,0,0],vX=[0,0,0],qI=[0,0,0,1];
/* forza e rotazione applicate allo stato, un passo */
const turn=(q,w,h)=>{const x=q[0],y=q[1],z=q[2],W=q[3],a=w[0],b=w[1],c=w[2],n0=x+h*(W*a+y*c-z*b),n1=y+h*(W*b+z*a-x*c),n2=z+h*(W*c+x*b-y*a),n3=W-h*(x*a+y*b+z*c),m=Math.hypot(n0,n1,n2,n3);q[0]=n0/m;q[1]=n1/m;q[2]=n2/m;q[3]=n3/m};
/* direzione della portanza: perpendicolare al moto, nel piano di simmetria */
const lift=(r,d)=>{const a=r[1]*d[2]-r[2]*d[1],b=r[2]*d[0]-r[0]*d[2],c=r[0]*d[1]-r[1]*d[0],n=Math.hypot(a,b,c)||1;vL[0]=a/n;vL[1]=b/n;vL[2]=c/n;return vL};
const expo=v=>v*(.55+.45*v*v);
const RW={x:4,z0:3,z1:-95}; /* pista asfaltata */
const onRw=p=>Math.abs(p[0])<RW.x&&p[2]<RW.z0&&p[2]>RW.z1;
function fresh(gnd){gnd=gnd&&P.gear;return{flown:false,p:gnd?[0,P.h,-5]:[.5,1.7,-.4],v:[0,0,0],q:[0,0,0,1],w:[0,0,0],t:0,air:0,bat:1,mode:gnd?'ground':'hand',el:0,ail:0,pw:0,al:0,V:0,roll:0,pitch:0,head:0,stunt:null,maxAlt:0,why:'',lost:false,wind:[0,0,0],tb:[0,0,0,0,0,0],asy:(Math.random()-.5)*.14,hp:100,rest:0,bo:0,bf:1,bl:false,car:null}}
function launch(s){s.mode='fly';s.flown=true;s.air=0;s.v=[0,.5,-Math.max(7,P.vr*.92)];}
/* sui dossi in discesa il peso tiene l'aereo appoggiato: resta a terra finché la portanza non lo solleva davvero */
const stick=(s,gh,F)=>{if(s.mode!=='ground'||s.p[1]<=gh||s.p[1]>gh+.08)return;const n=slope(s.p[0],s.p[2],s.p[1]),k=dot(s.v,n);if(n===UP||k>.35||dot(F,n)>=0)return;s.p[1]=gh;if(k>0)s.v=s.v.map((c,j)=>c-n[j]*k)};
/* sopra un treno in corsa: il contatto si calcola con la velocità del tetto come riferimento, poi la si restituisce all'aereo insieme alla rotazione in curva */
const deck=s=>world.plat?world.plat(s.p,world.e):null,
 minus=(s,pf)=>{for(let j=0;j<3;j++)s.v[j]-=pf.v[j]},
 back=(s,pf,dt)=>{if(pf){for(let j=0;j<3;j++)s.v[j]+=pf.v[j];const a=pf.om*dt/2,S=Math.sin(a),C=Math.cos(a),[x,y,z,w]=s.q;s.q=[C*x+S*z,C*y+S*w,C*z-S*x,C*w-S*y]}return s},
 /* a motore spento le ruote fanno presa: il vento della corsa non porta via l'aereo. Con il gas si decolla come da terra */
 grip=(s,F,M)=>{if(s.car&&s.mode==='ground'&&s.pw<.3){F[0]*=.12;F[2]*=.12;F[1]=Math.min(F[1],-M*G*.4)}},
 lay=(s,gh,F,pf)=>{if(!pf)return stick(s,gh,F);if(s.mode==='ground'&&s.pw<.3&&s.p[1]<gh+.12)s.p[1]=gh};
/* beccheggio per la 6G: in volo dall'orizzonte, fermi o in corsa su un pendio dal terreno, altrimenti in salita non si decolla */
const pitchG=s=>s.mode==='ground'&&s.rp!=null?s.rp:s.pitch;
/* freno a motore spento, solo in pendenza: ferma l'aereo fino al limite della parete, anche atterrando in discesa */
const brake=(s,g,hill,fr)=>hill&&s.pw<.08&&g<14?Math.max(fr,7.2):fr;
/* assetto a terra: il carrello segue il terreno e tiene la rotta. n normale del terreno */
const level=(s,n,f,r,u,V,dt,ry)=>{const fl=n===UP,pr=fl?s.pitch:Math.asin(cl(dot(f,n),-1,1)),rr=fl?s.roll:Math.atan2(-dot(r,n),dot(u,n));/* in discesa il muso segue il terreno, a meno che chi pilota tiri la leva per decollare */if(!(pr<0||Math.abs(rr)>.02||V<5||!fl&&ry<.25))return;
 const e=1-Math.exp(-dt*8),w=s.w;let y=s.head,q=[0,Math.sin(y/2),0,Math.cos(y/2)];
 if(!fl){const a=[n[2],0,-n[0],1+n[1]],l=Math.hypot(...a);for(let j=0;j<4;j++)a[j]/=l;const h=[-Math.sin(y),0,-Math.cos(y)];h[1]=-(n[0]*h[0]+n[2]*h[2])/n[1];const d=rot(inv(a),h);y=Math.atan2(-d[0],-d[2]);const S=Math.sin(y/2),C=Math.cos(y/2);q=[a[0]*C-a[2]*S,a[3]*S,a[0]*S+a[2]*C,a[3]*C]}
 const g=q[0]*s.q[0]+q[1]*s.q[1]+q[2]*s.q[2]+q[3]*s.q[3]<0?-1:1;s.q=s.q.map((c,j)=>c+(q[j]*g-c)*e);const m=Math.hypot(...s.q);s.q=s.q.map(c=>c/m);w[0]*=1-e;w[2]*=1-e};
/* a terra: si sterza anche con lo stick destro; da fermi l'aereo si ripara, si ricarica e può ripartire da dove si trova */
function rest(s,i,g,r,f,dt){s.w[1]-=cl(i.lx+i.rx,-1,1)*Math.min(g+s.pw*3,5)*2.6*dt;
 /* appena riprende a rullare non è più fermo */if(g>1||s.pw>.3)s.rest=0;
 if(s.flown&&g<.35&&s.pw<.12&&s.air>1){s.rest+=dt;if(s.rest>.8){s.hp=Math.min(100,s.hp+dt*30);s.bat=Math.min(1,s.bat+dt*.25)}}}
/* lancio a mano dal punto in cui è atterrato, nella direzione del muso */
function relaunch(s){const f=rot(s.q,[0,0,-1]),h=Math.hypot(f[0],f[2])||1,v=Math.max(7,P.vr*.95);s.mode='fly';s.air=0;s.rest=0;s.bounce=0;const n=slope(s.p[0],s.p[2],s.p[1]);const pf=deck(s);s.p[1]+=pf&&pf.in?.35:1.5;/* in salita si lancia più in alto */s.v=[f[0]/h*v,1+Math.max(0,-(n[0]*f[0]+n[2]*f[2])/h/n[1])*v,f[2]/h*v];if(pf)for(let j=0;j<3;j++)s.v[j]+=pf.v[j]*.6;s.car=null;s.w=[0,0,0];const y=Math.atan2(-f[0],-f[2]);s.q=[0,Math.sin(y/2),0,Math.cos(y/2)]}
/* i: thr 0..1, lx, rx (+destra), ry (+avanti), g6, tp,tr,tm (scatti), bp,br (difetto da correggere), wind m/s */
/* quanto risponde l'imbardata. L'F22S e l'ala volante non hanno timone: girano solo con la differenza fra i motori, a gas zero niente.
   Gli altri hanno un timone nell'aria: a tutto gas è come prima, a motore spento resta fino all'80%, in base alla velocità */
const yaw=(s,n)=>P.ru?s.pw+(1-s.pw)*.8*Math.min(1,n):s.pw;
/* boost: tutto gas, più spinta e più velocità massima finché dura la riserva (2,5 secondi, 9 per ricaricarla).
   bo quanto spinge adesso, bf riserva, bl riserva finita: bisogna lasciare il tasto prima di riusarlo */
const boost=(s,i,link,dt)=>{const on=!!i.bo&&link&&!s.bl&&s.bat>.06&&(s.bo>.05||s.bf>.1)&&(s.mode==='fly'||s.mode==='ground');s.bf=on?Math.max(0,s.bf-dt/2.5):Math.min(1,s.bf+dt/9);
 if(s.bf<=0)s.bl=true;if(!i.bo)s.bl=false;if(on||s.bo)s.bo+=((on?1:0)-s.bo)*(1-Math.exp(-dt*7));if(!on&&s.bo<.001)s.bo=0;if(on)s.bat=Math.max(0,s.bat-dt*P.bat*.022);return on};
const step=(s,i,dt)=>(i.easy?stepE:stepR)(s,i,dt);
function stepE(s,i,dt){
 s.t+=dt;const gu=i.wind*(1+.25*Math.sin(s.t*.9)+.18*Math.sin(s.t*2.3+1));
 s.wind[0]=i.wind*.22*Math.sin(s.t*.5);s.wind[1]=0;s.wind[2]=gu;
 const link=!s.lost,thr=boost(s,i,link,dt)?1:link&&s.bat>0?i.thr:0;
 s.pw+=(thr-s.pw)*(1-Math.exp(-dt*9));
 s.bat=Math.max(0,s.bat-dt*P.bat*(.0004+.0024*s.pw*s.pw+.0013*s.pw));
 const f=rot(s.q,AF,vF),r=rot(s.q,AR,vR),u=rot(s.q,AU,vU);
 s.pitch=Math.asin(cl(f[1],-1,1));s.roll=Math.atan2(-r[1],u[1]);s.head=Math.atan2(-f[0],-f[2]);
 let rx=link?i.rx:0,ry=link?-i.ry:0,lx=link?i.lx:0;
 const tE=i.tp*-.035+i.bp,tA=i.tr*.035+i.br;
 let el,ail;
 if(s.stunt){const k=s.stunt;k.t+=dt;
  if(k.k==='loop'){el=1;ail=0;k.a+=Math.abs(s.w[0])*dt}else{ail=k.s;el=.05;k.a+=Math.abs(s.w[2])*dt}
  if(k.a>5.9||k.t>3)s.stunt=null}
 else if(i.g6){el=2.4*(expo(ry)*.5+.05+tE-pitchG(s))-.22*s.w[0]+.35*Math.abs(Math.sin(s.roll));ail=2*(expo(rx)*.85+tA-s.roll)+.18*s.w[2]}
 else{el=expo(ry)*.9+tE*1.2-.05*s.w[0];ail=expo(rx)*.9+tA*1.2+.03*s.w[2]}
 el=cl(el,-1,1);ail=cl(ail,-1,1);const kS=1-Math.exp(-dt*18);s.el+=(el-s.el)*kS;s.ail+=(ail-s.ail)*kS;
 if(s.mode==='hand')return s;
 if(s.mode==='done')return s;
 if(s.flown)s.air+=dt;
 const a=vA;for(let j=0;j<3;j++)a[j]=s.v[j]-s.wind[j];const b=rot(inv(s.q,qI),a,vB),V=Math.hypot(a[0],a[1],a[2])||1e-4;
 const al=Math.atan2(-b[1],-b[2]),be=Math.asin(cl(b[0]/V,-1,1));s.V=V;s.al=al;
 const M=P.m;let CL=P.c0+P.ca*al;const st=P.st;
 if(al>st)CL=Math.max(P.c0+P.ca*st-(al-st)*3.2,Math.sin(2*al)*.75);
 if(al<-.3)CL=Math.min(-.7+(-.3-al)*2,Math.sin(2*al)*.6);
 const CD=P.d0+P.dk*Math.min(CL*CL,1.6)+1.1*Math.sin(al)**2*(Math.abs(al)>st?1:.2)+.5*be*be;
 const Q=P.rs*V*V,vd=vD;for(let j=0;j<3;j++)vd[j]=a[j]/V;
 const L=lift(r,vd);
 const T=P.t*(1+1.1*s.bo)*Math.pow(s.pw,1.1)*Math.max(0,1-V/(P.vp*(1+.4*s.bo)))*(s.bat<.06?.4:1)*(s.hp<25?.8:1);
 const F=vX;for(let k=0;k<3;k++)F[k]=L[k]*Q*CL-vd[k]*Q*CD+f[k]*T-r[k]*Q*be*.9;F[1]-=M*G;grip(s,F,M);
 for(let k=0;k<3;k++)s.v[k]+=F[k]/M*dt;
 const n=Math.min((V/P.vr)**2,2.2),D=V/P.vr,pr=.25*s.pw*(P.a>1.2?1:0);
 const w=s.w;
 w[0]+=(48*P.e*(n+pr)*s.el-42*n*(al-.06)-(1+9*D)*w[0])*dt;
 w[2]+=(-66*P.a*(n+pr)*s.ail+n*7*(P.dih||1)*be-(1+11*D)*w[2])*dt;
 w[1]+=(-n*46*be-17*P.y*(lx+i.tm*.05)*yaw(s,n)-(1+7*D)*w[1])*dt;
 turn(s.q,w,dt/2);for(let k=0;k<3;k++)s.p[k]+=s.v[k]*dt;s.maxAlt=Math.max(s.maxAlt,s.p[1]);
 const pd=deck(s),g0=world.h(s.p[0],s.p[2],s.p[1]),pf=pd&&pd.h>=g0?pd:null,gh=(pf?pf.h:g0)+P.h;lay(s,gh,F,pf);s.car=pf&&s.p[1]<=gh+.12?pf.car:null;
 if(s.p[1]<=gh){if(pf)minus(s,pf);const nn=pf?UP:slope(s.p[0],s.p[2],s.p[1]),hill=nn!==UP,vs=-dot(s.v,nn),sf=pf?'pista':world.surf(s.p[0],s.p[2],s.p[1]),un=dot(u,nn),pr=hill?Math.asin(cl(dot(f,nn),-1,1)):s.pitch,rr=hill?Math.atan2(-dot(r,nn),un):s.roll,wall=nn[1]<.78;s.rp=hill?pr:null;
  if(sf==='acqua'||s.mode==='fly'&&(wall||vs>2.3||un<.8||pr<-.32)||hill&&s.mode==='ground'&&(vs>2.3||wall&&V>3)){s.mode='crash';s.p[1]=gh;s.hit={sf,vs,V,wall,roll:rr,pitch:pr,thr:s.pw,tail:s.v[2]>1&&i.wind>1,al};return back(s,pf,dt)}
  if(s.mode==='fly'){s.mode='ground';s.touch={vs,V,sf,x:s.p[0],z:s.p[2],tail:s.v[2]>0&&i.wind>1}}
  s.p[1]=gh;if(vs>0)s.v=s.v.map((c,k)=>c+nn[k]*vs);
  const g=Math.hypot(s.v[0],s.v[2]),fr=Math.min(g,brake(s,g,hill,!P.gear&&!pf?(s.pw>.4?1.6:6):pf&&s.pw<.3?15:sf==='pista'?.9:5.5)*dt);if(g>0){if(hill)s.v[1]-=s.v[1]/g*fr;s.v[0]-=s.v[0]/g*fr;s.v[2]-=s.v[2]/g*fr}
  /* le ruote non scivolano di lato */
  const sl=(s.v[0]*r[0]+s.v[2]*r[2])*(1-Math.exp(-dt*6));s.v[0]-=r[0]*sl;s.v[2]-=r[2]*sl;if(hill)s.v[1]+=(nn[0]*r[0]+nn[2]*r[2])*sl/nn[1];
  /* il carrello tiene l'aereo in piano */
 level(s,nn,f,r,u,pf&&s.pw<.3?0:V,dt,ry);
  rest(s,i,g,r,f,dt);back(s,pf,dt)}
 else if(s.mode==='ground'&&(s.p[1]>gh+.45||s.p[1]>gh+.2&&slope(s.p[0],s.p[2],s.p[1])!==UP)){s.mode='fly';s.flown=true;s.rest=0;s.air=0};
 return s}
/* ---- modello realistico ----
   Le due semiali hanno ognuna il proprio angolo d'attacco: rollio, raffiche e alettoni le caricano in modo diverso,
   quindi lo stallo può cominciare da un lato, far cadere l'ala e diventare vite. */
const gs=()=>(Math.random()+Math.random()+Math.random()-1.5)*2;
/* wS: 1 se quella semiala è in stallo */
let wS=0;function wing(a,d,st,da){const lim=st-.05*Math.max(d,0),k=P.c0+P.ca*a+da*d;let c=k;
 if(a>lim)c=Math.max(P.c0+P.ca*lim+da*d*.4-(a-lim)*6,Math.sin(2*a)*.72);else if(a<-.24)c=Math.min(P.c0-P.ca*.24+da*d*.4+(-.24-a)*5,Math.sin(2*a)*.6);
 wS=a>lim||a<-.24?1:0;return c}
const drag=(c,x,z,ge)=>P.d0+P.dk*Math.min(c*c,2)*(1-.45*ge)+1.15*Math.sin(x)**2*(z?1:.2),servo=(a,b,dt)=>a+cl((cl(b,-1,1)-a)*(1-Math.exp(-dt*22)),-dt*11,dt*11);
function stepR(s,i,dt){
 s.t+=dt;const gh0=world.h(s.p[0],s.p[2],s.p[1]),hg=Math.max(s.p[1]-gh0,0),V0=Math.max(s.V,3),tb=s.tb;
 /* vento più forte in quota, turbolenza che nasce dal vento e dal terreno, termiche */
 const W=i.wind*(.6+.4*Math.min(1,hg/12))*(1+.22*Math.sin(s.t*.7)+.16*Math.sin(s.t*1.9+1)),sg=.07+.13*i.wind,k=Math.exp(-dt*V0/(3.5+hg*.5)),q0=Math.sqrt(1-k*k);
 for(let j=0;j<4;j++)tb[j]=tb[j]*k+q0*sg*gs();for(let j=4;j<6;j++)tb[j]=tb[j]*Math.exp(-dt*.25)+Math.sqrt(dt)*.012*gs();
 let up=0;for(let j=0;j<world.th.length;j++){const e=world.th[j],x=e[0],z=e[1],rr=e[2],w=e[3];up+=w*Math.exp(-((s.p[0]-x)**2+(s.p[2]-z)**2)/(rr*rr))*Math.min(1,hg/14)}
 const nf=Math.min(1,hg/2.5);s.wind[0]=i.wind*.22*Math.sin(s.t*.5)+tb[0];s.wind[1]=tb[1]*nf+up;s.wind[2]=W+tb[2];
 const link=!s.lost,thr=boost(s,i,link,dt)?1:link&&s.bat>0?i.thr:0;
 /* il motore impiega tempo a salire di giri; la batteria perde tensione */
 s.pw+=(thr-s.pw)*(1-Math.exp(-dt*(thr>s.pw?7:5)));
 s.bat=Math.max(0,s.bat-dt*P.bat*(.0004+.0024*s.pw*s.pw+.0013*s.pw));
 const f=rot(s.q,AF,vF),r=rot(s.q,AR,vR),u=rot(s.q,AU,vU);
 s.pitch=Math.asin(cl(f[1],-1,1));s.roll=Math.atan2(-r[1],u[1]);s.head=Math.atan2(-f[0],-f[2]);
 const rx=link?i.rx:0,ry=link?-i.ry:0,lx=link?i.lx:0,tE=i.tp*-.035+i.bp,tA=i.tr*.035+i.br;let el,ail;
 if(s.stunt){const m=s.stunt;m.t+=dt;if(m.k==='loop'){el=1;ail=cl(-s.roll*.4,-.3,.3)*(Math.abs(s.pitch)<1?1:0);m.a+=Math.abs(s.w[0])*dt}else{ail=m.s;el=.05;m.a+=Math.abs(s.w[2])*dt}if(m.a>5.9||m.t>3)s.stunt=null}
 /* 6G: tiene l'assetto, non la quota, e il suo orizzonte deriva un poco */
 else if(i.g6){el=2.1*(expo(ry)*.52+.05+tE-pitchG(s)+tb[4])-.22*s.w[0]+.12*Math.abs(Math.sin(s.roll));ail=1.8*(expo(rx)*.9+tA-s.roll+tb[5])+.16*s.w[2]}
 else{el=expo(ry)*.95+tE*1.2;ail=expo(rx)*.95+tA*1.2}
 s.el=servo(s.el,el,dt);s.ail=servo(s.ail,ail,dt);el=s.el;ail=s.ail;
 if(s.mode==='hand'||s.mode==='done')return s;
 if(s.flown)s.air+=dt;
 const a=vA;for(let j=0;j<3;j++)a[j]=s.v[j]-s.wind[j];const b=rot(inv(s.q,qI),a,vB),V=Math.hypot(a[0],a[1],a[2])||1e-4,al=Math.atan2(-b[1],-b[2]),be=Math.asin(cl(b[0]/V,-1,1));s.V=V;s.al=al;
 const M=P.m,n=Math.min((V/P.vr)**2,2.6),D=V/P.vr,pr=.25*s.pw*(P.a>1.2?1:P.b<.5?.35:.12),w=s.w,yp=P.b*.22,KR=11*P.vr/(2*P.ca*yp),da=33*P.a/KR;
 const dw=cl(w[2]*yp/Math.max(V,2.5)+tb[3]*.5*nf/Math.max(V,3),-.6,.6),cL=wing(al+dw,ail,P.st*(1+s.asy),da),sL=wS,cR=wing(al-dw,-ail,P.st*(1-s.asy),da),sR=wS,CL=(cL+cR)/2,sm=(sL+sR)/2;
 /* effetto suolo: più portanza e meno resistenza indotta vicino a terra */
 const ge=Math.exp(-Math.max(hg-P.h,0)/P.b*2.6),dL=drag(cL,al+dw,sL,ge),dR=drag(cR,al-dw,sR,ge),CD=(dL+dR)/2+.55*be*be+.015*(1-s.pw);
 const Q=P.rs*V*V,vd=vD;for(let j=0;j<3;j++)vd[j]=a[j]/V;const L=lift(r,vd);
 const T=P.t*(1+1.1*s.bo)*Math.pow(s.pw,1.3)*Math.max(0,1-V/(P.vp*(1+.4*s.bo)))*(s.bat<.06?.4:.78+.22*Math.pow(s.bat,.6)-.05*s.pw)*(s.hp<25?.8:1),F=vX;for(let j=0;j<3;j++)F[j]=L[j]*Q*CL*(1+.13*ge)-vd[j]*Q*CD+f[j]*T-r[j]*Q*be*.9;F[1]-=M*G;grip(s,F,M);for(let j=0;j<3;j++)s.v[j]+=F[j]/M*dt;
 /* momenti: stallo che abbassa il muso, imbardata inversa, coppia e trazione asimmetrica dell'elica, precessione */
 const over=Math.max(0,al-P.st),tq=P.tq*s.pw*s.pw,p0=w[0],y0=w[1],r0=w[2];
 w[0]+=(48*P.e*(n+pr)*el*(1-.35*sm)-42*n*(al-.06)-26*n*over-(1+9*D)*p0+P.tc*s.pw-1.3*n*ge+tq*.35*y0)*dt;
 w[2]+=(-KR*n*(cL-cR)-66*P.a*pr*ail+n*7*(P.dih||1)*be+tq*(1-.4*Math.min(D,1.5))-r0*(1+1.2*D))*dt;
 w[1]+=(-n*40*be-17*P.y*(lx+i.tm*.05)*yaw(s,n)+34*n*(dL-dR)+2.4*n*ail*Math.max(CL,0)+tq*1.6*Math.max(al,0)*Math.min(1,1/D)-tq*.35*p0-(1+6*D)*y0)*dt;
 for(let j=0;j<3;j++)w[j]=cl(w[j],-22,22);
 turn(s.q,w,dt/2);for(let j=0;j<3;j++)s.p[j]+=s.v[j]*dt;s.maxAlt=Math.max(s.maxAlt,s.p[1]);
 const pd=deck(s),g0=world.h(s.p[0],s.p[2],s.p[1]),pf=pd&&pd.h>=g0?pd:null,gh=(pf?pf.h:g0)+P.h;lay(s,gh,F,pf);s.car=pf&&s.p[1]<=gh+.12?pf.car:null;
 if(s.p[1]<=gh){if(pf)minus(s,pf);const nn=pf?UP:slope(s.p[0],s.p[2],s.p[1]),hill=nn!==UP,vs=-dot(s.v,nn),sf=pf?'pista':world.surf(s.p[0],s.p[2],s.p[1]),un=dot(u,nn),pr=hill?Math.asin(cl(dot(f,nn),-1,1)):s.pitch,rr=hill?Math.atan2(-dot(r,nn),un):s.roll,wall=nn[1]<.78;s.rp=hill?pr:null;
  if(sf==='acqua'||s.mode==='fly'&&(wall||vs>2.1||un<.84||pr<-.27)||hill&&s.mode==='ground'&&(vs>2.3||wall&&V>3)){s.mode='crash';s.p[1]=gh;s.hit={sf,vs,V,wall,roll:rr,pitch:pr,thr:s.pw,tail:s.v[2]>1&&i.wind>1,al,spin:Math.abs(w[1])>2.5&&sm>0};return back(s,pf,dt)}
  s.p[1]=gh;
  /* tocco veloce: rimbalza e torna in aria */
  if(s.mode==='fly'&&vs>.55){const k=vs*(sf==='pista'?.42:.28);s.v=s.v.map((c,j)=>c+nn[j]*vs+nn[j]*k);w[0]+=.5*vs;s.bounce=(s.bounce||0)+1;return back(s,pf,dt)}
  if(s.mode==='fly'){s.mode='ground';s.touch={vs,V,sf,b:s.bounce||0,x:s.p[0],z:s.p[2],tail:s.v[2]>0&&i.wind>1};s.bounce=0}
  if(vs>0)s.v=s.v.map((c,j)=>c+nn[j]*vs);
  const g=Math.hypot(s.v[0],s.v[2]),fr=Math.min(g,brake(s,g,hill,!P.gear&&!pf?(s.pw>.4?1.6:6):pf&&s.pw<.3?15:sf==='pista'?.9:P.b<.5?6.5:3.2)*dt);if(g>0){if(hill)s.v[1]-=s.v[1]/g*fr;s.v[0]-=s.v[0]/g*fr;s.v[2]-=s.v[2]/g*fr}
  if(sf!=='pista'&&g>2){s.v[1]+=Math.random()<dt*9?g*.03:0;w[2]+=gs()*g*dt*2}
  const sl=(s.v[0]*r[0]+s.v[2]*r[2])*(1-Math.exp(-dt*6));s.v[0]-=r[0]*sl;s.v[2]-=r[2]*sl;if(hill)s.v[1]+=(nn[0]*r[0]+nn[2]*r[2])*sl/nn[1];
  /* il vento di lato spinge il muso controvento */
  if(g>.5)w[1]+=cl(s.wind[0]*.05*g,-1,1)*dt;
 level(s,nn,f,r,u,pf&&s.pw<.3?0:V,dt,ry);
  rest(s,i,g,r,f,dt);back(s,pf,dt)}
 else if(s.mode==='ground'&&(s.p[1]>gh+.45||s.p[1]>gh+.2&&slope(s.p[0],s.p[2],s.p[1])!==UP)){s.mode='fly';s.flown=true;s.rest=0;s.air=0}
 return s}
return{PL,setPlane,plane:()=>P,world,slope,fresh,launch,relaunch,step,rot,cl,RW,onRw}})();
if(typeof module!=='undefined')module.exports=Sim;
