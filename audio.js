/* Suoni generati al volo: motori con effetto Doppler, vento, ambienti e urti. Nessun file audio. */
const Snd=(()=>{
let ac=null,out,vol=.7,noise,echo,eng={},amb=null,ambK='',roll,srv,seed=1,tick=0,nextA=1;
/* f: frequenza delle pale a tutto gas, n: motori, g: volume, h: fruscio */
const SP={f22:{f:760,n:2,g:.5,h:.5,w:1.35},tr:{f:235,n:1,g:.75,h:.55,w:1},ac:{f:300,n:1,g:.95,h:.7,w:.8},al:{f:210,n:1,g:.5,h:.5,w:1.1},av:{f:560,n:1,g:.7,h:.8,w:1.1}};
const R=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function init(C){if(ac){ac.resume?.();return true}
 try{ac=C||new(window.AudioContext||window.webkitAudioContext)()}catch{return false}
 const cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.attack.value=.004;cp.release.value=.2;out=ac.createGain();out.gain.value=vol;out.connect(cp).connect(ac.destination);
 noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=noise.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=.97*b+.03*w;d[i]=w*.55+b*2.2}
 echo=ac.createGain();echo.gain.value=0;const dl=ac.createDelay(2),fb=ac.createGain(),lp=ac.createBiquadFilter();dl.delayTime.value=.42;fb.gain.value=.38;lp.frequency.value=1300;echo.connect(dl);dl.connect(lp);lp.connect(fb).connect(dl);lp.connect(out);
 roll=ns('lowpass',190,.7,0,out);srv=osc('sawtooth',300,0,out,1800);return true}
const G=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g};
function ns(type,f,q,g,to){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),k=G(g,to);s.buffer=noise;s.loop=true;s.playbackRate.value=R(.9,1.1);b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b).connect(k);s.start(0,R(0,2));return{b,g:k.gain,s}}
function osc(type,f,g,to,lp){const o=ac.createOscillator(),k=G(g,to);o.type=type;o.frequency.value=f;if(lp){const b=ac.createBiquadFilter();b.frequency.value=lp;o.connect(b).connect(k)}else o.connect(k);o.start();return{f:o.frequency,g:k.gain,o}}
let wave;
function engine(k){const s=SP[k];if(!wave){const n=18,re=new Float32Array(n),im=new Float32Array(n);for(let i=1;i<n;i++)im[i]=(i%2?1:.72)/Math.pow(i,1.05)*(i>9?.55:1);wave=ac.createPeriodicWave(re,im)}
 const pn=ac.createPanner();pn.panningModel='equalpower';pn.distanceModel='inverse';pn.refDistance=6;pn.rolloffFactor=1.05;pn.maxDistance=600;pn.connect(out);
 const lp=ac.createBiquadFilter();lp.frequency.value=9000;lp.connect(pn);const e={k,pn,lp,os:[],sub:osc('triangle',50,0,lp),wh:osc('sine',2000,0,lp),ns:ns('bandpass',900,.6,0,lp),air:ns('bandpass',500,.5,0,lp),pw:0};
 for(let i=0;i<Math.max(2,s.n);i++){const o=ac.createOscillator(),g=G(0,lp);o.setPeriodicWave(wave);o.connect(g);o.start();e.os.push({f:o.frequency,g:g.gain,o})}return e}
const kill=e=>{for(const o of[...e.os,e.sub,e.wh])o.o.stop();e.ns.s.stop();e.air.s.stop();e.pn.disconnect()};
const to=(p,v,t=.04)=>p.setTargetAtTime(v,ac.currentTime,t);
const place=(o,p)=>{if(o.positionX){to(o.positionX,p[0],.02);to(o.positionY,p[1],.02);to(o.positionZ,p[2],.02)}else o.setPosition(...p)};
function fly(id,s,c,cv,dt){let e=eng[id];if(!e||e.k!==s.pl){if(e)kill(e);e=eng[id]=engine(s.pl)}const P=SP[s.pl];
 const d=[0,1,2].map(i=>s.p[i]-c.p[i]),D=Math.hypot(...d)||1,vr=d.reduce((a,v,i)=>a+v/D*(s.v[i]-cv[i]),0),dop=cl(343/(343+vr),.8,1.25),q=s.on===false?0:s.pw;
 e.pw+=(q-e.pw)*Math.min(1,dt*10);const w=e.pw,un=cl((s.V||0)/14,0,1.6),f=P.f*(.18+.82*Math.pow(w,.75))*(1+.05*un)*dop,on=cl((w-.015)*30,0,1),a=3.4*P.g*on*(.12+.88*Math.pow(w,1.25));
 e.os.forEach((o,i)=>{const df=P.n>1?(i?-1:1)*(s.lx||0)*.16*w+(i?.013:0):(i?.004:0);to(o.f,Math.max(20,f*(1+df)));to(o.g,a*(P.n>1?.15:i?.06:.2))});
 to(e.sub.f,f/(P.f>400?3:2));to(e.sub.g,a*.13);to(e.wh.f,f*P.w*5.2);to(e.wh.g,a*.012);to(e.ns.b.frequency,cl(f*2.6,200,9000));to(e.ns.g,a*.22*P.h);
 to(e.air.b.frequency,(320+(s.V||0)*55)*dop);to(e.air.g,.14*un*un*(1+Math.min(1,Math.abs(s.el||0)+Math.abs(s.ail||0))));to(e.lp.frequency,cl(16000/(1+D*.045),900,16000));place(e.pn,s.p)}

/* ---- ambienti ---- */
const env=(g,t,a,p,d)=>{g.setValueAtTime(.0001,t);g.exponentialRampToValueAtTime(p,t+a);g.exponentialRampToValueAtTime(.0001,t+a+d)};
const pan=x=>{const p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();if(p.pan)p.pan.value=x;p.connect(out);return p};
function tone(type,f0,f1,t,a,p,d,dst){const o=ac.createOscillator(),g=G(0,dst);o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+a+d);env(g.gain,t,a,p,d);o.connect(g);o.start(t);o.stop(t+a+d+.05)}
function hiss(type,f0,f1,q,t,a,p,d,dst){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=G(0,dst);s.buffer=noise;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+a+d);env(g.gain,t,a,p,d);s.connect(b).connect(g);s.start(t,R(0,2));s.stop(t+a+d+.05)}
const bird=()=>{const p=pan(R(-.9,.9)),b=R(2400,4600),n=2+Math.floor(R(0,6)),v=R(.006,.02);let t=ac.currentTime+.05;for(let i=0;i<n;i++){const u=b*R(.85,1.2);tone('sine',u,u*R(.7,1.35),t,.015,v,R(.04,.12),p);t+=R(.08,.19)}};
const gull=()=>{const p=pan(R(-.8,.8));let t=ac.currentTime+.05;for(let i=0;i<2+R(0,3);i++){tone('sawtooth',R(900,1050),R(620,700),t,.05,.008,.28,p);tone('sine',1900,1350,t,.05,.01,.26,p);t+=.42}};
const bell=()=>{const p=pan(R(-.9,.9)),b=R(480,720),t=ac.currentTime+.05;[1,2.41,3.3,4.7].forEach((k,i)=>tone('sine',b*k,b*k*.998,t,.004,.012/(i+1),R(.4,.9),p));p.connect(echo)};
const cric=()=>{const p=pan(R(-1,1)),f=R(3900,4700),v=R(.004,.009);let t=ac.currentTime+.02;for(let j=0;j<3;j++){for(let i=0;i<3;i++){tone('sine',f,f*.99,t,.008,v,.018,p);t+=.034}t+=.16}};
function ambient(m,h){for(const a of amb?.L||[]){to(a.g,0,.4);setTimeout(()=>{try{a.s.stop()}catch{}},2500)}amb={m,h,L:[ns('bandpass',260,.6,0,out),ns('bandpass',620,1.6,0,out)]};if(m==='festa')amb.L.push(ns('bandpass',430,1.1,0,out),ns('bandpass',980,1.6,0,out));if(m==='costa')amb.L.push(ns('lowpass',620,.5,0,out),ns('highpass',2600,.4,0,out));to(echo.gain,m==='monti'?.5:m==='deserto'?.32:0,.2)}
function weather(E,dt){if(ambK!==E.map+E.time){ambK=E.map+E.time;ambient(E.map,E.time)}const t=ac.currentTime,L=amb.L,w=E.wind,gu=.6+.4*Math.sin(t*.7)*Math.sin(t*.23+1),b={campo:.035,costa:.026,monti:.06,deserto:.06,festa:.03}[E.map];
 to(L[0].g,(b+w*.016)*gu,.3);to(L[0].b.frequency,220+90*gu+w*22,.4);to(L[1].g,(E.map==='monti'||E.map==='deserto'?.012:.002)+w*.006*gu,.5);to(L[1].b.frequency,520+260*Math.sin(t*.31)+w*30,.6);
 if(E.map==='costa'){const k=Math.pow(.5+.5*Math.sin(t*.62+Math.sin(t*.11)*2),2.2),n=cl(1.25-Math.max(0,55-E.x)/110-Math.max(0,E.y-10)/90,.15,1);to(L[2].g,(.05+.16*k)*n,.15);to(L[3].g,(.004+.045*Math.pow(k,2))*n,.12)}
 /* brusio della folla: cresce vicino alle tribune */
 if(E.map==='festa'){const n=cl(1.1-Math.hypot(E.x-54,(E.z||0)+48)/95,.18,1);to(L[2].g,(.055+.025*Math.sin(t*2.1)*Math.sin(t*3.7+1))*n,.12);to(L[3].g,(.022+.016*Math.sin(t*4.3)*Math.sin(t*1.3))*n,.1);to(L[2].b.frequency,400+90*Math.sin(t*1.7),.2)}
 if((nextA-=dt)<0){if(E.time==='sera'){cric();nextA=R(.15,.9)}else if(E.map==='costa'){Math.random()<.6?gull():0;nextA=R(4,10)}else if(E.map==='deserto')nextA=R(3,6);else{E.map==='monti'&&Math.random()<.5?bell():bird();nextA=R(.8,E.time==='tramonto'?5:3.4)}}}
let pc=null,pe=0,pa=0;
return{SP,init,get on(){return!!ac},vol(v){vol=v;if(ac)to(out.gain,v,.05)},
/* me, altri: {pl,p,v,V,pw,el,ail,lx,mode} ; c: {p,f} telecamera ; E: {map,time,wind,x,y} */
update(me,oth,c,E,dt,mute){if(!ac||!dt)return;const cv=pc?[0,1,2].map(i=>cl((c.p[i]-pc[i])/dt,-60,60)):[0,0,0];pc=[...c.p];const l=ac.listener;if(l.positionX){place(l,c.p);to(l.forwardX,c.f[0],.02);to(l.forwardY,c.f[1],.02);to(l.forwardZ,c.f[2],.02)}else{l.setPosition(...c.p);l.setOrientation(...c.f,0,1,0)}
 const ids=new Set(['me']);fly('me',{...me,on:!mute},c,cv,dt);for(const o of oth){ids.add(o.id);fly(o.id,o,c,cv,dt)}for(const k in eng)if(!ids.has(k)){kill(eng[k]);delete eng[k]}
 weather(E,dt);const gs=me.mode==='ground'&&!mute?Math.hypot(me.v[0],me.v[2]):0;to(roll.g,cl(gs*.02,0,.16));to(roll.b.frequency,120+gs*28);
 const mv=Math.abs(me.el-pe)+Math.abs(me.ail-pa);pe=me.el;pa=me.ail;const near=1/(1+Math.hypot(...[0,1,2].map(i=>me.p[i]-c.p[i]))*.6);to(srv.g,mute?0:cl(mv/dt*.006,0,.02)*near,.02);to(srv.f,260+cl(mv/dt*60,0,240),.02)},
fx(k,x=0){if(!ac)return;const t=ac.currentTime+.01,p=pan(cl(x,-.8,.8));p.connect(echo);
 if(k==='bip')tone('square',2100,2100,t,.004,.03,.07,p);
 else if(k==='bip2'){tone('square',2100,2100,t,.004,.03,.07,p);tone('square',2100,2100,t+.17,.004,.03,.07,p)}
 else if(k==='porta'){tone('sine',1319,1319,t,.005,.14,.25,p);tone('sine',1976,1976,t+.08,.005,.14,.4,p);tone('sine',3952,3952,t+.08,.005,.03,.3,p)}
 else if(k==='fine')[784,988,1175,1568,1976].forEach((f,i)=>{tone('triangle',f,f,t+i*.1,.006,.16,.5,p);tone('sine',f*2,f*2,t+i*.1,.006,.05,.4,p)});
 else if(k==='conto')tone('sine',660,660,t,.005,.22,.18,p);else if(k==='via'){tone('sine',1320,1320,t,.005,.26,.6,p);tone('triangle',660,660,t,.005,.14,.6,p)}
 else if(k==='urto'){tone('sine',150,38,t,.004,.8,.28,p);hiss('lowpass',5200,260,.5,t,.004,.85,.42,p);hiss('bandpass',2400,1500,1.2,t+.03,.003,.4,.12,p);for(let i=0;i<7;i++)hiss('bandpass',R(1500,5200),R(900,2500),3,t+.12+i*R(.05,.09),.002,R(.05,.2),.05,p)}
 else if(k==='applauso'){for(let i=0;i<150;i++)hiss('bandpass',R(900,2300),R(800,1900),2.2,t+.2+Math.pow(Math.random(),.8)*3.6,.002,R(.02,.07)*(1-i/220),.035,p);hiss('bandpass',620,780,1.4,t+.25,.5,.1,2,p)}
 else if(k==='tonfo'){tone('sine',120,45,t,.004,.45,.2,p);hiss('lowpass',5000,500,.4,t,.02,.75,.9,p);hiss('bandpass',1800,700,.8,t+.15,.1,.25,.8,p)}
 else if(k==='tocco'){tone('sine',110,55,t,.003,.3,.1,p);hiss('bandpass',1700,900,1.4,t,.004,.18,.14,p)}
 else if(k==='lancio')hiss('bandpass',350,1900,.9,t,.09,.3,.32,p);
 else if(k==='msg'){tone('sine',880,880,t,.005,.07,.12,p);tone('sine',1175,1175,t+.09,.005,.07,.18,p)}}}})();
