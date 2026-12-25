// Injected into disposable benchmark pages only. No production hooks.
export function probe({ram,cores}){
 if(ram)Object.defineProperty(navigator,'deviceMemory',{value:ram})
 if(cores)Object.defineProperty(navigator,'hardwareConcurrency',{value:cores})
 Object.defineProperty(navigator,'geolocation',{value:undefined})
 // Same point in the timed clear-weather cycle on every navigation.
 const base=7*240000*Math.floor(1798200000000/(7*240000))
 Date.now=()=>base+Math.floor(performance.now())
 localStorage.setItem('skillgrid.lighting','moon')
 const metrics={allocations:0,radial:0,linear:0,draws:0,bitmapTransfers:0,islandJobs:0,skyJobs:0,skyReplies:0,workerStarts:0,workerStops:0,canvasPeak:0,bitmapPeak:0,texturePeak:0,gradientReuses:0,gradientFirstUses:0}
 const refs=new Set(),bitmaps=new Set(),known=new WeakSet()
 const areas=set=>{
  let total=0
  for(const ref of set){
   const el=ref.deref()
   if(!el){set.delete(ref);continue}
   total+=el.width*el.height*4
  }
  return total
 }
 function memory(){
  const canvas=areas(refs),bitmap=areas(bitmaps)
  metrics.canvasPeak=Math.max(metrics.canvasPeak,canvas)
  metrics.bitmapPeak=Math.max(metrics.bitmapPeak,bitmap)
  metrics.texturePeak=Math.max(metrics.texturePeak,bitmap+canvas)
  return {canvas,bitmap}
 }
 const get=HTMLCanvasElement.prototype.getContext
 HTMLCanvasElement.prototype.getContext=function(...args){
  if(!known.has(this)){refs.add(new WeakRef(this));known.add(this);metrics.allocations++}
  return get.apply(this,args)
 }
 const proto=CanvasRenderingContext2D.prototype
 for(const [name,stat] of [['createLinearGradient','linear'],['createRadialGradient','radial'],['drawImage','draws']]){
  const original=proto[name]
  proto[name]=function(...args){metrics[stat]++;return original.apply(this,args)}
 }
 const seen=new WeakSet()
 const fill=Object.getOwnPropertyDescriptor(proto,'fillStyle')
 Object.defineProperty(proto,'fillStyle',{...fill,set(value){
  if(value instanceof CanvasGradient){
   if(seen.has(value))metrics.gradientReuses++
   else{seen.add(value);metrics.gradientFirstUses++}
  }
  fill.set.call(this,value)
 }})
 const track=image=>{if(image instanceof ImageBitmap&&!known.has(image)){known.add(image);bitmaps.add(new WeakRef(image));metrics.bitmapTransfers++}}
 window.Worker=class extends Worker{
  constructor(...args){
   super(...args);metrics.workerStarts++
   this.addEventListener('message',e=>{
    const {scene,images,bitmap}=e.data
    if(scene){
     track(scene.floor);track(scene.dark)
     for(const item of [...scene.objects,...scene.rails]){track(item.bitmap);track(item.dark)}
    }
    if(images)for(const item of images)track(item.bitmap??item)
    if(bitmap)track(bitmap)
    if(images||bitmap)metrics.skyReplies++
   })
  }
  postMessage(job,...args){
   if(job.source)metrics.islandJobs++
   else if(job.kind==='sky')metrics.skyJobs++
   return super.postMessage(job,...args)
  }
  terminate(){metrics.workerStops++;return super.terminate()}
 }
 const long=[]
 if(PerformanceObserver.supportedEntryTypes.includes('longtask'))
  new PerformanceObserver(list=>long.push(...list.getEntries().map(e=>[e.startTime,e.duration]))).observe({type:'longtask',buffered:true})
 const frame=()=>new Promise(requestAnimationFrame)
 const frames=[]
 let last,active=false
 function tick(t){
  if(active&&last!=null)frames.push(t-last)
  last=t;requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
 let start,begin,results=[],tag
 function end(){
  if(tag)results.push({name:tag,ms:performance.now()-start,frames:frames.splice(0),delta:Object.fromEntries(Object.keys(metrics).map(k=>[k,metrics[k]-begin[k]]))})
  last=null;active=false;tag=null
 }
 function mark(name){
  end();memory();begin={...metrics};start=performance.now();tag=name;active=true
 }
 async function wait(check){
  const expires=performance.now()+20000
  while(!check()){
   if(performance.now()>expires)throw Error('Timeout in '+tag+': '+String(check))
   await frame()
  }
 }
 const $=s=>document.querySelector(s)
 const click=s=>{const el=$(s);if(!el)throw Error('Missing '+s);el.click()}
 const ready=()=>$('.map-window:not([data-baking]) .active .island')?.width>1
 const skyReady=id=>!['game','cloud'].includes(id)||!!$('.horizon[data-track='+id+']')
 async function trackSwitch(id){
  const before=performance.now()
  click('[data-path='+id+']')
  const input=performance.now()-before
  await wait(()=>document.body.dataset.region===id&&ready())
  const terrain=performance.now()-before
  await wait(()=>skyReady(id))
  await frame()
  memory()
  return {id,input,terrain,complete:performance.now()-before}
 }
 window.bench={frame,mark,end,metrics,memory,wait,click,trackSwitch,ready,results,long}
 const boot=new MutationObserver(()=>{
  const el=$('#boot')
  if(el?.dataset.stage==='ready'||(!el&&ready())){
   window.bench.load=performance.now()
   boot.disconnect()
  }
 })
 boot.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['data-stage']})
}
export function distribution(frames){
 const n=frames.length
 if(!n)return {n}
 const q=p=>sorted[Math.ceil(n*p)-1],sorted=[...frames].sort((a,b)=>a-b)
 const ms=frames.reduce((a,b)=>a+b,0)
 const [above16,above33,above50]=[16.67,33.33,50].map(v=>frames.filter(d=>d>v).length)
 return {n,ms,averageFPS:1000*n/ms,medianFPS:1000/q(.5),p95:q(.95),p99:q(.99),above16,above33,above50}
}
