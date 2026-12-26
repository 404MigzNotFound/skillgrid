// Capture the same fixtures before and after a release. Never use an existing profile.
import {chromium} from 'playwright-core'
import {mkdirSync,existsSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {fixture} from './fixture.js'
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

// Real UI in an isolated guest context. Advance the browser clock to the
// next scheduled shower without forcing weather or writing to a user profile.
async function captureReadme(browser){
 const scratch=mkdtempSync(join(tmpdir(),'skillgrid-tour-'))
 const p=await browser.newPage({viewport:{width:1700,height:1000},deviceScaleFactor:2})
 const errors=[],frames=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const visit=async route=>{
   await p.goto('http://127.0.0.1:4173/#/'+route)
   await p.evaluate(async()=>{await document.fonts.ready})
   await p.waitForTimeout(1200)
 }
 const still=async name=>{
   await p.mouse.move(2,2)
   await p.screenshot({path:join(out,name+'.png'),scale:'device'})
 }
 const frame=async (seconds,settle=0)=>{
   if(settle)await p.waitForTimeout(settle)
   const file=frames.length+'.png'
   await p.screenshot({path:join(scratch,file),scale:'css'})
   frames.push({file,seconds})
 }
 const tool=name=>p.locator('[data-zen="'+name+'"]').click()
 try{
   await fixture(p,'site')
   await p.clock.install({time:new Date('2026-06-18T12:00:00')})
   await p.addInitScript(ids=>{
     if(localStorage.getItem('skillgrid.progress.v1'))return
     const done=ids.flatMap((id,k)=>Array.from({length:k?2:46},(_,i)=>id+'-'+(i+1)))
     localStorage.setItem('skillgrid.progress.v1',JSON.stringify({done,days:[1,2,3]}))
   },tracks)
   await visit('game')
   await p.locator('[data-fly="0"]').first().waitFor()
   await p.evaluate(async()=>Promise.all(Array.from(document.querySelectorAll('.active img[src]'),i=>i.decode())))
   await still('hero-island')
   await frame(1.6)
   for(const label of ['Recommended next','Project Phoenix']){
     await p.getByText(label,{exact:true}).first().click()
     await p.locator('dialog[open]').first().waitFor()
     await frame(1.8,420)
     await p.keyboard.press('Escape')
     await p.locator('dialog[open]').first().waitFor({state:'hidden'})
   }
   await visit('net/labs')
   await p.getByText('Practice labs',{exact:true}).first().waitFor()
   await frame(1.4)
   await visit('cyber/badges')
   await p.getByText('Trophy vault',{exact:true}).first().waitFor()
   await still('vault-achievements')
   await frame(1.3)
   await frame(.5,260)
   await visit('garden')
   const bed=p.locator('.zen-bed[data-ready]')
   await bed.waitFor({timeout:45000})
   await frame(1.1,900)
   await tool('in')
   await frame(.35,250)
   await tool('water')
   const flower=p.locator('[data-pot="0"]')
   await flower.hover()
   await frame(.45,180)
   await flower.click()
   for(let i=0;i<5;i++)await frame(.15,80)
   await tool('music')
   await p.mouse.move(2,2)
   await frame(1,850)
   await tool('fit')
   await p.waitForTimeout(450)
   await still('botanical-garden')
   const sun=await bed.locator('.clay-terrain').elementHandle()
   const light=p.getByRole('button',{name:/Lighting/})
   if((await light.getAttribute('aria-label')).includes('Auto'))await light.click()
   await light.click()
   await sun.waitForElementState('hidden',{timeout:45000})
   await p.locator('html[data-theme="night"]').waitFor()
   await frame(1.2,900)
   for(let i=0;i<32;i++){
     if(await p.locator('html[data-weather=rain]').count())break
     await p.clock.fastForward(241000)
   }
   await p.getByText('Rain-Watered',{exact:true}).first().waitFor()
   await frame(.25,700)
   await frame(.25,150)
   await frame(1.65,150)
   if(errors.length)throw Error(errors.join('\n'))
   // Variable holds retain movement during care without encoding hundreds
   // of almost identical full-screen frames on the map and in the Vault.
   const timeline=join(scratch,'tour.txt')
   writeFileSync(timeline,frames.map(f=>'file '+f.file+'\nduration '+f.seconds+'\n').join('')+
     'file '+frames.at(-1).file+'\n')
   execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',timeline,
     '-filter_complex_threads','1','-filter_complex',
     'scale=840:-2:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle',
     '-fps_mode','vfr','-loop','0',join(out,'demo-walkthrough.gif')])
 }finally{
   await p.close()
   rmSync(scratch,{recursive:true,force:true})
 }
}
