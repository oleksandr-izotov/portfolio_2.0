// Language lives in the URL: English at the root, German under /de/, Russian under /ru/.
// Every page exists on disk in all three languages, so search engines and shared
// links always get the language the address names. Switching in place rewrites
// the address to the matching page instead of hiding the choice in storage.
export const langs=['en','de','ru']
const root=document.documentElement
const prefix=/^\/(de|ru)(?=\/|$)/
export const pathLang=pathname=>pathname.match(prefix)?.[1]||'en'
export const bare=pathname=>pathname.replace(prefix,'')||'/'
export function localized(path,lang=root.lang){
 const url=new URL(path,location.origin)
 url.pathname=(lang==='en'?'':'/'+lang)+bare(url.pathname)
 url.searchParams.delete('lang')
 if(root.dataset.accent)url.searchParams.set('accent',root.dataset.accent)
 else url.searchParams.delete('accent')
 return url
}
export const homeTitles={
 en:'Oleksandr Izotov — Software engineer, Stuttgart',
 de:'Oleksandr Izotov — Softwareentwickler, Stuttgart',
 ru:'Oleksandr Izotov — инженер-программист, Штутгарт'
}
export const homeTitle=()=>homeTitles[root.lang]||homeTitles.en
document.addEventListener('language',()=>{
 const next=localized(location.pathname+location.search+location.hash)
 if(next.href!==location.href)history.replaceState(history.state,'',next)
 for(const link of document.querySelectorAll('a[data-local]'))link.href=localized(link.dataset.local).href
})
