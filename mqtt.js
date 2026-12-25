window.SvoiRelay=(()=>{
 const SERVERS=[
  ['wss://broker.emqx.io:8084/mqtt'],
  ['wss://broker.hivemq.com:8884/mqtt'],
  ['wss://broker.connectmq.com:8084/mqtt'],
  ['wss://broker.freemqtt.com:8084/mqtt','freemqtt','public'],
  ['wss://mqtt.eclipseprojects.io/mqtt'],
  ['wss://test.mosquitto.org:8081/mqtt']
 ]
 const enc=new TextEncoder(),dec=new TextDecoder()
 let sharedKey,sendQueue=Promise.resolve(),receiveQueue=Promise.resolve()
 const to64=a=>{let s='';for(const b of a)s+=String.fromCharCode(b);return btoa(s)}
 const from64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 function setKey(secret){const raw=Uint8Array.from(secret.match(/../g),x=>parseInt(x,16));sharedKey=crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])}
 const utf8=s=>{const b=enc.encode(s);return [b.length>>8,b.length&255,...b]}
 const varint=n=>{const a=[];do{let b=n%128;n=Math.floor(n/128);if(n)b|=128;a.push(b)}while(n);return a}
 const packet=(head,body)=>new Uint8Array([head,...varint(body.length),...body])
 const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('')
 function open(id,handlers={}){
  // Several independent public brokers carry every message. Whichever pair
  // (host + phone) shares a reachable broker connects, even if the others are
  // blocked, overloaded or slow on one of the devices.
  const listed=typeof window!=='undefined'&&Array.isArray(window.SVOI_RELAY_SERVERS)&&window.SVOI_RELAY_SERVERS.length?window.SVOI_RELAY_SERVERS:SERVERS
  const servers=listed.map(s=>typeof s==='string'?[s]:s)
  const subs=[],seen=new Set(),seenQ=[]
  let closed=false,overall=false,started=false
  const pool=servers.map(([url,user,pass])=>({url,user,pass,ws:null,ready:false,retry:0,buffer:new Uint8Array(0),pid:0,pending:new Set(),timer:null,ping:null,retryTimer:null,lastRx:0}))
  const api={get ready(){return pool.some(l=>l.ready)},get channels(){return pool.filter(l=>l.ready).length},publish,subscribe,close}
  function rawSend(link,bytes){const ws=link.ws;if(ws&&ws.readyState===WebSocket.OPEN){try{ws.send(bytes);return true}catch{}}return false}
  function connectPacket(link){
   let flags=2
   const body=[...utf8('MQTT'),4,0,0,35,...utf8(id)]
   if(link.user){flags|=0x80;body.push(...utf8(link.user))}
   if(link.pass){flags|=0x40;body.push(...utf8(link.pass))}
   body[7]=flags
   return packet(0x10,body)
  }
  function sendSub(link){
   if(!subs.length)return
   const pid=link.pid=(link.pid%65535)+1
   link.pending.add(pid)
   const parts=[pid>>8,pid&255]
   for(const s of subs)parts.push(...utf8(s.topic),0)
   rawSend(link,packet(0x82,parts))
  }
  function ready(link){
   if(link.ready||closed)return
   link.ready=true;link.retry=0
   clearTimeout(link.timer);link.timer=null
   clearInterval(link.ping)
   link.ping=setInterval(()=>{
    const ws=link.ws
    if(!ws||ws.readyState!==WebSocket.OPEN)return
    if(Date.now()-link.lastRx>55000){try{ws.close()}catch{};return}
    rawSend(link,new Uint8Array([0xc0,0]))
   },20000)
   update()
  }
  function update(){
   const now=pool.some(l=>l.ready)
   if(now===overall)return
   overall=now
   if(now&&!started){started=true;handlers.ready?.(api)}
   handlers.status?.(now,now?'':'Нет связи с ретранслятором. Переподключаемся…',api.channels)
  }
  function parse(link){
   while(link.buffer.length>=2){
    let mult=1,len=0,i=1,b
    do{if(i>=link.buffer.length)return;b=link.buffer[i++];len+=(b&127)*mult;mult*=128}while(b&128)
    if(len>1<<20){try{link.ws?.close()}catch{};return}
    if(link.buffer.length<i+len)return
    const head=link.buffer[0],body=link.buffer.slice(i,i+len)
    link.buffer=link.buffer.slice(i+len)
    receive(link,head,body)
   }
  }
  function append(link,data){
   let bytes
   if(data instanceof ArrayBuffer)bytes=new Uint8Array(data)
   else if(ArrayBuffer.isView(data))bytes=new Uint8Array(data.buffer,data.byteOffset,data.byteLength)
   else if(typeof Blob!=='undefined'&&data instanceof Blob){data.arrayBuffer().then(b=>{if(link.ws)append(link,b)});return}
   else return
   if(!link.buffer.length)link.buffer=bytes
   else{const b=new Uint8Array(link.buffer.length+bytes.length);b.set(link.buffer);b.set(bytes,link.buffer.length);link.buffer=b}
   parse(link)
  }
  function receive(link,head,body){
   const type=head>>4
   if(type===2){
    if(body[1]!==0){try{link.ws?.close()}catch{};return}
    if(subs.length)sendSub(link);else ready(link)
   }else if(type===9){
    if(body.length>=2)link.pending.delete(body[0]<<8|body[1])
    if(!link.pending.size)ready(link)
   }else if(type===3){
    const qos=(head>>1)&3,n=body[0]<<8|body[1],topic=dec.decode(body.slice(2,2+n)),text=dec.decode(body.slice(2+n+(qos?2:0)))
    receiveQueue=receiveQueue.then(async()=>{
     const envelope=JSON.parse(text),packed=from64(envelope.cipher),iv=packed.slice(0,12),cipher=packed.slice(12),key=await sharedKey,plain=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,cipher),value=JSON.parse(dec.decode(plain))
     if(envelope.id){
      if(seen.has(envelope.id))return
      seen.add(envelope.id);seenQ.push(envelope.id);if(seenQ.length>300)seen.delete(seenQ.shift())
     }
     handlers.message?.(topic,value,link)
    }).catch(()=>{})
   }
  }
  function schedule(link){
   if(closed||link.ws||link.retryTimer)return
   const base=Math.min(8000,500*2**link.retry);link.retry=Math.min(link.retry+1,5)
   link.retryTimer=setTimeout(()=>{link.retryTimer=null;dial(link)},Math.round(base*(0.75+Math.random()*0.5)))
  }
  function drop(link){
   const ws=link.ws
   if(!ws)return
   link.ws=null
   ws.onopen=ws.onmessage=ws.onerror=ws.onclose=null
   try{ws.close()}catch{}
   clearTimeout(link.timer);link.timer=null
   clearInterval(link.ping);link.ping=null
   link.pending.clear();link.buffer=new Uint8Array(0)
   const was=link.ready;link.ready=false
   if(was)update()
   schedule(link)
  }
  function dial(link){
   if(closed||link.ws)return
   link.retryTimer=null;link.buffer=new Uint8Array(0);link.pending.clear()
   let ws
   try{ws=new WebSocket(link.url,['mqtt']);ws.binaryType='arraybuffer'}catch{schedule(link);return}
   link.ws=ws
   ws.onopen=()=>{
    if(link.ws!==ws)return
    link.lastRx=Date.now()
    rawSend(link,connectPacket(link))
    clearTimeout(link.timer)
    link.timer=setTimeout(()=>{if(link.ws===ws&&!link.ready){try{ws.close()}catch{}}},9000)
   }
   ws.onmessage=e=>{if(link.ws!==ws)return;link.lastRx=Date.now();append(link,e.data)}
   ws.onerror=()=>{}
   ws.onclose=()=>{if(link.ws===ws)drop(link)}
  }
  function nudge(){
   if(closed)return
   for(const link of pool){
    if(link.ready)continue
    if(link.retryTimer){clearTimeout(link.retryTimer);link.retryTimer=null}
    link.retry=0
    if(link.ws){const ws=link.ws;try{ws.close()}catch{}}
    else dial(link)
   }
  }
  const onOnline=()=>nudge(),onVis=()=>{if(typeof document!=='undefined'&&document.visibilityState==='visible')nudge()}
  if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('online',onOnline)
  if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('visibilitychange',onVis)
  function subscribe(topic,fn){
   if(subs.some(s=>s.topic===topic))return
   subs.push({topic,fn})
   for(const link of pool)if(link.ready)sendSub(link)
  }
  function publish(topic,value,via){
   const task=async()=>{
    const targets=via&&pool.includes(via)&&via.ready&&via.ws?[via]:pool.filter(l=>l.ready&&l.ws)
    if(!targets.length)return false
    try{
     const key=await sharedKey,iv=crypto.getRandomValues(new Uint8Array(12)),cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(value))))
     const packed=new Uint8Array(iv.length+cipher.length);packed.set(iv);packed.set(cipher,iv.length)
     const bytes=packet(0x30,[...utf8(topic),...enc.encode(JSON.stringify({id:token(),cipher:to64(packed)}))])
     let sent=false
     for(const link of targets)if(rawSend(link,bytes))sent=true
     return sent
    }catch{return false}
   }
   sendQueue=sendQueue.then(task,task)
   return sendQueue
  }
  function close(){
   if(closed)return
   closed=true
   if(typeof window!=='undefined'&&window.removeEventListener)window.removeEventListener('online',onOnline)
   if(typeof document!=='undefined'&&document.removeEventListener)document.removeEventListener('visibilitychange',onVis)
   for(const link of pool){
    clearTimeout(link.retryTimer);link.retryTimer=null
    clearTimeout(link.timer);link.timer=null
    clearInterval(link.ping);link.ping=null
    const ws=link.ws;link.ws=null;link.ready=false
    if(ws){ws.onopen=ws.onmessage=ws.onerror=ws.onclose=null;try{ws.close()}catch{}}
   }
   overall=false
  }
  for(const link of pool)dial(link)
  return api
 }
 return {open,setKey}
})();
