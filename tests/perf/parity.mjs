// Deterministic source-pixel comparison against a separate, unmodified tree.
import {launch,host,open,profiles,tracks} from './harness.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const {BASE,ROOT='dist',PARITY='parity.json',DPR=2,SAMPLE,NO_WORKER}=process.env
assert(BASE,'Point BASE at the previous site or build directory')
process.env.RASTER='software'
const browser=await launch()
async function read(folder,disable){
 const server=await host(folder)
 const {page:p,context,errors,start}=await open(browser,server,{...profiles[2],rate:1},Number(DPR),{reducedMotion:'reduce'})
 const out={}
 try{
  await p.addInitScript(disable=>{
   // Force the same software raster path for comparisons only. Avoid
   // differences between GPU drivers and per-read browser privacy noise.
   const get=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(type,opts){
    return get.call(this,type,type==='2d'?{...opts,willReadFrequently:true}:opts)
   }
   const request=window.requestAnimationFrame
   window.requestAnimationFrame=fn=>request(()=>fn(0))
   if(disable)window.Worker=undefined
  },disable)
  await start()
  for(const id of (SAMPLE?SAMPLE.split(','):tracks)){
   await p.evaluate(id=>bench.trackSwitch(id),id)
   const tiers=SAMPLE?[0]:[0,1,2,3]
   for(const tier of tiers){
    if(tier)await p.evaluate(async tier=>{
     bench.click('[data-fly="'+tier+'"]')
     await bench.wait(()=>bench.ready()&&document.querySelector('.map-window').dataset.region===String(tier))
    },tier)
    for(const mode of ['sun','moon']){
     for(const weather of tier||SAMPLE?['clear']:['clear','rain','snow','mist']){
      const key=[id,tier,mode,weather].join('-')
      await p.evaluate(async({mode,weather})=>{
       await bench.frame();await bench.frame()
       const {wireClimate}=await import('./climate.js')
       window.dispatchEvent(new StorageEvent('storage',{key:'skillgrid.lighting',newValue:mode}))
       wireClimate(weather)
       await bench.frame();await bench.frame()
      },{mode,weather})
      if(!tier)await p.emulateMedia({reducedMotion:'no-preference'})
      out[key]=await p.evaluate(async()=>{
       const {refresh}=await import('./world.js')
       refresh(document.querySelector('.map-window'))
       for(let i=0;i<4;i++)await bench.frame()
       const root=document.documentElement
       const result={weather:root.dataset.weather,theme:root.dataset.theme}
       const map=document.querySelector('.map-window')
       const sea=getComputedStyle(document.querySelector('.sea'))
       result.region=map.dataset.region
       result.coast=['--shelf','--deep','--glint','--shallows'].map(k=>sea.getPropertyValue(k))
       result.layout=Array.from(document.querySelectorAll('.path,.map-window,.active .islet,.active .node'),el=>{
        const css=getComputedStyle(el)
        return [el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight,css.fontFamily,css.fontSize]
       })
       const nodes=document.querySelectorAll('.active canvas.island,.horizon canvas,.precipitation,.active .spark-batch,.active canvas.sprig')
       for(const el of nodes){
        if(!el.width||!el.height)continue
        // A bitmaprenderer has no 2D readback. Use identical lossless pixel
        // reads through a temporary surface for both reference and candidate.
        const {width:w,height:h}=el
        const c=new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true})
        c.drawImage(el,0,0)
        const data=c.getImageData(0,0,w,h).data
        const digest=await crypto.subtle.digest('SHA-256',data)
        result[el.className]=[w,h,Array.from(new Uint8Array(digest)).join('.')]
        c.canvas.width=c.canvas.height=1
       }
       return result
      })
      assert.equal(out[key].theme,mode==='sun'?'day':'night')
      assert.equal(out[key].weather,weather)
      assert.equal(out[key].region,String(tier))
      assert(out[key].island?.[0]>1&&out[key].sprig?.[0]>1,'Missing art in '+key)
      if(id==='game'||id==='cloud')assert(out[key].stardust?.[0]>1,'Missing sky in '+key)
      if(!tier)await p.emulateMedia({reducedMotion:'reduce'})
     }
    }
   }
   console.log(folder,id,Object.keys(out).length)
  }
  assert.deepEqual(errors,[])
  console.log(folder,await p.evaluate(()=>bench.metrics))
  return out
 }finally{await context.close();server.close()}
}
try{
 const a=await read(BASE,!!NO_WORKER),b=await read(ROOT,!!NO_WORKER)
 const failures=[]
 for(const key in a)for(const label of new Set([...Object.keys(a[key]),...Object.keys(b[key])])){
  if(JSON.stringify(a[key][label])!==JSON.stringify(b[key][label]))failures.push([key,label])
 }
 writeFileSync(PARITY,JSON.stringify({a,b,failures}))
 console.log('states',Object.keys(a).length,'differences',failures.length,failures.slice(0,12))
 assert.equal(failures.length,0)
}finally{await browser.close()}
