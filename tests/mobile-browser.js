import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fixture} from './fixture.js'
import {prepare} from '../site/course.js'
import {prepare as prepareBuilt} from '../dist/course.js'
import {layout} from '../site/layout.js'
import {markers} from '../site/markers.js'

const data=prepare(JSON.parse(readFileSync('site/data/roadmap.json')))
const built=prepareBuilt(JSON.parse(readFileSync('dist/data/roadmap.json')))
const flatten=course=>course.paths.flatMap(p=>p.nodes)
const expectedLessons=flatten(data),liveLessons=flatten(built)
assert.equal(liveLessons.length,expectedLessons.length)
for(const [i,n] of expectedLessons.entries()){
 assert.equal(JSON.stringify(liveLessons[i]),JSON.stringify(n),'Compiled lesson mismatch '+n.id)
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
 await page.goto('http://127.0.0.1:4173/')
 const ready='.map-window:not([data-baking]) .active .island'
 await page.waitForSelector(ready)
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
 })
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
 console.log('PASS continuous touch pan starting on a map button')
 await page.click('nav [data-page=trophy]')
 await page.locator('[data-g=island]').first().evaluate(b=>b.click())
 await page.waitForSelector('.plot-board')
 await page.evaluate(async()=>{
  const board=document.querySelector('.plot-board'),plot=board.querySelector('.terrain')
  const pieces=[...plot.querySelectorAll('[data-piece]')],grid=[...plot.children]
  const source=pieces.find(p=>p.dataset.piece==='1')
  const point=(x,y)=>new DOMPoint(340+(x-y)*43,135+(x+y)*22).matrixTransform(board.getScreenCTM())
  const fire=(el,type,x,y)=>{
   const p=point(x,y)
   el.dispatchEvent(new PointerEvent('pointer'+type,{pointerId:91,button:0,pointerType:'touch',bubbles:true,clientX:p.x,clientY:p.y}))
  }
  // Synthetic events have no platform pointer to capture.
  board.setPointerCapture=()=>{}
  fire(source,'down',0,2)
  for(let i=0;i<32;i++)fire(board,'move',i%5,2)
  await new Promise(requestAnimationFrame)
  if(grid.some(el=>!el.isConnected))throw Error('Drag rebuilt the inventory')
  fire(board,'move',4,2)
  fire(board,'up',6,6)
  delete board.setPointerCapture
  const moved=()=>plot.querySelector('[data-piece][transform="translate(340,399)"]')
  if(!moved()||plot.querySelectorAll('[data-piece]').length!==pieces.length)throw Error('Lost item on final touch')
  document.querySelector('[data-do=undo]').click()
  if(moved())throw Error('Undo failed')
  document.querySelector('[data-do=redo]').click()
  if(!moved())throw Error('Redo failed')
 })
 assert.deepEqual(errors,[])
 console.log('PASS two-finger anchoring, coalesced camera movement, item identity, final drop, undo and redo')
}finally{await browser.close()}
