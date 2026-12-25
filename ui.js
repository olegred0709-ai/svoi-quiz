const $=q=>document.querySelector(q),main=$('main'),dlg=$('dialog'),key=location.hash.slice(1)||'host'
let role=key==='screen'?'screen':'host',h,s,offset=0,stamp='',audio,muted=false,ip,bc,localState,seq=0,applied=0
const colors=['#8cdbed','#ff846b','#cfdf65'],now=()=>Date.now()+offset
const icons={
mosaic:'M3 3H11V11H3ZM15 3H21V9H15ZM3 15H9V21H3ZM13 13H21V21H13Z',
cake:'M3 19V11Q3 9 5 9H19Q21 9 21 11V19M1 20H23M3 13Q6 17 9 13Q12 17 15 13Q18 17 21 13M12 9V6M12 2Q9 5 12 6Q15 5 12 2Z',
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
const wordmark=`<svg role="img" aria-label="СВОИ" viewBox="0 0 482 165" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="nougat" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fffad5"/><stop offset=".27" stop-color="#ffdf81"/><stop offset=".6" stop-color="#ffbf3e"/><stop offset=".96" stop-color="#ffe89a"/></linearGradient>
<g id="typeSvoi" fill-rule="evenodd">
<path transform="rotate(-6 62 85)" d="M110 27L105 74H87Q83 43 62 46C34 50 38 123 67 121Q89 121 97 94L115 102C104 144 54 154 24 126C-8 94 9 23 62 24Q80 24 93 32L97 25Z"/>
<path transform="rotate(-2 176 78)" d="M119 22L182 19C232 17 238 59 210 73C248 86 237 132 191 133L122 135L121 120L132 116L130 40L119 37ZM166 39L167 67C200 69 199 33 166 39ZM167 84L168 115C206 116 204 79 167 84Z"/>
<path transform="rotate(5 291 78)" d="M290 18C361 17 364 135 291 135C216 136 217 20 290 18ZM290 38C264 38 268 116 291 115C315 115 316 38 290 38Z"/>
<path transform="rotate(5 406 85)" d="M349 27H401V42L394 45V91L429 41L420 39V25H472V41L463 44V117L473 120V136H419V121L428 117V72L393 122L401 124V139H349V123L359 119V46L349 43Z"/>
</g></defs>
<g stroke-linejoin="round"><use href="#typeSvoi" y="6" stroke="#351016" stroke-width="16"/><use href="#typeSvoi" y="6" fill="#9c0a20" stroke="#bc102c" stroke-width="12"/><use href="#typeSvoi" stroke="#7f1122" stroke-width="10"/><use href="#typeSvoi" fill="url(#nougat)" stroke="#ffedac" stroke-width="2.4"/></g>
<g fill="#c6e8ed"><path d="M13 57Q23 19 63 18Q76 18 89 23L95 20Q107 18 105 36Q104 44 99 42Q95 41 94 35Q82 42 74 35Q61 32 48 39Q39 50 32 45L26 48Q26 61 19 61Z"/><path d="M240 40Q253 8 281 11Q303 1 327 24Q338 35 328 41Q320 41 317 32Q307 35 301 29Q290 30 282 27Q266 36 256 32Q249 43 240 40Z"/></g>
<g fill="#fffdf0"><path d="M14 54Q26 18 56 18Q64 9 78 17L91 21C104 14 109 34 100 35Q94 29 89 31Q79 36 70 30Q46 27 33 42Q20 42 14 54Z"/><path d="M241 37Q250 9 275 10Q301 0 322 18Q335 31 325 32Q315 25 306 26Q296 20 282 23Q256 31 257 26Z"/></g>
<path d="M411 25Q397 4 376 9L380 16L366 21Q379 23 381 32Q395 24 411 30M413 25Q430 2 451 4L445 12L460 15L448 20L453 28Q432 20 416 32" fill="#18a260" stroke="#043522" stroke-width="3"/><path d="M388 18L411 27L439 13" fill="none" stroke="#a9d862" stroke-width="2.5"/>
<g fill="#e21c33" stroke="#8c0c25" stroke-width="2"><circle cx="406" cy="21" r="9"/><circle cx="421" cy="24" r="9"/><circle cx="411" cy="34" r="9"/></g><path stroke="#fff4e0" stroke-linecap="round" stroke-width="4" d="M403 18h1M418 21h1M408 31h1"/>
<path fill="#fffce8" d="M19 93L23 107L38 110L23 114L19 128L15 114L1 110L15 107ZM321 73L325 90L340 94L325 98L321 116L317 98L301 94L317 90ZM224 9L227 18L236 21L227 24L224 33L221 24L212 21L221 18Z"/>
</svg>`
function parcel(id,color,rot){
 const [p,d,l,r,u,v]=[
 ['#d62337','#700e25','#ff5960','#e69925','#ffed9c','#9e510a'],
 ['#0f9666','#005040','#4acb88','#b90c2d','#ff7861','#6b0c1b'],
 ['#f3b838','#b55513','#ffec93','#05804a','#78daa0','#00372c']
 ][color]
 const pattern=[
 '<path fill="#fff4be" d="M12 1L14 10L23 12L14 14L12 23L10 14L1 12L10 10ZM0 -3a3 3 0 1 0 .1 0M24 -3a3 3 0 1 0 .1 0M0 21a3 3 0 1 0 .1 0M24 21a3 3 0 1 0 .1 0"/>',
 '<path d="M-6 6L6 -6M-6 30L30 -6M18 30L30 18" stroke="#ffe8ac" stroke-width="6"/><path d="M0 19L19 0M19 24L24 19" stroke="#ffc449" stroke-width="2"/>',
 '<path d="M0 12L12 0L24 12L12 24Z" stroke="#fffdca" fill="none" stroke-width="3"/><circle cx="12" cy="12" r="3" fill="#bb5516"/>'
 ][color]
 const rib='url(#r'+id+')',paper='url(#p'+id+')',patterned='url(#m'+id+')'
 const loop=`<path d="M78 53C65 13 30 1 19 18C5 42 42 57 78 53Z" fill="${rib}" stroke="${v}" stroke-width="2"/><path fill="${v}" d="M70 49Q32 47 28 31C24 15 57 27 70 49Z"/><path d="M74 50Q47 27 29 29Q33 41 74 50" fill="${r}"/><path d="M19 26C29 5 54 17 66 34" fill="none" stroke="${u}" stroke-width="3"/>`
 return `<svg class="present gift${id}" aria-hidden="true" viewBox="0 0 164 160" style="--tilt:${rot}deg"><defs><linearGradient id="p${id}" x2=".24" y2="1"><stop stop-color="${l}"/><stop offset=".25" stop-color="${p}"/><stop offset="1" stop-color="${d}"/></linearGradient><linearGradient id="r${id}" x2="1" y2=".13"><stop stop-color="${v}"/><stop offset=".23" stop-color="${u}"/><stop offset=".6" stop-color="${r}"/><stop offset=".86" stop-color="${u}"/><stop offset="1" stop-color="${v}"/></linearGradient><pattern id="m${id}" width="24" height="24" patternUnits="userSpaceOnUse">${pattern}</pattern></defs>
 <g transform="translate(9 5)">
 <g transform="matrix(1 .13 0 1 4 54)"><rect width="100" height="78" fill="${paper}"/><rect width="100" height="78" fill="${patterned}" opacity=".79"/><rect x="38" width="23" height="78" fill="${rib}"/><path fill="#1c030f" opacity=".3" d="M0 0h100v20H0z"/></g>
 <g transform="matrix(1 -.46 0 1 104 67)"><rect width="35" height="78" fill="${d}"/><rect width="35" height="78" fill="${patterned}" opacity=".34"/><path fill="${r}" d="M10 0H25V78H10Z"/><path fill="#160515" opacity=".4" d="M0 0h35v20H0Z"/></g>
 <path d="M0 47L40 30L144 42L106 61Z" fill="${l}"/><path d="M0 47L106 61V82L0 68Z" fill="${p}"/><path d="M106 61L144 42V64L106 82Z" fill="${d}"/>
 <path fill="${rib}" d="M39 52L80 35L103 38L62 55V76L39 73Z"/><path fill="${r}" d="M15 41L29 35L133 48V69L118 76V55Z"/>
 <path d="M0 47L106 61L144 42" stroke="#fff3be" stroke-width="2.2" fill="none" opacity=".75"/>
 <path d="M67 43Q29 51 24 85L37 78L43 91Q45 57 77 48M74 43Q107 43 112 78L102 74L97 88Q91 61 69 49" fill="${rib}" stroke="${v}" stroke-width="1.5"/>
 <g transform="translate(-7 -2)">${loop}<g transform="translate(152 0) scale(-1 1)">${loop}</g>
 <rect x="64" y="36" width="23" height="21" rx="7" stroke="${v}" stroke-width="2" fill="${rib}"/></g></g></svg>`
}
const logo='<div class="logo">'+parcel('left',0,-15)+wordmark+parcel('right',1,14)+'</div>'
const backdrop='<div class="holiday" aria-hidden="true">'+parcel('a',2,19)+parcel('b',0,-18)+parcel('c',1,18)+parcel('d',2,-14)+'</div>'


const badges=[
 '<path d="M32 0L38 21L52 12L43 26L64 32L43 38L52 52L38 43L32 64L26 43L12 52L21 38L0 32L21 26L12 12L26 21Z"/>',
 '<path d="M34 1L4 37H25L17 63L60 23H38L51 1Z"/>',
 '<path fill-rule="evenodd" d="M0 32a32 32 0 1 0 64 0a32 32 0 1 0-64 0M30 7v19L16 13Q21 8 30 7M34 7v19l14-13Q43 8 34 7M51 16L38 30h19Q56 21 51 16M57 34H38l13 14Q56 43 57 34M48 51L34 38v19Q43 56 48 51M30 57V38L16 51Q21 56 30 57M13 48L26 34H7Q8 43 13 48M7 30H26L13 16Q8 21 7 30"/>'
]
const badge=i=>'<svg aria-hidden="true" viewBox="0 0 64 64" fill="currentColor">'+badges[i]+'</svg>'
function points(value){
 return '<strong'+(value<0?' class="minus"':'')+'>'+fmt(value)+'</strong>'
}
function score(j){
 const hot=s.phase==='question'&&s.who===j
 return '<div class="score '+(hot?'active':'')+'" style="--c:'+colors[j]+'">'+badge(j)+'<b>'+teams[j]+'</b>'+(h?'<span class="key '+(s.online?.[j]?'on':'')+'">'+(j+1)+'</span>':'')+points(s.score[j])+'</div>'
}

const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const btn=(a,b,c='',disabled=false,title='')=>'<button class="'+c+'" data-a="'+a+'" '+(disabled?'disabled':'')+' title="'+title+'">'+b+'</button>'
const fmt=n=>n.toLocaleString('ru-RU').replace('-','−'),tm=()=>'<span class="clock">'+icon('clock')+'<span id="time"></span></span>'
function initSound(){if(!audio)audio=new AudioContext();audio.resume()}
function tone(freq,d=.16,t=0,type='sine'){
 if(!audio||muted)return
 let o=audio.createOscillator(),g=audio.createGain(),a=audio.currentTime+t
 o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.001,a);g.gain.exponentialRampToValueAtTime(.14,a+.015);g.gain.exponentialRampToValueAtTime(.001,a+d);o.connect(g);g.connect(audio.destination);o.start(a);o.stop(a+d)
}
const isBrain=q=>q>=30&&q<35
const cakeCard=q=>q>=65&&q<70
const illustrated=q=>q!=null&&(q<35||q>=40&&q<45||q>=60&&q<70||q>=80&&q<85)
const stored=q=>isBrain(q)?JSON.parse(localStorage.getItem('svoi-photo-'+q)||'null'):null
const responseFor=q=>stored(q)?.name||cards[q][1]
function photos(){
 if(!h)return
 dlg.innerHTML='<div class="row"><h2>Брейнротология</h2>'+btn('close','Закрыть')+'</div><p>Все пять карточек готовы. Замены сохраняются только в этом браузере.</p><div class="photos">'+[30,31,32,33,34].map(q=>{
 let card=stored(q)||{src:'photo/q'+q+'.webp'}
 return '<form data-photo="'+q+'"><b>'+((q-29)*200)+'</b><img alt="" '+(card?'src="'+card.src+'"':'hidden')+'><label>Фото<input type="file" accept="image/jpeg,image/png,image/webp" '+(card?'':'required')+'></label><input aria-label="Имя" maxlength="64" required placeholder="Имя"><button type="submit">Сохранить</button><button type="button" class="restore" title="Вернуть исходную карточку">↺</button></form>'
 }).join('')+'</div>'
 for(let form of dlg.querySelectorAll('form')){
 let q=+form.dataset.photo,file=form.querySelector('input[type=file]'),name=form.querySelector('[aria-label]'),preview=form.querySelector('img'),save=form.querySelector('button')
 let src=preview.getAttribute('src');name.value=responseFor(q)
 form.querySelector('.restore').onclick=()=>{
 if(!confirm('Вернуть исходные фото и имя для этой карточки?'))return
 localStorage.removeItem('svoi-photo-'+q);photos()
 }
 name.oninput=()=>save.textContent='Сохранить'
 file.onchange=async()=>{
 if(!file.files[0])return
 save.disabled=true;name.value=file.files[0].name.replace(/\.[^.]+$/,'').slice(0,64)
 try{
 let im=await createImageBitmap(file.files[0]),c=document.createElement('canvas'),k=Math.min(1,900/Math.max(im.width,im.height))
 c.width=Math.round(im.width*k);c.height=Math.round(im.height*k)
 c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close()
 src=c.toDataURL('image/webp',.86);preview.src=src;preview.hidden=false;save.textContent='Сохранить'

 }catch{alert('Не удалось открыть фото. Выберите JPG или PNG.');file.value=''}
 save.disabled=false
 }
 form.onsubmit=e=>{
 e.preventDefault();if(!src||!name.value.trim())return
 try{localStorage.setItem('svoi-photo-'+q,JSON.stringify({name:name.value.trim(),src}));save.textContent='Готово ✓'}
 catch{alert('Мало места. Выберите файл меньшего размера.')}
 }
 }
 if(!dlg.open)dlg.showModal()
}
let custom=false
async function bundled(reverse){
 const q=s.q
 if(track)return playTrack(reverse)
 let id=trackId=Symbol()
 try{
 loading='Загрузка…';render()
 let r=await fetch('audio/q'+q+'.mp3?v=18')
 if(!r.ok)throw Error()
 let b=await audio.decodeAudioData(await r.arrayBuffer())
 if(id!==trackId||s.q!==q)return
 track=b;loading='';custom=false;render();playTrack(reverse)
 }catch{if(id===trackId){loading='Не удалось загрузить запись. Попробуйте ещё раз.';render()}}
}
function soundPanel(q){
 let music=q<40
 return '<div class="actions">'+(music?btn('reverse','◀ Наоборот','primary')+btn('normal','▶ Обычно'):btn('play',icon('sound')+' Воспроизвести','primary'))+btn('stop','Стоп')+'</div>'+
 (music?'<div><label class="upload">Свой трек<input type="file" id="track" accept="audio/*"></label></div>':'')+
 (loading?'<small>'+esc(loading)+'</small>':'')+peek(custom?loading:cards[q][1])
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
 try{let b=await audio.decodeAudioData(await file.arrayBuffer());if(id!==trackId)return;track=b;custom=true;loading=file.name}
 catch{if(id===trackId)loading='Не удалось открыть. Попробуйте MP3 или WAV.'}
 render()
})
const joining=key.startsWith('join-'),memory='svoi:join-'+(joinInfo?.[1]||key.slice(5))
const device=joining?(localStorage[memory] ||= Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')):''
const defaults=teams.slice()
function lobby(full,error){
 role='guest';h=false;s=null;stamp=''
 if(!$('#signup')||full!==!!$('#sold')){
 main.className='phone'
 main.innerHTML=backdrop+logo+'<section id="signup">'+(full?'<h2 id="sold">Все три места заняты</h2><p>Регистрация закрыта. Можно болеть за команды!</p>':'<h2>Как назовёте команду?</h2><form><label for="team">Название команды</label><input id="team" maxlength="12" placeholder="Например, Мандарины" required autocomplete="off"><small>До 12 букв или цифр. Можно с пробелами и дефисами.</small><button type="submit" class="primary">Вступить в игру</button><p id="error" role="alert"></p></form><p>Один телефон на команду. Играют первые три команды.</p>')+'</section>'
 if($('#signup form'))$('#signup form').onsubmit=e=>{e.preventDefault();request({op:'register',name:$('#team').value})}
 }
 if(error&&$('#error'))$('#error').textContent=error
}
function roster(v){
 if(!$('#places'))return
 let list=v.names||[];if($('#cloud'))$('#cloud').hidden=list.length===3
 $('#places').textContent=list.length===3?'Регистрация закрыта':'Занято мест · '+list.length+' из 3'
 document.querySelectorAll('[data-seat]').forEach((el,i)=>el.textContent=(i+1)+'   '+(list[i]?list[i]+(v.online[i]?' ●':' · нет связи'):'Свободно'))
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

function update(v){
 ids.forEach(i=>teams[i]=v.names?.[i]||defaults[i]);roster(v)
 if(s&&(v.q!==s.q||v.phase!==s.phase)){custom=false;stopTrack();trackId=null;track=null;loading=''}
 let next=v.rev+'|'+v.online+'|'+v.names
 if(stamp===next)return
 if(s&&s.rev!==v.rev&&h){
 if(v.phase==='modifier'&&(s.phase!==v.phase||s.q!==v.q))[392,494,587,784].forEach((n,j)=>tone(n,.32,j*.105))
 else if(v.phase==='spinning'){
 for(let j=0;j<22;j++)tone(630+(j%3)*80,.045,.055*j+.00023*j*j*j,'triangle')
 }
 else if(v.phase==='reveal'&&v.q>=85){tone(587,.23);tone(880,.38,.12)}
 else if(v.phase==='win')[523,659,784,1047].forEach((n,j)=>tone(n,.7,j*.19))
 else if(v.who!=null)tone(850,.4)
 else if(v.notice?.includes('+')){tone(660);tone(990,.32,.11)}
 else if(v.notice)tone(170,.42)
 else tone(480,.19)
 }
 const typing=document.activeElement?.id==='estimate',typed=$('#estimate')?.value
 const keepEntry=joinInfo&&$('#entry')&&s?.phase===v.phase&&
  !(v.phase==='bet'?v.bets:v.sent).includes(role)
 stamp=next;s=v;h=role==='host';if(v.phase==='question'&&v.mod===5&&dlg.querySelector('[data-a^="jump:"]'))dlg.close();if(!keepEntry)render();if(typed&&$('#estimate'))$('#estimate').value=typed;if(typing)document.querySelector('#estimate')?.focus()
}
async function request(cmd){
 if(!lan){
 if(joinInfo){sendPhoneCommand(cmd);return}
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
 if(s.phase==='spinning'&&h&&now()>=s.spinStart+3950&&Date.now()>=settleAttempt){
 settleAttempt=Date.now()+700;send('settle');return
 }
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
 a+='<div class="cat">'+icon(['smile','head','film','gift','eye','pen','smile','sound','eye','film','pen','gift','pen','cake','head','sound','mosaic','cup'][n])+'<span>'+cats[n]+'</span></div>'
 for(let k=0;k<5;k++){let q=n*5+k,u=s.used.includes(q),b=u?'·':(s.r+1)*(k+1)*100
 a+=h?btn('open:'+q,b,'tile'+(u?' used':''),u):'<div class="tile '+(u?'used':'')+'" style="justify-content:center">'+b+'</div>'}
 }
 return a+'</div>'
}
function guide(tab=s.r){
 if(!h)return
 let sections=tab===3?finals.map(([name,q,a])=>[name,[[q,a]]]):cats.slice(tab*6,tab*6+6).map((name,k)=>[name,cards.slice(tab*30+k*5,tab*30+k*5+5)])
 dlg.innerHTML='<div class="row"><h2>Ответы ведущего</h2>'+btn('close','Закрыть')+'</div><div class="actions">'+[0,1,2,3].map(i=>btn('guide:'+i,i===3?'Финал':'Раунд '+(i+1),i===tab?'primary':'')).join('')+'</div><section class="keys">'+sections.map(([name,items],k)=>'<h3>'+esc(name)+'</h3>'+items.map(([q,a],j)=>'<article><b>'+(tab===3?'':(tab+1)*(j+1)*100)+'</b><div>'+esc(q||'Фото '+(j+1))+'<strong>'+esc(tab===1&&k===0?responseFor(30+j):tab===2&&k===5?'Исход определяет колесо. Зеро даёт ×5.':a)+'</strong></div></article>').join('')).join('')+'</section>'
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function resetMenu(){
 if(!h)return
 const locked=s.phase==='spinning'||s.phase==='question'&&s.mod===5
 dlg.innerHTML='<div class="row"><h2>Сброс</h2>'+btn('close','Отмена')+'</div><div class="resetChoices">'+
 btn('resetQuestions','<b>Сбросить вопросы</b><small>'+(locked?(s.phase==='spinning'?'Дождитесь остановки рулетки.':'Сначала оцените ответ на секрет.'):'Открыть все 90 ячеек и обновить таймер. Раунд, очки и команды сохранятся.')+'</small>','primary',locked)+
 btn('rematch','<b>Новая игра с теми же командами</b><small>Первый раунд, все вопросы и нулевой счёт. Телефоны останутся подключены.</small>')+
 btn('reset','<b>Полный сброс</b><small>Начать заново, обнулить очки и освободить места для других команд.</small>','bad')+'</div>'
 if(!dlg.open)dlg.showModal()
}
function rounds(){
 if(!h)return
 dlg.innerHTML='<div class="row"><h2>Перейти к раунду</h2>'+btn('close','Закрыть')+'</div><p>Команды, очки и сыгранные вопросы сохранятся. Текущий вопрос закроется. Таймер выбранного раунда начнётся заново.</p><div class="actions">'+[0,1,2,3].map(i=>btn('jump:'+i,i===3?'Финал':'Раунд '+(i+1),i===s.r+1?'primary':'')).join('')+btn('resetMenu','Сброс…')+'</div>'
 dlg.showModal()
}
function peek(answer){
 return '<details class="secret"><summary>Посмотреть ответ</summary><div class="answer">'+esc(answer)+'</div></details>'
}

function picture(q,reveal=false){
 if(!reveal&&q>=41&&q<=44){
 const [x,y,w,h]=[[48,66,15,27],[18,0,65,11],[43,47,19,16],[70,13,19,23]][q-41]
 return '<figure class="frame f'+q+'"><div class="hiddenDetail"><img alt="Фото с закрытой деталью" draggable="false" src="photo/q'+q+'r.webp?v=29"><i style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%">?</i></div></figure>'
 }
 if(isBrain(q))return '<figure class="frame brain"><img alt="" src="'+(stored(q)?.src||'photo/q'+q+'.webp')+'"></figure>'
 const large=reveal&&[0,2,3,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,40,41,42,43,44,65,66,67,68,69,80,81,82,83,84].includes(q)
 return '<figure class="frame f'+q+'"><img alt="'+(reveal?(q>=10&&q<=14?'Афиша фильма':'Разгадка'):'Иллюстрация к вопросу')+'" src="photo/q'+q+(large?'r':'')+'.webp?v=29" draggable="false">'+'</figure>'
}
let settleAttempt=0
function spinningWheel(){
 const elapsed=Math.max(0,now()-s.spinStart)
 const wedges=Array.from({length:9},(_,i)=>{
 const fill=i===8?'#14815c':i%2?'#151d25':'#db3c35'
 return '<g transform="rotate('+40*i+' 200 200)"><path d="M200 200L142.2 41.2A169 169 0 0 1 257.8 41.2Z" fill="'+fill+'" stroke="#f8d491" stroke-width="2"/><path d="M200 50V63" stroke="#ffe0a2" stroke-width="3"/><text x="200" y="106" text-anchor="middle" fill="#fff2cb" font-size="32" font-weight="800">'+(i===8?'0':'◆')+'</text></g>'
 }).join('')
 return '<div class="wheel" role="img" aria-label="Рулетка крутится" style="--spin-end:'+(2160-40*s.slot)+'deg;--lag:-'+Math.floor(elapsed)+'ms"><svg viewBox="0 0 400 400" aria-hidden="true"><defs><linearGradient id="metal" x2=".4" y2="1"><stop stop-color="#fff5c3"/><stop offset=".36" stop-color="#da9442"/><stop offset=".7" stop-color="#ffe4a3"/><stop offset="1" stop-color="#9d561b"/></linearGradient><radialGradient id="pear"><stop stop-color="#fffbe0"/><stop offset="1" stop-color="#c88a38"/></radialGradient></defs><circle cx="200" cy="200" r="189" fill="#5b201e" stroke="url(#metal)" stroke-width="12"/><g class="rotor">'+wedges+'<circle cx="200" cy="200" r="82" fill="#0c382f" stroke="url(#metal)" stroke-width="10"/><path d="M200 142L214 186L258 200L214 214L200 258L186 214L142 200L186 186Z" fill="url(#metal)"/><circle cx="200" cy="200" r="24" fill="url(#pear)" stroke="#885320" stroke-width="4"/></g><g class="marble"><circle cx="200" cy="65" r="12" fill="#140b0444"/><circle cx="200" cy="61" r="11" fill="#fff5d5" stroke="#b37f3e" stroke-width="2"/></g><path d="M176 5H224L200 42Z" fill="url(#metal)" stroke="#754320" stroke-width="3"/></svg></div>'
}


function drawResult(){
 if(s.phase==='spinning')return spinningWheel()
 return '<div class="drawResult draw'+s.draw+'"><i aria-hidden="true"></i><h1>'+esc(s.solution)+'</h1></div>'
}
function solution(){
 if(s.q>=85)return drawResult()+(s.phase==='spinning'?'':btn('back','К табло →','primary'))
 return picture(s.q,true)+'<section class="copy"><div class="label">'+cats[Math.floor(s.q/5)]+' · '+s.price+'</div><h1>'+esc(isBrain(s.q)?responseFor(s.q):s.solution)+'</h1>'+'<p>'+esc(s.notice)+'</p>'+(h?'<div class="actions">'+btn('back','К табло →','primary')+(isBrain(s.q)?'':'<a class="source" href="sources.html#q'+s.q+'" target="_blank" rel="noopener">Источник</a>')+'</div>':'')+'</section>'
}


function upNext(){return s.double?'Следующий вопрос ×2':''}
function eventCard(){
 const n=s.mod,t=s.task,owner=t.owner,choose=op=>ids.filter(j=>j!==owner).map(j=>btn(op+':'+j,esc(teams[j]),'teamPick pick'+j)).join('')
 let line='',sub='',controls='',heading=mods[n],stamp=['±','⇄','≈','×2','✕','?'][n]
 if(n===3){
 line='Следующий вопрос стоит вдвое больше.'
 sub='Верно — двойной выигрыш. Ошибка — двойной штраф.'
 }else if(t.done){
 line=esc(t.result)
 if(n===2){
 heading='Ответ · '+fmt(t.correct)
 sub=ids.map(j=>esc(teams[j])+' · '+fmt(t.guesses[j])).join('　')
 }
 if(n===4)sub='Засчитано ответов · '+t.count
 }else if(n===2){
 line=t.prompt
 sub='Ближайший ответ приносит '+fmt(s.price)+' очков. Ответили '+t.sent.length+' из 3.'
 if(h)controls=t.sent.length===3?btn('compare','Сравнить ответы','primary'):ids.map(j=>btn('guess:'+j,esc(teams[j])+(t.sent.includes(j)?' ✓':' · ввести'),'teamPick pick'+j,t.sent.includes(j))).join('')
 else if(ids.includes(Number(role)))controls=t.sent.includes(Number(role))?'<strong>Ответ принят</strong>':'<input id="estimate" aria-label="Ваше число" inputmode="numeric" maxlength="9" placeholder="Ваше число">'+btn('guess','Отправить','primary')
 }else if(owner===null){
 line=n===0?'У команды, открывшей ячейку, весь счёт меняет знак. Плюс становится минусом и наоборот.':n===1?'Команда, открывшая ячейку, меняется счётом с соперником.':n===5?'Передайте вопрос сопернику. Только он сможет ответить.':'Отвечайте неправильно, пока ведущий не скажет «Стоп».'
 sub=(n===4?'За каждый неверный ответ +100. ':'')+'Кто открыл ячейку?'
 if(h)controls=choose('owner')
 }else if(n===4){
 heading=esc(teams[owner])+' · +'+fmt(t.count*100)
 line=t.prompt
 sub='Отвечайте неправильно до команды «Стоп»'
 if(h)controls=btn('wrongPoint','Засчитать +100','good')+btn('passQuick','Дальше без очков')+btn('endQuick','Стоп','bad')
 }else{
 line='«'+esc(teams[owner])+'», '+(n===1?'с кем меняетесь очками?':'кому передаёте вопрос?')
 sub=n===1?'Команды обменяются всем счётом.':'Одна попытка. Без возврата и перехвата.'+(s.double?' · Цена ×2':'')
 if(h||Number(role)===owner)controls=choose('target')
 }
 if(h)controls+=t.done?btn('back','К табло →','primary'):btn('cancelTask','Снять','removeTask')
 return '<div class="surprise event20"><div class="seal">'+stamp+'</div><div class="ribbon">'+(n===5?'Секрет':n===4&&owner!==null?'Отвечай неправильно':'Модификатор')+'</div><h1>'+heading+'</h1><p>'+line+'</p>'+(sub?'<strong>'+sub+'</strong>':'')+(controls?'<div class="actions">'+controls+'</div>':'')+'</div>'
}

function question(phone,i){
 let a=s.who,wait=s.ready>now(),busy=a!==null,lock=s.block.includes(i)
 let title=s.q>=85?(phone?'<div class="label">'+cards[s.q][0]+'</div>':''):'<div class="label">'+cats[Math.floor(s.q/5)]+' · '+s.price+'</div>'
 if(s.mod!=null)title+='<div class="gold">✦ '+mods[s.mod]+(s.mod===5&&s.price>(s.q%5+1)*(s.r+1)*100?' · ×2':'')+'</div>'
 if(wait)title+='<span id="delay"></span>'
 if(phone&&s.mod===5)return title+'<h2>'+(a===i?'Отвечаете только вы':'Отвечает «'+esc(teams[a])+'»')+'</h2><p>Одна попытка. Без передачи и перехвата.</p>'
 if(phone)return title+btn('buzz',busy?(a===i?'Отвечай':teams[a]):lock?'Пас':s.mod===5?'Выбор':wait?'…':'ЖМИ',busy&&a!==i?'buzz taken':'buzz',busy||lock||wait||s.mod===5)
 let photo=illustrated(s.q),body=(photo?picture(s.q)+'<section class="copy">':'')+title+'<h1>'+cards[s.q][0]+'</h1>'
 if(s.q>=15&&s.q<=19)body+='<small>Название выдумано для игры</small>'
 if(h&&(s.q>=35&&s.q<40||s.q>=75&&s.q<80))body+=soundPanel(s.q)
 else if(h&&s.q<85)body+=peek(responseFor(s.q))
 if(s.mod===5)body+='<div style="color:'+colors[a]+'">Только «'+esc(teams[a])+'» · одна попытка</div>'
 else if(busy)body+='<div style="color:'+colors[a]+'">Отвечает команда «'+teams[a]+'»</div>'
 else body+='<div>'+(s.notice|| (s.mod===5?'Кто отвечает?':'Ждём нажатия'))+'</div>'
 if(h)body+='<div class="actions">'+(!busy?ids.map(t=>btn('buzz:'+t,(t+1)+' · '+teams[t],'',wait||s.block.includes(t))).join(''):cakeCard(s.q)?btn('cake:1','Торт','cakevote')+btn('cake:0','Не торт','cakevote'):s.q>=85?['Красное','Чёрное','Зеро'].map((v,j)=>btn('spin:'+j,v,['bad','','good'][j])).join(''):btn('yes','Верно','good')+btn('no','Неверно','bad'))+(s.mod===5?'':btn('skip',illustrated(s.q)?'Раскрыть':'Пропустить'))+'</div>'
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
 if(h&&['bet','answer'].includes(p))a+=peek((bet?f[1]+' — ':'')+f[2])
 if(h)a+=bet?btn('start','Открыть вопрос · 60 с','primary',done.length<3):'<div id="judge">'+btn('judge','Проверить','primary',true)+'</div>'
 return a
}
function ornament(text,caption){
 let ticks=Array.from({length:60},(_,j)=>'<path d="M110 32v'+(j%5?4:9)+'" stroke="#fddc93" stroke-width="'+(j%5?1:2.5)+'" transform="rotate('+j*6+' 110 124)"/>').join('')
 return '<div class="orn"><svg viewBox="0 0 220 234" aria-hidden="true"><defs><linearGradient id="brass" x2="1" y2=".6"><stop stop-color="#b87520"/><stop offset=".23" stop-color="#ffe4a0"/><stop offset=".43" stop-color="#ba7624"/><stop offset=".69" stop-color="#ffecaa"/><stop offset="1" stop-color="#bb7026"/></linearGradient><radialGradient id="glass" cx=".35" cy=".2" r=".82"><stop stop-color="#ec5640"/><stop offset=".45" stop-color="#b31425"/><stop offset=".91" stop-color="#6c0c1a"/><stop offset="1" stop-color="#94201d"/></radialGradient></defs><circle cx="110" cy="12" r="10" stroke="url(#brass)" stroke-width="4" fill="none"/><rect x="89" y="12" width="42" height="19" rx="4" fill="url(#brass) #ffce75"/><circle cx="110" cy="124" r="101" fill="url(#glass) #c61b2c" stroke="url(#brass)" stroke-width="7"/><circle cx="110" cy="124" r="79" fill="none" stroke="#ffca70" opacity=".7"/>'+ticks+'<path d="M41 70Q68 28 128 40Q64 51 41 70" fill="#fff" opacity=".4"/><path fill="#ffe5ae" d="M110 173l3 9 10 2-10 2-3 9-3-9-10-2 10-2z"/></svg><div><span>'+caption+'</span><b>'+text+'</b></div></div>'
}
function podium(i){
 let hot=s.phase==='question'&&s.who===i,wrong=s.phase==='question'&&s.block.includes(i)
 let win=s.phase==='win'&&s.score[i]===Math.max(...s.score)
 let correct=['board','reveal'].includes(s.phase)&&s.notice.includes(teams[i]+' +')
 let status=hot?'Отвечает':wrong?'Ошибка':win?'Победа':correct?'Верно':(['answer','bet'].includes(s.phase)&&(s.phase==='bet'?s.bets:s.sent).includes(String(i)))?'Принято':''
 return '<div class="podium '+(hot||win?'lit':wrong?'miss':correct?'hit':'')+'" style="--c:'+colors[i]+'"><i>'+badge(i)+'</i><div><b>'+teams[i]+'</b>'+(status?'<small>'+status+'</small>':'')+'</div>'+points(s.score[i])+'</div>'
}
function broadcast(p,count){
 const b=p==='board',q=p==='question',r=p==='reveal'||p==='spinning',e=p==='modifier',regular=b||q||r||e
 let info=regular?tm():p==='answer'?tm():''
 if(b)info+='<div class="played">'+count+' из 30</div>'
 if(q||r)info+='<div class="category">'+esc(cats[Math.floor(s.q/5)])+'</div>'
 if(q&&s.mod===5)info+='<div class="event"><b>Секрет'+(s.price>(s.q%5+1)*(s.r+1)*100?' · ×2':'')+'</b>Одна попытка. Без передачи и перехвата.</div>'
 else if(q&&s.mod!=null)info+='<div class="event"><b>Модификатор</b>'+mods[s.mod]+(s.mod===5&&s.price>(s.q%5+1)*(s.r+1)*100?' · ×2':'')+'</div>'
 let title=(q||r)&&s.q>=85?ornament(s.r+1,'Раунд'):b?ornament(s.r+1,'Раунд'):regular?'<div class="value"><span>'+(r?'Ответ':'Раунд '+(s.r+1))+'</span><b>'+fmt(s.price)+'</b></div>':ornament('★','Финал')
 let status=q?(s.ready>now()?'<span id="delay"></span>':s.who!=null?'Отвечает «'+teams[s.who]+'»':s.notice|| (s.mod===5?'Выбор ведущего':'Ждём нажатия')):regular?esc(b&&upNext()||s.notice):''
 let body=''
 if(r&&s.q>=85)body='<section class="stage">'+drawResult()+'</section>'
 else if(q||r){
 let prompt=r?esc(isBrain(s.q)?responseFor(s.q):s.solution):esc(cards[s.q][0])
 let pics=illustrated(s.q)
 body='<section class="stage '+(pics?(!r&&!prompt?'withPic solo':'withPic'):'')+'">'+(pics?picture(s.q,r):'')+'<section class="words"><h1>'+prompt+'</h1>'+(!r&&s.q>=15&&s.q<20?'<small>Название выдумано для игры</small>':'')+'</section></section>'
 if(!r&&s.q>=25&&s.q<30)body='<section class="stage readsign">'+picture(s.q)+'<section class="words"><h1>'+prompt+'</h1></section></section>'
 if(!r&&!prompt)body='<section class="stage withPic solo">'+picture(s.q)+'</section>'
 }else body=e?'<section class="stage">'+eventCard()+'</section>':b?board():'<section class="stage closing">'+finalUI(false)+'</section>'
 main.className='screen broadcast'+(main.dataset.cue===p?'':' enter');main.dataset.cue=p
 main.innerHTML=backdrop+'<aside>'+logo+title+info+'<div id="status">'+status+'</div></aside>'+body+'<div class="roster">'+ids.map(podium).join('')+'</div>'+(p==='win'?'<div class="snowfall">'+Array.from({length:56},(_,i)=>'<i style="left:'+((i*37)%100)+'%;animation-delay:'+((i*13)%31)/10+'s"></i>').join('')+'</div>':'')
 tick()
}

function render(){
 let p=s.phase,b=p==='board',q=p==='question',i=Number(role),phone=ids.includes(i),r=p==='reveal'||p==='spinning',e=p==='modifier',regular=b||q||r||e
 main.dataset.phase=p
 if(phone){
 main.className='phone';main.style.setProperty('--c',colors[i])
 main.innerHTML=backdrop+logo+'<div class="phoneTeam">'+badge(i)+teams[i]+points(s.score[i])+'</div><section class="hand">'+(b?'<button disabled class="buzz">Ждём</button><p>Ведущий выбирает вопрос</p>':e?eventCard():q?question(true,i):r&&s.q>=85?drawResult():r?'<h2>Вопрос сыгран</h2><p>'+esc(s.notice)+'</p>':finalUI(true,i))+'</section>';tick();return
 }
 let aud=lan?'#'+s.keys?.[3]:'#screen',count=s.used.filter(x=>Math.floor(x/30)===s.r).length
 if(!h){broadcast(p,count);return}
 main.className=(h?'host':'screen')+((q||r)&&illustrated(s.q)?' visual':'')
 main.innerHTML=backdrop+'<header><div class="round">'+btn('rounds','<b>'+(regular?'Раунд '+(s.r+1):'Финал')+'</b>','switch',p==='spinning'||q&&s.mod===5,q&&s.mod===5?'Сначала оцените ответ':'Пропустить раунд или перейти к другому')+(regular||p==='answer'?tm():'')+(b&&h?btn('clock',s.end?'Ⅱ':'▶','',false,s.end?'Остановить таймер':'Запустить таймер'):'')+'</div>'+logo+
 (h?'<nav>'+btn('sound',muted?'×':icon('sound'),'',false,'Звук')+'<a href="'+aud+'" target="_blank" rel="noopener" title="Экран для зрителей">'+icon('screen')+'<span>Экран</span></a>'+btn('join',icon('qr')+' Команды')+btn('resetMenu',icon('reset')+' Сброс','',false,'Сбросить вопросы или начать новую игру')+'</nav>':'<div class="edition">Новогодний выпуск</div>')+'</header>'+
 (b?board():'<section class="panel">'+(e?eventCard():q?question(false):r?solution():finalUI(false))+'</section>')+
 '<div class="scores">'+ids.map(score).join('')+'</div>'+
 (b&&(h||s.notice)?'<footer>'+(h?'<div class="meter"><a class="source" href="sources.html" target="_blank" rel="noopener">Источники</a><b>'+count+' / 30</b><i style="--progress:'+count/30*100+'%"></i></div>':'')+'<span id="status">'+esc(upNext()||s.notice||'')+'</span>'+(h?(s.r===1?btn('photos','Фото'):'')+btn('guide:'+s.r,'Ответы')+btn('round:'+(s.r+1),s.r===2?'В финал →':'Пропустить раунд →'):'')+'</footer>':'')
 tick()
}

function submit(i,v){
 if(v===null||!v.trim())return
 if(s.phase==='bet'){let n=Number(v);if(!Number.isInteger(n)||n<0||n>Math.max(0,s.score[i]))return alert('Проверьте размер ставки');send('bet',n,i)}
 else send('answer',v,i)
}
function action(b){
 if(!b.dataset.a)return;let [op,z]=b.dataset.a.split(':'),x=Number(z)
 if(h)initSound()
 if(op==='guess'){
 const raw=h?prompt('Ответ команды «'+teams[x]+'»') : $('#estimate').value
 if(raw==null)return
 if(!/^\d{1,9}$/.test(raw.trim()))return alert('Введите целое число от 0 до 999 999 999.')
 return request({op,x:Number(raw),t:x,roundId:s.task.id})
 }
 if(op==='cancelTask'&&!confirm('Снять карточку? Уже начисленные очки сохранятся.'))return
 if(op==='cake'&&cakeCard(s.q))return send(Boolean(x)===cards[s.q][1].startsWith('Торт!')?'yes':'no')
 if(op==='reverse'||op==='normal')return bundled(op==='reverse')
 if(op==='stop'){trackId=null;stopTrack();if(!track){loading='';render()}return}
 if(op==='demo'||op==='sound')stopTrack()
 if(op==='photos')return photos()
 if(op==='guide')return guide(x)
 if(op==='rounds')return rounds()
 if(op==='jump'){dlg.close();return send('jump',x)}
 if(op==='join')return join()
 if(op==='copy'){
 let input=document.querySelectorAll('.qr input')[x];input.select()
 if(!navigator.clipboard)return document.execCommand('copy');navigator.clipboard.writeText(input.value).then(()=>b.textContent='Скопировано').catch(()=>input.select())
 return
 }
 if(op==='close')return dlg.close()
 if(op==='play')return bundled(false)
 if(op==='sound'){muted=!muted;tone(700);return render()}
 if(op==='enter')return submit(Number(role),$('#entry').value)
 if(op==='manual')return submit(x,prompt(teams[x]+(s.phase==='bet'?' · Ставка от 0 до '+Math.max(0,s.score[x]):' · Ответ')))
 if(op.endsWith('mark'))return send('mark',op==='yesmark',x)
 if(op==='buzz')return send(op,null,h?x:Number(role))
 if(op==='resetMenu')return resetMenu()
 if(['resetQuestions','rematch','reset'].includes(op)){
 if(op!=='resetQuestions'&&!b.dataset.confirm){
 b.dataset.confirm='yes';b.innerHTML='<b>Подтвердить '+(op==='reset'?'полный сброс':'новую игру')+'?</b>';return
 }
 dlg.close();return send(op)
 }
 if(op==='round'&&!confirm('Перейти дальше? Счёт и сыгранные вопросы сохранятся.'))return
 send(op,x)
}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(b&&!b.disabled&&!b.classList.contains('buzz'))action(b)})
document.addEventListener('pointerdown',e=>{let b=e.target.closest('.buzz');if(b&&!b.disabled)action(b)})
document.addEventListener('keydown',e=>{if(h&&!dlg.open&&!e.repeat&&['modifier','reveal'].includes(s.phase)&&e.key==='Escape')send('back');if(h&&!dlg.open&&!e.repeat&&s.phase==='question'&&/^[123]$/.test(e.key)){initSound();send('buzz',null,+e.key-1)}})
if(joining&&!joinInfo){role='guest';main.className='phone';main.innerHTML=logo+'<h2>Этот QR устарел</h2><p>Попросите ведущего обновить QR-код.</p>'}
else if(joinInfo)phoneRoom()
else if(lan){request();setInterval(()=>request(),450)}
else{
 bc=new BroadcastChannel('svoi-v1')
 if(role==='host'){
 localState=restoreBoard(JSON.parse(localStorage.svoi||'null')||fresh());localStorage.svoi=JSON.stringify(localState)
 // Start the host relay as soon as the board opens so a freshly opened game
 // is already reachable when teams scan its QR code.
 hostView();hostRoom();bc.onmessage=()=>bc.postMessage(view(localState,'screen'));bc.postMessage(view(localState,'screen'))
 }else{bc.onmessage=e=>{if(e.data.phase)update(e.data)};main.textContent='Откройте вкладку ведущего';bc.postMessage('hello')}
}
