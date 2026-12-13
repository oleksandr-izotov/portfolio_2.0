import { exhibit } from './legal-art.js'
import { sweep } from './navigation.js'
import { bare, localized, homeTitle } from './locale.js'
const root=document.documentElement
const $=q=>document.querySelector(q)
const words={
 de:['Sprache','Inhaltsverzeichnis','Gespeicherte Sprache gelöscht.','Zum Löschen bitte die Website-Daten im Browser öffnen.'],
 en:['Language','Contents','Saved language cleared.','Use your browser’s site data settings to clear this entry.'],
 ru:['Язык','Содержание','Настройка языка удалена.','Удали запись в настройках данных сайта в браузере.']
}
const stored=()=>{try{return localStorage.getItem('pulse-lang')}catch{return null}}

// Each panel is mounted only while visible. This keeps IDs, deep links and
// the browser's Find command unambiguous. Reuse its graphics on return.
function panel(element){
 const forget=element.querySelector('#forget'),feedback=element.querySelector('#feedback')
 const links=[...element.querySelectorAll('.contents a')],sections=[...element.querySelectorAll('.prose section')]
 const progress=element.querySelector('#progress')
 const title=element.querySelector('h1').textContent.trim()+' — Oleksandr Izotov'
 let previous=-1
 function track(){
  const length=document.documentElement.scrollHeight-innerHeight
  const y=Math.max(0,scrollY)
  progress.style.transform='scaleX('+Math.min(1,y/Math.max(1,length))+')'
  const edge=$('header').offsetHeight+Math.min(innerHeight*.24,155)
  let index=sections.reduce((i,section,k)=>section.getBoundingClientRect().top<=edge?k:i,0)
  if(y>=length-3)index=sections.length-1
  if(previous!==index){
   links.forEach((a,i)=>i===index?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
   previous=index
  }
 }
 function refresh(){
  const lang=root.lang
  element.querySelector('.contents').setAttribute('aria-label',words[lang][1])
  const link=element.querySelector('[data-doc-link]')
  link.href=destination(link.pathname).href
  if(forget){forget.hidden=!stored();feedback.textContent=''}
  track()
 }
 if(forget)forget.onclick=()=>{
  try{localStorage.removeItem('pulse-lang');forget.hidden=true;feedback.textContent=words[root.lang][2]}
  catch{feedback.textContent=words[root.lang][3]}
 }
 const draw=exhibit(element.querySelector('#figure'),element.dataset.panel)
 return {element,track,refresh,title,draw}
}
const destination=path=>localized(path)
export function documents(){
 const brand=$('.brand'),header=$('header'),slot=document.createComment('active document')
 $('#home').after(slot)
 const panels=new Map()
 for(const node of document.querySelectorAll('[data-panel]')){
  let el=node
  if(node instanceof HTMLTemplateElement){
   el=document.createElement('div')
   el.dataset.panel=node.dataset.panel
   el.append(node.content)
   node.remove()
  }
  panels.set(el.dataset.panel,{element:el})
 }
 const idle=window.requestIdleCallback?fn=>window.requestIdleCallback(fn):fn=>setTimeout(fn,100)
 function prepare(id){
  const entry=panels.get(id)
  if(!entry.refresh)panels.set(id,panel(entry.element))
  return panels.get(id)
 }
 // Build the two small metal objects ahead of the footer, without animating
 // or attaching a hidden document to the page.
 const nearEnd=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return
  nearEnd.disconnect()
  idle(()=>{prepare('impressum');idle(()=>prepare('datenschutz'))})
 },{rootMargin:'500px'})
 nearEnd.observe($('#contact'))
 let current=null,scheduled=false
 function schedule(){
  if(!current||scheduled)return
  scheduled=true
  requestAnimationFrame(()=>{scheduled=false;current?.track()})
 }
 function mount(id){
  current?.element.remove()
  current=panels.get(id)||null
  brand.toggleAttribute('data-home',!!current)
  brand.href=current?destination('/'):'#home'
  header.classList.remove('dark','shaded')
  if(current){
   root.dataset.doc=id
   slot.after(current.element)
   current=prepare(id)
   $('header .return').href=destination('/#contact')
   current.refresh()
  }else delete root.dataset.doc
  document.title=current?.title||homeTitle()
  document.dispatchEvent(new Event('viewchange'))
 }
 function visit(id,url){
  history.pushState(null,'',url)
  mount(id)
  const target=url.hash&&document.getElementById(url.hash.slice(1))
  const y=target?window.scrollY+target.getBoundingClientRect().top:0
  window.scrollTo({top:y,left:0,behavior:'instant'})
  const heading=current?.element.querySelector('h1')||(target||$('#home')).querySelector('h1,h2')
  if(heading){
   heading.tabIndex=-1
   heading.focus({preventScroll:true})
  }
  current?.track()
  current?.draw()
 }
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return
  const link=e.target.closest('a[data-legal],a[data-doc-link],a[data-home]')
  if(!link||link.hasAttribute('download')||link.target||link.origin!==location.origin)return
  const id=bare(link.pathname).split('/')[1]
  if(id&&!panels.has(id))return
  const back=!id||root.dataset.doc==='datenschutz'&&id==='impressum'
  const url=destination(link.pathname+link.hash)
  e.preventDefault()
  sweep(()=>visit(id,url),{back})
 })
 window.addEventListener('popstate',()=>{
  const id=bare(location.pathname).split('/')[1]
  if(id==='work')return
  if(id!==(root.dataset.doc||''))mount(id)
  schedule()
 })
 document.addEventListener('language',()=>{
  if(!current)return
  current.refresh()
 })
 window.addEventListener('scroll',schedule,{passive:true})
 window.addEventListener('resize',schedule)
 window.addEventListener('pageshow',()=>current?.refresh())
 document.fonts.ready.then(schedule)
 if(root.dataset.doc){
  mount(root.dataset.doc)
  idle(()=>prepare(root.dataset.doc==='impressum'?'datenschutz':'impressum'))
 }
}
