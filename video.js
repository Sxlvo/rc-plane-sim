/* Dal disegno al file video, senza mai disturbare il volo: si usa solo quando la clip si esporta.
   Con WebCodecs ogni fotogramma è disegnato e codificato con calma, quindi il video ha esattamente i fotogrammi chiesti anche su un computer lento.
   Dove WebCodecs non c'è si registra il canvas in tempo reale con captureStream(fps) e MediaRecorder. */
const Video=(()=>{
/* ---------- contenitore MP4: una sola traccia video ---------- */
const u32=v=>[v>>>24&255,v>>>16&255,v>>>8&255,v&255],u16=v=>[v>>8&255,v&255],u64=v=>[...u32(Math.floor(v/4294967296)),...u32(v>>>0)],str=s=>[...s].map(c=>c.charCodeAt(0));
const box=(t,...L)=>{let n=8;for(const l of L)n+=l.length;const o=new Uint8Array(n);o.set(u32(n),0);o.set(str(t),4);let i=8;for(const l of L){o.set(l,i);i+=l.length}return o},full=(t,v,f,...L)=>box(t,[v,f>>16&255,f>>8&255,f&255],...L);
const tab=(L,f,w)=>{const o=new Uint8Array(L.length*w);for(let i=0;i<L.length;i++)o.set(f(L[i],i),i*w);return o},MX=[...u32(65536),...u32(0),...u32(0),...u32(0),...u32(65536),...u32(0),...u32(0),...u32(0),...u32(0x40000000)];
const FTYP=box('ftyp',str('isom'),u32(512),str('isomiso2avc1mp41'));
/* a: {w, h, fps, name 'avc1' o 'vp09', conf Uint8Array, z grandezze, o posizioni nel file, k indici dei fotogrammi chiave, c scarti di presentazione} */
const moov=a=>{const N=a.z.length,S=1000,ts=a.fps*S,d=N*S,ms=Math.round(N/a.fps*1000);
 const conf=a.name==='avc1'?box('avcC',a.conf):full('vpcC',1,0,a.conf),ent=box(a.name,[0,0,0,0,0,0],u16(1),new Uint8Array(16),u16(a.w),u16(a.h),u32(0x480000),u32(0x480000),u32(0),u16(1),new Uint8Array(32),u16(24),[255,255],conf,box('colr',str('nclx'),u16(1),u16(1),u16(1),[0]));
 const stbl=box('stbl',full('stsd',0,0,u32(1),ent),full('stts',0,0,u32(1),u32(N),u32(S)),...(a.c.some(v=>v)?[full('ctts',1,0,u32(N),tab(a.c,v=>[...u32(1),...u32(Math.round(v*S)|0)],8))]:[]),full('stss',0,0,u32(a.k.length),tab(a.k,u32,4)),full('stsc',0,0,u32(1),u32(1),u32(1),u32(1)),full('stsz',0,0,u32(0),u32(N),tab(a.z,u32,4)),full('co64',0,0,u32(N),tab(a.o,u64,8)));
 return box('moov',full('mvhd',0,0,u32(0),u32(0),u32(1000),u32(ms),u32(65536),u16(256),new Uint8Array(10),MX,new Uint8Array(24),u32(2)),
  box('trak',full('tkhd',0,3,u32(0),u32(0),u32(1),u32(0),u32(ms),new Uint8Array(16),MX,u32(a.w*65536),u32(a.h*65536)),
   box('mdia',full('mdhd',0,0,u32(0),u32(0),u32(ts),u32(d),u16(0x55c4),u16(0)),full('hdlr',0,0,u32(0),str('vide'),new Uint8Array(12),str('Skyfair'),[0]),box('minf',full('vmhd',0,1,new Uint8Array(8)),box('dinf',full('dref',0,0,u32(1),full('url ',0,1))),stbl))))};
/* scrive man mano: intestazione, fotogrammi uno dopo l'altro, in fondo l'indice. out: write(byte), patch(posizione, byte) */
const muxer=(out,w,h,fps)=>{const z=[],o=[],k=[],tsL=[];let at=0,conf=null,name='avc1';const put=async b=>{const p=at;at+=b.length;await out.write(b);return p};
 return{async open(){await put(FTYP);await put(new Uint8Array([0,0,0,1,...str('mdat'),0,0,0,0,0,0,0,0]))},
  async add(data,key,ts,cf,nm){if(cf&&!conf){conf=cf;name=nm}if(key)k.push(z.length+1);z.push(data.length);tsL.push(ts);o.push(await put(data))},
  async close(){const m=at-FTYP.length;await out.patch(FTYP.length+8,new Uint8Array(u64(m)));/* i fotogrammi arrivano in ordine di decodifica: se il codificatore li riordina serve lo scarto */await put(moov({w,h,fps,name,conf,z,o,k,c:tsL.map((t,i)=>Math.round(t*fps/1e6)-i)}));return at},get frames(){return z.length},get name(){return name}}};

/* ---------- dove finisce il file ---------- */
/* il selettore di cartelle c'è solo in Chrome ed Edge su computer, e non dentro un riquadro di un altro sito */
const pick=(()=>{try{return window.self===window.top&&isSecureContext&&typeof showSaveFilePicker==='function'&&typeof showDirectoryPicker==='function'}catch{return false}})();
const db=(f,w='readonly')=>new Promise((ok,no)=>{const r=indexedDB.open('rcps-video',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onerror=()=>no(r.error);r.onsuccess=()=>{const d=r.result,t=d.transaction('k',w),q=f(t.objectStore('k'));t.oncomplete=()=>{d.close();ok(q?.result)};t.onerror=()=>{d.close();no(t.error)}}});
let dir=null;const folder={get name(){return dir?.name||''},async load(){if(!pick)return;try{const d=await db(s=>s.get('dir'));if(d?.kind==='directory')dir=d}catch{}},
 /* da un clic. false se si annulla */async choose(){try{dir=await showDirectoryPicker({id:'rcps',mode:'readwrite',startIn:'videos'})}catch{return false}try{await db(s=>s.put(dir,'dir'),'readwrite')}catch{}return true}};
/* in memoria: a blocchi da 8 MB, che il browser può spostare su disco */
const memory=()=>{let L=[],big=[],n=0,at=0;const P=[];const flush=()=>{if(L.length){big.push(new Blob(L));L=[];n=0}};return{async write(b){L.push(b);n+=b.length;at+=b.length;if(n>8e6)flush()},async patch(p,b){P.push([p,b])},async done(name,type){flush();const B=new Blob(big),parts=[];let o=0;for(const[p,b]of P.sort((x,y)=>x[0]-y[0])){parts.push(B.slice(o,p),b);o=p+b.length}parts.push(B.slice(o));const u=URL.createObjectURL(new Blob(parts,{type})),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);return{where:'down',name}},async drop(){L=[];big=[]}}};
const onDisk=async(h,where,label)=>{const w=await h.createWritable();return{write:b=>w.write(b),patch:(p,b)=>w.write({type:'write',position:p,data:b}).then(()=>0),async done(name){await w.close();return{where,name:h.name||name,label}},async drop(){try{await w.abort()}catch{}}}};
/* mode: 'down' nei download, 'ask' chiede ogni volta, 'dir' nella cartella scelta. Restituisce null se chi salva annulla */
const target=async(mode,name,type)=>{if(!pick||mode==='down')return memory();
 if(mode==='ask')try{return await onDisk(await showSaveFilePicker({suggestedName:name,startIn:'videos',types:[{description:'Video',accept:{[type]:[name.slice(name.lastIndexOf('.'))]}}]}),'file','')}catch(e){if(e?.name==='AbortError')return null;return memory()}
 try{if(!dir)return memory();const o={mode:'readwrite'};if(await dir.queryPermission(o)!=='granted'&&await dir.requestPermission(o)!=='granted')return memory();let n=name;/* mai sopra un file che c'è già */for(let i=2;i<99;i++){try{await dir.getFileHandle(n)}catch(e){if(e?.name==='NotFoundError')break;throw e}n=name.replace(/(\.\w+)$/,`-${i}$1`)}return await onDisk(await dir.getFileHandle(n,{create:true}),'dir',dir.name)}catch{return memory()}};

/* ---------- codifica ---------- */
/* H.264 col livello giusto per grandezza e ritmo; VP9 dove manca */
const codecs=(w,h,fps)=>{const mb=Math.ceil(w/16)*Math.ceil(h/16),s=mb*fps,l=mb<=3600&&s<=108000?'1f':mb<=3600&&s<=216000?'20':mb<=8192&&s<=245760?'28':mb<=8704&&s<=522240?'2a':mb<=22080&&s<=589824?'32':mb<=36864&&s<=983040?'33':'34',v=mb<=3600?'31':mb<=8704?'41':mb<=36864?'51':'61';return['avc1.6400'+l,'avc1.4d00'+l,'avc1.4200'+l,'vp09.00.'+v+'.08']};
const choose=async(w,h,fps,bits)=>{if(typeof VideoEncoder!=='function'||typeof VideoFrame!=='function')return null;for(const codec of codecs(w,h,fps))for(const bitrateMode of['constant','variable']){const c={codec,width:w,height:h,bitrate:bits,framerate:fps,bitrateMode,latencyMode:'quality',...(codec[0]==='a'?{avc:{format:'avc'}}:{})};try{if((await VideoEncoder.isConfigSupported(c)).supported)return c}catch{}}return null};
const vpc=c=>{const p=c.split('.').map(Number);return new Uint8Array([p[1]||0,p[2]||41,(p[3]||8)<<4|2,1,1,1,0,0])};
/* lascia respirare la pagina fra un fotogramma e l'altro, anche se la scheda è nascosta */
const ch=new MessageChannel(),wait=[];ch.port1.onmessage=()=>wait.shift()?.();const breathe=()=>new Promise(r=>{wait.push(r);ch.port2.postMessage(0)});
const recTypes=()=>typeof MediaRecorder==='function'&&HTMLCanvasElement.prototype.captureStream?['video/mp4;codecs=avc1.64002a','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'].filter(t=>MediaRecorder.isTypeSupported(t)):[];
/* come si esporterà qui: 'mp4', 'webm' oppure '' se il browser non sa farlo */
const kind=async(w,h,fps,bits)=>{const c=await choose(w,h,fps,bits);if(c)return{c,ext:'mp4',type:'video/mp4'};const t=recTypes()[0];return t?{t,ext:t.includes('mp4')?'mp4':'webm',type:t.split(';')[0]}:null};
/* o: canvas, w, h, fps, bits, total (fotogrammi), draw(i) disegna il fotogramma i, out destinazione, step(frazione), stopped() */
const run=async(k,o)=>k.c?codec(k.c,o):live(k.t,o);
const codec=async(c,o)=>{const mx=muxer(o.out,o.w,o.h,o.fps);await mx.open();let err=null,chain=Promise.resolve(),last=0;const E=new VideoEncoder({error:e=>{err=e},output:(ck,m)=>{const b=new Uint8Array(ck.byteLength);ck.copyTo(b);const d=m?.decoderConfig,nm=c.codec[0]==='a'?'avc1':'vp09',cf=d&&(nm==='avc1'?d.description&&new Uint8Array(d.description instanceof ArrayBuffer?d.description:d.description.buffer.slice(d.description.byteOffset,d.description.byteOffset+d.description.byteLength)):vpc(d.codec||c.codec)),key=ck.type==='key',ts=ck.timestamp;chain=chain.then(()=>mx.add(b,key,ts,cf,nm)).catch(e=>{err=err||e})}});
 try{E.configure(c);for(let i=0;i<o.total;i++){if(err)throw err;if(o.stopped())return null;o.draw(i);const f=new VideoFrame(o.canvas,{timestamp:Math.round(i*1e6/o.fps),duration:Math.round(1e6/o.fps),alpha:'discard'});E.encode(f,{keyFrame:i%(o.fps*2)===0});f.close();do await breathe();while(E.encodeQueueSize>3&&!err);if(i%8===7)await chain;const n=performance.now();if(n-last>120){last=n;o.step(i/o.total);await new Promise(r=>setTimeout(r))}}
  await E.flush();await chain;if(err)throw err;const size=await mx.close();return{size,frames:mx.frames,codec:mx.name==='avc1'?'H.264':'VP9'}}finally{if(E.state!=='closed')E.close()}};
/* senza WebCodecs: in tempo reale, un fotogramma ogni 1/fps secondi */
const live=async(t,o)=>{let st=o.canvas.captureStream(0),tr=st.getVideoTracks()[0];const push=tr?.requestFrame?()=>tr.requestFrame():null;if(!push){tr?.stop();st=o.canvas.captureStream(o.fps)}const r=new MediaRecorder(st,{mimeType:t,videoBitsPerSecond:o.bits});let size=0,chain=Promise.resolve(),err=null;r.ondataavailable=e=>{if(!e.data.size)return;size+=e.data.size;chain=chain.then(async()=>o.out.write(new Uint8Array(await e.data.arrayBuffer()))).catch(x=>{err=x})};const end=new Promise(k=>{r.onstop=k});o.draw(0);r.start(1000);push?.();const t0=performance.now();let i=0,last=0,made=1;
 while(i<o.total-1&&!o.stopped()&&!err){await new Promise(requestAnimationFrame);const q=Math.min(o.total-1,Math.floor((performance.now()-t0)*o.fps/1000));if(q<=i)continue;i=q;o.draw(i);push?.();made++;const n=performance.now();if(n-last>120){last=n;o.step(i/o.total)}}
 await new Promise(k=>setTimeout(k,1000/o.fps));r.stop();await end;await chain;for(const x of st.getTracks())x.stop();if(err)throw err;return o.stopped()?null:{size,frames:made,codec:t.includes('mp4')?'H.264':'VP9'}};
return{pick,folder,kind,target,run,muxer}})();
