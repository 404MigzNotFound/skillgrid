// Capture the same fixtures before and after a release. Never use an existing profile.
import {chromium} from 'playwright-core'
import {mkdirSync,existsSync,mkdtempSync,rmSync,copyFileSync,statSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
const tracks=['cyber','net','trade','ai','music','software','game','cloud']
const readme=process.argv[2]==='--readme'
const out=readme?'docs/media':process.argv[2]||'dist-checks'
mkdirSync(out,{recursive:true})
const b=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
try{
 if(readme)await captureReadme(b)
 else await comparison(b)
}finally{await b.close()}

async function comparison(b){
 const {fixture}=await import('./fixture.js')
 const p=await b.newPage({viewport:{width:1366,height:840},reducedMotion:'reduce'})
 await fixture(p,existsSync('dist/version.json')?'dist':'site')
 await p.goto('http://127.0.0.1:4173/')
 const click=s=>p.locator(s).first().click()
 const shot=async name=>{
   await p.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.querySelectorAll('.active img[src]'),i=>i.decode()))})
   await p.screenshot({path:out+'/'+name+'.png',animations:'disabled'})
 }
 for(const t of tracks){
   await click('[data-path="'+t+'"]')
   await shot(t)
   await click('[data-fly="1"]')
   await shot(t+'-locked')
 }
 await p.setViewportSize({width:390,height:844})
 await shot('phone')
 await p.setViewportSize({width:1366,height:840})
 for(const tab of ['flask','trophy']){await click('[data-page='+tab+']');await shot(tab)}
 await click('.profile')
 await shot('profile')
 for(const [name,count] of [['partial',3],['complete',24]]){
   await p.evaluate(n=>localStorage.setItem('skillgrid.progress.v1',JSON.stringify({done:Array.from({length:n},(_,i)=>'cloud-'+(i+1))})),count)
   await p.reload()
   await click('nav [data-page=map]')
   await click('[data-fly="0"]')
   await shot(name)
 }
}

// Use the production build in a fresh guest profile. Only the comparison
// fixtures above may fall back to the source preview.
async function captureReadme(browser){
 const scratch=mkdtempSync(join(tmpdir(),'skillgrid-tour-'))
 const p=await browser.newPage({viewport:{width:1660,height:1020},deviceScaleFactor:2})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const visit=async route=>{
   await p.goto('http://127.0.0.1:4173/#/'+route)
   await p.evaluate(async()=>{await document.fonts.ready})
   await p.waitForTimeout(1200)
 }
 const tool=name=>p.locator('[data-zen="'+name+'"]').click()
 const bed=p.locator('.zen-bed[data-ready]')
 const mapReady=async()=>{
   await p.locator('[data-fly="0"]').first().waitFor()
   await p.evaluate(async()=>Promise.all(Array.from(document.querySelectorAll('.active img[src]'),i=>i.decode())))
 }
 const shot=async (name,clip)=>{
   await p.mouse.move(2,2)
   const path=join(scratch,name+'.png')
   await p.screenshot({path,clip,scale:'device'})
   return path
 }
 try{
   if(!process.env.SKILLGRID_CAPTURE_SERVER){
     const {fixture}=await import('./fixture.js')
     await fixture(p,'dist')
   }
   await p.clock.install({time:new Date('2026-06-18T12:00:00')})
   await p.addInitScript(ids=>{
     if(localStorage.getItem('skillgrid.progress.v1'))return
     const done=ids.flatMap((id,k)=>Array.from({length:k?2:46},(_,i)=>id+'-'+(i+1)))
     localStorage.setItem('skillgrid.progress.v1',JSON.stringify({done,days:[1,2,3]}))
   },tracks)
   await visit('net')
   await mapReady()
   const hero=await shot('map')

   await visit('garden')
   await bed.waitFor({timeout:45000})
   await tool('out')
   await tool('out')
   await tool('music')
   await p.mouse.move(830,510)
   await p.mouse.wheel(0,-210)
   await p.waitForTimeout(500)
   // Pan from the pond, keeping the arches above the plants and the shelf below.
   await p.mouse.move(870,458)
   await p.mouse.down()
   await p.mouse.move(870,590,{steps:5})
   await p.mouse.up()
   await p.waitForTimeout(500)
   const day=await shot('sun')
   const light=p.getByRole('button',{name:/Lighting/})
   for(let i=0;i<3 && !await p.locator('html[data-theme=night]').count();i++)await light.click()
   await p.locator('html[data-theme=night]').waitFor()
   await p.waitForTimeout(1000)
   const night=await shot('lanterns')
   await light.click()
   await p.locator('html[data-theme=night]').waitFor({state:'detached'})
   await tool('music')

   // The Careers dialog normally covers the rewards. Capture the two views
   // separately at the same scale so both can be read side by side.
   await p.setViewportSize({width:1120,height:724})
   await visit('cyber/badges')
   await p.getByText('Trophy vault',{exact:true}).first().waitFor()
   const rewards=await shot('rewards',{x:0,y:0,width:1120,height:700})
   await p.getByText('Careers',{exact:true}).first().click()
   const dialog=p.locator('dialog[open]').first()
   await dialog.waitFor()
   await p.waitForTimeout(450)
   const career=await shot('roadmap',await dialog.boundingBox())
   await p.keyboard.press('Escape')
   await dialog.waitFor({state:'hidden'})

   await p.setViewportSize({width:1600,height:980})
   await visit('net')
   await mapReady()
   await recordTour(p,tool,bed,mapReady,scratch)
   if(errors.length)throw Error(errors.join('\n'))
   const media=[
     ['hero-island.png',hero],
     ['botanical-garden-day.png',day],
     ['botanical-garden-night.png',night],
     ['vault-achievements.png',rewards,career],
     ['demo-walkthrough.gif']
   ]
   for(const [name,...inputs] of media)encode(scratch,name,inputs)
   for(const [name] of media)copyFileSync(join(scratch,name),join(out,name))
 }finally{
   await p.close()
   rmSync(scratch,{recursive:true,force:true})
 }
}

async function recordTour(p,tool,bed,mapReady,scratch){
 let index=0
 const next=()=>join(scratch,String(index++).padStart(3,'0')+'.png')
 const frame=async (ticks=1)=>{
   const path=next()
   await p.screenshot({path,scale:'css'})
   for(let i=1;i<ticks;i++)copyFileSync(path,next())
 }
 const fly=p.locator('[data-fly="1"]').first()
 await frame(5)
 await fly.hover()
 await frame(3)
 await fly.click()
 await p.waitForTimeout(850)
 await frame(5)
 const music=p.locator('[data-path="music"]').first()
 await music.hover()
 await frame(3)
 await music.click()
 await mapReady()
 await p.waitForTimeout(750)
 await frame(5)
 const garden=p.locator('nav [data-page=garden]').first()
 await garden.hover()
 await frame(3)
 // Advance the Garden by one tenth of a second per capture, independent
 // of how long the host takes to encode a screenshot.
 await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+1500)))
 // A scheduled shower disables the can. Wait out the event if necessary.
 for(let i=0;i<8 && await p.locator('html[data-weather=rain]').count();i++)
   await p.clock.fastForward(241000)
 await garden.click()
 await p.clock.runFor(600)
 await bed.waitFor({timeout:45000})
 const flower=p.locator('[data-pot="0"]')
 const {x,y,width,height}=await flower.boundingBox()
 const cx=x+width/2,cy=y+height/2
 const tick=async()=>{
   await p.clock.runFor(100)
   await frame()
 }
 await frame(4)
 const can=await p.locator('[data-zen="water"]').boundingBox()
 await tool('water')
 for(let i=1;i<=6;i++){
   const f=i/6
   await p.mouse.move(cx*f+(can.x+can.width/2)*(1-f),cy*f+(can.y+can.height/2)*(1-f))
   await tick()
 }
 await p.mouse.click(cx,cy)
 for(let i=0;i<10;i++)await tick()
 await p.getByText('3 / 4',{exact:true}).first().waitFor({timeout:3000})
 await tool('move')
 await p.clock.runFor(180)
 await frame(3)
 await p.mouse.move(cx,cy)
 await p.mouse.down()
 for(let i=1;i<=9;i++){
   const f=i/9
   await p.mouse.move(cx+260*f,cy+(height/2+115)*f)
   await tick()
 }
 await p.mouse.up()
 await p.clock.runFor(200)
 await p.getByText(/Starling Pea moved/).first().waitFor({timeout:3000})
 await frame(5)
 await tool('out')
 await p.mouse.move(2,2)
 await p.clock.runFor(450)
 await frame(7)
}

// Lanczos downsampling and a palette per image keep fine lines legible.
// Retry with fewer pixels or colors before replacing any published asset.
function encode(scratch,name,inputs){
 const gif=!inputs.length
 const path=join(scratch,name)
 const source=gif?['-framerate','10','-i',join(scratch,'%03d.png')]:inputs.flatMap(file=>['-i',file])
 const options=gif?['-loop','0']:['-frames:v','1','-pix_fmt','pal8','-compression_level','9']
 const sizes=gif?[[800,256],[800,192],[800,128]]:[[1280,256],[1152,256],[1080,224],[1024,192]]
 for(const [width,colors] of sizes){
   const filter=(inputs.length===2?'[0:v][1:v]hstack=inputs=2,':'')+
     'scale='+width+':-2:flags=lanczos,split[a][b];[a]palettegen=max_colors='+colors+
     (gif?':stats_mode=diff':':reserve_transparent=0')+
     '[p];[b][p]paletteuse=dither=none:diff_mode=rectangle'
   execFileSync('ffmpeg',['-v','error','-y',...source,'-filter_complex_threads','1',
     '-filter_complex',filter,...options,path])
   const {size}=statSync(path)
   if(size<(gif?3500000:450000)){
     console.log(name,width+'px',size+' bytes')
     return
   }
 }
 throw Error(name+' exceeded its README size budget')
}
