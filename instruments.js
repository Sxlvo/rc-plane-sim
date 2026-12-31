/* Strumenti di volo: lo stesso disegno serve ai quadranti sullo schermo e a quelli nel cruscotto 3D. */
const Dials=(()=>{
const F='"Saira Semi Condensed",Barlow,sans-serif',R=Math.PI/180,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
/* scala degli archi colorati della velocità, ricavata dai dati dell'aereo (km/h) */
const speeds=P=>{const vs=Math.sqrt(P.m*9.81/(P.rs*(P.c0+P.ca*P.st)))*3.6,vm=P.vp*3.6,max=Math.ceil(vm*1.08/20)*20;return{vs,no:vm*.72,ne:vm*.95,max,step:max>100?20:max>50?10:5}};
/* angolo della lancetta: 0 in alto, positivo in senso orario */
const ang={spd:(v,o)=>-150+300*cl(v/o.max,0,1.03),alt:v=>(v%100)*3.6,alt2:v=>(v%1000)*.36,vs:v=>-90+cl(v,-10.6,10.6)*16.5,thr:v=>-130+260*cl(v,0,1),bat:v=>-130+260*cl(v,0,1),bo:v=>-130+260*cl(v,0,1),hp:v=>-130+260*cl(v,0,1),g:v=>-150+300*cl((v+5)/15,0,1.02)};
/* stili dei quadranti: fondo, scritte, ghiera, etichette, lancette. std classico; war fosforo caldo su nero; cream avorio d'epoca; white e red da acrobazia; glid da aliante; jet moderno */
const PAL={std:{b:['#1b2024','#0b0e10'],fg:'#f3f1e6',r:['#5a636b','#1d2328','#39424a'],lb:'#aeb8bf',nd:0xffb020,n2:0xf3f1e6},
war:{b:['#15150f','#080807'],fg:'#d8e39a',r:['#3c3f3a','#121412','#2a2d29'],lb:'#a9b07c',nd:0xe4efa6,n2:0xe4efa6},
cream:{b:['#f4ecd2','#dccfa8'],fg:'#221d14',r:['#d9c48a','#6f5a2c','#b89a52'],lb:'#6b5a38',nd:0xa3221a,n2:0x221d14},
white:{b:['#ffffff','#dfe3e5'],fg:'#101416',r:['#2b2f33','#0b0d0f','#1e2226'],lb:'#4c565c',nd:0xd0261c,n2:0x14181a},
red:{b:['#17191b','#0b0c0d'],fg:'#ffffff',r:['#d5d9dc','#7c848a','#b4babe'],lb:'#ff6a5a',nd:0xff3a26,n2:0xffffff},
glid:{b:['#14181a','#0a0c0d'],fg:'#ffffff',r:['#24282b','#0c0e10','#191d20'],lb:'#c9d1d5',nd:0xffffff,n2:0xffffff},
jet:{b:['#0f1417','#070a0c'],fg:'#d9f2e4',r:['#343d43','#0f1316','#232a2f'],lb:'#7fa894',nd:0x7dffb0,n2:0xe8fff2}};
/* sfondo opaco, ghiera, tacche e numeri. s = lato in pixel, digital = riquadro per il numero */
function face(x,s,kind,o={}){const c=s/2,r=c*.88,T=o.t||(k=>k),Q=PAL[o.st]||PAL.std,fg=Q.fg;x.save();x.clearRect(0,0,s,s);x.translate(c,c);
 {let g=x.createLinearGradient(-c,-c,c,c);g.addColorStop(0,Q.r[0]);g.addColorStop(.45,Q.r[1]);g.addColorStop(1,Q.r[2]);x.fillStyle=g;x.beginPath();x.arc(0,0,c*.985,0,7);x.fill();x.fillStyle='#0a0d0f';x.beginPath();x.arc(0,0,c*.905,0,7);x.fill();g=x.createRadialGradient(0,-c*.3,c*.1,0,0,c*.9);g.addColorStop(0,Q.b[0]);g.addColorStop(1,Q.b[1]);x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill();
  if(!o.flat)for(const a of[45,135,225,315]){const X=Math.cos(a*R)*c*.945,Y=Math.sin(a*R)*c*.945;x.fillStyle='#0d1012';x.beginPath();x.arc(X,Y,c*.032,0,7);x.fill();x.strokeStyle='#6c757d';x.lineWidth=c*.012;x.beginPath();x.moveTo(X-c*.02,Y-c*.012);x.lineTo(X+c*.02,Y+c*.012);x.stroke()}}
 const tick=(a,l,w,col=fg)=>{const q=(a-90)*R;x.strokeStyle=col;x.lineWidth=c*w;x.beginPath();x.moveTo(Math.cos(q)*r*.97,Math.sin(q)*r*.97);x.lineTo(Math.cos(q)*r*(.97-l),Math.sin(q)*r*(.97-l));x.stroke()},
  txt=(a,d,s2,z,col=fg)=>{const q=(a-90)*R;x.fillStyle=col;x.font=`700 ${c*z}px ${F}`;x.textAlign='center';x.textBaseline='middle';x.fillText(s2,Math.cos(q)*r*d,Math.sin(q)*r*d+c*.015)},
  arc=(a,b,col,w=.055,d=.95)=>{x.strokeStyle=col;x.lineWidth=c*w;x.beginPath();x.arc(0,0,r*d,(a-90)*R,(b-90)*R);x.stroke()},
  lab=(s2,y,z=.13,col=Q.lb)=>{x.fillStyle=col;x.font=`700 ${c*z}px ${F}`;x.textAlign='center';x.textBaseline='middle';x.fillText(s2,0,c*y)};
 if(kind==='spd'){const q=o.sp,a=v=>ang.spd(v,q);arc(a(q.vs*.88),a(q.vs*1.7),fg,.03,.88);arc(a(q.vs),a(q.no),'#3fae4c');arc(a(q.no),a(q.ne),'#e8b92a');tick(a(q.ne),.2,.04,'#e23a2e');for(let v=0;v<=q.max;v+=q.step/2)tick(a(v),v%q.step?.07:.13,v%q.step?.014:.026);for(let v=0;v<=q.max;v+=q.step)if(q.max/q.step<9||v%(q.step*2)===0)txt(a(v),.67,v,.2);lab(T('hud.dial.spd'),-.32)}
 else if(kind==='alt'){for(let i=0;i<50;i++)tick(i*7.2,i%5?.06:.13,i%5?.012:.026);for(let i=0;i<10;i++)txt(i*36,.69,i,.23);lab(T('hud.dial.alt'),-.3)}
 else if(kind==='vs'){for(let v=-10;v<=10;v++)tick(ang.vs(v),v%5?.07:.14,v%5?.014:.028);for(const v of[0,5,10])for(const g of v?[-1,1]:[1])txt(ang.vs(v*g),.67,v,.21);lab(T('hud.dial.vs'),-.26);x.fillStyle=Q.lb;for(const g of[-1,1]){x.beginPath();x.moveTo(-c*.32,g*c*.3-g*c*.09);x.lineTo(-c*.38,g*c*.3+g*c*.02);x.lineTo(-c*.26,g*c*.3+g*c*.02);x.fill()}}
 else if(kind==='g'){const a=ang.g;arc(a(-3),a(6),'#3fae4c');arc(a(6),a(8),'#e8b92a');arc(a(8),a(10),'#e23a2e');arc(a(-5),a(-3),'#e23a2e');for(let v=-5;v<=10;v+=.5)tick(a(v),v%1?.07:.14,v%1?.014:.03);for(let v=-4;v<=10;v+=2)txt(a(v),.66,v>0?'+'+v:v,.2);lab('G',-.3,.2);lab(T('ck.load'),.42,.115)}
 else if(kind==='thr'||kind==='bat'||kind==='bo'||kind==='hp'){const a=v=>ang[kind](v/100);if(kind==='bo'){arc(a(0),a(10),'#e23a2e');arc(a(10),a(100),'#3f8fe0')}else if(kind==='thr'){arc(a(40),a(85),'#3fae4c');arc(a(85),a(100),'#e8b92a')}else{arc(a(0),a(20),'#e23a2e');arc(a(20),a(40),'#e8b92a');arc(a(40),a(100),'#3fae4c')}for(let v=0;v<=100;v+=10)tick(a(v),v%20?.08:.14,v%20?.016:.03);for(const v of[0,20,40,60,80,100])txt(a(v),.64,v,.22);lab(T('hud.dial.'+kind),.52,.17)}
 else if(kind==='hdg'){/* solo la cornice: la rosa gira sotto */x.fillStyle='#ff5a1f';x.beginPath();x.moveTo(0,-r*.8);x.lineTo(-c*.07,-r*.99);x.lineTo(c*.07,-r*.99);x.fill()}
 if(o.digital){x.fillStyle='#050708';x.strokeStyle='#59636b';x.lineWidth=c*.02;const w=c*.54,h=c*.25,y=c*.17;x.beginPath();x.rect(-w/2,y,w,h);x.fill();x.stroke()}
 x.restore()}
/* rosa della bussola */
function rose(x,s,T,st){const Q=PAL[st]||PAL.std,c=s/2,r=c*.88;x.save();x.clearRect(0,0,s,s);x.translate(c,c);x.fillStyle=Q.b[0];x.beginPath();x.arc(0,0,c,0,7);x.fill();for(let a=0;a<360;a+=5){x.save();x.rotate(a*R);x.strokeStyle=Q.fg;x.lineWidth=c*(a%10?.012:.022);x.beginPath();x.moveTo(0,-r*.97);x.lineTo(0,-r*(a%10?.9:.84));x.stroke();if(a%30===0){const k={0:'hud.n',90:'hud.e',180:'hud.s',270:'hud.w'}[a];x.fillStyle=k==='hud.n'?'#ff5a2a':Q.fg;x.font=`700 ${c*(k?.27:.2)}px ${F}`;x.textAlign='center';x.textBaseline='middle';x.fillText(k?T(k):a/10,0,-r*.66)}x.restore()}x.restore()}
/* palla dell'orizzonte: s largo, 2s alto, 1° = s/130 */
function ball(x,s){const h=2*s,p=s/130;x.fillStyle='#2f86cf';let g=x.createLinearGradient(0,0,0,s);g.addColorStop(0,'#1c5fa3');g.addColorStop(1,'#59a9e6');x.fillStyle=g;x.fillRect(0,0,s,s);g=x.createLinearGradient(0,s,0,h);g.addColorStop(0,'#9a6236');g.addColorStop(1,'#4d2f1a');x.fillStyle=g;x.fillRect(0,s,s,s);x.fillStyle='#fff';x.fillRect(0,s-s*.008,s,s*.016);x.textBaseline='middle';x.font=`700 ${s*.07}px ${F}`;
 for(let a=-60;a<=60;a+=5){if(!a)continue;const w=s*(a%10?.07:.16),y=s-a*p;x.fillRect(s/2-w,y-s*.005,2*w,s*.01);if(a%10===0&&Math.abs(a)<50){x.textAlign='right';x.fillText(Math.abs(a),s/2-w-s*.02,y);x.textAlign='left';x.fillText(Math.abs(a),s/2+w+s*.02,y)}}}
/* cornice dell'orizzonte con scala del rollio (trasparente al centro) e sagoma dell'aereo */
/* linea di fede e sagoma dell'aereo sopra la rosa */
function lub(x,s){const c=s/2;x.clearRect(0,0,s,s);x.save();x.translate(c,c);x.fillStyle='#ff5a1f';x.beginPath();x.moveTo(0,-c*.69);x.lineTo(-c*.08,-c*.89);x.lineTo(c*.08,-c*.89);x.fill();x.strokeStyle='#ffb020';x.lineWidth=c*.055;x.lineCap='round';x.beginPath();x.moveTo(0,-c*.27);x.lineTo(0,c*.27);x.moveTo(-c*.23,0);x.lineTo(c*.23,0);x.moveTo(-c*.1,c*.22);x.lineTo(c*.1,c*.22);x.stroke();x.restore()}
function attRim(x,s,st){const Q=PAL[st]||PAL.std,c=s/2,r=c*.88;x.save();x.clearRect(0,0,s,s);x.translate(c,c);let g=x.createLinearGradient(-c,-c,c,c);g.addColorStop(0,Q.r[0]);g.addColorStop(.45,Q.r[1]);g.addColorStop(1,Q.r[2]);x.fillStyle=g;x.beginPath();x.arc(0,0,c*.985,0,7);x.arc(0,0,r*.8,0,7,true);x.fill();x.fillStyle='#0d1113';x.beginPath();x.arc(0,0,c*.905,0,7);x.arc(0,0,r*.8,0,7,true);x.fill();
 for(const a of[0,10,20,30,45,60,90]){for(const k of a?[-1,1]:[1]){const q=(k*a-90)*R,l=a%30?.09:.15;x.strokeStyle='#f3f1e6';x.lineWidth=c*(a%30?.018:.03);x.beginPath();x.moveTo(Math.cos(q)*r*.97,Math.sin(q)*r*.97);x.lineTo(Math.cos(q)*r*(.97-l),Math.sin(q)*r*(.97-l));x.stroke()}}
 x.lineCap='round';x.lineJoin='round';for(const[w,k]of[[.1,'#0c1013'],[.055,'#ffb020']]){x.strokeStyle=k;x.lineWidth=c*w;x.beginPath();x.moveTo(-c*.5,0);x.lineTo(-c*.2,0);x.lineTo(-c*.11,c*.1);x.moveTo(c*.5,0);x.lineTo(c*.2,0);x.lineTo(c*.11,c*.1);x.stroke()}x.fillStyle='#ffb020';x.strokeStyle='#0c1013';x.lineWidth=c*.02;x.beginPath();x.arc(0,0,c*.04,0,7);x.fill();x.stroke();x.restore()}
return{F,R,PAL,lub,ang,speeds,face,rose,ball,attRim,cl}})();

/* ---- quadranti sullo schermo: i disegni si fanno una volta, poi si muovono solo le lancette (transform) ---- */
const Hud=(()=>{
const D=Dials,G={},t=k=>I18n.t(k);let P=null,sp=null;
const cv=(w,h,cls)=>{const c=document.createElement('canvas');c.width=w;c.height=h;if(cls)c.className=cls;return c};
const mk=(id,parts)=>{const e=document.getElementById(id);e.textContent='';const o={e,n:[],v:{}};for(const p of parts)e.append(p);return o};
const needle=(cls)=>{const d=document.createElement('div');d.className='nd '+cls;return d},read=()=>{const d=document.createElement('b');d.className='rd';return d};
/* scrive solo quando cambia davvero */
const rot=(o,k,e,a)=>{const v=Math.round(a*4)/4;if(o.v[k]!==v){o.v[k]=v;e.style.transform=`rotate(${v}deg)`}},text=(o,e,s)=>{if(o.v.t!==s){o.v.t=s;e.textContent=s}};
function build(){const S=300;for(const[id,k]of[['gSpd','spd'],['gAlt','alt']]){const c=cv(S,S,'fc'),n=needle(k==='alt'?'long':''),n2=k==='alt'?needle('short'):null,r=read();const o=mk(id,[c,r,...(n2?[n2]:[]),n]);o.c=c;o.k=k;o.n=n;o.n2=n2;o.r=r;G[k]=o}
 {const w=document.createElement('div'),b=cv(260,520,'ball'),c=cv(S,S,'fc'),p=document.createElement('div');w.className='bw';p.className='rp';w.append(b);const o=mk('gAtt',[w,p,c]);o.b=b;o.w=w;o.p=p;o.c=c;G.att=o;D.ball(b.getContext('2d'),260);D.attRim(c.getContext('2d'),S)}
 {const w=document.createElement('div'),c=cv(4320,88),h=document.createElement('i'),r=document.createElement('b');w.className='tape';w.append(c,h);const o=mk('gHdg',[w,r]);o.c=c;o.w=w;o.r=r;o.h=h;G.hdg=o}
 paint()}
function paint(){if(!P)return;sp=D.speeds(P);for(const k of['spd','alt'])D.face(G[k].c.getContext('2d'),300,k,{sp,t,digital:!!G[k].r});
 /* nastro della prua: 4 px per grado, un giro e mezzo */const x=G.hdg.c.getContext('2d');x.setTransform(2,0,0,2,0,0);x.clearRect(0,0,2160,44);for(let a=0;a<540;a+=5){const X=a*4,d=a%360,k={0:'hud.n',90:'hud.e',180:'hud.s',270:'hud.w'}[d];x.fillStyle='#fff';x.fillRect(X-1,0,2,a%10?7:12);if(a%30===0){x.fillStyle=k==='hud.n'?'#ff9a6e':'#fff';x.font=`700 ${k?22:17}px ${D.F}`;x.textAlign='center';x.textBaseline='alphabetic';x.fillText(k?t(k):String(d).padStart(3,'0'),X,35)}}
 for(const o of Object.values(G))o.v={}}
/* d: velocità km/h, quota m, salita m/s, gas, batteria, rollio e beccheggio in gradi, prua e direzione della pista in gradi */
function update(d){let o=G.spd;rot(o,'n',o.n,D.ang.spd(d.spd,sp));text(o,o.r,String(Math.round(d.spd)));o=G.alt;rot(o,'n',o.n,D.ang.alt(d.alt));rot(o,'m',o.n2,D.ang.alt2(d.alt));text(o,o.r,String(Math.round(d.alt)));
 o=G.att;const ro=Math.round(-d.roll*5)/5,pi=Math.round(D.cl(d.pitch,-58,58)*5)/5;if(o.v.a!==ro||o.v.b!==pi){o.v.a=ro;o.v.b=pi;o.b.style.transform=`rotate(${ro}deg) translateY(${(pi/130*50).toFixed(2)}%)`;o.p.style.transform=`rotate(${ro}deg)`}
 o=G.hdg;const h=Math.round(d.hdg*4)/4;if(o.v.h!==h){o.v.h=h;const a=h<90?h+360:h;o.c.style.transform=`translateX(${-a*4}px)`;text(o,o.r,String(Math.round(h)%360).padStart(3,'0')+'°')}let q=((d.home-d.hdg+540)%360)-180;q=Math.round(D.cl(q*4,-150,150));if(o.v.q!==q){o.v.q=q;o.h.style.transform=`translateX(${q}px)`}}
return{build,update,plane(p){P=p;paint()},paint}})();
