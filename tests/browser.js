import {fixture} from './fixture.js'
import {checkExpansion} from './expansion-browser.js'
import {checkIslands,checkBonus} from './music-browser.js'
import { solve } from './scenarios.js'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import {prepare,total} from '../site/course.js'
import {STORE} from '../site/core.js'
const data=prepare(JSON.parse(readFileSync('dist/data/roadmap.json','utf8')))
const nodes=data.paths.flatMap(s=>s.nodes)
for(const n of nodes){
  if(['music','workshop','experiment','applied'].includes(n.drill?.kind)){
    assert.equal(n.points.length,2)
    assert.ok(n.example)
    continue
  }
  const clip=readFileSync('dist/briefings/'+n.id+'.webm')
  assert.equal(clip.readUInt32BE(0),0x1a45dfa3,n.id+' missing WebM header')
}
// SHARD=<track id> walks one track. SHARD=final runs everything that is not a
// per-track walk. Without SHARD the whole suite runs in one process.
const shard=process.env.SHARD
const port=process.env.PORT||4173
const server=spawn(process.execPath,['serve.js','--dist'],{stdio:['ignore','pipe','inherit']})
const base='http://127.0.0.1:'+port+'/'
let browser
try{
  await new Promise((resolve,reject)=>{
    server.stdout.once('data',resolve)
    server.once('exit',()=>reject(Error('Preview server failed')))
  })
  browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
  const errors=[]
  const context=await browser.newContext({serviceWorkers:'block',reducedMotion:'no-preference'})
  await context.addInitScript(()=>{window.SKILLGRID_VARIANT=0})
  context.on('page',p=>{
    p.setDefaultTimeout(5500)
    p.on('pageerror',e=>errors.push(e.message))
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  })
  if(process.env.SKILLGRID_STATIC)await fixture(context)
  await context.route('**/config.js',route=>route.fulfill({contentType:'text/javascript',
    body:"export const SUPABASE_URL='',SUPABASE_ANON_KEY=''"}))
  const page=await context.newPage()
  const click=css=>page.locator(css).first().click()
  const action=k=>click('[data-action="'+k+'"]')
  const lab=k=>click('#lab [data-act="'+k+'"]')
  const go=async id=>{
    const n=nodes.find(n=>n.id===id)
    await page.goto(base+'#/'+id.split('-')[0]+'/'+id)
    await page.waitForSelector('[data-predict]')
    await click('[data-predict="'+n.quizzes[0].answer+'"]')
    await action('practice')
  }
  await page.goto(base)
  await page.waitForSelector('.canvas .node')
  await page.evaluate(()=>document.fonts.ready)
  // The preview must not touch the graded attempt or preload an entire media library.
  assert.equal(await page.locator('video').count(),0)
  assert.equal(await page.locator('.rank strong').textContent(),'Novice Analyst')
  // Rerouting must not wait for a previous animation, even within a single frame.
  await page.evaluate(()=>{
    const move=(selector,strip)=>{
      document.querySelector(selector).click()
      const ink=document.querySelector(strip+' .tab-ink')
      if(!ink?.getAnimations().some(a=>a.id==='tab-motion'))throw Error('Missing tab transition '+selector)
      if(getComputedStyle(ink).pointerEvents!=='none')throw Error('Blocked tab input')
    }
    move('nav [data-page=flask]','nav')
    move('nav [data-page=trophy]','nav')
    move('nav [data-page=map]','nav')
    move('[data-path=trade]','.paths')
    move('[data-path=cyber]','.paths')
    move('.switch [data-view=list]','.switch')
    move('.switch [data-view=map]','.switch')
    move('.parts button:last-child','.parts')
    move('.parts button:first-child','.parts')
  })
  await page.waitForSelector('.tab-ink',{state:'detached'})
  assert.equal(await page.locator('nav [aria-current]').getAttribute('data-page'),'map')
  assert.equal(await page.locator('.paths [aria-pressed=true]').getAttribute('data-path'),'cyber')
  await click('[data-layer="0"]')
  assert.match(await page.locator('.caption').innerText(),/transcript/)
  await click('[data-reset-figure]')
  assert.equal(await page.locator('[data-layer][aria-pressed=true]').count(),3)
  await click('[data-expand]')
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('.expanded').count(),0)
  await click('[data-sound]')
  await page.reload()
  await page.waitForSelector('[data-sound][aria-pressed=true]')
  await click('[data-sound]')
  await checkIslands(page)
  const camera=()=>page.locator('.canvas').evaluate(el=>el.style.transform)
  const home=await camera()
  await click('[data-zoom=in]')
  assert.notEqual(await camera(),home)
  const zoomed=await camera()
  const rect=await page.locator('.map-window').boundingBox()
  await page.mouse.move(rect.x+25,rect.y+100)
  await page.mouse.down()
  await page.mouse.move(rect.x+88,rect.y+130,{steps:4})
  await page.mouse.up()
  await page.waitForFunction(prev=>document.querySelector('.canvas').style.transform!==prev,zoomed)
  await click('[data-zoom=reset]')
  assert.equal(await camera(),home)
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.locator('.node[aria-pressed=true]').getAttribute('data-node'),data.paths[0].modules[1].id)
  assert.notEqual(await camera(),home)
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Enter')
  await page.waitForSelector('dialog[open] .stage')
  await click('dialog [data-brief]')
  await page.waitForFunction(()=>document.querySelector('video')?.readyState>=2)
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('video').count(),0)
  assert.ok(await page.locator('dialog').isVisible())
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('.xp').first().innerText(),'0 XP')
  await click('.tier summary')
  await click('[data-tier="2"]')
  assert.equal(await page.locator('.district.active.fog .boss').count(),1)
  await click('[data-path=cyber]')
  console.log('PASS camera, shortcuts, sound preference, isolated preview, lazy local briefing and fog')
  await click('[data-fly="1"]')
  assert.equal(await page.locator('.map-window').getAttribute('data-region'),'1')
  assert.notEqual(await camera(),home)
  await click('[data-fly="0"]')
  await click('.active [data-side]')
  assert.equal(await page.locator('.parts [aria-pressed=true]').getAttribute('data-part'),
    await page.locator('.active [data-side]').first().getAttribute('data-side'))
  await page.keyboard.press('d')
  assert.equal(await page.locator('.node[aria-pressed=true]').getAttribute('data-node'),data.paths[0].modules[1].id)
  await page.keyboard.press('a')
  await click('[data-path=net]')
  await click('[data-layer="5"]')
  assert.equal(await page.locator('.capsule text').textContent(),'L2')
  assert.equal(await page.locator('.capsule rect:visible').count(),4)
  await click('.run-toggle')
  await page.waitForFunction(()=>document.querySelector('.capsule text').textContent==='L1')
  await click('[data-path=trade]')
  await click('[data-run]')
  assert.equal(await page.locator('[data-run]').textContent(),'Play')
  await click('[data-speed]')
  assert.equal(await page.locator('[data-speed]').textContent(),'2×')
  await click('[data-order=stop]')
  await click('[data-run]')
  await page.waitForFunction(()=>document.querySelector('.caption').textContent.includes('filled'))
  await click('[data-path=ai]')
  const speed=()=>page.locator('.synapse').first().evaluate(el=>el.style.getPropertyValue('--speed'))
  const positive=await speed()
  await page.locator('.figure input').first().press('Home')
  assert.notEqual(await speed(),positive)
  assert.equal(await page.locator('.synapse').first().getAttribute('stroke'),'#227c88')
  await click('[data-page=trophy]')
  await click('#study-badges ~ .shelf [data-inspect]')
  await page.waitForSelector('dialog .sealed .medallion')
  await click('dialog [data-visit]')
  assert.equal(await page.locator('.path[aria-pressed=true]').getAttribute('data-path'),'cyber')
  console.log('PASS side quests, mini-map, WASD, capsule, trading replay, weights and badge navigation')
  for(const width of [1440,1024,820,390,320]){
    await page.setViewportSize({width,height:900})
    for(const path of data.paths){
      await click('[data-path="'+path.id+'"]')
      for(const [i,level] of data.levels.entries()){
        await page.locator('[data-tier="'+i+'"]').evaluate(el=>el.click())
        const info=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,count:document.querySelectorAll('.canvas .district.active .node').length,all:document.querySelectorAll('.canvas .node').length}))
        assert.equal(info.all,path.modules.length)
        assert.equal(info.count,path.modules.filter(m=>m.level===level).length)
        assert.ok(info.scroll<=width,path.id+' '+width+' overflow '+info.scroll)
      }
    }
    console.log('All maps fit',width)
  }
  const path0=data.paths[0]
  const module0=path0.modules.find(m=>m.lessons.length>1)
  const part=module0.lessons[1]
  await click('[data-path="'+path0.id+'"]')
  await click('[data-node="'+module0.id+'"]')
  await click('[data-part="'+part.id+'"]')
  await click('[data-open="'+part.id+'"]')
  assert.equal(new URL(page.url()).hash,'#/'+path0.id+'/'+part.id)
  await page.reload()
  await page.waitForSelector('[data-predict]')
  assert.equal(await page.locator('#dialog-title').innerText(),part.title)
  assert.deepEqual(await page.locator('dialog .certs span').allTextContents(),module0.certifications)
  await action('close')
  await page.goto(base+'#/'+path0.id+'/'+module0.id)
  await page.waitForSelector('[data-predict]')
  assert.equal(await page.locator('#dialog-title').innerText(),module0.lessons[0].title)
  await action('close')
  console.log('PASS module selection, lesson deep links and certification tags')
  await click('[data-view=list]')
  await go('cyber-1')
  await page.reload()
  await page.waitForSelector('#lab')
  await page.locator('[data-act="0"]').focus()
  await page.keyboard.press('Enter')
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'0')
  await page.keyboard.press('Tab')
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'1')
  await action('close')
  await go('net-2')
  for(const k of [2,1,0])await lab(k)
  assert.equal(await page.locator('[data-action=quiz],[data-action=case]').count(),0)
  await lab('reset')
  assert.equal(await page.locator('[data-action=resume]').count(),0)
  await action('close')
  await go('trade-2')
  for(const width of [320,390]){
    await page.setViewportSize({width,height:800})
    for(const key of ['prev','next']){
      const r=await page.locator('[data-act="'+key+'"]').boundingBox()
      assert.ok(r.width>=44&&r.height>=44)
    }
    await lab('next')
    assert.match(await page.locator('.readout').innerText(),/Open 92.*High.*Low.*Close 94/)
    await lab('prev')
  }
  await page.keyboard.press('Escape')
  await go('trade-5')
  await lab(1)
  for(let i=0;i<5;i++)await lab('next')
  assert.ok(await page.locator('[data-act=next]').isDisabled())
  await lab('reset')
  assert.equal(await page.locator('[data-action=resume]').count(),0)
  await action('close')
  await page.goto(base+'#/unknown/missing')
  await page.waitForSelector('.workspace')
  const second=await context.newPage()
  await second.goto(base)
  await second.waitForSelector('.workspace')
  const first=data.paths[0].nodes[0]
  await go(first.id)
  // Exercise a full multi-tab write, reload the checkpoint and reset from another tab.
  async function moves(p,n){
    await p.waitForFunction(()=>document.querySelector('dialog #lab')?.childElementCount && !document.querySelector('dialog [aria-busy="true"]'))
    await p.evaluate(sequence=>{
      for(const move of sequence){
        if(Array.isArray(move)){
          const [key,value]=move
          const el=document.querySelector('#lab [data-field="'+key+'"]')
          el.value=String(value)
          el.dispatchEvent(new Event('input',{bubbles:true}))
        }else if(String(move).startsWith('do:')){
          const cmd=move.slice(3),[name,v]=cmd.split('=')
          const target=document.querySelector('dialog [data-cmd="'+cmd+'"]')
          if(target)target.click()
          else if(['on','off'].includes(v)){
            const toggle=document.querySelector('dialog [data-cmd^="'+name+'="]')
            if(toggle?.getAttribute('aria-pressed')!==String(v==='on'))throw Error('Wrong toggle '+name)
          }else{
            const knob=document.querySelector('dialog [data-knob="'+name+'"]')
            if(!knob)throw Error('Missing workshop control '+cmd)
            knob.value=v
            knob.dispatchEvent(new Event('input',{bubbles:true}))
          }
        }else if(String(move).startsWith('play:')){
          const value=move.slice(5)
          const studio=document.querySelector('dialog .studio')
          const key=studio.querySelector('[data-play="'+value+'"]')
          if(key)key.click()
          else for(let j=0;j<Math.abs(Number(value));j++){
            studio.querySelector('[data-acc="'+Math.sign(Number(value))+'"]').click()
          }
        }else document.querySelector('#lab [data-act="'+move+'"]').click()
      }
    },solve(n))
  }
  await moves(page,first)
  await action('case')
  await click('[data-case="0"]')
  if(!await page.locator('[data-action=quiz]').count())await click('[data-case="1"]')
  await action('quiz')
  await page.reload()
  await click('[data-answer="'+first.quizzes[1].answer+'"]')
  await second.waitForFunction(v=>document.querySelector('.stats .xp').textContent.trim()===v,first.xp+' XP')
  await second.locator('[data-path=net]').click()
  await page.reload()
  await page.waitForSelector('.workspace')
  assert.equal((await page.locator('.stats .xp').innerText()).trim(),first.xp+' XP')
  await go(first.id)
  await moves(page,first)
  await action('restart')
  assert.equal(await page.locator('[data-action=case]').count(),0)
  assert.equal((await page.locator('.stats .xp').innerText()).trim(),first.xp+' XP')
  for(const key of ['profile','reset','erase'])await second.locator('[data-action="'+key+'"]').first().click()
  await page.waitForFunction(()=>!document.querySelector('dialog').open&&document.querySelector('.stats .xp').textContent.trim()==='0 XP')
  await second.close()
  console.log('PASS two tabs, hash recovery, locked practice, checkpoint, focus, reset and OHLC')
  await page.setViewportSize({width:320,height:840})
  await click('[data-page=flask]')
  await page.setViewportSize({width:1280,height:800})
  await page.waitForSelector('.lab-choice')
  await page.setViewportSize({width:320,height:840})
  await page.waitForSelector('.lab-book:not([open]) summary')
  await click('.lab-book summary')
  await click('[data-lab="'+first.id+'"]')
  // Reproduce the first CIA card at phone width, including a retry and a
  // motion preference change while the exercise is open.
  await click('[data-quick="'+first.id+'"]')
  await page.waitForSelector('#lab [data-act]')
  const [a,b]=first.drill.items
  // A miss moves only the chosen button. Repeated taps restart the nudge
  // without queuing animations or blocking another response.
  await page.evaluate(wrong=>{
    const button=document.querySelector('#lab [data-act="'+wrong+'"]')
    for(let i=0;i<2;i++){
      button.click()
      const shakes=document.getAnimations().filter(a=>a.id==='retry-shake')
      if(shakes.length!==1||shakes[0].effect.target!==button||button.disabled)throw Error('Incorrect retry target')
      if(!document.querySelector('#lab .readout').textContent.includes('Try again'))throw Error('Missing retry hint')
    }
  },(a.answer+1)%first.drill.options.length)
  assert.equal(await page.locator('#lab .check-stamp').count(),0)
  await page.evaluate(answer=>{
    document.querySelector('#lab [data-act="'+answer+'"]').click()
    const animations=document.querySelector('#lab').getAnimations({subtree:true}).map(a=>a.animationName)
    for(const expected of ['stamp','answer-pop','fill-step','spark']){
      if(!animations.includes(expected))throw Error('Missing correct feedback '+expected)
    }
  },a.answer)
  await page.emulateMedia({reducedMotion:'reduce'})
  await lab('next')
  await page.evaluate(wrong=>{
    document.querySelector('#lab [data-act="'+wrong+'"]').click()
    if(document.getAnimations().some(a=>a.id==='retry-shake'))throw Error('Shook with reduced motion enabled')
  },(b.answer+1)%first.drill.options.length)
  await lab(b.answer)
  assert.equal(await page.locator('#lab .correct .check-stamp').count(),1)
  assert.equal(await page.locator('#lab .sparks').count(),0)
  assert.equal(await page.locator('#lab').evaluate(el=>el.getAnimations({subtree:true}).length),0)
  await action('close')
  await click('nav [data-page=trophy]')
  assert.equal(await page.locator('.tab-ink').count(),0)
  await click('nav [data-page=flask]')
  await page.emulateMedia({reducedMotion:'no-preference'})
  console.log('PASS rapid tab changes, retry shakes, success animation and reduced motion')
  await click('[data-timed="'+first.id+'"]')
  await page.waitForSelector('.countdown')
  // The clock checks the actual deadline, including when a tab was suspended.
  await page.evaluate(()=>{
    const then=performance.now()
    performance.now=()=>then+600000
  })
  await page.waitForFunction(()=>document.querySelector('#dialog-title')?.textContent==='Time’s up')
  await page.evaluate(()=>delete performance.now)
  await action('close')
  assert.doesNotMatch(await page.locator('.record').first().textContent(),/Best/)
  let earned=0
  const walk=shard==='final'?[]:data.paths.filter(p=>!shard||p.id===shard)
  assert.ok(shard==='final'||walk.length,'Unknown shard '+shard)
  for(const path of walk){
    earned=shard?0:earned
    await click('[data-path="'+path.id+'"]')
    // A shard opens a track directly, so wait for its content to arrive.
    await page.waitForSelector('.labcard .figure:not([aria-busy]) svg',{state:'attached',timeout:30000})
    for(const n of path.nodes){
      try{
        for(const mode of ['quick','timed']){
          const journal=()=>page.evaluate(()=>Object.entries(localStorage).filter(([key])=>key.startsWith('skillgrid.progress.')).sort())
          const before=await journal()
          await page.evaluate(({id,index})=>{
            document.querySelector('[data-tier="'+index+'"]').click()
            document.querySelector('[data-lab="'+id+'"]').click()
          },{id:n.id,index:data.levels.indexOf(n.level)})
          await page.waitForSelector('.labcard .figure:not([aria-busy]) svg',{state:'attached'})
          await page.evaluate(({id,mode})=>{
            const button=document.querySelector('[data-'+mode+'="'+id+'"]')
            const preview=button.closest('article').querySelector('.figure')
            if(!preview.querySelector('svg')||!preview.querySelector('input,button'))throw Error('Missing playable lab preview')
            button.click()
          },{id:n.id,mode})
          await page.waitForSelector(mode==='quick'?'.free':'.countdown')
          await moves(page,n)
          assert.equal(await page.locator('#dialog-title').textContent(),'Mission clear')
          assert.deepEqual(await journal(),before)
          if(n===first&&mode==='timed'){
            await click('[data-share-time]')
            const link=await page.locator('[aria-label="Challenge link"]').inputValue()
            const friend=await context.newPage()
            await friend.goto(link)
            await friend.waitForSelector('[data-target]')
            assert.equal(await friend.locator('.countdown').count(),0)
            await friend.click('dialog [data-timed]')
            await friend.waitForSelector('.countdown')
            await moves(friend,n)
            assert.match(await friend.locator('.result [role=status]').innerText(),/shared time|Exact tie/)
            await friend.close()
            assert.deepEqual(await journal(),before)
          }
          await page.evaluate(()=>document.querySelector('dialog [data-action=close]').click())
          const record=await page.locator('.labcard:has([data-timed="'+n.id+'"]) .record').textContent()
          if(mode==='timed')assert.match(record,/Best/)
          else assert.doesNotMatch(record,/Best/)
        }
        await page.evaluate(({n,index})=>{
          const press=s=>{
            const el=document.querySelector(s)
            if(!el||el.disabled)throw Error('Missing or disabled '+s)
            el.click()
          }
          press('[data-tier="'+index+'"]')
          press('[data-lab="'+n.id+'"]')
          press('[data-open="'+n.id+'"]')
          const preview=document.querySelector('dialog .figure')
          if(!preview.querySelector('svg')||!preview.querySelector('button,input'))throw Error('Missing interactive preview')
          if(preview.scrollWidth>preview.clientWidth+1)throw Error('Preview width '+preview.scrollWidth+' vs '+preview.clientWidth)
          const knob=preview.querySelector('input,button')
          if(knob.matches('input')){
            knob.value=knob.max
            knob.dispatchEvent(new Event('input',{bubbles:true}))
          }else knob.click()
          press('dialog [data-reset-figure]')
          const q=n.quizzes[0]
          for(const i of [0,1,2].filter(i=>i!==q.answer)){
            const choice=document.querySelector('[data-predict="'+i+'"]')
            choice.click()
            if(!choice.getAnimations().some(a=>a.id==='retry-shake'))throw Error('Missing prediction retry')
            if(document.querySelector('dialog [role=status]').textContent!==q.hints[i])throw Error('Prediction hint')
          }
          if(document.querySelector('dialog .check-stamp'))throw Error('Reward for a wrong prediction')
          press('[data-predict="'+q.answer+'"]')
          if(!document.querySelector('.answers .correct .check-stamp'))throw Error('Missing prediction feedback')
          press('[data-action=practice]')
          const el=document.querySelector('dialog')
          if(!document.querySelector('#lab').innerHTML||el.scrollWidth>el.clientWidth+1)throw Error('Lab width '+el.scrollWidth+' vs '+el.clientWidth)
        },{n,index:data.levels.indexOf(n.level)})
        await moves(page,n)
        earned+=n.xp
        await page.evaluate(({n,earned,boss})=>{
          const press=s=>document.querySelector(s).click()
          if(!document.querySelector('dialog .check-stamp'))throw Error('Missing lab feedback')
          press('[data-action=case]')
          press('[data-case="0"]')
          if(!document.querySelector('[data-action=quiz]')){
            if(!document.querySelector('[data-case="0"]').getAnimations().some(a=>a.id==='retry-shake'))throw Error('Missing case retry')
            press('[data-case="1"]')
          }
          if(!document.querySelector('.answers .correct .check-stamp'))throw Error('Missing case feedback')
          press('[data-action=quiz]')
          const q=n.quizzes[1]
          for(const i of [0,1,2].filter(i=>i!==q.answer)){
            const choice=document.querySelector('[data-answer="'+i+'"]')
            choice.click()
            if(!choice.getAnimations().some(a=>a.id==='retry-shake'))throw Error('Missing quiz retry')
            if(document.querySelector('dialog [role=status]').textContent!==q.hints[i])throw Error('Final hint')
          }
          press('[data-answer="'+q.answer+'"]')
          if(document.querySelector('.stats .xp').textContent.trim()!==earned+' XP')throw Error('XP mismatch')
          if(!!document.querySelector('.victory .prize')!==boss)throw Error('Incorrect boss reward')
          if(!document.querySelector('.burst'))throw Error('Missing reward')
          press('[data-action=home]')
          press('[data-page=flask]')
        },{n,earned,boss:path.nodes.filter(v=>v.level===n.level).at(-1)===n})
      }catch(e){throw Error(n.id+' '+e.message)}
    }
    console.log('Completed',path.title,earned,'XP')
  }
  if(shard&&shard!=='final'){
    assert.deepEqual(errors,[])
  }else{
  if(shard){
    // The track shards earn these; seed the same finished state for the closing checks.
    await page.evaluate(([key,state])=>{localStorage.clear();localStorage.setItem(key,state)},[STORE,JSON.stringify({
      done:nodes.map(n=>n.id),scores:Object.fromEntries(nodes.map(n=>[n.id,2])),
      days:[]})])
    earned=total(nodes)
  }
  await page.reload()
  await page.waitForSelector('.labcard')
  await click('[data-page=trophy]')
  assert.equal(await page.locator('.earned').count(),data.paths.length+3)
  assert.equal(await page.locator('article.unlocked').count(),data.paths.length*data.levels.length)
  assert.equal(await page.locator('.rank strong').textContent(),'Principal Architect')
  assert.equal(earned,total(nodes))
  for(const width of [320,375,390,491,740]){
    await page.setViewportSize({width,height:800})
    const fits=await page.evaluate(()=>{
      const streak=document.querySelector('.streak').lastChild
      const saved=streak.textContent
      streak.textContent='365'
      const box=selector=>document.querySelector(selector).getBoundingClientRect()
      const inside=['.brand','.stats','nav','.profile','.rank strong'].every(s=>{
        const r=box(s)
        return r.top>=0&&r.bottom<=box('.top').bottom&&r.left>=0&&r.right<=innerWidth
      })
      streak.textContent=saved
      return inside
    })
    assert.ok(fits,'Player header clipped at '+width)
  }
  await page.setViewportSize({width:320,height:840})
  await click('article.unlocked button')
  assert.match(await page.locator('dialog .exhibit small').innerText(),/Unlocked/)
  await action('close')
  console.log('PASS all '+nodes.length+' Quick Play and Timed runs, timer expiry, isolated progress and 32 boss unlocks')
  await checkBonus(page,earned)
  await action('profile');await action('reset');await action('erase')
  assert.equal((await page.locator('.stats .xp').innerText()).trim(),'0 XP')
  await page.setViewportSize({width:360,height:800})
  await checkExpansion(page,data)
  const account=await browser.newPage({serviceWorkers:'block',viewport:{width:360,height:800}})
  account.on('pageerror',e=>errors.push(e.message))
  if(process.env.SKILLGRID_STATIC)await fixture(account)
  await account.route('**/config.js',route=>route.fulfill({contentType:'text/javascript',
    body:"export const SUPABASE_URL='https://fixture.supabase.co',SUPABASE_ANON_KEY='sb_publishable_fixture'"}))
  await account.route('**/supabase-sdk.js',route=>route.fulfill({contentType:'text/javascript',path:'tests/mock-client.js'}))
  await account.goto(base)
  const step=selector=>account.locator(selector).first().click()
  await step('button.profile')
  await step('[data-sync-action=import]')
  await account.locator('.code-area textarea').fill('SG1.W1siY3liZXItY2lhIl0sW10se30seyJjeWJlci1jaWEiOjF9LHt9LCJjeWJlciJd.12vcydz')
  await step('[data-sync-action=merge]')
  await account.getByText('Merged successfully.',{exact:false}).waitFor()
  await step('[data-sync-action=github]')
  await account.getByText('Synced to Cloud').waitFor()
  assert.equal(await account.locator('.sync-stats b').nth(2).innerText(),'2')
  assert.equal(await account.locator('.sync-stats b').last().innerText(),'3 / 4')
  await step('[data-sync-action=logout]')
  await account.getByText('Local Only').waitFor()
  assert.equal(await account.locator('.sync-stats b').nth(2).innerText(),'0')
  await step('.email-access summary')
  await account.locator('#account-auth input[name=email]').fill('learner@example.invalid')
  await account.locator('#account-auth input[name=password]').fill('test-fixture-only')
  await step('#account-auth button[value=login]')
  await account.getByText('Synced to Cloud').waitFor()
  assert.equal(await account.locator('.sync-stats b').nth(2).innerText(),'2')
  console.log('PASS backup import, guest merge, cloud restore and account separation with mock auth')
  assert.deepEqual(errors,[])
  console.log('PASS',nodes.length,'labs and',nodes.length*4,'distractor hints')
  }
}finally{
  await browser?.close()
  server.kill()
}
