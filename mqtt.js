window.SvoiRelay=(()=>{
 const url='wss://broker.emqx.io:8084/mqtt',enc=new TextEncoder(),dec=new TextDecoder()
 let sharedKey,sendQueue=Promise.resolve()
 const to64=a=>{let s='';for(const b of a)s+=String.fromCharCode(b);return btoa(s)}
 const from64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 function setKey(secret){const raw=Uint8Array.from(secret.match(/../g),x=>parseInt(x,16));sharedKey=crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])}
 const utf8=s=>{const b=enc.encode(s);return [b.length>>8,b.length&255,...b]}
 const varint=n=>{const a=[];do{let b=n%128;n=Math.floor(n/128);if(n)b|=128;a.push(b)}while(n);return a}
 const packet=(head,body)=>new Uint8Array([head,...varint(body.length),...body])
 const string=s=>utf8(s)
 function open(id,handlers){
  let ws,ready=false,closed=false,retry=0,nextId=0,buffer=new Uint8Array(0),reconnectTimer,pingTimer
  const pending=new Map(),api={get ready(){return ready},publish,subscribe,close}
  function send(data){if(ws?.readyState===WebSocket.OPEN)ws.send(data)}
  function append(data){let bytes;if(data instanceof ArrayBuffer)bytes=new Uint8Array(data);else if(ArrayBuffer.isView(data))bytes=new Uint8Array(data.buffer,data.byteOffset,data.byteLength);else if(typeof Blob!=='undefined'&&data instanceof Blob){data.arrayBuffer().then(append);return}else return;buffer=new Uint8Array([...buffer,...bytes]);parse()}
  function connectPacket(){const body=[...string('MQTT'),4,2,0,35,...string(id)];send(packet(0x10,body))}
  function dial(){
   if(closed)return
   try{ws=new WebSocket(url,['mqtt']);ws.binaryType='arraybuffer'}catch{retrySoon();return}
   ws.onopen=connectPacket
   ws.onmessage=e=>append(e.data)
   ws.onerror=()=>{}
   ws.onclose=()=>{clearInterval(pingTimer);ready=false;if(!closed){handlers.status?.(false,'Сервер связи недоступен. Повторяем подключение…');retrySoon()}}
  }
  function retrySoon(){if(closed||reconnectTimer)return;reconnectTimer=setTimeout(()=>{reconnectTimer=null;retry=Math.min(retry+1,5);dial()},Math.min(8000,800*2**retry))}
  function parse(){
   while(buffer.length>=2){let mult=1,len=0,i=1,b;do{if(i>=buffer.length)return;b=buffer[i++];len+=(b&127)*mult;mult*=128}while(b&128);if(buffer.length<i+len)return
    const type=buffer[0]>>4,body=buffer.slice(i,i+len);buffer=buffer.slice(i+len)
    if(type===2){if(body[1]!==0){ws.close();continue}ready=true;retry=0;handlers.status?.(true);handlers.ready?.(api);clearInterval(pingTimer);pingTimer=setInterval(()=>send(new Uint8Array([0xc0,0])),20000)}
    else if(type===9){const key=body[0]*256+body[1],fn=pending.get(key);pending.delete(key);fn?.()}
    else if(type===3){const n=body[0]*256+body[1],topic=dec.decode(body.slice(2,2+n)),text=dec.decode(body.slice(2+n));receiveQueue=receiveQueue.then(async()=>{const envelope=JSON.parse(text),packed=from64(envelope.cipher),iv=packed.slice(0,12),cipher=packed.slice(12),key=await sharedKey,plain=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,cipher);handlers.message?.(topic,JSON.parse(dec.decode(plain)))}).catch(()=>{})}
   }
  }
  function subscribe(topic,fn){if(!ready)return;nextId=nextId%65535+1;pending.set(nextId,fn);send(packet(0x82,[nextId>>8,nextId&255,...string(topic),0]))}
  function publish(topic,value){sendQueue=sendQueue.then(async()=>{if(!ready)return false;try{const key=await sharedKey,iv=crypto.getRandomValues(new Uint8Array(12)),cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(value)))),packed=new Uint8Array(iv.length+cipher.length);packed.set(iv);packed.set(cipher,iv.length);const body=[...string(topic),...enc.encode(JSON.stringify({cipher:to64(packed)}))];send(packet(0x30,body));return true}catch{return false}});return sendQueue}
  function close(){closed=true;clearTimeout(reconnectTimer);clearInterval(pingTimer);ws?.close();ready=false}
  dial();return api
 }
 let receiveQueue=Promise.resolve()
 return {open,setKey}
})();
