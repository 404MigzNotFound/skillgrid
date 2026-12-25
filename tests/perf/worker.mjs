import assert from 'node:assert/strict'
import {open,launch,host,profiles} from './harness.mjs'
const server=await host(process.env.ROOT||'dist')
const browser=await launch()
try{
 for(const mode of ['shared','unsupported','failed']){
  const {page,context,start,errors}=await open(browser,server,{...profiles[0],rate:1},3)
  try{
   await page.addInitScript(mode=>{
    if(mode==='unsupported'){window.Worker=undefined;return}
    // Hold one actual worker response while the user changes their mind.
    // The page still uses its own job queue, invalidation and disposal.
    window.Worker=class extends Worker{
     constructor(...args){
      super(...args)
      this.addEventListener('message',e=>{
       if(e.data.kind!=='sky'||!window.holdSky)return
       e.stopImmediatePropagation()
       const data=e.data
       window.deliver=()=>{
        window.holdSky=false
        // Deliver once to the scheduler. The probe has already seen this event.
        this.onmessage(new MessageEvent('message',{data}))
        return data.images.every(i=>i.bitmap.width===0)
       }
      })
     }
     postMessage(job,...args){
      if(mode==='failed'&&job.kind==='sky')throw Error('Forced transfer failure')
      super.postMessage(job,...args)
     }
    }
   },mode)
   await start()
   const result=await page.evaluate(async mode=>{
    const {trackSwitch,click,wait,metrics}=bench
    const sky=()=>document.querySelector('.horizon')
    await trackSwitch('cloud')
    const first=sky()
    if(mode==='shared'){
     window.holdSky=true
     click('[data-path=game]')
     await wait(()=>window.deliver)
     if(sky()!==first)throw Error('Lost previous sky while baking')
     click('[data-path=cloud]')
     if(!window.deliver()||sky()!==first)throw Error('Stale reply displayed or retained')
     await wait(bench.ready)
    }
    await trackSwitch('game')
    if(document.querySelectorAll('.horizon').length!==1||sky().dataset.track!=='game')throw Error('Wrong sky')
    if(first.isConnected||[...first.querySelectorAll('canvas')].some(el=>el.width>1))throw Error('Detached textures retained')
    if(sky().querySelector('.giant').width!==660)throw Error('DPR cap changed')
    await trackSwitch('cyber')
    if(sky())throw Error('Horizon remained on a coastal track')
    const {drawing}=await import('./drawing.js')
    const d=drawing(document.createElement('canvas').getContext('2d'),true)
    const cold=metrics.radial
    for(let i=0;i<20;i++)d.glow(i,i,i+1,5,'#112233')
    if(metrics.radial!==cold+1)throw Error('Missed gradient reuse')
    for(let i=0;i<16;i++)d.glow(i,i,3,5,'#ffaa'+i.toString(16).padStart(2,'0'))
    d.glow(1,1,1,1,'#112233')
    if(metrics.radial!==cold+18)throw Error('Gradient cache did not evict')
    d.clearPaints();d.glow(1,1,1,1,'#112233')
    if(metrics.radial!==cold+19)throw Error('Gradient cache survived teardown')
    return metrics
   },mode)
   assert.deepEqual(errors,[])
   if(mode==='shared'){
    assert.equal(result.workerStarts,1)
    assert.equal(result.skyReplies,3)
    assert(result.islandJobs>0)
   }else assert.equal(result.skyReplies,0)
   console.log(mode,'passed')
  }finally{await context.close()}
 }
}finally{await browser.close();server.close()}
