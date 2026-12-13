import {writeFileSync,mkdirSync,readFileSync} from 'node:fs'
import {pages,owner,location,email,phone} from './content.mjs'
import {copy} from '../dist/copy.js'
import {groups} from '../dist/skill-set.js'
const dist=new URL('../dist/',import.meta.url)
const home=readFileSync(new URL('portfolio.html',import.meta.url),'utf8')
const site='https://izotov.dev'
const langs=['de','en','ru']
// Every page is written once per language: English at the root, German under
// /de/, Russian under /ru/. The address decides the language, so search engines
// and shared links always see the text the URL promises.
const locales=['en','de','ru']
const prefix=lang=>lang==='en'?'':'/'+lang
const ogLocale={en:'en_US',de:'de_DE',ru:'ru_RU'}
const label=keys=>keys.map((v,i)=>`<span data-lang="${langs[i]}" lang="${langs[i]}">${v}</span>`).join('')
const num=n=>(n+1).toString().padStart(2,'0')
const mail=`<a href="mailto:${email}">${email}</a>`
const arrow='<svg class="arrow" viewBox="0 0 32 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 12h29M19 1l11 11-11 11"/></svg>'
const external=(href,txt)=>`<a href="${href}" rel="noreferrer noopener" target="_blank">${txt}${arrow}</a>`
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')

// Titles and descriptions per page, in the order EN, DE, RU.
const meta={
 '':{
  title:['Oleksandr Izotov — Software engineer, Stuttgart','Oleksandr Izotov — Softwareentwickler, Stuttgart','Oleksandr Izotov — инженер-программист, Штутгарт'],
  description:['Oleksandr Izotov, software engineer in Stuttgart. Three projects to try in the browser: operating room scheduling, a learning platform for a school and a private VPN.',
   'Oleksandr Izotov, Softwareentwickler in Stuttgart. Drei Projekte zum Ausprobieren im Browser: OP-Planung, eine Lernplattform für eine Schule und ein privates VPN.',
   'Олександр Изотов, инженер-программист из Штутгарта. Три проекта, которые можно попробовать прямо в браузере: расписание операционных, платформа для школы и частный VPN.']
 },
 impressum:{
  title:['Impressum — Oleksandr Izotov','Impressum — Oleksandr Izotov','Impressum — Oleksandr Izotov'],
  description:['Legal notice and contact details for izotov.dev.','Impressum und Kontakt von izotov.dev.','Сведения о владельце и контакты izotov.dev.']
 },
 datenschutz:{
  title:['Datenschutz — Oleksandr Izotov','Datenschutz — Oleksandr Izotov','Datenschutz — Oleksandr Izotov'],
  description:['Privacy notice for izotov.dev: hosting, server logs, the saved language and contact by email.',
   'Datenschutzerklärung für izotov.dev: Hosting, Server-Logs, gespeicherte Sprache und Kontakt per E-Mail.',
   'Политика конфиденциальности izotov.dev: хостинг, журналы сервера, сохранённый язык и связь по почте.']
 },
 'work/kliniq':{
  title:['Kliniq — Oleksandr Izotov','Kliniq — Oleksandr Izotov','Kliniq — Oleksandr Izotov'],
  description:['Kliniq: operating room scheduling in Kotlin, SvelteKit and PostgreSQL. Two teams book the same room at once. Try which one gets it.',
   'Kliniq: OP-Planung mit Kotlin, SvelteKit und PostgreSQL. Zwei Teams buchen denselben Saal gleichzeitig. Probier aus, wer ihn bekommt.',
   'Kliniq: расписание операционных на Kotlin, SvelteKit и PostgreSQL. Две команды одновременно бронируют один зал. Проверь, кто его получит.']
 },
 'work/cp-binom':{
  title:['cp-binom — Oleksandr Izotov','cp-binom — Oleksandr Izotov','cp-binom — Oleksandr Izotov'],
  description:['cp-binom: website and learning platform for a tutoring school, built with Java, Spring Boot and React. Courses, groups with open seats, lessons and materials in one place.',
   'cp-binom: Website und Lernplattform für eine Nachhilfeschule mit Java, Spring Boot und React. Kurse, Gruppen mit freien Plätzen, Unterricht und Materialien an einem Ort.',
   'cp-binom: сайт и личный кабинет учебного центра на Java, Spring Boot и React. Курсы, группы со свободными местами, занятия и материалы в одном месте.']
 },
 'work/fortochka':{
  title:['Fortochka — Oleksandr Izotov','Fortochka — Oleksandr Izotov','Fortochka — Oleksandr Izotov'],
  description:['Fortochka: an archived private VPN built with Python, FastAPI and AmneziaWG. The controller restarts without dropping a single connection.',
   'Fortochka: ein archiviertes privates VPN mit Python, FastAPI und AmneziaWG. Die Steuerung startet neu, ohne Verbindungen zu trennen.',
   'Fortochka: частный VPN в архиве, Python, FastAPI и AmneziaWG. Контроллер перезапускается, не разрывая соединения.']
 }
}
const routes=Object.keys(meta)
const url=(route,lang)=>site+prefix(lang)+'/'+(route?route+'/':'')

function head(route,lang){
 const i=locales.indexOf(lang),{title,description}=meta[route]
 const alternates=locales.map(l=>`<link rel="alternate" hreflang="${l}" href="${url(route,l)}">`).join('\n')
 const person=route?'':`\n<script type="application/ld+json">${JSON.stringify({
  '@context':'https://schema.org','@type':'Person',name:owner,url:site+'/',jobTitle:copy.job[i],email:'mailto:'+email,
  address:{'@type':'PostalAddress',addressLocality:'Stuttgart',addressCountry:'DE'},
  sameAs:['https://github.com/oleksandr-izotov','https://www.linkedin.com/in/oleksandr-izotov/']
 })}</script>`
 return `<title>${title[i]}</title>
<meta name="description" content="${escape(description[i])}">
<link rel="canonical" href="${url(route,lang)}">
${alternates}
<link rel="alternate" hreflang="x-default" href="${url(route,'en')}">
<meta property="og:type" content="${route.startsWith('work/')?'article':'website'}">
<meta property="og:site_name" content="izotov.dev">
<meta property="og:title" content="${escape(title[i])}">
<meta property="og:description" content="${escape(description[i])}">
<meta property="og:url" content="${url(route,lang)}">
<meta property="og:image" content="${site}/media/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${ogLocale[lang]}">
<meta name="twitter:card" content="summary_large_image">${person}`
}

// Translate the static markup, so the page reads correctly before any script runs.
function translate(html,lang){
 const i=locales.indexOf(lang)
 return html.replace(/(data-i="(\w+)"[^>]*>)([^<]*)</g,(all,open,key)=>copy[key]?open+copy[key][i]+'<':all)
}
// Internal links point into the same language.
const localizeLinks=(html,lang)=>lang==='en'?html:html.replace(/(<a\b[^>]*\shref=")\/(?!\/)/g,`$1${prefix(lang)}/`)

const panels={}
const inserts={
 contact:`<address><div>${owner}<br><span>${label(location)}</span></div>
  <div class="reach"><a href="mailto:${email}">${email}${arrow}</a><a href="tel:${phone.replaceAll(' ','')}">${phone}${arrow}</a></div></address>`,
 providers:`<div class="outlinks">${external('https://hostkey.com/about-us/legal/privacy-statement/','HOSTKEY')}${external('https://www.cloudflare.com/privacypolicy/','Cloudflare')}</div>`,
 clear:`<div class="forget"><button id="forget" type="button" hidden>${label(['Spracheinstellung löschen','Clear saved language','Удалить настройку языка'])}</button><span id="feedback" aria-live="polite"></span></div>`,
 authority:`<div class="outlinks">${external('https://www.baden-wuerttemberg.datenschutz.de/beschwerde/',label(['Beschwerde beim LfDI BW','Contact the LfDI BW','Обращение в LfDI BW']))}</div>`
}
for(const [route,doc] of Object.entries(pages)){
 const slug=route==='impressum'?'datenschutz':'impressum'
 const other=pages[slug]
 const contents=doc.chapters.map(([id,title],i)=>`<a href="#${id}"><small>${num(i)}</small>${label(title)}</a>`).join('\n')
 const sections=doc.chapters.map(([id,title,...body],i)=>`
    <section id="${id}" aria-labelledby="heading-${id}">
     <h2 id="heading-${id}"><small>${num(i)}</small>${label(title)}</h2>
     ${body.map(row=>typeof row==='string'?inserts[row]:`<p>${label(row).replaceAll('{email}',mail)}</p>`).join('\n     ')}
    </section>`).join('\n')
 panels[route]=`<div id="progress" aria-hidden="true"></div>
<main>
 <div class="mast">
  <div class="headline"><h1 lang="de">${doc.title}<i></i></h1>
   <p>${label(doc.lead)}</p>
  </div>
  <div class="object" aria-hidden="true"><canvas id="figure"></canvas></div>
 </div>
 <div class="reading">
  <aside>
   <nav class="contents">${contents}</nav>
  </aside>
  <div class="prose">${sections}</div>
 </div>
 <div class="end">
  <a data-doc-link href="/${slug}/" lang="de">${other.title}${arrow}</a>
  <a class="up" href="#top">${label(['Nach oben','Back to top','Наверх'])}${arrow}</a>
 </div>
</main>
<footer><span>© ${owner} 2026</span><a data-home href="/" class="return">${arrow}izotov.dev</a></footer>`
}

const script=/<script>\s*\(\(\)=>\{[\s\S]*?<\/script>/
if(!script.test(home))throw Error('portfolio.html: the language script in <head> has changed, update legal/build.mjs')

// Without JavaScript the Skills section falls back to a plain list per group.
const pick=(v,lang)=>Array.isArray(v)?v[locales.indexOf(lang)]??v[0]:v
const skillList=lang=>groups.map(group=>'<h3>'+pick(group.name,lang)+'</h3><p>'+group.items.map(([,name])=>pick(name,lang)).join(' · ')+'</p>').join('')
function render(active,lang){
 // A direct request serves the chosen document even without JavaScript.
 // Keep its siblings inert until needed, so navigation never waits for a fetch.
 const documents=Object.entries(panels).map(([id,body])=>{
  const tag=active===id?'div':'template'
  return `<${tag} data-panel="${id}">${body}</${tag}>`
 }).join('\n')
 let html=home.replace('<!-- portfolio-link -->',`<a href="/#contact" data-home class="return">${arrow}Portfolio</a>`)
  .replace('<!-- documents -->',documents)
  .replace('<!-- skill list -->',skillList(lang))
  .replace('<meta name="robots" content="noindex">\n','')
  .replace(script,'<script src="/boot.js"></script>')
  .replace(/<title>.*?<\/title>/,head(active,lang))
 const study=active.startsWith('work/')&&active.slice(5)
 const attributes=(pages[active]?` data-doc="${active}"`:'')+(study?' data-study-entry=""':'')
 html=html.replace('<html lang="en">',`<html lang="${lang}"${attributes}>`)
 if(pages[active]){
  html=html.replace('href="#home" class="brand"', 'href="/" data-home class="brand"')
   .replace('<link rel="preload" href="/media/pulse.webp" as="image">','')
   .replace('fetchpriority="high"','loading="lazy"')
 }
 if(study){
  // Each case preloads its own cover on a cold visit. In the portfolio, the
  // same view opens in place and keeps the scroll position.
  html=html.replace('<link rel="preload" href="/media/pulse.webp" as="image">',`<link rel="preload" href="/media/studies/${study}.webp" as="image">`)
   .replace('fetchpriority="high"','loading="lazy"')
 }
 return localizeLinks(translate(html,lang),lang)
}

for(const lang of locales){
 for(const route of routes){
  const dir=new URL('.'+prefix(lang)+'/'+(route?route+'/':''),dist)
  mkdirSync(dir,{recursive:true})
  writeFileSync(new URL('index.html',dir),render(route,lang))
 }
}

// Search engines get every address with its two translations.
const today=new Date().toISOString().slice(0,10)
writeFileSync(new URL('sitemap.xml',dist),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${locales.flatMap(lang=>routes.map(route=>` <url>
  <loc>${url(route,lang)}</loc>
  <lastmod>${today}</lastmod>
${locales.map(l=>`  <xhtml:link rel="alternate" hreflang="${l}" href="${url(route,l)}"/>`).join('\n')}
  <xhtml:link rel="alternate" hreflang="x-default" href="${url(route,'en')}"/>
 </url>`)).join('\n')}
</urlset>
`)
writeFileSync(new URL('robots.txt',dist),`User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`)
