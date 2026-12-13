import {atmospherePixels} from './sky.js'
import {earth} from './terrain.js'
import {clamp,ease,mix} from './metal.js'
const {cos,sin,PI,min,max,hypot}=Math,D=PI/180,TAU=PI*2
const $=q=>document.querySelector(q)
const xyz=(lon,lat)=>[sin(lon*D)*cos(lat*D),sin(lat*D),cos(lon*D)*cos(lat*D)]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const notify=()=>document.dispatchEvent(new Event('interaction'))
// Illustrative routes only. No live endpoints or network activity.
const keys=['str','nyc','rek','ist']
const points=[[9.18,48.78],[-74.01,40.71],[-21.94,64.15],[28.98,41.01]].map(p=>xyz(...p))
const cameras=[[-33,34,.08],[-8,47,-.53],[19,34,-.42]]
function rotation(longitude,latitude,roll){
 const ca=cos(-longitude),sa=sin(-longitude),cb=cos(latitude),sb=sin(latitude),cr=cos(roll),sr=sin(roll)
 return [ca*cr+sa*sb*sr,cb*sr,sa*cr-ca*sb*sr,
         ca*sr-sa*sb*cr,-cb*cr,sa*sr+ca*sb*cr,
         -sa*cb,sb,ca*cb]
}
function grid(){
 const tracks=[]
 for(let a=-60;a<=60;a+=20)tracks.push(Array.from({length:101},(_,j)=>xyz(j*3.6,a)))
 for(let a=0;a<360;a+=20)tracks.push(Array.from({length:51},(_,j)=>xyz(a,j*3.6-90)))
 return tracks
}
function cacheSky(invalidate){
 let texture,ready=false
 function convert(pixels){
  const el=document.createElement('canvas')
  el.width=el.height=pixels.width
  el.getContext('2d').putImageData(pixels,0,0)
  texture=el
 }
 function warm(){
  if(ready||document.documentElement.dataset.doc)return
  ready=true
  try{
   const worker=new Worker(new URL('./sky.js',import.meta.url),{type:'module'})
   worker.onmessage=e=>{convert(e.data);invalidate()}
   worker.onerror=()=>{worker.terminate();ready=false}
  }catch{ready=false}
 }
 warm()
 document.addEventListener('viewchange',warm)
 return (el,w,dpr)=>{
  if(!texture)convert(atmospherePixels(ready?256:500))
  const p=el.getContext('2d')
  el.width=el.height=Math.round(w*dpr)
  const r=w*.37
  p.setTransform(dpr,0,0,dpr,w*dpr*.5,w*dpr*.5)
  let seed=412
  const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  p.fillStyle='#efe9ff'
  for(let n=0;n<680;n++){
   const x=(rand()-.5)*w,y=(rand()-.5)*w,k=rand()
   const radius=hypot(x,y)/r
   if(radius<1)continue
   p.globalAlpha=(.06+.55*k*k)*ease(radius,1.42,1.1)
   const size=k>.975?1.55:.88
   p.fillRect(x,y,size,size)
  }
  p.globalAlpha=1
  p.drawImage(texture,-r*1.45,-r*1.45,2.9*r,2.9*r)
  // Tangential grazing light on the north-west horizon.
  const light=p.createRadialGradient(-r*.53,-r*.848,0,-r*.53,-r*.848,r*.34)
  light.addColorStop(0,'#e1daffc4');light.addColorStop(.055,'#b3a5ff7b')
  light.addColorStop(.32,'#9672ff28');light.addColorStop(1,'#7553ff00')
  p.fillStyle=light;p.fillRect(-r,-r*1.29,r*1.1,r)
  p.beginPath();p.arc(0,0,r,0,TAU);p.strokeStyle='#c2b9ff5e';p.lineWidth=.9;p.stroke()
 }
}

export function world(tr){
 const output=$('#sphere'),c=output.getContext('2d'),sky=$('#sky')
 const items=[...document.querySelectorAll('.routeItem')]
 const lines=grid()
 const distance=points.slice(1).map(p=>Math.round(6371*Math.acos(dot(points[0],p))))
 const terrain=earth($('#land'),notify)
 let backdropDirty=true
 const background=cacheSky(()=>{backdropDirty=true;notify()})
 let W=0,ratio=0,selected=0,old=0,now=0,changedAt=-5,last=-1,online=1
 let camera=cameras[0].slice(),start=camera.slice(),held=null,yaw=0,tilt=0
 let labels=[],controllerLabel,activeBars=[]
 const bars=items.map(b=>[...b.querySelectorAll('.trace b')])
 function update(){
  const numbers=new Intl.NumberFormat(document.documentElement.lang)
  labels=keys.map(k=>tr(k).toLocaleUpperCase())
  controllerLabel=tr('switch').toLocaleUpperCase()
  items.forEach((b,j)=>{
   const chosen=selected===j
   b.tabIndex=chosen?0:-1
   b.setAttribute('aria-checked',String(chosen))
   b.querySelector('.distance').textContent=numbers.format(distance[j])+' '+tr('dist')
  })
  activeBars=bars[selected]
  notify()
 }
 function choose(j){
  if(j===selected){yaw=tilt=0;notify();return}
  old=selected;selected=j;start=camera.slice();changedAt=now;update()
 }
 for(const [j,item] of items.entries()){
  item.onclick=()=>choose(j)
  item.onkeydown=e=>{
   const k={ArrowRight:(j+1)%3,ArrowDown:(j+1)%3,ArrowLeft:(j+2)%3,ArrowUp:(j+2)%3,Home:0,End:2}[e.key]
   if(k===undefined)return
   e.preventDefault();items[k].focus({preventScroll:true});choose(k)
  }
 }
 document.addEventListener('language',update)
 update()
 output.onpointerdown=e=>{
  if(held||e.button!==0)return
  held={x:e.clientX,y:e.clientY,a:yaw,b:tilt,id:e.pointerId}
  output.setPointerCapture(e.pointerId)
 }
 output.onpointermove=e=>{
  if(!held||e.pointerId!==held.id)return
  const speed=3.45/max(W,1)
  yaw=held.a-(e.clientX-held.x)*speed
  tilt=max(-1.3,min(.8,held.b+(e.clientY-held.y)*speed*.76))
  notify()
 }
 output.onpointerup=output.onlostpointercapture=output.onpointercancel=e=>{
  if(!held||e.pointerId!==held.id)return
  held=null;notify()
 }
 function ring(x,y,r,color,width=1,solid=false){
  c.beginPath();c.arc(x,y,r,0,TAU)
  if(solid){c.fillStyle=color;c.fill()}
  else{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 }
 function glow(x,y,r,hot=false){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,hot?'#ffb486ee':'#eeeaffee')
  g.addColorStop(.25,hot?'#ff64348c':'#9e7cff9e')
  g.addColorStop(1,hot?'#ff5c2200':'#7553ff00')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 return (t,mx,my,enabled,paused)=>{
  now=t
  const width=output.clientWidth
  if(!width)return
  const dt=last<0?0:min(.06,max(0,t-last));last=t
  const dpr=min(devicePixelRatio||1,2,1536/width)
  if(width!==W||ratio!==dpr||backdropDirty){
   W=width;ratio=dpr
   output.width=output.height=Math.round(W*ratio)
   background(sky,W,ratio);backdropDirty=false
  }
  const compact=W<600,r=W*.37
  if(paused)changedAt=t-5
  const phase=paused?1:clamp((t-changedAt)/.98),f=ease(phase)
  for(let j=0;j<3;j++)camera[j]=mix(start[j],cameras[selected][j],f)
  if(!held){
   const decay=paused?0:Math.exp(-dt*5.2)
   yaw*=decay;tilt*=decay
  }
  online=paused?+enabled:mix(online,+enabled,1-Math.exp(-dt*9.5))
  const time=paused?0:t
  const longitude=camera[0]*D+yaw+(paused?0:.097*sin(t*.31)+.088*mx)
  const latitude=camera[1]*D+tilt+(paused?0:.042*cos(t*.27)+.058*my)
  const m=rotation(longitude,latitude,camera[2]+.025*sin(time*.45))
  terrain(r*2,ratio,m)
  const [a,b,l,d,e,q,g,h,k]=m
  const project=([u,v,w])=>[(a*u+b*v+l*w)*r,(d*u+e*v+q*w)*r,g*u+h*v+k*w]
  const pts=points.map(project)
  c.setTransform(ratio,0,0,ratio,output.width*.5,output.height*.5)
  c.clearRect(-W*.5,-W*.5,W,W)
  c.lineCap=c.lineJoin='round'
  c.beginPath()
  for(const path of lines){
   let down=false
   for(let j=0;j<path.length;j++){
    const [u,v,w]=path[j]
    if(g*u+h*v+k*w<=0){down=false;continue}
    const x=(a*u+b*v+l*w)*r,y=(d*u+e*v+q*w)*r
    if(down)c.lineTo(x,y);else c.moveTo(x,y)
    down=true
   }
  }
  c.lineWidth=.72;c.strokeStyle='#ccc2ff25';c.stroke()
  const font=max(11,min(17,r*.042))
  c.font='400 '+font+'px DM,monospace';c.textBaseline='middle'
  function name(text,x,y,align,color){
   c.textAlign=align;c.lineWidth=4;c.strokeStyle='#080916dc'
   c.strokeText(text,x,y);c.fillStyle=color;c.fillText(text,x,y)
  }
  const orientation=1-ease(Math.abs(yaw)+Math.abs(tilt),.15,.62)
  const A=pts[0],B=pts[selected+1]
  const orange='#ff8157'
  const pinSize=max(3.1,r*.0115)
  function pin(id,dir,alpha){
   const [x,y,z]=pts[id]
   if(z<=0||alpha<=0)return
   c.globalAlpha=alpha
   const color=id?orange:'#f2f1ff'
   glow(x,y,r*.09,!!id)
   ring(x,y,pinSize+3,'#201535',1,true)
   ring(x,y,pinSize+3,color,1.3)
   ring(x,y,pinSize,color,1,true)
   const pulse=paused?.2:(t*.54+id*.16)%1
   c.globalAlpha=alpha*(1-pulse)*.68
   ring(x,y,pinSize+3+pulse*max(10,r*.064),color)
   c.globalAlpha=alpha*orientation
   const text=labels[id]
   const edge=min(r*1.12,innerWidth<=850?innerWidth*.46:r*1.025)
   const end=min(max(x*dir+(compact?11:21),r*.55),edge-c.measureText(text).width-5)
   const Y=y+max(compact?18:28,r*.092)
   c.beginPath();c.moveTo(x,y+pinSize+5);c.lineTo(x,Y);c.lineTo(end*dir,Y)
   c.strokeStyle=id?'#ffab86ac':'#dfdaffad';c.lineWidth=1;c.stroke()
   name(text,(end+5)*dir,Y,dir<0?'right':'left',id?'#ffb394':'#fcfbff')
   c.globalAlpha=1
  }
  // A dashed management channel ends at the server. It can retract while
  // the solid tunnel, its pulses and the destination stay in place.
  const linkAlpha=orientation*ease(phase,.36,.78)
  const cx=0,cy=r*.61
  if(online>.01&&B[2]>.01&&linkAlpha>.005){
   c.globalAlpha=online*linkAlpha
   c.strokeStyle='#c2b9ffaa';c.lineWidth=1.18
   c.setLineDash([3,5]);c.lineDashOffset=-time*15
   const middle=cy-(cy-B[1])*.38
   const u=online
   c.beginPath();c.moveTo(cx,cy-6)
   c.bezierCurveTo(cx,mix(cy,middle,u),B[0]*u,mix(cy,middle,u),B[0]*u,mix(cy,B[1]+7,u))
   c.stroke();c.setLineDash([]);c.lineDashOffset=0
  }
  c.globalAlpha=orientation
  const w=compact?5:6
  if(enabled)glow(cx,cy,w*4)
  c.fillStyle=enabled?'#dcd5ff':'#8e899f'
  for(let n=-1;n<=1;n++)c.fillRect(cx-w,cy+n*4-1,w*2,2.2)
  if(!enabled){
   c.beginPath();c.moveTo(-w-2,cy+w+2);c.lineTo(w+2,cy-w-2)
   c.strokeStyle='#ffae87';c.lineWidth=1.6;c.stroke()
  }
  name(controllerLabel,cx,cy+font*1.65,'center',enabled?'#d6cff5':'#aaa7ba')
  c.globalAlpha=1
  // Quadratic arc in screen space, anchored to the projected coordinates.
  // Position, tangent and tail all use the same path and clock.
  function flight(index,alpha,coverage){
   const [x0,y0,z0]=A,[x1,y1,z1]=pts[index+1]
   const visible=alpha*ease(min(z0,z1),.01,.22)
   if(visible<.005)return
   const xMid=(x0+x1)*.5
   const yMid=min(y0,y1)-r*.46-Math.abs(x0-x1)*.27
   const X=u=>mix(x0,x1,u)
   const Y=u=>mix(mix(y0,yMid,u),mix(yMid,y1,u),u)
   const stroke=(color,lineWidth)=>{
    c.strokeStyle=color;c.lineWidth=lineWidth;c.stroke()
   }
   c.globalAlpha=visible
   c.beginPath();c.moveTo(x0,y0)
   c.quadraticCurveTo(mix(x0,xMid,coverage),mix(y0,yMid,coverage),X(coverage),Y(coverage))
   const thick=max(1.3,r*.0056)
   stroke('#745bff26',thick*6);stroke('#b199ff77',thick*2.7);stroke('#edeaff',thick)
   const position=paused?.59:coverage<1?coverage:Math.max(0,t-changedAt-.833)*.54%1
   const u=clamp(position),tail=max(0,u-.21)
   c.globalAlpha=visible*(paused?1:ease(u,0,.053)*(1-ease(u,.93,1)))
   const x=X(u),y=Y(u),x2=X(tail),y2=Y(tail)
   if(u>.002){
    const glowStop=c.createLinearGradient(x2,y2,x,y)
    glowStop.addColorStop(0,'#ff815700');glowStop.addColorStop(.55,orange);glowStop.addColorStop(1,'#ffecd3')
    c.beginPath();c.moveTo(x2,y2)
    c.quadraticCurveTo((x+x2)/2,2*Y((u+tail)/2)-(y+y2)*.5,x,y)
    stroke(glowStop,thick*1.85)
   }
   glow(x,y,max(12,r*.074),true)
   ring(x,y,thick*1.8,'#fff6df',1,true)
   c.globalAlpha=1
  }
  if(phase<.33)flight(old,1-ease(phase,0,.33),1)
  flight(selected,ease(phase,.19,.32),ease(phase,.19,.85))
  const dir=selected===2?1:-1
  pin(0,-dir,ease(phase,.27,.68));pin(selected+1,dir,ease(phase,.64,.92))
  if(innerWidth>850)for(let j=0;j<activeBars.length;j++){
   const height=paused?1:.64+.33*sin(time*9.5-j*1.12)
   activeBars[j].style.transform='scaleY('+height.toFixed(2)+')'
  }
 }
}
