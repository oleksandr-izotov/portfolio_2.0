import {sweep} from './navigation.js'
import {bare,localized,homeTitle} from './locale.js'
const $=(s,p=document)=>p.querySelector(s)
const all=(s,p=document)=>Array.from(p.querySelectorAll(s))
const root=document.documentElement
const reader=$('#reader'),viewer=$('#viewer'),article=$('article',reader)
const slugs=['kliniq','cp-binom','fortochka'],names=['Kliniq','cp-binom','Fortochka']
const colors=['#71efbf','#4066ff','#b1a3ff']
const screens=[[[8,'product'],[2,'heads'],[9,'dayLabel'],[10,'week'],[5,'finder']],[[1,'product'],[3,'courses'],[4,'maths'],[6,'places']],[[1,'product'],[2,'heads'],[3,'links']]]
const captions=[
 [
  ['The landing page opens on a rendered surgical light. Scroll, and it dissolves into a point cloud that settles into an operating theatre.','Die Startseite beginnt mit einer gerenderten OP-Leuchte. Beim Scrollen zerfällt sie in eine Punktwolke, die sich zum OP-Saal formt.','Лендинг открывается рендером операционной лампы. При прокрутке она рассыпается на облако точек и собирается в операционную.'],
  ['The overview sums up the day: bookings, cases in progress and how full each theatre is between 07:00 and 19:00.','Die Übersicht fasst den Tag zusammen: Eingriffe, laufende Operationen und die Auslastung jedes Saals von 07:00 bis 19:00.','Сводка показывает день целиком: операции, идущие сейчас, и загрузку каждого зала с 07:00 до 19:00.'],
  ['The day view puts four theatres side by side. The red line marks the current time, and the case it crosses is in progress.','In der Tagesansicht stehen vier Säle nebeneinander. Die rote Linie zeigt die aktuelle Uhrzeit, der Eingriff darunter läuft gerade.','В режиме дня четыре зала стоят рядом. Красная линия отмечает текущее время, операция под ней идёт прямо сейчас.'],
  ['One theatre across seven days. A booking takes its surgeon’s colour on every screen, and finished cases turn grey.','Ein Saal über sieben Tage. Jede Buchung trägt auf allen Ansichten die Farbe ihres Operateurs, abgeschlossene Eingriffe werden grau.','Один зал на всю неделю. Запись окрашена в цвет хирурга на всех экранах, а завершённые операции становятся серыми.'],
  ['Find a slot shows every free window of the chosen length across all theatres and passes room and time to the booking form.','„Find a slot“ zeigt alle freien Zeitfenster der gewählten Länge in allen Sälen und übergibt Saal und Uhrzeit an das Buchungsformular.','«Find a slot» показывает все свободные окна нужной длины во всех залах и передаёт зал и время в форму записи.']
 ],[
  ['The first choice is between a diagnostic session and browsing the available courses.','Auf der Startseite kann man eine Einstufung vereinbaren oder zuerst das Kursangebot ansehen.','С главной можно сразу записаться на диагностику или сначала изучить курсы.'],
  ['Each subject shows the grades it covers, so students can rule out unsuitable courses before opening them.','Schon in der Übersicht sieht man, für welche Klassenstufen ein Kurs gedacht ist.','Классы указаны на карточках предметов. Сразу видно, какие курсы подходят ученику.'],
  ['The maths page keeps group size, lesson length and price together, next to the course description.','Gruppengröße, Unterrichtsdauer und Preis stehen direkt neben der Beschreibung des Mathekurses.','На странице математики размер группы, длительность уроков и стоимость собраны рядом с описанием.'],
  ['The timetable shows the remaining seats for each group. Full classes stay visible so families can compare times.','Der Stundenplan zeigt freie Plätze pro Gruppe. Auch volle Kurse bleiben zum Zeitvergleich sichtbar.','В расписании видно, сколько мест осталось. Полные группы остаются на экране, чтобы можно было сравнить время.']
 ],[
  ['The original site opened on a traveller looking towards the mountains. The leaves carry through to the next screen.','Die Startseite zeigte eine Reisende mit Blick auf die Berge. Die Blätter tauchen im nächsten Abschnitt wieder auf.','На первом экране путешественница смотрит на горы. Листья с этой иллюстрации переходят в следующий раздел.'],
  ['The landscape returns here, framed by a small window. That is what the name Fortochka means.','Die Landschaft erscheint in einem kleinen Fenster. Darauf spielt der russische Name Fortochka an.','Пейзаж теперь виден через небольшое окно. Так в интерфейсе появляется сама форточка.'],
  ['An arc connects the locations. The region selector and plan limits shown here belong to the archived site.','Ein Bogen verbindet die Standorte. Die Regionsauswahl und Tarifgrenzen stammen aus der archivierten Website.','Дуга связывает локации. Регионы и условия тарифа на этом экране относятся к архивной версии сайта.']
 ]
]
const sites=['https://kliniq.izotov.dev','https://cp-binom.ru','https://fortochka.me']
const stack=['Kotlin　/　SvelteKit　/　PostgreSQL','Java　/　Spring Boot　/　React','Python　/　FastAPI　/　AmneziaWG']
const tags=['kliniq','binom','fortochka']
const words={
 projects:['Projects','Projekte','Проекты'],
 detail0:['I put the final check in PostgreSQL. An exclusion constraint compares the room and time range in one operation, even when two people click at once.','Die entscheidende Prüfung liegt in PostgreSQL. Ein Exclusion Constraint prüft Saal und Zeitraum zusammen, selbst wenn zwei Personen gleichzeitig klicken.','Я перенёс последнюю проверку в PostgreSQL. Ограничение EXCLUDE проверяет зал и время вместе, даже если два человека нажали кнопку одновременно.'],
 more0:['When a booking moves, the backend sends the change to every open calendar via Server-Sent Events. Nobody has to refresh the page.','Wird ein Termin verschoben, sendet der Server die Änderung per Server-Sent Events an alle offenen Kalender. Niemand muss die Seite neu laden.','При переносе записи сервер отправляет изменение во все открытые календари через Server-Sent Events. Обновлять страницу вручную не нужно.'],
 detail1:['I made the course pages searchable by rendering them on the server. Students can check a group’s timetable and see if a seat is free before signing up.','Ich lasse die Kursseiten für Suchmaschinen auf dem Server rendern. Vor der Anmeldung sieht man im Stundenplan, wo noch ein Platz frei ist.','Чтобы курсы находились через поиск, я настроил рендеринг страниц на сервере. До записи ученик видит расписание и свободные места в каждой группе.'],
 detail2:['I kept the Telegram bot, access management and usage accounting in a central service. Each VPN node ran a small agent to handle its requests.','Ich habe den Telegram-Bot, die Zugänge und die Verbrauchserfassung in einem Dienst gebündelt. Auf jedem VPN-Knoten nahm ein kleiner Agent die Anfragen entgegen.','Я собрал Telegram-бота, выдачу доступа и учёт трафика в одном сервисе. На каждом VPN-узле запросы этого сервиса принимал небольшой агент.'],
 role0:['Operating room scheduling','OP-Planung','Расписание операционных'],
 role1:['Learning platform','Lernplattform','Учебная платформа'],
 role2:['Private VPN · Archived','Privates VPN · Archiviert','Частный VPN · В архиве'],
 lead0:['Two requests for the same operating room arrive at once. Which one gets through?','Zwei Teams buchen gleichzeitig denselben OP. Wer bekommt den Saal?','Две команды одновременно бронируют одну операционную. Кто получит зал?'],
 lead1:['How do you get 200+ students from a course catalogue into the right class?','Wie finden über 200 Schüler vom Kurskatalog in die richtige Lerngruppe?','Как помочь 200 с лишним ученикам найти подходящую группу и начать занятия?'],
 lead2:['I could restart the controller without interrupting a single active connection.','Ich konnte die Steuerung neu starten, ohne eine laufende Verbindung zu trennen.','Я мог перезапустить контроллер, сохранив все активные соединения.'],
 xray:['X-ray','Röntgenblick','Рентген'],
 cover0:['Layered titanium cross','Kreuz aus Titanschichten','Крест из титановых пластин'],
 cover1:['A Möbius strip of pages','Möbiusband aus Buchseiten','Лента Мёбиуса из книжных страниц'],
 cover2:['A tunnel of chrome rings','Tunnel aus Chromringen','Тоннель из хромированных колец'],
 dive:['How it works','So funktioniert’s','Как это работает'],
 model:['Interactive example','Interaktives Beispiel','Интерактивный пример'],

 walk:['Interface','Oberfläche','Интерфейс'],
 nextWork:['Next project','Nächstes Projekt','Следующий проект'],
 send:['Send both requests','Beide Anfragen senden','Отправить оба запроса'],
 slot:['Second booking','Zweite Buchung','Вторая бронь'],
 available:['Booked','Gebucht','Принято'],
 reject:['Conflict','Konflikt','Конфликт'],
 race:['Both teams request room 1. Change the start time of the second booking and send both requests together.','Beide Teams wollen Saal 1. Ändere die Startzeit der zweiten Buchung und sende beide Anfragen gleichzeitig.','Обеим командам нужен зал 1. Выбери начало второй операции и отправь оба запроса одновременно.'],
 same:['In this example A is saved first. B overlaps, so the database rejects it. Try 11:00.','In diesem Beispiel wird A zuerst gespeichert. B überschneidet sich und wird abgelehnt. Versuch es um 11 Uhr.','В этом примере первой проходит заявка A. Заявка B пересекается с ней. Попробуй 11:00.'],
 apart:['Both bookings fit. One ends exactly when the other begins.','Beide Buchungen passen. Die zweite beginnt genau dann, wenn die erste endet.','Обе записи приняты. Вторая операция начинается ровно тогда, когда заканчивается первая.'],

 group:['Group','Gruppe','Группа'],
 enrolled:['Enrolled','Angemeldet','Записан'],
 choose:['Pick a class to try the enrolment flow. The places shown here are examples.','Wähle eine Gruppe und teste die Anmeldung. Die Plätze sind Beispieldaten.','Выбери группу и попробуй записаться. Расписание и места в этом примере условные.'],
 lesson:['Mathematics','Mathematik','Математика'],
 date0:['Mon','Mo','Пн'],date1:['Wed','Mi','Ср'],date2:['Fri','Fr','Пт'],
 place:['One last seat','Letzter Platz','Последнее место'],
 two:['2 seats left','2 freie Plätze','Осталось 2 места'],
 sold:['Full','Ausgebucht','Мест нет'],
 join:['Take a seat','Platz buchen','Записаться'],
 full:['This group is full. There’s still a seat on Wednesday.','Diese Gruppe ist voll. Am Mittwoch ist noch ein Platz frei.','В этой группе мест нет. В среду ещё можно записаться.'],
 saved:['Your example seat is reserved. The student can now open the class materials.','Dein Beispielplatz ist reserviert. Jetzt sind die Kursmaterialien zugänglich.','Место в примере занято. После записи ученик получает доступ к материалам своей группы.'],
 node:['VPN node','VPN-Knoten','Узел VPN'],
 device:['Device','Gerät','Устройство'],
 cut:['Stop controller','Steuerung stoppen','Отключить контроллер'],
 reconnect:['Start controller','Steuerung starten','Включить контроллер'],
 up:['An established tunnel carries traffic. The controller handles access and accounting.','Der Tunnel überträgt Daten. Die Steuerung verwaltet Zugänge und erfasst den Verbrauch.','Трафик идёт через туннель. Контроллер выдаёт доступ и учитывает расход трафика.'],
 down:['Access changes and accounting are on hold. The packets still reach the VPN node.','Verwaltung und Erfassung pausieren. Die Pakete erreichen den VPN-Knoten weiterhin.','Выдача доступа и учёт трафика остановились. Пакеты по-прежнему доходят до узла.'],
 tunnel:['Active tunnel','Aktiver Tunnel','Туннель активен'],
 zoomIn:['Zoom in','Vergrößern','Приблизить'],zoomOut:['Fit to screen','Einpassen','По размеру экрана'],
 context0:['The public demo uses sample data. Try booking two operations in the same room.','Die Demo verwendet Beispieldaten. Buche zwei Operationen im selben Saal.','В демо используются тестовые данные. Попробуй забронировать один зал для двух операций.'],
 context1:['In April 2026 I launched the platform for a tutoring centre. The public catalogue and private classroom share the same course data.','Im April 2026 habe ich die Plattform für ein Nachhilfezentrum gestartet. Katalog und geschützter Lernbereich greifen auf dieselben Kursdaten zu.','В апреле 2026 года я запустил платформу для учебного центра. Каталог курсов, материалы и занятия собраны в одном месте.'],
 context2:['I ran Fortochka for a small group until September 2026. These screens are from the archived site.','Bis September 2026 betrieb ich Fortochka für eine kleine Gruppe. Die Ansichten stammen von der archivierten Website.','До сентября 2026 года я обслуживал VPN для небольшой группы. Здесь сохранились экраны сайта до закрытия сервиса.']
}
const prefersStill=matchMedia('(prefers-reduced-motion: reduce)')
const calm=()=>prefersStill.matches||root.hasAttribute('data-paused')
const art=(id,lines=false)=>'/media/studies/'+slugs[id]+(lines?'-lines':'')+'.webp'
const screen=(id,j)=>'/media/'+slugs[id]+'-'+screens[id][j][0]+'.webp'
const route=()=>slugs.findIndex(s=>bare(location.pathname).replace(/\/$/,'')==='/work/'+s)
const lang=()=>['en','de','ru'].indexOf(root.lang)
const address=id=>localized('/work/'+slugs[id]+'/').href
const seen=new Set()
function warm(id){
 if(seen.has(id))return
 seen.add(id)
 const pic=new Image()
 pic.fetchPriority='low'
 pic.src=art(id)
 pic.decode().catch(()=>seen.delete(id))
}
// Distinguish a horizontal swipe from a tap without blocking vertical scrolling.
function swipe(surface,move){
 let start=null,skip=false
 surface.onpointerdown=e=>{
  skip=false
  start=e.isPrimary&&e.pointerType!=='mouse'?{x:e.clientX,y:e.clientY}:null
 }
 surface.onpointercancel=()=>{start=null}
 surface.onpointerup=e=>{
  if(!start||!e.isPrimary)return
  const x=e.clientX-start.x,y=e.clientY-start.y
  start=null
  if(Math.abs(x)<40||Math.abs(x)<Math.abs(y)*1.3||viewer.open&&viewer.classList.contains('zoomed'))return
  skip=true;move(x<0?1:-1)
 }
 surface.addEventListener('click',e=>{
  if(skip&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
  skip=false
 },{capture:true,signal:galleryEvents.signal})
}
let galleryEvents
const newDemo=()=>({slot:0,run:false,group:1,enrolled:false,up:true})
function choices(values,chosen,attr){
 return values.map((value,k)=>`<button data-${attr}="${k}" aria-pressed="${chosen===k}">${value}</button>`).join('')
}
function activity(i,m,t){
 const action=(label,disabled=false)=>`<button class="trialRun" ${disabled?'disabled':''}>${label}</button>`
 const status=msg=>`<div class="trialMessage" role="status">${t(msg)}</div>`
 if(i===0){
  const times=['09:00','10:00','11:00'],hit=m.run&&m.slot<2
  const row=(id,start,end,conflict)=>`<div class="trialRow ${conflict?'collision':''}"><span>${id}</span>
   <div><span class="timeBlock" style="--start:${start-9}">${start===9?'0':''}${start}:00 – ${end}:00</span></div>
   <span>${m.run?t(conflict?'reject':'available'):'—'}</span></div>`
  return `<div class="trialSchedule ${m.run?'didRun':''}">
    <div class="trialAxis">${[...times,'12:00','13:00'].map(x=>`<span>${x}</span>`).join('')}</div>
    ${row('A',9,11,false)}${row('B',9+m.slot,11+m.slot,hit)}
   </div><div class="trialControls"><div class="timeChoices" role="group" aria-label="${t('slot')}">${choices(times,m.slot,'slot')}</div>${action(t('send'))}</div>
   ${status(m.run?(hit?'same':'apart'):'race')}`
 }
 if(i===1){
  const days=['16:00','17:00','15:00'].map((hour,k)=>t('date'+k)+' '+hour)
  return `<div class="passHolder"><div class="lessonPass ${m.enrolled?'stamped':''}">
   <div class="passBody"><div class="passLine"><strong lang="ru">БИНОМ</strong><span>${t('group')} ${'ABC'[m.group]}</span></div>
    <div class="passCourse">${t('lesson')}</div><div class="passLine"><span>${days[m.group]}</span><span>${t(m.enrolled?'enrolled':['sold','place','two'][m.group])}</span></div></div>
   <div class="passStub"><div class="barCode"></div></div>
   ${m.enrolled?'<div class="stamp" aria-hidden="true">✓</div>':''}</div></div>
   <div class="trialControls"><div class="timeChoices" role="group" aria-label="${t('group')}">${choices(days,m.group,'group')}</div>${action(t(m.enrolled?'reset':'join'),m.group===0)}</div>
   ${status(m.enrolled?'saved':m.group===0?'full':'choose')}`
 }
 return `<div class="networkPlot ${m.up?'':'offline'}">
  <svg viewBox="0 0 500 235" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8">
   <path class="managementLine" d="M215 44H89Q45 44 45 88V151M285 44H411Q455 44 455 88V151" stroke-dasharray="6 6"/>
   <g class="plotSwitch"><rect x="216" y="24" rx="8" width="68" height="40" fill="currentColor"/><path d="M230 44H248M257 44H270" stroke="var(--sheet)" stroke-width="6" stroke-dasharray="3 4"/></g>
   <path d="M77 174H422M77 184H422"/>
   <rect x="15" y="156" width="60" height="38" rx="4"/><path d="M9 200H81M425 156h60v19h-60zM425 181h60v19h-60zM434 165H448M434 190H448"/>
   ${[0,1,2,3,4,5].map(k=>`<rect class="packet" x="${83+k*56}" y="171" width="11" height="16" stroke="none" fill="currentColor" style="--n:${k}"/>`).join('')}
  </svg>
  <span class="plotLabel">${t('switch')}</span>
  <div class="plotEnds"><span>${t('device')}</span><span>${t('tunnel')}</span><span>${t('node')}</span></div>
 </div><div class="trialControls">${action(t(m.up?'cut':'reconnect'))}</div>${status(m.up?'up':'down')}`
}
function studyBody(i,t){
 const next=(i+1)%3
 const link=(href,label)=>`<a class="textLink" href="${href}" rel="noopener noreferrer" target="_blank">${t(label)}</a>`
 return `<section class="studyHero">
   <div class="coverText"><div class="studyMeta">${t('role'+i)}</div>
   <h1 id="storytitle" tabindex="-1">${names[i]}<i></i></h1>
   <p>${t('lead'+i)}</p></div>
   <button class="relic" type="button" aria-label="${t('xray')} · ${t('cover'+i)}" aria-pressed="false">
    <span class="relicFloat"><span class="relicTilt">
     <img class="solid" fetchpriority="high" src="${art(i)}" width="1460" height="1460" alt="">
     <span class="cutaway"><img class="wire" src="${art(i,true)}" width="1440" height="1440" alt=""></span>
    </span></span>
   </button>
   <div class="coverBase">
    <button class="readOn"><span aria-hidden="true"></span>${t('dive')}</button>
    <div class="studyStack">${stack[i]}</div>
    <button class="scanKey" aria-pressed="false">${t('xray')}<span aria-hidden="true"></span></button>
   </div>
  </section>
  <section class="experiment">
   <div class="expIntro">
    <div class="studyMeta">${t('model')}</div>
    <h2>${t('idea'+i)}<i></i></h2>
    <p>${t('detail'+i)}</p>
   </div>
   <div class="trial"></div>
  </section>
  <section class="screens">
   <div class="screenIntro"><div>
    <div class="studyMeta">${t('walk')}</div>
    <h2>${t('outcome'+i)}<i></i></h2></div>
    <p>${t('more'+i)}</p>
   </div>
   <div class="galleryTabs" role="group" aria-label="${t('walk')}"></div>
   <button class="studyShot" aria-label="${t('bigger')}">
    <img alt="" width="2400" height="1500" decoding="async" loading="lazy"><span aria-hidden="true"></span>
   </button>
   <p class="screenCaption" aria-live="polite"></p>
   <div class="screenEnd">
    <p>${t('context'+i)}</p><div>
    ${link(sites[i],'see'+i)}${i===0?link('https://github.com/oleksandr-izotov/kliniq','source'):''}
    </div>
   </div>
  </section>
  <a class="studyNext" data-story="${next}" href="${address(next)}">
   <div><div class="studyMeta">${t('nextWork')}</div><h2>${names[next]}<i></i></h2></div>
   <img loading="lazy" decoding="async" alt="" width="1460" height="1460" src="${art(next)}">
  </a>`
}
function animateIn(node){
 if(!node||calm())return
 node.animate([{transform:'translateY(12px)',opacity:.5},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.16,.88,.18,1)'})
}
function initGallery(t,id,active){
 const choicesHTML=choices(screens[id].map(([,label])=>t(label)),active,'screen')
 const tabs=$('.galleryTabs',article),bigTabs=$('.viewChoices',viewer),stage=$('.studyShot',article)
 tabs.innerHTML=bigTabs.innerHTML=choicesHTML
 viewer.setAttribute('aria-label',names[id]+' · '+t('walk'))
 const big=$('img',viewer),pic=$('img',stage),zoom=$('.viewZoom',viewer)
 const select=(k)=>{
  if(id!==route())return
  const src=screen(id,k),alt=names[id]+' · '+t(screens[id][k][1])
  $('.screenCaption',article).textContent=captions[id][k][lang()]
  for(const tab of [...tabs.children,...bigTabs.children])tab.setAttribute('aria-pressed',String(+tab.dataset.screen===k))
  if(pic.getAttribute('src')!==src){
   pic.src=src;pic.alt=alt
   if(viewer.open){big.src=src;big.alt=alt;scale(false)}
   if(k!==active&&!calm())animateIn(viewer.open?big:pic)
  }
  active=k
 }
 function scale(on){
  viewer.classList.toggle('zoomed',on)
  zoom.setAttribute('aria-label',t(on?'zoomOut':'zoomIn'))
  zoom.textContent=on?'−':'+'
  $('.viewScroll',viewer).scrollTo(0,0)
 }
 for(const tab of [...tabs.children,...bigTabs.children]){
  tab.onclick=()=>select(+tab.dataset.screen)
  tab.onpointerenter=()=>{const preload=new Image();preload.src=screen(id,+tab.dataset.screen)}
 }
 const advance=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key)||viewer.classList.contains('zoomed')&&viewer.open)return
  e.preventDefault()
  const n=screens[id].length
  select((active+(e.key==='ArrowRight'?1:-1)+n)%n)
  if(e.target.matches('[data-screen]'))e.target.parentElement.children[active].focus({preventScroll:true})
 }
 viewer.onkeydown=stage.onkeydown=tabs.onkeydown=advance
 zoom.onclick=big.onclick=()=>scale(!viewer.classList.contains('zoomed'))
 $('.close',viewer).onclick=()=>viewer.close()
 stage.onclick=()=>{
  big.src=pic.src;big.alt=pic.alt
  viewer.showModal();scale(false)
 }
 galleryEvents?.abort()
 galleryEvents=new AbortController()
 const slide=step=>select((active+step+screens[id].length)%screens[id].length)
 swipe(stage,slide);swipe(big,slide)
 select(active)
 return ()=>active
}
function initCover(xray){
 const hero=$('.studyHero',reader),relic=$('.relic',hero),key=$('.scanKey',hero)
 const tilt=$('.relicTilt',hero)
 const setMode=on=>{
  hero.classList.toggle('xray',on)
  key.setAttribute('aria-pressed',String(on))
  relic.setAttribute('aria-pressed',String(on))
 }
 setMode(xray)
 key.onclick=relic.onclick=()=>setMode(!hero.classList.contains('xray'))
 let frame=0
 relic.onpointermove=e=>{
  if(e.pointerType==='touch'||calm()||frame)return
  frame=requestAnimationFrame(()=>{
   const r=relic.getBoundingClientRect()
   const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
   tilt.style.transform=`perspective(1200px) rotateY(${x*13}deg) rotateX(${-y*13}deg) translate3d(${x*16}px,${y*14}px,0)`
   frame=0
  })
 }
 relic.onpointerleave=()=>{cancelAnimationFrame(frame);frame=0;tilt.style.transform=''}
 $('.readOn',hero).onclick=()=>{
  const section=$('.experiment',reader)
  reader.scrollTo({top:section.offsetTop-$('.studyBar',reader).offsetHeight,behavior:calm()?'instant':'smooth'})
  section.tabIndex=-1;section.focus({preventScroll:true})
 }
}
export function studies(tr){
 const t=k=>words[k]?.[lang()]??tr(k)
 const nav=$('.projectList'),language=$('.languages'),holder=$('.studyLocale')
 const close=$('.close',reader)
 const homeLinks=all('#home [data-case]')
 let id=-1,demo,activeScreen,scenes
 const progress=$('.readProgress')
 const near=new IntersectionObserver(events=>{
  for(const entry of events)if(entry.isIntersecting){
   warm(+entry.target.dataset.case)
   near.unobserve(entry.target)
  }
 },{rootMargin:'320px'})
 function updateURLs(){homeLinks.forEach(link=>link.href=address(+link.dataset.case))}
 for(const link of homeLinks){
  near.observe(link)
  link.onpointerenter=link.onfocus=()=>warm(+link.dataset.case)
 }
 updateURLs()
 document.addEventListener('palette',updateURLs)
 document.addEventListener('language',updateURLs)
 function track(){
  progress.style.transform=`scaleX(${reader.scrollTop/Math.max(1,reader.scrollHeight-reader.clientHeight)})`
  reader.classList.toggle('hasScrolled',reader.scrollTop>18)
 }
 reader.addEventListener('scroll',track,{passive:true})
 window.addEventListener('resize',()=>{if(reader.open)track()})
 const toggleScenes=()=>{
  reader.classList.toggle('motionless',calm()||document.hidden||viewer.open)
 }
 prefersStill.addEventListener('change',toggleScenes)
 document.addEventListener('visibilitychange',toggleScenes)
 viewer.addEventListener('close',toggleScenes)
 new MutationObserver(toggleScenes).observe(viewer,{attributes:true,attributeFilter:['open']})
 function render(i,refresh=false){
  if(viewer.open)viewer.close()
  const screenNo=refresh?activeScreen():0
  const mode=refresh&&!!$('.xray',reader)
  const anchor=refresh?all('section,.studyNext',article).find(el=>el.getBoundingClientRect().bottom>reader.clientHeight*.35):null
  const top=anchor?.getBoundingClientRect().top
  if(!refresh)demo=newDemo()
  id=i
  document.title=names[i]+' — Oleksandr Izotov'
  reader.dataset.storyId=i
  reader.style.setProperty('--tone',colors[i])
  nav.setAttribute('aria-label',t('projects'))
  nav.innerHTML=names.map((name,k)=>`<a data-story="${k}" href="${address(k)}" ${k===i?'aria-current="page"':''}>${name}</a>`).join('')
  if(!holder.contains(language))holder.append(language)
  article.innerHTML=studyBody(i,t)
  initCover(mode)
  const trial=$('.trial',article)
  trial.innerHTML=activity(id,demo,t)
  trial.onclick=e=>{
   const button=e.target.closest('button')
   if(!button)return
   const key=button.hasAttribute('data-slot')?'slot':button.hasAttribute('data-group')?'group':'run'
   if(key==='slot'){demo.slot=+button.dataset.slot;demo.run=false}
   else if(key==='group'){demo.group=+button.dataset.group;demo.enrolled=false}
   else if(id===0)demo.run=true
   else if(id===1)demo.enrolled=!demo.enrolled
   else demo.up=!demo.up
   const newHTML=document.createElement('template')
   newHTML.innerHTML=activity(id,demo,t)
   // Reuse the status element and restore focus after changing the example.
   const message=$('.trialMessage',trial)
   const result=$('.trialMessage',newHTML.content)
   message.textContent=result.textContent
   result.replaceWith(message)
   trial.replaceChildren(newHTML.content)
   const current=key==='run'?$('.trialRun',trial):$(`[data-${key}][aria-pressed=true]`,trial)
   current.focus({preventScroll:true})
   if(id===1)animateIn($('.passHolder',trial))
  }
  activeScreen=initGallery(t,id,screenNo)
  scenes?.disconnect()
  scenes=new IntersectionObserver(items=>{
   for(const entry of items)entry.target.classList.toggle('offstage',!entry.isIntersecting)
  },{root:reader})
  if(!reader.open)reader.showModal()
  delete root.dataset.studyEntry
  for(const section of all('section',article))scenes.observe(section)
  if(!refresh){
   reader.scrollTo({top:0,behavior:'instant'})
   $('#storytitle',article).focus({preventScroll:true})
   document.dispatchEvent(new Event('viewchange'))
  }else if(anchor){
   const el=$('.'+anchor.classList[0],article)
   if(el)reader.scrollTop+=el.getBoundingClientRect().top-top
  }
  track();toggleScenes()
 }
 function dismiss(){
  if(viewer.open)viewer.close()
  scenes?.disconnect()
  galleryEvents?.abort()
  $('header .locale').after(language)
  reader.close()
  article.replaceChildren()
  id=-1
  if(!root.dataset.doc)document.title=homeTitle()
  document.dispatchEvent(new Event('viewchange'))
 }
 function leave(){
  if(!reader.open)return
  const {depth,origin}=history.state?.study||{}
  const i=origin??id
  sweep(()=>{
   dismiss()
   if(depth){
    history.go(-depth)
   }else{
    const url=localized('/#'+tags[i])
    history.replaceState(null,'',url)
    document.getElementById(tags[i]).scrollIntoView({behavior:'instant'})
    homeLinks[i].focus({preventScroll:true})
   }
  },{color:colors[id],back:true,fast:true})
 }
 function visit(e){
  const link=e.target.closest('a[data-case],a[data-story]')
  if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button!==0)return
  e.preventDefault()
  const i=+(link.dataset.case??link.dataset.story)
  if(i===id){reader.scrollTo({top:0,behavior:calm()?'instant':'smooth'});return}
  warm(i)
  sweep(()=>{
   const from=history.state?.study
   const study=id<0?{depth:1,origin:i}:from?.depth?{depth:from.depth+1,origin:from.origin}:{depth:0,origin:from?.origin??id}
   history.pushState({study},'',address(i))
   render(i)
  },{color:colors[i],fast:true})
 }
 document.addEventListener('click',visit)
 reader.addEventListener('pointerover',e=>{
  const link=e.target.closest('a[data-story]')
  if(link)warm(+link.dataset.story)
 })
 close.onclick=leave
 reader.addEventListener('cancel',e=>{e.preventDefault();leave()})
 window.addEventListener('popstate',()=>{
  const next=route()
  if(next>=0){
   history.replaceState(history.state,'',address(next))
   render(next)
  }else if(reader.open)dismiss()
 })
 document.addEventListener('language',()=>{
  updateURLs()
  if(!reader.open)return
  history.replaceState(history.state,'',address(id))
  render(id,true)
 })
 const start=route()
 if(start>=0)render(start)
}
