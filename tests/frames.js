// Test the production render loop on a 60 Hz display, outside parallel CI jobs.
import {fixture} from './fixture.js'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'

const server=spawn(process.execPath,['serve.js','--dist'],{stdio:['ignore','pipe','inherit']})
let browser
try{
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Port 4173 is busy')})])
  browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
  for(const mobile of [false,true]){
    const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:800},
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
      const result=await page.evaluate(async()=>{
        const frame=()=>new Promise(requestAnimationFrame)
        const record=async moving=>{
          const ds=[]
          let prev=await frame()
          for(let i=0;i<120;i++){
            if(moving&&i%30===0)document.querySelector('[data-zoom="'+(i%60?'reset':'in')+'"]').click()
            const t=await frame()
            ds.push(t-prev)
            prev=t
          }
          const fps=120000/ds.reduce((a,b)=>a+b,0)
          return {fps:+fps.toFixed(1),p95:+ds.sort((a,b)=>a-b)[113].toFixed(1),over25ms:ds.filter(v=>v>25).length}
        }
        const idle=await record(false),camera=await record(true)
        document.querySelector('.stage').scrollIntoView({block:'center',behavior:'instant'})
        await new Promise(resolve=>setTimeout(resolve,500))
        const bounds=document.querySelector('.figure').getBoundingClientRect()
        if(bounds.top<0||bounds.bottom>innerHeight)throw Error('Sandbox outside the viewport')
        return {idle,camera,sandbox:await record(false)}
      })
      console.log(mobile?'mobile':'desktop',track,JSON.stringify(result))
    }
    assert.deepEqual(errors,[])
    await page.close()
  }
}finally{
  await browser?.close()
  server.kill()
}
