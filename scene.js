/* Scena 3D: mondi, cieli, vegetazione, percorsi a ostacoli ed effetti. Tutto generato qui, senza immagini esterne. */
const MAPS={campo:{n:'Airfield',d:'Grass, woods and hills'},costa:{n:'Coast',d:'Beach, sea and lighthouse'},monti:{n:'Mountains',d:'Fjord, lake and snowy peaks'},deserto:{n:'Desert',d:'Canyons, cacti and rocks'}};
const TIMES={giorno:{n:'Day'},tramonto:{n:'Sunset'},sera:{n:'Night'}};
function makeScene(canvas,view,pip){
const T=THREE,cl=Sim.cl,aa=(()=>{try{return matchMedia('(pointer:coarse)').matches||JSON.parse(localStorage.getItem('f22sim')||'{}').q==='0'}catch{return false}})(),rn=new T.WebGLRenderer({canvas,antialias:aa,powerPreference:'high-performance'});
T.ShaderChunk.alphatest_fragment='#ifdef ALPHATEST\n{float a0=diffuseColor.a;diffuseColor.a=clamp((a0-ALPHATEST)/max(fwidth(a0),1e-3)+.5,0.,1.);if(diffuseColor.a<.03)discard;}\n#endif';
rn.outputEncoding=T.sRGBEncoding;rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFSoftShadowMap;
const C=h=>new T.Color(h).convertSRGBToLinear(),V3=(x,y,z)=>new T.Vector3(x,y,z),cam=new T.PerspectiveCamera(50,1,.08,4200),zc=new T.PerspectiveCamera(5,1.33,.5,4200);
let seed=77;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const tex=(w,h,f,o={})=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(!o.data)t.encoding=T.sRGBEncoding;if(o.rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}\n`;


/* ---- resa finale: HDR, bagliori, raggi di sole, riflessi d'obiettivo ---- */
const HDR=rn.capabilities.isWebGL2&&rn.extensions.has('EXT_color_buffer_float');let post=false,rtM=null,rtP=null,bl=[],rtR=null;
const fsG=new T.PlaneGeometry(2,2),fsC=new T.OrthographicCamera(-1,1,1,-1,0,1),fsS=new T.Scene(),fsQ=new T.Mesh(fsG);fsQ.frustumCulled=false;fsS.add(fsQ);
const fsM=(f,u,o={})=>new T.ShaderMaterial(Object.assign({depthTest:false,depthWrite:false,toneMapped:false,uniforms:u,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+f},o));
const dnM=fsM(`uniform sampler2D m;uniform vec2 px;uniform float th;vec3 f(vec2 o){vec3 c=texture2D(m,u+o*px).rgb;if(!(dot(c,vec3(1.))<1e4))c=vec3(0.);c=clamp(c,0.,24.);if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.2,l);c/=1.+.25*l;}return c;}
 void main(){vec3 c=f(vec2(0.))*.25+(f(vec2(-1.,-1.))+f(vec2(1.,-1.))+f(vec2(-1.,1.))+f(vec2(1.,1.)))*.125+(f(vec2(-2.,0.))+f(vec2(2.,0.))+f(vec2(0.,-2.))+f(vec2(0.,2.)))*.0625;gl_FragColor=vec4(c,1.);}`,{m:{value:null},px:{value:new T.Vector2()},th:{value:0}});
const upM=fsM('uniform sampler2D m;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(m,u).rgb*4.;for(int i=0;i<4;i++){float a=float(i)*1.5708;vec2 d=vec2(cos(a),sin(a));c+=texture2D(m,u+d*px).rgb*2.+texture2D(m,u+vec2(d.x-d.y,d.x+d.y)*px).rgb;}gl_FragColor=vec4(c/16.*k,1.);}',{m:{value:null},px:{value:new T.Vector2()},k:{value:1}},{blending:T.AdditiveBlending,transparent:true});
const oM=fsM(`uniform sampler2D m,b;uniform float ex,kb,as,t,nt;uniform vec3 s,tc;
 vec3 aces(vec3 c){c*=ex/.6;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
 float disc(vec2 p,vec2 c,float R){float d=length((p-c)*vec2(as,1.));return smoothstep(R,R*.55,d)*.5+smoothstep(R*.12,0.,abs(d-R*.86))*.35;}
 void main(){vec2 c0=u-.5;float r2=dot(c0,c0);vec2 ca=c0*r2*.006*step(.001,kb);vec3 c=vec3(texture2D(m,u+ca).r,texture2D(m,u).g,texture2D(m,u-ca).b);c=max(c,0.);
 c+=texture2D(b,u).rgb*kb;
 if(s.z>.01){vec2 a=.5-s.xy;vec3 f=vec3(0.);f+=vec3(.5,.8,1.)*disc(u,s.xy+a*.55,.045)*.5;f+=vec3(1.,.6,.3)*disc(u,s.xy+a*1.25,.085)*.35;f+=vec3(.4,1.,.7)*disc(u,s.xy+a*1.6,.03)*.6;f+=vec3(.7,.6,1.)*disc(u,s.xy+a*2.1,.15)*.22;vec2 q=(u-s.xy)*vec2(as,1.);f+=vec3(1.,.8,.6)*exp(-abs(q.y)*150.)*exp(-abs(q.x)*3.2)*.55;c+=f*tc*s.z*.07;}
 /* spalla morbida: il cielo non arriva mai al bianco pieno */
 float l0=max(c.r,max(c.g,c.b)),l1=l0>.6?.6+(l0-.6)/(1.+1.05*(l0-.6)):l0;c*=l1/max(l0,1e-4);
 c=aces(c);c=mix(c,smoothstep(0.,1.,c),.16);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.05);
 /* luci calde, ombre blu */
 c*=mix(vec3(.93,.985,1.1),vec3(1.045,1.,.93),smoothstep(.04,.75,l));c*=1.-r2*r2*1.15*step(.001,kb);c=min(c,vec3(.985));
 c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(.41666))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.98,78.23)))*43758.5)-.5)*mix(7.,3.,smoothstep(0.,.7,l))*(1.+nt*.3)/255.;gl_FragColor=vec4(c,1.);}`,{m:{value:null},b:{value:null},ex:{value:1},kb:{value:0},as:{value:1},t:{value:0},nt:{value:0},s:{value:V3()},tc:{value:V3(1,1,1)}});
const pass=(m,to)=>{fsQ.material=m;rn.setRenderTarget(to);rn.render(fsS,fsC)};
let rtS=[],rtC=null,rtD=null,rtV=null,rtX=null,hi=0,fresh=true,rec=0;
const targets=()=>{[rtM,rtP,rtC,rtD,rtV,rtX,...rtS,...bl].forEach(x=>{x?.depthTexture?.dispose();x?.dispose()});rtM=rtP=rtC=rtD=rtV=rtX=null;rtS=[];bl=[];post=HDR&&lvl>0&&W>0;if(!post)return;const o={type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter},w=Math.round(W*dpr),h=Math.round(H*dpr),ms=(a,b)=>{const q=new T.WebGLMultisampleRenderTarget(a,b,o);q.samples=4;return q},nb=(a,b,e={})=>new T.WebGLRenderTarget(a,b,{...o,...e,depthBuffer:false});
 rtM=ms(w,h);const dt=rtM.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);dt.minFilter=dt.magFilter=T.NearestFilter;rtP=ms(Math.round(320*Math.min(dpr,1.5)),Math.round(240*Math.min(dpr,1.5)));
 const q=Math.max(lvl>1?2:2.5,Math.sqrt(w*h/(lvl>1?620e3:260e3))),aw=Math.round(w/q),ah=Math.round(h/q);rtS=[nb(aw,ah),nb(aw,ah),nb(aw,ah)];rtC=nb(w,h);rtD=nb(w,h);rtV=nb(w>>1,h>>1);fresh=true;
 for(let i=1;i<=(lvl>1?6:5);i++){const a=w>>i,b=h>>i;if(a<8||b<8)break;bl.push(nb(a,b))}CN.setAir(lvl)};
/* mondo corrente */
let W0={g:null},sc=null,sun=null,lvl=2;

/* ---- cieli ---- */
/* S direzione del sole; tramonto: dieci gradi sull'orizzonte. su intensità del cielo, i del sole, ex esposizione */
const SKY={
giorno:{S:[-.5,.62,.6],su:12.5,i:3.5,ex:.92,gr:[1,1,1],fog:.0011,sg:.0002,hf:.00035,amb:.5,cv:.6},
tramonto:{S:[-.8253,.1736,-.5373],su:15,i:3.9,ex:.95,gr:[1.3,.86,.52],fog:.0014,sg:.00034,hf:.0009,amb:.3,cv:.585},
sera:{S:[.55,.45,-.6],su:.5,i:.62,ex:1.9,gr:[.16,.2,.32],fog:.0016,sg:.0003,hf:.0016,amb:.45,cv:.6,st:1}};
const cube=new T.WebGLCubeRenderTarget(1024,{format:T.RGBAFormat,type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
const CN=Cinema(T,rn,NOISE,cube,cl,(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)}),su={S:CN.suU.S,hz:{value:C(0)}};
const hzT=new T.WebGLRenderTarget(1,1,{type:T.FloatType,format:T.RGBAFormat,depthBuffer:false}),hzM=CN.fsM('uniform samplerCube m;void main(){vec3 c=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*.5236;c+=min(textureCubeLodEXT(m,normalize(vec3(cos(a),.06,sin(a))),4.).rgb,vec3(1.5));}gl_FragColor=vec4(c/12.,1.);}',{m:{value:null}});
const cc=new T.CubeCamera(.1,100,cube),pm=new T.PMREMGenerator(rn);
const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{m:{value:cube.texture}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;uniform samplerCube m;void main(){gl_FragColor=vec4(textureCube(m,normalize(d)).rgb,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'});

/* ---- materiali condivisi ---- */
const ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},hh=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},
 vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return(hh(i,j)*(1-f)+hh(i+1,j)*f)*(1-g)+(hh(i,j+1)*(1-f)+hh(i+1,j+1)*f)*g},
 fb=(x,y)=>vn(x,y)*.5+vn(x*2.1+7,y*2.1)*.27+vn(x*4.3,y*4.3+3)*.14+vn(x*8.7,y*8.7)*.09;
const gT=tex(512,512,(x,w,h)=>{x.fillStyle='#4b6326';x.fillRect(0,0,w,h);const g=['#5d7a2e','#6b8a37','#7a9742','#56702a','#8a9c50','#4a6425','#9a9a5c'];
 for(let i=0;i<15000;i++){const a=rnd()*w,b=rnd()*h,l=5+rnd()*13,t=rnd()*6.28;x.strokeStyle=g[rnd()*g.length|0];x.globalAlpha=.55;x.lineWidth=1+rnd();for(const X of[a,a-w])for(const Y of[b,b-h]){if(X<-20&&a<w-20||Y<-20&&b<h-20)continue;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(t)*l,Y+Math.sin(t)*l);x.stroke()}}},{rep:1});

const rT=tex(512,4096,(x,w,h)=>{x.fillStyle='#505255';x.fillRect(0,0,w,h);for(let i=0;i<260000;i++){const v=62+rnd()*52|0;x.fillStyle=`rgba(${v},${v},${v+2},.5)`;x.fillRect(rnd()*w,rnd()*h,1+rnd(),1)}
 for(let i=0;i<60;i++){const q=rnd()<.5?15:125;x.fillStyle=`rgba(${q},${q},${q},.06)`;x.beginPath();x.ellipse(rnd()*w,rnd()*h,30+rnd()*120,40+rnd()*240,0,0,7);x.fill()}
 x.lineWidth=.9;for(let i=0;i<9;i++){let a=rnd()*w,b=rnd()*h;x.strokeStyle='rgba(25,25,25,.35)';x.beginPath();x.moveTo(a,b);for(let j=0;j<14;j++)x.lineTo(a+=rnd()*26-13,b+=rnd()*20-(i%2?4:10));x.stroke()}
 x.fillStyle='rgba(236,236,228,.86)';for(let y=260;y<h-260;y+=210)x.fillRect(w/2-7,y,14,110);x.fillRect(16,0,8,h);x.fillRect(w-24,0,8,h);for(const y of[40,h-150])for(let i=0;i<6;i++)x.fillRect(66+i*66,y,34,110);
 for(let i=0;i<9000;i++){x.fillStyle='rgba(80,82,84,.6)';x.fillRect(rnd()*w,rnd()*h,1.4,1)}});

const lT=tex(256,256,(x,w,h)=>{for(let i=0;i<150;i++){const a=rnd()*6.28,d=Math.sqrt(rnd())*104,X=w/2+Math.cos(a)*d,Y=h/2+Math.sin(a)*d;x.save();x.translate(X,Y);x.rotate(rnd()*6.28);const L=34+rnd()*24|0;x.fillStyle=`hsl(${78+rnd()*28},${34+rnd()*16}%,${L*.72}%)`;x.beginPath();x.moveTo(-15,0);x.quadraticCurveTo(0,-9,15,0);x.quadraticCurveTo(0,9,-15,0);x.fill();x.strokeStyle='rgba(20,40,10,.35)';x.beginPath();x.moveTo(-14,0);x.lineTo(14,0);x.stroke();x.restore()}});
const bT=tex(128,256,(x,w,h)=>{x.fillStyle='#5b4a3a';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=rnd()<.5?'rgba(30,22,16,.4)':'rgba(140,122,100,.3)';x.fillRect(rnd()*w,rnd()*h,2,8+rnd()*26)}},{rep:1});
const leafM=new T.MeshStandardMaterial({map:lT,alphaTest:.34,alphaToCoverage:true,side:T.DoubleSide,vertexColors:true,roughness:.85,envMapIntensity:.75}),barkM=new T.MeshStandardMaterial({map:bT,roughness:1}),depM=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:lT,alphaTest:.45,side:T.DoubleSide});
const merge=L=>{const g=new T.BufferGeometry(),P=[],N=[],U=[],I=[];let b=0;for(const q of L){const p=q.attributes;P.push(...p.position.array);N.push(...p.normal.array);U.push(...p.uv.array);for(const i of q.index.array)I.push(i+b);b+=p.position.count}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g};
function treeT(k){const lobes=[],br=[],tr=new T.CylinderGeometry(.045,.085,1.15,8,3);tr.translate(0,.57,0);br.push(tr);
 const nl=k===1?7:9;for(let i=0;i<nl;i++){const a=i*2.4+k,e=i/nl,rr=k===1?.3*(1-e*.7):.42*Math.sin(.6+e*2.1);const c=new T.Vector3(Math.cos(a)*rr,(k===1?.6:.72)+e*(k===1?1.25:.98),Math.sin(a)*rr);lobes.push([c,(k===1?.36:.43)*(1-e*.25)]);
  const s=new T.Vector3(0,.6+e*.4,0),dv=c.clone().sub(s),b=new T.CylinderGeometry(.012,.032,dv.length(),5);b.translate(0,dv.length()/2,0);b.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dv.normalize())));b.translate(s.x,s.y,s.z);br.push(b)}
 const P=[],N=[],U=[],K=[],I=[];const ctr=new T.Vector3(0,1.25,0);let b=0;
 for(const[c,r]of lobes)for(let i=0;i<46;i++){const n=new T.Vector3(rnd()-.5,rnd()-.5,rnd()-.5).normalize(),d=r*(.55+.5*rnd()),p=c.clone().addScaledVector(n,d),s=.2+rnd()*.13,q=new T.Quaternion().setFromEuler(new T.Euler(rnd()*6,rnd()*6,rnd()*6)),nn=p.clone().sub(ctr).normalize().multiplyScalar(.65).add(n.multiplyScalar(.5)).normalize(),ao=cl(.38+.75*p.distanceTo(ctr)+.22*(p.y-1.1),.3,1.1)*(.85+.3*rnd());
  for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const v=new T.Vector3(x*s,y*s,0).applyQuaternion(q).add(p);P.push(v.x,v.y,v.z);N.push(nn.x,nn.y,nn.z);U.push(x/2+.5,y/2+.5);K.push(ao*(k===2?1.12:1),ao*(k===1?.93:1),ao*(k===1?1:.85))}I.push(b,b+1,b+2,b,b+2,b+3);b+=4}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(I);return[g,merge(br)]}

const blob=CN.shade;
const glow=CN.glow;
const cards=()=>({P:[],N:[],U:[],K:[],I:[]}),cardEnd=q=>{const g=new T.BufferGeometry();for(const[n,a,k]of[['position',q.P,3],['normal',q.N,3],['uv',q.U,2],['color',q.K,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));g.setIndex(q.I);return g};
const nT=tex(256,128,(x,w)=>{x.lineWidth=2.4;x.strokeStyle='#4a3a28';x.beginPath();x.moveTo(0,64);x.lineTo(w-14,64);x.stroke();for(let i=0;i<900;i++){const a=rnd()*(w-18),s=rnd()<.5?-1:1,l=(20+rnd()*34)*(1-a/w*.62);x.strokeStyle=`hsl(${105+rnd()*35},${22+rnd()*16}%,${14+rnd()*17}%)`;x.lineWidth=1.6;x.beginPath();x.moveTo(a,64);x.lineTo(a+l*.55,64+s*l);x.stroke()}});
const cut=(map,r)=>[new T.MeshStandardMaterial({map,alphaTest:.3,alphaToCoverage:true,side:T.DoubleSide,vertexColors:true,roughness:r,envMapIntensity:.7}),new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,alphaTest:.3,side:T.DoubleSide})];
const pineM=cut(nT,.9);
function pineT(k){const q=cards(),tr=new T.CylinderGeometry(.015,.06,2.2,7);tr.translate(0,1.1,0);let b=0;const L=15;
 for(let j=0;j<L;j++){const e=j/L,y=.32+e*1.82,R=(.62-.08*k)*(1-e)*(.92+.16*rnd())+.05,n=Math.round(11-e*5);for(let i=0;i<n;i++){const a=i/n*6.283+j*1.3+rnd()*.3,dx=Math.cos(a),dz=Math.sin(a),h=R*.36,dr=-R*(.3+.12*rnd()),ao=.45+.6*e;
  for(const[u,v]of[[0,-1],[1,-1],[1,1],[0,1]]){q.P.push(dx*R*u-dz*h*v,y+dr*u*u+.02,dz*R*u+dx*h*v);const nn=V3(dx*(.3+.6*u),.75,dz*(.3+.6*u)).normalize();q.N.push(nn.x,nn.y,nn.z);q.U.push(u,v/2+.5);const c=ao*(.62+.5*u);q.K.push(c,c,c)}q.I.push(b,b+1,b+2,b,b+2,b+3);b+=4}}return[cardEnd(q),tr,...pineM]}
const fT=tex(128,256,(x,w,h)=>{x.strokeStyle='#7b8a3c';x.lineWidth=5;x.beginPath();x.moveTo(64,h);x.lineTo(64,6);x.stroke();for(let i=0;i<150;i++){const y=h-4-i/150*(h-12),l=58*Math.sin(.25+2.7*(i/150));for(const s of[-1,1]){x.strokeStyle=`hsl(${75+rnd()*22},${34+rnd()*18}%,${24+rnd()*16}%)`;x.lineWidth=2.6;x.beginPath();x.moveTo(64,y);x.lineTo(64+s*l,y-22-rnd()*7);x.stroke()}}});
const palmM=cut(fT,.7);
function palmT(k){const q=cards(),pts=[];for(let i=0;i<6;i++)pts.push(V3(.22*(i/5)**2*(k?-1:1),i*.36,0));const tr=new T.TubeGeometry(new T.CatmullRomCurve3(pts),14,.05,7),top=pts[5];let b=0;
 for(let i=0;i<17;i++){const a=i*2.4,up=.55-(i/17)*.95,dx=Math.cos(a),dz=Math.sin(a),R=.95,sg=6;for(let j=0;j<=sg;j++){const u=j/sg,x=R*u,y=up*u*.8-u*u*.75,w=.17;for(const s of[-1,1]){q.P.push(top.x+dx*x-dz*w*s,top.y+y,top.z+dz*x+dx*w*s);q.N.push(dx*.3,.9,dz*.3);q.U.push(s/2+.5,u);const c=.6+.45*u;q.K.push(c,c,c)}if(j)q.I.push(b-2,b-1,b,b,b-1,b+1);b+=2}}return[cardEnd(q),tr,...palmM]}
const wood=(c,n=9)=>new T.MeshStandardMaterial({roughness:.9,map:tex(256,256,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);for(let i=0;i<700;i++){x.fillStyle=rnd()<.5?'rgba(30,18,8,.1)':'rgba(255,235,200,.08)';x.fillRect(rnd()*w,rnd()*h,20+rnd()*90,1)}x.fillStyle='rgba(20,12,6,.65)';for(let i=0;i<n;i++)x.fillRect(0,i*h/n,w,2)},{rep:1})});
const box=(w,h,d,m,x,y,z,p)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;(p||W0.g).add(b);return b};
const wd=wood('#8a6240'),rf=wood('#6d3f30',14),pl2=wood('#a58a68',5),gl=new T.MeshStandardMaterial({color:C(0x1b2a33),roughness:.08,metalness:.3});

const std=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:C(c),roughness:.8},o)),cyl=(a,b,h,m,x,y,z,p,n=14)=>{const e=new T.Mesh(new T.CylinderGeometry(a,b,h,n),m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;(p||W0.g).add(e);return e},
 ball=(r,m,x,y,z,p)=>{const e=new T.Mesh(new T.SphereGeometry(r,18,14),m);e.position.set(x,y,z);e.castShadow=true;(p||W0.g).add(e);return e},grp=(x,y,z,ry=0,p)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;(p||W0.g).add(g);return g};
const shape=(P,d,m,p)=>{const g=new T.ExtrudeGeometry(new T.Shape(P.map(a=>new T.Vector2(...a))),{depth:d,bevelEnabled:false}),e=new T.Mesh(g,m);e.castShadow=e.receiveShadow=true;p.add(e);return e};

/* ---- erba ---- */
const PATCH=46,NB=110000,ig=new T.InstancedBufferGeometry();ig.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,0,1,0,0,-.75,.5,0,.75,.5,0,0,1,0]),3));ig.setIndex([0,1,2,2,1,3,2,3,4]);
{const a=new Float32Array(NB*4);for(let i=0;i<NB*4;i++)a[i]=Math.random();ig.setAttribute('o',new T.InstancedBufferAttribute(a,4))}
const gu={c:{value:new T.Vector2()},t:{value:0},w:{value:0},fc:su.hz,fd:{value:.00125},lc:{value:V3(1,1,1)},mp:{value:0}};
const grass=new T.Mesh(ig,new T.ShaderMaterial({side:T.DoubleSide,uniforms:gu,vertexShader:'#define OCT 3\n'+NOISE+`attribute vec4 o;uniform vec2 c;uniform vec3 lc;uniform float t,w,mp;varying vec3 vc;varying float vd,vy;
 void main(){vec2 p=o.xy*${PATCH}.;p=c+mod(p-c+${PATCH/2}.,${PATCH}.)-${PATCH/2}.;float d=length(p-c)/${PATCH/2}.;
 float mw=step(abs(p.x),14.)*step(-107.5,p.y)*step(p.y,11.5),rw=step(abs(p.x),4.04)*step(-95.,p.y)*step(p.y,3.);
 float veg=1.;if(mp==1.)veg=1.-smoothstep(27.,37.,p.x+6.*vn(p*.12));if(mp==2.)veg=smoothstep(58.,66.,length(p-vec2(-122.,-70.)));if(mp==3.)veg=step(.9,vn(p*.7)*.6+o.z*.5);
 float n=vn(p*.5),H=(.09+.15*o.z)*(.6+.8*n)*mix(1.,mp==3.?.0:.42,mw)*(1.-smoothstep(.72,1.,d))*(1.-rw)*veg;
 float a=o.w*6.283,wd=.008+.0011*length(p-cameraPosition.xz);vec2 dr=vec2(cos(a),sin(a));float y=position.y;
 float g=sin(t*2.2+p.x*.35+p.y*.5)+.5*sin(t*4.1+p.y*1.3);vec2 bend=(vec2(cos(a*3.),sin(a*3.))*.35+vec2(.05,.16*w)*(.6+.4*g))*H*y*y;
 vec3 P=vec3(p.x+dr.x*position.x*wd+bend.x,H*y,p.y+dr.y*position.x*wd+bend.y);
 float m=fbm(p*.045);vec3 col=mix(vec3(.10,.165,.035),vec3(.235,.27,.075),o.z*.75+.25*n);col*=mix(vec3(.82,.92,.72),vec3(1.22,1.1,.95),smoothstep(.3,.7,m));col=mix(col,vec3(.4,.35,.17),step(mp==3.?.0:.93,o.w)*.7);
 if(mp==2.&&o.w<.035)col=mix(vec3(.9,.85,.3),vec3(.75,.35,.8),step(.5,fract(o.z*13.)))*.85;
 col=mix(vec3(dot(col,vec3(.3,.6,.1))),col,.84)*vec3(.62,.76,.74);vc=col*lc;vy=y;vec4 mv=viewMatrix*vec4(P,1.);vd=-mv.z;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:'varying vec3 vc;varying float vd,vy;uniform vec3 fc;uniform float fd;void main(){gl_FragColor=vec4(mix(fc,vc*(.625+1.06*clamp(vy,0.,1.)),exp(-fd*fd*vd*vd)),1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'}));grass.frustumCulled=false;grass.userData.keep=1;

/* ---- terreno ---- */
const mesa=(x,z)=>{const r=Math.hypot(x,z),v=fb(x*.0038+1.7,z*.0038+4)+.05*vn(x*.03,z*.03),t=-(x*.838+z*.5456),w=Math.abs(x*.5456-z*.838),k=t<0?1:1-(1-ss(80+t*.14,190+t*.3,w))*ss(70,190,t);return k*ss(190,330,r)*(ss(.5,.555,v)*62+ss(.6,.64,v)*58+ss(.67,.7,v)*40+10*vn(x*.006,z*.006))+ss(120,300,r)*3*vn(x*.02,z*.02)};
const HG={};
const GCOL=[`
 vec3 g=mix(a,b,smoothstep(8.,70.,R)*.65+.2);g*=mix(vec3(.82,.92,.72),vec3(1.22,1.1,.95),smoothstep(.3,.7,n));g=mix(g,vec3(.23,.2,.085),smoothstep(.62,.82,n2)*.35);g=mix(g,g*vec3(1.05,1.12,.92)*(.92+.16*step(.5,fract(q.x/5.6))),mw);
 g=mix(g,vec3(.045,.075,.022)*(.7+.8*fbm(q*.05)),smoothstep(230.,330.,R)*.85);g=mix(vec3(dot(g,vec3(.3,.6,.1))),g,.86)*vec3(.6,.72,.7);`,
`vec3 g=mix(a,b,smoothstep(8.,70.,R)*.65+.2);g*=mix(vec3(.9,.95,.72),vec3(1.25,1.12,.9),smoothstep(.3,.7,n));g=mix(g,g*vec3(1.05,1.12,.92)*(.92+.16*step(.5,fract(q.x/5.6))),mw);
 g=mix(g,vec3(.06,.085,.03)*(.7+.8*fbm(q*.05)),smoothstep(230.,330.,R)*.8)*vec3(.64,.74,.66);
 vec3 s=vec3(.62,.5,.33)*(.82+.25*fbm(q*.6)+.12*vn(q*6.));s*=.93+.09*sin(q.x*2.4+3.*vn(q*.4));s=mix(s,s*vec3(.55,.52,.48),smoothstep(-.25,-.62,wP.y));float sd=smoothstep(27.,37.,q.x+6.*vn(q*.12));g=mix(g,s,sd);if(q.x>300.){g=mix(s,vec3(.075,.105,.04)*(.7+.8*fbm(q*.03)),smoothstep(2.,14.,wP.y));}`,
`vec3 g=mix(a,b,smoothstep(8.,70.,R)*.65+.2);g*=mix(vec3(.75,1.,.72),vec3(1.1,1.12,.85),smoothstep(.3,.7,n));g=mix(g,g*vec3(1.05,1.12,.92)*(.92+.16*step(.5,fract(q.x/5.6))),mw);g*=vec3(.5,.63,.54);
 g=mix(g,vec3(.035,.06,.022),smoothstep(230.,360.,R)*.7);float lk=length(q-vec2(-122.,-70.));g=mix(g,vec3(.2,.19,.17)*(.7+.6*vn(q*2.5)),smoothstep(66.,60.,lk+3.*vn(q*.2)));`,
`vec3 s=mix(vec3(.55,.32,.17),vec3(.68,.45,.26),n);s*=.8+.3*fbm(q*.5)+.14*vn(q*7.);s*=.95+.07*sin(q.y*1.7+q.x*.5+5.*vn(q*.15));vec3 g=mix(s,vec3(.36,.2,.12),smoothstep(.6,.8,n2)*.4);g=mix(g,g*.9,mw);
 g*=vec3(.8,.78,.76);`];
const terrain=(id,mp,q)=>{const n=q?(id==='campo'?260:420):170,g=new T.PlaneGeometry(2,2,n,n);g.rotateX(-Math.PI/2);const p=g.attributes.position,E=Terra.E,w=u=>Math.sign(u)*E*(Math.abs(u)*.3+u*u*.7);for(let i=0;i<p.count;i++){const x=w(p.getX(i)),z=w(p.getZ(i));p.setXYZ(i,x,HG[id](x,z),z)}g.computeVertexNormals();
 const e=new T.Mesh(g,CN.terrMat(gT,mp,GCOL[mp],id==='monti'||id==='costa'?1024:512,!q));e.receiveShadow=true;W0.g.add(e);W0.ter=e};
/* terreno adatto a un albero: non ripido, non in acqua */
const okT=(x,z)=>{const f=HG[W0.id],h=f(x,z);return h>-.2&&Math.hypot(f(x+7,z)-f(x-7,z),f(x,z+7)-f(x,z-7))<11.5};

/* ---- piante ---- */
const O=new T.Object3D();
const plant=(temps,L)=>{temps.forEach((t,k)=>{const Q=L.filter((_,i)=>i%temps.length===k);if(!Q.length)return;const a=new T.InstancedMesh(t[0],t[2]||leafM,Q.length),b=new T.InstancedMesh(t[1],barkM,Q.length);Q.forEach(([x,z,r],i)=>{O.position.set(x,HG[W0.id](x,z)-r*.06,z);O.rotation.set(0,i*1.7+x,0);O.scale.setScalar(r);O.updateMatrix();a.setMatrixAt(i,O.matrix);b.setMatrixAt(i,O.matrix)});a.customDepthMaterial=t[3]||depM;for(const m of[a,b]){m.castShadow=true;m.receiveShadow=m===b;m.frustumCulled=false;W0.g.add(m)}});
 if(!W0.k.st){const m=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false}),L.length);L.forEach(([x,z,r],i)=>{O.position.set(x-su.S.value.x*r*1.1,HG[W0.id](x,z)+.06,z-su.S.value.z*r*1.1);O.rotation.set(0,0,0);O.scale.set(r*2,1,r*2);O.updateMatrix();m.setMatrixAt(i,O.matrix)});m.frustumCulled=false;W0.g.add(m)}W0.trees.push(...L)};
/* bosco lontano: alberi fotografati su cartelli */
const forest=(temps,n,put)=>temps.forEach(t=>{const rt=new T.WebGLRenderTarget(256,320,{format:T.RGBAFormat,type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),q=new T.Scene();q.environment=sc.environment;const l=new T.DirectionalLight(new T.Color(...W0.sk),W0.k.i);l.position.copy(su.S.value);if(l.position.z<0)l.position.z*=-.25;q.add(l,new T.Mesh(t[0],t[2]||leafM),new T.Mesh(t[1],barkM));
 const oc=new T.OrthographicCamera(-.9,.9,2.25,0,.1,20);oc.position.set(0,0,8);const tm=rn.toneMapping;rn.toneMapping=T.NoToneMapping;rn.setClearColor(0x26331a,0);rn.setRenderTarget(rt);rn.clear();rn.render(q,oc);rn.setRenderTarget(null);rn.toneMapping=tm;W0.rts.push(rt);
 const pg=new T.PlaneGeometry(1.8,2.25);pg.translate(0,1.125,0);const m=new T.InstancedMesh(pg,new T.MeshBasicMaterial({map:rt.texture,alphaTest:.3,alphaToCoverage:true,side:T.DoubleSide}),n),c=new T.Color();let k=0;
 for(let i=0;i<n*4&&k<n;i++){const a=put(i);if(!a)continue;const[x,z,r]=a;O.position.set(x,HG[W0.id](x,z)-r*(.12+rnd()*.35),z);O.rotation.set(0,Math.atan2(-x,-z),0);O.scale.set(r*(rnd()<.5?-1:1),r,r);O.updateMatrix();m.setMatrixAt(k,O.matrix);m.setColorAt(k++,c.setRGB(.75+rnd()*.35,.78+rnd()*.3,.75+rnd()*.25).multiplyScalar(W0.k.st||!CN.shaded(x,HG[W0.id](x,z)+r,z)?1:.42))}m.count=k;m.frustumCulled=false;W0.g.add(m)});
const ringPut=(r0,r1,ok=()=>1)=>i=>{const a=rnd()*6.283,d=i%3?r0+rnd()*75:r0+70+rnd()*rnd()*(r1-r0),x=Math.cos(a)*d,z=Math.sin(a)*d;return okT(x,z)&&ok(x,z)?[x,z,(4+rnd()*3.6)*(d>400?1.5:1)]:null};
const solid=(x,z,r,h)=>W0.solids.push([x,z,r,h]);

/* ---- oggetti ---- */
const sea=a=>{W0.sea=CN.mkSea();CN.SU.amp.value=a;W0.g.add(W0.sea)};
const night=()=>W0.k.st?1:0,wd2=wd.clone(),lit=new T.MeshBasicMaterial({color:0xffc46b});wd2.side=T.DoubleSide;
const lamp=(x,y,z,c,s=1)=>{const p=new T.Sprite(new T.SpriteMaterial({map:glow,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));p.material.color.convertSRGBToLinear().multiplyScalar(s<3?3.2:2);p.position.set(x,y,z);p.scale.setScalar(s*(s<3?.34:.55));W0.g.add(p);return p};
function hutAt(x,z,ry){const hut=grp(x,0,z,ry);box(7,3,4.6,wd,0,1.5,0,hut);for(const s of[-1,1]){const r=box(8,.14,3.2,rf,0,3.72,s*1.33,hut);r.rotation.x=s*.52;const g=new T.Mesh(new T.ShapeGeometry(new T.Shape([new T.Vector2(-2.3,0),new T.Vector2(2.3,0),new T.Vector2(0,1.42)])),wd2);g.rotation.y=Math.PI/2;g.position.set(s*3.5,3,0);hut.add(g)}
 box(1.1,2.1,.08,rf,-1.6,1.05,2.33,hut);box(1.6,1,.08,night()?lit:gl,1.3,1.75,2.33,hut);box(1.8,.1,.14,pl2,1.3,1.2,2.36,hut);solid(x,z,4,4.6);return hut}
function table(x,z,ry){const t=grp(x,0,z,ry);box(2,.07,.85,pl2,0,.76,0,t);for(const s of[-1,1]){box(2,.06,.3,pl2,0,.44,s*.75,t);box(.08,.76,.7,pl2,s*.75,.38,0,t)}}
function gazebo(x,z,c,ry=0){const g=grp(x,0,z,ry),m=std(0xd8dcdf,{metalness:.6,roughness:.4});for(const a of[-1.5,1.5])for(const b of[-1.5,1.5])cyl(.03,.03,2.2,m,a,1.1,b,g,8);const r=new T.Mesh(new T.ConeGeometry(2.35,.9,4,1,true),std(c,{side:T.DoubleSide}));r.rotation.y=Math.PI/4;r.position.y=2.6;r.castShadow=true;g.add(r);for(let i=0;i<4;i++){const f=new T.Mesh(new T.PlaneGeometry(3.32,.28),std(i%2?0xffffff:c,{side:T.DoubleSide}));f.rotation.y=i*Math.PI/2;f.position.set(Math.sin(i*Math.PI/2)*1.66,2.03,Math.cos(i*Math.PI/2)*1.66);g.add(f)}solid(x,z,2,3)}
function car(x,z,c,ry=0){const g=grp(x,0,z,ry),p=new T.MeshPhysicalMaterial({color:C(c),metalness:.4,roughness:.25,clearcoat:1,clearcoatRoughness:.05}),w=new T.MeshPhysicalMaterial({color:C(0x0e151b),roughness:.05,metalness:.2,clearcoat:1});
 const b=shape([[-2.1,.42],[-2.15,.75],[-1.95,.98],[-.95,1.05],[1.2,1.05],[1.95,.92],[2.15,.62],[2.1,.36],[1.75,.3],[-1.75,.3]],1.6,p,g);b.position.z=-.8;const r=shape([[-1.75,1],[-1.3,1.45],[-.9,1.52],[.35,1.5],[1.15,1.03]],1.36,w,g);r.position.z=-.68;const t=shape([[-1.32,1.46],[-.9,1.545],[.32,1.525],[.45,1.47]],1.3,p,g);t.position.z=-.65;
 for(const a of[-1.32,1.32])for(const s of[-1,1]){const q=cyl(.33,.33,.2,std(0x15181b),a,.33,s*.74,g,20);q.rotation.x=Math.PI/2;const k=cyl(.19,.19,.21,std(0xbfc6cc,{metalness:.9,roughness:.3}),a,.33,s*.745,g,10);k.rotation.x=Math.PI/2}
 for(const s of[-1,1]){box(.06,.12,.3,std(0xf4f6f8,{roughness:.1}),2.1,.68,s*.55,g);box(.06,.12,.3,std(0xb01818,{roughness:.2}),-2.12,.76,s*.55,g)}solid(x,z,1.8,1.5)}
function person(x,z,c,ry=0,up){const g=grp(x,0,z,ry),sk=std([0xe0ac86,0xc68863,0x8a5a3c,0xf0c8a4][Math.floor(rnd()*4)]),t=std(c),j=std([0x2c3e55,0x4a4438,0x23282d][Math.floor(rnd()*3)]);for(const s of[-1,1]){cyl(.075,.06,.82,j,s*.09,.42,0,g,8);const h=up&&s>0,a=cyl(.05,.04,.6,t,s*.25,h?1.55:1.12,0,g,8);a.rotation.z=h?-.35:s*.16;ball(.045,sk,s*(h?.36:.3),h?1.86:.82,0,g)}
 const b=cyl(.19,.15,.6,t,0,1.13,0,g,12);b.scale.z=.65;ball(.12,sk,0,1.62,0,g);const h=ball(.128,std([0x2a1d14,0x5a3a20,0x111111,0xb58b4a][Math.floor(rnd()*4)]),0,1.66,.012,g);h.scale.set(1,.85,1.02)}
function vcol(geo,f){const n=geo.attributes.position.count,col=[];for(let i=0;i<n;i++){const k=f(i);col.push(k.r,k.g,k.b)}geo.setAttribute('color',new T.Float32BufferAttribute(col,3));return geo}
function balloon(x,y,z,c1,c2){const g=grp(x,y,z),P=[];for(let i=0;i<=22;i++){const a=i/22*Math.PI*.9;P.push(new T.Vector2(Math.max(.9,Math.sin(a)*8*(1-.12*Math.cos(a))),8*Math.cos(a)-(a>2?(a-2)*3.2:0)))}
 const a=C(c1),b=C(c2),e=new T.Mesh(vcol(new T.LatheGeometry(P,32),i=>Math.floor(i/23)%4<2?a:b),new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide,emissive:C(night()?c1:0),emissiveIntensity:night()?.35:0}));g.add(e);box(1.5,1.1,1.5,pl2,0,-13.6,0,g);const rp=std(0x3a3024);for(const i of[-1,1])for(const j of[-1,1])cyl(.03,.03,4.4,rp,i*.7,-11,j*.7,g,5);W0.anim.push(t=>{g.position.y=y+Math.sin(t*.12+x)*4;g.position.x=x+Math.sin(t*.03+z)*14});if(night())lamp(x,y-9,z,0xffa040,14)}
function turbine(x,z,sp){const y=HG[W0.id](x,z),g=grp(x,y,z),m=std(0xf2f4f5,{roughness:.4});cyl(1.1,2.1,64,m,0,32,0,g,18);box(2.6,2.6,7,m,0,64.6,1,g);const r=new T.Group();r.position.set(0,64.6,5);g.add(r);ball(1.7,m,0,0,0,r);for(let i=0;i<3;i++){const b=new T.Group(),e=new T.Mesh(new T.ConeGeometry(1.4,34,6),m);e.scale.z=.22;e.position.y=18;b.add(e);b.rotation.z=i*2.094;r.add(b)}g.lookAt(0,y,0);W0.anim.push(t=>{r.rotation.z=t*sp});if(night()){const l=lamp(x,y+67,z,0xff2010,10);W0.anim.push(t=>l.visible=t%2<1)}}
function birds(x,y,z,n,c,R){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([0,0,-.35,0,0,.35,-.95,0,.12,0,0,-.35,.95,0,.12,0,0,.35],3));const m=new T.InstancedMesh(geo,new T.MeshBasicMaterial({color:C(c).multiplyScalar(night()?.05:.9),side:T.DoubleSide}),n),q=[...Array(n)].map(()=>[rnd()*6.3,rnd()*12-6,rnd()*8-4,1+rnd()*.4]);m.frustumCulled=false;W0.g.add(m);
 W0.anim.push(t=>{for(let i=0;i<n;i++){const[a,dy,dr,s]=q[i],k=t*.13*s+a*.13+i*.02;O.position.set(x+Math.cos(k)*(R+dr),y+dy*.5+Math.sin(t*.4+a),z+Math.sin(k)*(R+dr));O.rotation.set(0,-k+Math.PI,.35);O.scale.set(.65+.35*Math.abs(Math.sin(t*9*s+a)),1,1);O.updateMatrix();m.setMatrixAt(i,O.matrix)}m.instanceMatrix.needsUpdate=true})}
function sail(x,z,c,sp){const g=grp(x,-.4,z),h=shape([[-3.4,.9],[-3,0],[2.6,0],[4,1.05]],1.9,std(0xf6f6f2,{roughness:.3}),g);h.position.z=-.95;cyl(.05,.07,9,std(0xd8dcdf,{metalness:.7}),.3,5,0,g,8);const tri=(P,c)=>{const e=new T.Mesh(new T.ShapeGeometry(new T.Shape(P.map(a=>new T.Vector2(...a)))),std(c,{side:T.DoubleSide}));g.add(e);return e};tri([[.15,1.6],[-3.2,1.7],[.15,9.2]],0xffffff).rotation.y=.12;tri([[.5,1.4],[3.8,1.3],[.5,8.4]],c).rotation.y=-.12;const l=night()?lamp(x,9,z,0xffffff,3):null;W0.anim.push(t=>{g.position.z=((t*sp+z+720)%360)-260;g.rotation.set(Math.sin(t*.9+x)*.05,Math.PI/2,Math.sin(t*.7+x)*.03+.08);g.position.y=-.45+Math.sin(t*1.1+x)*.1;if(l)l.position.z=g.position.z})}
function umb(x,z,c){const g=grp(x,HG.costa(x,z),z);cyl(.03,.03,2.3,std(0xf0f0ea),0,1.1,0,g,8);const a=C(c),b=C(0xffffff),e=new T.Mesh(vcol(new T.ConeGeometry(1.5,.55,16,1,true),i=>(i%17)%4<2?a:b),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));e.position.y=2.3;e.castShadow=true;g.rotation.z=.08;g.add(e);box(.8,.03,1.9,std(c),1.5,.05,0,g).rotation.y=.3}
function rock(x,z,s,c,p,yy){const geo=new T.IcosahedronGeometry(1,3),q=geo.attributes.position;for(let i=0;i<q.count;i++){const a=q.getX(i),b=q.getY(i),d=q.getZ(i),k=.72+.55*vn(a*1.6+x,b*1.6+d*1.3+z);q.setXYZ(i,a*k,b*k*.75,d*k)}geo.computeVertexNormals();const e=new T.Mesh(geo,std(c,{roughness:.95}));e.position.set(x,yy??HG[W0.id](x,z)+s*.2,z);e.scale.setScalar(s);e.rotation.y=x;e.castShadow=e.receiveShadow=true;(p||W0.g).add(e);if(!p&&Math.hypot(x,z)<210)solid(x,z,s*.8,s);return e}
function cactus(x,z,s){const m=std(0x4a6a35,{roughness:.9}),g=grp(x,HG.deserto(x,z),z,x*3),seg=(a,b,r)=>{const A=V3(...a),d=V3(...b).sub(A),e=cyl(r,r,d.length(),m,0,0,0,g,10);e.position.copy(A).addScaledVector(d,.5);e.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize());ball(r,m,...b,g);ball(r,m,...a,g)};seg([0,0,0],[0,2.6,0],.2);seg([0,1.1,0],[.7,1.2,0],.12);seg([.7,1.2,0],[.75,2.1,0],.13);if(Math.abs(x)%2>1){seg([0,1.5,0],[-.6,1.6,0],.11);seg([-.6,1.6,0],[-.63,2.3,0],.12)}g.scale.setScalar(s);solid(x,z,.45*s,2.7*s)}
const fence=(x,z0,n)=>{for(let i=0;i<n;i++){const z=z0-i*3.6;box(.12,1.15,.12,pl2,x,.57,z);if(i<n-1)for(const y of[.45,.9])box(.05,.12,3.6,pl2,x,y,z-1.8)}};
const crowd=[0xd83a34,0x2f7dd1,0xf0b429,0x3a9a5b,0x8a4fc4,0xffffff,0xe86a92];

const BUILD={
campo(q){const t=[0,1,2].map(treeT),L=[];for(let i=0;i<76;i++){const a=rnd()*6.283,d=130+rnd()*62;L.push([Math.cos(a)*d,Math.sin(a)*d*1.02,3.6+rnd()*2.7])}L.push([88,-60,4.6],[-96,-78,5.2],[-92,26,4],[90,-108,5]);plant(t,L);forest(t,q?1500:700,ringPut(190,900));
 hutAt(66,-22,-1.1);table(58,-10,.4);table(60,-14,1.2);gazebo(56,-34,0xe8501c,-.2);gazebo(56,-40,0x1c6fd0,-.2);[[74,-2,0xb3161c],[79,-1.5,0x2a4f86],[84,-1,0xe7e9ea],[89,-.4,0x31363b]].forEach(c=>car(...c,1.5));fence(47,22,34);
 crowd.forEach((c,i)=>person(49.5+rnd()*1.5,-8-i*4.3,c,-1.5,i%3===0));for(let i=0;i<9;i++){const x=-84-rnd()*30,z=-10-i*13,b=cyl(1,1,1.4,std(0xc7a14a,{roughness:1}),x,1,z,0,20);b.rotation.set(Math.PI/2,0,rnd()*3);solid(x,z,1,2)}
 turbine(-420,-520,.9);turbine(-300,-610,1.05);turbine(-540,-400,.8);balloon(150,95,-330,0xd8322a,0xf7c52b);balloon(-190,130,-420,0x1f6fc4,0xf4f4f4);birds(-40,34,-70,14,0x20262b,38)},
costa(q){const p=[0,1].map(palmT),t=[0,1].map(treeT),L=[],M=[];for(let i=0;i<46;i++){const x=33+rnd()*12,z=50-i*8.5+rnd()*4;if(z>12||z<-112||x>39)L.push([x,z,3.2+rnd()*1.6])}plant(p,L);for(let i=0;i<34;i++)M.push([-105-rnd()*85,120-rnd()*330,3.6+rnd()*2.4]);plant(t,M);forest(t,q?1300:600,ringPut(190,900,(x,z)=>x<-90));
 sea(1);
 const fx=112,fz=-150,fg=grp(fx,0,fz),w=std(0xf4f3ee,{roughness:.5}),r=std(0xc42a22,{roughness:.5});for(let i=0;i<9;i++)rock(fx+Math.cos(i*.7)*7,fz+Math.sin(i*.7)*6,4+rnd()*2.5,0x5b5650,0,-1.2);for(let i=0;i<6;i++)cyl(2.3-i*.17-.17,2.3-i*.17,3,i%2?r:w,0,3+i*3,0,fg,28);cyl(2,2,.3,std(0x23282d),0,19.7,0,fg,24);cyl(.95,.95,1.7,new T.MeshPhysicalMaterial({color:C(0xcfe6f2),roughness:.05,transparent:true,opacity:.5}),0,20.7,0,fg,18);const cp=new T.Mesh(new T.ConeGeometry(1.35,1.1,20),r);cp.position.y=22.1;fg.add(cp);solid(fx,fz,3,23);
 const L1=lamp(fx,20.7,fz,0xfff0c0,night()?20:5);if(night()){const bg=new T.CylinderGeometry(9,.4,130,20,1,true);bg.rotateZ(-Math.PI/2);bg.translate(65,0,0);const bm=new T.Mesh(bg,new T.MeshBasicMaterial({color:0xfff0c0,transparent:true,opacity:.0035,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));bm.position.set(fx,20.7,fz);W0.g.add(bm);W0.anim.push(t=>{bm.rotation.y=t*.6;L1.material.opacity=.4+.6*Math.max(0,Math.cos(t*.6+.9))})}
 for(let i=0;i<13;i++)box(2.5,.14,3,pl2,59+i*2.6,.35,-34);for(let i=0;i<13;i+=2)for(const s of[-1,1])cyl(.14,.14,4.5,wd,59+i*2.6,-1.4,-34+s*1.35);for(const x of[60,68,76,84])solid(x,-34,1.8,.7);
 [[49,-8,0xe8501c],[52,-15,0x1c6fd0],[50,-22,0xf0b429],[53,-46,0x2a9d6e],[50,-54,0xd83a7a],[52,-63,0x1c6fd0],[49,4,0x2a9d6e],[53,12,0xe8501c]].forEach(a=>umb(...a));[[47,-12],[51,-19],[54,-28],[48,-50],[50,-59],[47,1]].forEach(([x,z],i)=>person(x,z,crowd[i],2+i,i%2));
 for(let i=0;i<4;i++){const g=grp(-40-i*7,0,-126,0);box(4,2.6,3.4,std([0x4bb3c4,0xf2a65a,0xe8d8b0,0xd86a6a][i]),0,1.5,0,g);for(const s of[-1,1])box(4.5,.1,2.2,rf,0,3.2,s*.9,g).rotation.x=s*.5;box(.9,1.9,.06,std(0xffffff),-.8,1.15,1.72,g);box(.9,.8,.06,night()?lit:gl,.9,1.7,1.72,g);solid(-40-i*7,-126,2.6,3.6)}
 sail(160,0,0xe8501c,1.6);sail(230,120,0x1c6fd0,1.2);sail(310,-90,0xf0b429,1.9);sail(200,-140,0xd83a34,1);birds(70,24,-60,18,0xf4f6f8,30);balloon(-160,120,-380,0xf0b429,0xffffff);rock(63,44,2.4,0x6a635a);rock(66,50,3.4,0x5b5650);rock(61,56,2,0x6a635a)},
monti(q){const t=[0,1].map(pineT),L=[];for(let i=0;i<150;i++){const a=rnd()*6.283,d=122+rnd()*75,x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.hypot(x+122,z+70)>70)L.push([x,z,3.6+rnd()*4])}L.push([86,-52,6],[90,-60,5],[84,-66,6.6],[-86,34,5],[-92,28,6]);plant(t,L);forest(t,q?2400:1100,ringPut(188,1200,(x,z)=>HG.monti(x,z)<210&&Math.hypot(x+122,z+70)>72));
 sea(.6);for(let i=0;i<26;i++){const a=rnd()*6.283;rock(-122+Math.cos(a)*(62+rnd()*4),-70+Math.sin(a)*(62+rnd()*4),.5+rnd()*1.3,0x77736e)}
 const h=hutAt(66,-22,-1.1);cyl(.35,.4,1.8,std(0x7a716a),2.2,4.6,-.5,h,8);const sm=[];for(let i=0;i<9;i++)sm.push(Object.assign(new T.Sprite(new T.SpriteMaterial({map:glow,color:0xc9d2d8,transparent:true,opacity:.25,depthWrite:false}))));sm.forEach(s=>W0.g.add(s));const no=night();W0.anim.push(t=>sm.forEach((s,i)=>{const k=(t*.14+i/9)%1;s.position.set(67+k*3+Math.sin(t+i)*.3,5.4+k*8,-20-k*2);s.scale.setScalar(1+k*4.5);s.material.opacity=.3*(1-k)*(no?.3:1)}));table(58,-10,.4);fence(47,22,34);
 [[74,-2,0x31586b],[79,-1.4,0xc9ced2]].forEach(c=>car(...c,1.5));crowd.slice(0,3).forEach((c,i)=>person(50,-10-i*5,c,-1.5,i===1));for(let i=0;i<12;i++){const x=52+rnd()*36,z=-60-rnd()*40,g=grp(x,0,z,rnd()*6),b=std(i%3?0xf0eee6:0x5a4030),k=std(0x2a2420);ball(.45,b,0,.95,0,g).scale.set(1.75,1,.85);ball(.22,k,.95,1.1,0,g);for(const a of[-.5,.5])for(const s of[-.2,.2])cyl(.06,.05,.7,k,a,.35,s,g,6);solid(x,z,.8,1.4)}
 const A=V3(150,0,150),B=V3(520,0,-640);A.y=HG.monti(A.x,A.z)+16;B.y=HG.monti(B.x,B.z)+18;const D=B.clone().sub(A),st=std(0x30363c,{metalness:.5});for(let i=0;i<2;i++){const c=cyl(.07,.07,D.length(),st,0,0,0,0,6);c.position.copy(A).addScaledVector(D,.5);c.position.x+=i*5;c.quaternion.setFromUnitVectors(V3(0,1,0),D.clone().normalize())}
 for(let i=0;i<=5;i++){const p=A.clone().addScaledVector(D,i/5),y=HG.monti(p.x,p.z);if(p.y>y)cyl(.5,1,p.y-y+1,st,p.x+2.5,(p.y+y)/2,p.z,0,8)}for(let i=0;i<8;i++){const g=grp(0,0,0,.4);box(3,2.6,2.2,std(i%2?0xc42a22:0xf4c020,{roughness:.35}),0,-3,0,g);box(3.04,1,2.24,gl,0,-2.7,0,g);cyl(.06,.06,2,st,0,-1,0,g,6);W0.anim.push(t=>{const k=(t*.012+i/8)%1;g.position.copy(A).addScaledVector(D,i%2?k:1-k);g.position.x+=i%2?5:0})}
 balloon(170,150,-420,0xf7c52b,0xd8322a);birds(-60,55,-60,7,0x1d2226,60)},
deserto(q){for(let i=0;i<80;i++){const a=rnd()*6.283,d=78+rnd()*130,x=Math.cos(a)*d,z=Math.sin(a)*d-40;if(Math.abs(x)>78||z>26||z<-120)cactus(x,z,1.1+rnd()*1.5)}for(let i=0;i<44;i++){const a=rnd()*6.283,d=100+rnd()*160;rock(Math.cos(a)*d,Math.sin(a)*d-40,.8+rnd()*(i%6?2:6),i%2?0x9a5a38:0x7d452c)}
 const ar=grp(-150,0,-190,.5);for(let i=0;i<=14;i++){const a=i/14*Math.PI,e=rock(i,0,1,0xa8603a,ar,0);e.position.set(Math.cos(a)*26,Math.sin(a)*24,0);e.scale.set(9-3*Math.sin(a),8-2.5*Math.sin(a),8);e.rotation.set(i,i*2,0)}
 const mt=std(0xb9b2a4,{metalness:.55,roughness:.5,side:T.DoubleSide}),h=grp(72,0,-30),hg=new T.CylinderGeometry(7,7,14,28,1,true,0,Math.PI);hg.rotateZ(Math.PI/2);const a=new T.Mesh(hg,mt);a.castShadow=a.receiveShadow=true;h.add(a);const bk=new T.Mesh(new T.CircleGeometry(7,28,0,Math.PI),mt);bk.rotation.y=Math.PI/2;bk.position.x=7;h.add(bk);solid(72,-30,8.5,7.2);if(night())lamp(65,5,-30,0xffb060,12);
 const w=grp(88,0,-66);for(const i of[-1,1])for(const j of[-1,1])cyl(.12,.16,9.5,wd,i*1.6,4.7,j*1.6,w,8).rotation.set(-j*.06,0,i*.06);cyl(2.3,2.3,3.4,wd,0,11,0,w,24);const cn=new T.Mesh(new T.ConeGeometry(2.6,1.3,24),mt);cn.position.y=13.3;w.add(cn);solid(88,-66,2.6,14);
 const v=grp(82,0,8,-1.2);for(let i=0;i<4;i++)cyl(.05,.08,9,mt,Math.cos(i*1.57+.78)*.7,4.5,Math.sin(i*1.57+.78)*.7,v,6);const f=new T.Group();f.position.set(0,9.1,.5);v.add(f);for(let i=0;i<16;i++){const b=new T.Group();box(.32,1.5,.03,mt,0,1.05,0,b).rotation.y=.5;b.rotation.z=i*.3927;f.add(b)}W0.anim.push(t=>f.rotation.z=t*2.1);solid(82,8,1.2,10.5);
 [[62,-8,0xc96a2a],[60,-54,0x6d7a5a]].forEach(c=>car(...c,.4));crowd.slice(2,5).forEach((c,i)=>person(52,-14-i*5,c,-1.5,i===2));gazebo(54,-44,0xd9a441,.1);for(let i=0;i<7;i++)cyl(.32,.32,.9,std(i%2?0xb03a24:0x2f5f7a,{metalness:.4,roughness:.5}),59+i*.75,.45,-48+(i%3)*.5,0,18);
 balloon(-170,110,-380,0xe8501c,0xf7e0b0);balloon(230,150,-460,0x7a3fa8,0xf7c52b);balloon(60,170,-620,0x1f8f8f,0xffffff);birds(20,60,-90,6,0x201a16,55);
 const du=[];for(let i=0;i<14;i++){const s=new T.Sprite(new T.SpriteMaterial({map:glow,color:C(0xd8a878),transparent:true,opacity:.16,depthWrite:false}));W0.g.add(s);du.push(s)}W0.anim.push(t=>du.forEach((s,i)=>{const k=i/14;s.position.set(-105+Math.sin(t*2.3+i)*k*4+Math.sin(t*.05)*25,k*24,-130+Math.cos(t*2.3+i)*k*4);s.scale.setScalar(3+k*9)}))}};

function common(){const rw=new T.Mesh(new T.PlaneGeometry(8,98),new T.MeshStandardMaterial({map:rT,color:C(W0.id==='deserto'?0xe6cdb0:0xffffff),roughness:.93,envMapIntensity:.6,polygonOffset:true,polygonOffsetFactor:-2}));rw.rotation.x=-Math.PI/2;rw.position.set(0,.02,-46);rw.receiveShadow=true;W0.g.add(rw);
 cyl(.035,.05,5,std(0xd8dcdf,{metalness:.7,roughness:.35}),-9.5,2.5,-16,0,10);solid(-9.5,-16,.2,5.2);const sock=grp(-9.5,4.9,-16);sock.rotation.order='YXZ';for(let i=0;i<5;i++){const c=i%2?0xf4f1ea:0xe8501c,m=new T.Mesh(new T.CylinderGeometry(.3-i*.035,.265-i*.035,.46,16,1,true),std(c,{side:T.DoubleSide,emissive:C(c),emissiveIntensity:night()*.25}));m.rotation.x=-Math.PI/2;m.position.z=.25+i*.46;m.castShadow=true;sock.add(m)}W0.sock=sock;
 for(let i=0;i<13;i++)for(const s of[-1,1]){const z=2-i*8;cyl(.05,.08,.18,std(0x2a2f35),s*4.5,.09,z,0,8);if(night())lamp(s*4.5,.28,z,i<1?0x40ff70:i>11?0xff3a2a:0xffe2a0,1.5)}}

/* ---- percorso a ostacoli ---- */
let CG=null,CC=null,gates=[];const orange=0xff5a1f,CONES=[[-17,-50],[17,-50],[-12,-24],[12,-76]];
const band=(a,b)=>tex(64,16,x=>{x.fillStyle=a;x.fillRect(0,0,64,16);x.fillStyle=b;x.fillRect(32,0,32,16)},{rep:1}),stripeC=band('#f7f7f4','#e2381f'),coneC=band('#ffd21f','#e2381f');coneC.center.set(.5,.5);coneC.rotation=Math.PI/2;coneC.repeat.set(2,1);
function buildCourse(){if(CG){CG.traverse(e=>{e.geometry?.dispose();e.material?.dispose?.()});CG.parent?.remove(CG);CG=null}gates=[];if(!CC||!sc)return;CG=new T.Group();sc.add(CG);const seen={},met=new T.MeshStandardMaterial({color:C(0x3a4148),metalness:.6,roughness:.4});
 CC.g.forEach((g,i)=>{const key=g.slice(0,3).join();if(seen[key]){gates.push(seen[key]);return}const[x,y,z,h,r,f]=g,o=new T.Group();o.position.set(x,y,z);o.rotation.y=h;CG.add(o);const mp=stripeC.clone();mp.needsUpdate=true;const m=new T.MeshStandardMaterial({map:mp,roughness:.45,emissive:0});
  if(f==='o'){mp.repeat.set(12,1);const e=new T.Mesh(new T.TorusGeometry(r,.19,14,72),m);e.castShadow=true;o.add(e)}else{mp.repeat.set(6,1);for(let k=0;k<4;k++){const s=new T.Mesh(new T.CylinderGeometry(.2,.2,2*r+.4,14),m),u=s.geometry.attributes.uv;for(let q=0;q<u.count;q++)u.setXY(q,u.getY(q),u.getX(q));if(k<2){s.rotation.z=Math.PI/2;s.position.y=k?r:-r}else s.position.x=k===2?r:-r;s.castShadow=true;o.add(s)}}
  const lo=y-r;if(lo>.3)for(const px of f==='o'?[0]:[-r,r]){const p=new T.Mesh(new T.CylinderGeometry(.07,.1,lo,10),met);p.position.set(px,-r-lo/2,0);p.castShadow=true;o.add(p)}
  const gl2=new T.Mesh(f==='o'?new T.CircleGeometry(r-.15,48):new T.PlaneGeometry(2*r-.3,2*r-.3),new T.MeshBasicMaterial({color:orange,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));o.add(gl2);
  const n=new T.Sprite(new T.SpriteMaterial({map:tex(128,128,q=>{q.fillStyle='#14181c';q.beginPath();q.arc(64,64,60,0,7);q.fill();q.fillStyle='#fff';q.font='700 74px sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(i+1,64,69)}),transparent:true}));n.position.y=r+1.2;n.scale.setScalar(1.6);o.add(n);const G={o,m,gl2,n};seen[key]=G;gates.push(G)});
 for(const[x,z]of CONES){const e=new T.Mesh(new T.ConeGeometry(.75,4.4,20,1),new T.MeshStandardMaterial({map:coneC.clone(),roughness:.4}));e.material.map.needsUpdate=true;e.position.set(x,2.2,z);e.castShadow=true;CG.add(e)}setGate(0)}
function setGate(i){const next=gates[i];new Set(gates).forEach(g=>{const last=gates.lastIndexOf(g),on=g===next,done=last<i;g.on=on;g.m.emissive.copy(C(on?orange:done?0x1f9a4a:W0.k.st?0xffffff:0));g.m.emissiveIntensity=on?1.1:done?.5:.12})}

/* ---- aerei, fumo, detriti ---- */
let PM=null,plK='f22';
const mkPlane=k=>{const M=Planes[k]();M.k=k;M.b=new T.Box3().setFromObject(M.g).max.x*.96;M.aT=M.aW=M.aS=0;M.glow=M.lights.map((l,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:glow,color:i?0x30ff60:0xff3020,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));l.add(s);return s});return M};
function setPlane(k){plK=k;PM?.g.parent?.remove(PM.g);PM=mkPlane(k);sc?.add(PM.g)}
/* muove superfici mobili, eliche e luci di un aereo */
const pose=(M,p,q,s,lx,led)=>{M.g.position.set(p[0],p[1]+(M.k==='f22'?.012:.02),p[2]);M.g.quaternion.set(...q);const e=s.el*.42,a=s.ail*.42;for(const{m,k}of M.surf){if(k==='r')m.rotation.y=(lx||0)*.5;else m.rotation.x=k==='e'?e:k==='al'?-a:k==='ar'?a:k==='el'?e-a:e+a}
 for(const{b,d,s:z,k}of M.props){const w=cl(s.pw+(k<0?0:(k?-1:1)*(lx||0)*.35*(s.pw>.02)),0,1);b.rotation.z=M.an*z;b.visible=w<.55;d.visible=w>.06;d.material.opacity=cl(w*2,0,.85);d.rotation.z=M.an*.13}
 M.lights.forEach((l,i)=>{l.visible=led;M.glow[i].scale.setScalar((W0.k.st?.3:.15)*(1+.1*Math.sin(time*9+i)))})};
/* scia, vortici alle estremità, polvere e spruzzi */
const trail=(M,p,q,v,s,smoke,fly,dt)=>{if(!fly)return;const V=Math.hypot(...v),gy=Sim.world.h(p[0],p[2]),y=p[1]-gy;
 if(smoke&&s.pw>.05){M.aS=Math.min(M.aS+dt,.2);const bk=Sim.rot(q,[0,0,.45]);while(M.aS>.022){M.aS-=.022;const u=cl(M.aS/(dt||1),0,1);puff([p[0]+bk[0]-v[0]*dt*u,p[1]+bk[1]-v[1]*dt*u,p[2]+bk[2]-v[2]*dt*u],[v[0]*.05,.1,v[2]*.05],M.sm||[1,.42,.2],.3,3.4,.55)}}
 if((s.al||0)>.13&&V>10.5){M.aT=Math.min(M.aT+dt,.1);while(M.aT>.016){M.aT-=.016;const u=cl(M.aT/(dt||1),0,1);for(const x of[-M.b,M.b]){const o=Sim.rot(q,[x,0,.08]);puff([p[0]+o[0]-v[0]*dt*u,p[1]+o[1]-v[1]*dt*u,p[2]+o[2]-v[2]*dt*u],[0,0,0],[.95,.97,1],.05,.55,cl((s.al-.13)*4,0,.5))}}}
 const sf=Sim.world.surf(p[0],p[2]);if(y<1.5&&V>5&&(sf==='acqua'||sf==='sabbia'||y<.5)){M.aW=Math.min(M.aW+dt*(1.6-y),.1);while(M.aW>.03){M.aW-=.03;const a=sf==='acqua'?[.85,.93,1]:sf==='sabbia'?[.8,.62,.42]:sf==='pista'?[.62,.6,.56]:[.42,.46,.24];puff([p[0]+(R()-.5)*.7,gy+.06,p[2]+(R()-.5)*.7],[(R()-.5)*(sf==='acqua'?2.6:1.6)+v[0]*(sf==='acqua'?.3:.12),sf==='acqua'?1.6+R()*2.2:.7+R()*.7,(R()-.5)*1.6+v[2]*.12],a,.16,.6+R()*.5,sf==='erba'||sf==='pista'?.16:.42)}}};
/* aerei degli amici */
const MC=[0xff5a1f,0x2f9bff,0x35c46a,0xf2c230],mates=new Map(),tagT=(n,c)=>tex(256,64,x=>{x.font='600 34px Barlow,sans-serif';const w=Math.min(236,x.measureText(n).width+44);x.fillStyle='rgba(12,27,39,.82)';x.beginPath();x.moveTo(128-w/2+16,4);x.arcTo(128+w/2,4,128+w/2,60,16);x.arcTo(128+w/2,60,128-w/2,60,16);x.arcTo(128-w/2,60,128-w/2,4,16);x.arcTo(128-w/2,4,128+w/2,4,16);x.fill();x.fillStyle='#'+c.toString(16).padStart(6,'0');x.fillRect(128-w/2+12,18,8,28);x.fillStyle='#fff';x.textBaseline='middle';x.textAlign='center';x.fillText(n,134,34,w-36)});
function setMates(L,dt){const ids=new Set(L.map(m=>m.id));for(const[i,m]of mates)if(!ids.has(i)){m.M.g.parent?.remove(m.M.g);m.tag.parent?.remove(m.tag);m.tag.material.map.dispose();mates.delete(i)}
 for(const m of L){let e=mates.get(m.id);const c=MC[m.id%4];if(!e){e={tag:new T.Sprite(new T.SpriteMaterial({map:tagT(m.n,c),transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}))};e.tag.renderOrder=9;mates.set(m.id,e)}
  if(!e.M||e.M.k!==m.pl){e.M?.g.parent?.remove(e.M.g);e.M=mkPlane(m.pl);e.M.an=0;e.M.sm=C(c).toArray();e.M.g.traverse(o=>{if(o.isMesh&&o.material.color&&!o.material.transparent){o.material=o.material.clone();o.material.color.lerp(C(c),.38)}})}
  if(e.M.g.parent!==sc){sc.add(e.M.g,e.tag)}const on=m.on&&!!m.p;e.M.g.visible=on&&!m.crash;e.tag.visible=on;if(!on){e.cr=false;continue}
  e.M.an+=dt*70*m.pw;pose(e.M,m.p,m.q,m,m.lx,m.led);if(m.crash&&!e.cr)boom(m.p,m.v,Sim.world.surf(m.p[0],m.p[2])==='acqua'&&m.p[1]<1);e.cr=m.crash;if(!m.crash)trail(e.M,m.p,m.q,m.v,m,m.smoke,m.fly,dt);
  const d=Math.hypot(m.p[0]-cam.position.x,m.p[1]-cam.position.y,m.p[2]-cam.position.z),k=Math.max(.5,d*Math.tan(cam.fov*Math.PI/360)*.38);e.tag.position.set(m.p[0],m.p[1]+.3+k*.2,m.p[2]);e.tag.scale.set(k,k/4,1);e.tag.scale.multiplyScalar(W<H?1.7:1)}}
const NS=1600,sp={p:new Float32Array(NS*3),a:new Float32Array(NS),z:new Float32Array(NS),c:new Float32Array(NS*3),v:new Float32Array(NS*3),l:new Float32Array(NS),k:new Float32Array(NS),i:0},sg=new T.BufferGeometry();
for(const[n,a,k]of[['position',sp.p,3],['al',sp.a,1],['sz',sp.z,1],['cc',sp.c,3]])sg.setAttribute(n,new T.BufferAttribute(a,k));
const pu={m:{value:CN.soft},h:{value:600},lc:gu.lc},smoke=new T.Points(sg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:pu,vertexShader:'attribute float al,sz;attribute vec3 cc;varying float a;varying vec3 c;uniform float h;void main(){a=al;c=cc;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(sz*h*projectionMatrix[1][1]/-m.z,220.);gl_Position=projectionMatrix*m;}',fragmentShader:'uniform sampler2D m;uniform vec3 lc;varying float a;varying vec3 c;void main(){gl_FragColor=vec4(c*(lc*.8+.2),texture2D(m,gl_PointCoord).a*a);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'}));smoke.frustumCulled=false;smoke.renderOrder=3;
const puff=(p,v,c,z,l,k=1)=>{const i=sp.i=(sp.i+1)%NS;sp.p.set(p,i*3);sp.v.set(v,i*3);sp.c.set(c,i*3);sp.z[i]=z;sp.l[i]=sp.k[i]=l;sp.a[i]=k},R=Math.random;
const deb=[],noDeb=()=>{for(const d of deb)d.parent?.remove(d);deb.length=0};
const boom=(p,v,wet)=>{for(let i=0;i<90;i++){const a=R()*6.28,s=1+R()*5;puff(p,[Math.cos(a)*s,1+R()*(wet?8:4.5),Math.sin(a)*s],wet?[.8,.9,.95]:i%3?[.36,.29,.2]:[.75,.78,.8],wet?.35:.5+R()*.7,.8+R()*1.2,.8)}};
const debris=S=>{noDeb();const wet=S.hit?.sf==='acqua',m=new T.MeshStandardMaterial({color:C({f22:0x8a9fb3,tr:0xf4f3ee,ac:0xffc400,al:0xfbfbf8,av:0x12c2b4}[plK]),roughness:.7,flatShading:true});for(let i=0;i<14;i++){const e=new T.Mesh(new T.TetrahedronGeometry(.03+R()*.06),m);e.position.set(...S.p);e.userData.v=V3((R()-.5)*5+S.v[0]*.3,2+R()*3,(R()-.5)*5+S.v[2]*.3);e.castShadow=true;sc.add(e);deb.push(e)}
 boom(S.p,S.v,wet)};

/* ---- carica un mondo ---- */
const cp=V3(0,1.75,3),look=V3(0,1.7,-8);
function load(id,time){seed=77;const k=SKY[time];if(sc){W0.g.traverse(e=>{e.geometry?.dispose();if(e.isInstancedMesh)e.dispose?.()});W0.rts.forEach(r=>r.dispose());sun.shadow.map?.dispose()}
 if(W0.sea)W0.g.remove(W0.sea);sc=new T.Scene();W0={id,k,g:new T.Group(),trees:[],solids:[],anim:[],rts:[],sock:null,sea:null,fd:0,sk:null};sc.add(W0.g);
 su.S.value.set(...k.S).normalize();const U=CN.suU,S=su.S.value;U.su.value=k.su;U.nt.value=k.st||0;U.cs.value=lvl?0:1;U.tint.value.set(...(k.st?[.62,.8,1.25]:id==='deserto'?[1.08,1,.88]:[1,1,1]));U.gd.value.set(...{campo:[.1,.13,.05],costa:[.1,.16,.16],monti:[.09,.12,.08],deserto:[.34,.2,.11]}[id]);
 HG[id]=CN.field(id,S,id==='deserto'?mesa:null);CN.resetTrail();CN.azzera();fresh=true;
 gu.fd.value=0;gu.lc.value.set(...k.gr);gu.mp.value=['campo','costa','monti','deserto'].indexOf(id);
 rn.toneMapping=T.NoToneMapping;cc.update(rn,CN.skyS);{const d=new Float32Array(4);hzM.uniforms.m.value=cube.texture;CN.pass(hzM,hzT);rn.readRenderTargetPixels(hzT,0,0,1,1,d);rn.setRenderTarget(null);su.hz.value.setRGB(d[0],d[1],d[2])}sc.environment=pm.fromCubemap(cube.texture).texture;rn.toneMapping=post?T.NoToneMapping:T.ACESFilmicToneMapping;rn.toneMappingExposure=k.ex;
 W0.fd=k.fog*({monti:.55,deserto:.8,costa:.75}[id]||1);sc.fog=new T.FogExp2(0,W0.fd);sc.fog.color.copy(su.hz.value);
 const sky=new T.Mesh(new T.SphereGeometry(3600,32,20),skyM);sky.renderOrder=-1;W0.g.add(sky);W0.sky=sky;
 const sq=CN.sunCol(S),sm=Math.max(...sq),sk=k.st?[.62,.75,1]:sq.map(v=>v/sm);W0.sk=sk;const dc=new T.Color(...sk);CN.SU.sc.value.set(...sk).multiplyScalar(k.i);CN.AU.sc.value.copy(CN.SU.sc.value);CN.AU.sg.value=k.sg;CN.AU.hf.value=k.hf*(id==='deserto'?.4:1);CN.AU.amb.value=k.amb;CN.AU.cv.value=k.cv;CN.AU.st.value=k.st||0;CN.TU.wl.value=id==='costa'||id==='monti'?CN.SEA:-99;CN.TU.cs.value=k.st?0:1;CN.SU.fc=su.hz;CN.SU.hn.value=1024;
 sun=new T.DirectionalLight(dc,k.i);sun.castShadow=true;const o=sun.shadow.camera;o.left=o.bottom=-26;o.right=o.top=26;o.near=90;o.far=300;sun.shadow.bias=-.0001;sun.shadow.normalBias=.035;sun.shadow.mapSize.setScalar(lvl>1?2048:1024);sc.add(sun,sun.target);
 terrain(id,gu.mp.value,lvl>0);sc.add(grass,smoke);common();BUILD[id](lvl>0);
 const wet=id==='costa'||id==='monti';Sim.world.h=(x,z)=>{const h=HG[id](x,z);return wet?Math.max(h,-.5):h};
 Sim.world.surf=(x,z)=>Sim.onRw([x,0,z])?'pista':wet&&HG[id](x,z)<-.5?'acqua':id==='deserto'||id==='costa'&&x>32?'sabbia':'erba';
 if(PM)sc.add(PM.g);buildCourse();cp.set(0,1.75,3)}

/* il sole è coperto da montagne o alberi? */
let fl0=0,pv=null;const fr0=[0,0],fr1=[0,0];const pc=V3(),pq=new T.Quaternion();const hid=(c,d)=>{for(let i=1;i<14;i++){const t=i*i*7,x=c.x+d.x*t,y=c.y+d.y*t,z=c.z+d.z*t;if(HG[W0.id](x,z)>y)return true}for(const[x,z,r]of W0.trees){const a=x-c.x,b=z-c.z,h=Math.hypot(d.x,d.z),t=(a*d.x+b*d.z)/h;if(t>0&&Math.abs(a*d.z-b*d.x)/h<r*.4&&c.y+d.y/h*t<r*2)return true}return false};

/* ---- ciclo di disegno ---- */
let W=0,H=0,shk=0,time=0,dpr=1,orb=.6;
const size=()=>{const r=view.getBoundingClientRect();if(!r.width||!r.height)return;W=r.width;H=r.height;dpr=Math.min(devicePixelRatio||1,[.8,1.25,2][lvl]);if(lvl)dpr=Math.min(dpr,Math.sqrt((rec?1.8e6:[0,1.5e6,3.1e6][lvl])/(W*H)));rn.setPixelRatio(dpr);rn.setSize(W,H,false);cam.aspect=W/H;pu.h.value=H*dpr*.5;targets();rn.toneMapping=post?T.NoToneMapping:T.ACESFilmicToneMapping};
const ro=new ResizeObserver(size);ro.observe(view);
const quality=q=>{lvl=q;dpr=Math.min(devicePixelRatio||1,[.8,1.25,2][q]);ig.instanceCount=[9000,42000,NB][q];if(sun){const m=q>1?2048:1024;if(sun.shadow.map&&sun.shadow.mapSize.x!==m){sun.shadow.map.dispose();sun.shadow.map=null}sun.shadow.mapSize.set(m,m)}size()};
quality(2);
return{/* pixels covered by panels on the left and at the bottom: the view is centred in what is left */frame(x,y){fr0[0]=x;fr0[1]=y},get scena(){return sc},get sole(){return sun},tempi:()=>({...CN.ms}),set misura(v){CN.prof=v},set rec(n){rec=n;size()},get size(){return[rtM?.width||0,rtM?.height||0]},load,setPlane,setMates,eye:()=>{const f=V3(0,0,-1).applyQuaternion(cam.quaternion);return{p:cam.position.toArray(),f:f.toArray()}},shake(v){shk=v},course(c){CC=c;buildCourse()},setGate,debris,quality,cones:CONES,get trees(){return W0.trees},get solids(){return W0.solids},info:()=>rn.info.render,
 clear(){noDeb();sp.a.fill(0);sp.l.fill(0)},
 project(p){const v=V3(...p),b=v.clone().applyMatrix4(cam.matrixWorldInverse).z>0;v.project(cam);return{x:b?-v.x:v.x,y:b?-v.y:v.y,b}},
 draw(S,I,G,dt){CN.tick();time+=dt;if(!PM||!sc)return;const p=S.p,g=PM.g;PM.an=(PM.an||0)+dt*70*S.pw;pose(PM,p,S.q,S,I.lx,G.led&&G.plane);g.visible=!(S.mode==='crash'&&deb.length&&S.hit?.sf==='acqua');
 const SUN=su.S.value,gy=Sim.world.h(p[0],p[2]),k0=Math.max(p[1]-gy,0)/SUN.y,f0=Math.min(k0,60),gx=p[0]-SUN.x*f0,gz=p[2]-SUN.z*f0,sx=k0<22?(p[0]+gx)/2:gx,sz=k0<22?(p[2]+gz)/2:gz;sun.target.position.set(sx,gy,sz);{const q=k0<4?6.5:26,o=sun.shadow.camera;if(o.right!==q){o.left=o.bottom=-q;o.right=o.top=q;o.updateProjectionMatrix()}}sun.position.set(sx+SUN.x*190,gy+SUN.y*190,sz+SUN.z*190);
 const w=I.wind;W0.sock.rotation.set(Math.max(0,1.35-w*.24)+.05*Math.sin(time*3),Math.atan2(S.wind[0],S.wind[2]||.01),0);gu.t.value=time;gu.w.value=.5+w*.55;
 for(const f of W0.anim)f(time,dt);
 new Set(gates).forEach(q=>{q.gl2.material.opacity=q.on?.12+.07*Math.sin(time*5):0;q.n.material.opacity=q.on?1:.7});
 trail(PM,p,S.q,S.v,S,G.smoke,S.mode==='fly'||S.mode==='ground'&&S.V>5,G.pause?0:dt);
 for(let i=0;i<NS;i++)if(sp.l[i]>0){sp.l[i]-=dt;const q=Math.max(0,sp.l[i]/sp.k[i]);sp.a[i]=Math.min(sp.a[i],q*.7);sp.z[i]+=dt*.32;for(let j=0;j<3;j++)sp.p[i*3+j]+=(sp.v[i*3+j]+(j===2?w*.6:0))*dt;if(sp.k[i]<2.5)sp.v[i*3+1]-=dt*4;if(sp.p[i*3+1]<.05)sp.p[i*3+1]=.05}else sp.a[i]=0;
 for(const n in sg.attributes)sg.attributes[n].needsUpdate=true;
 for(const d of deb){const v=d.userData.v,y=Sim.world.h(d.position.x,d.position.z)+.03;v.y-=9.8*dt;d.position.addScaledVector(v,dt);if(d.position.y<y){d.position.y=y;v.set(0,0,0)}else{d.rotation.x+=dt*9;d.rotation.z+=dt*7}}
 /* telecamera: 0 pilota, 1 inseguimento, 2 a bordo */
 const k=1-Math.exp(-dt*(G.cam===1?6:12)),tg=g.position.clone(),flat=W<H;cam.up.set(0,1,0);
 if(G.menu){orb+=dt*.22;const q=({al:3,f22:2}[plK]||2.3)*(flat?1.3:1);cam.fov=38;cp.set(tg.x+Math.sin(orb)*q,tg.y+.42+.12*Math.sin(orb*.7),tg.z+Math.cos(orb)*q);look.copy(tg);const r=V3().subVectors(look,cp).cross(cam.up).normalize();}
 else if(G.cam===2){const f=Sim.rot(S.q,[0,0,-1]),u=Sim.rot(S.q,[0,1,0]);cp.set(p[0]+f[0]*.1+u[0]*.17,p[1]+f[1]*.1+u[1]*.17,p[2]+f[2]*.1+u[2]*.17);look.set(cp.x+f[0]*9,cp.y+f[1]*9-.4,cp.z+f[2]*9);cam.up.set(...u);cam.fov=flat?88:78}
 else if(G.cam){const f=Sim.rot(S.q,[0,0,-1]),h=Math.hypot(f[0],f[2])||1,D=plK==='al'?3.1:2.5;cp.lerp(V3(p[0]-f[0]/h*D,Math.max(gy+.45,p[1]+.66-f[1]*1.1),p[2]-f[2]/h*D),k);look.copy(tg);look.y+=.14;cam.fov+=(54+cl(S.V-8,0,14)*1.1-cam.fov)*k}
 else{cp.lerp(V3((G.ox||0)+(S.flown||S.mode==='hand'?0:1.2),1.75,2.2),k);const dx=tg.x-cp.x,dz=tg.z-cp.z,h=Math.hypot(dx,dz),e2=Math.atan2(tg.y-cp.y,h),el=cl(e2*.55,-.35,.8),v=cl(Math.max(Math.abs(e2)*57.3*1.25+9,Math.atan(6.5/(h+1))*114),16,flat?70:56);look.lerp(V3(cp.x+dx,cp.y+Math.max(h,.5)*Math.tan(el),cp.z+dz),k);cam.fov+=(v-cam.fov)*k}
 cam.position.copy(cp);if(shk>.001){shk*=Math.exp(-dt*5);cam.position.x+=(R()-.5)*shk;cam.position.y+=(R()-.5)*shk}cam.lookAt(look);for(const i of[0,1])fr1[i]+=(fr0[i]-fr1[i])*Math.min(1,G.pause&&!dt?1:dt*12);if(Math.abs(fr1[0])+Math.abs(fr1[1])>1)cam.setViewOffset(W,H,-fr1[0]/2,fr1[1]/2,W,H);else if(cam.view)cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld();W0.sky.position.set(cp.x,0,cp.z);
 const fx=look.x-cp.x,fz=look.z-cp.z,fl=Math.hypot(fx,fz)||1,ad=G.menu?2:G.cam?5:cl(40/cam.fov*12,8,20);gu.c.value.set(cp.x+fx/fl*ad,cp.z+fz/fl*ad);grass.visible=cp.y<14;
 rn.setViewport(0,0,W,H);rn.setScissorTest(false);rn.shadowMap.autoUpdate=true;
 const wet=!!W0.sea,ac=rn.autoClear,tm=CN.time,low=wet&&Sim.world.surf(p[0],p[2])==='acqua'&&S.mode==='fly'?cl(1-(p[1]+.5-.2)/2.2,0,1):0;
 if(wet){tm('Sea waves',()=>CN.seaTick(time,p,S.V,low,G.pause?0:dt));CN.SU.c0.value.set(Math.round(cp.x*2)/2,Math.round(cp.z*2)/2);CN.SU.hasR.value=0}CN.TU.tt.value=time;CN.hole(p,G.pause?0:dt,S.mode==='fly');
 const fogOn=v=>{sc.fog.density=v?W0.fd:0;gu.fd.value=CN.SU.fd.value=v?W0.fd:0};
 if(post){const hide=[W0.sea,grass,smoke].filter(Boolean),vS=wet&&HG[W0.id]&&(cp.y>0);
  rn.shadowMap.autoUpdate=true;rn.shadowMap.needsUpdate=true;
  if(vS)tm('Water reflection',()=>{fogOn(true);const q=Math.min(1,Math.sqrt((lvl>1?520e3:200e3)/(rtM.width*rtM.height)));CN.mirror(sc,cam,hide,Math.round(rtM.width*q),Math.round(rtM.height*q))});
  fogOn(false);rn.setRenderTarget(null);
  const iv=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse),vp=iv.clone(),jump=!pv||pc.distanceTo(cam.position)>6||fresh;iv.invert();
  const pg=[PM,...[...mates.values()].filter(e=>e.M&&e.M.g.visible).map(e=>e.M)].slice(0,5);for(const M of pg){M.g.updateMatrixWorld();}
  if(rec>1&&pv&&!jump){/* registrazione: più pose intermedie per fotogramma */
   rtX=rtX||new T.WebGLRenderTarget(rtM.width,rtM.height,{type:T.HalfFloatType,format:T.RGBAFormat,depthBuffer:false});const c1=cam.position.clone(),q1=cam.quaternion.clone(),s1=pg.map(M=>[M.g.position.clone(),M.g.quaternion.clone()]);
   for(let i=0;i<rec;i++){const f=.5+.5*(i+.5)/rec;cam.position.lerpVectors(pc,c1,f);T.Quaternion.slerp(pq,q1,cam.quaternion,f);cam.updateMatrixWorld();pg.forEach((M,k)=>{if(M.pp){M.g.position.lerpVectors(M.pp,s1[k][0],f);T.Quaternion.slerp(M.pq,s1[k][1],M.g.quaternion,f)}});tm('Scene and shadows',()=>{rn.setRenderTarget(rtM);rn.render(sc,cam)});CN.acM.uniforms.m.value=rtM.texture;CN.acM.uniforms.k.value=1/rec;rn.autoClear=false;if(!i){rn.setRenderTarget(rtX);rn.setClearColor(0,0);rn.clear()}CN.pass(CN.acM,rtX);rn.autoClear=ac}
   cam.position.copy(c1);cam.quaternion.copy(q1);cam.updateMatrixWorld();pg.forEach((M,k)=>{M.g.position.copy(s1[k][0]);M.g.quaternion.copy(s1[k][1])})}
  else tm('Scene and shadows',()=>{rn.setRenderTarget(rtM);rn.render(sc,cam)});
  rn.autoClear=false;const A=CN.AU,D=rtM.depthTexture,ho=rtS[1+hi],hn=rtS[2-hi];hi^=1;A.d.value=D;A.iv.value.copy(iv);A.ro.value.copy(cam.position);A.t.value=time;A.fr.value=(A.fr.value+1)%64;
  tm('Air, light shafts and clouds',()=>CN.pass(CN.airM,rtS[0]));
  const q=CN.tM.uniforms;q.c.value=rtS[0].texture;q.h.value=ho.texture;q.d.value=D;if(pv)q.pv.value.copy(pv);q.px.value.set(1/ho.width,1/ho.height);q.k.value=jump?0:.88;tm('Air smoothing',()=>CN.pass(CN.tM,hn));
  const c=CN.cM.uniforms;c.m.value=rec>1&&rtX&&!jump?rtX.texture:rtM.texture;c.a.value=hn.texture;c.d.value=D;c.px.value.set(1/hn.width,1/hn.height);tm('Scene and air blend',()=>CN.pass(CN.cM,rtC));
  let out=rtC;if(!jump&&dt>0){const v=CN.vM.uniforms;v.d.value=D;v.k.value=.5/Math.max(rec,1);v.mx.value.set(rtC.width/26/Math.max(dpr,1)*1,rtC.height/26/Math.max(dpr,1)*1);for(let i=0;i<5;i++){const M=pg[i],o=v.os.value[i];if(M&&M.pm){o.set(M.g.position.x,M.g.position.y,M.g.position.z,M.b*1.3+.08);v.om.value[i].copy(M.g.matrixWorld).invert().premultiply(M.pm)}else o.w=0}
   tm('Motion blur',()=>{CN.pass(CN.vM,rtV);const b=CN.bM.uniforms;b.m.value=rtC.texture;b.v.value=rtV.texture;b.px.value.set(1/rtC.width,1/rtC.height);CN.pass(CN.bM,rtD)});out=rtD}
  pv=vp;pc.copy(cam.position);pq.copy(cam.quaternion);fresh=false;for(const M of pg){M.pm=(M.pm||new T.Matrix4()).copy(M.g.matrixWorld);M.pp=(M.pp||V3()).copy(M.g.position);M.pq=(M.pq||new T.Quaternion()).copy(M.g.quaternion)}
  tm('Bloom',()=>{let src=out;bl.forEach((b,i)=>{dnM.uniforms.m.value=src.texture;dnM.uniforms.px.value.set(1/src.width,1/src.height);dnM.uniforms.th.value=i?0:(W0.k.st?1.1:4.2)/W0.k.ex;pass(dnM,b);src=b});for(let i=bl.length-1;i>0;i--){upM.uniforms.m.value=bl[i].texture;upM.uniforms.px.value.set(1/bl[i].width,1/bl[i].height);upM.uniforms.k.value=.85;pass(upM,bl[i-1])}});
  const sv=SUN.clone().multiplyScalar(900).add(cam.position),bh=sv.clone().applyMatrix4(cam.matrixWorldInverse).z>0;sv.project(cam);const sx2=sv.x*.5+.5,sy=sv.y*.5+.5,vis=bh?0:cl((1.35-Math.max(Math.abs(sv.x),Math.abs(sv.y)))*3,0,1);
  fl0+=((vis>.6&&Math.max(Math.abs(sv.x),Math.abs(sv.y))<1&&!hid(cam.position,SUN)&&!W0.k.st?1:0)-fl0)*(1-Math.exp(-dt*9));
  const u=oM.uniforms;u.m.value=out.texture;u.b.value=bl[0]?.texture;u.ex.value=W0.k.ex;u.kb.value=W0.k.st?.16:.09;u.as.value=W/H;u.t.value=time%7;u.nt.value=W0.k.st?3:0;u.s.value.set(sx2,sy,fl0);u.tc.value.set(...W0.sk);rn.setRenderTarget(null);rn.setViewport(0,0,W,H);tm('Colour, grain and edges',()=>pass(oM,null));rn.autoClear=ac}
 else{fogOn(true);rn.setRenderTarget(null);rn.render(sc,cam)}
 fogOn(true);if(W0.sea)CN.SU.hasR.value=0;
 const far=!G.menu&&!G.cam&&cp.distanceTo(tg)>9;pip.hidden=!far;
 if(far){const w2=pip.clientWidth,q=pip.clientHeight,x=pip.offsetLeft+2,y=H-pip.offsetTop-2-q;zc.aspect=w2/q;zc.position.copy(cp);zc.fov=cl(Math.atan(.85/cp.distanceTo(tg))*114.6,.4,40);zc.lookAt(tg);zc.updateProjectionMatrix();grass.visible=false;rn.shadowMap.autoUpdate=false;rn.setViewport(x,y,w2,q);rn.setScissor(x,y,w2,q);rn.setScissorTest(true);if(post){rn.setScissorTest(false);rn.setRenderTarget(rtP);rn.render(sc,zc);const u=oM.uniforms;u.m.value=rtP.texture;u.kb.value=0;u.s.value.z=0;const ac=rn.autoClear;rn.autoClear=false;rn.setRenderTarget(null);rn.setViewport(x,y,w2,q);rn.setScissor(x,y,w2,q);rn.setScissorTest(true);pass(oM,null);rn.autoClear=ac}else rn.render(sc,zc)}}}}
