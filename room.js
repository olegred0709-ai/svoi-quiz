const randomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('')
const joinInfo=location.hash.match(/^#join-([a-f0-9]{24})-([012])-([a-f0-9]{24})$/)
let peer,link,connected=false,lastPacket=0,connectingAt=0,cloud='Подключение…'
const seats=[null,null,null],room=sessionStorage.room||randomId(),tokens=JSON.parse(sessionStorage.seats||'null')||ids.map(randomId)
function hostView(){
 let v=view(localState,'host');v.online=seats.map(c=>!!c?.open);update(v)
 const status=$('#cloud');if(status)status.textContent=cloud
 document.querySelectorAll('[data-seat]').forEach((el,i)=>el.textContent=teams[i]+(v.online[i]?' ●':''))
}
function publishState(){
 localStorage.svoi=JSON.stringify(localState)
 hostView();bc.postMessage(view(localState,'screen'))
 for(const c of seats)if(c?.open)c.send({state:view(localState,'screen'),time:Date.now()})
}
function showRoom(){
 if(!peer)hostRoom()
 dlg.innerHTML='<div class="row"><h2>Подключить команды</h2>'+btn('close','Закрыть')+'</div><p id="cloud">'+esc(cloud)+'</p><div class="qr">'+ids.map(i=>{
 let url=location.origin+location.pathname+'#join-'+room+'-'+i+'-'+tokens[i]
 let qr=qrcode(0,'M');qr.addData(url);qr.make()
 return '<section><h3 data-seat="'+i+'" style="color:'+colors[i]+'">'+teams[i]+(seats[i]?.open?' ●':'')+'</h3>'+qr.createSvgTag(4,16)+'<input readonly value="'+url+'" onclick="this.select()">'+btn('copy:'+i,'Копировать')+'</section>'
 }).join('')+'</div><p>Один телефон на команду. Оставьте вкладку ведущего открытой. Зелёная точка у счёта означает связь.</p><small>Без телефонов — клавиши 1, 2, 3</small>'
 if(!dlg.open)dlg.showModal()
}
function hostRoom(){
 sessionStorage.room=room;sessionStorage.seats=JSON.stringify(tokens)
 peer=new Peer('svoi-'+room)
 peer.on('open',()=>{cloud='Комната открыта · сканируйте свой QR-код';hostView()})
 peer.on('error',e=>{
 cloud=e.type==='unavailable-id'?'Комната уже открыта. Закройте дубликат вкладки и обновите страницу.':'Нет связи с PeerJS. Проверьте сеть или используйте клавиши 1, 2, 3.'
 hostView()
 })
 peer.on('disconnected',()=>{cloud='Восстанавливаем соединение…';hostView();setTimeout(()=>{if(!peer.destroyed&&peer.disconnected)peer.reconnect()},2300)})
 peer.on('connection',c=>{
 const i=tokens.indexOf(c.metadata?.token)
 c.on('open',()=>{
 if(i<0){c.close();return}
 let prev=seats[i];seats[i]=c;prev?.close();c.seen=Date.now();publishState()
 })
 c.on('data',cmd=>{
 if(i<0||seats[i]!==c||!cmd)return
 c.seen=Date.now()
 if(cmd.op==='ping'){c.send({time:Date.now()});return}
 if(!['buzz','bet','answer'].includes(cmd.op))return
 if(act(localState,String(i),cmd))publishState()
 else c.send({state:view(localState,'screen'),time:Date.now()})
 })
 function gone(){if(seats[i]===c){seats[i]=null;hostView()}}
 c.on('close',gone);c.on('error',gone)
 })
 setInterval(()=>seats.forEach(c=>{if(c&&Date.now()-c.seen>15000)c.close()}),4000)
}
function phoneRoom(){
 role=joinInfo[2];main.className='phone';main.innerHTML=logo+'<h2>Подключаемся…</h2>'
 function offline(){
 connected=false;$('#net').textContent='Нет связи с ведущим. Повторяем подключение…'
 if($('.buzz'))$('.buzz').disabled=true
 }
 function connect(){
 if(!peer.open||connected||Date.now()-connectingAt<9000)return
 connectingAt=Date.now();link?.close()
 let c=link=peer.connect('svoi-'+joinInfo[1],{reliable:true,metadata:{token:joinInfo[3]}})
 c.on('data',msg=>{
 if(c!==link)return
 lastPacket=Date.now();offset=msg.time-lastPacket
 if(msg.state){if(!connected)stamp='';connected=true;$('#net').textContent='';update(msg.state)}
 })
 function lost(){if(link===c)offline()}
 c.on('error',lost);c.on('close',lost)
 }
 peer=new Peer('svoi-phone-'+randomId())
 peer.on('open',connect)
 peer.on('error',()=>{if(!connected)offline()})
 setInterval(()=>{
 if(peer.disconnected&&!peer.destroyed)peer.reconnect()
 if(connected&&Date.now()-lastPacket>10000)offline()
 if(!connected)connect()
 else if(link?.open)link.send({op:'ping'})
 },2500)
 setTimeout(()=>{if(!connected)offline()},7000)
}
