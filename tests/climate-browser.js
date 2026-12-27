// Standalone, network-free browser regression. Uses the production map with
// a simulated local clock. Weather must never request a location or forecast.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {fixture} from './fixture.js'

const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
const errors=[]
const base='http://127.0.0.1:4173/'
const at=time=>new Date('2026-05-20T'+time+':00Z')
async function visit(dpr=1){
 const page=await browser.newPage({timezoneId:'UTC',viewport:{width:dpr>2?390:1280,height:800},
  deviceScaleFactor:dpr,reducedMotion:'reduce'})
 page.setDefaultTimeout(9000)
 page.on('pageerror',err=>errors.push(err.message))
 await fixture(page,'site')
 await page.clock.setFixedTime(at('17:59'))
 const calls=[]
 await page.exposeFunction('reportLocationRequest',()=>calls.push('location'))
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition(){window.reportLocationRequest()}}})
 })
 await page.route('https://api.open-meteo.com/**',route=>{
  calls.push(route.request().url())
  return route.abort()
 })
 await page.goto(base)
 await page.waitForSelector('.active .island')
 return {page,calls}
}
const state=page=>page.evaluate(()=>[document.documentElement.dataset.theme,document.documentElement.dataset.weather,
 document.querySelector('[data-weather-pill]').dataset.source])
async function time(page,hhmm){
 await page.clock.setFixedTime(at(hhmm))
 await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
}
async function pixels(page){
 return page.locator('.active .island').evaluate(el=>{
  const c=el.getContext('2d')
  return [...c.getImageData(el.width/2,el.height/2,1,1).data]
 })
}
async function checkStartup(){
 const p=await browser.newPage({viewport:{width:360,height:740},reducedMotion:'reduce'})
 p.setDefaultTimeout(15000)
 p.on('pageerror',e=>errors.push(e.message))
 await fixture(p,'site')
 await p.addInitScript(()=>{
  localStorage.setItem('skillgrid.lighting','moon')
  Object.defineProperty(navigator,'deviceMemory',{value:2})
  Object.defineProperty(navigator,'geolocation',{value:undefined})
  // Exercise the same compact cache without a worker, as on older browsers.
  window.Worker=undefined
 })
 let release
 const pending=new Promise(resolve=>{release=resolve})
 let failed=true
 await p.route('**/data/roadmap.json',async route=>{
  if(!failed)return route.fallback()
  await pending
  return route.fulfill({status:503,body:'Unavailable'})
 })
 await p.goto(base,{waitUntil:'domcontentloaded'})
 await p.waitForSelector('#boot[data-stage=course]')
 assert.equal(await p.locator('html').getAttribute('data-theme'),'night')
 assert.equal(await p.locator('#boot').evaluate(el=>el.getAnimations({subtree:true}).length),0)
 release()
 await p.waitForSelector('#boot[data-stage=error]')
 failed=false
 await p.click('.boot-retry button')
 await p.waitForSelector('.active .island')
 assert.equal(await p.locator('#boot').count(),0)
 // Crossing several tiers and coming back must rebuild evicted textures.
 for(const tier of [1,2,3,0]){
  await p.locator('[data-fly="'+tier+'"]').evaluate(el=>el.click())
  await p.waitForFunction(i=>document.querySelector('.map-window').dataset.region===String(i)&&
   document.querySelector('.active .island').width>1,tier)
  assert.equal((await pixels(p))[3],255)
  if(tier===3)assert.equal(await p.locator('.island').first().evaluate(el=>el.width),1)
 }
 await p.close()
 console.log('PASS boot lighting, reduced motion, retry and compact cache re-entry without workers')
}
async function checkDeferred(cores,expectReuse){
 const p=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1,reducedMotion:'reduce'})
 p.setDefaultTimeout(15000)
 p.on('pageerror',e=>errors.push(e.message))
 await fixture(p,'site')
 // The roughly 45 MiB night tier fits the 56 MiB reserve but exceeds
 // the 24 MiB compact reserve. Exercise both independently of CI hardware.
 await p.addInitScript(cores=>{
  localStorage.setItem('skillgrid.lighting','moon')
  Object.defineProperty(navigator,'deviceMemory',{value:8})
  Object.defineProperty(navigator,'hardwareConcurrency',{value:cores})
  Object.defineProperty(navigator,'geolocation',{value:undefined})
  const proto=CanvasRenderingContext2D.prototype,read=proto.getImageData
  window.maskReads=0
  proto.getImageData=function(...args){window.maskReads++;return read.apply(this,args)}
 },cores)
 let release,requests=0
 const gate=new Promise(resolve=>{release=resolve})
 await p.route('**/drills.js*',async r=>{
  if(++requests>1)return r.fallback()
  await gate
  return r.fulfill({status:503,body:'Unavailable'})
 })
 await p.goto(base)
 await p.waitForSelector('.map-window:not([data-baking]) .active .island')
 assert.equal(requests,0)
 assert.equal(await p.locator('.wave-batch').count(),1)
 assert.deepEqual(await p.evaluate(()=>performance.getEntriesByType('resource').map(r=>r.name)
  .filter(url=>/\/(studio|kit|trading|security|workshop-task)\.js$/.test(url))),[])
 assert.ok(p.workers().some(w=>w.url().endsWith('/island-worker.js')))
 await p.evaluate(expectReuse=>{
  const old=document.querySelector('.active .island')
  document.querySelector('[data-path=net]').click()
  if(!old.matches('.terrain-snapshot')||!old.isConnected||old.width<=1)throw Error('Lost terrain during handoff')
  document.querySelector('[data-path=cyber]').click()
  const returned=document.querySelector('.active .island')
  if(returned.width<=1&&!old.isConnected)throw Error('Lost terrain on rapid reversal')
  if(expectReuse&&returned.width<=1)throw Error('A warm tier was rebuilt')
  if(!expectReuse&&returned.width>1)throw Error('An oversized tier was retained')
 },expectReuse)
 await p.waitForSelector('.map-window:not([data-baking]) .active .island')
 assert.equal(await p.locator('.terrain-snapshot').count(),0)
 assert.equal(await p.evaluate(()=>window.maskReads),0)
 assert.equal((await pixels(p))[3],255)
 await p.evaluate(()=>{
  const map=document.querySelector('.map-window'),canvas=map.querySelector('.active .island')
  const guide=map.querySelector('.active .path-guide'),toggle=document.querySelector('[data-lighting]')
  const next=map.querySelectorAll('.active .node')[1]
  next.click()
  if(!map.isConnected||!canvas.isConnected||!guide.isConnected||!toggle.isConnected)throw Error('Selection rebuilt the world')
  if(next.getAttribute('aria-pressed')!=='true'||guide.dataset.post!=='1')throw Error('Stale selection')
  map.querySelector('.active .node').click()
 })
 await p.click('[data-page=flask]')
 await p.evaluate(()=>{
  const book=document.querySelector('.lab-book'),choices=book.querySelectorAll('.lab-choice')
  choices[1].click()
  if(!book.isConnected||!choices[0].isConnected||choices[1].getAttribute('aria-pressed')!=='true')throw Error('Rebuilt lab book')
  choices[0].click()
 })
 const timed='[data-timed="cyber-cia"]'
 await p.click(timed)
 await p.waitForSelector('dialog #lab[aria-busy]')
 assert.equal(await p.locator('.countdown').count(),0)
 await p.click('dialog [data-action=close]')
 await p.click(timed)
 release()
 await p.waitForSelector('dialog #lab .chip')
 assert.equal(requests,1)
 assert.equal(await p.locator('.countdown').count(),0)
 await p.click('dialog #lab .chip')
 await p.waitForSelector('dialog #lab [data-act]')
 assert.equal(requests,2)
 assert.equal(await p.locator('.countdown').count(),1)
 await p.close()
 console.log('PASS first worker bake, rapid terrain handoff, deferred modules, lab retry and timer start',cores,'cores')
}
async function checkMobileRendering(){
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,
  deviceScaleFactor:3,reducedMotion:'no-preference'})
 p.setDefaultTimeout(15000)
 p.on('pageerror',e=>errors.push(e.message))
 await fixture(p,'site')
 await p.addInitScript(()=>{
  localStorage.setItem('skillgrid.lighting','moon')
  Object.defineProperty(navigator,'deviceMemory',{value:2})
  Object.defineProperty(navigator,'hardwareConcurrency',{value:2})
  Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition(ok,fail){fail({code:1})}}})
 })
 await p.goto(base)
 await p.waitForFunction(()=>document.querySelector('.map-window:not([data-baking]) .active .island')?.width>1&&
  document.querySelector('.active .spark-batch')?.width>1)
 const layers=await p.evaluate(()=>document.getAnimations().filter(a=>a.effect.target.closest('.active')&&
  a.effect.target instanceof HTMLElement&&['ruffle','reflect','sea-wind','soar'].includes(a.animationName))
  .map(a=>a.animationName).sort())
 assert.deepEqual(layers,['reflect','ruffle','sea-wind','soar','soar','soar'])
 await p.evaluate(async()=>{
  const view=document.querySelector('.map-window'),b=view.getBoundingClientRect()
  const canvases=['.island','.sprig','.spark-batch'].map(q=>view.querySelector('.active '+q))
  const sizes=canvases.map(c=>[c.width])
  const observer=new MutationObserver(records=>{
   for(const {target} of records)sizes[canvases.indexOf(target)].push(target.width)
  })
  for(const c of canvases)observer.observe(c,{attributeFilter:['width']})
  const touch=(type,id,dx)=>view.dispatchEvent(new PointerEvent('pointer'+type,{pointerType:'touch',pointerId:id,
   button:0,buttons:1,isPrimary:id===1,bubbles:true,clientX:b.x+b.width/2+dx,clientY:b.y+b.height/2}))
  const frame=()=>new Promise(requestAnimationFrame)
  // Count the individual clipped rectangles on an ambient frame.
  const ctx=canvases[0].getContext('2d'),rect=ctx.rect,clip=ctx.clip
  let count=0,regional=false
  ctx.rect=function(...args){count++;return rect.apply(this,args)}
  ctx.clip=function(...args){if(count>1)regional=true;count=0;return clip.apply(this,args)}
  try{
   touch('down',1,-50);touch('down',2,50)
   for(let i=0;i<12;i++){
    touch('move',2,i%2?74:76)
    await frame();await frame()
   }
   await new Promise(done=>setTimeout(done,660))
   if(!regional)throw Error('No regional redraws during pinch')
   if(!sizes.every(s=>s.length===2&&s[1]>s[0]))throw Error('Unstable pinch buffers '+JSON.stringify(sizes))
   touch('cancel',2,74);touch('up',1,-50)
   const deadline=performance.now()+3500
   while(sizes.some(s=>s.length<3)&&performance.now()<deadline)await frame()
   if(!sizes.every(s=>s.length===3&&s[0]===s[2]))throw Error('Did not release pinch buffers '+JSON.stringify(sizes))
  }finally{
   observer.disconnect()
   ctx.rect=rect;ctx.clip=clip
  }
 })
 await p.close()
 console.log('PASS mobile pinch jitter, cancellation, regional redraws and animated coastal layers')
}
try{
 await checkMobileRendering()
 await checkStartup()
 await checkDeferred(8,true)
 await checkDeferred(2,false)
 const {page,calls}=await visit()
 await page.waitForSelector('[data-source=cycle]')
 assert.deepEqual(await state(page),['day','clear','cycle'])
 assert.deepEqual(calls,[])
 await page.click('[data-weather-pill]')
 assert.deepEqual(await state(page),['day','rain','manual'])
 const day=await pixels(page)
 assert.equal(day[3],255)
 await time(page,'18:00')
 await page.waitForFunction(()=>document.documentElement.dataset.theme==='night')
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
 await page.waitForFunction(()=>document.querySelector('.active .spark-batch')?.width>1)
 const night=await pixels(page)
 assert.equal(night[3],255)
 assert(night[0]<day[0])
 const toggle=page.locator('[data-lighting]')
 await toggle.click()
 assert.equal((await state(page))[0],'day')
 await toggle.click()
 await page.reload()
 await page.waitForSelector('[data-lighting=moon]')
 await time(page,'06:00')
 assert.equal((await state(page))[0],'night')
 await toggle.click()
 assert.equal((await state(page))[0],'day')
 await time(page,'05:59')
 assert.equal((await state(page))[0],'night')
 const pill=page.locator('[data-weather-pill]')
 for(const [event,label] of [['rain','Rain Shower'],['mist','Light Mist'],['leaves','Golden Breeze'],['clear','Clear'],['rain','Rain Shower']]){
  await pill.click()
  assert.deepEqual(await state(page),['night',event,'manual'])
  assert.equal(await pill.locator('span').textContent(),label)
  assert.equal(await page.locator('dialog[open]').count(),0)
 }
 // The camera must keep the same canvas, avoid new silhouette reads
 // and apply a burst of wheel events with one compositor update.
 await page.evaluate(async()=>{
  const frame=()=>new Promise(requestAnimationFrame)
  await frame();await frame()
  const view=document.querySelector('.map-window'),plane=view.querySelector('.canvas')
  const original=document.querySelector('.active .island')
  const proto=CanvasRenderingContext2D.prototype,read=proto.getImageData
  let reads=0,updates=0
  const mutations=new MutationObserver(changes=>updates+=changes.length)
  mutations.observe(plane,{attributes:true,attributeFilter:['style']})
  proto.getImageData=function(...args){reads++;return read.apply(this,args)}
  try{
   const box=view.getBoundingClientRect()
   for(let i=0;i<10;i++)view.dispatchEvent(new WheelEvent('wheel',{deltaY:-90,
    clientX:box.left+box.width/2,clientY:box.top+box.height/2,cancelable:true}))
   await frame();await frame();await frame()
   if(updates!==1||new DOMMatrix(plane.style.transform).a!==2)throw Error('Unbatched wheel input '+updates+' '+plane.style.transform)
   if(reads||original!==document.querySelector('.active .island'))throw Error('Rebuilt scene on zoom')
  }finally{
   proto.getImageData=read
   mutations.disconnect()
  }
 })
 await page.click('[data-zoom=reset]')
 for(const w of [320,360,390,430,768,820,1024,1280,1440]){
  await page.setViewportSize({width:w,height:844})
  const fit=await page.evaluate(()=>{
   const buttons=[...document.querySelectorAll('.top button')].map(el=>el.getBoundingClientRect())
   return buttons.every((a,i)=>a.left>=0&&a.right<=innerWidth&&buttons.every((b,j)=>i===j||
    a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1))
  })
  assert(fit,'Overlapping HUD at '+w)
 }
 // The same live storm stays in the HUD while the coast, sky and orbit
 // interpret it differently. A tier hop must preserve the worker's
 // transferred floor even on the next partial redraw around the actor.
 const click=selector=>page.locator(selector).first().evaluate(el=>el.click())
 const skylines={cloud:['.sheet-light','lightning'],game:['.meteor-0','comet']}
 const shoreMarks={cyber:'shield gate',net:'relay dome',trade:'exchange',ai:'neural hologram',music:'pipe organ',software:'steam engine'}
 const boats=new Set(),waters=new Set()
 for(const track of Object.keys({...skylines,...shoreMarks})){
  const [effect,animation]=skylines[track]||[]
  await click('[data-path='+track+']')
  if(effect){
   await page.waitForSelector('.horizon[data-track='+track+']')
   assert.equal(await page.locator('.map-window :is(.wave-batch,.waterline,.skiff)').count(),0)
   assert.equal(await page.locator('.canvas').evaluate(el=>getComputedStyle(el,'::before').display),'none')
   assert.equal(await page.locator(effect).evaluate(el=>getComputedStyle(el).animationName),'none')
  }else{
   assert.equal(await page.locator('.horizon').count(),0)
   const name=shoreMarks[track]
   assert.equal(await page.locator('.landmark[title*="'+name+'"]').count(),4)
   boats.add(await page.locator('.active .skiff .craft>svg').evaluate(el=>el.innerHTML))
   waters.add(await page.locator('.sea').evaluate(el=>getComputedStyle(el,'::before').backgroundImage))
  }
  for(let tier=0;tier<4;tier++){
   await click('[data-fly="'+tier+'"]')
   await page.waitForFunction(()=>document.querySelector('.active .island').width>1)
   assert.equal(await page.locator('.active .landmark').count(),4)
   assert(await page.evaluate(async()=>{
    const {refresh}=await import('./world.js')
    const view=document.querySelector('.map-window')
    refresh(view)
    await new Promise(requestAnimationFrame)
    const guide=view.querySelector('.active .path-guide'),canvas=view.querySelector('.active .island')
    const x=canvas.width*(10+parseFloat(guide.style.left))/120
    const y=canvas.height*parseFloat(guide.style.top)/100
    return canvas.getContext('2d').getImageData(x,y,1,1).data[3]>0
   }),track+' missing floor at tier '+tier)
  }
  await page.emulateMedia({reducedMotion:'no-preference'})
  if(effect){
   assert.equal(await page.locator(effect).evaluate(el=>getComputedStyle(el).animationName),animation)
   assert.equal(await page.locator('.precipitation').evaluate(el=>el.width),1)
  }else await page.waitForFunction(()=>document.querySelector('.precipitation').width>1)
  assert.deepEqual((await state(page)).slice(1),['rain','manual'])
  await page.emulateMedia({reducedMotion:'reduce'})
 }
 assert.equal(boats.size,6)
 assert.equal(waters.size,6)
 assert.deepEqual(calls,[])
 await page.close()
 const timed=await visit()
 const p=timed.page
 await time(p,'18:00')
 assert.deepEqual(await state(p),['night','clear','cycle'])
 await time(p,'18:03')
 const rolled=await state(p)
 assert(['rain','mist','leaves'].includes(rolled[1]))
 assert.equal(rolled[2],'cycle')
 // Previewing rain leaves the Garden's scheduled event and deadline intact.
 // The next cycle must differ from the previous automatic event, which
 // might have been mist or leaves even when the preview shows rain.
 for(let i=0;i<4;i++){
  await p.click('[data-weather-pill]')
  if((await state(p))[1]==='rain')break
 }
 assert.deepEqual(await state(p),['night','rain','manual'])
 await time(p,'18:04')
 assert.deepEqual(await state(p),['night','rain','manual'])
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.waitForFunction(()=>document.querySelector('.precipitation').width>1)
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.waitForFunction(()=>document.querySelector('.precipitation').width===1)
 await time(p,'18:07')
 const next=await state(p)
 assert(['clear','rain','mist','leaves'].includes(next[1]))
 assert.notEqual(next[1],rolled[1],'Automatic weather must advance from its scheduled state')
 assert.equal(next[2],'cycle')
 assert.deepEqual(timed.calls,[])
 await p.close()
 const offline=await visit(4)
 assert.deepEqual(offline.calls,[])
 assert.equal((await state(offline.page))[2],'cycle')
 assert(await offline.page.evaluate(()=>document.querySelector('#sky').width===innerWidth*2))
 assert.deepEqual(errors,[])
 console.log('PASS lighting boundaries, persistence, weather timing, no location requests, motion, all 32 tiers, six coast palettes and boats, HUD')
}finally{await browser.close()}
