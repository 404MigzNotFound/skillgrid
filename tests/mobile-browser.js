import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fixture} from './fixture.js'
import {prepare} from '../site/course.js'
import {prepare as prepareBuilt} from '../dist/course.js'
import {layout} from '../site/layout.js'
import {unpack} from '../site/catalog.js'
import {markers} from '../site/markers.js'

const data=prepare(JSON.parse(readFileSync('site/data/roadmap.json')))
const built=prepareBuilt(JSON.parse(readFileSync('dist/data/roadmap.json')))
const flatten=course=>course.paths.flatMap(p=>p.nodes)
const expectedLessons=flatten(data),liveLessons=flatten(built)
assert.equal(liveLessons.length,expectedLessons.length)
for(const [i,n] of expectedLessons.entries()){
 assert.equal(JSON.stringify(liveLessons[i]),JSON.stringify(n),'Compiled lesson mismatch '+n.id)
}
// The production graph is deliberately smaller than the authoring format.
// Reconstruct every track and compare progress, prerequisites and all quizzes.
const index=unpack(JSON.parse(readFileSync('dist/data/catalog.json')))
for(const [i,path] of index.paths.entries()){
 const cards=JSON.parse(readFileSync('dist/data/track-'+path.id+'.json'))
 assert.deepEqual(cards.map(n=>n.id),path.nodes.map(n=>n.id))
 assert.deepEqual(path.nodes.map((n,i)=>({...n,...cards[i]})),JSON.parse(JSON.stringify(data.paths[i].nodes)))
}
function checkLayout(){
 const visible=selector=>[...document.querySelectorAll(selector)].filter(b=>b.offsetWidth&&!b.closest('.offstage'))
 if(document.documentElement.scrollWidth>innerWidth)throw Error('Page overflow at '+innerWidth)
 const controls=visible('button,summary,input,select,textarea')
 for(const el of controls){
  const r=el.getBoundingClientRect(),style=getComputedStyle(el)
  if(r.width<43.95||r.height<43.95||style.touchAction!=='manipulation'){
   throw Error('Small touch control '+el.outerHTML.slice(0,100)+' '+r.width+' × '+r.height)
  }
  if(el.matches('input,textarea,select')&&parseFloat(style.fontSize)<16)throw Error('Input zoom risk')
 }
 const hud=visible('.top button,.tree-head,.paths,.minimap,.zoom')
 const pins=visible('.active .node,.active .satellite')
 const rects=[...hud,...pins].map(b=>b.getBoundingClientRect())
 rects.forEach((a,i)=>{
  if(i<hud.length&&(a.left<-.1||a.right>innerWidth+.1||a.top<-.1||a.bottom>innerHeight+.1))throw Error('HUD clipped '+i)
  for(const b of rects.slice(i+1)){
   if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>.5&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.5){
    throw Error('Overlapping controls at '+innerWidth+' '+i+'/'+rects.indexOf(b))
   }
  }
 })
}
function isSheet(el){
 const r=el.getBoundingClientRect()
 return el.scrollWidth===el.clientWidth&&r.top>=47&&Math.abs(r.bottom-innerHeight)<1&&
   Math.abs(r.width-innerWidth)<1&&parseFloat(getComputedStyle(el).paddingBottom)>=34
}
function contained(el){
 const s=getComputedStyle(el),r=el.getBoundingClientRect()
 return s.overscrollBehaviorY==='contain'&&s.overflowY==='auto'&&r.top>=0&&
  Math.abs(r.bottom-innerHeight)<1&&el.scrollWidth===el.clientWidth
}
async function tabletPan(){
 const view=document.querySelector('.map-window'),plane=view.querySelector('.canvas')
 const island=view.querySelector('.active .island'),waves=view.querySelector('.wave-batch')
 const frame=()=>new Promise(requestAnimationFrame)
 const fire=(kind,id,x)=>plane.dispatchEvent(new PointerEvent('pointer'+kind,{
  pointerType:'touch',isPrimary:id===1,pointerId:id,clientX:x,clientY:340,
  bubbles:true,cancelable:true,button:0,buttons:1
 }))
 const matrix=()=>new DOMMatrix(plane.style.transform)
 await frame();await frame()
 if(getComputedStyle(plane).touchAction!=='none'||getComputedStyle(view).touchAction==='none')throw Error('Pan input escaped the canvas')
 for(const canvas of [document.querySelector('#sky'),waves]){
  if(canvas.width>Math.ceil(canvas.clientWidth*1.5))throw Error('Uncapped tablet canvas')
 }
 const start=matrix(),scroll=scrollY,original=Element.prototype.getBoundingClientRect
 const draw=CanvasRenderingContext2D.prototype.drawImage
 let reads=0,writes=0,draws=0
 const observe=new MutationObserver(list=>writes+=list.length)
 observe.observe(plane,{attributes:true,attributeFilter:['style']})
 const times=[]
 fire('down',1,420)
 Element.prototype.getBoundingClientRect=function(){
  if(view.contains(this))reads++
  return original.call(this)
 }
 CanvasRenderingContext2D.prototype.drawImage=function(...args){
  if(this.canvas===island||this.canvas===waves)draws++
  return draw.apply(this,args)
 }
 try{
  for(let i=1;i<=20;i++){
   for(let j=1;j<=16;j++)fire('move',1,420-(i-1)*6-j*6/16)
   times.push(await frame())
   if(Math.abs(matrix().e-start.e+6*i)>.1||writes!==i)throw Error('Delayed or duplicate camera frame '+i+' / '+writes)
  }
  const cache=view.querySelector('.active .pan-cache')
  if(!cache||cache.width>Math.ceil(cache.clientWidth*1.25)+1)throw Error('Missing tablet terrain cache')
  fire('down',2,480)
  fire('move',2,520)
  await frame()
  if(matrix().a<=start.a)throw Error('Pinch did not zoom')
  fire('cancel',2,520)
  fire('move',1,290)
  await frame()
  if(reads||draws||scrollY!==scroll)throw Error('Active pan layout reads '+reads+', draws '+draws+', scroll '+(scrollY-scroll))
 }finally{
  Element.prototype.getBoundingClientRect=original
  CanvasRenderingContext2D.prototype.drawImage=draw
  observe.disconnect()
  fire('up',1,290)
 }
 const gaps=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
 return {median:gaps[Math.floor(gaps.length/2)],max:gaps.at(-1)}
}
async function dragFromButton(page){
 // Browser touch input, unlike dispatched DOM events, implicitly captures
 // a finger on the first element it hits. Pan from a real map button.
 const finger=await page.evaluate(()=>{
  for(const b of document.querySelectorAll('.district.active :is(.satellite,.node)')){
   const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
   if(b.contains(document.elementFromPoint(x,y)))return {x,y,dir:x<innerWidth/2?1:-1}
  }
 })
 assert.ok(finger,'No visible map button to drag')
 const cdp=await page.context().newCDPSession(page)
 const touch=(type,dx)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,
  touchPoints:type==='End'?[]:[{id:1,x:finger.x+finger.dir*dx,y:finger.y}]})
 await touch('Start',0)
 for(let dx=10;dx<=80;dx+=10)await touch('Move',dx)
 await touch('End')
 await page.waitForFunction(()=>Math.abs(new DOMMatrix(document.querySelector('.canvas').style.transform).e)>60)
 await cdp.detach()
 await page.waitForFunction(()=>!document.querySelector('[data-gesturing]'))
 await page.locator('[data-zoom=reset]').evaluate(b=>b.click())
}
const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
const errors=[]
try{
 const page=await browser.newPage({serviceWorkers:'block',isMobile:true,hasTouch:true,
  viewport:{width:390,height:844},deviceScaleFactor:3,reducedMotion:'reduce'})
 await fixture(page)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'geolocation',{value:undefined})
  Object.defineProperty(navigator,'deviceMemory',{value:2})
  Object.defineProperty(navigator,'hardwareConcurrency',{value:4})
  localStorage.setItem('skillgrid.lighting','sun')
  const get=Storage.prototype.getItem
  window.progressReads=0
  Storage.prototype.getItem=function(key){
   if(key.startsWith('skillgrid.progress.'))window.progressReads++
   return get.call(this,key)
  }
 })
 const loaded=[]
 page.on('request',r=>loaded.push(new URL(r.url()).pathname))
 await page.goto('http://127.0.0.1:4173/')
 const ready='.map-window:not([data-baking]) .active .island'
 await page.waitForSelector(ready)
 await page.waitForSelector('.quest .figure:not([aria-busy]) > *')
 assert.deepEqual(loaded.filter(p=>p.includes('track-')),['/data/track-cyber.json'])
 assert.ok(!loaded.some(p=>/\/(studio|course|drills|trading|security|bench)\.js|roadmap\.json/.test(p)))
 assert.ok(await page.evaluate(()=>window.progressReads<10),'Empty journal scanned every lesson')
 // Check the real split build against the native, unbundled marker solver.
 for(const path of data.paths){
  await page.evaluate(id=>document.querySelector('[data-path="'+id+'"]').click(),path.id)
  await page.waitForSelector(ready)
  const actual=await page.evaluate(()=>Array.from(document.querySelectorAll('.district'),section=>({
   nodes:Array.from(section.querySelectorAll('.node'),b=>[b.dataset.node,+b.dataset.pinX,parseFloat(b.style.getPropertyValue('--y'))]),
   stops:Array.from(section.querySelectorAll('.stops'),b=>[parseFloat(b.style.getPropertyValue('--x')),parseFloat(b.style.getPropertyValue('--y'))]),
   lessons:Array.from(section.querySelectorAll('.satellite'),b=>b.dataset.side||b.dataset.quick)
  })))
  const expected=data.levels.map((level,tier)=>{
   const modules=path.modules.filter(m=>m.level===level)
   const pins=markers(layout(path.id,tier),modules.map(m=>Math.max(1,m.lessons.length-1)))
   return {nodes:modules.map((m,i)=>[m.id,pins[i].x,pins[i].y]),stops:pins.map(p=>[p.sx,p.sy]),
    lessons:modules.flatMap(m=>m.lessons.slice(m.lessons.length>1?1:0).map(n=>n.id))}
  })
  assert.deepEqual(actual,expected,path.id)
 }
 for(const [width,height] of [[390,844],[360,800]]){
  await page.setViewportSize({width,height})
  await page.evaluate(()=>document.fonts.ready)
  for(const path of data.paths){
   await page.evaluate(id=>document.querySelector('[data-path="'+id+'"]').click(),path.id)
   for(const i of data.levels.keys()){
    await page.evaluate(i=>document.querySelectorAll('[data-tier]')[i].click(),i)
    await page.waitForSelector('.quest .figure:not([aria-busy]) > *')
    await page.evaluate(checkLayout)
   }
  }
  await page.evaluate(()=>document.querySelector('[data-path=music]').click())
  await page.waitForSelector('.piano')
  await page.evaluate(checkLayout)
  const safe=await page.addStyleTag({content:':root{--safe-top:47px;--safe-bottom:34px}'})
  await page.evaluate(checkLayout)
  await page.locator('.tier summary').tap()
  assert.ok(await page.locator('.tier[open] .tier-menu').evaluate(isSheet),'Tier sheet bounds')
  await page.keyboard.press('Escape')
  await page.locator('button.profile').tap()
  await page.waitForSelector('dialog[open]')
  assert.ok(await page.locator('dialog').evaluate(isSheet),'Profile sheet bounds')
  await page.evaluate(checkLayout)
  await page.locator('dialog [data-action=close]').tap()
  await page.locator('nav [data-page=flask]').tap()
  await page.locator('.lab-book summary').tap()
  assert.ok(await page.locator('.lab-book[open]').evaluate(isSheet),'Lab picker bounds')
  await page.locator('.lab-choice').first().tap()
  assert.equal(await page.locator('.lab-book[open]').count(),0)
  const key=page.locator('.piano .ebony').first()
  await key.tap()
  assert.equal(await page.locator('.grand [data-hear]').getAttribute('data-hear'),await key.getAttribute('data-play'))
  await safe.evaluate(el=>el.remove())
  await page.locator('nav [data-page=map]').tap()
  await page.evaluate(()=>{scrollTo(0,0);document.querySelector('[data-path=cloud]').click()})
  await page.waitForSelector(ready)
  console.log('PASS HUD, touch targets, input sizes and sheets at',width,height)
 }
 console.log('PASS all 32 compiled island marker layouts, all stops and sparse journal reads')
 await page.evaluate(async()=>{
  const view=document.querySelector('.map-window'),plane=view.querySelector('.canvas')
  const rect=view.getBoundingClientRect(),canvas=view.querySelector('.active .island')
  const fire=(type,id,x)=>view.dispatchEvent(new PointerEvent('pointer'+type,{pointerType:'touch',
   pointerId:id,button:0,buttons:1,isPrimary:id===1,bubbles:true,clientX:rect.left+rect.width/2+x,clientY:rect.top+rect.height/2}))
  const frame=()=>new Promise(requestAnimationFrame)
  await frame();await frame()
  let writes=0
  const observe=new MutationObserver(list=>writes+=list.length)
  observe.observe(plane,{attributes:true,attributeFilter:['style']})
  fire('down',1,-50);fire('down',2,50)
  for(let i=1;i<=24;i++){fire('move',1,-50-2*i);fire('move',2,50+i)}
  await frame();await frame()
  const result=new DOMMatrix(plane.style.transform)
  if(writes!==1||Math.abs(result.a-1.72)>.001||Math.abs(result.e+12)>.1)throw Error('Unstable touch anchor '+writes+' '+result)
  fire('move',1,-50);fire('move',2,50);fire('up',2,50);fire('up',1,-50)
  await frame();await frame()
  const back=new DOMMatrix(plane.style.transform)
  if(back.a!==1||Math.abs(back.e)>.1||!canvas.isConnected)throw Error('Pinch drift or terrain replacement')
  observe.disconnect()
  const initialY=scrollY
  fire('down',1,-50);fire('down',2,50);fire('move',2,85);fire('up',2,85)
  await frame();await frame()
  const start=new DOMMatrix(plane.style.transform)
  fire('move',1,-80);fire('up',1,-80)
  await frame();await frame()
  const end=new DOMMatrix(plane.style.transform)
  if(Math.abs(end.e-start.e+30)>.1||scrollY!==initialY)throw Error('Lost remaining touch or leaked scroll')
  view.querySelector('[data-zoom=reset]').click()
  await frame()
 })
 await dragFromButton(page)
 console.log('PASS continuous touch pan starting on a map button')
 await page.setViewportSize({width:768,height:1024})
 await page.evaluate(()=>{scrollTo(0,0);document.querySelector('[data-path=cyber]').click()})
 await page.waitForSelector(ready)
 await page.evaluate(()=>document.fonts.ready)
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.waitForFunction(()=>document.querySelector('.map-window .wave-batch')?.width>1&&document.querySelector('.active .island')?.width>1)
 const timing=await page.evaluate(tabletPan)
 await page.waitForFunction(()=>!document.querySelector('[data-gesturing],.pan-cache'))
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.locator('[data-zoom=reset]').tap()
 console.log('PASS 768x1024 tablet pan, 320 moves in 20 frames, intervals (ms)',timing)
 await dragFromButton(page)
 for(const width of [768,1024,1280,1366]){
  await page.setViewportSize({width,height:1024})
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  await page.evaluate(checkLayout)
  if(width>1280)continue
  await page.locator('.tier summary').click()
  assert.ok(await page.locator('.tier[open] .tier-menu').evaluate(contained),'Tier scroll '+width)
  await page.keyboard.press('Escape')
  await page.locator('button.profile').tap()
  await page.waitForSelector('dialog[open]')
  assert.ok(await page.locator('dialog').evaluate(contained),'Dialog scroll '+width)
  await page.locator('dialog [data-action=close]').tap()
  await page.locator('nav [data-page=flask]').tap()
  await page.locator('.lab-book summary').tap()
  assert.ok(await page.locator('.lab-book[open]').evaluate(contained),'Lab scroll '+width)
  await page.keyboard.press('Escape')
  await page.locator('nav [data-page=map]').tap()
  await page.waitForSelector(ready)
 }
 await page.setViewportSize({width:360,height:800})
 console.log('PASS tablet controls and contained drawers')
 await page.evaluate(()=>document.querySelector('[data-path=cloud]').click())
 await page.waitForSelector(ready)
 console.log('PASS two-finger anchoring and coalesced camera movement')
 // Cycle to clear skies without changing the saved weather preference.
 for(let i=0;i<4;i++){
  await page.locator('[data-weather-pill]').evaluate(el=>el.click())
  if(await page.evaluate(()=>document.documentElement.dataset.weather==='clear'))break
 }
 assert.equal(await page.evaluate(()=>document.documentElement.dataset.weather),'clear')
 await page.locator('nav [data-page=garden]').tap()
 const garden=page.locator('#app[data-view=garden] .conservatory')
 const plant=garden.locator('[data-pot]').first()
 await plant.waitFor()
 assert.equal(new URL(page.url()).hash,'#/garden')
 assert.equal(await page.locator('dialog[open]').count(),0)
 await plant.tap()
 const inspector=garden.locator('.plant-card')
 await inspector.waitFor()
 assert.match(await inspector.locator('[data-zen-stage]').innerText(),/Sprout · Thirsty/)
 await inspector.locator('[data-zen=close]').tap()
 await inspector.waitFor({state:'hidden'})
 const water=garden.locator('[data-zen=water]')
 await water.tap()
 assert.equal(await water.getAttribute('aria-pressed'),'true')
 await plant.tap()
 assert.equal(await plant.getAttribute('data-mood'),'content')
 const remaining=await water.locator('small').innerText()
 await page.setViewportSize({width:768,height:1024})
 await plant.tap()
 assert.equal(await water.locator('small').innerText(),remaining)
 assert.equal(await plant.locator('.botanical').getAttribute('data-stage'),'1')
 await water.tap()
 await plant.tap()
 await inspector.waitFor()
 assert.match(await inspector.locator('[data-zen-stage]').innerText(),/Bud · Watered/)
 assert.deepEqual(errors,[])
 console.log('PASS standalone Garden touch inspection and watering across phone and tablet layouts')
}finally{await browser.close()}
