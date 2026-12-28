import {chromium} from 'playwright-core'
import {mkdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {fixture} from './fixture.js'
import {answers} from './answers.js'
import {cases,tracks} from '../site/cases.js'
import {prepare} from '../site/course.js'
const data=prepare(JSON.parse(readFileSync('dist/data/roadmap.json','utf8')))
const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
const out=process.env.CAPTURE
if(out)mkdirSync(out,{recursive:true})
const page=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce',viewport:{width:1366,height:850}})
const errors=[]
page.setDefaultTimeout(15000)
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
const first=s=>page.locator(s).first()
const click=async s=>{await first(s).evaluate(el=>el.click())}
const action=(a,v)=>click('button[data-do="'+a+'"]'+(v===undefined?'':'[data-val="'+v+'"]'))
const close=()=>click('dialog [data-action=close]')
const tab=name=>click('nav [data-page="'+name+'"]')
const panel=async name=>{
 await click('[data-g="'+name+'"]')
 await page.waitForSelector('dialog .grove')
}
const gardenReady=async()=>{
 await page.waitForSelector('#app[data-view=garden] .conservatory [data-pot] .botanical')
 assert.equal(new URL(page.url()).hash,'#/garden')
 assert.equal(await first('nav [aria-current=page]').getAttribute('data-page'),'garden')
 assert.equal(await page.locator('dialog[open]').count(),0)
 assert.equal(await first('.conservatory h1').innerText(),'Botanical Garden')
 const terrain=await page.waitForSelector('.zen-bed[data-ready] canvas.clay-terrain')
 assert(await terrain.evaluate(canvas=>{
   const {width,height}=canvas
   return width>1&&height>1&&canvas.getContext('2d').getImageData(width>>1,height>>1,1,1).data[3]>0
 }),'Garden terrain must be painted before deployment')
 assert.equal(await page.locator('.zen-tools [data-zen]').count(),4)
}
const openGarden=async()=>{await tab('garden');await gardenReady()}
const snap=async name=>{if(out)await page.screenshot({path:out+'/'+name+'.png',animations:'disabled'})}
const fit=async name=>{
 const overflow=await page.evaluate(()=>Array.from(document.querySelectorAll('html,dialog[open],.grove,.zen-tools')).filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>[el.tagName,el.scrollWidth,el.clientWidth]))
 assert.deepEqual(overflow,[],name+' '+JSON.stringify(overflow))
}
// Drive the shipped Garden with real browser hit testing. Use fresh guest
// contexts for purchases and a copy of the capstone guest for two-pot swaps.
async function verifySanctuary(width,height,touch,capstones){
 const viewport={width,height},name=width+'x'+height+(touch?' touch':' mouse')
 const failures=[]
 async function visit(storageState){
   const tab=await browser.newPage({viewport,hasTouch:touch,isMobile:touch,storageState,
     serviceWorkers:'block',reducedMotion:'no-preference'})
   tab.setDefaultTimeout(20000)
   tab.on('pageerror',error=>failures.push(error.message))
   tab.on('console',msg=>{if(msg.type()==='error')failures.push(msg.text())})
   tab.on('response',r=>{if(r.status()>=400)failures.push(r.status()+' '+r.url())})
   await fixture(tab)
   await tab.clock.install()
   await tab.goto('http://127.0.0.1:4173/#/garden')
   return tab
 }
 const ready=async tab=>{
   await tab.waitForSelector('.zen-bed[data-ready] [data-pot="0"] .botanical')
   assert.equal(new URL(tab.url()).hash,'#/garden')
   assert.deepEqual(await tab.evaluate(()=>({width:innerWidth,height:innerHeight})),viewport)
 }
 const press=async locator=>touch?locator.tap():locator.click()
 const point=async locator=>locator.evaluate(el=>{
   const r=el.getBoundingClientRect()
   return {x:r.left+r.width/2,y:r.top+r.height/2}
 })
 const zoom=tab=>tab.locator('.zen-bed').evaluate(b=>Number(b.dataset.zoom))
 const zoomOut=async tab=>{
   const before=await zoom(tab)
   await press(tab.locator('[data-zen=out]'))
   await tab.waitForFunction(z=>Number(document.querySelector('.zen-bed').dataset.zoom)<z,before)
 }
 const overview=async tab=>{
   while(await zoom(tab)>.55)await zoomOut(tab)
   assert.equal(await zoom(tab),.55,name+' full island view')
 }
 const position=locator=>locator.evaluate(el=>[el.parentElement.style.left,el.parentElement.style.top])
 const app=await visit()
 const find=s=>app.locator(s)
 const tool=id=>find('[data-zen="'+id+'"]')
 const funds=async()=>Number((await find('[data-funds]').innerText()).replace(/\D/g,''))
 const hint=()=>find('.zen-hint').innerText()
 const climate=()=>app.evaluate(()=>[document.documentElement.dataset.weather,document.querySelector('.conservatory').dataset.climate])
 const camera=()=>find('.zen-bed').evaluate(b=>b.style.transform)
 const pot=find('[data-pot="0"]')
 const effect=async selector=>assert(await find(selector).evaluateAll(nodes=>
   nodes.some(el=>el.getAnimations().some(a=>a.id==='sanctuary-action'))),name+' missing '+selector)
 try{
   await ready(app)
   assert.equal(await zoom(app),1.2,name+' opening zoom')
   const opening=await camera()
   const center=await point(pot)
   assert(center.x>0&&center.x<width&&center.y>0&&center.y<height,name+' starter plant in view')
   const sky=await climate()
   assert.deepEqual(sky,['clear','clear'])
   const pill=find('[data-weather-pill]')
   assert.equal(await pill.getAttribute('role'),'status')
   if(await pill.isVisible())await press(pill)
   await pill.evaluate(b=>b.click())
   assert.deepEqual(await climate(),sky)
   assert.equal(await find('dialog[open]').count(),0)
   // Distant beacons are outside the opening pond view. Use the actual
   // zoom controls before checking every landmark with browser hit testing.
   await overview(app)
   const misses=await find('.landmark').evaluateAll(buttons=>buttons.flatMap(b=>{
     const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
     const stack=document.elementsFromPoint(x,y)
     return stack[0]===b&&stack.filter(e=>e.matches('.landmark')).length===1?[]:
       [[b.title,Math.round(x),Math.round(y),stack[0]?.className]]
   }))
   assert.deepEqual(misses,[],name+' blocked landmarks '+JSON.stringify(misses))
   const balance=await funds()
   await press(tool('orrery'))
   assert.equal(await funds(),balance+2)
   await effect('.star-map')
   for(const wind of ['vane','turbine']){
     await press(tool(wind))
     assert.match(await hint(),/Wind gust/)
     await effect('.wind-streak')
     await effect(wind==='vane'?'.vane-arrow':'.wind-spin')
     assert.deepEqual(await climate(),sky)
   }
   for(let i=1;i<=3;i++){
     await press(tool('chime'))
     assert((await hint()).includes(i===3?'Harmonic Bloom':i+' / 3'))
   }
   await effect('.bloom-wave')
   const lamps=tool('lantern')
   assert(await lamps.count()>=2)
   for(const lamp of await lamps.all()){
     const before=await lamp.getAttribute('aria-pressed')
     await press(lamp)
     assert.notEqual(await lamp.getAttribute('aria-pressed'),before)
   }
   await press(tool('fountain'))
   assert.match(await hint(),/Lucky splash|Make a wish/)
   await effect('.splash-wave')
   console.log('PASS',name,'1.2x opening, 0.55x overview, landmarks, all lanterns, three-chime bloom, read-only weather')
   await press(tool('fit'))
   await app.waitForFunction(view=>document.querySelector('.zen-bed').style.transform===view,opening)

   const start=await point(pot),original=await position(pot),view=await camera()
   // Start on the canopy over the pond, then drag across the bank and down.
   const rect=await pot.boundingBox()
   const destination={x:start.x+rect.width*.26,y:rect.y+rect.height}
   const session=touch?await app.context().newCDPSession(app):null
   const send=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
   const moveTo=({x,y})=>touch?send('touchMove',{x,y}):app.mouse.move(x,y,{steps:5})
   if(touch)await send('touchStart',start)
   else{await app.mouse.move(start.x,start.y);await app.mouse.down()}
   await moveTo({...start,x:start.x+22})
   await app.waitForSelector('.drag-pot')
   if(touch){
     const ring=find('.zen-landing')
     assert(await ring.evaluate(el=>el.classList.contains('is-over')),name+' horizontal drag must keep the pot on the bank')
     const base=await point(ring)
     assert(Math.abs(base.y-destination.y)<rect.height*.1,name+' pot base jumped to the fingertip')
   }
   await moveTo(destination)
   // The first move can already be valid. Wait for the new preview before release.
   if(touch)await app.waitForFunction(y=>{
     const r=document.querySelector('.zen-landing.is-over')?.getBoundingClientRect()
     return r&&r.top+r.height/2>y
   },destination.y+rect.height*.25)
   else await app.waitForSelector('.zen-landing.is-over')
   if(touch)await send('touchEnd')
   else await app.mouse.up()
   await app.waitForSelector('.drag-pot',{state:'detached'})
   assert.match(await hint(),/moved\./)
   assert.equal(await camera(),view)
   const moved=await position(pot)
   assert.notDeepEqual(moved,original)
   if(touch){
     const end=await point(pot)
     assert(Math.hypot(end.x-destination.x,end.y-destination.y)<3,name+' touch drop lost its grab point')
     await send('touchStart',end)
     await moveTo({x:end.x-28,y:end.y})
     await app.waitForSelector('.drag-pot')
     await send('touchCancel')
     await app.waitForSelector('.drag-pot',{state:'detached'})
     assert.equal(await find('.zen-landing,[data-lifted]').count(),0)
     assert.deepEqual(await position(pot),moved)
     assert.equal(await camera(),view)
   }
   assert(await app.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('skillgrid.garden.layout.')&&JSON.parse(localStorage[k]).welcome)))
   await press(pot)
   const glaze=find('[data-glaze="1"]')
   await press(glaze)
   const checkGlaze=async()=>{
     assert.equal(await glaze.getAttribute('aria-pressed'),'true')
     assert.equal(await find('.glaze-title').innerText(),'Sage Celadon')
     // The live pot uses the selected clay gradient on the HiDPI plant layer.
     assert.equal(await pot.getAttribute('data-finish'),'1')
     await app.waitForFunction(()=>{
       const canvas=document.querySelector('canvas.clay-plants')
       const box=canvas.getBoundingClientRect(),r=document.querySelector('[data-pot="0"]').getBoundingClientRect()
       // Sample the body of the starter pot below the soil, above the stone base.
       const x=(r.left+r.width/2-box.left)*canvas.width/box.width
       const y=(r.top+r.height*.85-box.top)*canvas.height/box.height
       const [red,green,blue,alpha]=canvas.getContext('2d').getImageData(x,y,1,1).data
       return alpha===255&&green>red&&blue>red
     })
   }
   await checkGlaze()
   await app.reload()
   await ready(app)
   assert.deepEqual(await position(pot),moved)
   await press(pot)
   await checkGlaze()
   await press(tool('close'))
   console.log('PASS',name,'pot drag without camera drift, saved terrace position and rendered glaze')

   // Grow a coin naturally, then press the plant rather than the floating button.
   await press(tool('music'))
   await app.waitForSelector('.zen-position:has([data-zen=coin]) [data-pot="0"]')
   const before=await funds()
   await press(pot)
   assert.equal(await funds(),before+2)
   assert.equal(await tool('coin').count(),0)
   await effect('.garden-spark[data-color=coin]')
   await press(tool('close'))
   await press(tool('music'))
   console.log('PASS',name,'direct harvest, +2 HUD balance and coin particles')

   // A second finger must hand the pending drag off to the camera.
   const anchor=await point(pot),initial=await camera()
   if(touch){
     const finger={...anchor,id:1}
     await send('touchStart',finger)
     await send('touchStart',finger,{x:anchor.x+54,y:anchor.y,id:2})
     await send('touchMove',finger,{x:anchor.x+98,y:anchor.y,id:2})
     await send('touchEnd')
   }else{
     await app.mouse.move(anchor.x,anchor.y)
     await app.mouse.wheel(0,-180)
   }
   await app.waitForFunction(old=>document.querySelector('.zen-bed').style.transform!==old,initial)
   assert.deepEqual(await position(pot),moved)
   assert.equal(await find('.drag-pot,[data-lifted]').count(),0)
   await press(tool('fit'))
   await app.waitForFunction(old=>document.querySelector('.zen-bed').style.transform===old,initial)

   // Run the real scheduler with a controlled random stream and elapsed time.
   // No application test hooks, direct event setters or weather clicks.
   const drops=await tool('water').locator('small').innerText()
   for(const [event,roll] of [['rain',.1],['mist',.5],['leaves',.9],['clear',.1]]){
     await app.evaluate(r=>{window.savedRandom=Math.random;Math.random=()=>r},roll)
     try{await app.clock.fastForward(240100)}
     finally{await app.evaluate(()=>{Math.random=window.savedRandom;delete window.savedRandom})}
     await app.waitForSelector('.conservatory[data-climate='+event+']')
     assert.deepEqual(await climate(),[event,event])
     if(event==='rain'){
       assert(await tool('water').isDisabled())
       assert.equal(await tool('water').locator('small').innerText(),'Rain-Watered')
       assert.equal(await find('[data-pot]:not([data-watered])').count(),0)
       assert(await find('[data-raining] .basin-ring').count()>0)
       await overview(app)
       await press(tool('vane'))
       assert.deepEqual(await climate(),['rain','rain'])
     }else{
       assert(await tool('water').isEnabled())
       assert.equal(await tool('water').locator('small').innerText(),drops)
     }
     if(event==='mist')assert(await find('canvas.clay-terrain').evaluate(canvas=>{
       const ctx=canvas.getContext('2d')
       return getComputedStyle(canvas).filter==='none'&&ctx.imageSmoothingEnabled&&ctx.imageSmoothingQuality==='high'
     }))
   }
   console.log('PASS',name,'camera zoom, automatic event timing, free rain hydration and clear mist rendering')
 }finally{await app.close()}

 const multi=await visit(capstones)
 try{
   await ready(multi)
   // The second courtyard pot is beyond the right edge on narrow screens.
   if(touch)await zoomOut(multi)
   const a=multi.locator('[data-pot="0"]'),b=multi.locator('[data-pot="1"]')
   await b.waitFor()
   const from=await position(a),to=await position(b)
   assert.notEqual(from[0],to[0])
   await press(multi.locator('[data-zen=move]'))
   await press(a)
   await multi.waitForSelector('[data-lifted]')
   await press(b)
   assert.match(await multi.locator('.zen-hint').innerText(),/Plants swapped/)
   assert.equal((await position(a))[0],to[0])
   assert.equal((await position(b))[0],from[0])
   const swapped=[await position(a),await position(b)]
   await multi.reload()
   await ready(multi)
   assert.deepEqual([await position(a),await position(b)],swapped)
 }finally{await multi.close()}
 assert.deepEqual(failures,[],name+' '+JSON.stringify(failures))
 console.log('PASS',name,'tap-to-swap and reload, zero console, runtime or response errors')
}
async function solve(id){
 await page.evaluate(answer=>{
  const els=Array.from(document.querySelectorAll('#controls [data-i]'))
  if(els.length!==answer.length)throw Error('Missing controls')
  for(const [i,el] of els.entries()){el.value=answer[i];el.dispatchEvent(new Event('input',{bubbles:true}))}
 },answers[id])
 await action('run')
 await page.waitForSelector('dialog .result')
}
try{
 await fixture(page)
 await page.goto('http://127.0.0.1:4173/')
 await page.waitForSelector('.active .island')
 await page.evaluate(async()=>{
  const {parse,experiment,query}=await import('./free.js')
  for(let i=0;i<32;i++)parse(JSON.stringify(experiment(i)))
  for(const invalid of ['null','{}',JSON.stringify({...experiment(1),nodes:[['script',3,4]]}),JSON.stringify({...experiment(1),links:[[9,0]]}),JSON.stringify({...experiment(3),x:[3]})]){
   let rejected=false
   try{parse(invalid)}catch{rejected=true}
   if(!rejected)throw Error('Invalid experiment accepted')
  }
  if(query('select name from people where id=2')!=='Bo')throw Error('Bad query model')
 })
 if(!process.env.FOG_ONLY){
 await panel('next');await snap('next');await action('place')
 for(let i=0;i<12;i++){
  const level=data.levels[Math.floor(i/3)],ns=data.paths[0].nodes.filter(n=>n.level===level),n=[ns[0],ns[Math.floor(ns.length/2)],ns.at(-1)][i%3]
  await action('choose',n.quizzes[i%2].answer)
 }
 await action('use');assert.equal(await first('dialog [data-predict]').count(),1)
 await click('[data-clue]');await close()
 await page.reload();await page.waitForSelector('.active .island')
 assert.equal((await first('.stats .xp').innerText()).trim(),'0 XP')
 await tab('trophy')
 for(const id of ['radar','career','portfolio','bosses']){
  await panel(id);await fit(id);await snap(id)
  if(id==='radar')for(const t of tracks)await action('track',t)
  if(id==='career')for(let i=1;i<8;i++)await page.selectOption('#career',{index:i})
  if(id==='portfolio'){
   const [f]=await Promise.all([page.waitForEvent('download'),action('export')])
   assert(!/user_id|supabase|skillgrid\.auth|SG4Z?\./i.test(readFileSync(await f.path(),'utf8')))
  }
  await close()
 }
 console.log('PASS placement, career routes, mastery and portfolio privacy')
 await openGarden()
 const firstPot='[data-pot="0"]'
 assert.equal(await first('[data-weather-pill]').getAttribute('role'),'status')
 const mood=()=>first(firstPot).getAttribute('data-mood')
 const stage=()=>first(firstPot+' .botanical').getAttribute('data-stage')
 assert.equal(await mood(),'thirsty')
 assert.equal(await stage(),'0')
 await click(firstPot)
 await page.waitForSelector('.plant-card:not([hidden]) .plant-info')
 assert.match(await first('[data-plant-name]').innerText(),/Starling Pea/)
 assert.match(await first('[data-zen-source]').innerText(),/Welcome gift/)
 await click('[data-zen=close]')
 await click('[data-zen=water]');await click(firstPot)
 assert.equal(await stage(),'1')
 assert.equal(await mood(),'content')
 const remaining=await first('[data-zen=water] small').innerText()
 await click(firstPot)
 assert.equal(await first('[data-zen=water] small').innerText(),remaining)
 assert.equal(await stage(),'1')
 assert.equal(await page.locator('.care-fx').count(),0,'Respect reduced motion')
 await click('[data-zen=music]')
 assert.equal(await mood(),'happy')
 assert.equal(await first('[data-zen=music]').getAttribute('aria-pressed'),'true')
 await click('[data-zen=music]')
 assert.equal(await mood(),'content')
 await page.reload()
 await gardenReady()
 assert.equal(await stage(),'1')
 assert.equal(await mood(),'content')
 assert.equal(await first('[data-zen=water] small').innerText(),remaining)
 await snap('conservatory')
 console.log('PASS Garden routing, inspector, moods, care limits and persistence')
 await tab('flask')
 for(const t of tracks){
  await click('[data-path='+t+']');await panel('missions')
  for(const m of cases.filter(m=>m.track===t)){
   await action('start',m.id)
   await action('run');await action('hint')
   if(m.id===25)await snap('scenario')
   await solve(m.id)
   await action('next')
  }
  await close();await panel('sandbox')
  await action('step');await action('undo');await action('redo');await action('pause');await action('pause')
  await action('example');await action('reset')
  await first('.grove details:has(#title) summary').evaluate(el=>el.click())
  await action('save');await page.waitForFunction(()=>document.querySelector('#file-status').textContent.startsWith('Saved'))
  await action('duplicate');await page.waitForFunction(()=>document.querySelector('#saved').options.length>=2)
  await action('load');await page.waitForSelector('.simulator')
  if(t==='net'){await action('add',2);await action('link',1);await action('link',3);await action('test');await snap('network')}
  await close()
 }
 console.log('PASS 32 scenario repairs, eight free experiment editors, IndexedDB and validation')
 await tab('trophy')
 const campaigns=await page.evaluate(async()=>(await import('./missions.js')).campaigns)
 for(const [i,[,,ids]] of campaigns.entries()){
  await panel('bosses');await action('start',i)
  for(const [k,id] of ids.entries()){
   if(k===1){await close();await panel('bosses');await action('start',i)}
   await action('start',k);await solve(id);await action('next')
  }
  await close()
 }
 await panel('portfolio');await action('cert',0);await page.waitForSelector('button[data-do=save]')
 const [pdf]=await Promise.all([page.waitForEvent('download'),action('save')])
 assert.equal(readFileSync(await pdf.path()).subarray(0,5).toString(),'%PDF-')
 await snap('certificate');await close()
 console.log('PASS 8 capstones with resumable stages and printable PDF')
 const capstones=await page.context().storageState()
 const gardenFailures=[]
 for(const [width,height,touch] of [[1280,800,false],[390,844,true]]){
   try{await verifySanctuary(width,height,touch,capstones)}
   catch(error){console.error('Garden '+width+'x'+height,error);gardenFailures.push(error)}
 }
 if(gardenFailures.length)throw gardenFailures[0]
 await tab('map');await panel('daily');await action('open',0)
 const correct=await page.evaluate(async()=>{
  const {prepare}=await import('./course.js'),d=prepare(await (await fetch('./data/roadmap.json')).json())
  return d.paths.flatMap(t=>t.nodes).find(n=>n.quizzes[0].question===document.querySelector('.grove h3').textContent).quizzes[0].answer
 })
 await action('pick',correct);await close()
 const xp=await first('.stats .xp').textContent()
 await panel('daily');await action('open',0);await action('pick',correct);await close()
 assert.equal(await first('.stats .xp').textContent(),xp)
 await panel('daily')
 const title=await first('button[data-do=weekly]').textContent()
 await action('weekly');await solve(cases.find(m=>m.title===title).id);await close()
 await panel('daily')
 assert.match(await first('.grove').textContent(),/Badge earned/)
 await action('settings')
 await page.selectOption('[data-setting=sprig]','hidden')
 await page.selectOption('[data-setting=weather]','off')
 await action('back')
 await page.reload()
 await page.waitForSelector('.active .island')
 assert.equal(await page.locator('.active .path-guide').count(),0)
 await panel('daily');await action('settings')
 await page.selectOption('[data-setting=sprig]','always');await action('back')
 await page.reload();await page.waitForSelector('.active .path-guide')
 console.log('PASS weekly mission, seasonal award and companion visibility after reload')
 }
 // A fresh guest has all four-tier route endings locked, including the placement track.
 await page.evaluate(()=>localStorage.clear())
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.reload();await page.waitForSelector('.active .island')
 for(const t of tracks){
  await click('[data-path='+t+']')
  await click('[data-fly="3"]')
  // A full crossing can take longer under software rendering. Still require visible fog.
  await page.waitForSelector('.district.active.fog .mist i',{timeout:60000})
  const samples=await page.evaluate(async()=>{
   const fog=document.querySelector('.active .mist'),banks=[...fog.children]
   const {cloudBank}=await import('./living.js')
   const ps=[0,1,2,3].map(()=>({state:'done'}))
   if(cloudBank('net',0,ps,4)!=='')throw Error('Mastered fog')
   if(getComputedStyle(fog).overflow!=='visible')throw Error('Inner clipping')
   let count=0
   for(const el of banks){
    const anim=el.getAnimations()[0]
    if(!anim)throw Error('Missing cloud animation')
    const timing=anim.effect.getTiming()
    anim.pause()
    for(const phase of [0,.25,.5,.75,1,1.25,1.5,1.75,2]){
     // Use a complete forward/reverse cycle after the negative start offsets.
     anim.currentTime=(phase+2)*timing.duration+timing.delay
     if(getComputedStyle(el).transform==='none')throw Error('Cloud drift '+phase+' '+anim.animationName+' '+JSON.stringify(timing))
     count++
    }
    const puffs=[...el.style.backgroundImage.matchAll(/radial-gradient\((?:ellipse )?([\d.]+)% ([\d.]+)%(?: at ([\d.]+)% ([\d.]+)%)?,/g)]
    if(puffs.length!==6)throw Error('Missing gradients '+el.style.backgroundImage)
    for(const match of puffs){
     const [,w,h,x=50,y=50]=match.map(n=>n===undefined?undefined:Number(n))
     if(x-w<=0||y-h<=0||x+w>=100||y+h>=100)throw Error('Nonzero alpha at bank edge')
    }
   }
   return count
  })
  assert(samples>=54)
  await page.evaluate(()=>{
   const btn=id=>document.querySelector('[data-zoom='+id+']')
   for(const dir of ['out','in']){
    let i=0
    while(!btn(dir).disabled&&i++<16){
     btn(dir).click()
     const mist=document.querySelector('.active .mist'),art=mist.parentElement
     if(mist.offsetWidth!==art.offsetWidth||mist.offsetHeight!==art.offsetHeight)throw Error('Drift off island')
    }
    if(!btn(dir).disabled)throw Error('Zoom limits')
   }
   btn('reset').click()
  })
 }
 console.log('PASS 8 tracks, zoom limits, cloud animation cycles and transparent margins')
 await page.emulateMedia({reducedMotion:'reduce'})
 for(const width of [320,360,390,430,768,820,1024,1366,1440,1920]){
  await page.setViewportSize({width,height:850})
  await tab('map');await fit('map '+width)
  await tab('flask');await fit('labs '+width)
  await panel('sandbox');await fit('sandbox '+width);await close()
  await panel('missions');await fit('missions '+width);await close()
  await tab('trophy');await fit('vault '+width)
  for(const name of ['radar','portfolio','career']){await panel(name);await fit(name+' '+width);await close()}
  await openGarden()
  await fit('garden '+width)
  const clipped=await page.locator('.zen-tools button').evaluateAll(buttons=>buttons.some(b=>{
   const {left,right,top,bottom}=b.getBoundingClientRect()
   return left<0||right>innerWidth||top<0||bottom>innerHeight||!b.contains(document.elementFromPoint((left+right)/2,(top+bottom)/2))
  }))
  assert(!clipped,'Garden tools obscured at '+width)
  if(width===320)await snap('mobile')
 }
 assert.deepEqual(errors,[])
 console.log('PASS daily reward deduplication, all ten viewport widths and clean browser console')
}finally{await browser.close()}
