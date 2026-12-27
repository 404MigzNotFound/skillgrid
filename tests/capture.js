// Capture the same fixtures before and after a release. Never use an existing profile.
import {chromium} from 'playwright-core'
import {mkdirSync,existsSync,mkdtempSync,rmSync,copyFileSync,statSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
const tracks=['cyber','net','trade','ai','music','software','game','cloud']
const tourOnly=process.argv[2]==='--walkthrough'
const readme=tourOnly||process.argv[2]==='--readme'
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
   if(process.env.SKILLGRID_CAPTURE_SERVER!=='1'){
     const {fixture}=await import('./fixture.js')
     await fixture(p,'dist')
   }
   await p.clock.install({time:new Date('2026-06-18T12:00:00')})
   await p.addInitScript(ids=>{
     if(localStorage.getItem('skillgrid.progress.v1'))return
     const done=ids.flatMap((id,k)=>Array.from({length:k?2:46},(_,i)=>id+'-'+(i+1)))
     localStorage.setItem('skillgrid.progress.v1',JSON.stringify({done,days:[1,2,3]}))
   },tracks)
   const media=[]
   if(!tourOnly){
     const stills=await captureStills()
     for(const [name,...inputs] of stills){
       encodeStill(scratch,name,inputs)
       media.push(name)
     }
   }
   await recordTour(p,scratch,visit,mapReady,bed,tool)
   if(errors.length)throw Error(errors.join('\n'))
   const gif='demo-walkthrough.gif'
   encodeTour(scratch,gif)
   for(const name of [...media,gif])copyFileSync(join(scratch,name),join(out,name))
 }finally{
   await p.close()
   rmSync(scratch,{recursive:true,force:true})
 }

 async function captureStills(){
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

   return [
     ['hero-island.png',hero],
     ['botanical-garden-day.png',day],
     ['botanical-garden-night.png',night],
     ['vault-achievements.png',rewards,career]
   ]
 }
}


// Sample game timers and browser animations at the same 24 Hz. Slow PNG
// compression on the capture host must never skip or duplicate a pose.
async function recordTour(p,scratch,visit,mapReady,bed,tool){
 const cdp=await p.context().newCDPSession(p)
 const view=width=>cdp.send('Emulation.setDeviceMetricsOverride',{
   width,height:width*28/45,deviceScaleFactor:900/width,mobile:false
 })
 await view(1620)
 await visit('ai')
 await mapReady()
 await p.getByText(/Preparing your journey/i).first().waitFor({state:'detached'})
 await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+1000)))
 await cdp.send('Animation.enable')
 await cdp.send('Animation.setPlaybackRate',{playbackRate:0})
 let index=0,x=440,y=615,down=false
 const time=i=>Math.round(i*1000/24)
 const advance=async ms=>{
   await p.clock.runFor(ms)
   await p.evaluate(dt=>{
     for(const anim of document.getAnimations()){
       if(anim.playState==='running' && anim.currentTime!==null)anim.currentTime+=dt
     }
   },ms)
 }
 const frame=async (visible=true)=>{
   await advance(time(index+1)-time(index))
   // Headless Chrome omits the OS pointer. Draw its position in a noninteractive
   // top layer so the captured pointer also follows drags inside modal dialogs.
   await p.evaluate(({x,y,visible,down})=>{
     let cursor=document.getElementById('tour-pointer')
     if(!cursor){
       cursor=document.createElement('div')
       cursor.id='tour-pointer'
       cursor.popover='manual'
       cursor.style.cssText='position:fixed;inset:0 auto auto 0;margin:0;padding:0;border:none;background:none;pointer-events:none'
       cursor.innerHTML='<svg width="34" height="42" viewBox="0 0 34 42"><path d="M3 3L30 23L18 24L24 36L17 39L11 26L3 34Z" fill="#203d36" stroke="#fff9ea" stroke-width="3" stroke-linejoin="round"/></svg>'
       document.body.append(cursor)
     }
     const modal=document.querySelector('dialog[open]')
     if(cursor.modal!==modal){
       cursor.hidePopover()
       cursor.modal=modal
     }
     if(!cursor.matches(':popover-open'))cursor.showPopover()
     cursor.style.visibility=visible?'visible':'hidden'
     cursor.style.transformOrigin='top left'
     cursor.style.transform='translate('+(x-3)+'px,'+(y-3)+'px) scale('+(down ? 0.8 : 1)+')'
   },{x,y,visible,down})
   const path=join(scratch,String(index).padStart(3,'0')+'.png')
   const {data}=await cdp.send('Page.captureScreenshot',{format:'png',optimizeForSpeed:true})
   const png=Buffer.from(data,'base64')
   if(png.readUInt32BE(16)!==900 || png.readUInt32BE(20)!==560)throw Error('Unexpected capture dimensions')
   writeFileSync(path,png)
   index++
 }
 const until=async (end,visible=true)=>{while(index<end)await frame(visible)}
 const point=async loc=>{
   const b=await loc.boundingBox()
   if(!b)throw Error('Missing tour target '+loc)
   return [b.x+b.width/2,b.y+b.height/2]
 }
 const glide=async (end,target,visible=true)=>{
   const [tx,ty]=Array.isArray(target)?target:await point(target)
   const sx=x,sy=y,start=index
   while(index<end){
     const t=(index-start+1)/(end-start),f=t*t*(3-2*t)
     x=sx+(tx-sx)*f
     y=sy+(ty-sy)*f
     await p.mouse.move(x,y)
     await frame(visible)
   }
 }
 const press=async()=>{await p.mouse.down();down=true}
 const release=async()=>{await p.mouse.up();down=false}
 const click=async()=>{await press();await frame();await release()}

 // 0–2 s. Follow the island, then switch from AI to Networking.
 await p.mouse.move(x,y)
 await until(4)
 await press()
 await glide(16,[372,638])
 await release()
 await glide(28,p.locator('[data-path=net]').first())
 await click()
 await advance(680)
 await mapReady()
 await glide(47,p.getByText('Start quest',{exact:true}).first())
 await click()



 // 2–3.8 s. Match a card, then cut to the same lesson's final quiz.
 const dialog=p.locator('dialog[open]').last()
 const item=text=>dialog.getByText(text,{exact:true}).first()
 const choose=async loc=>{await loc.click();await advance(170)}
 await advance(550)
 const card=dialog.getByText(/Bridge Wi-Fi clients/).first()
 const origin=await point(card)
 x=origin[0]
 y=origin[1]
 await p.mouse.move(x,y)
 await until(52)
 await press()
 await glide(65,item('Access point'))
 await release()
 await until(70)
 await dialog.getByText(/Correct\. The access point/).first().waitFor()
 await choose(item('A · An access point'))
 await choose(item('Start exercise →'))
 for(const answer of ['Access point','Switch','Router','Router']){
   await choose(dialog.getByText(answer,{exact:true}).last())
   if(await item('Next card →').count())await choose(item('Next card →'))
 }
 await choose(item('Try an unseen case →'))
 const wireless=/wireless bridge/i.test(await dialog.innerText())
 await choose(dialog.getByText(wireless?/· Access point$/:/· Router$/).first())
 await choose(item('Take quiz →'))
 await advance(380)
 await glide(76,dialog.getByText(/· A switch forwarding table$/))
 await click()
 await advance(240)
 await dialog.getByText('Quest complete',{exact:true}).waitFor()
 await until(91)
 await item('Back to skill tree').click()
 await advance(450)

 // 3.8–5.2 s. Flip security layers in the live practice lab.
 await p.goto('http://127.0.0.1:4173/#/cyber/labs')
 await advance(750)
 const layer=name=>p.getByRole('button',{name}).first()
 await glide(98,layer(/^Integrity/))
 await click()
 await until(105)
 await glide(110,layer(/^Availability/))
 await click()
 await glide(124,p.locator('nav [data-page=trophy]').first())
 await click()

 // 5.2–6.8 s. Keep the unlocked specimens in view before opening Careers.
 await view(1125)
 await advance(740)
 await p.getByText('Trophy vault',{exact:true}).first().waitFor()
 await glide(135,p.getByText('Firstlight Crocus',{exact:true}).first())
 await glide(147,p.getByText('Careers',{exact:true}).first())
 await click()
 await advance(460)
 await dialog.getByText('Career paths',{exact:true}).first().waitFor()
 await glide(163,[542,255])
 await p.keyboard.press('Escape')
 await advance(350)


 // 6.8–9 s. Pan from the koi pond, water the pea and light the beacons.
 await view(1440)
 await p.locator('nav [data-page=garden]').first().click()
 await advance(750)
 await bed.waitFor({timeout:45000})
 const lighting=layer(/Lighting/)
 if((await lighting.getAttribute('aria-label')).includes('Auto'))await lighting.click()
 for(let i=0;i<8 && await p.locator('html[data-weather=rain]').count();i++)
   await p.clock.fastForward(241000)
 x=730
 y=395
 await p.mouse.move(x,y)
 await p.mouse.wheel(0,235)
 await advance(550)
 x=708
 y=310
 await p.mouse.move(x,y)
 await press()
 await glide(170,[656,352])
 await release()
 await glide(180,p.locator('[data-zen=water]'))
 await tool('water')
 await glide(189,p.locator('[data-pot="0"]'),false)
 await p.mouse.click(x,y)
 await until(196,false)
 await p.getByText('3 / 4',{exact:true}).first().waitFor()
 await glide(202,lighting)
 await frame()
 const night=p.locator('html[data-theme=night]')
 for(let i=0;i<3 && !await night.count();i++){
   await lighting.click()
   await advance(200)
 }
 await night.waitFor({timeout:3000})
 await until(216,false)
 if(index!==216)throw Error('Expected nine seconds of footage at 24 fps')
}

// Lanczos downsampling and a palette per image keep fine lines legible.
// Retry with fewer pixels or colors before replacing any published asset.
function encodeStill(scratch,name,inputs){
 const path=join(scratch,name)
 const source=inputs.flatMap(file=>['-i',file])
 const options=['-frames:v','1','-pix_fmt','pal8','-compression_level','9']
 const sizes=[[1280,256],[1152,256],[1080,224],[1024,192]]
 for(const [width,colors] of sizes){
   const filter=(inputs.length===2?'[0:v][1:v]hstack=inputs=2,':'')+
     'scale='+width+':-2:flags=lanczos,split[a][b];[a]palettegen=max_colors='+colors+
     ':reserve_transparent=0[p];[b][p]paletteuse=dither=none:diff_mode=rectangle'
   execFileSync('ffmpeg',['-v','error','-y',...source,'-filter_complex_threads','1',
     '-filter_complex',filter,...options,path])
   const {size}=statSync(path)
   if(size<450000){
     console.log(name,width+'px',size+' bytes')
     return
   }
 }
 throw Error(name+' exceeded its README size budget')
}


// Downsample the 900×560 frames and train a single palette on changing pixels.
function encodeTour(scratch,name){
 const path=join(scratch,name),palette=join(scratch,'palette.png')
 const source=['-v','error','-y','-filter_threads','1','-filter_complex_threads','1',
   '-framerate','24','-i',join(scratch,'%03d.png')]
 const scale='fps=24,scale=880:-1:flags=lanczos'
 execFileSync('ffmpeg',[...source,'-vf',scale+',palettegen=max_colors=192:stats_mode=diff',palette])
 execFileSync('ffmpeg',[...source,'-i',palette,'-filter_complex',
   '[0:v]'+scale+'[scaled];[scaled][1:v]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle',
   '-loop','0','-final_delay','4',path])
 const {size}=statSync(path)
 console.log(name,size+' bytes')
 if(size>=5500000)throw Error(name+' exceeded its README size budget')
}
