import {skills} from './skills.js'
import {sweep,colors} from './navigation.js'
import {localized} from './locale.js'
import { world } from './world.js'
import { relief } from './relief.js'
import {clamp, ease, mix, sculpture} from './metal.js'
const $=q=>document.querySelector(q),PI=Math.PI,T=2*PI,{sin,cos,min,max}=Math
function fit(canvas){
 const {width:w,height:h}=canvas.getBoundingClientRect()
 const r=Math.min(2,window.devicePixelRatio || 1)
 if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)){
  canvas.width=Math.round(w*r);canvas.height=Math.round(h*r)
 }
 const c=canvas.getContext('2d')
 c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,w,h)
 return {w,h,c}
}
// The wave bends locally at the pointer. A successful copy sends a crest across it.
const field=$('#wave')
let targetX=.5,targetY=0,localX=.5,localY=0,pressure=0,engaged=false
let copiedAt=-8,clock=0
function follow(e){
 const rect=field.getBoundingClientRect()
 targetX=clamp((e.clientX-rect.left)/rect.width)
 targetY=clamp((e.clientY-rect.top)/rect.height)*2-1
 engaged=true
}
field.onpointermove=field.onpointerenter=field.onpointerdown=follow
field.onpointerleave=field.onpointercancel=()=>engaged=false
field.onpointerup=e=>{if(e.pointerType==='touch')engaged=false}
document.addEventListener('mailcopied',()=>{copiedAt=clock})
function wave(t,mx,my,paused){
 clock=t
 localX+=.16*(targetX-localX);localY+=.14*(targetY-localY)
 pressure=paused?0:pressure+.135*((engaged?1:0)-pressure)
 let {w,h,c}=fit($('#wave'))
 let n=Math.round(w/4.7),v=t*.52
 c.strokeStyle='#0a0a0a';c.lineWidth=1.35
 for(let i=-16;i<n+16;i++){
  const x=i/n,f=x*1.7*PI+v
  let a=h*(.12+.175*(1+sin(f*1.75+mx))*.5)
  let b=h*(.20+.13*cos(f*1.36-my))
  let y=h*(.51+.105*cos(f*1.65))
  let offset=w*.033*sin(f*1.96)+h*.116*cos(v+x*12)
  const d=x-localX,press=pressure*Math.exp(-32*d*d)
  const travel=x-(t-copiedAt)*1.12+.17
  const crest=paused?0:Math.exp(-60*travel*travel)
  offset+=min(26,w*.034)*(press*sin(d*17)+crest*sin(travel*21))
  y+=h*(.143*localY*press-.127*crest)
  a*=1+.16*press;b*=1+.17*press
  c.beginPath();c.moveTo(x*w+offset,y-a)
  c.bezierCurveTo(x*w-offset*.28,y-a*.5,x*w+offset*.32,y+b*.68,x*w-offset,y+b)
  c.stroke()
 }
}
const hues=[0,222,70]
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
export function effects(tr){
 const root=document.documentElement, travel=$('.travel'), scene=$('.scene'), art=$('.art'),model=$('.sculpture'), source=$('.sculpture img'),movie=$('.sculpture video'),gpu=$('#metal'),ripple=$('#ripple')
 const intro=$('.intro'), klin=$('.klin'), pause=$('.pulse'), pulsec=$('.pulse canvas').getContext('2d'), head=$('header'),net=world(tr), wall=relief(tr), keys=skills()
 const queries=['#binom','#fortochka','#about','#contact','#skills'].map($)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let stopped=reduced.matches,dirty=true,t=0,last=0,mx=0,my=0,dx=0,dy=0,index=0,hover='',shade=rgb(colors[0]),gl
 const frames=[]
 const invalidate=()=>dirty=true
 function fallback(){
  if(art.classList.contains('fallback'))return
  gl=null;art.className='art fallback'
  if(!stopped)loadMovie()
 }
 function loadMovie(){
  if(movie.src)return
  movie.muted=true;movie.preload='auto';movie.src='/media/pulse.mp4';movie.load()
  movie.addEventListener('playing',()=>movie.classList.add('active'))
  // Don't queue 41 simultaneous image decodes before the first scroll.
  let pending=0
  function more(){
   if(pending>40)return
   const i=pending++,a=new Image()
   a.decoding='async'
   a.fetchPriority='low'
   a.src='/media/motion/'+String(i).padStart(2,'0')+'.webp'
   a.onload=a.onerror=()=>{invalidate();more()}
   frames[i]=a
  }
  more();more();more()
 }
 let started=false
 function start(){
  started=true
  try{gl=sculpture(gpu)}catch(e){console.warn(e.message)}
  if(!gl)fallback()
 }
 gpu.addEventListener('webglcontextlost',fallback)
 const buttons=[...document.querySelectorAll('.paints button')]
 function change(k){
  const repaint=index!==k
  if(k)root.dataset.accent=k
  else delete root.dataset.accent
  index=k;root.style.setProperty('--accent',colors[k]);root.style.setProperty('--hue',hues[k]+'deg')
  document.querySelectorAll('[data-legal]').forEach(a=>{
   a.href=localized('/'+a.dataset.legal+'/').href
  })
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)))
  if(repaint)document.dispatchEvent(new Event('palette'))
  invalidate()
 }
 buttons.forEach((b,i)=>{b.style.setProperty('--chip',colors[i]);b.onclick=()=>change(i)})
 const first=Number(new URLSearchParams(location.search).get('accent'))
 change([1,2].includes(first)?first:0)
 document.addEventListener('language',()=>change(index))
 const pauseLabel=()=>{
  root.toggleAttribute('data-paused',stopped)
  pause.title=tr(stopped?'play':'pause');pause.setAttribute('aria-label',pause.title)
  pause.setAttribute('aria-pressed',String(stopped));pause.querySelector('path').setAttribute('d',stopped?'M1 1L13 8 1 15Z':'M1 1h4v14H1zm8 0h4v14H9z')
  invalidate()
 }
 pause.onclick=()=>{stopped=!stopped;pauseLabel();if(!gl&&!stopped)loadMovie()}
 pauseLabel()
 document.addEventListener('language',pauseLabel)
 document.addEventListener('interaction',invalidate)
 document.querySelectorAll('.worklinks a').forEach((a,i)=>{
  a.onpointerenter=()=>{hover=['#71efbf','#92adff','#b1a3ff'][i];invalidate()}
  a.onpointerleave=()=>{hover='';invalidate()}
 })
 window.addEventListener('pointermove',ev=>{
  mx=2*ev.clientX/innerWidth-1;my=2*ev.clientY/innerHeight-1
 },{passive:true})
 window.addEventListener('scroll',invalidate,{passive:true})
 window.addEventListener('resize',invalidate)
 document.addEventListener('visibilitychange',invalidate)
 document.addEventListener('viewchange',()=>{nav++;invalidate()})
 document.addEventListener('transitionendpulse',invalidate)
 let intermediate=false
 document.addEventListener('scenechange',()=>{intermediate=true;invalidate()})
 const compact=matchMedia('(max-width:850px)')
 const book=$('.book'),stageLink=$('#kliniq')
 let nav=0
 function fly(hash,historyMode=true){
  const node=document.getElementById(hash.substring(1))
  if(!node)return
  const top=scrollY,goal=Math.min(document.documentElement.scrollHeight-innerHeight,Math.round(node.getBoundingClientRect().top+top)),now=performance.now(),id=++nav
  const duration=reduced.matches||stopped?0:(hash==='#kliniq'&&top<1?1620:Math.min(1320,640+Math.abs(goal-top)*.17))
  // Keep the hero-to-timetable morph and short hops attached to normal scrolling.
  if(duration&&Math.abs(goal-top)>innerHeight*1.52&&!(hash==='#kliniq'&&top<1)){
   const tint=hash==='#fortochka'?'#b1a3ff':hash==='#binom'?'#4766ff':hash==='#kliniq'?'#71efbf':colors[index]
   sweep(()=>{
    if(historyMode)history.pushState(null,'',hash)
    window.scrollTo(0,goal)
    invalidate()
   },{back:goal<top,color:tint,fast:true})
   return
  }
  if(historyMode)history.pushState(null,'',hash)
  function move(at){
   if(id!==nav)return
   const x=duration?clamp((at-now)/duration):1
   window.scrollTo(0,mix(top,goal,ease(x)))
   if(x<1)requestAnimationFrame(move)
  }
  requestAnimationFrame(move)
 }
 document.querySelectorAll('header .brand,header nav a,#home a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  if(root.dataset.doc||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault();fly(a.getAttribute('href'))
 }))
 for(let e of ['touchstart','wheel','keydown'])window.addEventListener(e,()=>nav++,{passive:true})
 window.addEventListener('popstate',()=>nav++)
 const inView=r=>r.bottom>1&&r.top<innerHeight-1
 const reader=$('#reader'),controller=$('#switch'),globe=$('.fort .orbit'),pins=$('.pinStage')
 let layout=null
 const measure=()=>{
  const box=scene.getBoundingClientRect(),scroll=travel.getBoundingClientRect(),gap=stageLink.offsetTop
  const sections=queries.map(el=>el.getBoundingClientRect())
  const edge=head.offsetTop+17
  const map=globe.getBoundingClientRect(),surface=pins.getBoundingClientRect()
  const planetVisible=inView(sections[1])&&map.top+map.height*.08<innerHeight&&map.bottom-map.height*.08>0
  return {box,f:clamp(-scroll.top/gap),sections,edge,planetVisible,pinsVisible:inView(surface),keysVisible:inView(sections[4])&&inView(keys.canvas.getBoundingClientRect())}
 }
 function step(now){
  requestAnimationFrame(step)
  if(root.dataset.doc||document.hidden||reader.open){
   if(!movie.paused)movie.pause()
   return
  }
  if(root.hasAttribute('data-transitioning')&&!intermediate)return
  intermediate=false
  if(!dirty&&(stopped||(!layout?.planetVisible&&!layout?.keysVisible&&now-last<14)))return
  if(!stopped)t+=Math.min(.048,(now-last)*.001)
  const refresh=dirty||!layout
  last=now;dirty=false
  dx+=((stopped?0:mx)-dx)*.065;dy+=((stopped?0:my)-dy)*.065
  if(refresh)layout=measure()
  const {box,f,sections,edge}=layout,mobile=compact.matches
  const [bin,fort,bio,end,skillBox]=sections
  if(refresh){
   const on=el=>el.top<=edge&&el.bottom>edge
   head.classList.toggle('dark',on(bin)||on(end)||on(skillBox))
   head.classList.toggle('shaded',on(bio)||on(fort)||on(bin)||box.bottom<edge-17)
   head.dataset.over=on(end)?'contact':on(bin)||on(skillBox)?'paper':''
  }
  if(!started&&inView(box)&&f<.95)start()
  const shouldPlay=!gl&&!stopped&&f<.23&&inView(box)&&!document.hidden
  if(!shouldPlay&&!movie.paused)movie.pause()
  if(shouldPlay&&movie.paused&&movie.readyState>=2&&!movie.error)movie.play().catch(()=>{})
  if(inView(box)&&(refresh||f<.95)){
   const flat=stopped||reduced.matches||(!gl&&!frames[0]?.naturalWidth)
   const a=1-ease(f,.01,flat?.46:.28),p=ease(f,flat?.52:.74,.985)
   if(refresh){
    intro.style.opacity=a;intro.inert=f>.34
    klin.style.opacity=p;klin.inert=f<.73
    intro.style.transform='translateY('+(-45*(1-a))+'px)'
    klin.style.transform='translateY('+(38*(1-p))+'px)'
   }
   const progress=flat?0:clamp((f-.07)/.83)
   if(refresh)art.style.opacity=flat?a:1-ease(f,.815,.929)
   if(f<.95){
    const w=box.width,h=box.height
    const target=rgb(f>.08?'#71efbf':hover||colors[index])
    shade=shade.map((v,i)=>mix(v,target[i],flat?1:.13))
    
    const base=mobile?Math.min(w*.93,h*.47):Math.min(w*.55,h*.96)
    let sw=base
    if(gl){
     const phone=mobile&&w<581,zoom=ease(f,0,.4)
     const x=mix(mix(w*(mobile?(phone?.52:.55):.7),w*.5,zoom),w*.568,ease(progress,.25,.95))
     const y=mix(mix(h*(mobile?(phone?.60:.62):.49),h*.51,zoom),h*(mobile?.393:.43),ease(progress,.53,.98))
     const scale=mix(mix(sw*.88/900,min(w/850,h/720),zoom),w*.62/1216,ease(progress,.35,.92))
     gl(t,progress,w,h,x,y,scale,shade,dx,dy)
     if(art.className!=='art gpu')art.className='art gpu'
    }else{
     const blend=ease(f,.055,.23)
     model.style.opacity=1-blend;model.style.transform='translate(-50%,-50%) translate('+(dx*10-w*.14*blend)+'px,'+dy*9+'px)'
     ripple.style.opacity=blend
     if(blend>0){
      const ctx=ripple.getContext('2d'),i=Math.round(40*progress),pic=frames[i]
      if(pic?.naturalWidth){
       if(ripple.width!==Math.floor(w*1.25)||ripple.height!==Math.floor(h*1.25)){ripple.width=w*1.25;ripple.height=h*1.25}
       const width=mix(min(ripple.width*1.38,ripple.height*1.69),ripple.width*.87,ease(progress,.37,.9)),height=width*9/16
       ctx.clearRect(0,0,ripple.width,ripple.height);ctx.drawImage(pic,(ripple.width-width)/2,(ripple.height-height)/2,width,height)
      }
     }
    }
   }
   if(a>0){
    pulsec.clearRect(0,0,250,70);pulsec.fillStyle=colors[index]
    for(let i=0;i<38;i++){
     const m=(t*14+48-i)%38,y=3+26*(.5+.5*sin(t*14-i*.71))*(.2+.8*Math.exp(-((m-18)**2)/72))
     pulsec.fillRect(i*6.66,35-y,2.8,2*y)
    }
   }
  }
  if(refresh)for(let i=0;i<sections.length;i++){
   const r=sections[i],el=queries[i]
   if(!inView(r))continue
   const vis=stopped?1:ease(r.top/innerHeight,.91,.26)
   el.style.setProperty('--appear',vis.toFixed(3))
  }
  if(inView(bin)){
   const u=stopped?.55:clamp(.55-bin.top/innerHeight)
   book.style.setProperty('--bx',13+dy*6+(1-u)*7+'deg')
   book.style.setProperty('--by',-14+dx*8-(1-u)*14+'deg')
   book.style.setProperty('--bz',6+dx*2+(1-u)*7+'deg')
  }
  if(layout.planetVisible)net(t,dx,dy,controller.getAttribute('aria-pressed')==='true',stopped)
  if(layout.pinsVisible)wall(t,dx,dy,stopped,ease(bio.top/innerHeight,.91,.14),colors[index])
  if(layout.keysVisible)keys.draw(t,dx,dy,stopped,colors[index])
  if(inView(end))wave(t,dx,dy,stopped)
 }
 new ResizeObserver(invalidate).observe($('#home'))
 document.fonts.ready.then(invalidate)
 movie.addEventListener('canplay',invalidate)
 requestAnimationFrame(step)
}
