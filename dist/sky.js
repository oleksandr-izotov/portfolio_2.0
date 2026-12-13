const {sqrt,min,max}=Math,clamp=x=>max(0,min(1,x))
export function atmospherePixels(s){
 const buf=new ImageData(s,s),d=buf.data
 let i=0,seed=12
 for(let j=0;j<s;j++)for(let k=0;k<s;k++){
  const x=(k-s/2)*2.9/s,y=(j-s/2)*2.9/s,l=sqrt(x*x+y*y),z=sqrt(max(0,1-l*l))
  seed=(Math.imul(seed,1664525)+1013904223)|0
  const grain=seed/2147483648*1.6
  const light=clamp(.19-.34*x-.75*y)
  const sea=.5-.39*x-.79*y+.22*z
  const beam=.26+.74*light
  let a,b,c
  if(l>1){
   const f=l-1,hot=beam*(.16*Math.exp(-10*f)+.44*Math.exp(-59*f)+.52*Math.exp(-440*f)),haze=.07*max(0,1-f/.44)**2*beam
   a=8+hot*116+haze*100;b=8+hot*81+haze*77;c=14+hot*245+haze*241
  }else{
   const f=1-l,edge=Math.pow(l,10),rim=(.19+.9*light)*(Math.exp(-f*43)*.49+Math.exp(-f*248)*.98)
   const lum=clamp(sea-.4)**1.5
   a=9+lum*31+edge*beam*35+rim*149
   b=8+lum*23+edge*beam*29+rim*137
   c=18+lum*62+edge*beam*66+rim*231
  }
  d[i++]=a+grain;d[i++]=b+grain;d[i++]=c+grain;d[i++]=255*clamp((1.44-l)/.12)
 }
 return buf
}

if(typeof document==='undefined'){
 const pixels=atmospherePixels(840)
 self.postMessage(pixels,[pixels.data.buffer])
 self.close()
}
