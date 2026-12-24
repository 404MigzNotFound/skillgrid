import { solve } from './scenarios.js'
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
  const data=JSON.parse(readFileSync('dist/data/roadmap.json','utf8'))
  const path0=data.paths[0]
  await click('[data-view=list]')
  await click('[data-node=cyber-2]')
  await click('[data-open=cyber-2]')
  await click('[data-action=practice]')
  await click('[data-act="1"]')
  await click('[data-act="2"]')
  await click('[data-action=quiz]')
  await click(`[data-answer="${path0.nodes[1].quizzes[0].answer}"]`)
  await click('[data-action=next-question]')
  await click(`[data-answer="${path0.nodes[1].quizzes[1].answer}"]`)
  await click('[data-action=home]')
  assert.equal((await page.locator('.stats .xp').innerText()).trim(),'0 XP')
  await click('[data-open=cyber-1]')
  await click('[data-step="1"]')
  await click('[data-step="2"]')
  await click('[data-action=practice]')
  for(let i=0;i<4;i++)await click('[data-act="'+i+'"]')
  await click('[data-action=quiz]')
  await click('[data-answer="0"]')
  assert.ok(await page.locator('[data-answer="0"]').isDisabled())
  await click('[data-answer="1"]')
  await page.reload()
  await click('[data-open=cyber-1]')
  assert.ok((await page.locator('dialog .eyeline').innerText()).includes('2 / 2'))
  await click(`[data-answer="${path0.nodes[0].quizzes[1].answer}"]`)
  await click('[data-action=home]')
  await page.reload()
  await page.waitForSelector('[data-node=cyber-2].ready')
  assert.equal((await page.locator('.stats .xp').innerText()).trim(),'100 XP')
  await click('[data-page=flask]')
  for(const s of data.paths){
    await click('[data-path="'+s.id+'"]')
    for(const n of s.nodes){
      if(s.nodes.indexOf(n)%6===0)await click(`[data-tier="${data.levels.indexOf(n.level)}"]`)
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
  console.log('Navigation, locked practice, quiz resumption and 72 lab views passed.')

  // Play the complete course on a fresh browser profile.
  const learner=await browser.newPage({viewport:{width:390,height:844}})
  learner.setDefaultTimeout(6500)
  learner.on('pageerror',e=>errors.push(e.message))
  await learner.goto('http://127.0.0.1:4173/')
  const press=selector=>learner.locator(selector).first().click()
  let earned=0
  for(const s of data.paths){
    await press('[data-path="'+s.id+'"]')
    for(const n of s.nodes){
      await press('[data-open="'+n.id+'"]')
      assert.equal(await learner.locator('.walk button').count(),3,n.id)
      await press('[data-step="1"]')
      await press('[data-step="2"]')
      await press('[data-action=practice]')
      for(const move of solve(n)){
        if(Array.isArray(move)){
          const [key,v]=move
          await learner.locator(`[data-field="${key}"]`).evaluate((input,value)=>{
            input.value=String(value)
            input.dispatchEvent(new Event('input',{bubbles:true}))
          },v)
        }else await press(`#lab [data-act="${move}"]`)
      }
      await press('[data-action="quiz"]')
      await press(`[data-answer="${n.quizzes[0].answer}"]`)
      await press('[data-action="next-question"]')
      await press(`[data-answer="${n.quizzes[1].answer}"]`)
      await press('[data-action="home"]')
      earned+=n.xp
      assert.equal((await learner.locator('.stats .xp').innerText()).trim(),`${earned} XP`)
    }
    console.log('Completed',s.title,earned,'XP')
  }
  await learner.reload()
  await press('[data-page=trophy]')
  assert.equal(await learner.locator('.earned').count(),7)
  await press('[data-action=profile]')
  await press('[data-action=reset]')
  await press('[data-action=erase]')
  assert.equal((await learner.locator('.stats .xp').innerText()).trim(),'0 XP')
  assert.deepEqual(errors,[])
} finally {
  await browser?.close()
  server.kill()
}
