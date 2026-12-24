import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
const server=spawn(process.execPath,['serve.js','--dist'],{stdio:['ignore','pipe','inherit']})
let browser
try {
  await new Promise((resolve,reject)=>{
    server.stdout.once('data',resolve)
    server.once('exit',()=>reject(Error('Preview server failed')))
  })
  browser=await chromium.launch({channel:'chrome',headless:true})
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(!r.ok() && r.status()>=400)errors.push(r.url())})
  page.setDefaultTimeout(7500)
  await page.goto('http://127.0.0.1:4173/')
  const click=css=>page.locator(css).first().click()
  await page.waitForSelector('.canvas .node')
  await page.evaluate(()=>document.fonts.ready)
  for(const width of [1440,1024,820,390,320]){
    await page.setViewportSize({width,height:900})
    const info=await page.evaluate(()=>({
      scroll:document.documentElement.scrollWidth,
      count:document.querySelectorAll('.canvas .node').length,
      height:Math.round(document.querySelector('.workspace').getBoundingClientRect().bottom)
    }))
    console.log({width,...info})
    assert.equal(info.count,6)
    assert.ok(info.scroll<=width)
  }
  await click('[data-view=list]')
  await click('[data-node=cyber-2]')
  await click('[data-open=cyber-2]')
  await click('[data-act="1"]')
  await click('[data-act="2"]')
  assert.equal(await page.locator('[data-action=quiz]').count(),0)
  await click('[data-action=resume]')
  for(let i=0;i<4;i++)await click('[data-act="'+i+'"]')
  await click('[data-action=quiz]')
  await click('[data-answer="0"]')
  await click('[data-answer="1"]')
  await click('[data-action=home]')
  await page.reload()
  await page.waitForSelector('[data-node=cyber-2].ready')
  assert.equal(await page.locator('.stats .xp').innerText().then(t=>t.trim()),'100 XP')
  await click('[data-page=flask]')
  const data=JSON.parse(readFileSync('dist/data/roadmap.json','utf8'))
  for(const s of data.paths){
    await click('[data-path="'+s.id+'"]')
    for(const n of s.nodes){
      await click('[data-open="'+n.id+'"]')
      assert.ok(await page.locator('#lab').innerHTML())
      const overflow=await page.locator('dialog').evaluate(el=>el.scrollWidth-el.clientWidth)
      assert.ok(overflow<=1,n.id+' dialog overflow '+overflow)
      await page.keyboard.press('Escape')
    }
  }
  await click('[data-page=trophy]')
  assert.equal(await page.locator('.earned').count(),1)
  assert.deepEqual(errors,[])
  console.log('Navigation, quiz, persistence and 24 lab views passed.')
} finally {
  await browser?.close()
  server.kill()
}
