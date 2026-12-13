// Two small objects projected in an orthographic camera. All curves are procedural.
const {sin,cos,min,max,PI}=Math
function metal(ctx,x,y,u,v,stops){
 const g=ctx.createLinearGradient(x,y,u,v)
 for(const [i,s] of stops.entries())g.addColorStop(i/(stops.length-1),s)
 return g
}
function machined(){
 const texture=document.createElement('canvas')
 texture.width=1040;texture.height=640
 const p=texture.getContext('2d')
 let seed=814
 for(let j=0;j<640;j++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  p.fillStyle=(seed>>>31)?'#ffffff':'#000000'
  p.globalAlpha=((seed>>>6)%35)/480
  p.fillRect(0,j,1040,1)
  p.globalAlpha=.04
  for(let n=0;n<6;n++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   p.fillRect(seed%1040,j,seed%173+3,1)
  }
 }
 return texture
}
function cards(c){
 const face=new Path2D()
 face.roundRect(-159,-98,318,196,10)
 // The next plate always covers the middle. Leave extra room for the
 // gap under the raised lid and the sliding accent (covered two plates up).
 function border(inset){
  const path=new Path2D(face)
  path.rect(-159+inset,-98+inset,318-2*inset,196-2*inset)
  return path
 }
 const rim=border(38),wideRim=border(70)
 // The bevel and the hairline border share a moving reflection.
 const bevel=new Path2D(),shadow=new Path2D()
 bevel.roundRect(-159.46,-98.46,318.92,199.46,10.46)
 bevel.roundRect(-158.54,-97.54,317.08,195.08,9.54)
 shadow.roundRect(-159,86,318,16,[0,0,10,10])
 const outline=['#747478','#fffef7','#525253','#9c9b9a','#f6f5f2','#525251','#26262a','#f0ecea','#9d9b9b']
 const steel=['#4a4b4d','#c3c4c5','#f8f6f0','#c8c8c6','#a2a3a2','#626363','#dad9d7']
 const graphite=metal(c,-152,10,160,20,['#54545a','#29292e','#121215','#717175','#363636','#242427'])
 // Keep the engraving fixed to the grain even during subpixel movement.
 const ink=document.createElement('canvas')
 const foil=machined(),p=foil.getContext('2d')
 p.globalAlpha=1
 p.scale(foil.width/318,foil.height/196);p.translate(159,98)
 const logo=new Path2D('M0 31 10 1h10L10 31H0ZM47.75 16a15.75 15.75 0 1 1-31.5 0a15.75 15.75 0 1 1 31.5 0ZM39.25 16a7.25 7.25 0 1 0-14.5 0a7.25 7.25 0 1 0 14.5 0')
 p.save()
 p.translate(-132,-70);p.scale(2.45,2.45)
 p.translate(.3,.52);p.fillStyle='#ffffffb3';p.fill(logo,'evenodd')
 p.translate(-.3,-.52);p.fillStyle='#141416';p.fill(logo,'evenodd')
 p.restore()
 document.fonts.ready.then(()=>{
  p.fillStyle='#181818';p.font='15px Inter, Arial, sans-serif';p.fillText('Oleksandr Izotov',-131,72)
  p.font='13px DM, monospace';p.textAlign='right';p.fillText('izotov.dev',132,72)
  ink.width=0
 })
 // Filter the fine horizontal grain once at the projected size. This
 // avoids resampling a full-resolution engraving on every frame.
 function engraving(){
  const w=c.canvas.width>740?832:520
  if(ink.width!==w){
   ink.width=w;ink.height=Math.round(w*.5)
   const q=ink.getContext('2d')
   q.imageSmoothingQuality='high'
   q.drawImage(foil,0,0,w,ink.height)
  }
  return ink
 }
 return (t,x,y,scroll,hover,accent)=>{
  const lean=-.47+.053*sin(t*.71)+x*.16+scroll*.35
  const incline=.681+sin(t*.83)*.026+y*.085
  const shine=cos(t*.73)*62+x*52
  const print=engraving()
  const edge=metal(c,-163+shine*.31,82,160+shine*.31,5,outline)
  const rise=8.5+hover*3.1+scroll*2.7
  const room=1-.078*hover-.045*scroll
  c.scale(room,room)
  for(let i=0;i<10;i++){
   const k=i-4.5,a=lean+.008*k+k*hover*.022
   const highlight=i===6
   const h=-k*rise+sin(t*.93+i*.39)*1.7-(i===9?hover*9:0)
   const shift=highlight?15+11*sin(t*1.35)+hover*18:0
   c.save()
   c.translate(shift,-shift*.36+h)
   c.transform(cos(a),sin(a)*incline,-sin(a),cos(a)*incline,0,0)
   c.fillStyle='#07070a';c.fill(shadow)
   if(highlight){
    c.fillStyle=accent;c.fill(face);c.fill(bevel,'evenodd')
    c.strokeStyle=accent;c.globalAlpha=.17;c.lineWidth=4;c.stroke(face)
    c.strokeStyle='#ffd9b288';c.lineWidth=.92;c.globalAlpha=1;c.stroke(face)
   }else if(i===9){
    c.fillStyle=metal(c,-195+shine,-93,160+shine,104,steel)
    c.fill(face)
    c.drawImage(print,-159,-98,318,196)
    c.fillStyle=accent;c.beginPath();c.arc(124,-62,9,0,2*PI);c.fill()
   }else{
    const band=i===5||i===8?wideRim:rim
    c.fillStyle=graphite;c.fill(band,'evenodd')
    if(i===5){c.fillStyle=accent;c.globalAlpha=.47;c.fill(band,'evenodd');c.globalAlpha=1}
   }
   if(!highlight){c.fillStyle=edge;c.fill(bevel,'evenodd')}
   c.restore()
  }
 }
}
function ridges(c){
 // A synthetic loop built from open metal ribs, with an oval boundary.
 const paths=[]
 const line=(r,lo,hi)=>{
  const p=new Path2D()
  let started=false
  for(let j=0;j<=96;j++){
   const k=lo+(hi-lo)*j/96
   const leg=max(0,Math.abs(k)-PI/2)
   const theta=max(-PI/2,min(PI/2,k))
   const u=leg/1.82
   const Y=-33-r*.93*cos(theta)+166*u
   const X=r*sin(theta)
   const bend=(19*sin(u*3.35)-62*u*u)*Math.exp(-((X/93)**2))
   const x=X-.135*Y+5*sin((Y+41)/43)+bend
   const y=Y+7*sin(X/33)*cos(Y/74)
   const dist=(x/126)**2+(y/153)**2
   if(dist>1){started=false;continue}
   if(started)p.lineTo(x,y);else p.moveTo(x,y)
   started=true
  }
  paths.push(p)
 }
 for(let i=0;i<15;i++){
  const r=6+i*8.15
  const gap=.073+.033*sin(i*1.6)
  // Vary the breaks between neighbouring ridges.
  const split=[1.92,-2.61,.94,-1.89,2.4,-.54,-2.08,1.57,2.19,-1.03,-.74,1.78,-1.32,.36,-.16][i]
  const space=Math.abs(split)>PI/2?.074:gap*75/(r+3)
  line(r,-3.45,split-space)
  line(r,split+space,3.45)
 }
 // Cache the metal and the bevel. Only the moving accent needs fresh
 // vector strokes. An extra back layer extends the relief on hover.
 const all=new Path2D()
 paths.forEach(p=>all.addPath(p))
 function surface(){
  const o=document.createElement('canvas')
  o.width=600;o.height=720
  const p=o.getContext('2d')
  p.scale(2,2);p.translate(150,180)
  p.lineCap='round';p.lineJoin='round'
  return p
 }
 const shell=surface(),side=surface(),front=surface()
 shell.lineWidth=5.1
 shell.strokeStyle=metal(shell,-130,-72,106,52,['#424345','#121213','#656769','#29292b','#141416','#8a8b8b','#232325','#3f4144'])
 shell.stroke(all)
 for(let k=15;k>0;k-=1.5)side.drawImage(shell.canvas,-150+k*.27,-180+k,300,360)
 front.lineWidth=5.15
 front.strokeStyle=metal(front,-125,-40,118,68,['#8d8d8d','#fcfaf2','#bbbcbc','#f3f2ea','#8d8e90','#faf9f7','#d1d1cb'])
 front.stroke(all)
 front.translate(-.42,-1.62);front.lineWidth=.92;front.strokeStyle='#fffffbbd';front.stroke(all)
 c.lineCap='round';c.lineJoin='round'
 return (t,x,y,scroll,hover,accent)=>{
  const angle=.254+.075*sin(t*.6)+x*.16+scroll*.41
  c.save();c.scale(1.05,1.05)
  c.translate(0,-9)
  const slope=.899+y*.08+cos(t*.5)*.045
  c.transform(cos(angle),sin(angle)*slope,-sin(angle),cos(angle)*slope,0,0)
  if(hover>.02)c.drawImage(side.canvas,-150+3*hover,-180+11*hover,300,360)
  c.drawImage(side.canvas,-150,-180,300,360)
  c.drawImage(front.canvas,-150,-180,300,360)
  const f=(t*.21+.69+scroll*.37)%1
  c.lineWidth=5.15;c.strokeStyle=accent
  for(let i=0;i<paths.length;i++){
   const alpha=Math.exp(-((Math.floor(i/2)-14*f)**2)/1.08)
   if(alpha<.04)continue
   c.globalAlpha=min(1,alpha*1.35)
   c.stroke(paths[i])
  }
  c.restore()
 }
}
export function exhibit(canvas,kind){
 const ctx=canvas.getContext('2d')
 const isStack=kind==='impressum'
 const render=isStack?cards(ctx):ridges(ctx)
 const root=document.documentElement
 let accent=getComputedStyle(root).getPropertyValue('--accent').trim()
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let w=0,h=0,limit=1170,samples=0,elapsed=0
 let active=true,raf=0,t=0,last=0,px=0,py=0,x=0,y=0,hover=0,goal=0
 const visible=()=>canvas.isConnected&&!document.hidden&&active
 function queue(){if(!raf&&visible()&&!root.hasAttribute('data-transitioning'))raf=requestAnimationFrame(frame)}
 function frame(now,once=false){
  raf=0
  if(!once&&(!visible()||root.hasAttribute('data-transitioning')))return
  const still=motion.matches||root.hasAttribute('data-paused')
  if(!isStack&&!once&&!still&&now-last<15){queue();return}
  const delta=last?now-last:1000/60
  const dt=max(0,min(.055,delta/1000))
  if(!still)t+=dt
  last=now
  if(once||!w||!h){
   const box=canvas.getBoundingClientRect()
   w=box.width;h=box.height
  }
  if(!w||!h)return
  // Check 30-frame windows, ignoring pauses. Under sustained load lower
  // the backing resolution only. A resize tries full resolution again.
  const extent=max(w,h)
  if(isStack&&!still&&!once&&delta>0&&delta<250&&canvas.width>640){
   elapsed+=dt
   if(++samples===30){
    if(elapsed>.54)limit=max(640,Math.floor(canvas.width*.76))
    samples=elapsed=0
   }
  }
  const d=min(2,devicePixelRatio||1,(still?1170:limit)/extent)
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  }
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
  const size=min(w/447,h/362)
  ctx.translate(w*.5,h*.495);ctx.scale(size,size)
  // Match the original 60 Hz response at any display refresh rate.
  const follow=isStack?1-Math.pow(.88,dt*60):.12
  x+=(px-x)*follow;y+=(py-y)*follow;hover+=(goal-hover)*follow
  render(still?0:t,still?0:x,still?0:y,still?0:min(1,window.scrollY/h),still?0:hover,accent)
  if(!still)queue()
 }
 document.addEventListener('pointermove',ev=>{
  if(ev.pointerType==='touch')return
  px=2*ev.clientX/innerWidth-1;py=2*ev.clientY/innerHeight-1
 },{passive:true})
 canvas.onpointerenter=()=>goal=1
 canvas.onpointercancel=canvas.onpointerleave=()=>goal=0
 motion.addEventListener('change',queue)
 document.addEventListener('visibilitychange',queue)
 document.addEventListener('transitionendpulse',queue)
 new ResizeObserver(([{contentRect}])=>{
  w=contentRect.width;h=contentRect.height
  limit=1170;samples=elapsed=0
  queue()
 }).observe(canvas)
 new IntersectionObserver(([e])=>{active=e.isIntersecting;queue()}).observe(canvas)
 document.fonts.ready.then(queue);queue()
 return ()=>{
  accent=getComputedStyle(root).getPropertyValue('--accent').trim()
  if(raf)cancelAnimationFrame(raf)
  frame(performance.now(),true)
 }
}
