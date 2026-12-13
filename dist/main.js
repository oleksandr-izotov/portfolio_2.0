import {documents} from './legal.js'
import {studies} from './studies.js'
import {languageMenu} from './navigation.js'
import {copy} from './copy.js'
import {effects} from './effects.js'
import {langs} from './locale.js'
const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)]
let lang=Math.max(0,langs.indexOf(document.documentElement.lang))
const tr=k=>copy[k]?.[lang]??k, notify=()=>document.dispatchEvent(new Event('interaction'))
const changeText=()=>all('[data-i]').forEach(n=>n.textContent=tr(n.dataset.i))
const compact=matchMedia('(max-width:850px)')
const narrow=matchMedia('(max-width:580px)')
let bookings,original,range,pick=null,drag=null,changed=false
const time=h=>String(h).padStart(2,'0')+':00'
const state=$('.result'),rows=$('.lanes'),msg=(value='',fail=false)=>{state.textContent=value;state.classList.toggle('error',fail)}
function prepare(){
 pick=null;drag=null;changed=false
 range=compact.matches?[9,13]:[8,16]
 original=[[0,compact.matches?11:13,2],[1,9,2],[2,11,1]]
 bookings=original.map(x=>[...x]);msg()
 const n=range[1]-range[0]
 $('.scheduler').style.setProperty('--unit',100/n+'%')
 $('.scale').innerHTML=Array.from({length:16*n+1},(_,i)=>{
  let style='style="left:'+100*i/(16*n)+'%"'
  return '<b '+style+'></b>'+(i%16===0?'<span '+style+'>'+time(i/16+range[0])+'</span>':'')
 }).join('')
 layout()
}
function layout(){
 rows.innerHTML=Array.from({length:3},(_,i)=>'<div class="lane"><div class="room"><span>'+tr('room')+' '+(i+1)+'</span><em>'+tr('room'+i)+'</em></div><div class="track" data-room="'+i+'"></div></div>').join('')
 const tracks=all('.track')
 bookings.forEach(([room,h,d],i)=>{
  const el=document.createElement('button')
  el.type='button';el.className='booking';el.dataset.id=i
  el.style.setProperty('--x',h-range[0]);el.style.setProperty('--size',d)
  const name=tr('op'+i),label=time(h)+' – '+time(h+d)
  el.innerHTML='<span>'+((compact.matches&&i===2)?tr('short'):name)+'</span><time>'+(narrow.matches?time(h):label)+'</time>'
  el.setAttribute('aria-label',[name,tr('room')+' '+(room+1),label].join(', '))
  el.title=tr('drag')
  tracks[room].append(el)
 })
 $('.reset').hidden=!changed
}
function select(i){
 pick=i
 all('.booking').forEach(el=>{
  const yes=Number(el.dataset.id)===i
  el.classList.toggle('active',yes);el.setAttribute('aria-pressed',String(yes))
 })
 all('.track').forEach(el=>{el.classList.toggle('target',i!==null)})
 msg(i===null?'':tr('tapped'))
}
function conflict(i,room,start){
 return bookings.find(([r,h,d],j)=>j!==i&&room===r&&h<start+bookings[i][2]&&start<h+d)
}
const bookEl=i=>$('.booking[data-id="'+i+'"]')
function move(i,r,start,keyboard=false){
 const el=bookEl(i),end=start+bookings[i][2],before=el.getBoundingClientRect()
 el.classList.remove('dragging','active','conflict')
 el.style.transform=''
 select(null)
 if(start<range[0]||end>range[1]||r<0||r>2)return
 const hit=conflict(i,r,start)
 if(hit){
  msg(tr('room')+' '+(r+1)+' · '+tr('busy')+' · '+time(hit[1])+' – '+time(hit[1]+hit[2]),true)
  el.classList.add('fail');setTimeout(()=>el.classList.remove('fail'),550)
  return
 }
 bookings[i]=[r,start,bookings[i][2]];changed=true
 layout()
 const newEl=bookEl(i),after=newEl.getBoundingClientRect()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
 newEl.animate([{transform:'translate('+(before.left-after.left)+'px,'+(before.top-after.top)+'px)'},{transform:'none'}],{duration:270,easing:'cubic-bezier(.16,1,.3,1)'})
 msg(tr('free')+' · '+tr('room')+' '+(r+1)+' · '+time(start)+' – '+time(end))
 if(keyboard)newEl.focus({preventScroll:true})
}
function slot(x,y,i,offset=0){
 const bounds=all('.track').map(el=>el.getBoundingClientRect()),a=bounds[0]
 const room=bounds.findIndex(b=>y>=b.top-1&&y<=b.bottom+1)
 const start=range[0]+(x-a.left-offset)*(range[1]-range[0])/a.width
 const hour=Math.max(range[0],Math.min(range[1]-bookings[i][2],offset?Math.round(start):Math.floor(start)))
 return [x<a.left-8||x>a.right+8?-1:room,hour]
}
rows.addEventListener('pointerdown',e=>{
 const item=e.target.closest('.booking')
 if(!item||e.button!==0||drag)return
 const rect=item.getBoundingClientRect(),i=+item.dataset.id
 drag={x:e.clientX,y:e.clientY,offset:e.clientX-rect.x,i,item,id:e.pointerId,started:false}
 item.setPointerCapture(e.pointerId)
})
rows.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const {x,y,item,i,offset}=drag
 if(!drag.started&&Math.hypot(e.clientX-x,e.clientY-y)<5)return
 if(!drag.started)select(i)
 drag.started=true
 const [r,h]=slot(e.clientX,e.clientY,i,offset)
 item.classList.add('dragging')
 item.style.transform='translate('+(e.clientX-x)+'px,'+(e.clientY-y)+'px)'
 const hit=conflict(i,r,h)
 item.classList.toggle('conflict',!!hit)
 msg(r<0?'':tr('room')+' '+(r+1)+' · '+time(h)+' – '+time(h+bookings[i][2])+(hit?' · '+tr('busy'):''),!!hit)
})
let skip=false
rows.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const {i,offset,started}=drag;drag=null
 if(!started)return
 skip=true;setTimeout(()=>skip=false,45)
 move(i,...slot(e.clientX,e.clientY,i,offset))
})
rows.addEventListener('pointercancel',()=>{drag=null;pick=null;layout();msg()})
rows.addEventListener('click',e=>{
 if(skip)return
 const b=e.target.closest('.booking'),track=e.target.closest('.track')
 if(!track)return
 if(b&&pick===null){select(+b.dataset.id);return}
 if(b&&pick===+b.dataset.id){select(null);return}
 if(pick===null)return
 if(b){const [room,start]=bookings[+b.dataset.id];move(pick,room,start)}
 else move(pick,...slot(e.clientX,e.clientY,pick))
})
rows.addEventListener('keydown',e=>{
 if(e.key==='Escape')select(null)
 const b=e.target.closest('.booking')
 if(!b||!e.key.startsWith('Arrow'))return
 e.preventDefault();const i=+b.dataset.id,[r,s]=bookings[i]
 move(i,r+(e.key==='ArrowDown')-(e.key==='ArrowUp'),s+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),true)
})
$('.reset').onclick=prepare
for(const m of [compact,narrow])m.addEventListener('change',prepare)
let page=0,turn
const book=$('.book'),leaf=$('.leaf'),loose=$('.loose')
function turnTo(n,animate=true){
 if(turn)turn.cancel();loose.style.display='none'
 loose.innerHTML=leaf.innerHTML
 page=n
 leaf.innerHTML=n?'<span class="pageTitle">'+tr('inside'+n)+'</span><img class="print" src="/media/cp-binom-'+[0,3,4,6][n]+'.webp" alt=""><span class="pageNote">'+tr(['cover','courses','maths','places'][n])+'</span>':'<img alt="" loading="lazy" src="/media/math.svg"><strong>БИНОМ</strong><span class="subject">Математика</span><em>ОГЭ　/　ЕГЭ</em>'
 book.setAttribute('aria-label',tr('flip')+' · '+tr(['cover','courses','maths','places'][(n+1)%4]))
 all('[data-page]').forEach((el,i)=>{el.classList.toggle('chosen',n===i);el.setAttribute('aria-pressed',String(n===i))})
 if(!animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 loose.style.display='block'
 turn=loose.animate([{transform:'translate3d(-8px,-21px,4px) rotateY(0)'},{transform:'translate3d(-8px,-21px,5px) rotateY(-123deg)'}],{duration:770,easing:'cubic-bezier(.4,0,.2,1)'})
 turn.onfinish=()=>loose.style.display='none'
}
book.onclick=()=>turnTo((page+1)%4)
all('[data-page]').forEach((el,i)=>el.onclick=()=>{if(page!==i)turnTo(i)})
const toggle=$('#switch')
function signal(){const ok=toggle.getAttribute('aria-pressed')==='true';$('#signal').textContent=tr(ok?'connected':'disconnected');notify()}
toggle.onclick=()=>{toggle.setAttribute('aria-pressed',String(toggle.getAttribute('aria-pressed')!=='true'));signal()}
all('details').forEach(el=>el.ontoggle=notify)
let copyDelay
$('#copy').onclick=async()=>{
 let value='oleksandr@izotov.dev'
 try{await navigator.clipboard.writeText(value)}
 catch{
  const area=document.createElement('textarea');area.value=value;document.body.append(area);area.select()
  const ok=document.execCommand('copy');area.remove()
  if(!ok){const range=document.createRange();range.selectNodeContents($('.email a'));getSelection().removeAllRanges();getSelection().addRange(range);return}
 }
 clearTimeout(copyDelay)
 $('#copy').classList.add('done')
 $('#copy span').textContent=tr('copied')
 document.dispatchEvent(new Event('mailcopied'))
 copyDelay=setTimeout(()=>{$('#copy span').textContent='';$('#copy').classList.remove('done')},1750)
}
const formatter=new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',second:'2-digit'})
const tick=()=>$('#clock').textContent=formatter.format(new Date())
tick();setInterval(tick,1000)
const locale=$('select')
function localize(){
 const y=$('header').offsetHeight
 const anchor=document.documentElement.dataset.doc&&all('.prose section').find(el=>el.getBoundingClientRect().bottom>y+9)
 const old=anchor?.getBoundingClientRect().top
 const contact=$('#contact'),offset=contact.getBoundingClientRect().top
 const hold=!document.documentElement.dataset.doc&&bookings&&offset<innerHeight*.45
 document.documentElement.lang=langs[lang];locale.value=langs[lang]
 changeText()
 if(bookings){
  drag=null
  layout()
  select(pick)
 }else prepare()
 turnTo(page,false);signal()
 if($('#copy').classList.contains('done'))$('#copy span').textContent=tr('copied')
 if(hold)window.scrollBy(0,contact.getBoundingClientRect().top-offset)
 $('#copy').setAttribute('aria-label',tr('copy'))
 document.dispatchEvent(new Event('language'))
 if(anchor&&old<y+9)window.scrollBy({top:anchor.getBoundingClientRect().top-old,behavior:'instant'})
}
locale.onchange=()=>{lang=langs.indexOf(locale.value);try{localStorage.setItem('pulse-lang',locale.value)}catch{}localize()}
localize()
languageMenu(locale)
documents()
studies(tr)
effects(tr)
