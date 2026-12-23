const $=q=>document.querySelector(q),main=$('main'),dlg=$('dialog'),key=location.hash.slice(1)||'host'
let role=key==='screen'?'screen':'host',h,s,offset=0,stamp='',audio,muted=false,ip,bc,localState,seq=0,applied=0
const colors=['#8cdbed','#ff846b','#cfdf65'],now=()=>Date.now()+offset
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
const forest='<g fill="#67bd87"><path d="M1 71l18-21h-9l15-18h-7L32 10l10 22h-6l12 18h-9l14 21zM57 71l12-16h-5l11-14-2 12h5l-4 9h6l-3 9z"/><path fill="#fff5da" d="M23 23l9-13 6 13-7-4zM10 50l12-14-4 10zM1 71l16-18-6 13 13-3-7 8zM53 7l2 9 9 2-9 2-2 9-2-9-9-2 9-2zM5 22h3v3H5zM57 43h3v3h-3zM72 4h3v3h-3zM2 45h2v2H2z"/></g>'
const logo='<div class="logo"><svg role="img" aria-label="СВОИ" viewBox="0 0 492 86">'+forest+'<g transform="translate(492) scale(-1 1)">'+forest+'</g><g transform="translate(92 6) skewX(-7)" fill="currentColor" fill-rule="evenodd"><path d="M77 31H49C46 16 28 20 28 38S46 59 49 45H77C74 85 0 90 0 38S74-10 77 31Z"/><path d="M80 2H123Q151 2 151 21Q151 32 139 36Q154 39 154 54Q154 74 127 74H80ZM106 18V30H118Q129 24 118 18ZM106 45V58H120Q132 51 120 45Z"/><ellipse cx="195" cy="38" rx="40" ry="38"/><path fill="#e73626" d="M195 5L200 26L220 15L208 33L230 38L208 43L220 61L200 50L195 71L190 50L170 61L182 43L160 38L182 33L170 15L190 26Z"/><path d="M237 2H264V37L288 2H313V74H286V39L262 74H237Z"/></g></svg></div>'
const badges=[
 '<path d="M32 0L38 21L52 12L43 26L64 32L43 38L52 52L38 43L32 64L26 43L12 52L21 38L0 32L21 26L12 12L26 21Z"/>',
 '<path d="M34 1L4 37H25L17 63L60 23H38L51 1Z"/>',
 '<path fill-rule="evenodd" d="M0 32a32 32 0 1 0 64 0a32 32 0 1 0-64 0M30 7v19L16 13Q21 8 30 7M34 7v19l14-13Q43 8 34 7M51 16L38 30h19Q56 21 51 16M57 34H38l13 14Q56 43 57 34M48 51L34 38v19Q43 56 48 51M30 57V38L16 51Q21 56 30 57M13 48L26 34H7Q8 43 13 48M7 30H26L13 16Q8 21 7 30"/>'
]
const badge=i=>'<svg aria-hidden="true" viewBox="0 0 64 64" fill="currentColor">'+badges[i]+'</svg>'
function score(j){
 const hot=s.phase==='question'&&s.who===j
 return '<div class="score '+(hot?'active':'')+'" style="--c:'+colors[j]+'">'+badge(j)+'<b>'+teams[j]+'</b>'+(h?'<span class="key '+(s.online?.[j]?'on':'')+'">'+(j+1)+'</span>':'')+'<strong>'+fmt(s.score[j])+'</strong></div>'
}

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
 if(s.phase==='board'&&!sec&&$('#status')){$('#status').textContent='Время вышло';document.querySelectorAll('.tile').forEach(b=>b.disabled=true)}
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
const choices={
 3:'Сто   /   Тысяча   /   Миллион',
 4:'Опера   /   Рэп   /   Кантри',
 10:'Один дома   /   Эльф   /   Гринч',
 11:'Дневник памяти   /   Ла-Ла Ленд   /   Титаник',
 12:'Джуманджи   /   Парк юрского периода   /   Аватар',
 13:'Послезавтра   /   2012   /   Геошторм',
 14:'Двойной форсаж   /   Форсаж 5   /   Токийский дрифт',
 29:'Медь   /   Золото   /   Железо'
}
function picture(q,reveal=false){
 const large=reveal&&[0,2,5,6,7,8,9,15,16,17,18,19,20,21,22,23,24,25].includes(q)
 return '<figure class="frame f'+q+'"><img alt="'+(reveal?'Разгадка':'Иллюстрация к вопросу')+'" src="photo/q'+q+(large?'r':'')+'.webp" draggable="false"></figure>'
}
function solution(){
 return picture(s.q,true)+'<section class="copy"><div class="label">'+cats[Math.floor(s.q/5)]+' · '+s.price+'</div><h1>'+esc(s.solution)+'</h1><p>'+esc(s.notice)+'</p>'+(h?'<div class="actions">'+btn('back','К табло →','primary')+'<a class="source" href="sources.html#q'+s.q+'" target="_blank" rel="noopener">Источник</a></div>':'')+'</section>'
}


function question(phone,i){
 let a=s.who,wait=s.ready>now(),busy=a!==null,lock=s.block.includes(i)
 let title='<div class="label">'+cats[Math.floor(s.q/5)]+' · '+s.price+'</div>'
 if(s.mod!=null)title+='<div class="gold">✦ '+mods[s.mod]+'</div>'
 if(wait)title+='<span id="delay"></span>'
 if(phone)return title+btn('buzz',busy?(a===i?'Отвечай':teams[a]):lock?'Пас':s.mod===5?'Выбор':wait?'…':'ЖМИ','buzz',busy||lock||wait||s.mod===5)
 let photo=s.q<30,body=(photo?picture(s.q)+'<section class="copy">':'')+title+'<h1>'+cards[s.q][0]+'</h1>'
 if(choices[s.q])body+='<p class="choices">'+choices[s.q]+'</p>'
 if(s.q>=15&&s.q<=19)body+='<small>Название выдумано для игры</small>'
 if(s.q>=75&&s.q<80&&h)body+=btn('play',icon('sound')+' Воспроизвести')
 if(s.q>=35&&s.q<40&&!s.demo){
 body=title+'<h1>Угадайте трек</h1>'
 if(h)body+='<div><input type="file" id="track" accept="audio/*"><p>'+esc(loading)+'</p></div><div class="actions">'+btn('reverse','◀ Наоборот','primary',!track)+btn('normal','▶ Обычно','',!track)+btn('stop','Стоп')+btn('demo','Текстовая загадка')+'</div>'
 }else if(h&&s.q<85)body+='<div class="answer">Ответ · '+cards[s.q][1]+'</div>'
 if(busy)body+='<div style="color:'+colors[a]+'">Отвечает команда «'+teams[a]+'»</div>'
 else body+='<div>'+(s.notice|| (s.mod===5?'Кто отвечает?':'Ждём нажатия'))+'</div>'
 if(h)body+='<div class="actions">'+(!busy?ids.map(t=>btn('buzz:'+t,(t+1)+' · '+teams[t],'',wait||s.block.includes(t))).join(''):s.q>=85?['Красное','Чёрное','Зеро'].map((v,j)=>btn('spin:'+j,v,['bad','','good'][j])).join(''):btn('yes','Верно','good')+btn('no','Неверно','bad'))+btn('skip',s.q<30?'Раскрыть':'Пропустить')+'</div>'
 return body+(photo?'</section>':'')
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
 a+='<div class="actions">'+ids.map(j=>done.includes(''+j)?'<b>'+teams[j]+' ✓</b>':h?btn('manual:'+j,'Ввести · '+teams[j]):'<b>'+teams[j]+' …</b>').join(' ')+'</div>'
 if(h)a+=bet?btn('start','Открыть вопрос · 60 с','primary',done.length<3):'<div id="judge">'+btn('judge','Проверить','primary',true)+'</div>'
 return a
}
function ornament(text,caption){
 let ticks=Array.from({length:60},(_,j)=>'<path d="M110 32v'+(j%5?4:9)+'" stroke="#fddc93" stroke-width="'+(j%5?1:2.5)+'" transform="rotate('+j*6+' 110 124)"/>').join('')
 return '<div class="orn"><svg viewBox="0 0 220 234" aria-hidden="true"><defs><linearGradient id="brass" x2="1" y2=".6"><stop stop-color="#b87520"/><stop offset=".23" stop-color="#ffe4a0"/><stop offset=".43" stop-color="#ba7624"/><stop offset=".69" stop-color="#ffecaa"/><stop offset="1" stop-color="#bb7026"/></linearGradient><radialGradient id="glass" cx=".35" cy=".2" r=".82"><stop stop-color="#ec5640"/><stop offset=".45" stop-color="#b31425"/><stop offset=".91" stop-color="#6c0c1a"/><stop offset="1" stop-color="#94201d"/></radialGradient></defs><circle cx="110" cy="12" r="10" stroke="url(#brass)" stroke-width="4" fill="none"/><rect x="89" y="12" width="42" height="19" rx="4" fill="url(#brass) #ffce75"/><circle cx="110" cy="124" r="101" fill="url(#glass) #c61b2c" stroke="url(#brass)" stroke-width="7"/><circle cx="110" cy="124" r="79" fill="none" stroke="#ffca70" opacity=".7"/>'+ticks+'<path d="M41 70Q68 28 128 40Q64 51 41 70" fill="#fff" opacity=".4"/><path fill="#ffe5ae" d="M110 173l3 9 10 2-10 2-3 9-3-9-10-2 10-2z"/></svg><div><span>'+caption+'</span><b>'+text+'</b></div></div>'
}
function garland(){
 let pine=''
 for(let i=0;i<9;i++){
 let needles=''
 for(let j=0;j<20;j++){
 let l=10+Math.sin(j*.16)*10
 needles+='<path d="M'+j*3+' 0l'+l+' -'+l+'m-'+l+' '+l+'l'+l+' '+l+'" stroke="'+['#205b43','#458364','#2b7456','#72a77b'][j%4]+'" stroke-width="2"/>'
 }
 pine+='<g transform="translate('+i*23+' '+(6+3*Math.sin(i))+') rotate('+(i%2?2:23)+')">'+needles+'</g>'
 }
 return '<svg class="pine" viewBox="0 0 260 100" aria-hidden="true">'+pine+'<g stroke="#d4ab59" fill="none"><path d="M43 13v47M107 13v27M186 10v24"/></g><circle cx="43" cy="65" r="15" fill="url(#glass) #c61b2c" stroke="#ffcf8a"/><path d="M29 64l7 4 7-5 7 5 7-4" stroke="#ffdd8a" fill="none" stroke-width="2"/><circle cx="107" cy="44" r="10" fill="url(#brass) #ffce75"/><circle cx="186" cy="37" r="6" fill="url(#glass) #c61b2c"/><g fill="#ffedb2">'+[8,30,57,78,101,132,161,182,205,234].map((x,i)=>'<circle cx="'+x+'" cy="'+(15+9*Math.sin(i*2))+'" r="3"/>').join('')+'</g></svg>'
}
function podium(i){
 let hot=s.phase==='question'&&s.who===i,wrong=s.phase==='question'&&s.block.includes(i)
 let win=s.phase==='win'&&s.score[i]===Math.max(...s.score)
 let correct=['board','reveal'].includes(s.phase)&&s.notice.includes(teams[i]+' +')
 let status=hot?'Отвечает':wrong?'Ошибка':win?'Победа':correct?'Верно':(['answer','bet'].includes(s.phase)&&(s.phase==='bet'?s.bets:s.sent).includes(String(i)))?'Принято':''
 return '<div class="podium '+(hot||win?'lit':wrong?'miss':correct?'hit':'')+'" style="--c:'+colors[i]+'"><i>'+badge(i)+'</i><div><b>'+teams[i]+'</b>'+(status?'<small>'+status+'</small>':'')+'</div><strong>'+fmt(s.score[i])+'</strong></div>'
}
function broadcast(p,count){
 const b=p==='board',q=p==='question',r=p==='reveal',regular=b||q||r
 let info=regular?tm():p==='answer'?tm():''
 if(b)info+='<div class="played">'+count+' из 30</div>'
 if(q||r)info+='<div class="category">'+esc(cats[Math.floor(s.q/5)])+'</div>'
 if(q&&s.mod!=null)info+='<div class="event"><b>Модификатор</b>'+mods[s.mod]+'</div>'
 let title=b?ornament(s.r+1,'Раунд'):regular?'<div class="value"><span>'+(r?'Ответ':'Раунд '+(s.r+1))+'</span><b>'+fmt(s.price)+'</b></div>':ornament('★','Финал')
 let status=q?(s.ready>now()?'<span id="delay"></span>':s.who!=null?'Отвечает «'+teams[s.who]+'»':s.notice|| (s.mod===5?'Выбор ведущего':'Ждём нажатия')):regular?esc(s.notice):''
 let body=''
 if(q||r){
 let prompt=r?esc(s.solution):s.q>=35&&s.q<40&&!s.demo?'Угадайте трек':esc(cards[s.q][0])
 let pics=s.q<30
 body='<section class="stage '+(pics?'withPic':'')+'">'+(pics?picture(s.q,r):'')+'<section class="words"><h1>'+prompt+'</h1>'+(!r&&choices[s.q]?'<p>'+choices[s.q]+'</p>':'')+(!r&&s.q>=15&&s.q<20?'<small>Название выдумано для игры</small>':'')+'</section></section>'
 }else body=b?board():'<section class="stage closing">'+finalUI(false)+'</section>'
 main.className='screen broadcast'+(main.dataset.cue===p?'':' enter');main.dataset.cue=p
 main.innerHTML='<aside>'+logo+title+info+'<div id="status">'+status+'</div></aside>'+body+'<div class="roster">'+ids.map(podium).join('')+'</div>'+garland()+(p==='win'?'<div class="snowfall">'+Array.from({length:56},(_,i)=>'<i style="left:'+((i*37)%100)+'%;animation-delay:'+((i*13)%31)/10+'s"></i>').join('')+'</div>':'')
 tick()
}

function render(){
 let p=s.phase,b=p==='board',q=p==='question',i=Number(role),phone=ids.includes(i),r=p==='reveal',regular=b||q||r
 main.dataset.phase=p
 if(phone){
 main.className='phone';main.style.setProperty('--c',colors[i])
 main.innerHTML=logo+'<div class="phoneTeam">'+badge(i)+teams[i]+'<strong>'+fmt(s.score[i])+'</strong></div><section class="hand">'+(b?'<button disabled class="buzz">Ждём</button><p>Ведущий выбирает вопрос</p>':q?question(true,i):r?'<h2>Вопрос сыгран</h2><p>'+esc(s.notice)+'</p>':finalUI(true,i))+'</section>';tick();return
 }
 let aud=lan?'#'+s.keys?.[3]:'#screen',count=s.used.filter(x=>Math.floor(x/30)===s.r).length
 if(!h){broadcast(p,count);return}
 main.className=(h?'host':'screen')+((q||r)&&s.q<30?' visual':'')
 main.innerHTML='<header><div class="round"><b>'+(regular?'Раунд '+(s.r+1):'Финал')+'</b>'+(regular||p==='answer'?tm():'')+(b&&h?btn('clock',s.end?'Ⅱ':'▶','',false,s.end?'Остановить таймер':'Запустить таймер'):'')+'</div>'+logo+
 (h?'<nav>'+btn('sound',muted?'×':icon('sound'),'',false,'Звук')+'<a href="'+aud+'" target="_blank" rel="noopener" title="Экран для зрителей">'+icon('screen')+'<span>Экран</span></a>'+btn('join',icon('qr')+' Команды')+btn('reset',icon('reset'),'',false,'Начать заново')+'</nav>':'<div class="edition">Новогодний выпуск</div>')+'</header>'+
 (b?board():'<section class="panel">'+(q?question(false):r?solution():finalUI(false))+'</section>')+
 '<div class="scores">'+ids.map(score).join('')+'</div>'+
 (b&&(h||s.notice)?'<footer>'+(h?'<div class="meter"><a class="source" href="sources.html" target="_blank" rel="noopener">Источники</a><b>'+count+' / 30</b><i style="--progress:'+count/30*100+'%"></i></div>':'')+'<span id="status">'+esc(s.notice||'')+'</span>'+(h?btn('round:'+(s.r+1),s.r===2?'В финал →':'Следующий раунд →'):'')+'</footer>':'')
 tick()
}

function join(){
 dlg.innerHTML='<div class="row"><h2>Команды</h2>'+btn('close','Закрыть')+'</div><p>Без телефонов нажимайте 1, 2 или 3.</p>'
 if(lan){
 ip=ip||s.ips[0]||'127.0.0.1'
 dlg.innerHTML+='<p>Подключитесь к Wi-Fi ведущего и сканируйте код команды.</p><select id="ip">'+s.ips.map(a=>'<option '+(a===ip?'selected':'')+'>'+a+'</option>').join('')+'</select><div class="qr">'+ids.map(i=>{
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
document.addEventListener('keydown',e=>{if(h&&!dlg.open&&!e.repeat&&s.phase==='reveal'&&e.key==='Escape')send('back');if(h&&!dlg.open&&!e.repeat&&s.phase==='question'&&/^[123]$/.test(e.key)){initSound();send('buzz',null,+e.key-1)}})
if(joinInfo)phoneRoom()
else if(lan){request();setInterval(()=>request(),450)}
else{
 bc=new BroadcastChannel('svoi-v1')
 if(role==='host'){
 localState=JSON.parse(localStorage.svoi||'null')||fresh()
 hostView();if(sessionStorage.room)hostRoom();bc.onmessage=()=>bc.postMessage(view(localState,'screen'));bc.postMessage(view(localState,'screen'))
 }else{bc.onmessage=e=>{if(e.data.phase)update(e.data)};main.textContent='Откройте вкладку ведущего';bc.postMessage('hello')}
}
