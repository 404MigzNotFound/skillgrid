// One clock for visible sandbox instruments on the map and in the lab book.
// A paused or detached surface never accumulates a backlog of simulation steps.
import {reduced} from './game.js'
import {random,tau} from './drawing.js'

const wide=matchMedia('(min-width: 768px)')
export const touchTablet=()=>wide.matches&&navigator.maxTouchPoints>0
const presets={low:1,balanced:1.5,high:2}
const coarse=matchMedia('(pointer: coarse)')
const constrained=(navigator.deviceMemory??8)<=4||(navigator.hardwareConcurrency??8)<=4
const mobile=()=>coarse.matches||navigator.maxTouchPoints>0||navigator.userAgentData?.mobile
let saving=!!navigator.connection?.saveData
const prefKey='skillgrid.graphics'
let preference='auto',quality,slow=0,samples=0,lastChange=0,budgetTimer
try{
  const stored=localStorage.getItem(prefKey)
  if(Object.hasOwn(presets,stored))preference=stored
}catch{}
export const graphics=()=>({preference,quality})
export const pixelRatio=(cap=2)=>Math.min(window.devicePixelRatio||1,cap,presets[quality]||2,
  saving?1:preference==='auto'&&mobile()?1.25:touchTablet()?1.5:2)
function suggested(){
  return constrained||coarse.matches?'low':mobile()?'balanced':'high'
}
function applyGraphics(next){
  slow=samples=0
  quality=saving?'low':next
  lastChange=performance.now()
  document.documentElement.dataset.quality=quality
  tides()
  for(const job of jobs.values())job.resize?.()
  resumeClock()
}
export function setGraphics(mode){
  preference=Object.hasOwn(presets,mode)?mode:'auto'
  try{localStorage.setItem(prefKey,preference)}catch{}
  applyGraphics(preference==='auto'?suggested():preference)
}
// Downshift only after sustained missed frames. A resize, an idle gap or a
// single expensive terrain bake must not make the resolution oscillate.
function sampleBudget(now,ms){
  if(saving||preference!=='auto'||dialog.open||mapBusy()||reduced()||now-lastChange<4000||ms<=0||ms>120)return
  if(ms>(quality==='low'?46:24))slow++
  if(++samples<120)return
  const next=slow>36?(quality==='high'?'balanced':'low'):
    slow<4&&now-lastChange>30000&&presets[quality]<presets[suggested()]?(quality==='low'?'balanced':'high'):quality
  slow=samples=0
  // A tier change may resize the backing stores. Never bake inside tick.
  if(next!==quality&&!budgetTimer)budgetTimer=setTimeout(()=>{
    budgetTimer=0
    if(preference==='auto'&&!document.hidden)applyGraphics(next)
  },0)
}

let gestureView
export const mapBusy=()=>!!gestureView?.isConnected
export function mapGesture(view,active){
  if(active){
    if(gestureView===view)return
    gestureView=view
    cancelAnimationFrame(raf)
    move=null;raf=0
    clear(hover);hover=null
  }else if(gestureView===view){
    gestureView=null
    refresh(view)
  }
}
const jobs=new Map(),visibleJobs=new Set(),visibility=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    const job=jobs.get(target)
    if(!job)continue
    job.visible=isIntersecting
    if(isIntersecting)visibleJobs.add(job)
    else visibleJobs.delete(job)
  }
  wake()
})
let frame=0,previous=0,expanded=null
const dialog=document.querySelector('dialog')
function wake(){
  if(visibleJobs.size&&!document.hidden&&!frame)frame=requestAnimationFrame(tick)
}
// Update coverage only when a sheet or an expanded workbench changes.
// Keep the active instrument alive, without scheduling its covered map.
export function focusSurface(stage){
  expanded=stage
  resumeClock()
}
function resumeClock(){
  if(frame)cancelAnimationFrame(frame)
  frame=previous=0
  if(!document.hidden){
    for(const job of visibleJobs)job.dirty=true
    wake()
  }
}
function tick(now){
  frame=0
  if(document.hidden)return
  if(expanded&&!expanded.isConnected)expanded=null
  if(quality==='low'&&previous&&now-previous<1000/30-.2){wake();return}
  if(previous)sampleBudget(now,now-previous)
  const dt=previous?Math.min(.055,(now-previous)/1000):0
  previous=now
  let repeat=false
  for(const job of visibleJobs){
    const el=job.el
    if(!el.isConnected){stop(el);continue}
    if(!job.visible||job.paused||dialog.open&&!job.modal)continue
    if(gestureView===el&&touchTablet())continue
    if(expanded&&(!dialog.open||dialog.contains(expanded))&&!expanded.contains(el))continue
    if(reduced()&&!job.manual){
      if(job.dirty)job.draw(job.elapsed,0)
      job.dirty=false
      continue
    }
    job.elapsed+=dt
    job.draw(job.elapsed,dt)
    job.dirty=true
    repeat=true
  }
  if(repeat)wake()
}
function stop(el){
  visibility.unobserve(el)
  const job=jobs.get(el)
  visibleJobs.delete(job)
  job?.dispose?.()
  jobs.delete(el)
  if(!visibleJobs.size){cancelAnimationFrame(frame);frame=previous=0}
}
export function animate(el,draw,dispose){
  if(jobs.has(el))stop(el)
  const job={el,draw,dispose,elapsed:0,dirty:true,visible:false,modal:!!el.closest('dialog')}
  jobs.set(el,job)
  visibility.observe(el)
  wake()
  return job
}
export function refresh(el){
  const job=jobs.get(el)
  if(job)job.dirty=true
  wake()
}
document.addEventListener('visibilitychange',resumeClock)
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',wake)
new MutationObserver(resumeClock).observe(dialog,{attributes:true,attributeFilter:['open']})
// Clean up hidden canvases promptly even when motion is disabled.
new MutationObserver(records=>{
  if(!records.some(r=>r.removedNodes.length))return
  if(gestureView&&!gestureView.isConnected)gestureView=null
  if(expanded&&!expanded.isConnected)focusSurface(null)
  for(const el of jobs.keys())if(!el.isConnected)stop(el)
}).observe(document.body,{subtree:true,childList:true})

export function surface(canvas,draw,cap=1.5){
  const c=canvas.getContext('2d')
  if(!c)return
  let w,h,density
  function fit(){
    if(!w||!h)return
    const d=pixelRatio(cap)
    const width=Math.round(w*d),height=Math.round(h*d)
    if(density===d&&canvas.width===width&&canvas.height===height)return
    density=d
    canvas.width=width;canvas.height=height
    c.setTransform(d,0,0,d,0,0)
    refresh(canvas)
  }
  const resize=new ResizeObserver(([entry])=>{
    w=entry.contentRect.width;h=entry.contentRect.height;fit()
  })
  resize.observe(canvas)
  const job=animate(canvas,(time,dt)=>{
    if(!w||!h)return
    c.clearRect(0,0,w,h);c.save()
    draw(c,w,h,time,dt)
    c.restore()
  },()=>resize.disconnect())
  job.resize=fit
  return job
}
// Anchor deep water in screen space. The crests travel with the islands
// using the existing camera matrix, including during animated glides.
const sky=document.querySelector('#sky')
export function atmosphere(id){
  const previous=document.body.dataset.region
  if(previous===id)return
  const sea=sky.parentElement
  sea.querySelector('.last-tide')?.remove()
  if(previous&&!reduced()&&sea.animate&&document.documentElement.dataset.theme!=='night'){
    const tide=document.createElement('div')
    tide.className='last-tide'
    tide.style.backgroundImage=getComputedStyle(sea).backgroundImage
    sea.prepend(tide)
    const fade=tide.animate({opacity:[1,0]},{duration:370,easing:'ease-out',fill:'both'})
    fade.onfinish=fade.oncancel=()=>tide.remove()
  }
  // Keep the previous water exposure until a full sky can replace it.
  if(id!=='cloud'&&id!=='game')delete sea.dataset.coast
  else if(previous&&previous!=='game'&&previous!=='cloud')sea.dataset.coast=previous
  document.body.dataset.region=id
}
const surf=document.createElement('div')
surf.className='seascape'
const moonPath=document.createElement('div')
moonPath.className='reflection-path'
sky.after(surf,moonPath)
const lightStamps=[]
function waterLight(i){
 if(lightStamps[i])return lightStamps[i]
 const tile=document.createElement('canvas')
 tile.width=tile.height=220
 const brush=tile.getContext('2d')
 const g=brush.createRadialGradient(110,110,0,110,110,110)
 g.addColorStop(0,i?'#265b5c11':'#fff1ba23')
 g.addColorStop(1,'#ffffff00')
 brush.fillStyle=g
 brush.fillRect(0,0,220,220)
 lightStamps[i]=tile
 return tile
}
let chartScale
const chartURLs=new Map()
function charts(scale){
 if(chartScale===scale)return
 chartScale=scale
 const rand=random(367)
 function tile(exposure){
  const el=document.createElement('canvas')
  const w=768,h=512
  el.width=w*scale;el.height=h*scale
  const c=el.getContext('2d')
  c.scale(scale,scale)
  c.lineCap='round'
  if(exposure==='moon'){
   // Cool, broken wave ridges. Use this alpha pattern for the narrower
   // track-colored reflections, too. Both are independent of camera zoom.
   for(let j=0;j<420;j++){
    const x=25+rand()*(w-85),y=4+rand()*(h-8),r=2+rand()**3*38
    c.strokeStyle=j%3?'#9dd6ff4d':'#558eee47'
    c.lineWidth=.55+rand()*1.2
    c.beginPath()
    c.moveTo(x-r*.31,y)
    c.quadraticCurveTo(x,y-r*.057,x+r,y+.8)
    c.stroke()
    if(j%5===0){
     c.fillStyle='#dbf6ff9a'
     c.fillRect(x,y+3,r*.45,1.2)
     c.fillRect(x+r*.65,y+3,2,1.2)
    }
   }
  }else{
   for(let i=0;i<64;i++){
    const r=28+rand()*82,x=r+rand()*(w-2*r),y=r+rand()*(h-2*r)
    c.drawImage(waterLight(i%3?1:0),x-r,y-r,2*r,2*r)
   }
  }
  // Encode the two seamless PNGs asynchronously. A DPR change may
  // finish before an older request, so publish only the current scale.
  const target=exposure==='moon'?sky.parentElement:surf
  const key='--'+exposure+'-chart'
  function publish(blob){
   if(chartScale!==scale)return
   const prior=chartURLs.get(key)
   const url=blob?URL.createObjectURL(blob):el.toDataURL()
   target.style.setProperty(key,'url('+url+')')
   if(prior)URL.revokeObjectURL(prior)
   if(blob)chartURLs.set(key,url)
   else chartURLs.delete(key)
  }
  if(el.toBlob)el.toBlob(publish)
  else publish(null)
 }
 tile('day')
 tile('moon')
}
// Reuse a small grain tile when the mobile address bar or viewport changes size.
let grain,grainScale
function tides(){
  const ctx=sky.getContext('2d')
  if(!ctx)return
  const w=sky.clientWidth,h=sky.clientHeight
  // Keep the static desktop backdrop at native resolution in Automatic.
  // A frame-budget change should resize moving surfaces without rebaking it.
  if(!w||!h)return
  const scale=preference==='auto'&&!mobile()&&!constrained&&!saving?Math.min(window.devicePixelRatio||1,2):pixelRatio()
  if(chartScale===scale&&sky.width===Math.floor(w*scale)&&sky.height===Math.floor(h*scale))return
  charts(scale)
  sky.width=w*scale;sky.height=h*scale
  ctx.scale(scale,scale)
  let seed=37
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  // Speckles, sparse flecks of foam, and a few seams of deeper water.
  if(!grain||grainScale!==scale){
    const tile=document.createElement('canvas')
    tile.width=tile.height=Math.round(256*scale)
    const brush=tile.getContext('2d')
    brush.scale(scale,scale)
    for(let k=0;k<4700;k++){
      brush.fillStyle=k%2?'#eaffef28':'#134b481d'
      brush.fillRect(rand()*256,rand()*256,.95,.95)
    }
    grain=ctx.createPattern(tile,'repeat')
    grainScale=scale
  }
  ctx.save()
  ctx.resetTransform()
  ctx.fillStyle=grain
  ctx.fillRect(0,0,sky.width,sky.height)
  ctx.restore()
  seed=47
  ctx.fillStyle='#fcf7de8a'
  for(let i=0;i<w*h/6100;i++){
    const x=rand()*w,y=rand()*h,len=4+rand()**3*33
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.quadraticCurveTo(x+len*.6,y-1.7,x+len,y)
    ctx.strokeStyle=i%4?'#fff9df3b':'#23645c19'
    ctx.lineWidth=rand()*1.2+.45
    ctx.stroke()
    if(!(i%4))ctx.fillRect(x-3,y+4,len*.54,1)
  }
}
new ResizeObserver(tides).observe(sky)
applyGraphics(preference==='auto'?suggested():preference)
function updateTier(){
  applyGraphics(preference==='auto'?suggested():preference)
}
wide.addEventListener('change',updateTier)
coarse.addEventListener('change',updateTier)
let battery
function powerChanged(){
  const mode=!!navigator.connection?.saveData||!!battery&&!battery.charging&&battery.level<=.2
  if(mode===saving)return
  saving=mode
  updateTier()
}
navigator.connection?.addEventListener?.('change',powerChanged)
navigator.getBattery?.().then(status=>{
  battery=status
  status.addEventListener('levelchange',powerChanged)
  status.addEventListener('chargingchange',powerChanged)
  powerChanged()
}).catch(()=>{})
const ripple=document.createElement('i')
ripple.className='ripple'
sky.parentElement.append(ripple)
let last=0,hover,move,raf
const clear=el=>{
  if(!el)return
  for(const key of ['--rx','--ry','--gx','--gy'])el.style.removeProperty(key)
}
function point(){
  raf=0
  const {clientX:x,clientY:y,target,pointerType,buttons}=move
  move=null
  if(mapBusy()||!target.isConnected||reduced())return
  const tile=target.closest('[data-tilt]')
  if(tile!==hover){clear(hover);hover=tile}
  if(tile&&pointerType==='mouse'){
    const r=tile.getBoundingClientRect(),u=(x-r.left)/r.width,v=(y-r.top)/r.height
    const gain=tile.closest('.vault')?18:5
    tile.style.setProperty('--rx',(0.5-v)*gain+'deg')
    tile.style.setProperty('--ry',(u-0.5)*gain+'deg')
    tile.style.setProperty('--gx',u*100+'%')
    tile.style.setProperty('--gy',v*100+'%')
  }else if(target.closest('.map-window')&&performance.now()-last>420&&!buttons){
    last=performance.now()
    ripple.animate([{transform:`translate3d(${x}px,${y}px,0) scale(.2)`,opacity:.8},
      {transform:`translate3d(${x}px,${y}px,0) scale(1.4)`,opacity:0}],{duration:950,easing:'ease-out'})
  }
}
document.addEventListener('pointermove',e=>{
  // Only retain an event for a queued frame. Its target can own an entire map.
  if(document.hidden||location.hash==='#/garden'||mapBusy()||e.pointerType==='touch'||e.buttons)return
  move=e
  if(!raf)raf=requestAnimationFrame(point)
},{passive:true})

// Visual feedback only. The lab retains pointer capture, answer checking and
// tap support. Keep the prompt just above the finger and inside its sandbox.
document.addEventListener('pointerdown',e=>{
  if(mapBusy())return
  const card=e.target.closest('.decisions .drag-card')
  if(!card||!card.hasPointerCapture(e.pointerId))return
  const area=card.closest('.figure'),bins=card.parentElement.querySelectorAll('[data-bin]')
  if(!area)return
  const box=card.getBoundingClientRect(),bounds=area.getBoundingClientRect()
  const listeners=new AbortController(),options={signal:listeners.signal,passive:true}
  card.classList.add('lifted')
  // A touch stream can report several positions in one display frame.
  // Resolve the targets together, before moving the prompt or styling bins.
  let frame=0,latest
  function update(){
    frame=0
    if(!card.isConnected)return listeners.abort()
    const m=latest
    const x=m.clientX-e.clientX,y=m.clientY-e.clientY
    const lift=Math.min(1,Math.max(0,y/95))*(box.bottom-e.clientY+23)
    const dx=Math.max(bounds.left+9-box.left,Math.min(bounds.right-9-box.right,x))
    const dy=Math.max(bounds.top+6-box.top,Math.min(bounds.bottom-8-box.bottom,y-lift))
    let target
    for(const b of bins){
      const r=b.getBoundingClientRect()
      if(m.clientX>=r.left&&m.clientX<=r.right&&m.clientY>=r.top&&m.clientY<=r.bottom)target=b
    }
    card.style.translate=dx+'px '+dy+'px'
    for(const b of bins)b.classList.toggle('drop-target',b===target)
  }
  card.addEventListener('pointermove',m=>{
    if(m.pointerId!==e.pointerId)return
    latest=m
    if(!frame)frame=requestAnimationFrame(update)
  },options)
  function release(m){
    if(m.pointerId!==e.pointerId)return
    cancelAnimationFrame(frame)
    listeners.abort()
    card.classList.remove('lifted')
    card.style.translate=''
    bins.forEach(b=>b.classList.remove('drop-target'))
  }
  for(const name of ['lostpointercapture','pointerup','pointercancel'])card.addEventListener(name,release,options)
},{passive:true})

// These effects share the map's existing ink, panel and landscape palette.
// The frozen gesture layer owns movement while the camera is being dragged.
const effects=document.createElement('style')
effects.textContent=`
  @media(min-width:861px){
    .workspace>.detail{min-height:0;max-height:calc(var(--screen) - var(--hud) - var(--safe-top) - var(--safe-bottom) - var(--dock));overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}
    .detail>.quest{margin-block:auto;flex:none}
  }
  .map-window .crew-member,.map-window .harbor-water,.map-window .land-shadow,
  .map-window .compass-find,.map-window .site-build{position:absolute;pointer-events:none}
  .map-window .crew-member{width:clamp(18px,4.5%,40px);translate:-50% -50%;animation:crew-tour 8s ease-in-out infinite alternate}
  @keyframes crew-tour{0%,12%{transform:translate(-20%,0)}45%,63%{transform:translate(26%,-15%)}100%{transform:translate(48%,2%)}}
  .map-window .land-shadow{width:17%;height:7%;transform-origin:left center;transform:rotate(17deg) skew(-15deg);background:radial-gradient(ellipse at 35% 50%,#20363455,transparent 68%)}
  :root[data-theme=night] .land-shadow{transform:scaleX(-1.35) rotate(-12deg);background:radial-gradient(ellipse at 35% 50%,#08122e88,transparent 70%)}
  .map-window .harbor-water{width:22%;translate:-50% -8%;overflow:visible}
  .harbor-foam{opacity:.76;animation:harbor-wave 4s ease-in-out infinite alternate}
  .harbor-glow{opacity:.38;animation:harbor-wave 2.6s ease-in-out -1s infinite alternate-reverse}
  :root[data-theme=night] .harbor-glow{stroke:#bee7ff;opacity:.7}
  @keyframes harbor-wave{to{transform:translate(4px,3px);opacity:.18}}
  .map-window .landmark .compass-find{inset:auto 8% 12% auto;width:clamp(12px,16%,22px);height:auto;animation:find-spark 3.5s ease-in-out infinite}
  .map-window .landmark:nth-of-type(odd) .compass-find{left:8%;right:auto}
  @keyframes find-spark{50%{opacity:.45;transform:rotate(-18deg)}}
  .map-window .site-build{inset:0;display:grid;align-items:end}
  .site-build svg{width:100%}
  .relic-note{position:absolute;z-index:3;bottom:25%;left:50%;translate:-50% 0;width:max-content;max-width:90%;background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:10px 14px;text-align:center;pointer-events:none}
  .map-window .mist i{mask-image:radial-gradient(ellipse 50% 50%,#000 58%,transparent 100%)}
  :root[data-quality=low] :is(.mist i,.town-life *,.gulls,.breeze *,.sea>i,.scene .crew-member,.harbor-water *,.compass-find),
  .district.offstage :is(.crew-member,.harbor-water *,.compass-find),
  [data-gesturing] :is(.crew-member,.harbor-water *,.compass-find){animation-play-state:paused!important}
  :root[data-quality=low] :is(.spark-batch,.breeze,.harbor-glow,.climate i:nth-child(n+3),.town-life span),
  :root[data-quality=balanced] :is(.climate i:nth-child(n+6),.town-life span:nth-of-type(even)){display:none!important}
  :root[data-quality=low] .mist{filter:none!important}
  @media(prefers-reduced-motion:reduce){
    .map-window :is(.crew-member,.harbor-water *,.compass-find){animation:none!important}
  }
`
document.head.append(effects)



// The scheduler owns the weather. Read the HUD state on changes only.
export function gardenWeather(host,j,change){
  const root=document.documentElement
  let last,lastNight
  function read(){
    const weather=(root.dataset.weather||j.get('weather','auto')).toLowerCase()
    const night=root.dataset.theme==='night'
    const rain=weather==='rain'||weather==='drizzle'
    if(last===weather&&lastNight===night)return
    last=weather
    lastNight=night
    host.dataset.climate=weather
    host.toggleAttribute('data-raining',rain)
    change(night,rain)
  }
  const observer=new MutationObserver(read)
  observer.observe(root,{attributes:true,attributeFilter:['data-weather','data-theme']})
  read()
  return {read,dispose:()=>observer.disconnect()}
}

// Only transform the scene while interacting. Request new detail after zoom.
export function gardenCamera(view,scene,room,detail){
  const bounds=view.querySelector('.zen-frame')
  const fingers=new Map(),events=new AbortController()
  const listen=(name,fn)=>view.addEventListener(name,fn,{signal:events.signal,passive:false})
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
  let settled,raster=1
  let w,h,left,top,cx,cy,scale,fit,min,max,x,y,frame,idle,moved=false
  function transform(){
    scene.style.transform=`translate3d(${x/raster}px,${y/raster}px,0) scale(${scale/raster})`
  }
  function refine(){
    // Lay out the SVG plants at their displayed size once the gesture ends.
    // The inverse transform keeps their anchors and hit targets in world space.
    const dpr=Math.min(window.devicePixelRatio||1,2)
    const density=pixelRatio()
    const next='zoom' in scene.style?Math.max(1,scale,scale*density/dpr):1
    if(next!==raster){
      raster=next
      scene.style.zoom=raster
      transform()
    }
    scene.style.setProperty('--hit',Math.min(112,44/scale)+'px')
    const rect=view.getBoundingClientRect()
    detail?.(scale,{
      left:-x/scale,top:(-rect.top-y)/scale,
      right:(rect.width-x)/scale,bottom:(window.innerHeight-rect.top-y)/scale
    },density)
  }
  function paint(){
    frame=0
    transform()
    clearTimeout(settled)
    settled=setTimeout(refine,180)
  }
  function request(){
    const dx=room.width*scale*.5,dy=room.height*scale*.5
    x=cx-room.width*scale/2+clamp(x+room.width*scale/2-cx,-dx,dx)
    y=cy-room.height*scale/2+clamp(y+room.height*scale/2-cy,-dy,dy)
    if(!frame)frame=requestAnimationFrame(paint)
  }
  function reset(){
    scale=fit
    x=cx-room.width*scale/2
    y=cy-room.height*scale/2
    request()
  }
  function resize(){
    const rect=view.getBoundingClientRect()
    const zoom=scale/fit,px=(cx-x)/scale,py=(cy-y)/scale
    left=rect.left;top=rect.top
    w=Math.max(1,bounds.clientWidth);h=Math.max(1,bounds.clientHeight)
    cx=bounds.offsetLeft+w/2;cy=bounds.offsetTop+h/2
    fit=Math.min(w/room.width,h/room.height)
    min=fit*.74
    max=Math.max(fit*2.5,Math.min(2.5,w/162))
    if(!zoom)return reset()
    scale=clamp(zoom*fit,min,max)
    x=cx-px*scale;y=cy-py*scale
    request()
  }
  function zoomBy(by,u=cx,v=cy){
    const next=clamp(scale*by,min,max)
    x=u+(x-u)*next/scale
    y=v+(y-v)*next/scale
    scale=next
    request()
  }
  function focus(i){
    const p=room.plots[i]
    scale=clamp(1.12/p.size,scale,max)
    x=cx-p.x*scale;y=cy-(p.y-60*p.size)*scale
    request()
  }
  // Reuse the composited scene during a continuous pinch or wheel zoom,
  // then let the browser rasterize the artwork at the final scale.
  function zoomGesture(by,u,v){
    if(!idle)scene.style.willChange='transform'
    zoomBy(by,u,v)
    clearTimeout(idle)
    idle=setTimeout(()=>{scene.style.willChange='';idle=0},160)
  }
  function pair(){
    const [a,b]=fingers.values()
    return [(a.x+b.x)/2-left,(a.y+b.y)/2-top,Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))]
  }
  listen('pointerdown',e=>{
    if(e.button!==0||fingers.size>=2)return
    moved=fingers.size>0
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    const target=e.target.closest('button')||view
    if(e.isTrusted)target.setPointerCapture(e.pointerId)
  })
  function move(e){
    const p=fingers.get(e.pointerId)
    if(!p)return
    const dx=e.clientX-p.x,dy=e.clientY-p.y
    if((!dx&&!dy)||(!moved&&Math.hypot(dx,dy)<6))return
    moved=true
    const from=fingers.size===2&&pair()
    p.x=e.clientX;p.y=e.clientY
    if(from){
      const [u,v,d]=pair()
      x+=u-from[0];y+=v-from[1]
      zoomGesture(d/from[2],u,v)
    }else{
      x+=dx;y+=dy;request()
    }
    if(e.cancelable)e.preventDefault()
  }
  listen('pointermove',move)
  // Cancel the browser's fling recognizer once a drag takes over. Otherwise
  // it can consume the first tap on a plant or a control after release.
  listen('touchmove',e=>{if(moved&&e.cancelable)e.preventDefault()})
  listen('pointerup',e=>{move(e);fingers.delete(e.pointerId)})
  for(const name of ['pointercancel','lostpointercapture'])listen(name,e=>{
    if(fingers.delete(e.pointerId))moved=true
  })
  view.addEventListener('click',e=>{
    if(moved&&e.detail){e.preventDefault();e.stopPropagation()}
  },{capture:true,signal:events.signal})
  listen('wheel',e=>{
    e.preventDefault()
    const delta=e.deltaY*(e.deltaMode===1?16:1)
    zoomGesture(Math.exp(-clamp(delta,-200,200)*.0026),e.clientX-left,e.clientY-top)
  })
  listen('keydown',e=>{
    const shifts={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}
    if(e.key==='+'||e.key==='=')zoomBy(1.35)
    else if(e.key==='-')zoomBy(1/1.35)
    else if(e.key==='Home'||e.key==='0')reset()
    else if(Object.hasOwn(shifts,e.key)){
      const [dx,dy]=shifts[e.key]
      x+=dx;y+=dy;request()
    }else return
    e.preventDefault()
  })
  listen('focusin',e=>{
    const pot=e.target.closest('.zen-position')?.querySelector('[data-pot]')
    if(pot&&e.target.matches(':focus-visible'))focus(+pot.dataset.pot)
  })
  const observer=new ResizeObserver(resize)
  observer.observe(bounds)
  const qualityObserver=new MutationObserver(refine)
  qualityObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-quality']})
  window.addEventListener('resize',resize,{signal:events.signal})
  resize()
  refine()
  return {reset,zoomBy,focus,dispose(){
    observer.disconnect();qualityObserver.disconnect();events.abort()
    cancelAnimationFrame(frame);clearTimeout(idle);clearTimeout(settled)
  }}
}

const careIcons={
  water:'<path fill="#6ebbbb" d="M9 14h18v16H9ZM9 18L1 10l6 15 2 1Z"/><path fill="none" d="M13 14C13 3 24 3 24 14M27 16Q39 14 34 23L27 26"/><path fill="#e5fffd" d="M18 17q-7 9 0 9t0-9Z"/>',
  feed:'<path fill="#c99358" d="M9 4H27L23 11Q37 33 23 32H11Q-1 32 12 11Z"/><path d="M11 10H25" stroke-width="4"/><circle cx="17" cy="22" r="8" fill="#ffefb5"/><path d="M17 27Q8 18 15 19L17 22Q18 16 23 16Q22 23 17 24Z" fill="#6bb664"/>',
  music:'<path fill="#bc7647" d="M3 23L25 21L33 25V32H3Z"/><ellipse cx="15" cy="23" rx="10" ry="3" fill="#335760"/><path fill="#e8a52e" d="M29 19Q17 19 6 9L16 2Q27 6 30 11Z"/><ellipse cx="10" cy="6" rx="9" ry="4" transform="rotate(-26 10 6)" fill="#ffdc81"/><path fill="none" d="M28 15V24L19 23"/><circle cx="9" cy="28" r="2" fill="#fcf0bf"/>',
  bug:'<path d="M7 30L21 16" stroke="#8e5933" stroke-width="6"/><path d="M29 6L31 27Q12 33 11 10Z" fill="#b8e4de"/><path d="M14 14L30 24M21 12L30 19M26 12L15 22M29 18L20 27" fill="none" stroke="#479585"/><ellipse cx="20" cy="10" rx="13" ry="6" transform="rotate(-20 20 10)" fill="#e5f6ec" stroke-width="3"/>',
  pest:`<g stroke="none">
    <ellipse cx="19" cy="26" rx="13" ry="5" fill="#1D3A3F40"/>
    <path d="M6 15 1 17m7 3-4 5m10-1-2 6m16-17 6 1m-6 4 6 4m-10 1 5 6" stroke="#4b4759" stroke-width="1.6"/>
    <path fill="#574f79" d="m4 17 8-10 14 2 6 10-9 9-14-2Z"/>
    <path fill="#a89acf" fill-opacity=".89" d="m5 16 8-10 13 2-6 12-9 3Z"/>
    <path fill="#e5ab4d" fill-opacity=".92" d="m26 8 6 10-10 8-2-6Z"/>
    <path fill="#ffdb83" d="m6 15 7-9 7 1-6 7Z"/>
    <path fill="none" d="m8 16 10-2 4 10" stroke="#fff1c2" stroke-width="1.1"/>
    <path fill="#423d5d" d="m8 21 9-3 5 6-4 6-8-2Z"/>
    <path class="mite-dust" fill="#ffbf4a" d="M2 8h4v4H2zm27-6h3v3h-3zm4 24h3v3h-3z"/>
    <path class="mite-dust" style="animation-delay:-.85s" fill="#a991cf" d="M18 1h4v4h-4zm15 9h4v4h-4zM2 26h3v3H2z"/>
  </g>`,
  coin:'<circle cx="18" cy="18" r="15" fill="#e49b24"/><circle cx="18" cy="16" r="13" fill="#ffda56" stroke="#fff2ab" stroke-width="3"/><path fill="#efa51a" d="M18 6L21 13L28 14L23 19L24 26L18 22L12 26L13 19L8 14L15 13Z"/>'
}
export const careIcon=id=>`<svg aria-hidden="true" viewBox="0 0 37 36" stroke="#58412b" stroke-linecap="round" stroke-width="1.7" stroke-linejoin="round">${careIcons[id]}</svg>`
