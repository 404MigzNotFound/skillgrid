// One clock for visible sandbox instruments on the map and in the lab book.
// A paused or detached surface never accumulates a backlog of simulation steps.
import {reduced} from './game.js'
import {random,tau} from './drawing.js'

const wide=matchMedia('(min-width: 768px)')
export const touchTablet=()=>wide.matches&&navigator.maxTouchPoints>0
export const pixelRatio=(cap=2)=>Math.min(window.devicePixelRatio||1,cap,touchTablet()?1.5:2)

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
const jobs=new Map(),visibility=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    const job=jobs.get(target)
    if(job)job.visible=isIntersecting
  }
  wake()
})
let frame=0,previous=0,expanded=null
const dialog=document.querySelector('dialog')
function wake(){
  if(!document.hidden&&!frame)frame=requestAnimationFrame(tick)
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
    for(const job of jobs.values())job.dirty=true
    wake()
  }
}
function tick(now){
  frame=0
  if(document.hidden)return
  if(expanded&&!expanded.isConnected)expanded=null
  const dt=previous?Math.min(.055,(now-previous)/1000):0
  previous=now
  let repeat=false
  for(const [el,job] of jobs){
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
function stop(el){visibility.unobserve(el);jobs.get(el)?.dispose?.();jobs.delete(el)}
export function animate(el,draw,dispose){
  if(jobs.has(el))stop(el)
  const job={draw,dispose,elapsed:0,dirty:true,visible:false,modal:!!el.closest('dialog')}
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
  let w,h
  const resize=new ResizeObserver(([entry])=>{
    const d=pixelRatio(cap)
    w=entry.contentRect.width;h=entry.contentRect.height
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
    c.setTransform(d,0,0,d,0,0)
    refresh(canvas)
  })
  resize.observe(canvas)
  return animate(canvas,(time,dt)=>{
    if(!w||!h)return
    c.clearRect(0,0,w,h);c.save()
    draw(c,w,h,time,dt)
    c.restore()
  },()=>resize.disconnect())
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
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,i%3?'#265b5c11':'#fff1ba23')
    g.addColorStop(1,'#ffffff00')
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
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
  const scale=pixelRatio()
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
  if(mapBusy()||e.pointerType==='touch'||e.buttons)return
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
