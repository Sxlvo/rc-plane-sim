/* Suoni generati al volo, senza file audio. I parametri continui passano da un filtro e arrivano 25 volte al secondo:
   niente scatti. I colpi brevi sono preparati una volta sola in memoria e poi solo riprodotti. */
const Snd=(()=>{
let ac=null,out,mus,vol=.7,ev=.7,B={},eng={},amb=null,acc=0,nextA=3,want=1;
/* f: tono a tutto gas, n: motori, g: volume, h: aria mossa dall'elica, c: chiarezza */
const SP={f22:{f:247,n:2,g:.62,h:.5,c:5.2},tr:{f:117,n:1,g:.8,h:.4,c:6},ac:{f:139,n:1,g:.95,h:.5,c:6},al:{f:110,n:1,g:.5,h:.35,c:5},av:{f:196,n:1,g:.72,h:.55,c:5.5},cs:{f:104,n:1,g:.82,h:.42,c:5.6},cb:{f:86,n:1,g:.78,h:.5,c:5},ex:{f:131,n:1,g:.98,h:.52,c:6},mu:{f:74,n:1,g:1.05,h:.62,c:6.4}};
const R=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const G=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g};
/* prepara un suono: f(t, i) restituisce il campione, poi il volume viene portato a pk */
const make=(sec,f,pk=.8)=>{const n=Math.floor(ac.sampleRate*sec),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let m=1e-6;for(let i=0;i<n;i++){d[i]=f(i/ac.sampleRate,i);m=Math.max(m,Math.abs(d[i]))}const e=Math.min(n,Math.floor(ac.sampleRate*.012));for(let i=0;i<n;i++)d[i]*=pk/m;for(let i=0;i<e;i++)d[n-1-i]*=i/e;return b};
/* rumore che si ripete senza stacco: la coda sfuma nell'inizio */
const loop=(sec,k)=>{const sr=ac.sampleRate,n=Math.floor(sr*sec),x=Math.floor(sr*.6),t=new Float32Array(n+x);let b=0,m=0;for(let i=0;i<n+x;i++){b+=(Math.random()*2-1-b)*k;t[i]=b}const o=ac.createBuffer(1,n,sr),d=o.getChannelData(0);for(let i=0;i<n;i++){d[i]=i<x?t[i]*Math.sin(i/x*1.5708)+t[n+i]*Math.cos(i/x*1.5708):t[i];m=Math.max(m,Math.abs(d[i]))}for(let i=0;i<n;i++)d[i]/=m;return o};
function init(C){if(ac){if(ac.state!=='running'&&want)ac.resume?.()?.catch?.(()=>{});return true}
 try{ac=C||new(window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'})}catch{return false}
 const lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.knee.value=12;lim.ratio.value=4;lim.attack.value=.01;lim.release.value=.3;out=ac.createGain();out.gain.value=0;out.connect(lim).connect(ac.destination);mus=G(ev,out);
 const N=()=>Math.random()*2-1,lp=k=>{let y=0;return x=>y+=(x-y)*k};
 B.soft=loop(5,.05);B.air=loop(4,.35);
 {const a=lp(.5),b=lp(.12),c=lp(.02);B.shot=make(.16,t=>{const x=N();return(a(x)-c(x))*Math.exp(-t*75)*.9+b(N())*Math.exp(-t*34)*1.5+Math.sin(6.283*(150*t-260*t*t))*Math.exp(-t*30)*.5},.8)}
 /* cose che cadono: tonfi brevi e smorzati, sparsi nel tempo [inizio, forza, frequenza, smorzamento] */
 const bits=(n,t0,t1,f0,f1)=>[...Array(n)].map(()=>[t0+Math.pow(Math.random(),1.5)*(t1-t0),.3+Math.random()*.7,f0+Math.random()*(f1-f0),55+Math.random()*70]),
  drop=(L,t,x)=>{let s=0;for(const[q,g,f,k]of L){const u=t-q;if(u>0&&u<.12)s+=g*Math.exp(-u*k)*Math.min(1,u*1500)*(Math.sin(6.283*f*u)*.55+x*.75)}return s},
  thump=(t,f0,f1,k,d)=>Math.sin(6.283*(f0*t+(f1-f0)/k*(1-Math.exp(-t*k))))*Math.exp(-t*d)*(1-Math.exp(-t*420));
 /* urto: colpo sordo, schiuma che si spezza, frammenti */
 {const a=lp(.2),a2=lp(.2),b=lp(.05),b2=lp(.05),K=bits(9,.012,.2,180,620),D=bits(13,.22,1.05,220,900);B.crash=make(1.3,t=>{const x=a2(a(N())),y=b2(b(N()));return Math.tanh(thump(t,52,120,22,11)*1.1+y*7*Math.exp(-t*9)+x*1.1*Math.exp(-t*30)+drop(K,t,x*2)*.5+drop(D,t,x*2)*.26*Math.exp(-t*.8))},.8)}
 /* esplosione: pressione bassa e tonda che arriva in pochi millesimi, corpo filtrato sotto i 1200 Hz, brontolio lungo e rottami che ricadono. Niente sibili */
 {const a=lp(.16),a2=lp(.16),b=lp(.078),b2=lp(.078),c=lp(.011),c2=lp(.011),D=bits(34,.3,2.5,130,640);B.boom=make(3.2,t=>{const x=a2(a(N())),y=b2(b(N())),z=c2(c(N())),w=1+.25*Math.sin(t*23)*Math.exp(-t*2);return Math.tanh(thump(t,37,88,13,4.6)*1.05+y*7.5*w*Math.exp(-t*3.3)*(1-Math.exp(-t*160))+z*24*Math.exp(-t*1.55)*(1-Math.exp(-t*14))+x*1.5*Math.exp(-t*17)+drop(D,t,x*2)*.3*Math.exp(-t*.55))},.9)}
 /* tuffo: tonfo, acqua che si apre e ricade, bolle che salgono */
 {const a=lp(.3),a2=lp(.3),b=lp(.07),h=lp(.02),W=[...Array(16)].map(()=>[.55+Math.random()*1.5,240+Math.random()*330,.3+Math.random()*.7]);B.splash=make(2.4,t=>{const n=N(),x=a2(a(n));let s=thump(t,58,150,18,10)*.7+b(n)*2.4*Math.exp(-t*8)+(x-h(x))*1.5*Math.min(1,t*14)*Math.exp(-t*3)+(x-h(x))*.55*Math.exp(-Math.pow((t-.75)/.3,2));for(const[q,f,g]of W){const u=t-q;if(u>0&&u<.09)s+=g*.13*Math.sin(6.283*(f*u+f*4*u*u))*Math.sin(Math.PI*u/.09)}return s},.8)}
 {const a=lp(.14);B.touch=make(.3,t=>Math.sin(6.283*(90*t-60*t*t))*Math.exp(-t*20)+a(N())*Math.exp(-t*22)*.9,.7)}
 {const a=lp(.3);B.hit=make(.12,t=>(N()-a(N()))*Math.exp(-t*90)*.5+Math.sin(6.283*620*t)*Math.exp(-t*48),.6)}
 {const L=[];for(let i=0;i<420;i++)L.push([.1+Math.pow(Math.random(),.75)*3.2,.25+Math.random()*.75,.25+Math.random()*.35]);L.sort((a,b)=>a[0]-b[0]);let j=0;const on=[],a=lp(.42),c=lp(.1);B.clap=make(4,t=>{while(j<L.length&&L[j][0]<=t)on.push(L[j++]);let s=0;for(let i=on.length-1;i>=0;i--){const q=t-on[i][0];if(q>.03)on.splice(i,1);else s+=on[i][1]*Math.exp(-q*190)}const x=N();return(a(x)-c(x))*s*Math.min(1,(4-t)/1.6)},.7)}
 /* pezzi di metallo: modi che non sono in armonia fra loro, più lo schiocco iniziale. Da qui nascono le ricariche */
 const met=(sec,M,dn,hit)=>{const a=lp(.6),q=M.map(m=>[...m,Math.random()*6]);return make(sec,t=>{let s=0;for(const[f,g,k,p]of q)s+=Math.sin(6.283*f*t+p)*g*Math.exp(-t*k);const x=N();return s*Math.min(1,t*4000)+(x-a(x))*hit*Math.exp(-t*dn)},.8)};
 B.latch=met(.14,[[2310,.5,70],[3470,.45,85],[4920,.35,110],[6780,.25,140],[1240,.3,60]],260,1.2);
 B.clunk=met(.5,[[88,1.5,13],[143,1,17],[262,.6,24],[495,.45,30],[1120,.25,42],[2050,.15,60]],90,.8);
 /* riarmo: massa d'acciaio che va in battuta. Tonfo basso della struttura, impatto quasi tutto rumore, rimbalzi e la scatola attorno che rimanda il colpo; nessun modo dura abbastanza da diventare una nota */
 const heavy=(sec,F0,F1,dk,low,fb,bn)=>{const M=[...Array(44)].map(()=>[F0*Math.pow(F1/F0,Math.random()),.3+Math.random()*.7,dk*(.7+Math.random()),Math.random()*6.28]),h=lp(.6),l=lp(.07),l2=lp(.07),n=Math.floor(ac.sampleRate*sec),dry=new Float32Array(n);let rm=0,rm2=0;
  return make(sec,(t,i)=>{let s=0;const y=N(),hi=y-h(y),lo=l2(l(y));for(const[q,g]of[[0,1],...bn]){const u=t-q;if(u<0)continue;const v=Math.min(1,u*7000);s+=g*v*(hi*3.4*Math.exp(-u*150)+y*1.6*Math.exp(-u*400)+lo*low*Math.exp(-u*34)+Math.sin(6.283*(fb*u-fb*1.1*u*u))*Math.exp(-u*(18+dk*.5))*.62);let r=0;for(const[f,a,k,p]of M)r+=Math.sin(6.283*f*u+p)*a*Math.exp(-u*k*(1+f/4200));s+=g*v*r*.3}
   dry[i]=s;const w=k=>i>k?dry[i-k]:0,S=ac.sampleRate/1000|0;rm+=(w(11*S)*.5+w(19*S)*.42+w(31*S)*.34+w(47*S)*.26+w(68*S)*.18-rm)*.3;rm2+=(rm-rm2)*.45;return Math.tanh((s+rm2)*1.35)},.95)};
 B.slam=heavy(.6,260,4300,46,4.6,74,[[.021,.5],[.052,.2],[.085,.08]]);B.bolt=heavy(.3,420,5600,60,2.6,118,[[.012,.4],[.03,.16]]);
 /* maglie del nastro che entrano nell'alimentatore: tre diverse, così non suona come una ripetizione */
 for(let i=0;i<3;i++)B['link'+i]=heavy(.12,900+i*170,7400,120,1.4,170+i*20,[[.006+.003*i,.55],[.017+.004*i,.22]]);
 /* aria compressa: scatto della valvola e sfiato che si spegne */
 {const a=lp(.55),b=lp(.13);B.valve=make(.42,t=>{const y=N();return(a(y)-b(y))*(Math.exp(-t*13)*(1-Math.exp(-t*220))+1.6*Math.exp(-t*160))*(1+.25*(N()))},.75)}
 /* carrello pesante sulle guide unte: sfregamento basso e irregolare */
 {const a=lp(.33),b=lp(.05);let g=0,gt=0;B.rail=make(.22,(t,i)=>{if(i%53===0)gt=.3+Math.random()*.7;g+=(gt-g)*.06;const y=N(),u=t/.22;return(a(y)-b(y))*g*(.45+u)*Math.sin(Math.PI*Math.min(1,u*.96+.04))},.8)}
 B.crowd=loop(6,.16);
 G0();return true}
const G0=()=>{out.gain.setTargetAtTime(vol,ac.currentTime,.25)};
const to=(p,v,t=.09)=>p.setTargetAtTime(v,ac.currentTime,t);
function ns(buf,type,f,q,g,dst){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),k=G(g,dst);s.buffer=buf;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b).connect(k);s.start(0,R(0,2));return{b,g:k.gain,s}}
/* motore elettrico: poche armoniche morbide, due voci appena scordate e il soffio dell'elica */
let wave;
function engine(k){const s=SP[k];if(!wave){const h=[0,1,.62,.34,.24,.13,.09,.05,.03],im=new Float32Array(h);wave=ac.createPeriodicWave(new Float32Array(h.length),im)}
 const pn=ac.createStereoPanner?ac.createStereoPanner():null,g=G(0,mus),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;lp.Q.value=.3;if(pn){lp.connect(pn);pn.connect(g)}else lp.connect(g);
 const e={k,pn,g,lp,os:[],bo:0,jet:ns(B.soft,'lowpass',500,.6,0,g),ns:ns(B.air,'bandpass',600,.5,0,lp),pw:0,un:0,D:null,vr:0,am:0};for(const d of[-1,1]){const o=ac.createOscillator(),q=G(.5,lp);o.setPeriodicWave(wave);o.frequency.value=s.f*.3;o.connect(q);o.start();e.os.push({f:o.frequency,o,d})}return e}
const kill=e=>{to(e.g.gain,0,.05);setTimeout(()=>{try{for(const o of e.os)o.o.stop();e.ns.s.stop();e.jet.s.stop();e.g.disconnect()}catch{}},400)};
/* motore di un aereo. Per gli altri piloti: si sentono da più lontano, passano da un orecchio all'altro e il tono scende
   mentre si allontanano. L'effetto Doppler vero, a queste velocità, cambia il tono di pochi punti percentuali: qui è raddoppiato per farlo notare */
const FAR=150;
function fly(id,s,c,dt,own){let e=eng[id];if(!e||e.k!==s.pl){if(e)kill(e);e=eng[id]=engine(s.pl)}const P=SP[s.pl],k=1-Math.exp(-dt*7),d=[0,1,2].map(i=>s.p[i]-c.p[i]),D=Math.max(.5,Math.hypot(...d));
 /* effetto Doppler dalla distanza che cambia, molto filtrato: a camera vicina non c'è */
 if(own){if(e.D===null||Math.abs(D-e.D)>12)e.D=D;const near=cl((D-7)/15,0,1),v=cl((D-e.D)/dt,-26,26)*near;e.D=D;e.vr+=(v-e.vr)*(1-Math.exp(-dt*3))}
 else{let v=0;for(let i=0;i<3;i++)v+=((s.v?.[i]||0)-CV[i])*d[i]/D;e.vr+=(cl(v,-60,60)*2-e.vr)*(1-Math.exp(-dt*16))}
 const q=s.on===false?0:s.pw;e.pw+=(q-e.pw)*k;e.un+=(cl((s.V||0)/16,0,1.4)-e.un)*k;e.bo+=((s.on===false?0:s.bo||0)-e.bo)*k;const w=e.pw,f=P.f*(.42+.58*Math.pow(w,.8))*(1+.06*e.un+.16*e.bo)*343/(343+e.vr);to(e.jet.g,1.5*e.bo);to(e.jet.b.frequency,420+700*e.bo);
 e.os.forEach((o,i)=>to(o.f,Math.max(20,f*(1+o.d*(P.n>1?.006+.03*(s.lx||0)*w:.0025)))));
 const on=cl((w-.01)*18,0,1),fall=own?1/(1+Math.pow(D/9,1.35)):cl((FAR-D)/60,0,1)/(1+Math.pow(D/17,1.5)),a=(own?.62:.8)*P.g*on*(.3+.7*w)*fall,air=s.on===false?0:(own?.16:.3)*e.un*e.un*fall;
 to(e.lp.frequency,cl(f*P.c*(.7+.75*w)/(1+D*.012),260,4200));to(e.ns.b.frequency,cl(420+900*w+500*e.un,300,2600));to(e.ns.g,cl(.5*P.h*on*(.2+.8*w)+air/Math.max(a,.05)*.5,0,1.4));to(e.g.gain,Math.max(a,air*.8));
 if(e.pn){const h=Math.hypot(c.f[0],c.f[2])||1,x=(d[0]*-c.f[2]+d[2]*c.f[0])/h/Math.max(D,own?4:2);to(e.pn.pan,cl(x,-1,1)*(own?.7:.95),own?.09:.05)}}
/* velocità della telecamera, per il Doppler degli altri: un cambio di visuale non conta */
const CV=[0,0,0];let CP=null;const ear=(p,dt)=>{for(let i=0;i<3;i++){const v=CP?(p[i]-CP[i])/dt:0;CV[i]+=((Math.abs(v)<60?v:0)-CV[i])*(1-Math.exp(-dt*10))}CP=[...p]};
/* i tre piloti più vicini; chi già suona resta finché un altro non è chiaramente più vicino */
const near3=(L,c)=>L.length<2&&!L[0]?L:L.map(o=>[Math.hypot(o.p[0]-c.p[0],o.p[1]-c.p[1],o.p[2]-c.p[2])*(eng[o.id]?.85:1),o]).filter(q=>q[0]<FAR).sort((a,b)=>a[0]-b[0]).slice(0,3).map(q=>q[1]);

/* ---- ambienti, tenuti bassi ---- */
const pan=(x,dst=out)=>{const p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();if(p.pan)p.pan.value=cl(x,-.8,.8);p.connect(dst);setTimeout(()=>{try{p.disconnect()}catch{}},6500);return p};
function tone(f0,f1,t,a,p,d,dst,type='sine'){const o=ac.createOscillator(),g=G(0,dst);o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+a+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.setTargetAtTime(0,t+a,d/4);o.connect(g);o.start(t);o.stop(t+a+d*1.6+.05)}
const play=(b,g,x=0,rate=1,when=0)=>{if(!b)return;const s=ac.createBufferSource();s.buffer=b;s.playbackRate.value=rate;s.connect(G(g,pan(x)));s.start(ac.currentTime+when)};
const bird=()=>{const p=pan(R(-.8,.8)),b=R(1900,3000),n=2+Math.floor(R(0,3)),v=R(.004,.009);let t=ac.currentTime+.05;for(let i=0;i<n;i++){const u=b*R(.9,1.12);tone(u,u*R(.85,1.18),t,.03,v,R(.09,.16),p);t+=R(.14,.26)}};
const cric=()=>{const p=pan(R(-.8,.8)),f=R(3000,3400);let t=ac.currentTime+.03;for(let i=0;i<4;i++){tone(f,f,t,.015,.0022,.04,p);t+=.062}};
function ambient(){amb={L:[ns(B.soft,'lowpass',420,.3,0,out),ns(B.crowd,'bandpass',480,.7,0,out)]}}
function weather(E,dt){if(!amb)ambient();const t=ac.currentTime,L=amb.L,gu=.7+.3*Math.sin(t*.5)*Math.sin(t*.17+1);to(L[0].g,(.03+E.wind*.022)*gu,.5);to(L[0].b.frequency,300+E.wind*45+80*gu,.6);
 {const n=cl(1.05-Math.hypot(E.x-54,(E.z||0)+48)/110,.05,1);to(L[1].g,(.05+.012*Math.sin(t*.9))*n,.4)}
 if((nextA-=dt)<0){if(E.time==='sera'){cric();nextA=R(1.2,4)}else{bird();nextA=R(5,14)}}}
let roll=null;const live=()=>ac&&(ac.state==='running'||!!ac.startRendering);
return{SP,init,get on(){return!!ac},get ctx(){return ac},vol(v){vol=v;if(ac)to(out.gain,v,.12)},engines(v){ev=v;if(ac)to(mus.gain,v,.1)},
/* scheda nascosta: si ferma tutto, così non restano code */
sleep(v){want=!v;if(!ac)return;if(v)ac.suspend?.()?.catch?.(()=>{});else ac.resume?.()?.catch?.(()=>{})},
update(me,oth,c,E,dt,mute){if(!live()||!(dt>0))return;acc+=dt;if(acc<.04)return;dt=Math.min(acc,.2);acc=0;
 const ids=new Set(['me']);fly('me',{...me,on:!mute},c,dt,1);ear(c.p,dt);for(const o of near3(oth,c)){ids.add(String(o.id));fly(o.id,o,c,dt)}for(const k in eng)if(!ids.has(k)){kill(eng[k]);delete eng[k]}
 weather(E,dt);roll=roll||ns(B.soft,'lowpass',260,.4,0,out);const gs=me.mode==='ground'&&!mute?Math.hypot(me.v[0],me.v[2]):0;to(roll.g,cl(gs*.018,0,.14));to(roll.b.frequency,160+gs*20)},
/* x: lato, d: distanza */
fx(k,x=0,d=0,q=1){if(!live())return;const t=ac.currentTime+.01,far=1/(1+Math.pow(d/18,1.3));
 if(k==='scoppio')d=d||0;if(k==='colpo')return play(B.shot,(q<.8?.34:.26)*far,x,q*R(.94,1.06));if(k==='segno')return play(B.hit,.22,x,R(.98,1.04));if(k==='preso')return play(B.hit,.4,x,.55);
 if(k==='urto')return play(B.crash,.5*far,x,R(.92,1.05));if(k==='esplosione')return play(B.boom,.55/(1+Math.pow(d/45,1.3)),x,R(.94,1.05));if(k==='tonfo')return play(B.splash,.45*far,x);if(k==='tocco')return play(B.touch,.35*far,x);if(k==='applauso')return play(B.clap,.16,x);
 const p=pan(x);
 if(k==='bip')tone(880,880,t,.006,.05,.09,p);
 else if(k==='bip2'){tone(880,880,t,.006,.05,.09,p);tone(1175,1175,t+.12,.006,.05,.12,p)}
 else if(k==='porta'){tone(659,659,t,.008,.12,.3,p);tone(988,988,t+.09,.008,.11,.45,p)}
 else if(k==='fine')[523,659,784,1047].forEach((f,i)=>tone(f,f,t+i*.11,.01,.12,.55,p));
 else if(k==='conto')tone(523,523,t,.008,.14,.2,p);else if(k==='via')tone(1047,1047,t,.008,.15,.6,p);
 else if(k==='lancio'){const s=ns(B.air,'bandpass',420,.7,0,p);s.g.setTargetAtTime(.22,t,.06);s.g.setTargetAtTime(0,t+.16,.09);to(s.b.frequency,1200,.12);s.s.stop(t+.8)}
 else if(k==='boost'){const s=ns(B.air,'bandpass',300,.6,0,p);s.g.setTargetAtTime(.34*far,t,.04);s.g.setTargetAtTime(0,t+.22,.16);to(s.b.frequency,1500,.16);s.s.stop(t+1.2)}
 else if(k==='kill'){/* colpo basso, poi accordo che sale */tone(110,52,t,.004,.34,.5,p);[392,523,659,784].forEach((f,i)=>{tone(f,f,t+.05+i*.075,.008,.13,i>2?.9:.28,p,'triangle');tone(f*2,f*2,t+.05+i*.075,.008,.035,.3,p)})}
 else if(k==='punto'){/* d: gradino della combo, il tono sale */const f=523*Math.pow(1.1225,Math.min(d,6)*1.5);tone(f,f,t,.004,.11,.12,p,'triangle');tone(f*1.5,f*1.5,t+.07,.004,.12,.32,p,'triangle')}
 else if(k==='combo'){[1,1.25,1.5,2].forEach((r,i)=>tone(523*r,523*r,t+i*.055,.005,.09,.35,p,'triangle'))}
 else if(k==='ricarica'){/* riarmo di un cannone d'aereo, lungo quanto la ricarica vera (d, secondi): valvola dell'aria, blocco che si sgancia, nastro che scorre maglia per maglia, otturatore spinto indietro dalla pressione e poi in battuta: si può sparare */
  const D=d||2.2,z=x*.5,m=(b,w,r,g)=>play(B[b],g,z,r,w),e=D-.12,b0=.34,b1=e-.62;
  m('valve',.01,1,.5);m('bolt',.1,1.22,.5);
  /* nastro: parte lento, prende velocità, si ferma di colpo */let w=b0,i=0;while(w<b1){m('link'+i%3,w,R(.92,1.1),R(.3,.42));w+=(.085-.032*Math.sin(Math.PI*(w-b0)/(b1-b0)))*R(.92,1.08);i++}m('bolt',b1+.03,1.35,.34);
  m('valve',e-.5,.86,.6);m('rail',e-.47,1,.42);m('bolt',e-.27,1.08,.72);m('rail',e-.17,1.7,.4);m('slam',e-.05,1,1.05);m('valve',e+.06,1.5,.2)}
 else if(k==='missili'){/* due missili sui piloni: tonfo, gancio, servo che stringe; poi due note basse, pronto al lancio */const m=(b,w,r,g)=>play(B[b],g,x,r,w),q=.75;for(const o of[0,.62]){m('clunk',q+o,o?1.07:.95,.62);m('latch',q+o+.09,.62,.3);
   const s=ns(B.air,'bandpass',1500,2.2,0,p),a=ac.createOscillator(),g=G(0,p),f=ac.createBiquadFilter();s.g.setTargetAtTime(.075,t+q+o+.16,.03);s.g.setTargetAtTime(0,t+q+o+.4,.03);s.b.frequency.setTargetAtTime(2500,t+q+o+.16,.12);s.s.stop(t+q+o+.7);f.type='lowpass';f.frequency.value=1100;a.type='sawtooth';a.frequency.setValueAtTime(150,t+q+o+.15);a.frequency.linearRampToValueAtTime(330,t+q+o+.42);a.connect(f).connect(g);g.gain.setTargetAtTime(.028,t+q+o+.16,.02);g.gain.setTargetAtTime(0,t+q+o+.4,.02);a.start(t+q+o+.15);a.stop(t+q+o+.7);m('latch',q+o+.44,.9,.24)}
  tone(740,740,t+q+1.32,.012,.05,.09,p);tone(988,988,t+q+1.46,.012,.055,.22,p)}
 else if(k==='pieno'){/* boost pieno: un soffio di pressione, senza note, così non si confonde con le ricariche */const s=ns(B.air,'bandpass',500,.8,0,p);s.g.setTargetAtTime(.1,t,.05);s.g.setTargetAtTime(0,t+.14,.05);to(s.b.frequency,1300,.08);s.s.stop(t+.6)}
 else if(k==='allarme'){tone(1480,1480,t,.003,.15,.05,p,'square');tone(1180,1180,t+.06,.003,.13,.05,p,'square')}
 else if(k==='cerca')tone(720,720,t,.003,.045,.035,p,'square');
 else if(k==='aggancio')tone(1040,1040,t,.004,.06,.2,p,'square');
 else if(k==='schivato'){tone(440,880,t,.01,.12,.2,p);tone(1175,1175,t+.16,.008,.11,.4,p)}
 else if(k==='missile'){const s=ns(B.air,'bandpass',900,.5,0,p);s.g.setTargetAtTime(.6*far,t,.015);s.g.setTargetAtTime(0,t+.18,.28);to(s.b.frequency,260,.35);s.s.stop(t+1.8);play(B.touch,.6*far,x,.7)}
 else if(k==='scoppio'){play(B.boom,.3/(1+Math.pow(d/40,1.3)),x,1.3)}
 else if(k==='scarico')tone(330,300,t,.004,.05,.07,p);
 else if(k==='msg'){tone(784,784,t,.008,.07,.16,p);tone(1047,1047,t+.1,.008,.07,.22,p)}}}})();
