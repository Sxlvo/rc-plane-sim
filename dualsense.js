/* DualSense della PS5 collegato direttamente con WebHID: grilletti adattivi e barra luminosa. È tutto facoltativo:
   dove WebHID non c'è (Safari, Firefox, telefoni) o il controller è un altro, il modulo resta fermo e non scrive niente.
   I motori della vibrazione non si toccano: li muove il gioco con la Gamepad API. */
const DSense=(()=>{
const SONY=0x054c,IDS=[0x0ce6,0x0df2],hid=(()=>{try{if(!navigator.hid)return null;const p=document.permissionsPolicy||document.featurePolicy;return p?.allowsFeature?.('hid')===false?null:navigator.hid}catch{return null}})();
/* CRC-32 dei pacchetti Bluetooth: conta anche il byte 0xA2, che non si spedisce */
const TB=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;TB[i]=c}
const crc=(id,d,n)=>{let c=0xffffffff;c=TB[(c^0xa2)&255]^(c>>>8);c=TB[(c^id)&255]^(c>>>8);for(let i=0;i<n;i++)c=TB[(c^d[i])&255]^(c>>>8);return(c^0xffffffff)>>>0};
/* effetti dei grilletti, scritti in 11 byte da o. Le zone sono dieci, da 0 (lasciato) a 9 (a fondo) */
const off=(d,o)=>{d.fill(0,o,o+11);d[o]=5};
const zones=(d,o,mode,from,f)=>{d.fill(0,o,o+11);let z=0,w=0;for(let i=from;i<10;i++){z|=1<<i;w+=(f-1)*2**(3*i)}d[o]=mode;d[o+1]=z&255;d[o+2]=z>>8;for(let k=0;k<4;k++)d[o+3+k]=Math.floor(w/2**(8*k))&255};
const resist=(d,o,from,f)=>zones(d,o,0x21,from,f),vibra=(d,o,from,f,hz)=>{zones(d,o,0x26,from,f);d[o+9]=hz},
 scatto=(d,o,a,b,f)=>{d.fill(0,o,o+11);const z=1<<a|1<<b;d[o]=0x25;d[o+1]=z&255;d[o+2]=z>>8;d[o+3]=f-1};
/* R2: 0 spento, 1 pronta, 2 spara (con la cadenza), 3 surriscaldata: bloccato, 4 di nuovo pronta. L2: 0 spento, 1 scatto netto, 2 scatto leggero (manca l'aggancio), 3 missili finiti: bloccato */
const R2=(d,o,k,hz)=>k===1?resist(d,o,2,2):k===2?vibra(d,o,2,7,hz):k===3?resist(d,o,1,8):k===4?vibra(d,o,0,5,32):off(d,o),
 L2=(d,o,k)=>k===1?scatto(d,o,2,5,8):k===2?scatto(d,o,3,6,3):k===3?resist(d,o,0,8):off(d,o);
let dev=null,bt=false,size=47,seq=0,first=true,busy=false,dirty=false,sent=0,tm=0,r=0,hz=0,l=0,rgb=0x0070ff,buf=null,say=()=>{};
/* il pacchetto: 47 byte comuni, che via USB (0x02) partono da soli e via Bluetooth (0x31) stanno dentro 77 byte con numero d'ordine e CRC */
const fill=()=>{const d=buf,o=bt?2:0;d.fill(0);if(bt){d[0]=(seq&15)<<4;seq++;d[1]=0x10}d[o]=0x0c;/* solo i due grilletti */d[o+1]=0x04;/* e la barra luminosa */R2(d,o+10,r,hz);L2(d,o+21,l);if(first){d[o+38]=2;d[o+41]=2}/* la prima volta si spegne l'animazione azzurra di avvio */d[o+44]=rgb>>16&255;d[o+45]=rgb>>8&255;d[o+46]=rgb&255;if(bt){const c=crc(0x31,d,73);d[73]=c&255;d[74]=c>>>8&255;d[75]=c>>>16&255;d[76]=c>>>24}return d};
/* un invio alla volta e non più di uno ogni 20 millesimi: se nel frattempo cambia qualcosa, parte l'ultimo stato */
const send=()=>{if(!dev||busy){dirty=true;return}const w=sent+20-performance.now();if(w>0){dirty=true;if(!tm)tm=setTimeout(()=>{tm=0;if(dirty)send()},w);return}busy=true;dirty=false;sent=performance.now();dev.sendReport(bt?0x31:2,fill()).then(()=>{first=false},()=>lost()).finally(()=>{busy=false;if(dirty)send()})};
const lost=()=>{if(!dev)return;dev=null;say()};
/* una sola apertura alla volta: il clic e l'evento di collegamento possono arrivare insieme */let op=null;const open=q=>op||(op=open1(q).finally(()=>{op=null}));
const open1=async q=>{if(dev||!q)return false;try{if(!q.opened)await q.open();const out=(q.collections||[]).flatMap(c=>c.outputReports||[]),u=out.find(p=>p.reportId===2);bt=!u&&out.some(p=>p.reportId===0x31);const bits=(u?.items||[]).reduce((a,i)=>a+(i.reportSize||0)*(i.reportCount||0),0);size=bt?77:Math.max(47,bits>>3);/* appena associato via Bluetooth il controller accetta i pacchetti 0x31 solo dopo che gli si è chiesta la calibrazione (rapporto 0x05) */if(bt)await Promise.race([q.receiveFeatureReport(5).catch(()=>{}),new Promise(r=>setTimeout(r,600))]);if(!q.opened)return false;buf=new Uint8Array(size);dev=q;first=true;seq=0;r=l=0;send();say();return true}catch{return false}};
const mine=q=>q.vendorId===SONY&&IDS.includes(q.productId);
if(hid){hid.addEventListener('disconnect',e=>{if(e.device===dev)lost()});hid.addEventListener('connect',e=>{if(Store.get('dsense')&&mine(e.device))open(e.device)});
 /* alla chiusura della pagina i grilletti tornano normali */addEventListener('pagehide',()=>{if(dev){r=l=0;dev.sendReport(bt?0x31:2,fill()).catch(()=>{})}})}
return{ok:!!hid,get on(){return!!dev},get bt(){return bt},watch(f){say=f},
 /* controller già autorizzato in passato: si ricollega da solo */
 async back(){if(!hid||!Store.get('dsense'))return;try{open((await hid.getDevices()).find(mine))}catch{}},
 /* va chiamato da un clic: il browser chiede quale controller. Dice com'è andata: 'ok', 'no' (annullato), 'err' */
 async ask(){if(!hid)return'err';try{const L=await hid.requestDevice({filters:IDS.map(p=>({vendorId:SONY,productId:p}))});if(!L.length)return'no';Store.set('dsense',true);return await open(L[0])||dev?'ok':'err'}catch{return'err'}},
 async bye(){Store.set('dsense',false);const q=dev;if(!q)return;r=l=0;try{await q.sendReport(bt?0x31:2,fill())}catch{}dev=null;try{await q.close()}catch{}say()},
 /* stato dei grilletti e colore: si spedisce solo se è cambiato */
 set(r2,f,l2,c){if(!dev||r2===r&&f===hz&&l2===l&&c===rgb)return;r=r2;hz=f;l=l2;rgb=c;send()}}})();
