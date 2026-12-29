/* Abitacolo 3D: cruscotto con strumenti veri, vetri e cornici, uno per ogni aereo.
   È attaccato alla telecamera (un metro vero = .3) e sta nella fascia di profondità più vicina, così ali e muso non lo bucano mai. */
function Cockpit(T,C,V3,cl,gl,inn){
const near=()=>{if(inn())gl.depthRange(0,.002)},far=()=>{if(inn())gl.depthRange(.0021,1)};
/* e occhio nel modello [x, su, dietro]; h cofano, p cruscotto, s bordi; t tinta del vetro; f tipo di cornice; hw mezza larghezza */
const K={
f22:{e:[0,.066,-.2],h:0x23282c,p:0x1b2024,s:0x3a4147,t:[.93,.80,.55],top:-.225,hw:.45,bz:0x3a4147},
tr:{e:[0,.078,-.115],h:0x2b2420,p:0x4a3423,s:0xd9d4c8,t:[.95,.97,.93],top:-.235,hw:.45,f:'tetto'},
cs:{e:[0,.082,-.108],h:0x26282b,p:0x34383d,s:0xd6d1c4,t:[.93,.97,.98],top:-.235,hw:.47,f:'tetto'},
cb:{e:[0,.078,-.1],h:0x1c1912,p:0x23211c,s:0xf0ae10,t:[.97,.96,.9],top:-.245,hw:.43,f:'tubi'},
ac:{e:[0,.104,-.02],h:0x101418,p:0x1b1f24,s:0xffc400,t:[.86,.93,.98],top:-.235,hw:.44,f:'arco'},
ex:{e:[0,.102,.045],h:0x14171a,p:0x22272b,s:0xf4f4f0,t:[.88,.94,.98],top:-.235,hw:.44,f:'bolla'},
mu:{e:[0,.094,.01],h:0x262b20,p:0x15181b,s:0x55653f,t:[.92,.96,.9],top:-.23,hw:.43,f:'caccia'},
al:{e:[0,.06,-.205],h:0x2a2d31,p:0x25292d,s:0xf2f2ee,t:[.90,.97,.95],top:-.255,hw:.40,f:'filo'},
av:{e:[0,.045,-.235],h:0x0d1a20,p:0x0e191e,s:0x12c2b4,t:[.62,.93,.90],top:-.24,hw:.42,f:'pod'}};
/* i materiali dell'abitacolo non ricevono le ombre del mondo; la fascia di profondità 0–.002 è solo loro (vedi scene.js) */
const zed=m=>{m.userData.own=1;return m};
const D=Dials,tr=k=>I18n.t(k);
function make(k,P){const q=K[k],g=new T.Group(),bag=[],keep=x=>{bag.push(x);return x},mat=(c,o={})=>keep(zed(new T.MeshStandardMaterial(Object.assign({color:C(c),roughness:.75,side:T.DoubleSide,envMapIntensity:.7},o))));
 const hood=mat(q.h,{roughness:.95}),pan=mat(q.p,{roughness:.62}),side=mat(q.s,{roughness:.5}),met=mat(q.bz||0x2a2e32,{metalness:.6,roughness:.4}),blk=mat(0x0c0e10,{roughness:.6});
 const A=(geo,m,x=0,y=0,z=0,par=g)=>{const e=new T.Mesh(keep(geo),m);e.position.set(x,y,z);e.frustumCulled=false;par.add(e);return e},tube=(L,r,m,n=26)=>A(new T.TubeGeometry(new T.CatmullRomCurve3(L.map(p=>V3(...p))),n,r,8),m);
 const cvT=(w,h,o={})=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=keep(new T.CanvasTexture(c));t.encoding=T.sRGBEncoding;t.anisotropy=8;if(o.nomip){t.generateMipmaps=false;t.minFilter=T.LinearFilter}return{c,t,x:c.getContext('2d')}};
 const top=q.top,hw=q.hw,ed=top-.13,F=hw/.45;
 /* cofano sopra gli strumenti e pannello */
 const pf=a=>{const s=new T.Shape();s.moveTo(-hw-a,-1.05);s.lineTo(-hw-a,ed);s.bezierCurveTo(-hw*1.0-a,top-.02+a,-hw*.92,top+a,-hw*.72,top+a);s.lineTo(hw*.72,top+a);s.bezierCurveTo(hw*.92,top+a,hw*1.0+a,top-.02+a,hw+a,ed);s.lineTo(hw+a,-1.05);return s};
 A(new T.ExtrudeGeometry(pf(.018),{depth:.42,bevelEnabled:true,bevelSize:.016,bevelThickness:.02,bevelSegments:3,curveSegments:20}),hood,0,0,-1.02);A(new T.ShapeGeometry(pf(-.012),24),pan,0,-.006,-.578);
 const lum=q.t[0]>.7?0xc9c9c9:0xb8c8c4,flat=(t,o={})=>keep(zed(new T.MeshBasicMaterial(Object.assign({map:t,color:lum},o))));
 /* quadranti */
 const N={},dirty=[],bez=(x,y,r)=>{A(new T.TorusGeometry(r*1.0,r*.09,8,36),met,x,y,-.571)};
 const ptr=(x,y,r,l,w,c,z)=>{const s=new T.Shape();s.moveTo(-w*r,-r*.22);s.lineTo(-w*r*.8,l*r*.8);s.lineTo(0,l*r);s.lineTo(w*r*.8,l*r*.8);s.lineTo(w*r,-r*.22);return A(new T.ShapeGeometry(s),keep(zed(new T.MeshBasicMaterial({color:C(c),side:T.DoubleSide}))),x,y,z)};
 const dial=(kind,x,y,r)=>{const t=cvT(256,256);const draw=()=>{D.face(t.x,256,kind,{sp:D.speeds(P),t:tr});t.t.needsUpdate=true};draw();dirty.push(draw);bez(x,y,r);A(new T.CircleGeometry(r,36),flat(t.t),x,y,-.572);if(kind==='alt')N.alt2=ptr(x,y,r,.45,.075,0xf3f1e6,-.5700);N[kind]=ptr(x,y,r,.78,.04,kind==='alt'?0xffffff:0xffb020,-.5690);A(new T.CircleGeometry(r*.09,14),blk,x,y,-.5680)};
 const r=.05*F,x1=-.305*F,x2=-.188*F,x3=-.071*F,y1=top-.066,y2=top-.066-.107*F;
 dial('spd',x1,y1,r);dial('alt',x3,y1,r);dial('thr',x1,y2,r);dial('vs',x3,y2,r);dial('bat',.305*F,y1,r*.86);
 {/* orizzonte */const b=cvT(256,512),m=cvT(256,256);D.ball(b.x,256);D.attRim(m.x,256);b.t.repeat.set(.8,.4);b.t.center.set(.5,.5);b.t.offset.set(0,0);N.ballT=b.t;bez(x2,y1,r);N.ball=A(new T.CircleGeometry(r*.74,36),flat(b.t),x2,y1,-.5722);A(new T.CircleGeometry(r,36),flat(m.t,{transparent:true}),x2,y1,-.5715);N.rp=ptr(x2,y1,r,.7,.001,0xff5a1f,-.5712);const s=new T.Shape();s.moveTo(0,r*.7);s.lineTo(-r*.09,r*.54);s.lineTo(r*.09,r*.54);N.rp.geometry=keep(new T.ShapeGeometry(s))}
 {/* bussola */const b=cvT(256,256),m=cvT(256,256),draw=()=>{D.rose(b.x,256,tr);b.t.needsUpdate=true};draw();dirty.push(draw);D.face(m.x,256,'spd',{sp:{vs:1,no:2,ne:3,max:4,step:2},t:()=>''});m.x.clearRect(0,0,256,256);m.x.save();m.x.translate(128,128);m.x.fillStyle='#ff5a1f';m.x.beginPath();m.x.moveTo(0,-88);m.x.lineTo(-10,-114);m.x.lineTo(10,-114);m.x.fill();m.x.strokeStyle='#ffb020';m.x.lineWidth=7;m.x.lineCap='round';m.x.beginPath();m.x.moveTo(0,-34);m.x.lineTo(0,34);m.x.moveTo(-30,0);m.x.lineTo(30,0);m.x.moveTo(-13,28);m.x.lineTo(13,28);m.x.stroke();m.x.restore();bez(x2,y2,r);N.rose=A(new T.CircleGeometry(r,36),flat(b.t),x2,y2,-.572);A(new T.CircleGeometry(r,36),flat(m.t,{transparent:true}),x2,y2,-.5700)}
 /* schermo: mappa in alto, messaggi sotto */
 const mw=.215*F,mh=.2*F,mx=.115*F,my=top-.12,mf=cvT(512,476,{nomip:1});mf.x.fillStyle='#081016';mf.x.fillRect(0,0,512,476);A(new T.BoxGeometry(mw+.022,mh+.022,.014),blk,mx,my,-.572);A(new T.PlaneGeometry(mw,mh),flat(mf.t),mx,my,-.5640);
 for(let i=0;i<5;i++)A(new T.BoxGeometry(.016*F,.007,.008),met,mx-mw*.36+i*mw*.18,my-mh/2-.022,-.566);
 /* spia di allarme, interruttori, manopole */
 const lamp=keep(zed(new T.MeshBasicMaterial({color:0x3a0c08})));A(new T.CylinderGeometry(.0115,.0115,.01,18),lamp,.305*F,y2+.022,-.568).rotation.x=Math.PI/2;for(let i=0;i<3;i++){A(new T.CylinderGeometry(.0042,.0042,.012,10),met,(.268+i*.037)*F,y2-.022,-.566).rotation.x=Math.PI/2;const t=A(new T.CylinderGeometry(.002,.003,.02,8),met,(.268+i*.037)*F,y2-.014,-.558);t.rotation.x=.9}
 /* fiancate con bordo imbottito */
 for(const s of[-1,1]){A(new T.BoxGeometry(.13,.8,1.25),pan,s*(hw+.055),ed-.42,-.02);tube([[s*hw,ed+.004,-.66],[s*(hw+.012),ed-.004,-.3],[s*(hw+.02),ed-.01,.5]],.026,q.f==='tetto'||k==='f22'?hood:side,12);tube([[s*(hw+.05),ed+.012,-.72],[s*(hw+.065),ed+.008,-.3],[s*(hw+.07),ed,.5]],.02,met,12)}
 /* cornici */
 const arch=(z,h,r2,m,w=hw+.03,dz=-.05)=>{const L=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI;L.push([Math.cos(a)*w,ed+Math.sin(a)*h,z+dz*Math.sin(a)])}tube(L,r2,m,40)};
 if(q.f==='tetto'||q.f==='tubi'){const tb=q.f==='tubi',m=side,r1=tb?.013:.019;for(const s of[-1,1]){tube([[s*(hw+.045),ed,-.7],[s*hw,.1,-.52],[s*(hw-.05),.36,-.36]],r1,m);tube([[s*(hw+.06),ed,.02],[s*(hw+.05),.36,-.02]],tb?.014:.024,m,4);if(tb)tube([[s*(hw-.05),.36,-.36],[0,.36,-.1]],.011,m,4)}A(new T.BoxGeometry(1.1,.06,.9),tb?mat(0xd8b45a,{roughness:.9}):side,0,.40,.08);tube([[-hw,.365,-.37],[hw,.365,-.37]],tb?.015:.024,m,4);if(!tb){A(new T.BoxGeometry(.2,.07,.05),blk,0,.32,-.42);/* bussola magnetica */A(new T.CylinderGeometry(.028,.028,.045,20),blk,0,.262,-.46).rotation.x=Math.PI/2;for(const s of[-1,1])A(new T.BoxGeometry(.24,.012,.1),mat(0x6d747a),s*.2,.345,-.40).rotation.x=.5}}
 if(q.f==='arco'){arch(-.44,.86,.013,met);for(const s of[-1,1])A(new T.BoxGeometry(.025,.05,.05),met,s*(hw+.03),ed+.03,-.44)}
 if(q.f==='bolla'){arch(.1,.8,.018,side);for(const s of[-1,1])tube([[s*(hw+.03),ed+.02,-.7],[s*(hw+.045),ed+.02,-.3],[s*(hw+.05),ed+.02,.3]],.014,side,10)}
 if(q.f==='caccia'){for(const s of[-1,1]){tube([[s*.21,top+.01,-.86],[s*.19,.2,-.62]],.013,side,4);tube([[s*(hw+.03),ed+.02,-.6],[s*.4,.1,-.56],[s*.19,.2,-.62]],.013,side,14)}tube([[-.19,.2,-.62],[.19,.2,-.62]],.013,side,4);arch(-.5,.62,.012,side,hw+.03,-.06);/* collimatore */A(new T.BoxGeometry(.09,.05,.08),blk,0,top+.03,-.74);A(new T.CylinderGeometry(.028,.03,.03,20),met,0,top+.066,-.74)}
 if(q.f==='filo'){tube([[0,ed+.15,-.98],[.004,ed+.25,-.93],[.02,ed+.32,-.84]],.0032,mat(0xe02a2a),12);A(new T.SphereGeometry(.012,10,8),blk,0,ed+.15,-.98)}
 if(q.f==='pod'){arch(-.5,.8,.014,side,hw+.05,0);for(const s of[-1,1])A(new T.BoxGeometry(.03,.02,.02),mat(0xff4d6d),s*.34,top+.006,-.63)}
 if(k==='f22'||k==='mu'){const m=keep(zed(new T.MeshBasicMaterial({color:k==='mu'?0xffe0a0:0x7dffb0,transparent:true,opacity:.045,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending})));A(new T.PlaneGeometry(.2,.17),m,0,top+.115,-.74).rotation.x=-.35;if(k==='f22')for(const s of[-1,1])tube([[s*.105,top-.01,-.68],[s*.105,top+.19,-.77]],.004,met,3)}
 /* mirino: solo quando le armi sono pronte */
 const sm=keep(zed(new T.MeshBasicMaterial({color:0xffd070,transparent:true,opacity:.85,depthWrite:false}))),sight=new T.Group();A(new T.RingGeometry(.021,.0235,40),sm,0,0,0,sight);A(new T.CircleGeometry(.0024,12),sm,0,0,0,sight);for(const a of[0,1,2,3]){const e=A(new T.PlaneGeometry(.0018,.009),sm,Math.sin(a*1.5708)*.028,Math.cos(a*1.5708)*.028,0,sight);e.rotation.z=a*1.5708}sight.position.set(0,0,-1.1);sight.visible=false;g.add(sight);
 g.scale.setScalar(.3);g.rotation.x=.065;g.traverse(e=>{if(e.isMesh){e.userData.keep=1;e.onBeforeRender=near;e.onAfterRender=far}});
 return{k,g,N,q,lamp,sight,sm,mf,bag,redraw(){for(const f of dirty)f()},v:{}}}
/* dati: gli stessi dei quadranti sullo schermo */
const ease=(c,k,v,a)=>c.v[k]=c.v[k]===undefined?v:c.v[k]+(v-c.v[k])*a,rad=Math.PI/180;
function tick(c,d,P,vib,dt){const N=c.N,a=Math.min(1,dt*10),sp=c.sp||(c.sp=D.speeds(P));
 N.spd.rotation.z=-D.ang.spd(ease(c,'spd',d.spd,a),sp)*rad;const al=ease(c,'alt',d.alt,a);N.alt.rotation.z=-D.ang.alt(al)*rad;N.alt2.rotation.z=-D.ang.alt2(al)*rad;N.vs.rotation.z=-D.ang.vs(ease(c,'vs',d.vs,Math.min(1,dt*5)))*rad;N.thr.rotation.z=-D.ang.thr(ease(c,'thr',d.thr,a))*rad;N.bat.rotation.z=-D.ang.bat(d.bat)*rad;
 N.ball.rotation.z=d.roll*rad;N.rp.rotation.z=d.roll*rad;N.ballT.offset.y=cl(d.pitch,-55,55)/260;N.rose.rotation.z=d.hdg*rad;
 const w=d.warn&&performance.now()%700<350;if(c.v.w!==w){c.v.w=w;c.lamp.color.setHex(w?0xff3018:0x3a0c08)}
 c.g.position.set((Math.random()-.5)*vib,(Math.random()-.5)*vib,(Math.random()-.5)*vib*.5)}
const free=c=>{c.g.parent?.remove(c.g);for(const b of c.bag)b.dispose()};
return{K,make,tick,free}}
