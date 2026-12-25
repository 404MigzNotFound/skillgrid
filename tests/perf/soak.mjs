// Ten real minutes. Collect at the same waypoint with the same lights,
// outside timing trials. No forced GC while measuring frame times.
import {appendFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {open,profiles,launch,host,cycle} from './harness.mjs'
const {BASE,ROOT='dist',LOG='soak.jsonl',TRIALS=3,LANES=1,DPR=2,PROFILE='low',DURATION=600}=process.env
const profile=profiles.find(p=>p.name===PROFILE)
const cohort=BASE?[['baseline',BASE],['candidate',ROOT]]:[['candidate',ROOT]]
const interval=Number(DURATION)*1000
assert(profile&&Number(LANES)>0&&Number(TRIALS)>0&&interval>0)
async function explore(browser,[label,dir],trial){
 const server=await host(dir),dpr=Number(DPR)
 let context
 try{
  const session=await open(browser,server,profile,dpr)
  context=session.context
  const {page:p,errors,start,send}=session
  await p.addInitScript(()=>{
   // At a checkpoint include completed speculative tiers consistently.
   window.pendingBakes=0
   window.Worker=class extends Worker{
    constructor(...args){
     super(...args)
     this.pending=0
     this.addEventListener('message',()=>{this.pending--;window.pendingBakes--})
    }
    postMessage(...args){
     super.postMessage(...args);this.pending++;window.pendingBakes++
    }
    terminate(){
     window.pendingBakes-=this.pending;this.pending=0
     super.terminate()
    }
   }
  })
  await start()
  const begin=performance.now()
  let laps=0,crossings=0
  const samples=[]
  const sample=async()=>{
   // Warm and sample a stable map rather than comparing different sized tiers.
   await p.evaluate(async()=>{
    bench.results.length=0;bench.long.length=0
    await bench.trackSwitch('game')
    await bench.trackSwitch('cyber')
    // Include the full entrance interval before declaring the worker idle.
    // A hidden tier can still be waiting for its prewarm timer.
    const afterEntrance=performance.now()+500
    let idle=0
    await bench.wait(()=>{
     if(performance.now()<afterEntrance||window.pendingBakes)idle=0
     else idle++
     return idle>=5
    })
   })
   await send('HeapProfiler.collectGarbage')
   const heap=await send('Runtime.getHeapUsage')
   const m=await p.evaluate(()=>({...bench.memory(),elements:document.getElementsByTagName('*').length,
    layers:document.querySelectorAll('.horizon,.terrain-snapshot').length,workers:bench.metrics.workerStarts-bench.metrics.workerStops}))
   const sample={label,profile:profile.name,dpr,trial,seconds:(performance.now()-begin)/1000,laps,crossings,heap:heap.usedSize,...m}
   assert.equal(m.layers,0)
   assert(m.workers<=1)
   samples.push(sample);appendFileSync(LOG,JSON.stringify(sample)+'\n')
   console.log(label,trial,laps,Math.round(sample.seconds),sample.heap,m.canvas,m.bitmap)
  }
  await sample()
  while(performance.now()-begin<interval){
   await cycle(p,send)
   // Let the full wet/snow envelope settle, including each horizon's
   // interpretation of the forecast. Keep the app's real clock and rates.
   await p.evaluate(async()=>{
    const {wireClimate}=await import('/climate.js')
    for(const id of ['game','cloud','cyber']){
     await bench.trackSwitch(id)
     for(const mode of ['rain','snow','mist']){
      wireClimate(mode)
      if(document.documentElement.dataset.weather!==mode)throw Error('Weather did not change')
      const start=performance.now()
      let ticks=0
      do{await bench.frame();ticks++}while(ticks<36||performance.now()-start<1900)
     }
    }
    wireClimate('clear')
   })
   // Complete a crossing with the actual walker and camera, including the
   // depth transitions behind props, rather than jumping between tier pages.
   await p.evaluate(async()=>{
    const {frame,click,wait}=bench
    const get=()=>document.querySelector('.map-window')
    const current=Number(get().dataset.region)
    const next=current?0:1
    click('[data-fly="'+next+'"]')
    await wait(()=>Number(get().dataset.region)===next&&bench.ready())
    const pos=()=>parseFloat(get().querySelector('.active .path-guide').style.left)
    const ring=get().querySelector('.walk-ring')
    const end=performance.now()+60000
    let changes=0,previous=pos()
    do{
     await frame()
     const x=pos()
     if(Math.abs(x-previous)>.001)changes++
     previous=x
    }while(!ring.hidden&&performance.now()<end)
    if(changes<2||!ring.hidden||!Number.isFinite(pos())||pos()<0||pos()>100)throw Error('Bridge crossing did not finish')
    for(const index of [0,2]){
     const v=get().querySelectorAll('.active .landmark')[index]
     v.click()
     for(let i=0;i<24;i++)await frame()
    }
   })
   crossings++;laps++
   await sample()
   assert.deepEqual(errors,[])
  }
  // Report sustained growth, not isolated high-water marks from a bake.
  if(interval>=600000)assert(laps>=2,'Insufficient completed exploration cycles')
  const retained=samples.slice(1)
  const window=Math.min(3,Math.floor(retained.length/2))
  if(window){
   const median=v=>v.sort((a,b)=>a-b)[Math.floor(v.length/2)]
   const delta=fn=>median(retained.slice(-window).map(fn))-median(retained.slice(0,window).map(fn))
   const heapDelta=delta(s=>s.heap),textureDelta=delta(s=>s.bitmap+s.canvas)
   console.log('retained deltas',label,trial,{heapDelta,textureDelta})
   if(heapDelta>5*2**20||textureDelta>16*2**20)process.exitCode=1
  }
 }finally{await context?.close();server.close()}
}
const browser=await launch()
try{
 const jobs=Array.from({length:Number(TRIALS)},(_,i)=>cohort.map(input=>()=>explore(browser,input,i+1))).flat()
 for(let i=0;i<jobs.length;i+=Number(LANES)){
  const result=await Promise.allSettled(jobs.slice(i,i+Number(LANES)).map(job=>job().catch(e=>{
   console.error(e);process.exitCode=1
  })))
  if(result.some(r=>r.status==='rejected'))process.exitCode=1
 }
}finally{await browser.close()}
