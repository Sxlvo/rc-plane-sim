/* Dal disegno al file video, senza mai disturbare il volo. Due strade:
   - run: la clip del drone, che si esporta dopo. Ogni fotogramma è disegnato e codificato con calma, quindi il video ha esattamente i fotogrammi chiesti anche su un computer lento;
   - screen: quello che si vede mentre si gioca. Il gioco disegna al suo ritmo e qui si prende solo l'immagine che serve; se il codificatore resta indietro si salta quella, mai il gioco.
   Tutte e due usano WebCodecs; dove manca si passa da captureStream e MediaRecorder. */
const Video=(()=>{
/* ---------- contenitore MP4: una sola traccia video ---------- */
const u32=v=>[v>>>24&255,v>>>16&255,v>>>8&255,v&255],u16=v=>[v>>8&255,v&255],u64=v=>[...u32(Math.floor(v/4294967296)),...u32(v>>>0)],str=s=>[...s].map(c=>c.charCodeAt(0));
const box=(t,...L)=>{let n=8;for(const l of L)n+=l.length;const o=new Uint8Array(n);o.set(u32(n),0);o.set(str(t),4);let i=8;for(const l of L){o.set(l,i);i+=l.length}return o},full=(t,v,f,...L)=>box(t,[v,f>>16&255,f>>8&255,f&255],...L);
const tab=(L,f,w)=>{const o=new Uint8Array(L.length*w);for(let i=0;i<L.length;i++)o.set(f(L[i],i),i*w);return o},MX=[...u32(65536),...u32(0),...u32(0),...u32(0),...u32(65536),...u32(0),...u32(0),...u32(0),...u32(0x40000000)];
const FTYP=box('ftyp',str('isom'),u32(512),str('isomiso2avc1mp41'));
/* a: {w, h, ts unità al secondo, name 'avc1' o 'vp09', conf Uint8Array, z grandezze, o posizioni nel file, k indici dei fotogrammi chiave, t durate, c scarti di presentazione} */
const moov=a=>{const N=a.z.length,ts=a.ts,d=a.t.reduce((x,y)=>x+y,0),ms=Math.round(d/ts*1000),R=[];for(const v of a.t){const q=R[R.length-1];if(q&&q[1]===v)q[0]++;else R.push([1,v])}
 const conf=a.name==='avc1'?box('avcC',a.conf):full('vpcC',1,0,a.conf),ent=box(a.name,[0,0,0,0,0,0],u16(1),new Uint8Array(16),u16(a.w),u16(a.h),u32(0x480000),u32(0x480000),u32(0),u16(1),new Uint8Array(32),u16(24),[255,255],conf,box('colr',str('nclx'),u16(1),u16(1),u16(1),[0]));
 const stbl=box('stbl',full('stsd',0,0,u32(1),ent),full('stts',0,0,u32(R.length),tab(R,v=>[...u32(v[0]),...u32(v[1])],8)),...(a.c.some(v=>v)?[full('ctts',1,0,u32(N),tab(a.c,v=>[...u32(1),...u32(v|0)],8))]:[]),full('stss',0,0,u32(a.k.length),tab(a.k,u32,4)),full('stsc',0,0,u32(1),u32(1),u32(1),u32(1)),full('stsz',0,0,u32(0),u32(N),tab(a.z,u32,4)),full('co64',0,0,u32(N),tab(a.o,u64,8)));
 return box('moov',full('mvhd',0,0,u32(0),u32(0),u32(1000),u32(ms),u32(65536),u16(256),new Uint8Array(10),MX,new Uint8Array(24),u32(2)),
  box('trak',full('tkhd',0,3,u32(0),u32(0),u32(1),u32(0),u32(ms),new Uint8Array(16),MX,u32(a.w*65536),u32(a.h*65536)),
   box('mdia',full('mdhd',0,0,u32(0),u32(0),u32(ts),u32(d),u16(0x55c4),u16(0)),full('hdlr',0,0,u32(0),str('vide'),new Uint8Array(12),str('Skyfair'),[0]),box('minf',full('vmhd',0,1,new Uint8Array(8)),box('dinf',full('dref',0,0,u32(1),full('url ',0,1))),stbl))))};
/* scrive man mano: intestazione, fotogrammi uno dopo l'altro, in fondo l'indice. out: write(byte), patch(posizione, byte). Con fps 0 ogni fotogramma tiene il suo istante vero */
const muxer=(out,w,h,fps)=>{const z=[],o=[],k=[],tsL=[];let at=0,conf=null,name='avc1';const put=async b=>{const p=at;at+=b.length;await out.write(b);return p};
 return{async open(){await put(FTYP);await put(new Uint8Array([0,0,0,1,...str('mdat'),0,0,0,0,0,0,0,0]))},
  async add(data,key,ts,cf,nm){if(cf&&!conf){conf=cf;name=nm}if(key)k.push(z.length+1);z.push(data.length);tsL.push(ts);o.push(await put(data))},
  async close(){const m=at-FTYP.length;await out.patch(FTYP.length+8,new Uint8Array(u64(m)));/* i fotogrammi arrivano in ordine di decodifica: se il codificatore li riordina serve lo scarto. Un fotogramma saltato allunga quello prima */const ts=fps?fps*1000:90000,P=tsL.map(t=>fps?Math.round(t*fps/1e6)*1000:Math.round(t*.09)),D=[...P].sort((a,b)=>a-b),T=D.map((v,i)=>i<D.length-1?D[i+1]-v:0);T[T.length-1]=fps?1000:T[T.length-2]||1500;await put(moov({w,h,ts,name,conf,z,o,k,t:T,c:P.map((v,i)=>v-D[i])}));return at},get frames(){return z.length},get name(){return name}}};

/* ---------- dove finisce il file ---------- */
/* il selettore di cartelle c'è solo in Chrome ed Edge su computer, e non dentro un riquadro di un altro sito */
const pick=(()=>{try{return window.self===window.top&&isSecureContext&&typeof showSaveFilePicker==='function'&&typeof showDirectoryPicker==='function'}catch{return false}})();
const db=(f,w='readonly')=>new Promise((ok,no)=>{const r=indexedDB.open('rcps-video',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onerror=()=>no(r.error);r.onsuccess=()=>{const d=r.result,t=d.transaction('k',w),q=f(t.objectStore('k'));t.oncomplete=()=>{d.close();ok(q?.result)};t.onerror=()=>{d.close();no(t.error)}}});
let dir=null;const folder={get name(){return dir?.name||''},async load(){if(!pick)return;try{const d=await db(s=>s.get('dir'));if(d?.kind==='directory')dir=d}catch{}},
 /* da un clic. false se si annulla */async choose(){try{dir=await showDirectoryPicker({id:'rcps',mode:'readwrite',startIn:'videos'})}catch{return false}try{await db(s=>s.put(dir,'dir'),'readwrite')}catch{}return true},
 /* si può scrivere adesso, senza chiedere niente a nessuno? */async ok(){try{return!!dir&&await dir.queryPermission({mode:'readwrite'})==='granted'}catch{return false}},
 /* solo da un clic: dopo aver riaperto il browser la cartella può volere una conferma */async grant(){try{return!!dir&&(await folder.ok()||await dir.requestPermission({mode:'readwrite'})==='granted')}catch{return false}}};
const download=(B,name)=>{const u=URL.createObjectURL(B),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)};
/* mai sopra un file che c'è già */const fresh=async name=>{let n=name;for(let i=2;i<99;i++){try{await dir.getFileHandle(n)}catch(e){if(e?.name==='NotFoundError')break;throw e}n=name.replace(/(\.\w+)$/,`-${i}$1`)}return dir.getFileHandle(n,{create:true})};
/* in memoria: a blocchi, che il browser può spostare su disco */
const memory=(step=8e6)=>{let L=[],big=[],n=0,at=0;const P=[];const flush=()=>{if(L.length){big.push(new Blob(L));L=[];n=0}};return{async write(b){L.push(b);n+=b.length;at+=b.length;if(n>step)flush()},async patch(p,b){P.push([p,b])},blob(type){flush();const B=new Blob(big),parts=[];let o=0;for(const[p,b]of P.sort((x,y)=>x[0]-y[0])){parts.push(B.slice(o,p),b);o=p+b.length}parts.push(B.slice(o));return new Blob(parts,{type})},async done(name,type){download(this.blob(type),name);return{where:'down',name}},async drop(){L=[];big=[]}}};
const onDisk=async(h,where,label)=>{const w=await h.createWritable();return{write:b=>w.write(b),patch:(p,b)=>w.write({type:'write',position:p,data:b}).then(()=>0),async done(name){await w.close();return{where,name:h.name||name,label}},async drop(){try{await w.abort()}catch{}}}};
/* mode: 'down' nei download, 'ask' chiede ogni volta, 'dir' nella cartella scelta. Restituisce null se chi salva annulla */
const target=async(mode,name,type)=>{if(!pick||mode==='down')return memory();
 if(mode==='ask')try{return await onDisk(await showSaveFilePicker({suggestedName:name,startIn:'videos',types:[{description:'Video',accept:{[type]:[name.slice(name.lastIndexOf('.'))]}}]}),'file','')}catch(e){if(e?.name==='AbortError')return null;return memory()}
 try{if(!await folder.grant())return memory();return await onDisk(await fresh(name),'dir',dir.name)}catch{return memory()}};
/* un video già finito, senza che serva un clic: nella cartella se il permesso c'è già, altrimenti nei download. Se la cartella non risponde la clip non si perde: va nei download */
const save=async(B,name,mode)=>{if(mode==='dir'&&await folder.ok())try{const o=await onDisk(await fresh(name),'dir',dir.name);try{await o.write(B)}catch(e){await o.drop();throw e}return await o.done(name)}catch{}download(B,name);return{where:'down',name}};
/* lo stesso video un'altra volta, da un clic: dove si vuole, se il browser lo permette. null se si annulla */
const saveAs=async(B,name)=>{const o=await target('ask',name,B.type);if(!o)return null;if(o.blob){download(B,name);return{where:'down',name}}await o.write(B);return o.done(name)};

/* ---------- codifica ---------- */
/* H.264 col livello giusto per grandezza e ritmo; VP9 dove manca */
const codecs=(w,h,fps)=>{const mb=Math.ceil(w/16)*Math.ceil(h/16),s=mb*fps,l=mb<=3600&&s<=108000?'1f':mb<=3600&&s<=216000?'20':mb<=8192&&s<=245760?'28':mb<=8704&&s<=522240?'2a':mb<=22080&&s<=589824?'32':mb<=36864&&s<=983040?'33':mb<=36864&&s<=2073600?'34':'3c',v=mb<=3600?'31':mb<=8704?'41':mb<=36864?'51':'61';return['avc1.6400'+l,'avc1.4d00'+l,'avc1.4200'+l,'vp09.00.'+v+'.08']};
/* dal vivo si prova prima il codificatore della scheda video: quello del processore ruberebbe tempo al gioco */
const choose=async(w,h,fps,bits,fast)=>{if(typeof VideoEncoder!=='function'||typeof VideoFrame!=='function')return null;for(const hardwareAcceleration of fast?['prefer-hardware','no-preference']:['no-preference'])for(const codec of codecs(w,h,fps))for(const bitrateMode of['constant','variable']){const c={codec,hardwareAcceleration,width:w,height:h,bitrate:bits,framerate:fps,bitrateMode,latencyMode:'quality',...(codec[0]==='a'?{avc:{format:'avc'}}:{})};try{if((await VideoEncoder.isConfigSupported(c)).supported)return c}catch{}}return null};
const vpc=c=>{const p=c.split('.').map(Number);return new Uint8Array([p[1]||0,p[2]||41,(p[3]||8)<<4|2,1,1,1,0,0])};
/* lascia respirare la pagina fra un fotogramma e l'altro, anche se la scheda è nascosta */
const ch=new MessageChannel(),wait=[];ch.port1.onmessage=()=>wait.shift()?.();const breathe=()=>new Promise(r=>{wait.push(r);ch.port2.postMessage(0)});
const recTypes=()=>typeof MediaRecorder==='function'&&HTMLCanvasElement.prototype.captureStream?['video/mp4;codecs=avc1.64002a','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'].filter(t=>MediaRecorder.isTypeSupported(t)):[];
/* come si esporterà qui: 'mp4', 'webm' oppure '' se il browser non sa farlo */
const kind=async(w,h,fps,bits,fast)=>{const c=await choose(w,h,fps,bits,fast);if(c)return{c,ext:'mp4',type:'video/mp4'};const t=recTypes()[0];return t?{t,ext:t.includes('mp4')?'mp4':'webm',type:t.split(';')[0]}:null};
/* o: canvas, w, h, fps, bits, total (fotogrammi), draw(i) disegna il fotogramma i, out destinazione, step(frazione), stopped() */
const run=async(k,o)=>k.c?codec(k.c,o):live(k.t,o);
/* un codificatore che scrive nel contenitore. J: err primo errore, chain scritture in coda */
const coder=(c,mx)=>{const J={err:null,chain:Promise.resolve()};J.E=new VideoEncoder({error:e=>{J.err=J.err||e},output:(ck,m)=>{const b=new Uint8Array(ck.byteLength);ck.copyTo(b);const d=m?.decoderConfig,nm=c.codec[0]==='a'?'avc1':'vp09',cf=d&&(nm==='avc1'?d.description&&new Uint8Array(d.description instanceof ArrayBuffer?d.description:d.description.buffer.slice(d.description.byteOffset,d.description.byteOffset+d.description.byteLength)):vpc(d.codec||c.codec)),key=ck.type==='key',ts=ck.timestamp;J.chain=J.chain.then(()=>mx.add(b,key,ts,cf,nm)).catch(e=>{J.err=J.err||e})}});return J};
const codec=async(c,o)=>{const mx=muxer(o.out,o.w,o.h,o.fps);await mx.open();let last=0;const J=coder(c,mx),E=J.E;
 try{E.configure(c);for(let i=0;i<o.total;i++){if(J.err)throw J.err;if(o.stopped())return null;o.draw(i);const f=new VideoFrame(o.canvas,{timestamp:Math.round(i*1e6/o.fps),duration:Math.round(1e6/o.fps),alpha:'discard'});try{E.encode(f,{keyFrame:i%(o.fps*2)===0})}finally{f.close()}do await breathe();while(E.encodeQueueSize>3&&!J.err);if(i%8===7)await J.chain;const n=performance.now();if(n-last>120){last=n;o.step(i/o.total);await new Promise(r=>setTimeout(r))}}
  await E.flush();await J.chain;if(J.err)throw J.err;const size=await mx.close();return{size,frames:mx.frames,codec:mx.name==='avc1'?'H.264':'VP9'}}finally{if(E.state!=='closed')E.close()}};
/* senza WebCodecs: in tempo reale, un fotogramma ogni 1/fps secondi */
const live=async(t,o)=>{let st=o.canvas.captureStream(0),tr=st.getVideoTracks()[0];const push=tr?.requestFrame?()=>tr.requestFrame():null;if(!push){tr?.stop();st=o.canvas.captureStream(o.fps)}const r=new MediaRecorder(st,{mimeType:t,videoBitsPerSecond:o.bits});let size=0,chain=Promise.resolve(),err=null;r.ondataavailable=e=>{if(!e.data.size)return;size+=e.data.size;chain=chain.then(async()=>o.out.write(new Uint8Array(await e.data.arrayBuffer()))).catch(x=>{err=x})};const end=new Promise(k=>{r.onstop=k});o.draw(0);r.start(1000);push?.();const t0=performance.now();let i=0,last=0,made=1;
 while(i<o.total-1&&!o.stopped()&&!err){await new Promise(requestAnimationFrame);const q=Math.min(o.total-1,Math.floor((performance.now()-t0)*o.fps/1000));if(q<=i)continue;i=q;o.draw(i);push?.();made++;const n=performance.now();if(n-last>120){last=n;o.step(i/o.total)}}
 await new Promise(k=>setTimeout(k,1000/o.fps));r.stop();await end;await chain;for(const x of st.getTracks())x.stop();if(err)throw err;return o.stopped()?null:{size,frames:made,codec:t.includes('mp4')?'H.264':'VP9'}};
/* legge l'immagine dalla scheda video senza aspettarla. Passare il canvas intero al codificatore lo fa attendere a ogni fotogramma la fine dei disegni in coda: con la scheda al limite ne restano metà.
   Qui la scheda copia, riduce e converte in NV12 (un byte e mezzo per pixel) in un buffer suo, e si raccoglie qualche istante dopo, più letture insieme. null se WebGL2 non c'è: si passa il canvas */
const VS='#version 300 es\nvoid main(){gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0,1);}',FS=`#version 300 es
precision highp float;uniform sampler2D t;uniform vec2 s;uniform vec4 r;out vec4 o;
vec3 c(vec2 p){vec2 q=(vec2(p.x,s.y-p.y)-r.xy)/r.zw;return any(lessThan(q,vec2(0)))||any(greaterThan(q,vec2(1)))?vec3(0):texture(t,q).rgb;}
float y(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec2 k(vec2 p){vec3 v=c(p);float l=y(v);return vec2((v.b-l)/1.8556,(v.r-l)/1.5748)*(224./255.)+128./255.;}
void main(){vec2 p=floor(gl_FragCoord.xy);if(p.y<s.y){vec2 q=vec2(p.x*4.+.5,p.y+.5);o=vec4(y(c(q)),y(c(q+vec2(1,0))),y(c(q+vec2(2,0))),y(c(q+vec2(3,0))))*(219./255.)+16./255.;}
else{float v=(p.y-s.y)*2.+1.;o=vec4(k(vec2(p.x*4.+1.,v)),k(vec2(p.x*4.+3.,v)));}}`;
const reader=(c,o,got)=>{const gl=c.getContext('webgl2');if(!gl||o.w%4||o.h%2||gl.isContextLost())return false;const G=gl,W=o.w/4,H=o.h*1.5,n=o.w*H,D=new Uint8Array(n),free=[],busy=[];
 const sh=(k,s)=>{const q=G.createShader(k);G.shaderSource(q,s);G.compileShader(q);return q},pr=G.createProgram();for(const q of[sh(G.VERTEX_SHADER,VS),sh(G.FRAGMENT_SHADER,FS)]){G.attachShader(pr,q);G.deleteShader(q)}G.linkProgram(pr);if(!G.getProgramParameter(pr,G.LINK_STATUS)){G.deleteProgram(pr);return false}
 const va=G.createVertexArray(),tx=G.createTexture(),rb=G.createRenderbuffer(),fb=G.createFramebuffer(),[uS,uR]=['s','r'].map(k=>G.getUniformLocation(pr,k));let tw=0,th=0;
 G.bindRenderbuffer(G.RENDERBUFFER,rb);G.renderbufferStorage(G.RENDERBUFFER,G.RGBA8,W,H);G.bindRenderbuffer(G.RENDERBUFFER,null);G.bindFramebuffer(G.FRAMEBUFFER,fb);G.framebufferRenderbuffer(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.RENDERBUFFER,rb);G.bindFramebuffer(G.FRAMEBUFFER,null);
 for(let i=0;i<6;i++){const b=G.createBuffer();free.push({b})}o.reset();
 const R={get full(){return!free.length},
  /* le letture pronte, in ordine. false se il browser non accetta queste immagini */poll(){try{while(busy.length){const q=busy[0],r=G.clientWaitSync(q.f,0,0);if(r!==G.ALREADY_SIGNALED&&r!==G.CONDITION_SATISFIED)break;G.deleteSync(q.f);busy.shift();free.push(q);G.bindBuffer(G.PIXEL_PACK_BUFFER,q.b);G.getBufferSubData(G.PIXEL_PACK_BUFFER,0,D);G.bindBuffer(G.PIXEL_PACK_BUFFER,null);got(D,q.i,q.at)}return true}catch(e){console.warn('video',e);R.free();return false}},
  /* va chiamata quando sul canvas c'è l'immagine finita; alla fine three.js ritrova il suo stato */take(c,i,at){const q=free.pop(),w=c.width,h=c.height;G.bindFramebuffer(G.FRAMEBUFFER,null);G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,tx);
   if(tw!==w||th!==h){tw=w;th=h;G.texImage2D(G.TEXTURE_2D,0,G.RGB8,w,h,0,G.RGB,G.UNSIGNED_BYTE,null);for(const[a,b]of[[G.TEXTURE_MIN_FILTER,G.LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR],[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE]])G.texParameteri(G.TEXTURE_2D,a,b)}
   G.copyTexSubImage2D(G.TEXTURE_2D,0,0,0,0,0,w,h);const z=Math.min(o.w/w,o.h/h);let a=w*z,b=h*z;if(o.w-a<4)a=o.w;if(o.h-b<4)b=o.h;
   G.bindFramebuffer(G.FRAMEBUFFER,fb);for(const e of[G.BLEND,G.DEPTH_TEST,G.CULL_FACE,G.SCISSOR_TEST,G.STENCIL_TEST])G.disable(e);G.colorMask(true,true,true,true);G.viewport(0,0,W,H);G.useProgram(pr);G.bindVertexArray(va);G.uniform2f(uS,o.w,o.h);G.uniform4f(uR,(o.w-a)/2,(o.h-b)/2,a,b);G.drawArrays(G.TRIANGLES,0,3);
   G.bindBuffer(G.PIXEL_PACK_BUFFER,q.b);/* memoria nuova ogni volta: riscrivere quella di prima fa brontolare Chrome in console */G.bufferData(G.PIXEL_PACK_BUFFER,n,G.STREAM_READ);G.pixelStorei(G.PACK_ALIGNMENT,4);G.readPixels(0,0,W,H,G.RGBA,G.UNSIGNED_BYTE,0);G.bindBuffer(G.PIXEL_PACK_BUFFER,null);G.bindFramebuffer(G.FRAMEBUFFER,null);G.bindVertexArray(null);q.f=G.fenceSync(G.SYNC_GPU_COMMANDS_COMPLETE,0);G.flush();q.i=i;q.at=at;busy.push(q);o.reset()},
  async end(){for(let i=0;busy.length&&i<100;i++){if(!R.poll())return;if(busy.length)await new Promise(r=>setTimeout(r,10))}R.free()},
  free(){for(const q of busy)G.deleteSync(q.f);for(const q of[...free,...busy])G.deleteBuffer(q.b);free.length=busy.length=0;G.deleteTexture(tx);G.deleteRenderbuffer(rb);G.deleteFramebuffer(fb);G.deleteVertexArray(va);G.deleteProgram(pr)}};return R};
/* ---------- lo schermo, mentre si gioca ----------
   o: w, h, fps (0 = ogni immagine disegnata, col suo istante vero), bits. grab(canvas, secondi) va chiamata appena l'immagine è pronta e torna subito:
   il tempo è diviso in caselle da 1/fps e si prende un'immagine per casella, quindi 30 fps nel file non toccano il ritmo del gioco */
const screen=async(k,o)=>{const N=o.fps,own=document.createElement('canvas');own.width=o.w;own.height=o.h;const x=own.getContext('2d',{alpha:false});let next=0,t0=-1,over=false;
 /* il file ha una misura sola: se la finestra cambia forma restano le bande nere, non un'immagine schiacciata */
 const copy=c=>{const s=Math.min(o.w/c.width,o.h/c.height);let w=c.width*s,h=c.height*s;if(o.w-w<4)w=o.w;if(o.h-h<4)h=o.h;if(w<o.w||h<o.h){x.fillStyle='#000';x.fillRect(0,0,o.w,o.h)}x.imageSmoothingQuality='medium';x.drawImage(c,(o.w-w)/2,(o.h-h)/2,w,h);return own};
 /* la casella di questo istante, -1 se è già presa */const slot=t=>{if(t0<0)t0=t;const q=(t-t0)*N;return!next?0:q<next-.25?-1:Math.max(next,Math.floor(q+.25))};
 if(k.c){const out=memory(2e6),mx=muxer(out,o.w,o.h,N);await mx.open();const J=coder(k.c,mx),E=J.E;E.configure(k.c);let prev=null,key=-9,last=-1,via=null;const us=v=>Math.round(v*1e6),T=at=>({timestamp:us(at),...(N?{duration:us(1/N)}:{})});
  const put=(f,t)=>{const K=t-key>=2;if(K)key=t;try{E.encode(f,{keyFrame:K})}finally{f.close()}};
  /* un'immagine per la casella i. Se il gioco è andato più piano del video si ripete quella di prima, così il file tiene il suo ritmo */
  const take=(f,i,at)=>{if(N){if(prev&&i-last<N/2)for(let q=last+1;q<i&&E.encodeQueueSize<10;q++)put(new VideoFrame(prev,T(q/N)),q/N);last=i;prev?.close();prev=f.clone()}put(f,at)};
  const plain=(c,i,at)=>take(new VideoFrame(c.width===o.w&&c.height===o.h?c:copy(c),{...T(at),alpha:'discard'}),i,at);
  return{get err(){return J.err},hold(){},grab(c,t){if(over||J.err||E.state!=='configured')return;if(via===null)via=reader(c,o,(D,i,at)=>{/* il codificatore può essersi chiuso mentre la lettura era in coda */if(E.state!=='configured')return;take(new VideoFrame(D,{format:'NV12',codedWidth:o.w,codedHeight:o.h,colorSpace:{primaries:'bt709',transfer:'bt709',matrix:'bt709',fullRange:false},...T(at)}),i,at)});
    if(via&&!via.poll())via=false;if(E.encodeQueueSize>9||via&&via.full)return;let i=0,at;if(N){i=slot(t);if(i<0)return;next=i+1;at=i/N}else{if(t0<0)t0=t;at=t-t0}if(via)via.take(c,i,at);else plain(c,i,at)},
   /* chiude e restituisce il file. Se il codificatore si è rotto a metà si salva quello che c'è */async stop(){over=true;if(via)await via.end();try{if(E.state==='configured')await E.flush()}catch{}await J.chain;prev?.close();if(E.state!=='closed')E.close();if(!mx.frames)return null;const size=await mx.close();return{blob:out.blob(k.type),size,frames:mx.frames}}}}
 /* senza WebCodecs: una tela a parte, ridisegnata solo quando serve */
 let st=own.captureStream(0),tr=st.getVideoTracks()[0];const push=tr?.requestFrame?()=>tr.requestFrame():null;if(!push){tr?.stop();st=own.captureStream()}const r=new MediaRecorder(st,{mimeType:k.t,videoBitsPerSecond:o.bits}),L=[];let err=null,n=0;r.ondataavailable=e=>{if(e.data.size)L.push(e.data)};r.onerror=e=>{err=e.error||e};const end=new Promise(q=>{r.onstop=q});
 return{get err(){return err},hold(v){try{if(v&&r.state==='recording')r.pause();else if(!v&&r.state==='paused')r.resume()}catch{}},grab(c,t){if(over||err)return;if(N){const i=slot(t);if(i<0)return;next=i+1}copy(c);if(r.state==='inactive')r.start(1000);push?.();n++},
  async stop(){over=true;if(r.state!=='inactive'){r.stop();await end}for(const q of st.getTracks())q.stop();if(!L.length)return null;const blob=new Blob(L,{type:k.type});return{blob,size:blob.size,frames:n,lost:0}}}};
return{pick,folder,kind,target,run,muxer,screen,save,saveAs}})();
