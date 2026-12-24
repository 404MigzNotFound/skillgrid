// One clock for the sky, sandbox instruments and visible arcade screens.
// A paused or detached surface never accumulates a backlog of simulation steps.
import {colors,reduced} from './game.js'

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
    if(!job.visible||dialog.open&&!job.modal)continue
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

const tau=Math.PI*2
const pointer={x:-300,y:-300}
let hover
document.addEventListener('pointermove',e=>{
  pointer.x=e.clientX;pointer.y=e.clientY
  if(e.pointerType!=='mouse'||reduced())return
  const tile=e.target.closest('[data-tilt]')
  if(hover!==tile&&hover){
    for(const k of ['--rx','--ry','--gx','--gy'])hover.style.removeProperty(k)
  }
  hover=tile
  if(!tile)return
  const r=tile.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
  const gain=tile.closest('.vault')?18:5
  tile.style.setProperty('--rx',(0.5-y)*gain+'deg')
  tile.style.setProperty('--ry',(x-0.5)*gain+'deg')
  tile.style.setProperty('--gx',x*100+'%')
  tile.style.setProperty('--gy',y*100+'%')
},{passive:true})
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
function circle(c,x,y,r){
  c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function line(c,x,y,a,b){
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
}
// Cache small moving glyphs in an atlas instead of laying out 130 strings per frame.
const glyphs=document.createElement('canvas')
glyphs.width=36;glyphs.height=130*16
const sky=document.querySelector('#sky')
let region='cyber'
export function atmosphere(id){
  region=id
  document.body.dataset.region=id
  refresh(sky)
}
const stars=Array.from({length:130},(_,i)=>({
  x:(i*.61803399)%1,y:((i+1)**2*.14159)%1,phase:i*3.15,v:6+i%13,
  code:((i*373+345)%65535).toString(16).toUpperCase().padStart(4,'0')
}))
function paintAtlas(){
  const c=glyphs.getContext('2d')
  if(!c)return
  c.clearRect(0,0,36,glyphs.height)
  c.font='11px "JetBrains Mono", monospace'
  c.fillStyle=colors.cyber
  stars.forEach((s,i)=>c.fillText(s.code,0,i*16+12))
  refresh(sky)
}
paintAtlas()
document.fonts.ready.then(paintAtlas)
surface(sky,(c,w,h,t)=>{
  const ink=colors[region],x=pointer.x,y=pointer.y
  c.strokeStyle=c.fillStyle=ink;c.lineWidth=1
  const halo=c.createRadialGradient(x,y,0,x,y,225)
  halo.addColorStop(0,ink+'21');halo.addColorStop(1,ink+'00')
  c.fillStyle=halo;c.fillRect(x-225,y-225,450,450)
  c.fillStyle=ink
  c.font='11px "JetBrains Mono", monospace'
  if(region==='cyber'){
    const a=w*.82+Math.min(40,x*.026),b=h*.34+y*.03,r=Math.min(w*.27,310)
    c.globalAlpha=.14
    for(let i=1;i<=5;i++){c.beginPath();c.arc(a,b,r*i/5,0,tau);c.stroke()}
    for(let i=0;i<48;i++){
      const dx=Math.sin(tau*i/48),dy=Math.cos(tau*i/48)
      line(c,a+r*dx,b+r*dy,a+(r-6)*dx,b+(r-6)*dy)
    }
    c.translate(a,b);c.rotate(t*.48)
    for(let i=0;i<20;i++){
      c.globalAlpha=.085*(1-i/20);c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-i*.027-.027,-i*.027);c.fill()
    }
    c.globalAlpha=.32;line(c,0,0,r,0)
    c.rotate(-t*.48);c.translate(-a,-b)
    for(const [i,s] of stars.entries()){
      const u=s.x*w,v=(s.y*h+t*s.v)%(h+80)-40
      const d=Math.hypot(x-u,y-v)
      c.globalAlpha=(d<135 ? .43:.105)*(.7+.3*Math.sin(t+s.phase))
      c.drawImage(glyphs,0,i*16,36,16,Math.round(u+(d<135?(u-x)*.12:0)),Math.round(v)-12,36,16)
    }
  }else if(region==='trade'){
    for(let j=0;j<12;j++){
      c.globalAlpha=.11
      c.beginPath()
      for(let i=0;i<=w+8;i+=8)c.lineTo(i,h*.55+Math.sin(i*.007+t+j*.1)*80+Math.sin(i*.018-t)*19+j*12+Math.max(0,130-Math.abs(x-i))*.17)
      c.stroke()
    }
    c.globalAlpha=.24
    for(let i=0;i<42;i++)c.fillText((96+Math.sin(i*8.2)*3).toFixed(2),w-((i*176+t*17)%(w+60)),(i*83.4)%h)
  }else{
    const ai=region==='ai',points=stars.slice(0,ai?50:35).map(s=>{
      const u=w*s.x+Math.cos(t*.24+s.phase)*20,v=h*s.y+Math.sin(t*.28+s.v)*27
      const force=Math.max(0,1-Math.hypot(x-u,y-v)/180)*.32
      return [u+(x-u)*force,v+(y-v)*force]
    })
    for(const [i,[u,v]] of points.entries()){
      for(let j=0;j<i;j++){
        const [a,b]=points[j],d=Math.hypot(a-u,b-v)
        if(d>Math.min(255,w*.25))continue
        const p=(i*.27+j*.3+t*(ai ? .36:.24))%1
        c.globalAlpha=.1
        line(c,u,v,a,b)
        c.globalAlpha=ai ? .4*Math.pow(Math.sin(Math.PI*p),6):.5
        if(ai)circle(c,u+(a-u)*p,v+(b-v)*p,2)
        else c.fillRect(u+(a-u)*p,v+(b-v)*p,6,3)
      }
      c.globalAlpha=.45;circle(c,u,v,1.6+Math.sin(t*2+i))
    }
  }
},1)
