// A single language control for the portfolio and the two legal pages.
const root=document.documentElement
const $=(s,node=document)=>node.querySelector(s)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
export const colors=['#ff592c','#99a6ff','#d8f86d']
const names={en:'English',de:'Deutsch',ru:'Русский'}
const labels={en:'Language',de:'Sprache',ru:'Язык'}
const calm=()=>reduced.matches||root.hasAttribute('data-paused')
export function languageMenu(select){
 const shell=document.createElement('div')
 shell.className='languages'
 const trigger=document.createElement('button')
 trigger.type='button'
 trigger.className='languageKey'
 trigger.setAttribute('aria-haspopup','menu')
 trigger.setAttribute('aria-controls','languageOptions')
 trigger.setAttribute('aria-expanded','false')
 trigger.innerHTML='<svg class="meridian" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.45" aria-hidden="true"><g transform="rotate(-27 16 16)"><circle cx="16" cy="16" r="13"/><ellipse cx="16" cy="16" rx="6.25" ry="13"/><path d="M3 16h26M5.5 8.5q10.5 4.1 21 0M5.5 23.5q10.5-4.1 21 0"/></g><circle class="hub" cx="26.4" cy="8" r="3.1"/></svg><span class="reel"><span class="currentLang"></span></span><span class="sign"></span>'
 const menu=document.createElement('div')
 menu.id='languageOptions';menu.setAttribute('role','menu');menu.inert=true
 const entries=Object.keys(names).map((code,i)=>{
  const item=document.createElement('button')
  item.type='button';item.setAttribute('role','menuitemradio');item.lang=code
  item.tabIndex=-1;item.dataset.code=code;item.style.setProperty('--order',i)
  const wave=[6,13,21,9,16,5,11].map((h,j)=>'<b style="height:'+h+'px;animation-delay:-'+j*.145+'s"></b>').join('')
  item.innerHTML='<span class="langTag" aria-hidden="true">'+code.toUpperCase()+'</span><span class="languageName">'+names[code]+'</span><span class="tinyWave" aria-hidden="true">'+wave+'</span>'
  menu.append(item)
  return item
 })
 shell.append(trigger,menu)
 select.closest('.locale').after(shell)
 select.hidden=true;select.tabIndex=-1
 const current=$('.currentLang',trigger)
 let open=false
 function sync(){
  const key=select.value||'en'
  trigger.setAttribute('aria-label',labels[key]+' · '+names[key])
  menu.setAttribute('aria-label',labels[key])
  entries.forEach(v=>v.setAttribute('aria-checked',String(v.dataset.code===key)))
  const caption=key.toUpperCase()
  if(current.textContent===caption)return
  if(!calm()&&current.textContent){
   const old=current.cloneNode(true)
   current.before(old)
   const disappear=old.animate([{transform:'translateY(0)'},{transform:'translateY(-110%)'}],{duration:280,easing:'cubic-bezier(.3,0,.2,1)'})
   disappear.onfinish=()=>old.remove()
   current.animate([{transform:'translateY(110%)'},{transform:'none'}],{duration:330,easing:'cubic-bezier(.3,0,.2,1)'})
  }
  current.textContent=caption
 }
 function toggle(on,focus=false,idx=-1){
  if(on===open)return
  open=on
  trigger.setAttribute('aria-expanded',String(on))
  shell.classList.toggle('expanded',on)
  menu.inert=!on
  if(on){
   const choice=idx<0?entries.find(v=>v.dataset.code===select.value):entries[idx]
   choice?.focus({preventScroll:true})
  }else if(focus)trigger.focus({preventScroll:true})
 }
 trigger.onclick=()=>toggle(!open)
 trigger.onkeydown=e=>{
  if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();toggle(true,false,e.key==='ArrowDown'?0:2)}
 }
 entries.forEach((v,i)=>{
  v.onclick=()=>{
   toggle(false,true)
   if(select.value===v.dataset.code)return
   select.value=v.dataset.code
   select.dispatchEvent(new Event('change',{bubbles:true}))
   sync()
  }
  v.onkeydown=e=>{
   let j={ArrowDown:(i+1)%3,ArrowUp:(i+2)%3,Home:0,End:2}[e.key]
   if(e.key.length===1&&e.key!==' '&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
    const l=e.key.toLowerCase()
    j=entries.findIndex(b=>b.dataset.code.startsWith(l)||names[b.lang].toLowerCase().startsWith(l))
   }
   if(j>=0){e.preventDefault();entries[j].focus({preventScroll:true})}
  }
 })
 document.addEventListener('keydown',e=>{if(open&&e.key==='Escape'){e.preventDefault();toggle(false,true)}})
 document.addEventListener('pointerdown',e=>{if(open&&!shell.contains(e.target))toggle(false)})
 shell.addEventListener('focusout',e=>{if(open&&e.relatedTarget&&!shell.contains(e.relatedTarget))toggle(false)})
 document.addEventListener('focusin',e=>{if(open&&!shell.contains(e.target))toggle(false)})
 window.addEventListener('scroll',()=>{if(open)toggle(false)},{passive:true})
 window.addEventListener('pagehide',()=>toggle(false))
 window.addEventListener('pageshow',sync)
 document.addEventListener('language',sync)
 sync()
}

// Rasterize each strip once. Only compositor transforms and opacity change
// during the sweep. The inside edges overlap to avoid fractional-pixel gaps.
const plate=document.createElement('div')
plate.id='sweep'
plate.setAttribute('aria-hidden','true')
const logo=document.createElement('div')
logo.className='sweepMark'
logo.innerHTML='<svg viewBox="0 0 48 32" width="100%" fill="currentColor"><path d="M0 31 10 1h10L10 31H0Z"/><circle cx="32" cy="16" r="11.5" stroke="currentColor" stroke-width="8.5" fill="none"/></svg>'
const lanes=[]
function prepare(){
 const count=Math.max(16,Math.min(36,Math.round(innerWidth/43)))
 if(lanes.length===count)return
 lanes.length=0
 plate.replaceChildren()
 for(let i=0;i<count;i++){
  const el=document.createElement('span')
  const k=i/(count-1)
  el.style.left=(100*i/count)+'%'
  el.style.width='calc('+100/count+'% + 1px)'
  el.style.setProperty('--light',(.034+.16*(.5+.5*Math.cos(k*10.4-1.6))**4).toFixed(3))
  el.style.setProperty('--pulse',(.76/(1+((k-.515)*18)**2)).toFixed(3))
  el.style.setProperty('--phase',(30+32*Math.sin(k*7.7))+'%')
  plate.append(el)
  lanes.push({el,delay:.39+.38*Math.sin(k*5.7+.83)+.23*k})
 }
 plate.append(logo)
}
function place(){
 const host=$('dialog[open]')||document.body
 if(host!==plate.parentNode)host.append(plate)
}
let busy=false
function pass(isOut,back,fast){
 const direction=back?-1:1
 const covered='translate3d(0,0,0)'
 const shift='translate3d(0,'+(isOut?-102:102)*direction+'%,0)'
 const duration=(fast?191:232)*(isOut?1.18:1)
 const stagger=fast?66:92
 const frames=isOut?[covered,shift]:[shift,covered]
 const animations=[]
 for(const {el,delay} of lanes){
  const progress=back?1-delay:delay
  const motion=el.animate({transform:frames},{
   duration,delay:progress*stagger,fill:'both',
   easing:isOut?'cubic-bezier(.58,.01,.23,1)':'cubic-bezier(.6,0,.24,1)'
  })
  animations.push(motion)
 }
 const hidden={opacity:0,transform:'translateY('+(isOut?-17:17)*direction+'px) scale(.86)'}
 const visible={opacity:1,transform:'none'}
 animations.push(logo.animate(isOut?[visible,hidden]:[hidden,visible],{
  duration:duration*.68,delay:isOut?0:duration*.46,fill:'both',easing:'ease-in-out'
 }))
 return Promise.all(animations.map(m=>m.finished)).finally(()=>animations.forEach(m=>m.cancel()))
}
export async function sweep(swap,{back=false,color,fast=false}={}){
 if(busy)return
 if(calm()||!plate.animate){swap();return}
 busy=true
 let swapped=false
 try{
  prepare()
  root.dataset.transitioning=''
  plate.style.setProperty('--glint',color||'var(--accent)')
  place()
  await pass(false,back,fast)
  swapped=true
  swap()
  place()
  // Keep the shutters together until the destination has painted behind them.
  document.dispatchEvent(new Event('scenechange'))
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  await pass(true,back,fast)
 }catch(error){
  if(!swapped)swap()
  else console.error(error)
 }finally{
  plate.remove()
  root.removeAttribute('data-transitioning')
  busy=false
  document.dispatchEvent(new Event('transitionendpulse'))
 }
}
