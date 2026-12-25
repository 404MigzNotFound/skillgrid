import {chromium} from 'playwright-core'
import {readFile} from 'node:fs/promises'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {extname,resolve,sep} from 'node:path'
import {probe} from './probe.mjs'
export const profiles=[
 {name:'entry',width:320,height:740,rate:6,ram:2,cores:2},
 {name:'budget',width:360,height:800,rate:6,ram:2,cores:2},
 {name:'low',width:390,height:844,rate:4,ram:3,cores:4},
 {name:'mid',width:412,height:915,rate:2,ram:4,cores:4},
 {name:'desktop',width:1366,height:768,rate:1}
]
export const tracks=['cyber','net','trade','ai','music','software','game','cloud']
export async function host(folder,override={}){
 const root=resolve(folder)
 const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.woff2':'font/woff2','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml'}
 if(process.env.SKILLGRID_STATIC){
  return {url:'http://127.0.0.1:4173/',close(){},root,override}
 }
 const server=createServer(async(req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
  const file=resolve(root,name)
  if(!file.startsWith(root+sep)||!mime[extname(name)])return res.writeHead(404).end()
  try{
   const data=name==='config.js'?"export const SUPABASE_URL='',SUPABASE_ANON_KEY=''":override[name]??await readFile(file)
   res.writeHead(200,{'Content-Type':mime[extname(name)],'Cache-Control':'no-store'}).end(data)
  }catch{res.writeHead(404).end()}
 })
 server.listen(0,'127.0.0.1');await once(server,'listening')
 return {url:'http://127.0.0.1:'+server.address().port+'/',close:()=>server.close()}
}
export const launch=()=>chromium.launch({...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'}),args:process.env.RASTER==='software'?['--disable-gpu']:[]})
export async function open(browser,server,profile,dpr,options={}){
 const {width,height,rate,ram,cores}=profile
 const context=await browser.newContext({viewport:{width,height},timezoneId:'UTC',isMobile:!!ram,hasTouch:true,deviceScaleFactor:dpr,reducedMotion:'no-preference',serviceWorkers:'block',...options})
 const {url,root,override}=server
 const page=await context.newPage()
 if(root){
  const {fixture}=await import('../fixture.js')
  await fixture(page,root)
  for(const [name,body] of Object.entries(override))await page.route(url+name,r=>r.fulfill({contentType:'text/javascript',body}))
 }
 const errors=[]
 page.setDefaultTimeout(30000)
 page.on('pageerror',e=>errors.push(e.message))
 const session=await context.newCDPSession(page)
 const send=(name,params)=>session.send(name,params)
 await send('Emulation.setCPUThrottlingRate',{rate})
 await send('Performance.enable')
 await page.addInitScript(probe,{ram,cores})
 const gc=[]
 let tracing=false
 const trace=async()=>{
  session.on('Tracing.dataCollected',({value})=>{
   for(const e of value)if(e.ph==='X'&&['MajorGC','MinorGC','V8.GCScavenger','V8.GCCompactor','V8.GCFinalizeMC'].includes(e.name)&&e.dur)gc.push(e)
  })
  await send('Tracing.start',{categories:'v8,disabled-by-default-v8.gc',transferMode:'ReportEvents'})
  tracing=true
 }
 async function stopTrace(){
  if(!tracing)return null
  const done=once(session,'Tracing.tracingComplete')
  await send('Tracing.end');await done
  tracing=false
  // Merge nested GC trace intervals before summing pauses.
  let end=0,total=0,worst=0
  for(const {ts,dur} of gc.sort((a,b)=>a.ts-b.ts)){
   total+=Math.max(0,ts+dur-Math.max(ts,end))
   end=Math.max(end,ts+dur);worst=Math.max(worst,dur)
  }
  return {events:gc.length,totalMs:total/1000,worstMs:worst/1000}
 }
 const stats=async()=>Object.fromEntries((await send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]))
 const start=async()=>{
  await page.goto(url,{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>window.bench?.load&&bench.ready())
  await page.evaluate(()=>document.fonts.ready)
 }
 return {context,page,send,errors,trace,stats,stopTrace,start}
}
export async function gesture(page,send){
 const {x,y,w}=await page.evaluate(()=>{
  const view=document.querySelector('.map-window')
  view.scrollIntoView({block:'start',behavior:'instant'})
  const b=view.getBoundingClientRect()
  return {x:b.left+b.width*.5,y:b.top+b.height*.41,w:b.width}
 })
 const point=(offset,id=1)=>({x:x+w*offset,y,id})
 const touch=(type,...touchPoints)=>send('Input.dispatchTouchEvent',{type,touchPoints})
 const before=await page.evaluate(()=>document.querySelector('.map-window .canvas').style.transform)
 await touch('touchStart',point(0))
 for(let i=0;i<8;i++)await touch('touchMove',point(-.24*Math.sin(i*.65)))
 await touch('touchEnd')
 await touch('touchStart',point(-.12),point(.12,2))
 for(const r of [.18,.28,.34,.21,.1,.2,.35,.2,.11,.29])await touch('touchMove',point(-r),point(r,2))
 await touch('touchEnd')
 await page.evaluate(()=>bench.frame())
 const after=await page.evaluate(()=>document.querySelector('.map-window .canvas').style.transform)
 if(before===after)throw Error('Camera did not respond to touch')
}
export async function cycle(page,send){
 const swaps=await page.evaluate(async tracks=>{
  const {mark,frame,click,wait,trackSwitch}=bench
  const {wireClimate}=await import('/climate.js')
  const weather=v=>wireClimate(v)
  const light=v=>window.dispatchEvent(new StorageEvent('storage',{key:'skillgrid.lighting',newValue:v}))
  const hold=async n=>{for(let i=0;i<n;i++)await frame()}
  const swaps=[]
  mark('tracks')
  for(const id of tracks){
   swaps.push(await trackSwitch(id))
   if(id==='music'){
    mark('instruments')
    await wait(()=>document.querySelector('.studio .piano'))
    for(const kind of ['keys','guitar','uke','pads','keys']){
     click('[data-source='+kind+']');await frame()
    }
    click('.piano [data-play="60"]');await frame()
    mark('tracks')
   }
  }
  mark('reversal')
  for(const id of ['game','cloud','ai','game','net','cloud','game']){
   click('[data-path='+id+']');await frame()
  }
  await wait(()=>bench.ready()&&document.querySelector('.horizon[data-track=game]'))
  mark('night')
  await hold(14)
  await trackSwitch('cyber')
  mark('coastNight');await hold(32)
  mark('lighting')
  for(const mode of ['sun','moon','sun','moon']){
   light(mode);await hold(4)
  }
  mark('weather')
  for(const v of ['rain','snow','mist','rain']){
   weather(v);await hold(6)
  }
  mark('bridge')
  click('[data-fly="1"]')
  await wait(()=>bench.ready()&&document.querySelector('.map-window').dataset.region==='1')
  await hold(10)
  mark('gestures')
  return swaps
 },tracks)
 await gesture(page,send)
 await page.evaluate(async()=>{
  const {click,mark,frame,wait}=bench
  click('[data-zoom=reset]');await frame()
  mark('lab')
  click('[data-page=flask]')
  click('[data-tier="0"]')
  await wait(()=>document.querySelector('[data-quick="cyber-cia"]'))
  click('[data-quick="cyber-cia"]')
  await wait(()=>document.querySelector('#lab [data-act]'))
  click('dialog [data-action=close]')
  click('[data-page=map]')
  await wait(bench.ready)
  bench.end()
 })
 // Freeze the renderer rather than relying on headless tab focus.
 await send('Page.setWebLifecycleState',{state:'frozen'})
 await new Promise(r=>setTimeout(r,100))
 await send('Page.setWebLifecycleState',{state:'active'})
 await page.evaluate(async()=>{bench.mark('resume');await bench.frame();await bench.frame();bench.end();bench.memory()})
 return swaps
}
