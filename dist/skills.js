import {groups} from './skill-set.js'
import {keyMachine} from './key-machine.js'

const $=s=>document.querySelector(s)
 const text=v=>typeof v==='string'?v:v[['en','de','ru'].indexOf(document.documentElement.lang)]||v[0]
 const wake=()=>document.dispatchEvent(new Event('interaction'))
 const still=()=>document.documentElement.hasAttribute('data-paused')||matchMedia('(prefers-reduced-motion: reduce)').matches
 export function skills(){
  const index=$('.skillIndex'),select=$('#skillSelect'),picture=$('.keyObject'),canvas=$('#keyset')
  const label=$('.skillReadout h3'),note=$('.skillReadout p'),link=$('.skillReadout a')
  const component=keyMachine(canvas,choose,wake)
  let group=0,selected=0,hover
  const last=groups.map(()=>0)
  const narrow=matchMedia('(max-width:850px)')
  const rows=groups.map(({items},g)=>{
   const row=document.createElement('div')
   const option=new Option('',g)
   select.add(option)
   row.className='discipline'
   row.innerHTML=`<h3><button class="skillHeading" type="button" aria-controls="skills-${g}">
      <span class="groupIndex" aria-hidden="true">${String(g+1).padStart(2,'0')}</span><span class="groupLabel"></span><span class="groupSign" aria-hidden="true"></span>
     </button></h3><div class="skillItems" id="skills-${g}"><div></div></div>`
   const heading=row.querySelector('button'),panel=row.querySelector('.skillItems')
   heading.onclick=()=>{
    if(group===g){
     const open=row.classList.toggle('expanded')
     panel.inert=!open
     heading.setAttribute('aria-expanded',open)
    }else openGroup(g)
   }
   const buttons=items.map((_,k)=>{
    const button=document.createElement('button')
    button.type='button'
    button.className='skillName'
    button.onclick=()=>choose(k)
    // Only react to motion, not to an accordion sliding past the cursor.
    button.onpointermove=event=>{
     if(event.pointerType!=='mouse'||group!==g||selected===k||hover)return
     hover=setTimeout(()=>{
      hover=null
      if(group===g&&button.matches(':hover'))choose(k)
     },85)
    }
    button.onpointerleave=()=>{clearTimeout(hover);hover=null}
    panel.firstChild.append(button)
    return button
   })
   index.append(row)
   return {row,heading,panel,buttons,option}
  })
  function updateLink(){
   const project=groups[group].items[selected][3]
   link.hidden=project===undefined
   if(link.hidden){link.removeAttribute('href');link.textContent='';return}
   link.textContent=['Kliniq','cp-binom','Fortochka'][project]
   link.dataset.story=project
   link.href=$(`#home [data-case="${project}"]`).href
  }
  function show(){
   const [,name,summary]=groups[group].items[selected]
   label.textContent=text(name)
   note.textContent=text(summary)
   note.lang=group===5?['de','en','ru','uk'][selected]:document.documentElement.lang
   updateLink()
   picture.setAttribute('aria-label',text(['Next skill','Nächste Fähigkeit','Следующий навык'])+' · '+text(groups[group].items[(selected+1)%groups[group].items.length][1]))
   rows[group].buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===selected))
   component.focus(group,selected)
   if(!still())note.animate([{opacity:.18,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:225,easing:'ease-out'})
   wake()
  }
  function choose(k){
   if(selected===k)return
   selected=k
   last[group]=k
   show()
  }
  function openGroup(g){
   clearTimeout(hover);hover=null
   group=(g+groups.length)%groups.length
   selected=last[group]
   for(const [k,{row,heading,panel}] of rows.entries()){
    row.classList.toggle('expanded',k===group)
    row.classList.toggle('current',k===group)
    heading.setAttribute('aria-expanded',k===group)
    panel.inert=k!==group
   }
   select.value=group
   $('.skillPicker label span').textContent=text(groups[group].name)
   show()
  }
  function localize(){
   $('.stepGroup.forward').setAttribute('aria-label',text(['Next group','Nächste Kategorie','Следующая категория']))
   $('.stepGroup.backward').setAttribute('aria-label',text(['Previous group','Vorherige Kategorie','Предыдущая категория']))
   select.setAttribute('aria-label',text(['Skill group','Kategorie','Категория навыков']))
   rows.forEach(({row,buttons,option},g)=>{
    row.querySelector('.groupLabel').textContent=option.textContent=text(groups[g].name)
    buttons.forEach((b,k)=>b.textContent=text(groups[g].items[k][1]))
   })
   openGroup(group)
  }
  select.onchange=()=>openGroup(+select.value)
  $('.stepGroup.forward').onclick=()=>openGroup(group+1)
  $('.stepGroup.backward').onclick=()=>openGroup(group-1)
  picture.onkeydown=e=>{
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault()
    const n=groups[group].items.length
    choose((selected+(e.key==='ArrowRight'?1:-1)+n)%n)
   }
  }
  narrow.addEventListener('change',()=>openGroup(group))
  document.addEventListener('language',localize)
  document.addEventListener('palette',updateLink)
  localize()
  return component
 }
