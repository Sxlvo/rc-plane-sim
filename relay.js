/* Trasporto: messaggi brevi via WebSocket cifrato (WSS) attraverso un relay MQTT 3.1.1.
   I browser parlano solo con il relay, mai fra loro: nessuno vede l'indirizzo IP degli altri.
   Bastano quattro tipi di pacchetto (connessione, iscrizione, pubblicazione, ping), quindi niente librerie. */
const Relay=(()=>{
const MAX=2048,enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]},hex=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(v=>v.toString(16).padStart(2,'0')).join('');
const packet=(type,...parts)=>{let n=0;for(const p of parts)n+=p.length;const L=[];let v=n;do{let b=v%128;v=v>>7;if(v)b|=128;L.push(b)}while(v);const o=new Uint8Array(1+L.length+n);o[0]=type;o.set(L,1);let i=1+L.length;for(const p of parts){o.set(p,i);i+=p.length}return o};
/* on: {open(), message(argomento, byte), close()} */
return function connect(url,topic,on){if(!/^wss:\/\//.test(url)&&!/^ws:\/\/(localhost|127\.0\.0\.1)[:/]/.test(url))throw new Error('wss');
 let ws=null,buf=new Uint8Array(0),ready=false,done=false,ping=0;const end=()=>{if(done)return;done=true;clearInterval(ping);clearTimeout(slow);try{ws.close()}catch{}on.close()};
 ws=new WebSocket(url,'mqtt');ws.binaryType='arraybuffer';const slow=setTimeout(()=>{if(!ready)end()},5000);
 const send=p=>{if(ws.readyState===1&&ws.bufferedAmount<65536)ws.send(p)};
 ws.onopen=()=>send(packet(0x10,str('MQTT'),[4,2,0,40],str('r'+hex(10))));ws.onerror=ws.onclose=end;
 ws.onmessage=e=>{if(!(e.data instanceof ArrayBuffer)||done)return;const a=new Uint8Array(e.data);if(buf.length+a.length>65536)return end();if(buf.length){const j=new Uint8Array(buf.length+a.length);j.set(buf);j.set(a,buf.length);buf=j}else buf=a;
  for(;;){if(buf.length<2)return;let n=0,k=1,m=1,b;do{if(k>4)return end();if(k>=buf.length)return;b=buf[k++];n+=(b&127)*m;m*=128}while(b&128);if(n>MAX)return end();if(buf.length<k+n)return;const type=buf[0]>>4,fl=buf[0]&15,body=buf.subarray(k,k+n);buf=buf.slice(k+n);
   if(type===2){if(body[1]!==0)return end();send(packet(0x82,[0,1],str(topic+'/+'),[0]))}
   else if(type===9){if(body[2]>2)return end();if(!ready){ready=true;clearTimeout(slow);ping=setInterval(()=>send(packet(0xC0)),20000);on.open()}}
   else if(type===3&&!(fl&6)){const l=body[0]<<8|body[1];if(l+2>body.length)continue;let t;try{t=dec.decode(body.subarray(2,2+l))}catch{continue}if(t.startsWith(topic+'/'))on.message(t.slice(topic.length+1),body.slice(2+l))}}};
 return{publish(id,data){if(ready&&!done)send(packet(0x30,str(topic+'/'+id),data))},close:()=>{on.close=()=>{};if(ready)send(packet(0xE0));end()},get open(){return ready&&!done}}}})();
