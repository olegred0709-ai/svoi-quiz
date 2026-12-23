const $=q=>document.querySelector(q),main=$('main'),dlg=$('dialog'),key=location.hash.slice(1)||'host'
let role=key==='screen'?'screen':'host',h,s,offset=0,stamp='',audio,muted=false,ip,bc,localState,seq=0,applied=0
const colors=['#55deff','#ff709d','#b3f678'],now=()=>Date.now()+offset
function stars(){
 const c=$('canvas'),ctx=c.getContext('2d');c.width=innerWidth;c.height=innerHeight
 for(let i=0;i<320;i++){let x=Math.random()*c.width,y=Math.random()*c.height,r=Math.random()*1.5;ctx.fillStyle='rgba(225,219,255,'+Math.random()*.65+')';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();if(i%10===0){ctx.fillRect(x-4,y-.5,8,1);ctx.fillRect(x-.5,y-4,1,8)}}
}
stars();addEventListener('resize',stars)
const icons={
star:'M12 1V23M1 12H23M4 4L20 20M4 20L20 4M8 3L12 7L16 3M8 21L12 17L16 21M3 8L7 12L3 16M21 8L17 12L21 16',
bolt:'M14 2L4 14H11L10 22L20 9H13Z',leaf:'M3 21L15 9M6 18C-2 4 14 6 21 2C21 17 15 22 6 18Z',
smile:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M7 14Q12 21 17 14M8 9h1M15 9h1',
head:'M4 8V3H9M15 3H20V8M4 16V21H9M15 21H20V16M8 17Q12 13 16 17M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
film:'M3 8H21V21H3ZM3 8L2 4L20 1L21 5ZM7 4L10 7M14 3L17 6M10 12L15 15L10 18Z',
gift:'M2 9H22V13H2ZM4 13V21H20V13M12 9V21M12 9C-2 8 8-5 12 9C26 8 16-5 12 9Z',
eye:'M1 12Q12 -4 23 12Q12 28 1 12ZM16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0',
pen:'M3 21L5 15L18 2L22 6L9 19ZM5 15L9 19M15 5L19 9M14 21H22',
sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
screen:'M2 4H22V17H2ZM12 17V21M7 21H17',
qr:'M3 3H9V9H3ZM15 3H21V9H15ZM3 15H9V21H3ZM15 15V18H18V21H21M21 15H20M15 21H14',
clock:'M21 13a9 9 0 1 1-18 0a9 9 0 1 1 18 0M10 1h4M12 8v5l3 2',
reset:'M4 11a8 8 0 1 1 1 6M4 4v7h7',cup:'M6 3H18V10Q12 23 6 10ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 17V21M8 21H16'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
const logo='<div class="logo">'+icon('star')+'СВОИ</div>'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const btn=(a,b,c='',disabled=false,title='')=>'<button class="'+c+'" data-a="'+a+'" '+(disabled?'disabled':'')+' title="'+title+'">'+b+'</button>'
const fmt=n=>n.toLocaleString('ru-RU'),tm=()=>'<span class="clock">'+icon('clock')+'<span id="time"></span></span>'
function initSound(){if(!audio)audio=new AudioContext();audio.resume()}
function tone(freq,d=.16,t=0,type='sine'){
 if(!audio||muted)return
 let o=audio.createOscillator(),g=audio.createGain(),a=audio.currentTime+t
 o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.001,a);g.gain.exponentialRampToValueAtTime(.14,a+.015);g.gain.exponentialRampToValueAtTime(.001,a+d);o.connect(g);g.connect(audio.destination);o.start(a);o.stop(a+d)
}
function sample(){
 let i=s.q-75
 if(i===0)for(let k=0;k<12;k++)tone(970,.12,k*.16+Math.floor(k/4)*.36,'square')
 if(i===1){tone(740,.95);tone(587,1.6,.6)}
 if(i===2)for(let k=0;k<8;k++)tone(k%2?560:760,.53,k*.36,'triangle')
 if(i===3)for(let k=0;k<6;k++)tone(425,.34,k*.56)
 if(i===4){let a=0;for(let d of [.14,.14,.14,.45,.45,.45,.14,.14,.14]){tone(700,d,a);a+=d+.13}}
}
let track,source,trackId,loading=''
function stopTrack(){if(source)source.stop();source=null}
function playTrack(reverse){
 stopTrack();muted=false
 let buffer=track
 if(reverse){
 buffer=audio.createBuffer(track.numberOfChannels,track.length,track.sampleRate)
 for(let c=0;c<track.numberOfChannels;c++){buffer.copyToChannel(track.getChannelData(c),c);buffer.getChannelData(c).reverse()}
 }
 source=audio.createBufferSource();source.buffer=buffer;source.connect(audio.destination);source.start()
}
document.addEventListener('change',async e=>{
 if(e.target.id!=='track'||!e.target.files.length)return
 initSound();stopTrack();track=null;let id=trackId=Symbol(),file=e.target.files[0];loading='Читаю аудио…';render()
 try{let b=await audio.decodeAudioData(await file.arrayBuffer());if(id!==trackId)return;track=b;loading=file.name}
 catch{if(id===trackId)loading='Не удалось открыть. Попробуйте MP3 или WAV.'}
 render()
})
function update(v){
 if(s&&v.q!==s.q){stopTrack();trackId=null;track=null;loading=''}
 let next=v.rev+'|'+v.online
 if(stamp===next)return
 if(s&&s.rev!==v.rev&&h){
 if(v.phase==='win')[523,659,784,1047].forEach((n,j)=>tone(n,.7,j*.19))
 else if(v.who!=null)tone(850,.4)
 else if(v.notice?.includes('+')){tone(660);tone(990,.32,.11)}
 else if(v.notice)tone(170,.42)
 else tone(480,.19)
 }
 const keepEntry=joinInfo&&$('#entry')&&s?.phase===v.phase&&
  !(v.phase==='bet'?v.bets:v.sent).includes(role)
 stamp=next;s=v;h=role==='host';if(!keepEntry)render()
}
async function request(cmd){
 if(!lan){
 if(joinInfo){if(connected&&link?.open)link.send(cmd);return}
 if(h&&cmd&&act(localState,role,cmd))publishState()
 return
 }
 let id=++seq
 try{
 let res=await fetch('/api',{method:cmd?'POST':'GET',headers:{'X-Key':key},body:cmd?JSON.stringify(cmd):undefined})
 if(!res.ok)throw Error()
 let data=await res.json();if(id<applied)return;applied=id;role=data.role;offset=data.time-Date.now();$('#net').textContent='';update(data.s)
 }catch{$('#net').textContent='Нет связи. Проверьте Wi-Fi и ссылку.'}
}
const send=(op,x,t)=>request({op,x,t,roundId:s.rev})
function tick(){
 if(!s)return
 let ms=s.end?s.end-now():s.left,sec=Math.max(0,Math.ceil(ms/1000))
 if($('#time'))$('#time').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')
 if($('#delay')){let n=Math.ceil((s.ready-now())/1000);if(n<=0)render();else $('#delay').textContent='Старт через '+n}
 if($('#judge')&&(sec===0||s.sent.length===3))$('#judge button').disabled=false
 if(s.phase==='answer'&&!sec&&$('#submit')){$('#submit').textContent='Время вышло'}
 if(s.phase==='board'&&!sec&&$('#status')){$('#status').textContent='Время вышло · Перейдите дальше';document.querySelectorAll('.tile').forEach(b=>b.disabled=true)}
}
setInterval(tick,160)
function board(){
 let a='<div class="board">'
 for(let j=0;j<6;j++){
 let n=s.r*6+j
 a+='<div class="cat">'+icon(['smile','head','film','gift','eye','pen','smile','sound','eye','film','pen','gift','pen','eye','head','sound','film','cup'][n])+'<span>'+cats[n]+'</span></div>'
 for(let k=0;k<5;k++){let q=n*5+k,u=s.used.includes(q),b=u?'·':(s.r+1)*(k+1)*100
 a+=h?btn('open:'+q,b,'tile'+(u?' used':''),u):'<div class="tile '+(u?'used':'')+'" style="justify-content:center">'+b+'</div>'}
 }
 return a+'</div>'
}
function question(phone,i){
 let a=s.who,wait=s.ready>now(),busy=a!==null,lock=s.block.includes(i)
 let title='<div class="label">'+cats[Math.floor(s.q/5)]+' · '+s.price+'</div>'
 if(s.mod!=null)title+='<div class="gold">✦ '+mods[s.mod]+'</div>'
 if(wait)title+='<span id="delay"></span>'
 if(phone)return title+btn('buzz',busy?(a===i?'Вы!':teams[a]):lock?'Пас':s.mod===5?'Выбор':wait?'…':'ЖМИ','buzz',busy||lock||wait||s.mod===5)
 let body=title+'<h1>'+cards[s.q][0]+'</h1>'
 if(s.q>=75&&s.q<80&&h)body+=btn('play',icon('sound')+' Воспроизвести')
 if(s.q>=35&&s.q<40&&!s.demo){
 body=title+'<h1>Угадайте трек</h1>'
 if(h)body+='<div><input type="file" id="track" accept="audio/*"><p>'+esc(loading)+'</p></div><div class="actions">'+btn('reverse','◀ Наоборот','primary',!track)+btn('normal','▶ Обычно','',!track)+btn('stop','Стоп')+btn('demo','Без файла · загадка')+'</div>'
 }else if(h&&s.q<85)body+='<div class="answer">Ответ · '+cards[s.q][1]+'</div>'
 if(busy)body+='<div style="color:'+colors[a]+'">Отвечает команда «'+teams[a]+'»</div>'
 else body+='<div>'+(s.notice|| (s.mod===5?'Ведущий выбирает команду':'Кто первый нажмёт?'))+'</div>'
 if(h)body+='<div class="actions">'+(!busy?ids.map(t=>btn('buzz:'+t,(t+1)+' · '+teams[t],'',wait||s.block.includes(t))).join(''):s.q>=85?['Красное','Чёрное','Зеро'].map((v,j)=>btn('spin:'+j,v,['bad','','good'][j])).join(''):btn('yes','✓ Верно','good')+btn('no','× Неверно','bad'))+btn('skip','Снять вопрос')+'</div>'
 return body
}
function finalUI(phone,i){
 let p=s.phase,f=finals[s.themes[0]],a='<div class="gold">'+esc(f[0])+'</div>'
 if(p==='cut')return '<h1>Вычёркивает «'+teams[s.order[s.turn%3]]+'»</h1><div class="actions">'+s.themes.map(n=>h?btn('cut:'+n,finals[n][0]):'<p>'+finals[n][0]+'</p>').join('')+'</div>'
 if(p==='win'){let best=Math.max(...s.score);return icon('cup')+'<h1 class="gold">'+(s.score.filter(v=>v===best).length>1?'Ничья':'Победа')+' · '+teams.filter((v,j)=>s.score[j]===best).join(' и ')+'</h1><h2>'+fmt(best)+' очков</h2>'}
 if(p==='judge')return a+(h?'<h2>'+f[2]+'</h2>'+ids.map(j=>'<div class="actions">'+teams[j]+' · '+s.wagers[j]+' · '+esc(s.answers[j]||'—')+btn('yesmark:'+j,'Верно',s.marks[j]===true?'good':'')+btn('nomark:'+j,'Нет',s.marks[j]===false?'bad':'')+'</div>').join('')+btn('win','Итоги','primary',Object.keys(s.marks).length<3):'<h1>Проверяем ответы…</h1>')
 let bet=p==='bet',done=bet?s.bets:s.sent
 a+='<h1>'+(bet?'Тайные ставки':f[1])+'</h1>'
 if(phone&&!bet)a+=tm()
 if(phone){
 if(done.includes(role))return a+'Принято ✓'
 return a+'<div id="submit" class="actions"><input id="entry" maxlength="160" '+(bet?'type="number" min="0" max="'+Math.max(0,s.score[i])+'" placeholder="От 0 до '+Math.max(0,s.score[i])+'"':'placeholder="Ваш ответ"')+'>'+btn('enter','Отправить','primary')+'</div>'
 }
 a+='<div class="actions">'+ids.map(j=>done.includes(''+j)?teams[j]+' ✓':h?btn('manual:'+j,'Ввести · '+teams[j]):teams[j]+' …').join(' ')+'</div>'
 if(h)a+=bet?btn('start','Открыть вопрос · 60 с','primary',done.length<3):'<div id="judge">'+btn('judge','Проверить','primary',true)+'</div>'
 return a
}
function render(){
 let p=s.phase,b=p==='board',q=p==='question',i=Number(role),phone=ids.includes(i),regular=b||q
 if(phone){
 main.className='phone';main.style.setProperty('--c',colors[i])
 main.innerHTML=logo+'<h2 style="color:var(--c)">'+teams[i]+' · '+fmt(s.score[i])+'</h2>'+(b?'<h2>Ждём вопрос…</h2>':q?question(true,i):finalUI(true,i));tick();return
 }
 let aud=lan?'#'+s.keys?.[3]:'#screen'
 main.innerHTML='<header><div class="brand">'+logo+'<small>Новогодний<br>выпуск</small></div><div class="actions">'+
 (h?btn('sound',muted?'×':icon('sound'),' ',false,'Звук')+'<a href="'+aud+'" target="_blank" rel="noopener">'+icon('screen')+'<span class="hide">Экран</span></a>'+btn('join',icon('qr')+' Команды')+btn('reset',icon('reset'),'',false,'Сбросить игру'):'')+'</div></header>'+
 '<div class="row"><div class="title"><b>'+(regular?'Раунд '+(s.r+1):'Финал')+'</b>'+(regular?'<small>'+s.used.filter(x=>Math.floor(x/30)===s.r).length+' / 30</small>':'')+'</div><div class="actions">'+(regular||p==='answer'?tm():'')+(b&&h?btn('clock',s.end?'Ⅱ':'▶','',false,'Таймер раунда'):'')+'</div></div>'+
 (b?board():'<section class="panel">'+(q?question(false):finalUI(false))+'</section>')+
 '<div class="scores">'+ids.map(j=>'<div class="score '+(q&&s.who===j?'active':'')+'" style="--c:'+colors[j]+'">'+icon(['star','bolt','leaf'][j])+'<b>'+teams[j]+'</b>'+(h?'<span class="key '+(s.online?.[j]?'on':'')+'">'+(s.online?.[j]?'● ':'')+(j+1)+'</span>':'')+'<strong>'+fmt(s.score[j])+'</strong></div>').join('')+'</div>'+
 (b?'<footer><span id="status">'+(s.notice|| (h?'Выберите вопрос · Кнопки команд — 1, 2, 3':'Выберите категорию и цену'))+'</span>'+(h?btn('round:'+(s.r+1),s.r===2?'В финал →':'Следующий раунд →','primary'):'')+'</footer>':'')
 tick()
}
function join(){
 dlg.innerHTML='<div class="row"><h2>Команды</h2>'+btn('close','Закрыть')+'</div><p>Клавиши 1, 2 и 3 имитируют кнопки команд. Первый ответ блокирует остальные.</p>'
 if(lan){
 ip=ip||s.ips[0]||'127.0.0.1'
 dlg.innerHTML+='<p>В одной сети Wi-Fi отсканируйте свой код. Зелёная точка у счёта означает связь.</p><select id="ip">'+s.ips.map(a=>'<option '+(a===ip?'selected':'')+'>'+a+'</option>').join('')+'</select><div class="qr">'+ids.map(i=>{
 let url='http://'+ip+':'+location.port+'/#'+s.keys[i],qr=qrcode(0,'M');qr.addData(url);qr.make()
 return '<section><h3 style="color:'+colors[i]+'">'+teams[i]+'</h3>'+qr.createSvgTag(4,16)+'<input readonly value="'+url+'" onclick="this.select()"></section>'}).join('')+'</div>'
 $('#ip').onchange=e=>{ip=e.target.value;join()}
 }else dlg.innerHTML+='<p>Для телефонов и QR-кодов запустите комплект СВОИ Wi-Fi на ноутбуке. Здесь доступна репетиция с клавиатуры и зрительским экраном во второй вкладке.</p>'
 if(!dlg.open)dlg.showModal()
}
function submit(i,v){
 if(v===null||!v.trim())return
 if(s.phase==='bet'){let n=Number(v);if(!Number.isInteger(n)||n<0||n>Math.max(0,s.score[i]))return alert('Проверьте размер ставки');send('bet',n,i)}
 else send('answer',v,i)
}
function action(b){
 let [op,z]=b.dataset.a.split(':'),x=Number(z)
 if(h)initSound()
 if(op==='reverse'||op==='normal')return playTrack(op==='reverse')
 if(op==='stop')return stopTrack()
 if(op==='demo'||op==='sound')stopTrack()
 if(op==='join')return showRoom()
 if(op==='copy'){
 let input=document.querySelectorAll('.qr input')[x];input.select()
 navigator.clipboard.writeText(input.value).then(()=>b.textContent='Скопировано').catch(()=>input.select())
 return
 }
 if(op==='close')return dlg.close()
 if(op==='play'){muted=false;return sample()}
 if(op==='sound'){muted=!muted;tone(700);return render()}
 if(op==='enter')return submit(Number(role),$('#entry').value)
 if(op==='manual')return submit(x,prompt(teams[x]+(s.phase==='bet'?' · Ставка от 0 до '+Math.max(0,s.score[x]):' · Ответ')))
 if(op.endsWith('mark'))return send('mark',op==='yesmark',x)
 if(op==='buzz')return send(op,null,h?x:Number(role))
 if(op==='reset'&&!confirm('Обнулить счёт и начать новую игру?'))return
 if(op==='round'&&!confirm('Завершить раунд? Вернуться к нему будет нельзя.'))return
 send(op,x)
}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(b&&!b.disabled&&!b.classList.contains('buzz'))action(b)})
document.addEventListener('pointerdown',e=>{let b=e.target.closest('.buzz');if(b&&!b.disabled)action(b)})
document.addEventListener('keydown',e=>{if(h&&!dlg.open&&!e.repeat&&s.phase==='question'&&/^[123]$/.test(e.key)){initSound();send('buzz',null,+e.key-1)}})
if(joinInfo)phoneRoom()
else if(lan){request();setInterval(()=>request(),450)}
else{
 bc=new BroadcastChannel('svoi-v1')
 if(role==='host'){
 localState=JSON.parse(localStorage.svoi||'null')||fresh()
 hostView();if(sessionStorage.room)hostRoom();bc.onmessage=()=>bc.postMessage(view(localState,'screen'));bc.postMessage(view(localState,'screen'))
 }else{bc.onmessage=e=>{if(e.data.phase)update(e.data)};main.textContent='Откройте вкладку ведущего';bc.postMessage('hello')}
}
