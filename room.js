const randomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('')
const joinInfo=location.hash.match(/^#join-([a-f0-9]{24})$/)
let peer,link,connected=false,lastPacket=0,connectingAt=0,cloud='Подключение…',room=sessionStorage.room||randomId()
const seats=[null,null,null],guests=new Set(),rtc={config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}]}}
function hostView(){
 let v=view(localState,'host');v.online=seats.map(c=>!!c?.open);update(v)
 const status=$('#cloud');if(status)status.textContent=cloud

}
function publishState(){
 localStorage.svoi=JSON.stringify(localState)
 hostView();bc.postMessage(view(localState,'screen'))
 seats.forEach((c,i)=>{
 if(c&&!localState.members?.[i])seats[i]=null
 else if(c?.open)c.send({seat:i,state:view(localState,'screen'),time:Date.now()})
 })
 for(const c of guests)if(!seats.includes(c))waiting(c)
}
function hostRoom(){
 sessionStorage.room=room
 const current=peer=new Peer('svoi-'+room,rtc)
 current.on('open',()=>{cloud='Комната открыта';hostView()})
 current.on('error',e=>{
 if(e.type==='unavailable-id'){
  if(current!==peer)return
  peer=null;cloud='Освобождаю занятую комнату…';current.destroy();room=randomId();sessionStorage.room=room;hostView()
  setTimeout(()=>{if(!peer){hostRoom();if(dlg.open)join()}},350);return
 }
 cloud='Нет связи с сервером подключения ('+e.type+'). Проверьте интернет или перезапустите комнату.'
 hostView()
 })
 current.on('disconnected',()=>{cloud='Восстанавливаем соединение…';hostView();setTimeout(()=>{if(!current.destroyed&&current.disconnected)current.reconnect()},2300)})
 current.on('connection',c=>{
 const id=c.metadata?.device
 c.on('open',()=>{
 if(!/^[a-f0-9]{32}$/.test(id)){c.close();return}
 c.seen=Date.now();guests.add(c);attach(c)
 })
 c.on('data',cmd=>{
 if(!guests.has(c)||!cmd)return
 c.seen=Date.now()
 if(cmd.op==='ping'){c.send({time:Date.now()});return}
 const i=seats.indexOf(c)
 if(i<0){
 if(cmd.op==='register'){
 const error=register(localState,id,cmd.name)
 if(error)waiting(c,error)
 else attach(c)
 }
 return
 }
 if(!['buzz','bet','answer','target','guess'].includes(cmd.op))return
 if(act(localState,String(i),cmd))publishState()
 else c.send({state:view(localState,'screen'),time:Date.now(),seat:i})
 })
 function gone(){guests.delete(c);let i=seats.indexOf(c);if(i>=0){seats[i]=null;hostView()}}
 c.on('close',gone);c.on('error',gone)
 })
 setInterval(()=>guests.forEach(c=>{if(Date.now()-c.seen>15000)c.close()}),4000)
}
function waiting(c,error){
 if(c.open)c.send({waiting:true,full:localState.members?.length===3,error,time:Date.now()})
}
function attach(c){
 const i=localState.members?.indexOf(c.metadata.device)??-1
 if(i<0)return waiting(c)
 const prev=seats[i];seats[i]=c
 if(prev&&prev!==c){prev.send({replaced:true});guests.delete(prev);setTimeout(()=>prev.close(),500)}
 publishState()
}

function phoneRoom(){
 role='guest';main.className='phone';main.innerHTML=logo+'<h2>Подключаемся…</h2>'
 let attemptTimer
 function offline(message='Ищем ведущего… Повторяем подключение.'){
  connected=false;$('#net').textContent=message
  if($('.buzz'))$('.buzz').disabled=true
 }
 function connect(){
  if(!peer.open||connected||Date.now()-connectingAt<3000)return
  connectingAt=Date.now();link?.close()
  let c=link=peer.connect('svoi-'+joinInfo[1],{reliable:true,metadata:{device}})
  clearTimeout(attemptTimer)
  attemptTimer=setTimeout(()=>{
   if(link===c&&!connected){c.close();connectingAt=0;offline('Ведущий пока не ответил. Продолжаем поиск…')}
  },6500)
  c.on('data',msg=>{
   if(c!==link)return
   clearTimeout(attemptTimer);lastPacket=Date.now();offset=msg.time-lastPacket
   if(msg.replaced){clearInterval(poll);connected=true;main.innerHTML=logo+'<h2>Команда открыта в другой вкладке</h2>';link=null;return}
   if(msg.waiting){connected=true;$('#net').textContent='';lobby(msg.full,msg.error);return}
   if(msg.state)role=String(msg.seat)
   if(msg.state){if(!connected)stamp='';connected=true;$('#net').textContent='';update(msg.state)}
  })
  function lost(){clearTimeout(attemptTimer);if(link===c){offline();connectingAt=0;setTimeout(connect,300)}}
  c.on('error',lost);c.on('close',lost)
 }
 peer=new Peer('svoi-phone-'+randomId(),rtc)
 peer.on('open',connect)
 peer.on('error',e=>{
  const message=e.type==='peer-unavailable'?'Комната ведущего не найдена. Попросите ведущего заново открыть «Команды» и показать новый QR.':e.type==='browser-incompatible'?'Этот браузер не поддерживает подключение. Откройте QR в Chrome или Safari.':'Нет связи с сервером подключения ('+e.type+'). Продолжаем попытки…'
  if(!connected)offline(message)
 })
 peer.on('disconnected',()=>{
  if(!connected)offline('Восстанавливаем связь с сервером…')
  if(!peer.destroyed&&peer.disconnected)setTimeout(()=>{if(!peer.destroyed&&peer.disconnected)peer.reconnect()},500)
 })
 const poll=setInterval(()=>{
  if(peer.disconnected&&!peer.destroyed)peer.reconnect()
  if(connected&&Date.now()-lastPacket>10000)offline('Связь с ведущим прервалась. Подключаемся снова…')
  if(!connected)connect()
  else if(link?.open)link.send({op:'ping'})
 },1500)
 setTimeout(()=>{if(!connected)offline()},18000)
}
