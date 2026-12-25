// Compare the actual tab keyframes, final focus and geometry. The canvas
// parity test intentionally runs without the tab entrance animations.
import assert from 'node:assert/strict'
import {host,open,launch,profiles,tracks} from './harness.mjs'
const {BASE,ROOT='dist'}=process.env
assert(BASE,'Set BASE to the unmodified site')
const browser=await launch()
async function inspect(profile,folder,checkWorker){
 const server=await host(folder)
 const {context,page,start,errors}=await open(browser,server,{...profile,rate:1},2)
 try{
  await page.addInitScript(()=>{
   window.bakes=[]
   window.Worker=class extends Worker{
    postMessage(job,...rest){
     if(job.source)window.bakes.push([job.id,job.tier])
     super.postMessage(job,...rest)
    }
   }
  })
  await start()
  const result=await page.evaluate(async({tracks,checkWorker})=>{
   const {click,wait}=bench
   const $=s=>document.querySelector(s)
   const rows=[]
   for(const id of [...tracks.slice(1),tracks[0]]){
    // Let the previous marker reach its endpoint. The stress cycle separately
    // tests interrupting a transition at arbitrary points in its easing curve.
    const stripBefore=$('.paths')
    await wait(()=>!document.querySelector('#boot'))
    await Promise.allSettled(stripBefore.getAnimations({subtree:true})
      .filter(a=>a.effect.getComputedTiming().endTime!==Infinity).map(a=>a.finished))
    await bench.frame()
    bakes.length=0
    click('[data-path='+id+']')
    const view=$('.map-window')
    const button=$('.path[aria-pressed=true]'),strip=button.parentElement
    if(button!==document.activeElement||button.dataset.path!==id)throw Error('Lost keyboard focus on '+id)
    const keyframes=document.getAnimations().filter(a=>a.id==='tab-motion'&&a.effect.target.isConnected)
     .map(a=>[a.effect.target.className,a.effect.getTiming().duration,a.effect.getKeyframes().map(f=>[f.clipPath,f.backgroundColor,f.opacity,f.transform])])
    if(!keyframes.length)throw Error('Missing tab animation on '+id)
    rows.push({id,keyframes,scroll:strip.scrollLeft,position:[button.offsetLeft,button.offsetWidth]})
    await view.mapReady
    if(checkWorker){
     // With these viewports the adjoining tier is completely offscreen
     // at initial zoom. It should not be posted with the visible frame.
     if(bakes.some(([track,tier])=>track===id&&tier!==0))
      throw Error('Speculative work dispatched before a stable map on '+id)
    }
    await wait(()=>bench.ready()&&(!['game','cloud'].includes(id)||$('.horizon[data-track='+id+']')))
   }
   if(checkWorker){
    await wait(()=>bakes.some(([track,tier])=>track==='cyber'&&tier===1))
    if(bakes.some(([track])=>track!=='cyber'))throw Error('Detached map posted an obsolete job')
    if(bench.metrics.workerStarts!==1)throw Error('Unexpected scenery worker restart')
   }
   return rows
  },{tracks,checkWorker})
  assert.deepEqual(errors,[])
  return result
 }finally{await context.close();server.close()}
}
try{
 for(const profile of [profiles[4],profiles[0]]){
  const before=await inspect(profile,BASE,false)
  const after=await inspect(profile,ROOT,true)
  assert.deepEqual(after,before)
  console.log(profile.name,'all track tab animations, geometry, focus and prewarming passed')
 }
}finally{await browser.close()}
