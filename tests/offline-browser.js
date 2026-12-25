// Use a real HTTP origin and Pages subdirectory. Playwright routing would
// bypass the service worker. No external account or backend is required.
import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {tmpdir} from 'node:os'
import {extname,join,resolve,sep} from 'node:path'
import {cpSync,mkdtempSync,readdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {buildOffline} from '../offline-build.js'

const dir=mkdtempSync(join(tmpdir(),'skillgrid-offline-'))
const mime={'.webp':'image/webp','.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'}
const requests=[]
let broken=false,browser
function serve(url){
  const {pathname,search}=new URL(url,'http://localhost')
  const file=resolve(dir,pathname.slice('/skillgrid/'.length)||'index.html')
  requests.push(pathname+search)
  try{
    if(!pathname.startsWith('/skillgrid/')||!file.startsWith(dir+sep))throw Error()
    if(broken&&pathname.endsWith('/update.js'))throw Error()
    const data=readFileSync(file)
    return {status:200,headers:{'Content-Type':mime[extname(file)]||'text/plain','Cache-Control':'no-cache'},body:data}
  }catch{return {status:404}}
}
const server=createServer((req,res)=>{
  const {status,headers,body}=serve(req.url)
  res.writeHead(status,headers);res.end(body)
})
try{
  for(const f of ['islands','data'])cpSync(join('dist',f),join(dir,f),{recursive:true})
  cpSync('dist',dir,{recursive:true,filter:src=>src==='dist'||!!mime[extname(src)]})
  writeFileSync(join(dir,'config.js'),"export const SUPABASE_URL='',SUPABASE_ANON_KEY=''")
  // Rebuild with test credentials and exactly the production offline graph.
  const manifest=JSON.parse(readFileSync('dist/sw.js','utf8').split('\n',1)[0].slice('const assets='.length))
  const omitted=new Set(readdirSync(dir).filter(name=>!Object.hasOwn(manifest,name)))
  assert.ok(manifest['skillgrid.css']&&manifest['island-worker.js'])
  assert.ok(!manifest['style.css']&&!manifest['archipelago.js'])
  buildOffline(dir,omitted)
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const root='http://127.0.0.1:'+server.address().port+'/skillgrid/'
  browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
  const context=await browser.newContext({reducedMotion:'reduce'})
  // In network-isolated CI serve the same bytes to the real service worker.
  // Offline requests cannot fall through to the fixture.
  let disconnected=false
  if(process.env.SKILLGRID_STATIC)await context.route(root+'**',route=>
    disconnected?route.abort('internetdisconnected'):route.fulfill(serve(route.request().url())))
  const p=await context.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(20000)
  await p.addInitScript(()=>Object.defineProperty(navigator,'geolocation',{value:undefined}))
  await p.goto(root)
  await p.waitForFunction(()=>navigator.serviceWorker.controller)
  const cacheNames=()=>p.evaluate(()=>caches.keys())
  const first=await cacheNames()
  assert.equal(first.length,1)
  assert.ok(first[0].startsWith('skillgrid-static:'+root))
  const keys=await p.evaluate(async name=>(await (await caches.open(name)).keys()).map(r=>r.url),first[0])
  assert(keys.some(url=>url.includes('/data/roadmap.json?sg=')))
  assert(keys.every(url=>url.startsWith(root)&&!url.includes('briefings/')&&!url.includes('/version.json')))
  await p.evaluate(async()=>{
    await caches.open('other-app')
    await fetch('./app.js?private=1')
    await fetch('./app.js',{headers:{Authorization:'test-only'}})
  })
  assert(requests.some(url=>url.endsWith('/app.js?private=1')))
  assert.equal(await p.evaluate(async name=>(await (await caches.open(name)).keys()).length,first[0]),keys.length)

  // An incomplete download may never displace a known-good version.
  writeFileSync(join(dir,'update.js'),'export const changed=true')
  buildOffline(dir,omitted)
  broken=true
  // Chromium doesn't send registration.update() script checks through
  // request interception. A different script URL in the same scope forces
  // a real update in the isolated fixture. The HTTP test uses update().
  let attempt=0
  const update=async()=>p.evaluate(async version=>{
    const reg=await navigator.serviceWorker.ready
    if(version)await navigator.serviceWorker.register('./sw.js?test='+version,{scope:'./',updateViaCache:'none'})
    else await reg.update()
    const worker=reg.installing||reg.waiting
    if(!worker)return 'redundant'
    if(worker.state==='installing')await new Promise(resolve=>worker.addEventListener('statechange',resolve,{once:true}))
    return worker.state
  },process.env.SKILLGRID_STATIC?++attempt:0)
  assert.equal(await update(),'redundant')
  assert(requests.includes('/skillgrid/update.js'))
  assert.deepEqual(await cacheNames(),[first[0],'other-app'])

  disconnected=true
  await context.setOffline(true)
  await p.reload()
  await p.waitForSelector('.map-window:not([data-baking]) .active .island')
  for(const id of ['game','cloud']){
    await p.click('[data-path='+id+']')
    await p.waitForSelector('.horizon[data-track='+id+'] canvas')
    assert(await p.locator('.horizon canvas').count()>=4)
  }
  await p.click('[data-path=music]')
  await p.click('[data-source=keys]')
  for(const n of [60,64,67])await p.click('.piano [data-play="'+n+'"]')
  assert.match(await p.locator('.chord-id').innerText(),/C major/)
  await p.click('[data-path=cyber]')
  await p.click('[data-page=flask]')
  await p.click('[data-quick="cyber-cia"]')
  await p.waitForSelector('#lab [data-act]')
  assert.equal(await p.evaluate(()=>fetch('./app.js?private=2').then(()=>true,()=>false)),false)
  assert.deepEqual(errors,[])
  disconnected=false
  await context.setOffline(false)
  broken=false
  requests.length=0
  assert.equal(await update(),'installed')
  assert.equal(requests.filter(url=>url.endsWith('/data/roadmap.json')).length,0)
  await p.close()
  const next=await context.newPage()
  await next.goto(root)
  await next.waitForFunction(async key=>!(await caches.keys()).includes(key),first[0])
  const names=await next.evaluate(()=>caches.keys())
  assert.equal(names.length,2)
  assert(names.includes('other-app'))
  console.log('PASS Pages offline reload, music, practice, request isolation, failed and successful updates')
}finally{
  await browser?.close()
  server.close()
  rmSync(dir,{recursive:true,force:true})
}
