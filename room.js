const randomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('')
const joinInfo=location.hash.match(/^#join-([a-f0-9]{24})$/)
let peer,link,connected=false,lastPacket=0,connectingAt=0,cloud='Подключение…'
const seats=[null,null,null],room=sessionStorage.room||randomId(),guests=new Set()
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
 peer=new Peer('svoi-'+room)
 peer.on('open',()=>{cloud='Комната открыта';hostView()})
 peer.on('error',e=>{
 cloud=e.type==='unavailable-id'?'Комната уже открыта. Закройте дубликат вкладки и обновите страницу.':'Нет связи с PeerJS. Проверьте сеть или используйте клавиши 1, 2, 3.'
 hostView()
 })
 peer.on('disconnected',()=>{cloud='Восстанавливаем соединение…';hostView();setTimeout(()=>{if(!peer.destroyed&&peer.disconnected)peer.reconnect()},2300)})
 peer.on('connection',c=>{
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
 function offline(){
 connected=false;$('#net').textContent='Нет связи с ведущим. Повторяем подключение…'
 if($('.buzz'))$('.buzz').disabled=true
 }
 function connect(){
 if(!peer.open||connected||Date.now()-connectingAt<9000)return
 connectingAt=Date.now();link?.close()
 let c=link=peer.connect('svoi-'+joinInfo[1],{reliable:true,metadata:{device}})
 c.on('data',msg=>{
 if(c!==link)return
 lastPacket=Date.now();offset=msg.time-lastPacket
 if(msg.replaced){clearInterval(poll);connected=true;main.innerHTML=logo+'<h2>Команда открыта в другой вкладке</h2>';link=null;return}
 if(msg.waiting){connected=true;$('#net').textContent='';lobby(msg.full,msg.error);return}
 if(msg.state)role=String(msg.seat)
 if(msg.state){if(!connected)stamp='';connected=true;$('#net').textContent='';update(msg.state)}
 })
 function lost(){if(link===c)offline()}
 c.on('error',lost);c.on('close',lost)
 }
 peer=new Peer('svoi-phone-'+randomId())
 peer.on('open',connect)
 peer.on('error',()=>{if(!connected)offline()})
 const poll=setInterval(()=>{
 if(peer.disconnected&&!peer.destroyed)peer.reconnect()
 if(connected&&Date.now()-lastPacket>10000)offline()
 if(!connected)connect()
 else if(link?.open)link.send({op:'ping'})
 },2500)
 setTimeout(()=>{if(!connected)offline()},7000)
}
