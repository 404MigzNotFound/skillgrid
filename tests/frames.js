// Test the production render loop on a 60 Hz display, outside parallel CI jobs.
import {fixture} from './fixture.js'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'

// Use the same 120-frame window for button zooms and continuous drags.
// Keep the mouse pressed in Chromium during a drag. Dispatch one move
// per frame in the page so protocol round trips don't pace the test.
async function record({mode,x,y,width}){
 const frame=()=>new Promise(requestAnimationFrame)
 const ds=[],view=document.querySelector('.map-window')
 const plane=view.querySelector('.canvas')
 const island=view.querySelector('.active .island'),initial=island.width
 const start=plane.style.transform
 let changed=false
 let prev=await frame()
 for(let i=0;i<120;i++){
  if(mode==='camera'&&i%30===0)document.querySelector('[data-zoom="'+(i%60?'reset':'in')+'"]').click()
  if(mode==='drag'){
   const t=i/119*Math.PI*4
   view.dispatchEvent(new PointerEvent('pointermove',{
    pointerId:1,pointerType:'mouse',isPrimary:true,buttons:1,bubbles:true,
    clientX:x-width*.18*(1-Math.cos(t)),clientY:y+18*Math.sin(t)
   }))
  }
  const now=await frame()
  ds.push(now-prev)
  prev=now
  if(plane.style.transform!==start)changed=true
  if(island.width<initial)throw Error('Island lost resolution during '+mode)
 }
 if((mode==='camera'||mode==='drag')&&!changed)throw Error('Stationary camera during '+mode)
 const fps=120000/ds.reduce((a,b)=>a+b,0)
 return {fps:+fps.toFixed(1),p95:+ds.sort((a,b)=>a-b)[113].toFixed(1),over25ms:ds.filter(v=>v>25).length}
}

const server=spawn(process.execPath,['serve.js','--dist'],{stdio:['ignore','pipe','inherit']})
let browser
try{
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Port 4173 is busy')})])
  browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
  for(const mobile of [false,true]){
    const page=await browser.newPage({serviceWorkers:'block',viewport:mobile?{width:390,height:844}:{width:1280,height:800},
      isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1,reducedMotion:'no-preference'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    if(process.env.SKILLGRID_STATIC)await fixture(page)
    await page.goto('http://127.0.0.1:4173/')
    await page.waitForSelector('.stage')
    await page.evaluate(()=>document.fonts.ready)
    for(const track of ['cyber','net','trade','ai','music','software','game','cloud']){
      await page.locator('[data-path="'+track+'"]').click()
      await page.evaluate(async()=>{
        window.scrollTo({top:0,behavior:'instant'})
        await Promise.all([...document.querySelectorAll('.active img')].map(el=>el.decode()))
      })
      await page.waitForTimeout(850)
      const idle=await page.evaluate(record,{mode:'idle'})
      const camera=await page.evaluate(record,{mode:'camera'})
      const box=await page.locator('.map-window').boundingBox()
      const x=box.x+box.width*.58,y=box.y+box.height*.45
      await page.mouse.move(x,y)
      await page.mouse.down()
      const drag=await page.evaluate(record,{mode:'drag',x,y,width:box.width})
      await page.mouse.up()
      await page.evaluate(()=>document.querySelector('.stage').scrollIntoView({block:'center',behavior:'instant'}))
      await page.waitForTimeout(500)
      await page.evaluate(()=>{
        const bounds=document.querySelector('.figure').getBoundingClientRect()
        if(bounds.top<0||bounds.bottom>innerHeight)throw Error('Sandbox outside the viewport')
      })
      const result={idle,camera,drag,sandbox:await page.evaluate(record,{mode:'sandbox'})}
      console.log(mobile?'mobile':'desktop',track,JSON.stringify(result))
    }
    assert.deepEqual(errors,[])
    await page.close()
  }
}finally{
  await browser?.close()
  server.kill()
}
