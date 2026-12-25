const randomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('')
const randomKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')
const joinInfo=location.hash.match(/^#join-([a-f0-9]{24})-([a-f0-9]{64})$/)
const savedRoom=localStorage.getItem('svoi-room')||sessionStorage.getItem('svoi-room')||sessionStorage.room
const savedSecret=localStorage.getItem('svoi-secret')||sessionStorage.getItem('svoi-secret')
const keep=(joinInfo||(savedRoom&&savedSecret))?[savedRoom,savedSecret]:[]
let room=joinInfo?.[1]||keep[0]||randomId(),roomSecret=joinInfo?.[2]||keep[1]||randomKey()
SvoiRelay.setKey(roomSecret)
const root='svoi/'+room,commandTopic=root+'/cmd'
let relay,connected=false,lastPacket=0
// id -> {seen: last ping time, via: broker link that delivered it, rev: revision known to be delivered}
const devices=new Map()
const replyTopic=id=>root+'/reply/'+id
function hostView(){
 let v=view(localState,'host');v.online=(localState.members||[]).map(id=>Date.now()-(devices.get(id)?.seen||0)<7000);update(v)
 const status=$('#cloud');if(status)status.textContent=cloud
}
let cloud='Подключение…'
function sendToDevice(id,error){
 if(!relay?.ready)return
 const seat=localState.members?.indexOf(id)??-1,rev=localState.rev,rec=devices.get(id)
 const msg=seat<0?{waiting:true,full:localState.members?.length===3,error,time:Date.now()}:{seat,state:view(localState,'screen'),time:Date.now()}
 const sent=relay.publish(replyTopic(id),msg,rec?.via)
 // Remember the last revision actually handed to the transport, so a phone
 // that missed a push receives the full state on its next heartbeat.
 if(seat>=0&&rec)sent.then(ok=>{if(ok)rec.rev=rev})
}
function publishState(){
 localStorage.svoi=JSON.stringify(localState)
 hostView();bc?.postMessage(view(localState,'screen'))
 for(const id of devices.keys())sendToDevice(id)
}
function hostRoom(){
 if(relay)return
 // Keep the host room stable across tabs and browser restarts. The QR itself
 // omits the app version so an old printout always opens the current app.
 localStorage.setItem('svoi-room',room);localStorage.setItem('svoi-secret',roomSecret)
 sessionStorage.room=room;sessionStorage.setItem('svoi-room',room);sessionStorage.setItem('svoi-secret',roomSecret)
 cloud='Подключаем комнату…';hostView()
 const link=relay=SvoiRelay.open('svoiH'+randomId().slice(0,18),{
  status:(isReady)=>{
   if(link!==relay)return
   cloud=isReady?'Комната открыта · зашифровано':'Нет связи с ретранслятором. Переподключаемся…'
   // After a full reconnect every known phone gets the state again.
   if(isReady)for(const id of devices.keys())sendToDevice(id)
   hostView()
  },
  message:(topic,msg,via)=>{
   if(topic!==commandTopic||link!==relay||!msg||!/^[a-f0-9]{32}$/.test(msg.device||''))return
   const id=msg.device,rec=devices.get(id)||{seen:0,via:null,rev:-1}
   rec.seen=Date.now();if(via)rec.via=via;devices.set(id,rec)
   if(msg.op==='hello'){sendToDevice(id);hostView();return}
   if(msg.op==='ping'){
    const seat=localState.members?.indexOf(id)??-1
    // Steady state answers with a tiny pong. The full state goes out when the
    // phone reports another revision or the last push never reached it.
    if(seat>=0&&rec.rev===localState.rev&&msg.rev===localState.rev)relay.publish(replyTopic(id),{pong:true,time:Date.now()},via)
    else sendToDevice(id)
    hostView();return
   }
   if(msg.op==='register'){
    const error=register(localState,id,msg.name)
    if(error){sendToDevice(id,error);return}
    publishState();return
   }
   const seat=localState.members?.indexOf(id)??-1
   if(seat<0){sendToDevice(id);return}
   if(['buzz','bet','answer','target','guess'].includes(msg.op)&&act(localState,String(seat),msg))publishState()
   else sendToDevice(id)
  }
 })
 link.subscribe(commandTopic)
 window.addEventListener('pagehide',()=>{if(relay===link)relay.close()})
 if(!hostRoom.bound){
  hostRoom.bound=true
  // A tab restored from the back/forward cache comes back with a closed relay.
  window.addEventListener('pageshow',e=>{if(!e.persisted)return;if(relay){relay.close();relay=null}hostRoom()})
 }
 setInterval(()=>{
  let changed=false
  for(const [id,rec] of devices)if(Date.now()-rec.seen>12000){devices.delete(id);changed=true}
  if(changed)hostView()
 },4000)
}
function join(){
 if(!lan&&!relay)hostRoom()
 ip=ip||s.ips?.[0]||'127.0.0.1'
 const url=(lan?'http://'+ip+':'+location.port+'/':location.origin+location.pathname)+'#join-'+(lan?s.room:room)+(lan?'':'-'+roomSecret)
 const qr=qrcode(0,'M');qr.addData(url);qr.make()
 dlg.innerHTML='<div class="row"><h2>Команды</h2>'+btn('close','Закрыть')+'</div><div class="qr one"><section>'+qr.createSvgTag(6,24)+'</section><div class="places"><h3 id="places"></h3>'+ids.map(i=>'<b data-seat="'+i+'" style="color:'+colors[i]+'"></b>').join('')+'<p>Сканируйте код и введите название. Один телефон на команду.</p>'+(lan?'<label>Wi-Fi ведущего <select id="ip">'+s.ips.map(a=>'<option '+(a===ip?'selected':'')+'>'+a+'</option>').join('')+'</select></label>':'<small id="cloud">'+esc(cloud)+'</small>')+'<input readonly value="'+esc(url)+'" onclick="this.select()">'+btn('copy:0','Скопировать ссылку')+'</div></div><small>Без телефонов играйте клавишами 1, 2, 3.</small>'
 if(lan)$('#ip').onchange=e=>{ip=e.target.value;join()}
 roster(s);if(!dlg.open)dlg.showModal()
}
function phoneRoom(){
 role='guest';main.className='phone';main.innerHTML=logo+'<h2>Подключаемся…</h2>'
 function offline(message='Ищем ведущего… Повторяем подключение.'){
  connected=false;$('#net').textContent=message
  if($('.buzz'))$('.buzz').disabled=true
 }
 function incoming(msg){
  if(!msg)return
  lastPacket=Date.now()
  if(msg.pong)return
  if(msg.waiting){connected=true;$('#net').textContent='';lobby(msg.full,msg.error);return}
  if(msg.state){role=String(msg.seat);if(!connected)stamp='';connected=true;$('#net').textContent='';update(msg.state)}
 }
 const link=relay=SvoiRelay.open('svoiP'+randomId().slice(0,18),{
  status:(isReady)=>{
   if(link!==relay)return
   if(!isReady){offline(connected?'Связь потерялась. Переподключаемся…':'Ищем ведущего… Повторяем подключение.');return}
   connected=false;$('#net').textContent='Связались. Ждём ведущего…'
   relay.publish(commandTopic,{op:'hello',device})
  },
  message:(topic,msg)=>{if(link===relay&&topic===replyTopic(device))incoming(msg)}
 })
 link.subscribe(replyTopic(device))
 const poll=setInterval(()=>{
  if(link!==relay)return
  if(relay?.ready){if(connected)relay.publish(commandTopic,{op:'ping',device,rev:s?.rev});else relay.publish(commandTopic,{op:'hello',device})}
  if(connected&&Date.now()-lastPacket>10000)offline('Связь потерялась. Переподключаемся…')
 },2500)
 window.addEventListener('pagehide',()=>{clearInterval(poll);if(relay===link)relay.close()},{once:true})
 if(!phoneRoom.bound){
  phoneRoom.bound=true
  // Restored from the back/forward cache: open fresh links and say hello again.
  window.addEventListener('pageshow',e=>{
   if(!e.persisted)return
   if(relay){relay.close();relay=null}
   connected=false;lastPacket=0;phoneRoom()
  })
 }
}
function sendPhoneCommand(cmd){if(connected&&relay?.ready)relay.publish(commandTopic,{...cmd,device})}
