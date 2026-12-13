import {clamp,ease,mix} from './metal.js'
const {cos,sin,PI,min,max,hypot}=Math
const TAU=2*PI
const canvas=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a}
const $=s=>document.querySelector(s)
const invalidate=()=>document.dispatchEvent(new Event('interaction'))

// The red and green channels of a stamp encode the two finishes.
function stamps(){
 const off=canvas(64,64),c=off.getContext('2d',{willReadFrequently:true})
 const steel='#0f0',enamel='#f00'
 const draw=(s,color,width=0)=>{
  const p=new Path2D(s)
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke(p)}
  else{c.fillStyle=color;c.fill(p,'evenodd')}
 }
 function take(){
  const m=c.getImageData(0,0,64,64).data,r=new Uint8Array(4096)
  for(let i=0;i<4096;i++)r[i]=m[i*4+3]<112?0:m[i*4]>m[i*4+1]?2:1
  c.clearRect(0,0,64,64);return r
 }
 const a=[]
 c.save();c.translate(4,16)
 draw('M0 31 10 1h10L10 31H0Z',steel)
 draw('M43.5 16a11.5 11.5 0 1 1-23 0a11.5 11.5 0 1 1 23 0',steel,8)
 draw('M56 28a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0',enamel)
 c.restore();a.push(take())
 // Top view of a swept wing airliner.
 c.save();c.translate(32,31);c.rotate(.67)
 draw('M-2.7-18Q-2.7-25 0-27Q2.7-25 2.7-18L3-6L24 6L24 10L3 .9L2 16L10 22V25L0 22L-10 25V22L-2 16L-3 .9L-24 10V6L-3-6Z',steel)
 draw('M-12 0v-4h3v6M9 2v-6h3v4',steel)
 draw('M-24 6L-21 4V11L-24 12ZM21 4L24 6V12L21 11ZM-2 13h4v9h-4Z',enamel)
 c.restore()
 draw('M7 48l-4 5m11 1-5 6',enamel,1.8);a.push(take())
 draw('M9 27 Q11 13 20 13L55 13L54 21H44C41 42 41 47 50 42L51 46C41 57 31 51 35 33L37 21H27Q25 37 21 47C16 58 7 48 16 41Q20 36 21 21Q14 20 12 27Z',steel)
 draw('M60 48a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0',enamel);a.push(take())
 draw('M20 20L5 32L20 44M44 20L59 32L44 44',steel,5.5)
 draw('M38 10L26 54',enamel,5.5);a.push(take())
 draw('M53 30A21 21 0 1 1 39 12',steel,4.5)
 draw('M18 29L30 41L56 11',enamel,6)
 a.push(take())
 return a
}

// Sprite atlas of turned caps and reflective cylinder walls at 16 heights.
// Rows are rendered from the back so each stem occludes the ones behind it.
function lathe(accent){
 const cell=28,hh=144,tex=canvas(cell*16,hh*15),p=tex.getContext('2d',{willReadFrequently:true})
 for(let finish=0;finish<3;finish++)for(let lum=0;lum<5;lum++)for(let h=0;h<16;h++){
  p.save();p.translate(cell*h+14,(finish*5+lum)*hh+hh-13)
  const lift=h*7.6
  p.scale(1,.84)
  p.fillStyle='#0009';p.beginPath();p.arc(0,0,13.7,0,TAU);p.fill()
  p.scale(1,1/.84)
  let wall=p.createLinearGradient(-12,0,12,0)
  ;(finish===0?['#202124','#18191b','#080809','#030304','#0d0e0e']:finish===1?
   ['#525351','#878987','#313234','#121313','#5e6263']:['#7c210b',accent,'#7c240c','#260f08','#682311']).forEach((v,i)=>wall.addColorStop([0,.17,.36,.83,1][i],v))
  p.fillStyle=wall;p.fillRect(-12.2,-lift,24.4,lift+1)
  let shade=p.createLinearGradient(0,-lift,0,0)
  shade.addColorStop(0,'#0000');shade.addColorStop(.4,'#04040470');shade.addColorStop(1,'#030303ee')
  p.fillStyle=shade;p.fillRect(-12.2,-lift,24.4,lift+1)
  p.translate(0,-lift);p.scale(1,.84)
  function disk(r,style){p.fillStyle=style;p.beginPath();p.arc(0,0,r,0,TAU);p.fill()}
  let edge=p.createLinearGradient(-7,-10,8,10)
  edge.addColorStop(0,finish?'#faf8ed':'#666766');edge.addColorStop(.26,finish?'#9b9d99':'#2e2f30');edge.addColorStop(.8,'#080909');edge.addColorStop(1,'#424347')
  disk(12.4,edge)
  let top=p.createLinearGradient(-9,-7,7,10)
  ;(finish===0?['#414244','#2d2e31','#1b1c20']:finish===1?['#ffffff','#efeee9','#aaaead']:['#ffc9a5',accent,accent]).forEach((v,i)=>top.addColorStop(i*.5,v))
  disk(11.25,top)
  if(lum<4)disk(11.6,'rgba(0,0,0,'+((4-lum)*(finish?.115:.17))+')')
  if(lum===4)disk(10,'#ffffff1d')
  p.restore()
 }
 return tex
}

export function relief(tr){
 const output=$('#pins'),button=$('.relief'),ctx=output.getContext('2d',{alpha:false})
 const back=$('.pinIndex .prev'),more=$('.pinIndex .nextItem')
 const choices=[...document.querySelectorAll('.career .entry,.bio summary')]
 // Draw the pins on a flat grid at native stamp size, then rotate the
 // whole surface once. The 240 scaled stamps are shared across all frames.
 const board=canvas(1,1),brush=board.getContext('2d',{alpha:false})
 const ink=new Uint32Array(new Uint8Array([7,7,8,255]).buffer)[0]
 let step=0,stampsData=[],rowHeight=0,gridRows=0,frame,pixels
 function resample(size,aspect){
  step=size
  const tile=canvas(16*step,90*step)
  const p=tile.getContext('2d',{willReadFrequently:true})
  p.imageSmoothingQuality='medium'
  for(let f=0;f<15;f++)for(let h=0;h<16;h++){
   const height=26+h*7.6,scaled=Math.ceil(height*step/28)
   p.drawImage(texture,h*28,f*144+144-height,28,height,h*step,f*step*6,step,scaled)
  }
  const sheet=p.getImageData(0,0,tile.width,tile.height).data
  for(let f=0;f<15;f++)for(let h=0;h<16;h++){
   const scaled=Math.ceil((26+h*7.6)*step/28)
   const data=new Uint8ClampedArray(scaled*step*4)
   for(let j=0;j<scaled;j++){
    const offset=((f*step*6+j)*tile.width+h*step)*4
    data.set(sheet.subarray(offset,offset+4*step),4*step*j)
   }
   const words=new Uint32Array(data.buffer)
   // Composite the antialiased edge over the dark floor once.
   for(let i=0;i<data.length;i+=4){
    const a=data[i+3]/255
    if(a<.14){words[i/4]=0;continue}
    if(a<1){
     for(let k=0;k<3;k++)data[i+k]=7+(data[i+k]-7)*a
     data[i+3]=255
    }
   }
   stampsData[f*16+h]={words,scaled}
  }
  gridRows=Math.ceil((min(2,aspect)*73+28)/2/.84)
  rowHeight=step*.84
  board.width=99*step
  board.height=Math.ceil((gridRows*2+2)*rowHeight)
  frame=brush.createImageData(board.width,board.height)
  pixels=new Uint32Array(frame.data.buffer)
  for(const stamp of stampsData)blit(stamp,0,board.width)
 }
 function blit(stamp,pos,stride){
  const words=stamp.words,dst=pixels,width=step
  const stop=words.length
  for(let k=0;k<stop;pos+=stride){
   for(let i=0;i<width;i++){
    const pixel=words[k++]
    if(pixel)dst[pos+i]=pixel
   }
  }
 }
 const figures=stamps()
 let active=0,paint='',texture,state=null,markAt=-5,last=-1,priorAspect=0,priorEnter=0
 let pointer=null,press=null,pins=[]
 function describe(){
  const name=['Oleksandr Izotov','RECARO',tr('math'),tr('stack'),tr('process')][active]
  $('.motif').textContent=name
  $('.pinNumber').textContent='0'+(active+1)+' / 05'
  button.setAttribute('aria-label',name+' · '+tr('nextSign'))
  back.setAttribute('aria-label',tr('prevSign'));more.setAttribute('aria-label',tr('nextSign'))
  choices.forEach((v,j)=>{
   v.classList.toggle('lit',j+1===active)
   if(j<2)v.setAttribute('aria-pressed',String(j+1===active))
  })
  invalidate()
 }
 function choose(k){
  if(k===active)return
  active=k;markAt=null
  for(const p of pins){p.from=p.lift;p.old=p.finish;p.to=p.signs[k]}
  describe()
 }
 button.onclick=more.onclick=()=>choose((active+1)%5)
 back.onclick=()=>choose((active+4)%5)
 button.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();choose((active+(e.key==='ArrowLeft'?4:1))%5)}
 }
 choices.forEach((v,j)=>{
  v.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')choose(j+1)})
  v.addEventListener('focus',()=>{if(v.matches(':focus-visible'))choose(j+1)})
  v.addEventListener('click',()=>choose(j+1))
 })
 $('.bio h2').addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')choose(0)})
 const xy=e=>{const r=output.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
 button.onpointerdown=e=>{press=xy(e);invalidate()}
 button.onpointermove=e=>{if(e.pointerType!=='touch'){pointer=xy(e);invalidate()}}
 button.onpointerleave=button.onpointercancel=()=>{pointer=null;invalidate()}
 document.addEventListener('language',describe);describe()
 function prepare(aspect){
  priorAspect=aspect;pins=[]
  const rows=Math.ceil((min(2,aspect)*73+28)/2/.84)
  for(let j=-rows;j<=rows;j++)for(let i=-49;i<=49;i++){
   const k=(j+32)*64+i+32
   const signs=figures.map(map=>i>=-32&&i<32?map[k]||0:0)
   const delay=(i*.78+j*.4+31)/70+.05*sin(j*.7)
   const shine=.5+.5*sin(i*25.4+j*16.8)
   pins.push({i:i+.5,j:j+.5,delay,shine,signs,from:0,lift:0,finish:0,old:0,to:signs[active]})
  }
 }
 // Split first-use work across idle slots before the scroller reaches About.
 const idle=window.requestIdleCallback?fn=>window.requestIdleCallback(fn):fn=>setTimeout(fn,120)
 function warm(){
  const root=document.documentElement
  if(root.dataset.doc||!output.clientWidth)return
  if(root.hasAttribute('data-transitioning'))return
  const w=output.clientWidth,h=output.clientHeight,aspect=h/w
  const color=getComputedStyle(root).getPropertyValue('--accent').trim()
  if(Math.abs(priorAspect-aspect)>.001){prepare(aspect);idle(warm);return}
  if(color!==paint){texture=lathe(color);paint=color;step=0;idle(warm);return}
  if(!step){
   const ratio=min(2,devicePixelRatio||1,1550/max(w,h))
   resample(min(19,max(10,Math.ceil(min(w/70,h/61)*ratio*1.1))),aspect)
  }
 }
 idle(warm)
 document.addEventListener('transitionendpulse',()=>{if(!step)idle(warm)})
 document.addEventListener('palette',()=>idle(warm))
 let px=-2,py=-2,energy=0,burstAt=-10,origin=[0,0]
 return (t,mx,my,paused,entrance,color)=>{
  const w=output.clientWidth,h=output.clientHeight,aspect=h/w
  if(!w||!h)return
  const still=paused
  if(!still&&last>=0&&t-last<.016&&Math.abs(priorEnter-entrance)<.001&&state===active&&color===paint&&priorAspect===aspect)return
  const ratio=min(2,devicePixelRatio||1,1550/max(w,h))
  if(output.width!==Math.round(w*ratio)||output.height!==Math.round(h*ratio)){
   output.width=Math.round(w*ratio);output.height=Math.round(h*ratio)
  }
  if(Math.abs(priorAspect-aspect)>.001)prepare(aspect)
  if(color!==paint){texture=lathe(color);paint=color;step=0}
  if(markAt===null)markAt=t
  if(press){origin=press;press=null;burstAt=t}
  state=active;priorEnter=entrance;last=t
  const z=still?1:entrance
  const arrive=still?1:ease(t-markAt,0,1.02)
  const spread=still?1:ease(z,.04,.98)
  const rot=-.145+(still?0:.036*sin(.6*t)+mx*.049),ca=cos(rot),sa=sin(rot)
  const pitch=min(w/70,h/61),sx=w*.506,sy=h*(aspect<1.17?.46:.51)+pitch*2
  const squash=.847+(still?0:.031*sin(.53*t)+my*.028)
  ctx.setTransform(ratio,0,0,ratio,0,0)
  ctx.fillStyle='#070708';ctx.fillRect(0,0,w,h)
  ctx.translate(sx,sy);ctx.rotate(rot)
  const pxu=pointer?.[0]??px,pyu=pointer?.[1]??py
  if(energy<.015){px=pxu;py=pyu}
  px=mix(px,pxu,.33);py=mix(py,pyu,.33);energy=mix(energy,pointer&&!still?1:0,.19)
  const glint=still?-.2:sin(t*.72)*.75+.22*mx
  const pulse=still?999:(t-burstAt)*51
  const size=min(19,max(10,Math.ceil(pitch*ratio*1.1)))
  if(size!==step||gridRows!==Math.ceil((min(2,aspect)*73+28)/2/.84))resample(size,aspect)
  const stride=board.width
  pixels.fill(ink)
  for(const p of pins){
   const x=p.i*pitch,y=p.j*pitch*squash
   const X=(x*ca-y*sa+sx)/w,Y=(x*sa+y*ca+sy)/h
   if(X<-.04||X>1.04||Y<-.04||Y>1.17)continue
   const q=ease(arrive*1.72-.72*clamp(p.delay),0,1)
   const growth=ease(spread*1.8-.8*clamp(p.delay),0,1)
   let lift=p.to===2?14:p.to?11.8:0
   if(q<1){
    if(p.old!==p.to)lift=q<.42?p.from*(1-ease(q,0,.42)):lift*ease(q,.42,.9)+sin(q*PI)*2.1
    else lift=mix(p.from,lift,q)+1.2*sin(PI*q)
   }
   p.finish=q<.42?p.old:p.to;p.lift=lift
   const d=X-.5+(Y-.5)*.49-glint
   const light=1/(1+d*d*26)
   let hit=0
   if(energy>.015){
    const dd=((X-px)**2+((Y-py)*aspect)**2)*4900
    hit=energy*max(0,1-dd/90)**2
   }
   if(pulse<80){
    const dist=hypot(X-origin[0],(Y-origin[1])*aspect)*70-pulse
    hit+=max(0,1-dist*dist/18)*(1-pulse/84)
   }
   const sweep=still?0:.6*sin(.105*p.i+.18*p.j-t*1.49)
   const height=min(15,max(0,Math.round((lift+sweep)*growth+hit*(lift?-7:8)+light*1.3)))
   const type=growth>.24?p.finish:0
   const l=min(4,max(0,Math.round((type?2.45:.1)+light*(type?1.22:2.4)+p.shine*.84+hit*2-(type?0:Math.abs(Y-.5)*2))))
   const finish=hit>.86&&type===0?2:type
   const stamp=stampsData[(finish*5+l)*16+height]
   const left=(p.i+48.5)*step,base=Math.round((p.j+gridRows)*rowHeight+step*.46)
   blit(stamp,(base-stamp.scaled)*stride+left,stride)
  }
  brush.putImageData(frame,0,0)
  ctx.drawImage(board,-49*pitch,-gridRows*pitch*squash,99*pitch,board.height*pitch*squash/rowHeight)
  ctx.setTransform(ratio,0,0,ratio,0,0)
  const shade=ctx.createRadialGradient(w*.52,h*.46,w*.19,w*.52,h*.46,max(w*.7,h*.59))
  shade.addColorStop(0,'#0000');shade.addColorStop(.62,'#0000001c');shade.addColorStop(1,'#000000c4')
  ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
 }
}
