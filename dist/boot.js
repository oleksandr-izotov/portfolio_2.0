// Runs in <head> before the first paint. An external file because the site's
// Content-Security-Policy allows scripts from this origin only.
(function(){
 var root=document.documentElement,path=location.pathname,query=new URLSearchParams(location.search)
 var match=path.match(/^\/(de|ru)(?=\/|$)/),current=match?match[1]:'en'
 var accent=query.get('accent')
 if(accent==='1'||accent==='2')root.dataset.accent=accent
 // Old links carried the language as ?lang=. Move them to the matching address.
 var asked=query.get('lang'),wanted=null
 if(asked==='en'||asked==='de'||asked==='ru'){if(asked!==current)wanted=asked}
 else if(!match){
  // A first visit to an English address: follow the saved choice, then the browser.
  var saved=null
  try{saved=localStorage.getItem('pulse-lang')}catch(e){}
  if(!saved){
   var browser=(navigator.language||'en').toLowerCase()
   if(browser.indexOf('de')===0)saved='de'
   else if(browser.indexOf('ru')===0||browser.indexOf('uk')===0)saved='ru'
  }
  if(saved==='de'||saved==='ru')wanted=saved
 }
 if(wanted){
  query.delete('lang')
  var rest=path.replace(/^\/(de|ru)(?=\/|$)/,'')||'/',search=query.toString()
  location.replace((wanted==='en'?'':'/'+wanted)+(wanted!=='en'&&rest==='/'?'/':rest)+(search?'?'+search:'')+location.hash)
  return
 }
 root.lang=current
})()
