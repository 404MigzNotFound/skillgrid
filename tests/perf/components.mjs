// Isolate CPU work from layout, island creation, GPU presentation and
// competing page activity. Production modules loaded unchanged.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {launch,open,host,profiles} from './harness.mjs'
const {BASE,ROOT='dist',TRIALS=3,LOG='components.json'}=process.env
assert(BASE)
const browser=await launch()
const rows=[]
async function measure(dir,trial,label){
 const server=await host(dir)
 const {context,page,errors,send,stats,trace,stopTrace}=await open(browser,server,profiles[1],2)
 try{
  await page.route(server.url,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width"><div class="sea"></div>'}))
  await page.goto(server.url)
  await page.evaluate(async()=>{
   const horizons=await import('./horizons.js')
   const {drawing}=await import('./drawing.js')
   const {cityMotion}=await import('./metropolis.js')
   const {weatherDetail}=await import('./illumination.js')
   const {coastWeather}=await import('./tides.js')
   const worker=new Worker('./island-worker.js',{type:'module'})
   // Keep a warm worker as on the map. Only time the render and submission
   // work on the UI thread. Report total ready time separately.
   window.renderSky=async id=>{
    const start=performance.now()
    horizons.horizon(id)
    const request=horizons.nextSky?.()
    let main=performance.now()-start
    if(request){
     const response=new Promise((resolve,reject)=>{
      worker.onmessage=event=>resolve(event.data)
      worker.onerror=reject
     })
     worker.postMessage(request)
     const result=await response
     if(!result.images)throw Error('Sky worker fallback')
     const t=performance.now()
     horizons.finishSky(request,result.images)
     main+=performance.now()-t
    }
    if(!document.querySelector('.horizon[data-track='+id+']'))throw Error('Missing '+id)
    return {id,main,ready:performance.now()-start}
   }
   const canvas=document.createElement('canvas')
   canvas.width=800;canvas.height=600
   const c=canvas.getContext('2d',{willReadFrequently:true}),d=drawing(c,true)
   const light={night:1,wet:.45,snow:0,condition:'rain'}
   const markers={id:'music',shoals:[{x:90,y:220,i:0,phase:.4},{x:191,y:234,i:1,phase:.5}]}
   const bounds={left:0,top:0,right:400,bottom:300}
   const lamp={kind:'lamp',phase:.2},tower={kind:'lighthouse',phase:.4},ai={kind:'neural hologram',phase:.3,elapsed:Infinity}
   window.lights=()=>{
    const count=bench.metrics.radial
    const start=performance.now()
    for(let f=0;f<80;f++){
     const t=f/20
     c.setTransform(2,0,0,2,0,0)
     c.fillStyle='#122146';c.fillRect(0,0,400,300)
     for(let i=0;i<5;i++)d.local(50+i*70.2,110+i*13.44,()=>weatherDetail(d,lamp,t,1,0,'cyber'))
     d.local(83.21,205,()=>weatherDetail(d,tower,t,1,0,'cyber'))
     d.local(275.65,210,()=>cityMotion(d,ai,t,.2))
     coastWeather(d,markers,t,light,bounds)
    }
    const submit=performance.now()-start
    c.getImageData(0,0,1,1)
    return {submit,flushed:performance.now()-start,radial:bench.metrics.radial-count}
   }
   await renderSky('game');await renderSky('cloud')
   lights()
  })
  await trace()
  const before=await stats()
  const measurements=await page.evaluate(async()=>{
   const skies=[]
   for(let i=0;i<3;i++)for(const id of ['game','cloud'])skies.push(await renderSky(id))
   return {skies,lights:lights()}
  })
  const after=await stats(),gc=await stopTrace()
  assert.deepEqual(errors,[])
  const row={trial,label,...measurements,gc,scriptMs:1000*(after.ScriptDuration-before.ScriptDuration)}
  rows.push(row)
  console.log(label,trial,measurements.lights,Math.round(measurements.skies.reduce((s,r)=>s+r.main,0)),'sky ms')
 }finally{await context.close();server.close()}
}
try{
 for(let trial=1;trial<=Number(TRIALS);trial++){
  const pair=[['base',BASE],['candidate',ROOT]]
  if(trial%2===0)pair.reverse()
  for(const [label,dir] of pair)await measure(dir,trial,label)
 }
 writeFileSync(LOG,JSON.stringify(rows,null,2))
}finally{await browser.close()}
