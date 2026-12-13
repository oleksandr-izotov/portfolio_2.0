// Land is a sphere of fixed geographic samples. Instead of thousands of
// per-frame canvas API calls, stamp their subpixel coverage into one buffer.
const {sin,cos,PI,min,max,sqrt}=Math
const TAU=PI*2
export function earth(canvas,invalidate){
 const context=canvas.getContext('2d',{alpha:true})
 const map=new Image()
 let coast,vertices,frame,data,size=0,resolution=0,kernels
 map.onload=()=>{
  const mask=document.createElement('canvas')
  mask.width=map.naturalWidth;mask.height=map.naturalHeight
  const p=mask.getContext('2d')
  p.drawImage(map,0,0)
  coast=p.getImageData(0,0,mask.width,mask.height).data
  invalidate()
 }
 map.src='/media/land.png'
 function sample(rows){
  const vertices=[]
  for(let i=0;i<rows;i++){
   const v=(i+.5)/rows,lat=(.5-v)*PI,sl=sin(lat),cl=cos(lat)
   const n=Math.floor(2*rows*cl)
   for(let j=0;j<n;j++){
    const u=(j+.5*(i%2))/n,idx=Math.floor(v*map.naturalHeight)*map.naturalWidth+Math.floor(u*map.naturalWidth)
    if(coast[4*idx]<128)continue
    vertices.push(sin((u-.5)*TAU)*cl,sl,cos((u-.5)*TAU)*cl)
   }
  }
  return new Float32Array(vertices)
 }
 // Integrate small discs at eight subpixel phases on each axis. A dot
 // crosses pixel boundaries continuously, including on low-DPI displays.
 function stamps(pitch){
  const sets=[]
  for(let depth=0;depth<4;depth++){
   const radius=max(.54,pitch*(.152+depth*.031))
   const side=Math.ceil(radius+.65)
   for(let iy=0;iy<8;iy++)for(let ix=0;ix<8;ix++){
    const offsets=[],weights=[]
    for(let y=-side;y<=side;y++)for(let x=-side;x<=side;x++){
     const a=x-ix/8,b=y-iy/8
     const f=min(1,radius+.50-sqrt(a*a+b*b))
     if(f<=0)continue
     offsets.push(4*(y*size+x));weights.push(f)
    }
    sets.push({offsets:new Int32Array(offsets),weights:new Float32Array(weights)})
   }
  }
  return sets
 }
 function setup(n,rows){
  size=n;resolution=rows
  canvas.width=n;canvas.height=n
  vertices=sample(rows)
  frame=context.createImageData(n,n)
  data=frame.data
  for(let k=0;k<data.length;k+=4){data[k]=213;data[k+1]=205;data[k+2]=255}
  kernels=stamps(PI*n*.5/rows)
 }
 const previous=new Int32Array(4)
 function render(width,ratio,m){
  if(!coast)return
  const n=min(1190,Math.round(width*ratio))
  const rows=width<405?144:width<580?181:215
  if(n!==size||rows!==resolution)setup(n,rows)
  else if(previous[0]===Math.round(m[0]*50000)&&previous[1]===Math.round(m[4]*50000)&&previous[2]===Math.round(m[6]*50000)&&previous[3]===Math.round(m[7]*50000))return
  previous[0]=Math.round(m[0]*50000);previous[1]=Math.round(m[4]*50000)
  previous[2]=Math.round(m[6]*50000);previous[3]=Math.round(m[7]*50000)
  const r=n*.5
  const [a,b,c,d,e,f,g,h,l]=m
  const pixels=data
  for(let j=3;j<pixels.length;j+=4)pixels[j]=0
  for(let i=0;i<vertices.length;i+=3){
   const u=vertices[i],v=vertices[i+1],w=vertices[i+2]
   const z=u*g+v*h+w*l
   if(z<.044)continue
   const x=u*a+v*b+w*c,y=u*d+v*e+w*f
   const X=Math.round(((x+1)*r-.5)*8),Y=Math.round(((y+1)*r-.5)*8)
   const cx=X>>3,cy=Y>>3
   if(cx<3||cy<3||cx>=n-3||cy>=n-3)continue
   const strength=(50+151*min(1,max(0,.52-y*.55-x*.33)))*(.33+.67*z)
   const {weights,offsets}=kernels[min(3,z*4|0)*64+(Y&7)*8+(X&7)]
   const at=(cy*n+cx)*4+3
   for(let j=0;j<weights.length;j++){
    const pos=at+offsets[j],alpha=weights[j]*strength
    if(alpha>pixels[pos])pixels[pos]=alpha
   }
  }
  context.putImageData(frame,0,0)
 }
 return render
}

