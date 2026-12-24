// One clock for visible sandbox instruments on the map and in the lab book.
// A paused or detached surface never accumulates a backlog of simulation steps.
import {reduced} from './game.js'
import {random,tau} from './drawing.js'

const jobs=new Map(),visibility=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    const job=jobs.get(target)
    if(job)job.visible=isIntersecting
  }
  wake()
})
let frame=0,previous=0
const dialog=document.querySelector('dialog')
function wake(){
  if(!document.hidden&&!frame)frame=requestAnimationFrame(tick)
}
function tick(now){
  frame=0
  const dt=Math.min(.055,(now-previous)/1000)
  previous=now
  let repeat=false
  for(const [el,job] of jobs){
    if(!el.isConnected){stop(el);continue}
    if(!job.visible||job.paused||dialog.open&&!job.modal)continue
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
document.addEventListener('visibilitychange',wake)
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',wake)
new MutationObserver(wake).observe(dialog,{attributes:true,attributeFilter:['open']})
// Clean up hidden canvases promptly even when motion is disabled.
new MutationObserver(records=>{
  if(records.some(r=>r.removedNodes.length))for(const el of jobs.keys())if(!el.isConnected)stop(el)
}).observe(document.body,{subtree:true,childList:true})

export function surface(canvas,draw,cap=1.5){
  const c=canvas.getContext('2d')
  if(!c)return
  let w,h
  const resize=new ResizeObserver(([entry])=>{
    const d=Math.min(cap,window.devicePixelRatio||1)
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
// Two seamless charts travel with the map. The deep patches pass more
// slowly than the foam. The underlying track gradient stays unchanged.
const sky=document.querySelector('#sky')
export function atmosphere(id){
  const previous=document.body.dataset.region
  if(previous===id)return
  const sea=sky.parentElement
  sea.querySelector('.last-tide')?.remove()
  if(previous&&!reduced()&&sea.animate){
    const tide=document.createElement('div')
    tide.className='last-tide'
    tide.style.backgroundImage=getComputedStyle(sea).backgroundImage
    sea.prepend(tide)
    const fade=tide.animate({opacity:[1,0]},{duration:370,easing:'ease-out',fill:'both'})
    fade.onfinish=fade.oncancel=()=>tide.remove()
  }
  document.body.dataset.region=id
}
const surf=document.createElement('div')
surf.className='seascape'
sky.after(surf)
const swells=Array.from({length:2},()=>{
 const layer=document.createElement('div')
 layer.className='swell'
 surf.append(layer)
 return layer
})
let chartScale
function charts(scale){
 if(chartScale===scale)return
 chartScale=scale
 const rand=random(367)
 function tile(deep,crests=false){
  const el=document.createElement('canvas')
  const w=768,h=512
  el.width=w*scale;el.height=h*scale
  const c=el.getContext('2d')
  c.scale(scale,scale)
  c.lineCap='round'
  if(crests){
   // Groups of short, broken crests. Keep troughs slightly ahead of
   // the light ridge so they read as water even on pale track colors.
   for(let i=0;i<30;i++){
    const x=5+rand()*(w-102),y=7+rand()*(h-38),span=26+rand()*49
    const direction=i%2?1:-1,depth=1+Math.floor(rand()*3)
    c.globalAlpha=.58+.42*rand()
    for(let j=0;j<depth;j++){
     const start=x+rand()*19,top=y+j*(4+rand()*3),run=span*(1-j*.25)
     for(const k of [0,1]){
      const v=top+k*1.6
      c.strokeStyle=k?'#24656157':'#ffffddec'
      c.lineWidth=k?1:1.8-j*.32
      c.beginPath();c.moveTo(start,v)
      c.bezierCurveTo(start+run*.36,v-4*direction,start+run*.61,v+3*direction,start+run,v-1)
      c.stroke()
     }
    }
    c.fillStyle='#fffce2'
    for(let j=0;j<6;j++)c.fillRect(x+rand()*span,y+rand()*14,1+5*rand(),1.3)
   }
  }else if(deep){
   for(let i=0;i<64;i++){
    const r=28+rand()*82,x=r+rand()*(w-2*r),y=r+rand()*(h-2*r)
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,i%3?'#265b5c11':'#fff1ba23')
    g.addColorStop(1,'#ffffff00')
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
   }
  }else{
   for(let i=0;i<55;i++){
    const x=5+rand()*(w-60),y=8+rand()*(h-20),r=rand()**2*33+3
    c.strokeStyle=i%4?'#fffde88f':'#20575245'
    c.lineWidth=.6+rand()
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+r*.56,y-1.7,x+r,y);c.stroke()
    if(i%4===0){
     c.fillStyle='#fff8e8aa';c.fillRect(x+3,y+3,r*.54,1.25)
     c.fillRect(x+r+5,y-1,3,1.3)
    }
   }
   for(let j=0;j<15;j++){
    const x=60+rand()*(w-120),y=26+rand()*(h-52)
    for(let k=0;k<3;k++){
     c.beginPath()
     c.ellipse(x+k*9,y+k*3,20+k*3,5+k,0,tau*.53,tau*.89)
     c.strokeStyle='#fffce948';c.lineWidth=1;c.stroke()
    }
   }
  }
  return 'url('+el.toDataURL()+')'
 }
 surf.style.backgroundImage=tile(false)+','+tile(true)
 for(const layer of swells)layer.style.backgroundImage=tile(false,true)
}
export function followOcean({x,y,z},glide){
 surf.classList.toggle('glide',glide&&!reduced())
 const layer=(u,v)=>'calc(50% + '+u+'px) calc(50% + '+v+'px)'
 surf.style.backgroundPosition=layer(x,y)+','+layer(x*.55,y*.55)
 surf.style.backgroundSize=768*z+'px '+512*z+'px,'+768*(.55+.45*z)+'px '+512*(.55+.45*z)+'px'
}
// Reuse a small grain tile when the mobile address bar or viewport changes size.
let grain,grainScale
function tides(){
  const ctx=sky.getContext('2d')
  if(!ctx)return
  const w=sky.clientWidth,h=sky.clientHeight
  const scale=Math.min(window.devicePixelRatio||1,3)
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
    for(let k=0;k<10922;k++){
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
  const {clientX:x,clientY:y,target,pointerType}=move
  if(!target.isConnected||reduced())return
  const tile=target.closest('[data-tilt]')
  if(tile!==hover){clear(hover);hover=tile}
  if(tile&&pointerType==='mouse'){
    const r=tile.getBoundingClientRect(),u=(x-r.left)/r.width,v=(y-r.top)/r.height
    const gain=tile.closest('.vault')?18:5
    tile.style.setProperty('--rx',(0.5-v)*gain+'deg')
    tile.style.setProperty('--ry',(u-0.5)*gain+'deg')
    tile.style.setProperty('--gx',u*100+'%')
    tile.style.setProperty('--gy',v*100+'%')
  }else if(target.closest('.map-window')&&performance.now()-last>420&&!move.buttons){
    last=performance.now()
    ripple.animate([{transform:`translate3d(${x}px,${y}px,0) scale(.2)`,opacity:.8},
      {transform:`translate3d(${x}px,${y}px,0) scale(1.4)`,opacity:0}],{duration:950,easing:'ease-out'})
  }
}
document.addEventListener('pointermove',e=>{
  move=e
  if(!raf)raf=requestAnimationFrame(point)
},{passive:true})

// Visual feedback only. The lab retains pointer capture, answer checking and
// tap support. Keep the prompt just above the finger and inside its sandbox.
document.addEventListener('pointerdown',e=>{
  const card=e.target.closest('.decisions .drag-card')
  if(!card||!card.hasPointerCapture(e.pointerId))return
  const area=card.closest('.figure'),bins=card.parentElement.querySelectorAll('[data-bin]')
  if(!area)return
  const box=card.getBoundingClientRect(),bounds=area.getBoundingClientRect()
  const listeners=new AbortController(),options={signal:listeners.signal,passive:true}
  card.classList.add('lifted')
  card.addEventListener('pointermove',m=>{
    if(m.pointerId!==e.pointerId)return
    const x=m.clientX-e.clientX,y=m.clientY-e.clientY
    const lift=Math.min(1,Math.max(0,y/95))*(box.bottom-e.clientY+23)
    const dx=Math.max(bounds.left+9-box.left,Math.min(bounds.right-9-box.right,x))
    const dy=Math.max(bounds.top+6-box.top,Math.min(bounds.bottom-8-box.bottom,y-lift))
    card.style.translate=dx+'px '+dy+'px'
    for(const b of bins){
      const r=b.getBoundingClientRect()
      b.classList.toggle('drop-target',m.clientX>=r.left&&m.clientX<=r.right&&m.clientY>=r.top&&m.clientY<=r.bottom)
    }
  },options)
  function release(m){
    if(m.pointerId!==e.pointerId)return
    listeners.abort()
    card.classList.remove('lifted')
    card.style.translate=''
    bins.forEach(b=>b.classList.remove('drop-target'))
  }
  for(const name of ['lostpointercapture','pointerup','pointercancel'])card.addEventListener(name,release,options)
},{passive:true})
