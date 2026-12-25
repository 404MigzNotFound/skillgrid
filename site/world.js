// One clock for visible sandbox instruments on the map and in the lab book.
// A paused or detached surface never accumulates a backlog of simulation steps.
import {reduced} from './game.js'
import {random,tau} from './drawing.js'

const wide=matchMedia('(min-width: 768px)')
export const touchTablet=()=>wide.matches&&navigator.maxTouchPoints>0
const presets={low:1,balanced:1.5,high:2}
const prefKey='skillgrid.graphics'
let preference='auto',quality,slow=0,samples=0,lastChange=0
try{
  const stored=localStorage.getItem(prefKey)
  if(Object.hasOwn(presets,stored))preference=stored
}catch{}
export const graphics=()=>({preference,quality})
export const pixelRatio=(cap=2)=>Math.min(window.devicePixelRatio||1,cap,presets[quality]||2,touchTablet()?1.5:2)
function suggested(){
  const memory=navigator.deviceMemory??8,cores=navigator.hardwareConcurrency??8
  return memory<=2||cores<=2?'low':memory<=4||cores<=4||touchTablet()?'balanced':'high'
}
function applyGraphics(next){
  slow=samples=0
  if(quality===next){tides();return}
  quality=next
  lastChange=performance.now()
  document.documentElement.dataset.quality=next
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
  if(preference!=='auto'||dialog.open||mapBusy()||reduced()||now-lastChange<4000||ms<=0||ms>120)return
  if(ms>24)slow++
  if(++samples<120)return
  const next=slow>36?(quality==='high'?'balanced':'low'):
    slow<4&&now-lastChange>30000&&presets[quality]<presets[suggested()]?(quality==='low'?'balanced':'high'):quality
  slow=samples=0
  if(next!==quality)applyGraphics(next)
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
  if(previous)sampleBudget(now,now-previous)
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
    // Keep idle scenery inexpensive without slowing labs or camera input.
    let delta=dt
    if(el.classList.contains('map-window')){
      delta+=job.held||0
      if(quality==='low'&&dt&&delta<.045&&!gestureView){job.held=delta;repeat=true;continue}
      job.held=0
    }
    job.elapsed+=delta
    job.draw(job.elapsed,delta)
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
  function fit(){
    if(!w||!h)return
    const d=pixelRatio(cap)
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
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
  // Keep the static desktop backdrop at native resolution in Automatic.
  // A frame-budget change should resize moving surfaces without rebaking it.
  const scale=preference==='auto'&&!navigator.maxTouchPoints?Math.min(window.devicePixelRatio||1,2):pixelRatio()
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
wide.addEventListener('change',()=>{
  if(preference==='auto')applyGraphics(suggested())
  tides()
})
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
  .grove .zen{display:grid;gap:9px;min-width:0;position:relative;container-type:inline-size}
  .zen .zen-line{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between}
  .zen .zen-line h3{margin:0}
  .zen .zen-purse{display:flex;align-items:center;gap:6px;font-weight:750;font-size:.88rem}
  .zen-purse svg{width:23px;height:23px}
  .zen .zen-scene{width:100%;max-width:640px;aspect-ratio:620/400;position:relative;margin:auto;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse 80% 120% at 40% 20%,#b8ddc2,#73b6ab);border-radius:20px;border:1px solid #35655759}
  .zen-land{position:absolute;inset:0;display:block;width:100%}
  .grove .zen .zen-slot,.grove .zen .zen-drop{position:absolute;display:grid;place-items:center;padding:0;min-width:0;min-height:0;border:0;box-shadow:none;border-radius:50%;background:none;translate:-50% -76%;outline-offset:0;touch-action:manipulation;z-index:1}
  .grove .zen .zen-slot{width:16%;aspect-ratio:104/122}
  .zen .zen-slot svg{display:block;width:86%;height:auto;overflow:visible;pointer-events:none;transform:translateY(4%)}
  .zen .zen-slot:before{content:"";position:absolute;inset:65% 11% 1%;border-radius:50%;z-index:-1}
  .zen .zen-slot[aria-pressed=true]:before,.zen .zen-slot:focus-visible:before{background:#fff2bf8a;box-shadow:0 0 0 2px #fff2bd,0 0 0 4px #336955}
  .zen .zen-slot:active svg{scale:.94}
  .zen-thirst{position:absolute;bottom:14%;right:4%;width:18%;height:19%;border-radius:50% 5% 50% 50%;background:#63cbf4;rotate:-45deg;border:2px solid #fff;box-shadow:0 1px 3px #23444c88}
  .zen-stem{transform-origin:0 -3px;animation:zen-sway 5s ease-in-out infinite alternate}
  .zen-slot:nth-child(even) .zen-stem{animation-delay:-3s}
  .zen-slot.zen-happy .zen-stem{animation-duration:1.35s}
  .zen-eyes{transform-origin:0 14px;animation:zen-blink 6.2s infinite}
  .zen-slot:nth-child(odd) .zen-eyes{animation-delay:-2.4s}
  .zen-rays,.zen-glint{animation:zen-pulse 2.1s infinite alternate}
  .zen-walker{position:absolute;z-index:2;width:10.5%;aspect-ratio:6/7;pointer-events:none;translate:-50% -80%;transition:left 2.1s ease-in-out,top 2.1s ease-in-out}
  .zen-walker>svg{display:block;width:100%;height:100%}
  .zen-walker .sprig-kit{position:absolute}
  .zen-walker.zen-cheer{animation:zen-hop .42s 2 alternate}
  .grove .zen .zen-drop{width:clamp(36px,10%,54px);aspect-ratio:1;z-index:3;translate:-50% -50%;filter:drop-shadow(0 2px 3px #34472f66)}
  .zen-drop svg{width:86%;height:auto;pointer-events:none;animation:zen-float 1.3s ease-in-out alternate infinite}
  .zen .zen-spark{position:absolute;pointer-events:none;z-index:4;width:8px;height:8px;border-radius:50%;background:#ffdc64;border:1px solid #fff5aa}
  .zen .zen-tools{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
  .grove .zen .zen-tools button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:0;padding:7px 2px;line-height:1.15;height:auto;font-size:clamp(.7rem,3.7cqw,.89rem);text-align:center;border-radius:13px;touch-action:manipulation}
  .zen-tools button:active{transform:translateY(2px)}
  .zen-tools button>svg{width:34px;height:34px}
  .zen .zen-tools button small{font-size:.85em;color:inherit}
  .zen .zen-tools [aria-pressed=true]{background:#296650;color:#fff7df;border-color:#235443}
  .zen .zen-caption{display:grid;gap:4px;padding:0 2px}
  .zen .zen-hint{font-size:.86rem;min-height:2.6em;line-height:1.3}
  .zen .zen-choose{display:flex;align-items:center;gap:5px}
  .grove .zen .zen-choose select{min-width:0;width:100%;flex:1;padding:7px;font:inherit;font-weight:700;text-overflow:ellipsis}
  .grove .zen .zen-choose button{min-width:40px;min-height:42px;padding:0 9px}
  .zen .zen-choose .tool{display:grid;place-items:center}
  .zen .zen-choose .tool svg{width:21px;height:21px}
  .zen .zen-album{display:flex;align-items:center;justify-content:space-between;gap:5px}
  .zen .zen-album small{font-size:.82rem}
  .zen .zen-album progress{width:23%;height:9px;accent-color:#418858}
  .zen .zen-line small{font-size:.83rem}
  .zen .zen-help{font-size:.86rem;line-height:1.5}
  :root[data-theme=night] .zen-scene{background:radial-gradient(ellipse at 50% 40%,#53758a,#23384e)}
  :root[data-theme=night] .zen-land{filter:brightness(.79) saturate(.9)}
  :root[data-theme=night] .zen-plant{filter:drop-shadow(0 0 6px #fdf2a974)}
  :root[data-theme=night] .zen-rare{filter:drop-shadow(0 0 9px #b0fffd)}
  .zen .zen-slot:focus-visible,.zen .zen-drop:focus-visible{outline:3px solid #245545}
  .zen .zen-slot:hover:before{background:#fff4b45c}
  .zen-scene .zen-slot{cursor:pointer}
  @container(max-width:390px){
    .zen .zen-choose{gap:1px}
    .grove .zen .zen-choose button{min-width:32px;padding:0 4px}
    .zen .zen-tools button small{font-size:.88em}
  }
  @keyframes zen-sway{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}
  @keyframes zen-pulse{from{opacity:.46}to{opacity:1}}
  @keyframes zen-float{from{transform:translateY(1px) rotate(-5deg)}to{transform:translateY(-6px) rotate(5deg)}}
  @keyframes zen-hop{to{transform:translateY(-7px) rotate(-7deg)}}
  @keyframes zen-blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.12)}}
  :root[data-quality=low] .zen :is(.zen-eyes,.zen-rays,.zen-glint,.zen-slot:not(.zen-happy) .zen-stem){animation:none}
  :root[data-quality=low] .zen :is(.zen-plant,.zen-land){filter:none}
  @media(prefers-reduced-motion:reduce){
    .zen *{animation:none!important;transition:none!important}
  }
`
document.head.append(effects)


// The nursery shares the island's 2:1 projection. Each plot has an HTML
// hit target anchored at its pot, independent of the animated foliage.
export const plotPoint=i=>[310+(i%3-Math.floor(i/3))*86,150+(i%3+Math.floor(i/3))*43]
const repeatArt=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function terrace(x,y,r,h,top,west,east){
  const d=r/2
  return `<g transform="translate(${x} ${y})" stroke="#553f2833" stroke-linejoin="round">
    <path d="M-${r} 0 0 ${d}v${h}l-${r}-${d}Z" fill="${west}"/>
    <path d="M${r} 0 0 ${d}v${h}l${r}-${d}Z" fill="${east}"/>
    <path d="M-${r} 0 0 -${d} ${r} 0 0 ${d}Z" fill="${top}"/></g>`
}
const wingMarks={
  net:'M-8 7V-7H8V7ZM-5-3H5M-5 2H5',
  cyber:'M0-9L8-6V0Q7 6 0 9Q-7 6-8 0V-6ZM-4-1L-1 3 4-3',
  music:'M-4 5V-5L6-8V2M-4 5a3 2 0 1 1-6 0 3 2 0 1 1 6 0M6 2a3 2 0 1 1-6 0 3 2 0 1 1 6 0',
  ai:'M-8 6V-5H8V6ZM0-5V-9M-3-1V2M3-1V2',
  game:'M-8 6Q-12 10-9-3Q-8-7 0-5Q8-7 9-3Q12 10 8 6L5 3H-5ZM-7-1H-2M-4-3V1M4 0L6-2',
  software:'M-5-5L-10 0-5 5M5-5L10 0 5 5M2-7L-2 7',
  cloud:'M-6 5Q-14 2-8-3L-6-3Q0-13 6-3Q15-1 7 5Z',
  trade:'M-8 6V1M-2 6V-2M4 6V-6M-9-4L7-9'
}
function wing([id,name,level],i){
  const k=i%4,side=i<4?-1:1,x=310+side*(68+k*68),y=85+k*34
  const paint=['#4684a2','#c65b40','#49887b','#8276a7','#a85240','#3c7791','#3b9389','#be8138'][i]
  const h=level*5
  return `<g transform="translate(${x} ${y})"><title>${name} · ${level?'Level '+level:'Planned'}</title>
    ${terrace(0,0,43,13,'#96bd6f','#9c8357','#725c44')}
    <ellipse cy="7" rx="30" ry="12" fill="#344d3533"/>
    ${!level?`<g transform="translate(0 -3)"><path d="M-22 4L0-7 22 4 0 15Z" fill="#cfcd92" stroke="#6d824d" stroke-dasharray="4 3"/>
      <path d="M-12 3v-14" stroke="#765542" stroke-width="3"/><path d="M-11-11L1-8-11-4Z" fill="${paint}"/>
      <path d="M4 6Q-3-6 1-7Q8-6 7 2Q10-9 17-7Q19 0 4 6" fill="#347c54"/></g>`:
      terrace(0,-14-h,25,19+h,'#fcdf90','#ffe6ab','#c38551')+
      repeatArt(3,t=>`<path d="M${-21+t*7} ${-8+t*3.5-h}l4 2v6l-4-2ZM${4+t*7} ${.5-t*3.5-h}l4-2v6l-4 2Z" fill="${t===1?'#ffffba':'#325561'}"/>`)+
      terrace(0,-20-h,30,7,paint,paint,'#63453b')+
      `<g transform="translate(0 ${-26-h})"><circle r="13" fill="#234847" stroke="#ffe39d" stroke-width="2"/>
       <path d="${wingMarks[id]}" fill="none" stroke="#fff2c4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`}
  </g>`
}
export function terraceArt(lots){
  return `<svg class="zen-land" viewBox="0 0 620 400" aria-hidden="true">
    <path d="M43 215l267 136 267-136M93 276l28 14m383 0 24-12M194 339l32 15m210-14 18-9" stroke="#fffce1" stroke-width="4" stroke-linecap="round" opacity=".58" fill="none"/>
    ${terrace(310,177,298,29,'#91b466','#c18d56','#956343')}
    ${lots.map(wing).join('')}
    ${terrace(310,222,280,22,'#9abb67','#c99055','#946141')}
    ${terrace(310,220,278,7,'#a5c975','#719952','#5b824d')}
    ${terrace(310,225,260,4,'#e7c58d','#ae824d','#987747')}
    ${repeatArt(9,i=>{
      const [x,y]=plotPoint(i)
      return terrace(x,y-8,75,6,'#ffe2a9','#ca9059','#bf8050')+terrace(x,y-10,65,4,i%2?'#aecf78':'#b8d681','#749e57','#698e49')+
      `<ellipse cx="${x+4}" cy="${y+1}" rx="36" ry="13" fill="#48552c40"/><path d="M${x-49} ${y-9}l-4-6 6 3 2-5 2 7" fill="#5c9947"/>
      <g fill="#fff6c6"><circle cx="${x+41}" cy="${y-11}" r="2.4"/><circle cx="${x+46}" cy="${y-7}" r="1.9"/></g>`
    })}
    ${repeatArt(2,i=>`<g transform="translate(${i?620:0} 0) scale(${i?-1:1} 1)">
      ${repeatArt(4,n=>`<g transform="translate(${65+67*n} ${237+33.5*n})">
      <ellipse cy="3" rx="18" ry="6" fill="#49603355"/>
      <path d="M-15 3Q-20-10-9-9Q-4-23 4-12Q18-12 15 3Q0 12-15 3" fill="#397955"/>
      <path d="M-15-4Q-10-11-7-9Q-3-19 4-12Q14-11 12-5Q-1 2-15-4" fill="#69a355"/>
      <circle cx="-6" cy="-7" r="3" fill="#ffedad"/><circle cx="5" cy="-8" r="3" fill="#efa36c"/></g>`)}
      <path d="M14 253l13 6m7 3 24 11M120 325l12 6m12 6 6 3" stroke="#fff6cf" opacity=".74" stroke-linecap="round" stroke-width="3"/></g>`)}
    ${terrace(310,363,32,8,'#f6d799','#b78655','#95663f')+terrace(310,372,27,7,'#ffe5ae','#b78655','#95663f')}
  </svg>`
}

const flowers={cyber:'#f47751',net:'#72dcf2',trade:'#ed9166',ai:'#bd93ea',music:'#ffc439',software:'#68b9e1',game:'#ee8dd0',cloud:'#fbedff',clover:'#cde64f'}
const rosette=(n,r,w,h,color)=>repeatArt(n,i=>
  `<ellipse transform="rotate(${360*i/n})" cy="-${r}" rx="${w}" ry="${h}" fill="${color}" stroke="#61412b66" stroke-width="1.2"/>`)
const sproutLeaves=`<path d="M0-6Q-26-1-30-25Q-9-27 0-6" fill="#7aba51"/><path d="M0-6Q27-6 31-29Q6-30 0-6" fill="#4d995a"/>
  <path d="M-21-20L0-6 21-23" fill="none" stroke="#ceeb70" stroke-width="2"/>`
function blossom(kind,color,green){
  switch(kind){
    case 'cyber':return `<path d="M-25-44Q-47-64-28-76Q-12-84 3-69Q19-83 30-69Q43-51 23-41Z" fill="${green}"/>
      <path d="M-30-55Q-2-88 30-57Q29-28 0-28Q-23-30-30-55Z" fill="${color}"/>
      <path d="M-22-54Q0-39 23-55Q17-34 0-36Q-17-35-22-54Z" fill="#772f36"/>
      <path d="M-19-54l6 10 2-7 7 2 3 6 4-6 8-2 2 7 7-10" fill="ivory" stroke="none"/>`
    case 'net':return repeatArt(7,i=>`<g transform="translate(0 -7) rotate(${i*19-57})">
      <path d="M0 0Q-10-25 0-60" stroke="${green}" stroke-width="5" fill="none"/>
      ${repeatArt(3,k=>`<path d="M-4 ${-14-k*11}q-12-7-10-15q10 2 10 13q3-10 11-12q-1 10-11 14" fill="${k%2?'#9ac956':green}"/>`)}
      <circle cy="-61" r="5" fill="${color}"/><circle cy="-62" r="2" fill="#fff" stroke="none"/></g>`)
    case 'trade':return `<path d="M-12 0V-22Q-37-21-37-38V-48Q-30-58-23-48V-37L-12-35V-57Q0-78 12-57V-27L23-31V-53Q30-62 37-53V-33Q37-14 12-14V0Z" fill="${green}"/>
      <path d="M-5-9V-54M4-9V-54M30-36V-49M-30-44V-37" stroke="#bade75" stroke-width="4"/>
      <g transform="translate(0 -64)">${rosette(6,7,5,7,color)}<circle r="6" fill="#ffe576"/></g>`
    case 'ai':return `<path d="M-8 0Q9-17-15-35L-26-49Q-11-45 0-36L6-66 13-65 7-36 28-47Q4-23 7-13L10 0Z" fill="#955637"/>
      ${[[-22,-45],[18,-40],[2,-63]].map(([x,y])=>`<g transform="translate(${x} ${y})">
      <ellipse rx="22" ry="13" fill="${green}"/><ellipse cy="-6" rx="19" ry="10" fill="#81b75d"/>
      <path d="M-12-5L1-12 12-3-12-5" stroke="#ffefb0" stroke-width="2"/>
      <g fill="${color}"><circle cx="-12" cy="-5" r="5"/><circle cx="1" cy="-12" r="5"/><circle cx="12" cy="-3" r="5"/></g></g>`).join('')}`
    case 'software':return [-1,1,0].map(i=>`<g transform="rotate(${i*20})">
      <rect x="-6" y="${i?-49:-77}" width="12" height="${i?48:77}" rx="5" fill="${green}"/>
      ${repeatArt(i?2:3,k=>`<rect x="-7" y="${-22-k*21}" width="14" height="4" fill="#d9df77" rx="2"/>`)}
      <g transform="translate(0 ${i?-30:-54}) scale(.75)">${sproutLeaves}<path d="M0-7Q-14-16 0-34Q12-15 0-7" fill="${color}"/></g></g>`).join('')
    case 'music':return `<g transform="translate(0 -55)">${rosette(13,20,7,12,color)}
      <circle r="18" fill="#a56337" stroke="#f8ed8f" stroke-width="3"/>
      <path d="M-7 9L0-12 8 9ZM0 6L11-9" stroke="#ffde78" stroke-width="3"/></g>`
    case 'game':return `<g transform="translate(0 -54)">${rosette(5,16,15,17,color)}${rosette(5,9,8,12,'#9966b6')}
      <path d="M0-14L4-4 14 0 4 4 0 14-4 4-14 0-4-4Z" fill="#ffec8c"/></g>`
    case 'cloud':return `<ellipse cy="-24" rx="40" ry="11" fill="${green}"/>
      ${repeatArt(7,i=>`<g transform="translate(0 -29) rotate(${i*23-69})">
        <path d="M0 0Q-26-22 0-50Q26-22 0 0" fill="${i%2?color:'#e5adcc'}"/></g>`)}
      <ellipse cy="-33" rx="17" ry="7" fill="#ffce53"/>`
    default:return `<g transform="translate(0 -51) rotate(35)">${rosette(4,15,15,17,green)}
      ${rosette(4,12,8,11,color)}<circle r="7" fill="#fff5a6"/></g>`
  }
}
export function plantArt(seed,stage){
  const {kind,variant}=seed
  const gold=variant==='gold',night=variant==='night',rare=gold||night
  const color=gold?'#ffcc4c':night?'#9fe9ff':flowers[kind]
  const green=gold?'#d29524':night?'#7566bc':'#38875b'
  const pot=gold?'#d39422':night?'#6d5b96':variant==='heritage'?'#43848a':variant==='crown'?(seed.id.endsWith('-0')?'#d68626':'#975336'):'#c76c47'
  const buds=`<path d="M0-29Q-24-40 0-60Q24-40 0-29" fill="${color}"/>
    <path d="M0-27Q-17-30-18-46L0-36 18-46Q16-30 0-27" fill="${green}"/>`
  return `<svg viewBox="-52 -94 104 122" aria-hidden="true" class="zen-plant ${rare?'zen-rare':''}">
    ${stage===3?`<g fill="#ffdf69" class="zen-rays">${repeatArt(12,i=>`<path transform="translate(0 -42) rotate(${i*30})" d="M0-53L4-41 0-35-4-41Z"/>`)}</g>`:''}
    <g stroke="#453825" stroke-width="1.8" stroke-linejoin="round">
    <ellipse cy="-2" rx="32" ry="12" fill="#663e2c" stroke="#fae2a0" stroke-width="4"/>
    <g class="zen-stem">
     <path d="M0-2Q-4-12 0 ${stage===0?-23:stage===1?-32:-49}" stroke="${green}" stroke-width="6" fill="none"/>
     ${stage>=2?blossom(kind,color,green):stage?buds:`<g transform="translate(0 -13) scale(.68)">${sproutLeaves}</g>`}
     ${sproutLeaves}
    </g>
    <path d="M-31-2Q0 13 31-2L25 17Q0 31-25 17Z" fill="${pot}"/>
    <path d="M-23 3L-19 17M-16 6L-14 18" stroke="#ffc68a" stroke-width="3"/>
    <path d="M-33-5Q0 10 33-5V2Q0 17-33 2Z" fill="${stage===3?'#ffde61':'#ffba7a'}"/>
    ${variant==='crown'||gold?'<path d="M12 5l3 8 9-1 2-10-5 5-3-4-1 5Z" fill="#ffe05c" stroke="#734d27"/>':''}
    <g class="zen-eyes" fill="#362723"><circle cx="-7" cy="14" r="2"/><circle cx="7" cy="14" r="2"/></g>
    <path d="M-3 16q3 4 6 0" stroke-linecap="round" fill="none"/>
    ${rare||stage===3?`<path class="zen-glint" d="M32-46l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="${night?'#c7fbff':'#ffea78'}" stroke="#fff6bd"/>`:''}
    </g></svg>`
}

const careIcons={
  water:'<path fill="#6ebbbb" d="M9 14h18v16H9ZM9 18L1 10l6 15 2 1Z"/><path fill="none" d="M13 14C13 3 24 3 24 14M27 16Q39 14 34 23L27 26"/><path fill="#e5fffd" d="M18 17q-7 9 0 9t0-9Z"/>',
  feed:'<path fill="#c99358" d="M9 4H27L23 11Q37 33 23 32H11Q-1 32 12 11Z"/><path d="M11 10H25" stroke-width="4"/><circle cx="17" cy="22" r="8" fill="#ffefb5"/><path d="M17 27Q8 18 15 19L17 22Q18 16 23 16Q22 23 17 24Z" fill="#6bb664"/>',
  music:'<path fill="#bc7647" d="M3 23L25 21L33 25V32H3Z"/><ellipse cx="15" cy="23" rx="10" ry="3" fill="#335760"/><path fill="#e8a52e" d="M29 19Q17 19 6 9L16 2Q27 6 30 11Z"/><ellipse cx="10" cy="6" rx="9" ry="4" transform="rotate(-26 10 6)" fill="#ffdc81"/><path fill="none" d="M28 15V24L19 23"/><circle cx="9" cy="28" r="2" fill="#fcf0bf"/>',
  bug:'<path d="M7 30L21 16" stroke="#8e5933" stroke-width="6"/><path d="M29 6L31 27Q12 33 11 10Z" fill="#b8e4de"/><path d="M14 14L30 24M21 12L30 19M26 12L15 22M29 18L20 27" fill="none" stroke="#479585"/><ellipse cx="20" cy="10" rx="13" ry="6" transform="rotate(-20 20 10)" fill="#e5f6ec" stroke-width="3"/>',
  pest:'<path d="M16 13L10 3M21 13L28 3M11 19L3 13M25 19L33 13M11 23L4 29M26 23L33 29" stroke-width="3"/><circle cx="18" cy="12" r="7" fill="#53396b"/><ellipse cx="18" cy="21" rx="12" ry="11" fill="#ae72d5"/><path d="M18 10V32M11 16L13 19M25 16L23 19" stroke-width="3"/><circle cx="15" cy="9" r="2" fill="white"/><circle cx="21" cy="9" r="2" fill="white"/>',
  coin:'<circle cx="18" cy="18" r="15" fill="#e49b24"/><circle cx="18" cy="16" r="13" fill="#ffda56" stroke="#fff2ab" stroke-width="3"/><path fill="#efa51a" d="M18 6L21 13L28 14L23 19L24 26L18 22L12 26L13 19L8 14L15 13Z"/>'
}
export const careIcon=id=>`<svg aria-hidden="true" viewBox="0 0 37 36" stroke="#58412b" stroke-linecap="round" stroke-width="1.7" stroke-linejoin="round">${careIcons[id]}</svg>`
