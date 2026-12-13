// Local development only. No package installation or external services.
import { createServer } from 'node:http'
import { readFileSync, statSync, realpathSync, createReadStream, existsSync } from 'node:fs'
import { resolve, extname, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync, spawn } from 'node:child_process'
import { pipeline } from 'node:stream'

const root=fileURLToPath(new URL('.',import.meta.url))
const dist=realpathSync(resolve(root,'dist'))
const templates=['portfolio.html','content.mjs','build.mjs'].map(file=>resolve(root,'legal',file))
templates.push(resolve(dist,'skill-set.js'),resolve(dist,'copy.js'))
const types={
 '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.woff':'font/woff','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.mp4':'video/mp4',
 '.txt':'text/plain; charset=utf-8'
}
let built=''
function rebuild(){
 const current=templates.map(f=>statSync(f).mtimeMs).join(',')
 if(current===built)return
 execFileSync(process.execPath,['legal/build.mjs'],{cwd:root,stdio:'inherit'})
 built=current
}
function locate(url){
 const path=decodeURIComponent(new URL(url,'http://127.0.0.1/').pathname)
 if(path.includes('\\')||path.includes('\0'))return
 let file=resolve(dist,'.'+path)
 if(!existsSync(file))return
 if(statSync(file).isDirectory())file=resolve(file,'index.html')
 if(!existsSync(file))return
 file=realpathSync(file)
 if(!file.startsWith(dist+sep)||!statSync(file).isFile())return
 return file
}
function range(header,size){
 const m=/^bytes=(\d*)-(\d*)$/.exec(header)
 if(!m||(!m[1]&&!m[2]))return
 const start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]))
 const end=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1
 if(start<=end&&start<size)return {start,end}
}
function serve(req,res){
 try{
  if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end()
  const file=locate(req.url)
  if(!file){
   const page=locate('/404.html')
   if(!page)return res.writeHead(404).end('File not found')
   return res.writeHead(404,{'Content-Type':types['.html'],'Cache-Control':'no-store'}).end(req.method==='HEAD'?undefined:readFileSync(page))
  }
  if(extname(file)==='.html')rebuild()
  const size=statSync(file).size
  const headers={'Content-Type':types[extname(file)]||'application/octet-stream',
    'Cache-Control':'no-store','Content-Length':size,'Accept-Ranges':'bytes'}
  const chunk=req.headers.range&&range(req.headers.range,size)
  if(req.headers.range&&!chunk)return res.writeHead(416,{'Content-Range':'bytes */'+size}).end()
  if(chunk){
   headers['Content-Length']=chunk.end-chunk.start+1
   headers['Content-Range']='bytes '+chunk.start+'-'+chunk.end+'/'+size
  }
  res.writeHead(chunk?206:200,headers)
  if(req.method==='HEAD')return res.end()
  pipeline(createReadStream(file,chunk||{}),res,()=>{})
 }catch(error){
  console.error(error.message)
  if(!res.headersSent)res.writeHead(500)
  res.end('Check the local terminal and refresh the page.')
 }
}
function check(){
 rebuild()
 for(const path of ['/','/de/','/ru/','/impressum/','/datenschutz/','/de/impressum/','/ru/datenschutz/','/de/work/kliniq/','/ru/work/fortochka/','/boot.js','/locale.js','/404.html','/sitemap.xml','/robots.txt','/main.js','/skills.css','/skills.js','/skill-set.js','/key-machine.js','/studies.css','/studies.js','/work/kliniq/','/work/cp-binom/','/work/fortochka/','/world.js','/terrain.js','/sky.js','/media/pulse.mp4','/media/land.png','/type/Inter_400Regular.woff']){
  if(!locate(path))throw Error('Missing '+path)
 }
 for(const slug of ['kliniq','cp-binom','fortochka']){
  for(const suffix of ['','-lines']){
   if(!locate('/media/studies/'+slug+suffix+'.webp'))throw Error('Missing cover for '+slug)
  }
 }
 if(!readFileSync(locate('/'),'utf8').includes('id="fortochka"'))throw Error('Missing Fortochka')
 if(!readFileSync(locate('/'),'utf8').includes('id="skills"'))throw Error('Missing Skills')
 if(range('bytes=10-40',25)?.end!==24||range('bytes=-32',100)?.start!==68)throw Error('Range check failed')
 console.log('Izotov Pulse: build and local paths OK')
}
if(process.argv.includes('--check')){
 check()
}else{
 rebuild()
 const app=createServer(serve)
 let port=4173
 const listen=()=>app.listen(port,'127.0.0.1')
 app.on('error',error=>{
  if(error.code==='EADDRINUSE'&&port<4193){port++;listen();return}
  throw error
 })
 app.once('listening',()=>{
  const url='http://127.0.0.1:'+port+'/'
  console.log('\n  Izotov Pulse     '+url+'\n  Fortochka        '+url+'#fortochka\n\n  Edit files and reload the page. Stop with Ctrl+C.\n')
  if(process.argv.includes('--open')){
   const program=process.platform==='win32'?'explorer.exe':process.platform==='darwin'?'open':'xdg-open'
   const browser=spawn(program,[url],{stdio:'ignore',detached:true})
   browser.on('error',()=>console.log('Open the URL above in your browser.'))
   browser.unref()
  }
 })
 listen()
}
