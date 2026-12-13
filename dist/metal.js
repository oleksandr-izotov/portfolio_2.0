// The same strip of 128 aluminium vanes opens into the hourly ruler.
const vert=`#version 300 es
precision highp float;
layout(location=0) in vec3 corner;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 roundDir;
layout(location=3) in vec3 centre;
layout(location=4) in vec3 ax;
layout(location=5) in vec3 ay;
layout(location=6) in vec3 az;
layout(location=7) in vec3 size;
layout(location=8) in vec3 state;
uniform vec2 viewport;
uniform vec2 origin;
uniform float scale;
uniform vec3 tint;
out vec3 rgb;
float bell(float v){return 1./(1.+v*v);}
void main(){
 float r=min(11.,size.x*.74),b=min(.68*size.z,r*.82);
 vec3 local=corner*(size-vec3(r,r,b))+vec3(roundDir*(r-b),0.)+normal*b;
 mat3 M=mat3(ax,ay,az);
 vec3 p=centre+M*local;
 float perspective=1.-p.z/2100.;
 vec2 xy=(origin+scale*p.xy/perspective)/viewport;
 gl_Position=vec4((xy-.5)*vec2(2.,-2.)*perspective,-p.z*.00093*perspective,perspective);
 vec3 n=normalize(M*normal), eye=normalize(vec3(0.,0.,2100.)-p);
 float nv=dot(n,eye);
 vec3 ray=n*(2.*nv)-eye+(p/440.)*vec3(.29,.28,.22);
 float x=ray.x,y=ray.y,z=ray.z,c=p.z/440.;
 float m=.047+.045*(1.-y);
 m+=.74*bell(4.3*(y+.84+.23*x))*smoothstep(-.4,.15,z);
 m+=.97*bell(10.*(x+.72-.32*y))*(1.-smoothstep(-.17,.3,y));
 m+=.65*bell(6.*(x-.65+.45*y))*(1.-smoothstep(-.45,.4,z));
 m+=.87*bell(8.*(y-.73+.34*x))*smoothstep(-.5,.4,x);
 m+=.59*bell(4.*(x-.91-.2*y))*smoothstep(-.2,.65,z);
 m+=.21*bell(3.*(y+.45-.1*x))*(1.-smoothstep(-.4,.5,z));
 m+=.42*bell(9.*(x-.55+.2*y))*(1.-smoothstep(-.16,.38,y));
 m+=.74*bell(19.*(y+.12+.55*x))*(1.-smoothstep(-.86,-.12,z));
 float rim=1.-abs(nv),f=abs(normal.z);
 vec2 edges=abs(local.xy/size.xy);
 float wall=pow(min(1.,max(edges.x,edges.y)),5.);
 float ex=mix(1.,.10+.79*wall+.11*clamp(.5+c,0.,1.),f);
 float micro=1.+.075*sin(.13*local.x+.20*local.y+11.*state.z);
 float v=(m+.14*rim*rim)*ex*(.97+.07*state.z)*micro;
 float edge=4.*f*(1.-f);
 v+=edge*(.20+.42*m+.14*rim);
 v*=.30+.64*smoothstep(-.54,.48,c)+.08*(1.-smoothstep(-.79,-.32,p.y/440.));
 vec3 metal=vec3(.983,.994,1.01)*pow(v*1.03,1.35)+.024;
 metal+=tint*(state.y*(.20+.36*wall+.25*edge)*(.3+f));
 vec3 paint=tint*(.48+.57*ex+.22*m)+vec3(.26,.19,.11)*edge;
 rgb=mix(metal,paint,state.x);
}`;
const frag=`#version 300 es
precision highp float;
in vec3 rgb;
out vec4 colour;
void main(){
 vec3 n=fract(gl_FragCoord.xyx*.1031); n+=dot(n,n.yzx+33.33);
 float noise=fract((n.x+n.y)*n.z)-.5;
 colour=vec4(rgb+noise*(.018+.056*rgb.g),1.);
}`
const {PI,cos,sin,min,max}=Math, tau=2*PI
export const clamp=x=>max(0,min(1,x)),ease=(x,a=0,b=1)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t
function mesh(){
 const v=[],idx=[],N=4,R=4*2*N
 for(let stripe=0;stripe<14;stripe++){
  let sign=stripe<7?-1:1, k=min(stripe,13-stripe)
  let ang=max(0,k-3)*PI/6
  let shrink=k<3?[.001,.62,.86][k]:1
  for(let corner=0;corner<4;corner++)for(let j=0;j<N*2;j++){
   let a=(corner+min(j,N)/N)*PI*.5,ca=cos(a),sa=sin(a)
   let h=1-2*max(0,(j-N)/N),x=corner===0||corner===3?1:-1,y=corner<2?1:-1
   let i=v.length/8
   v.push(x*(corner%2?1:h)*shrink,y*(corner%2?h:1)*shrink,sign,
    ca*sin(ang),sa*sin(ang),sign*cos(ang),ca*shrink,sa*shrink)
   if(stripe>0){
    let l=(i+1)%R===0?i-R+1:i+1
    idx.push(i,l,l-R,i,l-R,i-R)
   }
  }
 }
 for(let i=1;i<R-1;i++){idx.push(0,i,i+1,13*R,13*R+i,13*R+i+1)}
 return [new Float32Array(v),new Uint16Array(idx)]
}
export function sculpture(canvas){
 const g=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'})
 if(!g)return null
 const program=g.createProgram()
 for(const [kind,source] of [[g.VERTEX_SHADER,vert],[g.FRAGMENT_SHADER,frag]]){
  const shader=g.createShader(kind);g.shaderSource(shader,source);g.compileShader(shader)
  if(!g.getShaderParameter(shader,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(shader))
  g.attachShader(program,shader)
 }
 g.linkProgram(program)
 if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program))
 g.useProgram(program)
 const [v,idx]=mesh(),data=new Float32Array(128*18)
 const loc=key=>g.getUniformLocation(program,key)
 const u=[loc('viewport'),loc('origin'),loc('scale'),loc('tint')]
 const attr=(i,n,s,o,d=0)=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,s*4,o*4);g.vertexAttribDivisor(i,d)}
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,v,g.STATIC_DRAW)
 attr(0,3,8,0);attr(1,3,8,3);attr(2,2,8,6)
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,idx,g.STATIC_DRAW)
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,data.byteLength,g.DYNAMIC_DRAW)
 for(let i=0;i<6;i++)attr(i+3,3,18,i*3,1)
 g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL)
 return function draw(t,plan,w,h,ox,oy,scale,color,dx,dy){
  const dpr=min(devicePixelRatio*1.10,1.65,2050/w,1800/h)
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);g.viewport(0,0,canvas.width,canvas.height)
  }
  g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
  g.uniform2f(u[0],w,h);g.uniform2f(u[1],ox,oy);g.uniform1f(u[2],scale);g.uniform3fv(u[3],color)
  const unroll=ease(plan,.08,.88),turn=ease(plan,0,.84),curvature=max(.00001,1-unroll)
  const spin=.35+.26*sin(t*.71)+plan*.97,wave=.55+.86*sin(t*.52)+plan*1.2
  const theta=mix(PI+spin,1.5*PI,turn),pulse=.35+t*.122+plan*.32
  const a=mix(.65+.11*sin(t*1.14)+dy*.23+.24*sin(plan*PI),PI/2,turn),b=(-.5+.14*sin(t*.81)+dx*.28)*(1-turn),c=(.23+.14*sin(t*.89))*(1-turn)
  const x1=cos(a),x2=sin(a),y1=cos(b),y2=sin(b),z1=cos(c),z2=sin(c)
  let o=0
  function rotate(x,y,z,offset=0){
   const f=y*x1-z*x2,j=z*x1+y*x2,g=x*y1-j*y2
   data[o++]=g*z1-f*z2;data[o++]=f*z1+g*z2+offset;data[o++]=j*y1+x*y2
  }
  for(let i=0;i<128;i++){
   const k=i/128,d=ease(plan,.12*k,.88+.12*k),diff=Math.abs(k-pulse-Math.round(k-pulse))*128,H=1/(1+(diff/3.5)**2)
   let angle=k*tau+spin,phase=mix(angle*1.5+wave+.31*cos(2*angle+wave),2.5*PI,d)
   const R0=mix(260,1216/tau,ease(plan)),r=R0/curvature,R=r+(17*cos(3*angle+wave)+10*H)*(1-turn)
   const f=ease(plan,.48+.17*k,1),height=mix(143+9*cos(3*angle+wave)+13*H,(i%16===0?14:i%4===0?8:4),f)
   angle=(k-.5)*tau*curvature+theta
   let cp=cos(phase),sp=sin(phase),C=cos(angle),S=sin(angle),off=r-R0+R0*unroll
   rotate(R*C-cos(theta)*off,R*S-sin(theta)*off,(78*sin(2*angle+.6*wave)+24*cos(3*angle-wave))*(1-turn),sin(d*PI)*(130*sin(tau*k+4*plan)+54*cos(tau*2*k+3.1*plan)))
   rotate(C*cp,S*cp,sp);rotate(-C*sp,-S*sp,cp);rotate(-S,C,0)
   data[o++]=height;data[o++]=mix(64,3,f);data[o++]=mix(2.7,.78,f)
   data[o++]=(1-ease(diff,1,3.2))*(1-ease(plan,.75,1));data[o++]=.98/(1+(diff/3.35)**2)*(1-f)
   data[o++]=(sin(i*1.765)+1)/2
  }
  g.bufferSubData(g.ARRAY_BUFFER,0,data)
  g.drawElementsInstanced(g.TRIANGLES,idx.length,g.UNSIGNED_SHORT,0,128)
 }
}
