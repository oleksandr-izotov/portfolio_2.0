import {groups} from './skill-set.js'

const {sin,cos,PI,abs,hypot}=Math
 const TAU=2*PI
 const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n))
 const mix=(a,b,t)=>a+(b-a)*t
 const angle=a=>Math.atan2(sin(a),cos(a))
 // Engraved symbols in the same 48-unit drawing space.
 const lines={
  java:'M9 22Q22 26 37 21M11 24Q9 37 23 37Q34 37 34 24M35 23C47 17 45 32 35 32M7 39Q22 44 38 38M22 18C7 9 31 10 26 2M29 9C19 14 29 16 26 19',
  sql:'M7 11A17 6 0 1 0 41 11A17 6 0 1 0 7 11M7 11V36A17 6 0 0 0 41 36V11M7 23A17 6 0 0 0 41 23',
  tauri:'M13 21A13 13 0 1 1 33 27M35 26A13 13 0 1 1 15 21M17 25A3 3 0 1 0 17 31A3 3 0 1 0 17 25M31 17A3 3 0 1 0 31 23A3 3 0 1 0 31 17',
  leaf:'M4 40Q26 33 34 15Q29 28 8 31C4 21 9 12 23 11Q36 11 40 4C45 28 37 42 17 36',
  api:'M14 13 3 24 14 35M34 13 45 24 34 35M28 6 20 42',
  layers:'M3 15 24 4 45 15 24 26ZM4 24 24 35 44 24M4 33 24 44 44 33',
  diagram:'M17 4H31V15H17ZM24 15V24M10 31V24H38V31M4 32H16V43H4ZM32 32H44V43H32Z',
  terminal:'M7 11 20 24 7 37M23 37H42',
  branch:'M12 12a5 5 0 1 0 0-10 5 5 0 1 0 0 10V33a6 6 0 1 0 0 12 6 6 0 1 0 0-12M12 32C12 21 36 31 36 14a5 5 0 1 0 0-10 5 5 0 1 0 0 10',
  loop:'M24 24C31 10 45 9 45 24S31 38 24 24 3 10 3 24 17 38 24 24Z',
  cloud:'M12 37C0 37-1 20 10 19C14 2 34 4 37 19Q49 19 45 30Q44 37 37 37ZM24 36V19M17 26 24 19 31 26',
  spark:'M19 6Q20 23 36 25Q20 26 19 43Q17 26 3 25Q18 23 19 6ZM37 3V16M31 10H43M34 37H42M38 33V41',
  braces:'M18 5C7 5 20 24 6 24 20 24 7 43 18 43M30 5C41 5 28 24 42 24 28 24 41 43 30 43',
  layout:'M5 6H43V42H5ZM5 16H43M19 16V42',
  target:'M38 19A16 16 0 1 1 29 10M29 24A7 7 0 1 1 23 18M23 25 43 5M43 5 42 14 34 14 34 6Z',
  list:'M20 11H42M20 24H42M20 37H42M5 11 8 14 14 7M5 24 8 27 14 20M5 37 8 40 14 33',
  calendar:'M6 9H42V42H6ZM6 19H42M15 5V13M33 5V13M16 30 22 35 33 25',
  puzzle:'M7 9H18C13-2 34-2 29 9H40V20C29 14 29 34 40 28V40H28C34 30 14 30 20 40H7V29C-3 35-3 14 7 20Z',
  chart:'M5 7V42H43M15 33V24M26 33V11M37 33V17',
  flag:'M9 43V8C21-1 26 17 40 7V28C25 37 21 19 9 28',
  chat:'M6 5H42V34H23L10 43V34H6ZM15 16H33M15 24H26',
  shuffle:'M5 12C23 12 24 36 40 36M34 29 41 36 34 43M5 36Q12 36 19 28M28 19Q35 12 40 12M34 5 41 12 34 19',
  book:'M24 12Q18 6 4 8V37Q17 35 24 41Q31 35 44 37V8Q30 6 24 12V41',
  trend:'M4 37 18 23 26 30 43 11M28 11H43V26',
  compass:'M24 4A20 20 0 1 0 24 44A20 20 0 1 0 24 4M34 14 27 27 14 34 21 21Z'
 }
 function mark(c,id){
  c.lineWidth=3.25;c.lineJoin=c.lineCap='round'
  if(lines[id])c.stroke(new Path2D(lines[id]))
  else if(id==='react'){
   c.lineWidth=2.5
   c.translate(24,24)
   for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,0,22,8,0,0,TAU);c.stroke();c.rotate(PI/3)}
   c.beginPath();c.arc(0,0,4,0,TAU);c.fill()
  }else if(id==='python'){
   const part=new Path2D('M14 13V9Q14 3 24 3Q34 3 34 9V18Q34 23 29 23H19Q11 23 11 32V34H8C0 34 0 15 8 15H24V13ZM18 8A1.8 1.8 0 1 0 21.6 8A1.8 1.8 0 1 0 18 8')
   c.fill(part,'evenodd');c.translate(48,48);c.rotate(PI);c.fill(part,'evenodd')
  }else if(id==='docker'){
   for(let y=0;y<3;y++)for(let x=[15,9,3][y];x<=[15,21,27][y];x+=6)c.fillRect(x,6+y*6,5,5)
   c.fill(new Path2D('M2 25H35Q32 21 35 16Q40 17 40 22Q43 21 47 23Q44 28 39 28C34 42 6 45 2 25'))
  }else{
   if(id==='rust'){
    c.translate(24,24)
    for(let i=0;i<16;i++){c.rotate(TAU/16);c.fillRect(-2,-23,4,6)}
    c.beginPath();c.arc(0,0,18,0,TAU);c.stroke();c.translate(-24,-24)
   }
   c.textAlign='center';c.textBaseline='middle'
   c.font='700 '+(id==='rust'?'28px Georgia':'27px Arial')
   c.fillText(id==='rust'?'R':id,24,26)
  }
 }
 function paint(size,fn){
  const pic=document.createElement('canvas')
  pic.width=pic.height=size
  const c=pic.getContext('2d')
  c.scale(size/128,size/128)
  fn(c,(n,r,fill)=>{
   c.beginPath();c.roundRect(n,n,128-2*n,128-2*n,r);c.fillStyle=fill;c.fill()
  })
  return pic
 }
 function metal(c,colors,x=0,y=0,u=0,v=128){
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
  return g
 }
 function tile(id,color){
  return paint(192,(c,round)=>{
   round(0,20,'#141515')
   round(1,19,metal(c,['#eeeeed','#69696a','#fcfcfb','#b4b1ac','#3c3b39','#d6d5d3','#fbfbf9','#636260','#19181a'],2,0,127,82))
   round(3,18,metal(c,['#ffffff','#d5d5d5','#737170','#1b1918','#494743','#c1c1c2','#f7f8f6'],0,4,21,124))
   round(5,16,'#302f30')
   round(6,15,metal(c,['#fff','#eae9e4','#aeaeab','#fff','#666865','#232322'],42,2,53,117))
   round(8,14,color||metal(c,['#bcbdbb','#e3e3e1','#efefeb','#e0dfdd','#bdbdba','#a2a19d'],16,0,108,124))
   if(color)round(8,14,metal(c,['#ffffff55','#ffffff00','#08030619'],12,4,99,124))
   c.save()
   c.beginPath();c.roundRect(8,8,112,112,14);c.clip()
   for(let i=8;i<120;i+=.75){
    c.fillStyle=`rgba(255,255,255,${.075*(1+sin(i*554.16))})`
    c.fillRect(0,i,128,.34)
   }
   c.restore()
   for(let i=1;i>=0;i--){
    c.save();c.translate(30,30+i*1.35);c.scale(68/48,68/48)
    c.fillStyle=c.strokeStyle=i?'#ffffffa6':'#151616';mark(c,id)
    c.restore()
   }
  })
 }
 function underside(){
  return paint(128,(c,round)=>{
   round(0,20,metal(c,['#121211','#f5f4ed','#9a9a94','#1c1c1b','#84837e','#eee','#141415'],0,12,100,128))
   round(4,17,'#272727')
   round(7,15,metal(c,['#797975','#c6c5c1','#b6b5b2','#92938e','#757471'],80,2,12,113))
   c.translate(64,64)
   const steel=metal(c,['#252625','#fff','#87877f','#10100f','#393939'],-7,-13,4,14)
   for(const [x,y,r] of [[0,0,17],[-39,-38,5],[39,38,5]]){
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=steel;c.fill()
    c.beginPath();c.arc(x,y,r*.76,0,TAU);c.fillStyle='#252623';c.fill()
   }
   c.rotate(.785)
   c.fillStyle='#b4b3b0'
   c.fillRect(-8,-3,16,6);c.fillRect(-3,-8,6,16)
  })
 }
 function edge(){
  return paint(144,c=>{
   c.fillStyle=metal(c,['#111','#303031','#b9b9b9','#595958','#151514','#383837','#b8b7b2','#ecebe8','#696865','#161618','#0b0b0b'])
   c.fillRect(0,0,128,128)
   c.fillStyle=metal(c,['#0009','#fff1','#fff4','#0004','#0009','#0005','#fff5','#0006','#000b'],0,0,128,0)
   c.fillRect(0,0,128,128)
  })
 }
// Each part has a centre and three local axes. All six assemblies use the
 // same units so a change of category can interpolate between their parts.
 function assembly(kind){
  const list=[]
  function key(x,y,z,width,az,el,id,roll=0){
   const u=cos(az),v=sin(az),p=cos(el),q=sin(el),a=cos(roll),b=sin(roll)
   list.push({id,frame:[x,y,z,width,u*a-v*q*b,p*b,-v*a-u*q*b,-u*b-v*q*a,p*a,v*b-u*q*a,v*p,q,u*p]})
  }
  if(kind===0||kind===4){
   const network=kind===4
   const rows=network?[1,6,8,6,1]:[1,6,11,15,16,15,11,6,1],mid=rows.length>>1
   const r=network?.78:.844
   for(let j=0;j<rows.length;j++){
    const n=rows[j],pitch=(j-mid)*PI/(2*mid)
    for(let i=0;i<n;i++){
     const a=(i+(j%2?.48:0))*TAU/n
     const id=(i+(j-mid)*3+100*groups[kind].items.length)%groups[kind].items.length
     key(r*sin(a)*cos(pitch),r*sin(pitch),r*cos(a)*cos(pitch),network?.32:.318,a,pitch,id)
    }
   }
  }else if(kind===1){
   const s=.291
   for(let i=0;i<4;i++)for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++){
    const a=PI*.5*i
    key((cos(a)*j+sin(a)*2.5)*s,k*s,(cos(a)*2.5-sin(a)*j)*s,s*.962,a,0,(j+2*k+6+3*i)%6)
   }
   for(const side of [-1,1])for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    key(i*s,side*1.5*s,j*s,s*.962,0,side*PI/2,(i+j*3+12)%6)
   }
  }else if(kind===2){
   for(let i=0;i<16;i++)for(let j=0;j<5;j++){
    const a=TAU*i/16,b=TAU*j/5,r=.641+.236*sin(b)
    list.push({id:(i+j)%4,frame:[r*sin(a),-r*cos(a),.236*cos(b),.245,cos(a),sin(a),0,-sin(a)*cos(b),cos(a)*cos(b),sin(b),sin(a)*sin(b),-cos(a)*sin(b),cos(b)]})
   }
  }else if(kind===3){
   for(let i=-1;i<=1;i++)for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){
    const a=i*.22
    key((x*cos(a)-y*sin(a))*.268,(x*sin(a)+y*cos(a))*.268,i*.376,.26,0,0,(x+2*y+i+7)%4,a)
   }
  }else{
   for(let i=0;i<4;i++)for(let j=0;j<13;j++){
    const a=TAU*(j+i*.3)/13
    key(.723*sin(a),.356*(i-1.5),.723*cos(a),.336,a,0,(i+j)%4)
   }
  }
  return list
 }
 const poses=[
  [-.14,.18,-.21],[-.52,.47,-.15],[-.49,.42,-.22],[-.72,.59,-.34],[-.28,.25,.19],[-.32,.19,.37]
 ]
 export function keyMachine(canvas,choose,wake){
  const c=canvas.getContext('2d',{alpha:true})
  const frames=[],surfaces=new Map(),highlights=new Map()
  let group=-1,selected=0,model=[],before=[],when=0,changed=0,previous=0,w=0,edgeMap,rear,accent,lit=-1
  let yaw=0,goal=0,lean=0,tilt=0,roll=0,drag=null,suppress=false,fromPose=[0,0,0]
  const picture=canvas.parentElement
  const resize=()=>{
   const width=Math.min(1500,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)))
   if(!width||width===w)return
   w=width;canvas.width=canvas.height=w;wake()
  }
  new ResizeObserver(resize).observe(canvas)
  function focus(section,item){
   if(group!==section){
    fromPose=[yaw,tilt,roll]
    before=model
    group=section;model=assembly(group)
    goal=poses[group][0];lean=0
    lit=-1;when=performance.now()
    const size=Math.max(model.length,before.length)
    while(frames.length<size)frames.push({basis:new Float32Array(13)})
    frames.length=size
   }
   selected=item
   changed=performance.now()
   if(group===0||group===4||group===5){
    // Leave the selected switch near the front, taking the shorter turn.
    const options=model.filter(key=>key.id===item&&Math.abs(key.frame[1])<.2)
    let delta=Infinity
    for(const {frame:f} of options){
     const d=angle(poses[group][0]-Math.atan2(f[0],f[2])-goal)
     if(abs(d)<abs(delta))delta=d
    }
    if(isFinite(delta))goal+=delta
   }
   wake()
  }
  picture.onclick=e=>{
   if(suppress&&e.detail){suppress=false;return}
   if(e.detail&&w){
    const rect=canvas.getBoundingClientRect()
    const x=(e.clientX-rect.left)*w/rect.width,y=(e.clientY-rect.top)*w/rect.height
    for(let i=frames.length-1;i>=0;i--){
     const f=frames[i],det=f.ux*f.vy-f.uy*f.vx
     if(!f.visible||(det<=0&&group!==3))continue
     const a=(x-f.x)*f.vy-(y-f.y)*f.vx,b=(y-f.y)*f.ux-(x-f.x)*f.uy
     if(Math.max(abs(a),abs(b))<abs(det)*.51&&f.id!==selected){choose(f.id);return}
    }
   }
   choose((selected+1)%groups[group].items.length)
  }
  picture.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   suppress=false
   drag={x:e.clientX,y:e.clientY,yaw,lean,w:canvas.clientWidth}
   picture.setPointerCapture(e.pointerId)
  }
  picture.onpointermove=e=>{
   if(!drag||!e.isPrimary)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!suppress&&hypot(dx,dy)<5)return
   suppress=true
   goal=drag.yaw+dx*4.4/drag.w
   lean=clamp(drag.lean+dy*2/drag.w,-.7,.7)
   wake()
  }
  picture.onlostpointercapture=()=>{drag=null}
  function draw(t,px,py,stopped,color){
   if(!w)resize()
   if(!c||!w)return
   if(!edgeMap){edgeMap=edge();rear=underside()}
   if(accent!==color){highlights.clear();accent=color}
   const now=performance.now(),dt=clamp((now-previous)/1000,0,.065)
   previous=now
   const transition=stopped||!before.length?1:clamp((now-when)/850)
   const ease=transition*transition*(3-2*transition)
   const pose=poses[group]
   const idle=stopped||suppress&&drag?0:1
   const amount=!idle||transition<1?1:1-Math.exp(-dt*8)
   const spin=idle*(.26*sin(t*.55)+px*.21)
   yaw=mix(yaw,goal+spin,amount)
   tilt=mix(tilt,mix(fromPose[1],pose[1],ease)+lean+idle*(.095*cos(t*.62)+py*.14),amount)
   roll=mix(fromPose[2],pose[2],ease)+idle*.056*sin(t*.74)
   const turn=transition<1?mix(fromPose[0],fromPose[0]+angle(goal-fromPose[0]),ease)+sin(PI*ease)*.92+spin*ease:yaw
   const ca=cos(turn),sa=sin(turn),cb=cos(tilt),sb=sin(tilt),cc=cos(roll),sc=sin(roll)
   const xx=cc*ca+sc*sb*sa,xy=-sc*cb,xz=cc*sa-sc*sb*ca
   const yx=sc*ca-cc*sb*sa,yy=cc*cb,yz=sc*sa+cc*sb*ca
   const zx=-cb*sa,zy=-sb,zz=cb*ca
   const dim=[.506,.445,.485,.446,.483,.478][group]
   const scale=w*dim*(1-.18*sin(PI*ease))
   const center=w*(.48+idle*.009*cos(t*.96))
   const pop=stopped?0:Math.sin(PI*clamp((now-changed)/420))
   let chosen,best=-Infinity
   // Transform the centre and each tangent into camera space.
   for(let i=0;i<frames.length;i++){
    const f=frames[i],next=model[i],old=before[i],u=next?.frame||old.frame,v=old?.frame||u
    const a=f.basis
    const weight=transition<1?clamp((ease-(i%7)*.026)/.844):1
    for(let k=0;k<13;k++)a[k]=mix(v[k],u[k],weight)
    if(!next)a[3]*=1-weight
    if(!old)a[3]*=weight
    f.id=next?.id??0
    f.part=i
    f.visible=a[3]>.01
    if(!f.visible){f.depth=-10;continue}
    const x=xx*a[0]+xy*a[1]+xz*a[2],y=yx*a[0]+yy*a[1]+yz*a[2],z=zx*a[0]+zy*a[1]+zz*a[2]
    const focal=6.7-z,s=scale*6/focal
    f.depth=z
    f.x=w*.5+x*s;f.y=center+y*s
    const side=s*a[3]
    for(let j=4;j<=10;j+=3){
     const X=a[j],Y=a[j+1],Z=a[j+2]
     const depth=zx*X+zy*Y+zz*Z
     const U=side*(xx*X+xy*Y+xz*Z+x*depth/focal)
     const V=side*(yx*X+yy*Y+yz*Z+y*depth/focal)
     if(j===4){f.ux=U;f.uy=V;f.uz=depth}
     if(j===7){f.vx=U;f.vy=V;f.vz=depth}
     if(j===10){f.nx=U;f.ny=V}
    }
    f.front=(f.ux*f.vy-f.uy*f.vx)/(side*side)
    if(group===0&&f.front<-.22&&transition===1)f.visible=false
    const score=(group===3?abs(f.front):f.front)+z*.91-.11*abs(x)-.15*abs(y)+(i===lit?.16:0)
    if(next&&f.id===selected&&score>best){best=score;chosen=f}
   }
   lit=chosen?.part??-1
   frames.sort((a,b)=>a.depth-b.depth)
   c.resetTransform();c.clearRect(0,0,w,w)
   if(group===0||group===1||group===5){
    c.globalAlpha=ease
    c.fillStyle='#151412';c.beginPath()
    c.arc(w*.5,center,scale*[.654,.44,0,0,0,.547][group],0,TAU);c.fill()
   }
   if(group===2){
    c.globalAlpha=ease;c.beginPath()
    for(let i=0;i<=40;i++){
     const x=.641*sin(i*TAU/40),y=.641*cos(i*TAU/40),s=scale*6/(6.7-zx*x-zy*y)
     c.lineTo(w*.5+s*(xx*x+xy*y),center+s*(yx*x+yy*y))
    }
    c.closePath();c.lineWidth=scale*.33;c.strokeStyle='#1b1b19';c.stroke()
   }
   if(group===4){
    c.globalAlpha=ease*.65;c.strokeStyle='#20201c';c.lineWidth=w*.0021
    c.beginPath()
    for(let i=0;i<frames.length;i++){
     const a=frames[i]
     if(!a.visible)continue
     for(let j=i+1;j<frames.length;j++){
      const b=frames[j]
      if(b.visible&&hypot(a.basis[0]-b.basis[0],a.basis[1]-b.basis[1],a.basis[2]-b.basis[2])<.99){
       c.moveTo(a.x,a.y);c.lineTo(b.x,b.y)
      }
     }
    }
    c.stroke()
   }
   c.globalAlpha=1
   for(const f of frames){
    if(!f.visible)continue
    const active=f===chosen
    const {ux,uy,vx,vy,nx,ny}=f
    const lift=active?.07+.19*pop:0
    const x=f.x+nx*lift,y=f.y+ny*lift
    const extrude=(group===4?.23:group===3?.32:.34)+lift
    const bx=-nx*extrude,by=-ny*extrude
    const dark=clamp(.17-.18*f.vz+.14*f.uz-.17*f.depth,0,.64)
    // Project the flanks independently so the key has a physical depth at the rim.
    if(abs(bx)+abs(by)>1){
     const reverse=f.front<0?-1:1
     const u=(ux*by-uy*bx)>0?-reverse:reverse,v=(vx*by-vy*bx)>0?-reverse:reverse
     c.setTransform(ux*.88,uy*.88,bx,by,x-ux*.44+vx*u*.464,y-uy*.44+vy*u*.464)
     c.drawImage(edgeMap,0,0,1,1)
     c.setTransform(vx*.88,vy*.88,bx,by,x-vx*.44-ux*v*.464,y-vy*.44-uy*v*.464)
     c.drawImage(edgeMap,0,0,1,1)
    }
    if(f.front<.01){
     c.setTransform(ux,uy,vx,vy,x+bx,y+by)
     if(group===3&&f.front<-.05)c.scale(-1,1)
     else{c.drawImage(rear,-.482,-.482,.964,.964);continue}
    }else c.setTransform(ux,uy,vx,vy,x,y)
    const cache=active?highlights:surfaces,glyph=groups[group].items[f.id][0]
    if(!cache.has(glyph))cache.set(glyph,tile(glyph,active?accent:null))
    c.drawImage(cache.get(glyph),-.5,-.5,1,1)
    if(!active&&dark>.01){
     c.globalAlpha=dark;c.fillStyle='#0c0b09';c.beginPath()
     c.roundRect(-.477,-.477,.954,.954,.13);c.fill();c.globalAlpha=1
    }
   }
   c.resetTransform()
   if(transition===1&&before.length){before=[];frames.length=model.length;fromPose=pose}
  }
  return {canvas,focus,draw}
 }

