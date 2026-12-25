const randomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('')
const randomKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')
const joinInfo=location.hash.match(/^#join-([a-f0-9]{24})-([a-f0-9]{64})$/)
const savedRoom=localStorage.getItem('svoi-room')||sessionStorage.getItem('svoi-room')||sessionStorage.room
const savedSecret=localStorage.getItem('svoi-secret')||sessionStorage.getItem('svoi-secret')
let room=joinInfo?.[1]||savedRoom||randomId(),roomSecret=joinInfo?.[2]||savedSecret||randomKey()
SvoiRelay.setKey(roomSecret)
const root='svoi/'+room,commandTopic=root+'/cmd'
let relay,connected=false,lastPacket=0
const devices=new Map()
const replyTopic=id=>root+'/reply/'+id
function hostView(){
 let v=view(localState,'host');v.online=(localState.members||[]).map(id=>Date.now()-(devices.get(id)||0)<7000);update(v)
 const status=$('#cloud');if(status)status.textContent=cloud
}
let cloud='Подключение…'
function sendToDevice(id,error){
 if(!relay?.ready)return
 const seat=localState.members?.indexOf(id)??-1
 const msg=seat<0?{waiting:true,full:localState.members?.length===3,error,time:Date.now()}:{seat,state:view(localState,'screen'),time:Date.now()}
 relay.publish(replyTopic(id),msg)
}
function publishState(){
 localStorage.svoi=JSON.stringify(localState)
 hostView();bc.postMessage(view(localState,'screen'))
 for(const id of devices.keys())sendToDevice(id)
}
function hostRoom(){
 if(relay)return
 // Keep the host room stable across tabs and browser restarts. The QR itself
 // omits the app version so an old printout always opens the current app.
 localStorage.setItem('svoi-room',room);localStorage.setItem('svoi-secret',roomSecret)
 sessionStorage.room=room;sessionStorage.setItem('svoi-room',room);sessionStorage.setItem('svoi-secret',roomSecret)
 cloud='Подключаем комнату…';hostView()
 relay=SvoiRelay.open('svoiH'+randomId().slice(0,18),{
  ready:client=>{
   client.subscribe(commandTopic,()=>{cloud='Комната открыта · зашифровано';hostView();for(const id of devices.keys())sendToDevice(id)})
  },
  message:(topic,msg)=>{
   if(topic!==commandTopic||!msg||!/^[a-f0-9]{32}$/.test(msg.device||''))return
   const id=msg.device;devices.set(id,Date.now())
   if(msg.op==='hello'||msg.op==='ping'){sendToDevice(id);hostView();return}
   if(msg.op==='register'){
    const error=register(localState,id,msg.name)
    if(error){sendToDevice(id,error);return}
    publishState();return
   }
   const seat=localState.members?.indexOf(id)??-1
   if(seat<0){sendToDevice(id);return}
   if(['buzz','bet','answer','target','guess'].includes(msg.op)&&act(localState,String(seat),msg))publishState()
   else sendToDevice(id)
  },
  status:(isReady,reason)=>{
   if(!isReady){cloud='Нет связи с ретранслятором. Переподключаемся…';hostView()}
   else{cloud='Подключаем комнату…';hostView()}
  }
 })
 window.addEventListener('pagehide',()=>relay?.close(),{once:true})
 setInterval(()=>{
  let changed=false
  for(const [id,seen] of devices)if(Date.now()-seen>12000){devices.delete(id);changed=true}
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
  if(msg.waiting){connected=true;$('#net').textContent='';lobby(msg.full,msg.error);return}
  if(msg.state){role=String(msg.seat);if(!connected)stamp='';connected=true;$('#net').textContent='';update(msg.state)}
 }
 relay=SvoiRelay.open('svoiP'+randomId().slice(0,18),{
  ready:client=>client.subscribe(replyTopic(device),()=>client.publish(commandTopic,{op:'hello',device})),
  message:(topic,msg)=>{if(topic===replyTopic(device))incoming(msg)},
  status:(isReady,reason)=>{
   if(!isReady){if(connected||!relay?.ready)offline(reason||'Связь потерялась. Повторяем подключение…')}
   else{connected=false;$('#net').textContent='Связались. Ждём ведущего…';relay.publish(commandTopic,{op:'hello',device})}
  }
 })
 const poll=setInterval(()=>{
  if(relay?.ready){if(connected)relay.publish(commandTopic,{op:'ping',device});else relay.publish(commandTopic,{op:'hello',device})}
  if(connected&&Date.now()-lastPacket>10000)offline('Связь потерялась. Переподключаемся…')
 },2500)
 window.addEventListener('pagehide',()=>{clearInterval(poll);relay?.close()},{once:true})
}
function sendPhoneCommand(cmd){if(connected&&relay?.ready)relay.publish(commandTopic,{...cmd,device})}
