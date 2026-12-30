/* Cielo, terreno, mare, aria, nuvole e finitura. scene.js lo usa per disegnare il mondo. */
function Cinema(T,rn,NOISE,cube,cl,ss){
const V3=(x,y,z)=>new T.Vector3(x,y,z),V2=(x,y)=>new T.Vector2(x,y),HF=T.HalfFloatType,E=Terra.E,SEA=-.5;
const half=(()=>{const f=new Float32Array(1),u=new Uint32Array(f.buffer);return v=>{f[0]=v;const x=u[0],s=x>>16&0x8000,e=(x>>23&255)-112,m=x>>13&1023;return e<=0?s:e>30?s|0x7bff:s|e<<10|m}})();
const dtex=(a,w,h,f,t,o={})=>{const x=new T.DataTexture(a,w,h,f,t);x.minFilter=o.mip?T.LinearMipmapLinearFilter:T.LinearFilter;x.magFilter=T.LinearFilter;x.generateMipmaps=!!o.mip;x.wrapS=x.wrapT=o.rep?T.RepeatWrapping:T.ClampToEdgeWrapping;x.anisotropy=o.an||1;x.needsUpdate=true;return x};

/* alone delle luci: calcolato, non disegnato su canvas, perché alcuni browser alterano i pixel dei canvas */
const glow=(()=>{const n=128,a=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const r=Math.hypot(i-63.5,j-63.5)/63.5,k=Math.max(0,1-r),v=Math.exp(-r*r*55)*.75+Math.exp(-r*7)*.42*k*k;a.set([255,255,255,Math.min(255,v*255)],(j*n+i)*4)}return dtex(a,n,n,T.RGBAFormat,T.UnsignedByteType,{mip:1})})();
const soft=(()=>{const n=64,a=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const r=Math.hypot(i-31.5,j-31.5)/31.5,k=Math.max(0,1-r*r);a.set([255,255,255,k*k*200],(j*n+i)*4)}return dtex(a,n,n,T.RGBAFormat,T.UnsignedByteType,{mip:1})})();
const shade=(()=>{const n=64,a=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const r=Math.hypot(i-31.5,j-31.5)/31.5,k=Math.max(0,1-r*r);a.set([8,14,3,k*k*158],(j*n+i)*4)}return dtex(a,n,n,T.RGBAFormat,T.UnsignedByteType,{mip:1})})();

/* ---- campo delle altezze ---- */
const samp=(A,n,x,z)=>{const u=cl((x+E)/(2*E)*(n-1),0,n-1.001),v=cl((z+E)/(2*E)*(n-1),0,n-1.001),i=u|0,j=v|0,f=u-i,g=v-j,k=j*n+i;return(A[k]*(1-f)+A[k+1]*f)*(1-g)+(A[k+n]*(1-f)+A[k+n+1]*f)*g};
const TM=(x,z)=>samp(Terra.h,Terra.N,x,z);
const lake=(x,z)=>-5*(1-ss(38,64,Math.hypot(x+122,z+70)));
/* varco nelle alture dal lato del sole basso */
const gap=(x,z)=>{const t=-(x*.838+z*.5456),s=Math.abs(x*.5456-z*.838);return t<0?1:1-(1-ss(70+t*.12,190+t*.3,s))*ss(60,200,t)};
const COMP={
monti:(x,z)=>TM(x,z)+lake(x,z),
campo:(x,z)=>{const r=Math.hypot(x,z);return r<250?0:ss(250,1050,r)*(9+.3*Math.max(0,TM(x*1.05,z*1.05)))*(.25+.75*gap(x,z))},
festa:(x,z)=>{const r=Math.hypot(x,z);return r<330?0:ss(330,1150,r)*(12+.42*Math.max(0,TM(x*.95+120,z*.95)))*(.25+.75*gap(x,z))},
costa:(x,z)=>{const r=Math.hypot(x,z);if(x>44){let h=-ss(44,125,x)*8;/* isole: pezzi dello stesso rilievo che emergono dal mare */for(const[a,b,s,p,q,k]of[[1180,-1000,600,1010,-700,.95],[1720,-120,560,-1230,330,.9],[1150,950,560,120,1560,.9]]){const d=Math.hypot(x-a,(z-b)*1.25)/s;if(d<1.4)h=Math.max(h,Math.max(-8,20+k*TM(x-a+p,z-b+q)-(330*ss(.15,1.15,d)+110*d)))}return h}
 return r<240?0:ss(240,800,r)*ss(40,-260,x)*(10+.52*Math.max(0,TM(x,z)))},
deserto:null};
let F={n:0,h:null};const hT={value:null},shT={value:null};
function field(id,S,extra){const f=COMP[id]||extra,n=id==='monti'||id==='costa'?1024:512,A=new Float32Array(n*n),c=2*E/(n-1);for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k++)A[k]=f(-E+i*c,-E+j*c);
 /* quota sotto la quale un punto è in ombra delle montagne */
 const m=512,q=2*E/(m-1),B=new Float32Array(m*m),hx=Math.abs(S.x)>=Math.abs(S.z),sx=Math.sign(S.x)||1,sz=Math.sign(S.z)||1,L=Math.hypot(S.x,S.z)||1e-4,D=hx?q*L/Math.abs(S.x):q*L/Math.abs(S.z),dr=D*S.y/L,of=hx?S.z/Math.abs(S.x):S.x/Math.abs(S.z);
 const lo=new Float32Array(m*m);for(let j=0;j<m;j++)for(let i=0;i<m;i++)lo[j*m+i]=samp(A,n,-E+i*q,-E+j*q);
 for(let a=0;a<m;a++){const u=(hx?sx:sz)>0?m-1-a:a;for(let b=0;b<m;b++){let v=-1e3;if(a){const w=b+of,w0=Math.floor(w),g=w-w0,pu=u+(hx?sx:sz);if(w0>=0&&w0<m-1){const G=(X,b2)=>hx?X[b2*m+pu]:X[pu*m+b2];v=Math.max(G(B,w0)*(1-g)+G(B,w0+1)*g,G(lo,w0)*(1-g)+G(lo,w0+1)*g)-dr}}if(hx)B[b*m+u]=v;else B[u*m+b]=v}}
 const H=new Uint16Array(n*n*4),fl=Terra.f;for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k++){const x0=A[j*n+Math.max(i-1,0)],x1=A[j*n+Math.min(i+1,n-1)],z0=A[Math.max(j-1,0)*n+i],z1=A[Math.min(j+1,n-1)*n+i],nx=(x0-x1)/(2*c),nz=(z0-z1)/(2*c),l=1/Math.sqrt(nx*nx+1+nz*nz);H[k*4]=half(A[k]);H[k*4+1]=half(nx*l);H[k*4+2]=half(nz*l);H[k*4+3]=half((fl[(j*512/n|0)*512+(i*512/n|0)]&15)/15)}
 const sh=new Uint16Array(m*m);for(let i=0;i<m*m;i++)sh[i]=half(B[i]);
 hT.value?.dispose();shT.value?.dispose();hT.value=dtex(H,n,n,T.RGBAFormat,HF,{mip:1,an:4});shT.value=dtex(sh,m,m,T.RedFormat,HF);F={n,h:A,s:B};return(x,z)=>samp(A,n,x,z)}

/* ---- ombre fisse: tutta la zona di volo vista dal sole, disegnata una volta per mappa ---- */
const STAT={sM:{value:null},sX:{value:new T.Matrix4()},sOn:{value:0}},SHF=`uniform sampler2D sM;uniform mat4 sX;uniform float sOn;uniform vec3 S;
float stSh(vec3 w,vec3 S){if(sOn<.5)return 1.;vec3 c=(sX*vec4(w+vec3(0.,.05,0.)+S*.16,1.)).xyz;vec2 e=min(c.xy,1.-c.xy);if(min(e.x,e.y)<.002||c.z>1.)return 1.;vec2 q=c.xy*4096.,f=fract(q),b=(floor(q)+.5)/4096.;float h=1./4096.,z=c.z-.00007,v=0.;vec3 wx=vec3(1.-f.x,1.,f.x)*.5,wy=vec3(1.-f.y,1.,f.y)*.5;
 for(int j=0;j<3;j++)for(int i=0;i<3;i++)v+=wx[i]*wy[j]*step(z,textureLod(sM,b+vec2(i-1,j-1)*h,0.).r);
 float m=smoothstep(0.,.03,min(e.x,e.y));return mix(1.,v,m);}\n`;
const DIR='getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );';
const stShade=f=>f.replace('#include <common>','#include <common>\nvarying vec3 wQ;'+SHF).replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace(DIR,DIR+'directLight.color*=stSh(wQ,S);'));
const patch=m=>{if(!m.isMeshStandardMaterial||m.userData.own||m.userData.st||Object.prototype.hasOwnProperty.call(m,'onBeforeCompile'))return;m.userData.st=1;m.onBeforeCompile=s=>{Object.assign(s.uniforms,STAT,{S:suU.S});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wQ;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nwQ=(modelMatrix*q).xyz;}');s.fragmentShader=stShade(s.fragmentShader);if(m.userData.rm){s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aC,aM;varying vec3 vC;varying vec2 vR;').replace('#include <color_vertex>','vC=aC.rgb;vR=vec2(aC.a,aM.x);\n#ifdef USE_INSTANCING_COLOR\nvColor=vec3(1.);vC*=mix(vec3(1.),instanceColor,aM.y);\n#endif');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vC;varying vec2 vR;').replace('#include <color_fragment>','diffuseColor.rgb*=vC;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor*=vR.x;').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=vR.y;')}};m.customProgramCacheKey=()=>'fissa'+(m.userData.rm||'');m.needsUpdate=true};
let sRT=null;const plainD=new T.MeshDepthMaterial({side:T.DoubleSide}),oc=new T.OrthographicCamera(-1,1,1,-1,1,1400);
const bakeShadow=(sc,g,skip)=>{if(!sRT){sRT=new T.WebGLRenderTarget(4096,4096,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});sRT.depthTexture=new T.DepthTexture(4096,4096,T.UnsignedIntType);sRT.depthTexture.minFilter=sRT.depthTexture.magFilter=T.NearestFilter}
 const S=suU.S.value,c=V3(0,0,-45),R=195,v=R*Math.max(S.y,.05)+45;oc.left=-R;oc.right=R;oc.top=v;oc.bottom=-v*.75;oc.position.copy(c).addScaledVector(S,700);oc.lookAt(c);oc.updateProjectionMatrix();oc.updateMatrixWorld();
 const L=[],hid=[],p=V3();sc.traverse(o=>{if(!(o.isMesh||o.isSprite||o.isPoints)||!o.visible)return;o.getWorldPosition(p);if(!o.castShadow||o===skip||p.y>70){hid.push(o);o.visible=false}else{L.push([o,o.material]);o.material=o.customDepthMaterial||plainD}});
 const au=rn.shadowMap.enabled;rn.shadowMap.enabled=false;rn.setRenderTarget(sRT);rn.clear();rn.render(sc,oc);rn.setRenderTarget(null);rn.shadowMap.enabled=au;for(const[o,m]of L)o.material=m;for(const o of hid)o.visible=true;
 STAT.sM.value=sRT.depthTexture;STAT.sX.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(oc.projectionMatrix).multiply(oc.matrixWorldInverse);STAT.sOn.value=1};

/* ---- cielo: diffusione di Rayleigh e Mie ---- */
const ATM=`const vec3 bR=vec3(5.8e-6,13.5e-6,33.1e-6),bO=vec3(.65e-6,1.88e-6,.085e-6);const float bM=4.e-6,RP=6360e3,RA=6420e3;
vec2 rs(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c;if(h<0.)return vec2(-1.);h=sqrt(h);return vec2(-b-h,-b+h);}
vec3 opt(vec3 o,vec3 d,int n){float L=rs(o,d,RA).y/float(n);vec3 s=vec3(0.);for(int i=0;i<16;i++){if(i>=n)break;vec3 p=o+d*L*(float(i)+.5);float h=max(length(p)-RP,0.);s+=vec3(exp(-h/8e3),exp(-h/1200.),max(0.,1.-abs(h-25e3)/15e3))*L;}return s;}
vec3 atn(vec3 s){return exp(-(bR*s.x+bM*1.1*s.y+bO*s.z));}
vec3 atmo(vec3 d,vec3 S){vec3 o=vec3(0.,RP+60.,0.);d.y=max(d.y,.004);d=normalize(d);float L=rs(o,d,RA).y,m=dot(d,S),pr=.0597*(1.+m*m),g=.78,pm=.1194*((1.-g*g)*(1.+m*m))/((2.+g*g)*pow(1.+g*g-2.*g*m,1.5));vec3 a=vec3(0.),b=vec3(0.),ms=vec3(0.),s=vec3(0.);float t0=0.;
 for(int i=0;i<28;i++){float t1=L*pow(float(i+1)/28.,2.2),dt=t1-t0;vec3 p=o+d*(t0+dt*.5);t0=t1;float h=length(p)-RP,r=exp(-h/8e3)*dt,mi=exp(-h/1200.)*dt,oz=max(0.,1.-abs(h-25e3)/15e3)*dt;s+=vec3(r,mi,oz)*.5;vec3 q=opt(p,S,10),T=atn(s+q);s+=vec3(r,mi,oz)*.5;a+=T*r;b+=T*mi;ms+=atn(s+q*.35)*(r*bR+mi*bM);}
 return a*bR*pr+b*bM*pm+ms*.022;}`;
const suU={S:{value:V3(0,1,0)},su:{value:1},nt:{value:0},gd:{value:V3(.1,.13,.05)},tint:{value:V3(1,1,1)},cs:{value:0}};
const skyS=new T.Scene();skyS.add(new T.Mesh(new T.SphereGeometry(50,48,32),new T.ShaderMaterial({side:T.BackSide,toneMapped:false,uniforms:suU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'#define OCT 5\n'+NOISE+ATM+`varying vec3 d;uniform vec3 S,gd,tint;uniform float su,nt,cs;
void main(){vec3 v=normalize(d);float m=max(dot(v,S),0.);vec3 c=atmo(v,S)*su*tint;
 if(nt>.5){c+=vec3(.0035,.006,.015)*(1.2-.6*max(v.y,0.));vec2 q=floor(v.xz/(v.y+.35)*210.);float r=h2(q+3.7);c+=vec3(.9,.95,1.)*step(.9965,r)*(.25+1.2*fract(r*991.))*smoothstep(.03,.3,v.y);c+=vec3(1.,.97,.88)*smoothstep(.99965,.99975,m)*(1.6-.7*vn(v.xy*160.));}
 else{vec3 e=atn(opt(vec3(0.,RP+60.,0.),normalize(vec3(v.x,max(v.y,.004),v.z)),16));c+=e*tint*smoothstep(.99975,.99988,m)*34.;}
 if(cs>0.&&v.y>.015){vec2 p=v.xz/(v.y+.09);float k=smoothstep(.5,.72,fbm(p*1.7)*.62+fbm(p*.55+7.3)*.5);c=mix(c,c*.5+vec3(.45,.43,.42)*(nt>.5?.05:1.),k*.8*smoothstep(.015,.12,v.y));}
 if(v.y<0.){vec3 g=mix(c,gd*max(c.g,.002)*1.6,smoothstep(0.,-.16,v.y));c=g;}
 gl_FragColor=vec4(max(c,0.),1.);}`})));
/* gli stessi conti in JavaScript, per il colore del sole e dell'orizzonte */
const bR=[5.8e-6,13.5e-6,33.1e-6],bO=[.65e-6,1.88e-6,.085e-6],RP=6360e3;
const optJ=(o,d,n)=>{const b=o[1]*d[1]+o[0]*d[0]+o[2]*d[2],c=o[0]**2+o[1]**2+o[2]**2-6420e3**2,L=(-b+Math.sqrt(b*b-c))/n,s=[0,0,0];for(let i=0;i<n;i++){const t=L*(i+.5),h=Math.max(Math.hypot(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t)-RP,0);s[0]+=Math.exp(-h/8e3)*L;s[1]+=Math.exp(-h/1200)*L;s[2]+=Math.max(0,1-Math.abs(h-25e3)/15e3)*L}return s};
const sunCol=S=>{const s=optJ([0,RP+60,0],[S.x,S.y,S.z],40);return bR.map((b,i)=>Math.exp(-(b*s[0]+4.4e-6*s[1]+bO[i]*s[2])))};

/* ---- roccia: rumore ripetibile in una sola texture (rilievo, due pendenze, tono) ---- */
const rock=(()=>{const n=512,h=new Float32Array(n*n),per=(x,y,p,s)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const H=(a,b)=>{a=((a%p)+p)%p;b=((b%p)+p)%p;const q=Math.sin(a*127.1+b*311.7+s*74.7)*43758.5453;return q-Math.floor(q)};return(H(i,j)*(1-f)+H(i+1,j)*f)*(1-g)+(H(i,j+1)*(1-f)+H(i+1,j+1)*f)*g};
 const v=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){let r=0,a=.5,x=i/n,y=j/n,t=0;const wx=per(x*4,y*4,4,9)*.12,wy=per(x*4,y*4,4,5)*.12;for(let o=0;o<6;o++){const p=5<<o,k=1-Math.abs(2*per((x+wx)*p,(y+wy)*p,p,o)-1);r+=a*k*k;t+=a*per(x*p,y*p,p,o+20);a*=.55}h[j*n+i]=r;v[j*n+i]=t}
 const a=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,dx=h[j*n+(i+1)%n]-h[j*n+(i+n-1)%n],dy=h[(j+1)%n*n+i]-h[(j+n-1)%n*n+i];a.set([h[k]*200,128+dx*420,128+dy*420,cl(v[k]*235,0,255)],k*4)}return dtex(a,n,n,T.RGBAFormat,T.UnsignedByteType,{mip:1,rep:1,an:4})})();
const TU={hT,shT,rk:{value:rock},tt:{value:0},S:suU.S,wl:{value:-99},cs:{value:1},st:{value:0}};
const TERR=`varying vec3 wP,vN;uniform sampler2D hT,shT,rk;uniform float tt,wl,cs,st;const float EX=${E}.;
vec2 huv(vec2 p,float n){return ((p+EX)/(2.*EX)*(n-1.)+.5)/n;}
float tsh(vec3 p){return smoothstep(-5.,5.,p.y-texture2D(shT,huv(p.xz,512.)).r);}
vec3 PX,PY;
vec4 tri(vec3 p,vec3 w,float s,out vec3 dn){vec3 X=PX*s,Y=PY*s;vec4 a=vec4(.5),b=a,c=a;if(w.x>.02)a=texture2DGradEXT(rk,p.zy*s,X.zy,Y.zy);if(w.y>.02)b=texture2DGradEXT(rk,p.xz*s,X.xz,Y.xz);if(w.z>.02)c=texture2DGradEXT(rk,p.xy*s,X.xy,Y.xy);vec2 A=a.gb-.502,B=b.gb-.502,Q=c.gb-.502;dn=vec3(0.,A.y,A.x)*w.x+vec3(B.x,0.,B.y)*w.y+vec3(Q.x,Q.y,0.)*w.z;return a*w.x+b*w.y+c*w.z;}\n`;
/* mp: 0 campo, 1 costa, 2 monti, 3 deserto. GC: colore del suolo vicino */
function terrMat(gT,mp,GC,n,low){const m=new T.MeshStandardMaterial({map:gT,roughness:1,envMapIntensity:.8});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,TU,STAT);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP,vN;').replace('#include <begin_vertex>','#include <begin_vertex>\nwP=position;vN=normal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n#define OCT 4\n'+NOISE+TERR+SHF).replace('#include <map_fragment>',`vec2 q=wP.xz;float R=length(q);vec3 a=mapTexelToLinear(texture2D(map,q*.42)).rgb,b=mapTexelToLinear(texture2D(map,q*.067+.3)).rgb;float n=texture2D(rk,q*.0088).a*.98,n2=texture2D(rk,q*.021+.3).a*.94;PX=dFdx(wP);PY=dFdy(wP);
 float mw=(1.-smoothstep(13.6,14.4,abs(q.x)))*smoothstep(-108.,-107.,q.y)*(1.-smoothstep(11.,12.,q.y));
 vec4 ht=texture2D(hT,huv(q,${n}.));vec3 mN=normalize(vec3(ht.y,sqrt(max(1.-ht.y*ht.y-ht.z*ht.z,.02)),ht.z));float dpz=ht.w,rgh=1.,cam=length(vViewPosition);`+GC+`
 vec3 N=mN;float sl=mN.y,al=wP.y;
 /* roccia: tre scale su tre piani, strati che seguono la quota */
 vec3 w=pow(abs(mN),vec3(4.));w/=w.x+w.y+w.z;vec3 d1=vec3(0.),d2=d1,d3=d1;vec4 kr1=vec4(.45,.5,.5,.5),kr2=kr1,kr3=kr1;bool rok=sl<.965||al>90.||al-wl<1.;if(rok){kr1=tri(wP,w,.0061,d1);kr2=tri(wP+13.,w,.031,d2);${low?'':'if(cam<380.)kr3=tri(wP,w,.23,d3);'}}float nf=exp(-cam*.012);
 float bed=wP.y+42.*(kr1.a-.5)+13.*(kr2.a-.5)+.11*q.x+.06*q.y,sy=bed*${mp===3?'.16':'.075'},ly=vn(vec2(sy,3.)),lz=vn(vec2(sy*4.3,8.)),led=fract(sy*1.7+lz*.4);
 vec3 rc=${mp===3?'mix(vec3(.40,.155,.075),vec3(.64,.33,.17),ly);rc=mix(rc,vec3(.7,.5,.35),smoothstep(.62,.8,lz)*.75);':'mix(vec3(.085,.082,.088),vec3(.215,.195,.175),ly);rc=mix(rc,vec3(.29,.235,.18),smoothstep(.62,.82,lz)*.55);'};
 ;
 rc*=(.3+.85*kr1.a+.45*kr2.r)*(.55+.8*kr2.a)*mix(1.,.62+.62*kr3.r,.35+.65*nf)*(1.-.3*smoothstep(.8,1.,led));
 float pr=.5+.5*(kr2.a-.5)+.3*(kr1.a-.5),gs=smoothstep(${mp===3?'.955,.9':'.845,.735'},sl+.16*(kr2.a-.5)+.07*(kr3.r-.4));
 ${mp===2?'gs=max(gs,smoothstep(250.,330.,al+70.*(kr1.a-.5)));':''}
 ${mp!==3?'vec3 scr=mix(vec3(.2,.185,.165),vec3(.29,.265,.22),kr3.a)*(.7+.5*kr2.a);g=mix(g,scr,smoothstep(.35,.8,dpz)*smoothstep(20.,90.,al)*.55*(1.-gs));':''}
 g=mix(g,rc,gs);rgh=mix(.98,.8-.22*kr2.r,gs);N=normalize(mN+(d1*.85+d2*.8)*gs*1.5+d3*(gs*.75+.12)*nf*1.1+vec3(0.,(.5-led)*.35*gs*smoothstep(.95,.7,sl),0.));
 ${mp===2?`float sn=smoothstep(215.,300.,al+60.*(kr1.a-.5)+26.*(kr2.a-.5)+30.*mN.z)*smoothstep(.6,.74,sl+.07*(kr2.r-.45)+.05*(kr3.r-.4));vec3 snc=vec3(.80,.85,.93)*(.93+.1*kr3.a);g=mix(g,snc,sn);rgh=mix(rgh,.55+.25*kr3.a,sn);N=normalize(mix(N,normalize(mN+d2*.25+d3*.18*nf),sn*.9));`:''}
 /* pietra scura e bagnata al pelo dell'acqua */
 float wet=max(1.-smoothstep(.04,.36,al-wl),(1.-smoothstep(.3,1.6+1.6*kr2.a,al-wl))*smoothstep(.2,.6,gs))*step(-90.,wl);${mp===1?'wet*=smoothstep(300.,340.,q.x);':''}g*=1.-.66*wet;rgh=mix(rgh,.16+.12*kr3.r,wet);
 float cd=smoothstep(.5,.66,texture2D(rk,q*.00052+vec2(tt*.00074,tt*.0005)).a*.98);float tS=tsh(wP)*(1.-.5*cd*cs)*(R<300.?stSh(wP,S):1.);diffuseColor.rgb*=g;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=rgh;').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float fd=exp(-cam*.03);vec3 Q=N;if(${low?'false':'fd>.02&&gs<.5'}){vec2 gd=(texture2D(rk,q*.31).gb-.502)*.8+(texture2D(rk,q*1.27+.4).gb-.502)*.7+(texture2D(rk,q*3.9+.2).gb-.502)*.5;Q=normalize(Q-vec3(gd.x,0.,gd.y)*.62*fd);}normal=normalize((viewMatrix*vec4(Q,0.)).xyz);}`)
 .replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace('getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );','getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );directLight.color*=tS;'))};
 m.customProgramCacheKey=()=>'terr'+mp+n+!!low;return m}

/* ---- mare: 72 onde, ognuna alla velocità vera per la sua lunghezza (omega² = g·k) ---- */
const WN=36,LA=173,LB=29,waves=(L,l0,l1,seed,amp)=>{let s=seed;const r=()=>(s=s*16807%2147483647)/2147483647,o=[];for(let i=0;i<WN;i++){const l=l0*Math.pow(l1/l0,(i+r()*.8)/WN),a=.55+(r()+r()-1)*1.35,k=L/l;let x=Math.round(Math.cos(a)*k),z=Math.round(Math.sin(a)*k);if(!x&&!z)x=1;const len=L/Math.hypot(x,z);o.push(new T.Vector4(x,z,amp*Math.pow(len,.95)*(.6+.8*r()),r()*6.283))}return o};
const wA=waves(LA,5,62,11,.0044),wB=waves(LB,.42,6.5,29,.0033);
const wRT=()=>new T.WebGLRenderTarget(512,512,{type:HF,format:T.RGBAFormat,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,depthBuffer:false,anisotropy:8});
const rA=wRT(),rB=wRT();for(const r of[rA,rB])r.texture.anisotropy=8;
const fsS=new T.Scene(),fsC=new T.OrthographicCamera(-1,1,1,-1,0,1),fsQ=new T.Mesh(new T.PlaneGeometry(2,2));fsQ.frustumCulled=false;fsS.add(fsQ);
const fsM=(f,u,o={})=>new T.ShaderMaterial(Object.assign({depthTest:false,depthWrite:false,toneMapped:false,uniforms:u,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp sampler3D;varying vec2 u;'+f},o));
const pass=(m,to)=>{fsQ.material=m;rn.setRenderTarget(to);rn.render(fsS,fsC)};
const wM=fsM(`uniform vec4 w[${WN}];uniform float L,t;void main(){float h=0.,j=0.;vec2 d=vec2(0.);for(int i=0;i<${WN};i++){vec2 k=w[i].xy*6.2831853/L;float kl=length(k),a=dot(w[i].xy,u)*6.2831853-sqrt(9.81*kl)*t+w[i].w,s=sin(a),c=cos(a);h+=w[i].z*c;d-=w[i].z*k*s;j+=w[i].z*kl*c;}gl_FragColor=vec4(h,d,j);}`,{w:{value:wA},L:{value:LA},t:{value:0}});
const WK=14,SU={A:{value:rA.texture},B:{value:rB.texture},rf:{value:null},hasR:{value:0},rm:{value:new T.Matrix4()},hT,shT,cube:{value:cube.texture},S:suU.S,sc:{value:V3(1,1,1)},amb:{value:1},t:{value:0},amp:{value:1},hn:{value:1024},wk:{value:[...Array(WK)].map(()=>new T.Vector4(0,0,99,0))},wo:{value:0},fd:{value:0},fc:{value:V3()},c0:{value:V2(0,0)},sand:{value:V3(.5,.42,.28)}};
const seaG=(()=>{const n=220,g=new T.PlaneGeometry(2,2,n,n);g.rotateX(-Math.PI/2);const p=g.attributes.position,w=u=>Math.sign(u)*(Math.abs(u)*26+Math.pow(Math.abs(u),4)*4200);for(let i=0;i<p.count;i++)p.setXYZ(i,w(p.getX(i)),0,w(p.getZ(i)));return g})();
const seaM=new T.ShaderMaterial({transparent:true,depthWrite:true,uniforms:SU,vertexShader:`uniform sampler2D A,B,hT;uniform vec2 c0;uniform float amp,hn;varying vec3 w;varying float vz;void main(){vec3 p=position;p.xz+=c0;float d=length(p.xz-cameraPosition.xz),dp=${SEA.toFixed(2)}-textureLod(hT,((p.xz+${E}.)/${2*E}.*(hn-1.)+.5)/hn,0.).r;float k=amp*smoothstep(0.,5.,dp)*exp(-d*.0022);p.y=${SEA.toFixed(2)}+(textureLod(A,p.xz/${LA}.,0.).r+textureLod(B,p.xz/${LB}.,0.).r*exp(-d*.05))*k;w=p;vec4 m=viewMatrix*vec4(p,1.);vz=-m.z;gl_Position=projectionMatrix*m;}`,
fragmentShader:'#define OCT 3\n'+NOISE+`varying vec3 w;varying float vz;uniform sampler2D A,B,rf,hT,shT;uniform samplerCube cube;uniform mat4 rm;uniform vec3 S,sc,fc,sand;uniform float hasR,amb,t,amp,hn,wo,fd;uniform vec4 wk[${WK}];
void main(){vec2 p=w.xz;vec3 E=cameraPosition-w;float D=length(E);E/=D;float bed=texture2D(hT,((p+${E}.)/${2*E}.*(hn-1.)+.5)/hn).r,dp=max(${SEA.toFixed(2)}-bed,0.);if(abs(p.x)>${E-4}.||abs(p.y)>${E-4}.)dp=30.;
 vec4 a=texture2D(A,p/${LA}.),b=texture2D(B,p/${LB}.),b2=texture2D(B,(mat2(.8,.6,-.6,.8)*p)/${(LB*3.7).toFixed(1)}+.37);float sh=mix(.25,1.,smoothstep(0.,4.,dp));vec2 g=(a.yz+b.yz+b2.yz*.35)*amp*sh;float jac=(a.w+b.w)*amp*sh,hh=(a.x+b.x)*amp;
 /* scia dell'aereo a bassa quota */
 float wf=0.;if(wo>.5)for(int i=0;i<${WK-1};i++){vec4 q=wk[i],r=wk[i+1];if(q.w<=0.||r.w<=0.)continue;vec2 v=r.xy-q.xy;float l=dot(v,v);if(l>36.||l<.0001)continue;float k=clamp(dot(p-q.xy,v)/l,0.,1.);vec2 e=p-q.xy-v*k;float s=length(e),ag=mix(q.z,r.z,k),st=mix(q.w,r.w,k)*exp(-ag*.75),rr=.12+ag*.62;wf=max(wf,st*(exp(-pow((s-rr)/(.07+ag*.09),2.))+.75*exp(-s*s/(.03+ag*.05))));g+=e/(s+.01)*st*sin((s-rr)*14.)*exp(-abs(s-rr)*3.)*.5;}
 float rough=clamp(.035+D*.00022,.035,.3);vec3 n=normalize(vec3(-g.x,1.+D*.0009,-g.y));float nv=max(dot(n,E),.02),F=.02+.98*pow(1.-nv,5.);F=mix(F,min(F,.72),smoothstep(40.,900.,D));
 vec3 R=reflect(-E,n);R.y=abs(R.y)+.004;vec3 c=min(textureCubeLodEXT(cube,R,rough*9.).rgb,vec3(4.));
 if(hasR>.5){vec4 q=rm*vec4(w.x,${SEA.toFixed(2)},w.z,1.);vec2 uv=q.xy/q.w+n.xz*vec2(.09,.16)*(.35+min(D,60.)/60.)*vec2(1.,.8);vec4 m=texture2D(rf,clamp(uv,.002,.998));c=mix(c,min(m.rgb,vec3(4.)),m.a);}
 float lit=smoothstep(-5.,5.,w.y-texture2D(shT,((p+${E}.)/${2*E}.*511.+.5)/512.).r);vec3 L=sc*lit*max(S.y,.12)+textureCubeLodEXT(cube,vec3(0.,1.,0.),7.).rgb*1.3*amb;
 /* il blu e il turchese vengono dalla luce assorbita lungo la colonna d'acqua */
 float pl=dp*(1.+.8/max(E.y,.25));vec3 ab=exp(-pl*vec3(.42,.085,.075)),deep=vec3(.006,.052,.072),tq=vec3(.03,.27,.25),bc=mix(mix(deep,tq,exp(-dp*.32)),sand*(.8+.25*vn(p*3.+g*2.)),ab*exp(-dp*.12))*L*.62;
 bc+=vec3(.02,.2,.17)*sc*lit*pow(max(dot(-E,S),0.),3.)*max(hh+.05,0.)*1.6;
 c=mix(bc,c,F);vec3 H=normalize(S+E);float nh=max(dot(n,H),0.),al=rough*rough*2.+.0012,dd=nh*nh*(al-1.)+1.;c+=sc*lit*min(al/(3.1416*dd*dd)*F*.25/max(nv,.12),26.);
 /* schiuma: a riva, sulle creste, nella scia */
 float fn=fbm(p*1.6+g*1.5),f2=vn(p*5.3+t*.2),bw=dp*2.6-t*.55+3.*vn(p*.06),sr=smoothstep(.55,.85,fract(bw))*smoothstep(1.,.92,fract(bw))*smoothstep(1.,.1,dp)*smoothstep(.42,.66,fn)*.75+smoothstep(.16,.0,dp+.07*sin(t*.8+p.y*.2+2.*vn(p*.2)))*smoothstep(.3,.62,fn+.3*f2);
 float cr=smoothstep(.34,.8,jac+fn*.35-.12)*smoothstep(.36,.62,fn)*exp(-D*.0015);float fo=clamp(sr*.95+cr*.85+wf*(.55+.7*fn),0.,1.);c=mix(c,vec3(.86,.9,.92)*L*.72,fo);
 float al2=max(smoothstep(0.,.22,dp),fo);c=mix(fc,c,exp(-fd*fd*D*D));gl_FragColor=vec4(c,al2);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}`});
let sea=null,wT=0,wList=[];
function mkSea(){sea=new T.Mesh(seaG,seaM);sea.frustumCulled=false;sea.renderOrder=1;sea.userData.keep=1;return sea}
/* specchio: la scena vista da sotto il pelo dell'acqua, tagliata alla superficie */
const mc=new T.PerspectiveCamera(),bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);let rR=null;
function mirror(sc,cam,hide,w,h){if(!rR||rR.width!==w||rR.height!==h){rR?.dispose();rR=new T.WebGLRenderTarget(w,h,{type:HF,format:T.RGBAFormat,minFilter:T.LinearFilter})}
 const cp=cam.position,d=V3(0,0,-1).applyQuaternion(cam.quaternion),up=V3(0,1,0).applyQuaternion(cam.quaternion);mc.position.set(cp.x,2*SEA-cp.y,cp.z);mc.up.set(up.x,-up.y,up.z);mc.lookAt(mc.position.x+d.x,mc.position.y-d.y,mc.position.z+d.z);mc.far=cam.far;mc.projectionMatrix.copy(cam.projectionMatrix);mc.updateMatrixWorld();mc.matrixWorldInverse.copy(mc.matrixWorld).invert();
 SU.rm.value.copy(bias).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
 const pl=new T.Plane(V3(0,1,0),-(SEA-.06)).applyMatrix4(mc.matrixWorldInverse),P=mc.projectionMatrix,e=P.elements,c=new T.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant),q=new T.Vector4((Math.sign(c.x)+e[8])/e[0],(Math.sign(c.y)+e[9])/e[5],-1,(1+e[10])/e[14]);c.multiplyScalar(2/c.dot(q));e[2]=c.x;e[6]=c.y;e[10]=c.z+1;e[14]=c.w;
 const v=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);const au=rn.shadowMap.autoUpdate;rn.shadowMap.autoUpdate=false;rn.setRenderTarget(rR);rn.clear();rn.render(sc,mc);rn.shadowMap.autoUpdate=au;hide.forEach((o,i)=>o.visible=v[i]);SU.rf.value=rR.texture;SU.hasR.value=1}
function seaTick(t,p,V,low,dt){wM.uniforms.t.value=t%7200;wM.uniforms.w.value=wA;wM.uniforms.L.value=LA;pass(wM,rA);wM.uniforms.w.value=wB;wM.uniforms.L.value=LB;pass(wM,rB);SU.t.value=t;
 for(const w of wList)w.z+=dt;if(dt>0&&low>0&&V>4){const l=wList[0];if(!l||Math.hypot(l.x-p[0],l.y-p[2])>1.1)wList.unshift(new T.Vector4(p[0],p[2],0,low));else{l.x=p[0]*.5+l.x*.5;l.y=p[2]*.5+l.y*.5}}else if(wList[0]?.w>0&&wList[0].z>.25)wList.unshift(new T.Vector4(0,0,0,0));
 wList=wList.filter(w=>w.z<6).slice(0,WK);SU.wo.value=wList.length>1?1:0;for(let i=0;i<WK;i++)SU.wk.value[i].copy(wList[i]||new T.Vector4(0,0,9,0))}

/* ---- aria e nuvole, a passi lungo ogni raggio ---- */
/* il rumore si decomprime in parallelo: può arrivare dopo questo punto (in Safari quasi sempre), quindi si carica quando è pronto */
const n3=new T.DataTexture3D(null,64,64,64);Terra.ready.then(()=>{n3.image.data=Terra.n;n3.needsUpdate=true}).catch(()=>{});n3.format=T.RGFormat;n3.type=T.UnsignedByteType;n3.internalFormat='RG8';n3.minFilter=n3.magFilter=T.LinearFilter;n3.wrapS=n3.wrapT=n3.wrapR=T.RepeatWrapping;n3.unpackAlignment=1;
const NC=6,NT=12,CLD=[[-15,20,-60,12],[17,25,-94,14],[-42,23,-30,11],[36,28,-48,10],[-7,31,-138,16],[-68,29,-96,15]],AU={d:{value:null},n3:{value:n3},iv:{value:new T.Matrix4()},ro:{value:V3()},S:suU.S,sc:{value:V3(1,1,1)},cube:{value:cube.texture},shT,t:{value:0},fr:{value:0},far:{value:4200},sg:{value:.0003},hf:{value:.001},amb:{value:.35},cv:{value:.5},st:{value:0},cl:{value:CLD.map(c=>new T.Vector4(...c))},tr:{value:[...Array(NT)].map(()=>new T.Vector4(0,0,0,-1))},to:{value:0},wd:{value:1}};
const DK=`/* nuvole singole sulla rotta, con il varco lasciato dall'aereo */
float dK(vec3 p,vec4 c,bool f){vec3 e=(p-c.xyz)/(c.w*vec3(1.,.5,.8));float r=dot(e,e);if(r>1.)return 0.;vec3 q=p+vec3(t*.12,t*.03,0.);float b=textureLod(n3,q*.034,0.).r,s=b*1.02-.2-r*.72-max(-e.y-.35,0.)*.6;if(f&&s>-.05)s-=textureLod(n3,q*.13,0.).g*.27;if(to>.5&&s>0.){float h=0.;for(int i=0;i<${NT-1};i++){vec4 a=tr[i],z=tr[i+1];if(a.w<0.||z.w<0.)continue;vec3 v=z.xyz-a.xyz;float l=dot(v,v);if(l>90.||l<1e-4)continue;float k=clamp(dot(p-a.xyz,v)/l,0.,1.),ag=mix(a.w,z.w,k);vec3 o=p-a.xyz-v*k;float R=.75+ag*.5+.5*b;h=max(h,smoothstep(R*1.25,R*.6,length(o))*(1.-smoothstep(3.,8.,ag)));}s-=h*1.2;}return clamp(s*3.,0.,1.);}`;
const mkAir=(NA,NL,NK,NS)=>fsM(`uniform sampler2D d,shT;uniform highp sampler3D n3;uniform mat4 iv;uniform vec3 ro,S,sc;uniform samplerCube cube;uniform float t,fr,far,sg,hf,amb,cv,st,to,wd;uniform vec4 cl[${NC}],tr[${NT}];
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float sun(vec3 p){return smoothstep(-7.,7.,p.y-textureLod(shT,((p.xz+${E}.)/${2*E}.*511.+.5)/512.,0.).r);}
float hg(float c,float g){float q=1.+g*g-2.*g*c;return .0796*(1.-g*g)/(q*sqrt(q));}
/* strato rotto sopra le cime */
float dL(vec3 p,bool f){float y=(p.y-590.)/190.;if(y<0.||y>1.)return 0.;vec3 q=p+vec3(t*3.,0.,t*1.6);float c=textureLod(n3,vec3(q.xz*.000115,.31),0.).r*.62+textureLod(n3,vec3(q.xz*.00041,.77),0.).r*.38;c=smoothstep(cv,cv+.2,c);if(c<=0.)return 0.;float b=textureLod(n3,q*vec3(.00125,.0021,.00125),0.).r,pf=smoothstep(0.,.14,y)*smoothstep(1.,.45,y),s=b*pf-(1.-c*.62);if(f&&s>-.05){s-=textureLod(n3,q*.0065,0.).g*.3*(1.-s);}return clamp(s*3.2,0.,1.);}
${DK}void main(){float z=texture2D(d,u).r;vec4 h=iv*vec4(u*2.-1.,z*2.-1.,1.);h.xyz/=h.w;vec3 v=h.xyz-ro;float D=length(v);vec3 rd=v/D;bool sky=z>.999999;float J=fract(ign(gl_FragCoord.xy)+fr*.618034);
 vec3 sk=textureCubeLodEXT(cube,vec3(rd.x,max(rd.y,.012),rd.z),4.).rgb;sk=min(sk,vec3(2.2));float m=dot(rd,S),am=mix(amb,amb*.45,pow(max(m,0.),4.));
 /* aria: luce diffusa e ombra dei monti a ogni passo */
 float M=min(sky?3600.:D,3600.),tau=0.,t0=0.;vec3 L=vec3(0.),lost=vec3(0.);float TC=1.;
 for(int i=0;i<${NA};i++){float a=(float(i)+1.)/${NA}.,t1=M*a*a,s=t1-t0;vec3 p=ro+rd*(t0+s*J);t0=t1;float y=max(p.y,-.5),k=sg*exp(-y/620.)+hf*exp(-y/15.),dt=exp(-tau)*(1.-exp(-k*s));tau+=k*s;float q=am+(1.-am)*sun(p);L+=dt*sk*q;lost+=dt*sk*(1.-q);}
 float Ta=exp(-tau);if(sky){L=vec3(0.)-lost*.85;Ta=1.;}
 vec3 C=vec3(0.);float tc=M,ph=mix(hg(m,.8)*.75+hg(m,-.2)*.45,.0796,.42)*12.566,ph2=1.;vec3 up=textureCubeLodEXT(cube,vec3(0.,1.,0.),6.).rgb,hz=textureCubeLodEXT(cube,normalize(vec3(-S.x,.12,-S.z)),6.).rgb;float J2=fract(J*7.13+.37);
 float lim=sky?1e5:D;
 for(int j=0;j<${NC};j++){vec4 c=cl[j];if(c.w<=0.)continue;vec3 e=vec3(1.,.5,.8)*c.w,o=(ro-c.xyz)/e,w=rd/e;float A=dot(w,w),B=dot(o,w),G=dot(o,o)-1.,H=B*B-A*G;if(H<=0.)continue;H=sqrt(H);float a=max((-B-H)/A,0.),b=min((-B+H)/A,lim);if(b<=a)continue;float s=(b-a)/${NK}.,x=a+s*J;for(int i=0;i<${NK};i++){vec3 p=ro+rd*x;float r=dK(p,c,true);if(r>.003){float q=0.;for(int k=1;k<=${NS};k++)q+=dK(p+S*float(k*k)*.42,c,false)*float(k)*.62;float be=exp(-q*1.05)*.8+exp(-q*.25)*.2,pw=1.-.55*exp(-r*s*5.);float y=clamp((p.y-c.y)/c.w+.5,0.,1.);vec3 l=sc*be*ph*pw*.5+mix(hz*.55,up*1.15,y)*.62;float dt=1.-exp(-r*s*.95);C+=TC*dt*l;if(TC>.5)tc=min(tc,x);TC*=1.-dt;}x+=s;if(TC<.02)break;}if(TC<.02)break;}
 float T1=TC;if(rd.y>.012&&TC>.02){float a=(590.-ro.y)/rd.y,b=min((780.-ro.y)/rd.y,lim);if(a>0.&&b>a&&a<9000.){b=min(b,a+2600.);float s=(b-a)/${NL}.,x=a+s*J2;vec3 K=vec3(0.);float TL=1.;for(int i=0;i<${NL};i++){vec3 p=ro+rd*x;float r=dL(p,true);if(r>.003){float q=0.;for(int k=1;k<=${NS};k++)q+=dL(p+S*float(k*k)*9.,false)*float(k)*11.;float be=exp(-q*.05)*.8+exp(-q*.011)*.2,y=(p.y-590.)/190.,pw=1.-.5*exp(-r*s*.06);vec3 l=sc*be*ph*pw*.5+mix(hz*.5,up*1.2,y)*.62;float dt=1.-exp(-r*s*.034);K+=TL*dt*l;TL*=1.-dt;}x+=s;if(TL<.03)break;}
  float hzT=exp(-a*.00019)*smoothstep(.012,.06,rd.y);K=mix(sk*(1.-TL),K,hzT);C+=TC*K;TC*=TL;}}
 /* l'aria dietro la nuvola è coperta, quella davanti no */
 float bh=clamp(1.-tc/max(M,1.),0.,1.);vec3 A=L*mix(1.,T1,bh);gl_FragColor=vec4(C+A,Ta*TC);}`,AU);
let airM=null,airQ=-1;const setAir=q=>{if(q===airQ)return;airQ=q;airM?.dispose();airM=q>1?mkAir(18,22,14,3):q?mkAir(12,14,10,2):mkAir(8,11,10,2)};
const tM=fsM(`uniform sampler2D c,h,d;uniform mat4 iv,pv;uniform vec3 ro;uniform vec2 px;uniform float k;void main(){vec4 a=texture2D(c,u),lo=a,hi=a,s=a;for(int i=0;i<8;i++){float g=float(i)*.7854;vec4 b=texture2D(c,u+vec2(cos(g),sin(g))*px*1.4);lo=min(lo,b);hi=max(hi,b);s+=b;}s/=9.;vec4 q=iv*vec4(u*2.-1.,min(texture2D(d,u).r,.99999)*2.-1.,1.);vec4 p=pv*vec4(q.xyz/q.w,1.);vec2 w=p.xy/p.w*.5+.5;if(p.w<=0.||w.x<0.||w.y<0.||w.x>1.||w.y>1.||k<.01){gl_FragColor=s;return;}vec4 e=(hi-lo)*.35;gl_FragColor=mix(s,clamp(texture2D(h,w),lo-e,hi+e),k);}`,{c:{value:null},h:{value:null},d:{value:null},iv:AU.iv,pv:{value:new T.Matrix4()},ro:AU.ro,px:{value:V2()},k:{value:0}});
/* unisce scena e aria rispettando i bordi. L'aria è calcolata a bassa risoluzione: per gli oggetti piccoli e vicini (aerei, uccelli)
   quei punti contengono la nuvola che sta dietro, quindi per loro si ricalcola quanta nuvola c'è davvero davanti */
const OB=[...Array(5)].map(()=>new T.Vector4()),cM=fsM(`uniform sampler2D m,a,d;uniform vec2 px;uniform highp sampler3D n3;uniform samplerCube cube;uniform mat4 iv;uniform vec3 ro;uniform float t,sg,hf,amb,to;uniform vec4 cl[${NC}],tr[${NT}],ob[5];float ln(float z){return 1./max(1.-z,1e-6);}
${DK}
void main(){vec3 c=max(texture2D(m,u).rgb,0.);if(!(c.r+c.g+c.b<1e4))c=vec3(0.);float zr=texture2D(d,u).r,z=ln(zr),near=1e9;vec2 q=u/px-.5,f=fract(q),b=(floor(q)+.5)*px;vec4 s=vec4(0.);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(mod(float(i),2.),floor(float(i)/2.)),p=b+o*px;float e=ln(texture2D(d,p).r),r=abs(e-z)/max(z,e),g=(o.x>.5?f.x:1.-f.x)*(o.y>.5?f.y:1.-f.y)/(.02+r)+1e-5;near=min(near,r);s+=texture2D(a,p)*g;w+=g;}s/=w;
 if(zr<.999999){vec4 h=iv*vec4(u*2.-1.,zr*2.-1.,1.);vec3 v=h.xyz/h.w,rd=v-ro;float D=length(rd),k=near>.12?1.:0.;rd/=D;for(int i=0;i<5;i++)if(ob[i].w>0.&&distance(v,ob[i].xyz)<ob[i].w)k=1.;k*=smoothstep(620.,480.,D);
  if(k>0.){float TC=1.;for(int j=0;j<${NC};j++){vec4 e=cl[j];if(e.w<=0.)continue;vec3 l=vec3(1.,.5,.8)*e.w,o=(ro-e.xyz)/l,g=rd/l;float A=dot(g,g),B=dot(o,g),H=B*B-A*(dot(o,o)-1.);if(H<=0.)continue;H=sqrt(H);float x0=max((-B-H)/A,0.),x1=min((-B+H)/A,D);if(x1<=x0)continue;float st=(x1-x0)/6.,x=x0+st*.5,sm=0.;for(int i=0;i<6;i++){sm+=dK(ro+rd*x,e,true);x+=st;}TC*=exp(-sm*st*.95);}
   float y=max((ro.y+v.y)*.5,0.),Ta=exp(-(sg*exp(-y/620.)+hf*exp(-y/15.))*D);vec3 sk=min(textureCubeLodEXT(cube,vec3(rd.x,max(rd.y,.012),rd.z),4.).rgb,vec3(2.2));s=mix(s,vec4(s.rgb/max(1.-s.a,.03)*(1.-TC)+sk*amb*(1.-Ta)*TC,Ta*TC),k);}}
 gl_FragColor=vec4(max(c*s.a+s.rgb,0.),1.);}`,{m:{value:null},a:{value:null},d:{value:null},px:{value:V2()},n3:AU.n3,cube:AU.cube,iv:AU.iv,ro:AU.ro,t:AU.t,sg:AU.sg,hf:AU.hf,amb:AU.amb,to:AU.to,cl:AU.cl,tr:AU.tr,ob:{value:OB}});
/* velocità di ogni punto sullo schermo: la telecamera per il mondo, il suo moto per ogni aereo */
const NO=5,vM=fsM(`uniform sampler2D d;uniform mat4 iv,pv,om[${NO}];uniform vec4 os[${NO}];uniform float k;uniform vec2 mx;void main(){vec4 q=iv*vec4(u*2.-1.,min(texture2D(d,u).r,.99999)*2.-1.,1.);vec3 w=q.xyz/q.w;for(int i=0;i<${NO};i++)if(os[i].w>0.&&distance(w,os[i].xyz)<os[i].w){w=(om[i]*vec4(w,1.)).xyz;break;}vec4 p=pv*vec4(w,1.);vec2 v=p.w>0.?(u-(p.xy/p.w*.5+.5))*k:vec2(0.);float l=length(v*mx);gl_FragColor=vec4(l>1.?v/l:v,0.,1.);}`,{d:{value:null},iv:AU.iv,pv:tM.uniforms.pv,om:{value:[...Array(NO)].map(()=>new T.Matrix4())},os:{value:[...Array(NO)].map(()=>new T.Vector4())},k:{value:.5},mx:{value:V2(40,40)}});
const bM_=fsM(`uniform sampler2D m,v;uniform vec2 px;float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}void main(){vec2 s=texture2D(v,u).rg;if(dot(s/px,s/px)<.6){gl_FragColor=texture2D(m,u);return;}float j=ign(gl_FragCoord.xy)-.5;vec3 c=vec3(0.);for(int i=0;i<9;i++)c+=min(texture2D(m,u+s*((float(i)+j)/8.-.5)).rgb,vec3(20.));gl_FragColor=vec4(c/9.,1.);}`,{m:{value:null},v:{value:null},px:{value:V2()}});
const acM=fsM('uniform sampler2D m;uniform float k;void main(){vec3 c=texture2D(m,u).rgb;if(!(c.r+c.g+c.b<1e4))c=vec3(0.);gl_FragColor=vec4(c*k,1.);}',{m:{value:null},k:{value:.25}},{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,transparent:true});

/* varco nelle nuvole */
let tl=[];function hole(p,dt,on){for(const q of tl)q.w+=dt;const ins=on&&CLD.some(c=>((p[0]-c[0])/c[3])**2+((p[1]-c[1])/(c[3]*.5))**2+((p[2]-c[2])/(c[3]*.8))**2<1.7),l=tl[0];if(ins&&dt>0){if(!l||l.w<0||Math.hypot(l.x-p[0],l.y-p[1],l.z-p[2])>2.6)tl.unshift(new T.Vector4(...p,0));}
 else if(l&&l.w>1.5&&!l.end){tl.unshift(Object.assign(new T.Vector4(0,-999,0,0),{end:1}))}
 tl=tl.filter(q=>q.w<8).slice(0,NT-1);AU.to.value=tl.length?1:0;AU.tr.value[0].set(...p,ins?0:-1);for(let i=1;i<NT;i++){const q=tl[i-1];if(q&&!q.end)AU.tr.value[i].copy(q);else AU.tr.value[i].set(0,-999,0,-1)}}

/* ---- cronometro: ogni tanto un solo effetto viene ripetuto 8 volte e misurato fino alla fine del lavoro della scheda video.
 I contatori hardware non vanno bene: sulle GPU Apple i passaggi si sovrappongono e i tempi si sommano più volte. */
const gl=rn.getContext(),ms={},px1=new Uint8Array(4),one=new T.WebGLRenderTarget(1,1,{depthBuffer:false}),oneM=fsM('uniform sampler2D m;void main(){gl_FragColor=texture2D(m,vec2(.5,.4))+texture2D(m,vec2(.2,.7));}',{m:{value:null}});let prof=false,turn=0,seen=[],pick='';
/* legge un punto del risultato: così il passaggio deve finire davvero e non può essere scartato */
const fin=t=>{if(t){oneM.uniforms.m.value=t.texture;pass(oneM,one)}else rn.setRenderTarget(null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px1)};
const time=(n,f)=>{if(!prof)return f();if(!seen.includes(n))seen.push(n);if(n!==pick)return f();pick='';f();const t=rn.getRenderTarget(),N=8,ac=rn.autoClear;fin(t);let a=performance.now();for(let i=0;i<N;i++)fin(t);const b=performance.now()-a;a=performance.now();for(let i=0;i<N;i++){rn.autoClear=ac;f();fin(t)}const v=Math.max(0,(performance.now()-a-b)/N);rn.autoClear=ac;rn.setRenderTarget(t);ms[n]=ms[n]===undefined?v:ms[n]*.7+v*.3};
const tick=()=>{if(prof&&++turn%6===0)pick=seen[turn/6%Math.max(seen.length,1)|0]||''};
return{STAT,SHF,stShade,patch,bakeShadow,shaded:(x,y,z)=>y<samp(F.s,512,x,z),glow,soft,shade,field,suU,skyS,sunCol,TU,terrMat,SU,mkSea,mirror,seaTick,get sea(){return sea},AU,setAir,get airM(){return airM},tM,cM,vM,bM:bM_,acM,fsM,pass,hole,time,ms,SEA,CLD,OB,azzera(){seen=[];for(const k in ms)delete ms[k]},resetTrail(){tl=[];wList=[]},set prof(v){if(v===prof)return;prof=v;seen=[];for(const k in ms)delete ms[k]},get prof(){return prof},tick}}
