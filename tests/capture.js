// Capture the same fixtures before and after a release. Never use an existing profile.
import {chromium} from 'playwright-core'
import {mkdirSync,existsSync} from 'node:fs'
import {fixture} from './fixture.js'
const out=process.argv[2]||'dist-checks'
mkdirSync(out,{recursive:true})
const b=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1366,height:840},reducedMotion:'reduce'})
 await fixture(p,existsSync('dist/version.json')?'dist':'site')
 await p.goto('http://127.0.0.1:4173/')
 const click=s=>p.locator(s).first().click()
 const shot=async name=>{
   await p.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.querySelectorAll('.active img[src]'),i=>i.decode()))})
   await p.screenshot({path:out+'/'+name+'.png',animations:'disabled'})
 }
 for(const t of ['cyber','net','trade','ai','music','software','game','cloud']){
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
}finally{await b.close()}
