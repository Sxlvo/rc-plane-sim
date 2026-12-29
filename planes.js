/* Modelli degli aerei. Coordinate: x destra, y avanti, z su. Ogni modello restituisce {g, surf, props, lights}. */
const Planes=(()=>{
const T=window.THREE,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const C=h=>new T.Color(h).convertSRGBToLinear();
const tex=(w,h,f,o={})=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(!o.data)t.encoding=T.sRGBEncoding;if(o.rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};

/* F22S in schiuma, in decimetri */
function f22(){
const K=.2,V=(x,y,z)=>[x*K,z*K,-y*K],pl=new T.Group();
/* vernice, pannelli, rivetti, metallo nudo sui bordi e fuliggine: tre disegni sovrapposti con le stesse coordinate */
const TW=2048,TH=3072,cv=[0,1,2].map(()=>{const c=document.createElement('canvas');c.width=TW;c.height=TH;return c}),[xc,xb,xr]=cv.map(c=>c.getContext('2d')),X=a=>TW/2+a*TW/3.6,Y=b=>TH/2-b*TH/5.2;
/* xc colore, xb rilievo, xr ruvidità (verde) e metallo (blu) */
xc.fillStyle='#8d979f';xc.fillRect(0,0,TW,TH);xb.fillStyle='rgb(150,150,150)';xb.fillRect(0,0,TW,TH);xr.fillStyle='rgb(0,118,38)';xr.fillRect(0,0,TW,TH);
xc.fillStyle='rgba(84,94,104,.85)';for(const[a,b,r,q]of[[-.9,-.2,.42,.3],[1,-.45,.45,.26],[.1,.5,.3,.45],[-.2,-1.2,.35,.3],[.8,-2,.3,.25],[-.9,-2.05,.32,.2],[0,1.5,.25,.3]]){xc.beginPath();xc.ellipse(X(a),Y(b),r*TW/3.6,q*TH/5.2*1.4,a,0,7);xc.fill()}
for(let i=0;i<5200;i++){const a=rnd()*TW,b=rnd()*TH,l=20+rnd()*120,v=rnd()<.5;xc.fillStyle=v?'rgba(30,38,46,.035)':'rgba(225,232,238,.035)';xc.fillRect(a,b,1+rnd()*3,l);xr.fillStyle=v?'rgba(0,160,38,.10)':'rgba(0,80,38,.10)';xr.fillRect(a,b,2+rnd()*4,l)}
const seam=(P,riv=1)=>{for(const[c,w,st]of[[xc,3.2,'rgba(28,36,44,.9)'],[xb,4.5,'rgb(40,40,40)'],[xr,5,'rgb(0,190,20)']]){c.strokeStyle=st;c.lineWidth=w;c.lineJoin='round';c.beginPath();P.forEach(([a,b],i)=>i?c.lineTo(X(a),Y(b)):c.moveTo(X(a),Y(b)));c.stroke()}
 xc.strokeStyle='rgba(215,225,233,.28)';xc.lineWidth=1.5;xc.beginPath();P.forEach(([a,b],i)=>i?xc.lineTo(X(a)+3,Y(b)+3):xc.moveTo(X(a)+3,Y(b)+3));xc.stroke();
 if(riv)for(let i=1;i<P.length;i++){const ax=X(P[i-1][0]),ay=Y(P[i-1][1]),bx=X(P[i][0]),by=Y(P[i][1]),l=Math.hypot(bx-ax,by-ay),nx=-(by-ay)/l*11,ny=(bx-ax)/l*11;for(let t=9;t<l-6;t+=17)for(const s of[-1,1]){const x=ax+(bx-ax)*t/l+nx*s,y=ay+(by-ay)*t/l+ny*s;xb.fillStyle='rgb(95,95,95)';xb.beginPath();xb.arc(x,y,3.6,0,7);xb.fill();xb.fillStyle='rgb(225,225,225)';xb.beginPath();xb.arc(x,y,2.3,0,7);xb.fill();xc.fillStyle='rgba(40,50,60,.5)';xc.beginPath();xc.arc(x,y,2.6,0,7);xc.fill();if(rnd()<.35){xr.fillStyle='rgb(0,80,225)';xr.beginPath();xr.arc(x,y,2.2,0,7);xr.fill();xc.fillStyle='rgba(190,196,200,.8)';xc.beginPath();xc.arc(x,y,1.5,0,7);xc.fill()}}}};
/* metallo nudo: vernice saltata lungo i bordi d'attacco */
const bare=(P,w)=>{for(let i=1;i<P.length;i++){const ax=X(P[i-1][0]),ay=Y(P[i-1][1]),bx=X(P[i][0]),by=Y(P[i][1]),l=Math.hypot(bx-ax,by-ay);let q=0;for(let t=0;t<l;t+=3){q+=(rnd()-.5)*5-q*.12;const r=Math.max(1.5,w*(.55+.45*Math.sin(t*.021+i))+q),x=ax+(bx-ax)*t/l,y=ay+(by-ay)*t/l;xc.fillStyle='rgb(176,180,184)';xr.fillStyle='rgb(0,72,245)';xb.fillStyle='rgb(128,128,128)';for(const c of[xc,xr,xb]){c.beginPath();c.arc(x+(rnd()-.5)*3,y+(rnd()-.5)*3,r,0,7);c.fill()}if(rnd()<.09){const a=x+(rnd()-.5)*w*7,b=y+(rnd()-.5)*w*7,k=1+rnd()*4;for(const c of[xc,xr,xb]){c.beginPath();c.ellipse(a,b,k*1.7,k,rnd()*3,0,7);c.fill()}}}}};
for(const s of[-1,1]){
 seam([[s*.45,.62],[s*1.42,-.42]]);seam([[s*.5,-.72],[s*1.55,-.6]]);seam([[s*.95,.1],[s*1.02,-.9]]);seam([[s*1.27,-.2],[s*1.31,-.8]]);seam([[s*.7,.3],[s*.72,-1.02]]);seam([[s*.3,1.3],[s*.34,-1.8]]);seam([[s*.12,.3],[s*.12,-1.7]]);seam([[s*.2,1.75],[s*.24,1.3]]);
 seam([[s*.45,-1.35],[s*.86,-1.42]]);seam([[s*.7,-1.32],[s*.7,-1.74]]);seam([[s*.52,-1.86],[s*1.06,-1.86],[s*1.1,-2.1]]);seam([[s*.62,-.15],[s*.84,-.15],[s*.84,-.4],[s*.62,-.4],[s*.62,-.15]]);seam([[s*1.08,-.42],[s*1.22,-.42],[s*1.22,-.56],[s*1.08,-.56],[s*1.08,-.42]]);seam([[s*.16,1.1],[s*.27,1.1],[s*.27,.82],[s*.16,.82],[s*.16,1.1]]);seam([[s*.18,-.75],[s*.29,-.75],[s*.29,-1.05],[s*.18,-1.05],[s*.18,-.75]]);
 for(let i=0;i<5;i++)for(const[c,f]of[[xc,'rgba(24,30,36,.95)'],[xb,'rgb(30,30,30)'],[xr,'rgb(0,220,0)']]){c.fillStyle=f;c.fillRect(X(s*.22)-22,Y(-.28-i*.075),44,9)}
 bare([[s*.4,.78],[s*1.58,-.42],[s*1.62,-.56]],8);bare([[s*.4,-1.1],[s*1.13,-1.76]],6);bare([[s*1.14,-1.79],[s*1.2,-2.16]],5);bare([[s*.34,1.0],[s*.43,.7]],5);bare([[s*.62,-.4],[s*.84,-.4]],2)}
for(const y of[1.7,1.25,.62,.2,-.12,-.5,-.82,-1.15,-1.5])seam([[-.45,y],[.45,y]]);
/* fuliggine agli ugelli e dietro i motori */
const soot=(a,b,w,h,k)=>{for(let i=0;i<70;i++){const x=X(a)+(rnd()-.5)*w*1.2,y=Y(b)+(rnd()-.35)*h,q=w*(.25+rnd()*.5),g=xc.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,`rgba(16,13,11,${k})`);g.addColorStop(1,'rgba(16,13,11,0)');xc.fillStyle=g;xc.fillRect(x-q,y-q,2*q,2*q);const e=xr.createRadialGradient(x,y,0,x,y,q);e.addColorStop(0,`rgba(0,235,0,${k})`);e.addColorStop(1,'rgba(0,235,0,0)');xr.fillStyle=e;xr.fillRect(x-q,y-q,2*q,2*q)}for(let i=0;i<46;i++){xc.fillStyle=`rgba(14,12,10,${.05+rnd()*.12})`;xc.fillRect(X(a)+(rnd()-.5)*w*1.3,Y(b)-h*.2+rnd()*h*.3,2+rnd()*5,h*(.3+rnd()*.7))}};
for(const s of[-1,1]){soot(s*.17,-1.72,120,300,.17);soot(s*1.02,-.86,70,130,.1)}
for(const[c,f]of[[xc,'#1f262c'],[xb,'rgb(150,150,150)'],[xr,'rgb(0,150,0)']]){c.fillStyle=f;c.fillRect(0,0,TW,Y(1.98))}seam([[-.4,1.98],[.4,1.98]],0);
xc.fillStyle='#29313a';xc.font='600 68px sans-serif';xc.textAlign='center';xc.fillText('F22S',X(-.95),Y(-.02));
const [skin,bmp,rm]=cv.map((c,i)=>{const t=new T.CanvasTexture(c);if(!i)t.encoding=T.sRGBEncoding;t.anisotropy=8;return t});
const uv=g=>{const p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[i*2]=.5+p.getX(i)/K/3.6;u[i*2+1]=.5-p.getZ(i)/K/5.2}g.setAttribute('uv',new T.BufferAttribute(u,2));return g};
const foam=new T.MeshStandardMaterial({map:skin,bumpMap:bmp,bumpScale:.0011,roughnessMap:rm,metalnessMap:rm,roughness:1,metalness:1,envMapIntensity:1,side:T.DoubleSide});
const blk=new T.MeshStandardMaterial({color:C(0x15181b),roughness:.45}),slv=new T.MeshStandardMaterial({color:C(0xd6d8da),metalness:1,roughness:.22}),dark=new T.MeshStandardMaterial({color:C(0x1d2328),roughness:.8,side:T.DoubleSide});
const add=(g,m,par=pl)=>{const e=new T.Mesh(g,m);e.castShadow=true;e.receiveShadow=true;par.add(e);return e};
/* fusoliera a sezioni con spigolo laterale */
{const Sx=[[2.32,.015,.012,.012,0],[2.05,.1,.085,.07,0],[1.7,.2,.15,.12,0],[1.35,.28,.2,.15,0],[1,.34,.24,.17,0],[.7,.43,.25,.2,0],[.2,.47,.24,.2,0],[-.5,.48,.23,.19,0],[-1.1,.46,.2,.18,0],[-1.6,.4,.15,.13,0],[-1.92,.34,.1,.08,0]],n=22,P=[],I=[];
 for(const[y,w,t,b]of Sx)for(let i=0;i<=n;i++){const a=i/n*6.2832,c=Math.cos(a),s=Math.sin(a),k=Math.pow(Math.abs(s),1.25);P.push(...V(Math.sign(c)*Math.pow(Math.abs(c),.8)*w,y,s>0?k*t:-Math.pow(Math.abs(s),.7)*b))}
 for(let j=0;j<Sx.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;I.push(a,a+1,b,a+1,b+1,b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();add(uv(g),foam)}
/* pannelli: bordo sottile, centro spesso */
const slab=(L,th,org=[0,0,0],up=[0,0,1])=>{const c=[0,1,2].map(k=>L.reduce((a,p)=>a+p[k],0)/L.length),P=[],f=(...q)=>{for(const p of q)P.push(...V(p[0]-org[0],p[1]-org[1],p[2]-org[2]))},ins=(p,s)=>p.map((v,k)=>v+(c[k]-v)*.16+up[k]*th*s);
 for(const s of[1,-1]){const R=L.map(p=>ins(p,s));for(let i=0;i<L.length;i++){const j=(i+1)%L.length;f(L[i],L[j],R[j]);f(L[i],R[j],R[i])}for(let i=1;i<L.length-1;i++)f(R[0],R[i],R[i+1])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));const p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[i*2]=.5+(p.getX(i)/K+org[0])/3.6;u[i*2+1]=.5+(-p.getZ(i)/K+org[1])/5.2}g.setAttribute('uv',new T.BufferAttribute(u,2));g.computeVertexNormals();
 /* normali verso l'esterno */const n=g.attributes.normal,cx=V(c[0]-org[0],c[1]-org[1],c[2]-org[2]);for(let i=0;i<p.count;i+=3){const d=[0,1,2].reduce((a,k)=>a+n.array[i*3+k]*((p.array[i*3+k]+p.array[i*3+3+k]+p.array[i*3+6+k])/3-cx[k]),0);if(d<0){for(const k of[0,1,2]){const t=p.array[(i+1)*3+k];p.array[(i+1)*3+k]=p.array[(i+2)*3+k];p.array[(i+2)*3+k]=t}for(const k of[0,1]){const t=u[(i+1)*2+k];u[(i+1)*2+k]=u[(i+2)*2+k];u[(i+2)*2+k]=t}}}g.computeVertexNormals();return g};
/* cupolino dorato e lucido */
{const g=new T.SphereGeometry(1,28,16);g.scale(.155*K,.2*K,.56*K);const m=add(g,new T.MeshPhysicalMaterial({color:C(0x5f4316),metalness:.55,roughness:.07,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.5}));m.position.set(...V(0,1.02,.2))}
const can=pl.children[pl.children.length-1],tails=[],props=[],lights=[];
const dT=tex(256,256,(x)=>{x.translate(128,128);for(let i=0;i<220;i++){x.rotate(.0286);x.fillStyle=`rgba(255,255,255,${.05+.16*Math.abs(Math.sin(i*.0286))})`;x.beginPath();x.moveTo(0,0);x.arc(0,0,124,0,.06);x.fill()}x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=3;x.beginPath();x.arc(0,0,122,0,7);x.stroke()});
for(const s of[-1,1]){
 add(slab([[s*.4,.78,0],[s*1.58,-.42,0],[s*1.62,-.56,0],[s*1.6,-.74,0],[s*1.1,-.95,0],[s*.4,-1.2,0]],.055),foam);
 add(slab([[s*.4,-1.1,0],[s*1.13,-1.76,0],[s*.38,-1.76,0]],.04),foam);
 const f=add(slab([[s*.4,-1.79,0],[s*1.14,-1.79,0],[s*1.2,-2.16,0],[s*.72,-2.34,0],[s*.42,-2.12,0]],.03,[0,-1.79,0]),foam);f.position.set(...V(0,-1.79,0));tails.push(f);
 const nx=[s*.86,0,-.5];add(slab([[s*.34,-.66,.12],[s*.74,-1.26,.92],[s*.76,-1.62,.92],[s*.4,-1.62,.12]],.03,[0,0,0],nx),foam);
 /* prese d'aria e ugelli */
 const it=add(new T.BoxGeometry(.17*K,.17*K,.03),dark);it.position.set(...V(s*.36,.86,-.05));it.rotation.y=s*.5;const nz=add(new T.CylinderGeometry(.085*K,.1*K,.16*K,14,1,true),dark);nz.rotation.x=Math.PI/2;nz.position.set(...V(s*.17,-1.96,0));
 /* motore, supporto, elica */
 const h=add(new T.BoxGeometry(.2*K,.04*K,.2*K),blk);h.position.set(...V(s*1.02,-.78,-.06));const mo=add(new T.CylinderGeometry(.042*K,.042*K,.36*K,16),slv);mo.rotation.x=Math.PI/2;mo.position.set(...V(s*1.02,-.93,-.1));const sl=add(new T.CylinderGeometry(.052*K,.052*K,.17*K,16),blk);sl.rotation.x=Math.PI/2;sl.position.set(...V(s*1.02,-.93,-.1));
 const pr=new T.Group();pr.position.set(...V(s*1.02,-1.16,-.1));const pmt=new T.MeshStandardMaterial({color:s<0?C(0x16191c):C(0xf3f3ee),roughness:.35}),b=new T.Group();for(const d of[-1,1]){const q=add(new T.SphereGeometry(1,12,6),pmt,b);q.scale.set(.15*K,.035*K,.008*K);q.position.x=d*.16*K;q.rotation.x=d*.5}const hb=add(new T.CylinderGeometry(.03*K,.03*K,.09*K,10),pmt,b);hb.rotation.x=Math.PI/2;
 const dk=new T.Mesh(new T.CircleGeometry(.31*K,32),new T.MeshBasicMaterial({map:dT,color:s<0?0x33383d:0xffffff,transparent:true,side:T.DoubleSide,depthWrite:false}));pr.add(b,dk);pl.add(pr);props.push([b,dk]);
 const li=new T.Mesh(new T.SphereGeometry(.011,10,8),new T.MeshBasicMaterial({color:s<0?0xff2010:0x20ff50,toneMapped:false}));li.position.set(...V(s*1.6,-.5,.03));pl.add(li);lights.push(li);
 /* cavi e astine sotto */
 const rod=(a,c,m,r)=>{const A=new T.Vector3(...V(...a)),B=new T.Vector3(...V(...c)),d=B.clone().sub(A),e=add(new T.CylinderGeometry(r,r,d.length(),6),m);e.position.copy(A).addScaledVector(d,.5);e.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())};
 rod([s*.1,-.2,-.21],[s*.55,-1.85,-.07],slv,.0012);rod([s*.12,-.15,-.2],[s*1.02,-.74,-.08],blk,.0022);
 rod([0,-.75,-.2],[s*.5,-.75,-.44],slv,.0016);wheel(s*.5,-.75)}
function wheel(x,y){const g=new T.Group(),t=add(new T.TorusGeometry(.115*K,.026*K,8,22),blk,g);t.rotation.y=Math.PI/2;for(let i=0;i<3;i++){const q=add(new T.BoxGeometry(.012*K,.22*K,.02*K),blk,g);q.rotation.x=i*1.047}g.position.set(...V(x,y,-.62));pl.add(g);const r=add(new T.CylinderGeometry(.0016,.0016,.4*K,6),slv);r.position.set(...V(x*.98,y,-.43))}
wheel(0,1.15);{const h=add(new T.BoxGeometry(.2*K,.05*K,1.5*K),blk);h.position.set(...V(0,.55,-.185))}

return{g:pl,can:[can],props:props.map(([b,d],k)=>({b,d,s:k?-1:1,k})),lights,surf:[{m:tails[0],k:'el'},{m:tails[1],k:'er'}]}}

/* attrezzi per gli altri modelli, in metri */
function kit(paint,W,L){
 const g=new T.Group(),v=(x,y,z)=>new T.Vector3(x,z,-y),map=tex(1024,1024,(x,w,h)=>paint(x,a=>w/2+a*w/W,b=>h/2-b*h/L,w,h));
 const M={skin:new T.MeshStandardMaterial({map,roughness:.32,metalness:.05,envMapIntensity:.85,side:T.DoubleSide}),blk:new T.MeshStandardMaterial({color:C(0x15181b),roughness:.5}),slv:new T.MeshStandardMaterial({color:C(0xd6d8da),metalness:1,roughness:.22}),
  glass:new T.MeshPhysicalMaterial({color:C(0x1a2c3a),metalness:.3,roughness:.05,clearcoat:1,envMapIntensity:1.6})},col=(c,r=.35)=>new T.MeshStandardMaterial({color:C(c),roughness:r,side:T.DoubleSide,envMapIntensity:.85});
 const add=(geo,m,p,par=g)=>{const e=new T.Mesh(geo,m);if(p)e.position.copy(v(...p));e.castShadow=e.receiveShadow=true;par.add(e);return e};
 const uv=(geo,ox=0,oy=0)=>{const p=geo.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[i*2]=.5+(p.getX(i)+ox)/W;u[i*2+1]=.5+(-p.getZ(i)+oy)/L}geo.setAttribute('uv',new T.BufferAttribute(u,2));return geo};
 /* sezioni [y, mezza larghezza, sopra, sotto, zeta] ; q arrotondamento */
 const loft=(S,m,q=.8,n=24)=>{const P=[],I=[];for(const[y,w,t,b,z=0]of S)for(let i=0;i<=n;i++){const a=i/n*6.2832,c=Math.cos(a),s=Math.sin(a),r=k=>Math.sign(k)*Math.pow(Math.abs(k),q);const a3=v(r(c)*w,y,z+(s>0?r(s)*t:r(s)*b));P.push(a3.x,a3.y,a3.z)}
  for(let j=0;j<S.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;I.push(a,b,a+1,a+1,b,b+1)}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();return add(uv(geo),m||M.skin)};
 /* ala a profilo fra due corde: [x,y del bordo d'attacco,z,corda,spessore] */
 const wing=(A,B,m,org=[0,0,0],n=9)=>{const P=[],I=[],R=[A,B],row=2*n+1;R.forEach(([x,y,z,c,t,vert])=>{for(let i=0;i<=2*n;i++){const k=Math.abs(i-n)/n,f=k*k,th=5*t*c*(.2969*Math.sqrt(f)-.126*f-.3516*f*f+.2843*f*f*f-.1036*f**4)*(i<n?1:-.75);const q=vert?v(x+th-org[0],y-f*c-org[1],z-org[2]):v(x-org[0],y-f*c-org[1],z+th-org[2]);P.push(q.x,q.y,q.z)}});
  for(let i=0;i<row-1;i++)I.push(i,i+1,row+i,row+i,i+1,row+i+1);for(const o of[0,row])for(let i=1;i<n;i++)I.push(o+i-1,o+i,o+2*n-i+1,o+2*n-i+1,o+i,o+2*n-i);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();const e=add(uv(geo,org[0],org[1]),m||M.skin);e.position.copy(v(...org));return e};
 const flap=(x0,x1,y0,y1,z0,z1,c0,c1,t=.012,m)=>{const org=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];const P=[],a=[x0,y0,z0],b=[x1,y1,z1],q=(p,dy,dz)=>{const w=v(p[0]-org[0],p[1]+dy-org[1],p[2]+dz-org[2]);return[w.x,w.y,w.z]};const s=[q(a,0,t/2),q(b,0,t/2),q(b,-c1,0),q(a,-c0,0),q(a,0,-t/2),q(b,0,-t/2)];for(const f of[[0,1,2],[0,2,3],[4,5,2],[4,2,3],[0,1,5],[0,5,4]])for(const i of f)P.push(...s[i]);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.computeVertexNormals();const e=add(uv(geo,org[0],org[1]),m||M.skin);e.position.copy(v(...org));return e};
 const rud=(y,z0,z1,c0,c1,m)=>{const org=[0,y,(z0+z1)/2],P=[],q=(x,dy,z)=>{const w=v(x,dy,z-org[2]);return[w.x,w.y,w.z]},t=.006,s=[q(-t,0,z0),q(-t,0,z1),q(0,-c1,z1),q(0,-c0,z0),q(t,0,z0),q(t,0,z1)];for(const f of[[0,1,2],[0,2,3],[4,5,2],[4,2,3]])for(const i of f)P.push(...s[i]);const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.computeVertexNormals();const e=add(geo,m);e.position.copy(v(...org));return e};
 const disc=tex(256,256,x=>{x.translate(128,128);for(let i=0;i<220;i++){x.rotate(.0286);x.fillStyle=`rgba(255,255,255,${.04+.15*Math.abs(Math.sin(i*.0286))})`;x.beginPath();x.moveTo(0,0);x.arc(0,0,124,0,.06);x.fill()}x.strokeStyle='rgba(255,220,120,.5)';x.lineWidth=5;x.beginPath();x.arc(0,0,120,0,7);x.stroke()});
 const props=[],prop=(p,r,c=0x1a1d20,blades=2)=>{const pr=new T.Group(),b=new T.Group(),m=col(c,.35);pr.position.copy(v(...p));for(let i=0;i<blades;i++){const a=new T.Group();const q=new T.Mesh(new T.SphereGeometry(1,14,6),m);q.scale.set(r*.48,r*.085,.004);q.position.x=r*.5;q.rotation.x=.5;q.castShadow=true;a.add(q);a.rotation.z=i*6.2832/blades;b.add(a)}
  const d=new T.Mesh(new T.CircleGeometry(r,40),new T.MeshBasicMaterial({map:disc,color:0x8d949a,transparent:true,side:T.DoubleSide,depthWrite:false}));pr.add(b,d);g.add(pr);props.push({b,d,s:1,k:-1})};
 const cylB=(a,b,r,m,r2=r)=>{const A=v(...a),B=v(...b),d=B.clone().sub(A),e=add(new T.CylinderGeometry(r2,r,d.length(),10),m);e.position.copy(A).addScaledVector(d,.5);e.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return e};
 const wheel=(x,y,z,r)=>{const t=add(new T.TorusGeometry(r*.72,r*.3,10,22),M.blk,[x,y,z]);t.rotation.y=Math.PI/2;const h=add(new T.CylinderGeometry(r*.45,r*.45,r*.4,14),M.slv,[x,y,z]);h.rotation.z=Math.PI/2};
 const lights=[],light=(x,y,z,c)=>{const l=new T.Mesh(new T.SphereGeometry(.013,10,8),new T.MeshBasicMaterial({color:c,toneMapped:false}));l.position.copy(v(x,y,z));g.add(l);lights.push(l)};
 return{g,v,M,col,add,loft,wing,flap,rud,prop,cylB,wheel,light,props,lights}}
const stripes=(x,X,Y,c,y0,dy,n,h)=>{x.fillStyle=c;for(let i=0;i<n;i++)x.fillRect(0,Y(y0-i*dy),4096,h)};

function tr(){const k=kit((x,X,Y,w,h)=>{x.fillStyle='#f4f3ee';x.fillRect(0,0,w,h);x.fillStyle='#d3242b';for(const s of[-1,1]){x.beginPath();for(const[a,b]of[[.3,.4],[.42,.4],[.6,-.1],[.48,-.1]])x.lineTo(X(s*a),Y(b));x.fill()}x.fillRect(X(-.6),0,w*.09,Y(-.12));x.fillRect(X(.51),0,w*.09,Y(-.12));x.fillStyle='#16336b';x.fillRect(X(-.07),Y(.42),X(.07)-X(-.07),h*.12);x.fillRect(X(-.3),Y(-.36),w*.5,h*.03);
  x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=2;for(let i=-6;i<7;i++){x.beginPath();x.moveTo(X(i*.09),Y(.3));x.lineTo(X(i*.09),Y(-.1));x.stroke()}},1.24,1.0),{g,M,col}=k,red=col(0xc31f27);
 const bd=k.loft([[.42,.028,.03,.03,.0],[.4,.045,.045,.045],[.34,.052,.052,.055],[.22,.055,.06,.06],[.18,.055,.095,.06],[.02,.055,.098,.06],[-.05,.05,.07,.055],[-.25,.032,.045,.035,.01],[-.47,.012,.028,.014,.02]],null,.55);
 const c=k.loft([[.215,.045,.055,.0,.035],[.17,.0562,.075,-.0,.03],[.03,.0562,.075,0,.03],[0,.05,.055,0,.03]],M.glass,.5);
 for(const s of[-1,1]){k.wing([0,.19,.115,.185,.12],[s*.55,.18,.15,.16,.11]);const a=k.flap(s*.2,s*.52,.022,.032,.126,.147,.045,.042);(s<0?k:k)['a'+(s<0?'l':'r')]=a;k.cylB([s*.055,.12,-.03],[s*.3,.12,.13],.005,M.slv);k.wing([0,-.36,.03,.12,.09],[s*.2,-.385,.03,.09,.08]);k.cylB([s*.04,.06,-.05],[s*.13,.06,-.155],.005,M.slv);k.wheel(s*.14,.06,-.165,.035);k.light(s*.555,.12,.15,s<0?0xff2010:0x20ff50)}
 const el=k.flap(-.2,.2,-.475,-.475,.03,.03,.05,.05),v=k.wing([0,-.3,.03,.18,.07,1],[0,-.4,.2,.08,.07,1],red),r=k.rud(-.48,.02,.2,.06,.05,red);
 k.cylB([0,.36,-.05],[0,.37,-.155],.005,M.slv);k.wheel(0,.37,-.165,.032);const sp=k.add(new T.SphereGeometry(.03,16,12),red,[0,.425,0]);sp.scale.z=1.4;k.prop([0,.435,0],.13);
 return{g,can:[c,bd],props:k.props,lights:k.lights,surf:[{m:k.al,k:'al'},{m:k.ar,k:'ar'},{m:el,k:'e'},{m:r,k:'r'}]}}

function ac(){const k=kit((x,X,Y,w,h)=>{x.fillStyle='#ffc400';x.fillRect(0,0,w,h);x.fillStyle='#101418';for(const s of[-1,1])for(let i=0;i<7;i++){x.beginPath();const a=.13+i*.07;for(const[p,q]of[[a,.4],[a+.035,.4],[a+.035+.09,-.2],[a+.09,-.2]])x.lineTo(X(s*p),Y(q));x.fill()}x.fillStyle='#ffc400';x.fillRect(X(-.075),0,X(.075)-X(-.075),h);x.fillStyle='#d8232a';x.beginPath();x.moveTo(X(-.075),Y(.5));x.lineTo(X(.075),Y(.5));x.lineTo(X(.075),Y(.26));x.lineTo(X(0),Y(.12));x.lineTo(X(-.075),Y(.26));x.fill();x.fillRect(X(-.3),Y(-.4),w*.6,h*.035)},1.06,1.04),{g,M,col}=k,y=col(0xffc400,.3),b=col(0x101418,.3);
 k.loft([[.44,.04,.04,.04],[.42,.066,.066,.066],[.36,.074,.074,.076],[.2,.066,.07,.075],[0,.058,.062,.07],[-.2,.04,.05,.05,.005],[-.4,.02,.034,.025,.012],[-.5,.007,.02,.01,.015]],null,.9);
 const c=k.add(new T.SphereGeometry(1,28,16),M.glass,[0,.06,.055]);c.scale.set(.046,.062,.15);
 const ck=k.add(new T.TorusGeometry(.05,.012,8,24),b,[0,.435,0]);
 for(const s of[-1,1]){k.wing([0,.22,-.015,.25,.13],[s*.46,.14,.0,.15,.11]);k['a'+(s<0?'l':'r')]=k.flap(s*.08,s*.45,-.022,-.008,-.012,-.001,.075,.055,.016);k.wing([0,-.3,.02,.13,.08],[s*.2,-.335,.02,.095,.08]);k.cylB([s*.05,.2,-.06],[s*.14,.2,-.15],.007,M.blk);const p=k.add(new T.SphereGeometry(1,16,10),y,[s*.145,.195,-.15]);p.scale.set(.018,.035,.06);k.wheel(s*.145,.2,-.17,.03);k.light(s*.465,.08,.0,s<0?0xff2010:0x20ff50)}
 const el=k.flap(-.2,.2,-.43,-.43,.02,.02,.075,.075,.012),v=k.wing([0,-.28,.03,.17,.08,1],[0,-.37,.19,.09,.08,1],b),r=k.rud(-.455,.0,.195,.085,.07,y);k.wheel(0,-.49,-.035,.012);
 const sp=k.add(new T.ConeGeometry(.034,.075,20),col(0xd8232a,.2),[0,.475,0]);sp.rotation.x=-Math.PI/2;k.prop([0,.462,0],.15,0x16191c,3);
 return{g,can:[c],props:k.props,lights:k.lights,surf:[{m:k.al,k:'al'},{m:k.ar,k:'ar'},{m:el,k:'e'},{m:r,k:'r'}]}}

function al(){const k=kit((x,X,Y,w,h)=>{x.fillStyle='#fbfbf8';x.fillRect(0,0,w,h);x.fillStyle='#ff5a1f';for(const s of[-1,1]){const a=X(s*.62),b=X(s*.9);x.fillRect(Math.min(a,b),0,Math.abs(b-a),h);x.fillStyle='#ff5a1f'}x.fillStyle='#16336b';x.fillRect(X(-.05),Y(.34),X(.05)-X(-.05),h*.2);for(const s of[-1,1])x.fillRect(X(s*.56)-w*.008,0,w*.016,h)},1.8,1.1),{g,M,col}=k,o=col(0xff5a1f,.3);
 const bd=k.loft([[.4,.012,.012,.012],[.37,.03,.03,.03],[.28,.043,.046,.046],[.14,.044,.052,.048],[.02,.032,.045,.036,.006],[-.1,.016,.02,.016,.014],[-.5,.009,.01,.009,.018]],null,1);
 const c=k.add(new T.SphereGeometry(1,26,16),M.glass,[0,.23,.022]);c.scale.set(.036,.04,.11);
 for(const s of[-1,1]){k.wing([0,.13,.05,.15,.11],[s*.5,.12,.065,.13,.1]);k.wing([s*.5,.12,.065,.13,.1],[s*.84,.085,.125,.07,.09]);k['a'+(s<0?'l':'r')]=k.flap(s*.3,s*.52,-.012,-.008,.059,.066,.035,.03);k.wing([0,-.44,.2,.08,.08],[s*.17,-.455,.2,.055,.08]);k.light(s*.845,.05,.125,s<0?0xff2010:0x20ff50)}
 const el=k.flap(-.17,.17,-.51,-.51,.2,.2,.035,.035,.007),v=k.wing([0,-.36,.02,.14,.07,1],[0,-.42,.2,.1,.07,1],o),r=k.rud(-.505,.01,.19,.05,.04,o);const sp=k.add(new T.SphereGeometry(.014,14,10),o,[0,.402,0]);k.prop([0,.405,0],.12);
 return{g,can:[c,bd],props:k.props,lights:k.lights,surf:[{m:k.al,k:'al'},{m:k.ar,k:'ar'},{m:el,k:'e'},{m:r,k:'r'}]}}

function av(){const k=kit((x,X,Y,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(.2,'#12c2b4');q.addColorStop(.75,'#0b4f7a');x.fillStyle=q;x.fillRect(0,0,w,h);x.fillStyle='#f7f7f2';for(const s of[-1,1]){x.beginPath();for(const[a,b]of[[.12,.3],[.2,.3],[.5,-.3],[.42,-.3]])x.lineTo(X(s*a),Y(b));x.fill()}x.fillStyle='#ff4d6d';x.fillRect(X(-.02),0,X(.02)-X(-.02),h);x.fillStyle='rgba(10,20,30,.9)';x.beginPath();for(let a=0;a<6;a++)x.lineTo(X(.0+.07*Math.cos(a*1.047)),Y(.02+.07*Math.sin(a*1.047)));x.fill()},1.0,.8),{g,M,col}=k,f=col(0xff4d6d,.3);
 k.loft([[.3,.01,.01,.01],[.27,.035,.03,.028],[.15,.05,.044,.038],[-.02,.05,.042,.034],[-.14,.032,.026,.022],[-.2,.014,.014,.014]],null,.8);
 const c=k.add(new T.SphereGeometry(1,20,14),M.glass,[0,.235,.018]);c.scale.set(.03,.028,.05);const L=k.add(new T.CylinderGeometry(.012,.012,.02,16),M.blk,[0,.3,.012]);L.rotation.x=Math.PI/2;
 const s2=[];for(const s of[-1,1]){k.wing([0,.24,0,.38,.09],[s*.45,-.08,.012,.16,.08]);s2.push(k.flap(s*.09,s*.43,-.13,-.232,0,.011,.055,.05,.014));k.wing([s*.452,-.08,-.04,.16,.05,1],[s*.468,-.15,.1,.09,.05,1],f);k.light(s*.455,-.1,.03,s<0?0xff2010:0x20ff50)}
 const m=k.add(new T.CylinderGeometry(.018,.018,.05,18),M.slv,[0,-.205,.01]);m.rotation.x=Math.PI/2;k.prop([0,-.238,.01],.095,0xff4d6d,3);
 return{g,can:[c],props:k.props,lights:k.lights,surf:[{m:s2[0],k:'el'},{m:s2[1],k:'er'}]}}
return{f22,tr,ac,al,av}})();
