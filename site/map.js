import {layout} from './layout.js'
import {vessel} from './vessels.js'
import {spacing,project} from './walkways.js'
import {markers} from './markers.js'
import {refresh,mapGesture,touchTablet} from './world.js'
import {decorations,animateWorld,coast} from './scenery.js'
import {horizon,airborne} from './horizons.js'
import {icon} from './art.js'
import {reduced,outfit} from './game.js'

import {weather,cloudBank,settlement,guide,arrive} from './living.js'
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
const small=matchMedia('(max-width: 860px)')

const pinLeft=(x,selected)=>selected?'clamp(63px,'+x+'%,100% - 63px)':x+'%'
// Keep the world and its animation clock mounted for a selection on
// the same island. A different tier still uses the bridge travel path.
export function selectPin(root,lesson,focus){
  const view=root.querySelector('.map-window')
  const land=view?.querySelector('.district.active')||root.querySelector('.listing')
  if(!land)return false
  const pins=[...land.querySelectorAll('.node')]
  const post=pins.findIndex(p=>p.dataset.node===lesson.module)
  if(post<0)return false
  for(const [i,pin] of pins.entries()){
    const active=i===post
    if(pin.getAttribute('aria-pressed')===String(active))continue
    pin.style.setProperty('--x',pinLeft(pin.dataset.pinX,active))
    pin.setAttribute('aria-pressed',String(active))
  }
  for(const el of land.querySelectorAll('[data-side]')){
    const active=String(el.dataset.side===lesson.id)
    if(el.getAttribute('aria-pressed')!==active)el.setAttribute('aria-pressed',active)
  }
  view?.selectPost(pins[post],post,focus)
  return true
}
function pin(p,selected,list){
  const {m,final,msg,state,x,y}=p
  // A selected title expands horizontally on phones. Keep its edges
  // within the island even when the building sits on a headland.
  const left=pinLeft(x,m.id===selected.module)
  const glyph=state==='done'?'check':final?'crown':state==='locked'?'lock':m.icon
  return `<button class="node ${state} ${final?'boss':''}" data-node="${m.id}"
    data-pin-x="${x}" style="--x:${left};--y:${y}%" aria-pressed="${m.id===selected.module}" aria-label="${msg}, ${m.title}, ${state}">
    <span class="orb">${icon(glyph,18)}</span>
    <span class="node-name"><small>${msg}</small><strong>${m.title}</strong></span>${list?icon('arrow',16):''}</button>`
}
function stops(p,selected,done){
  const {m,sx,sy}=p
  const quick=m.lessons.length===1
  const stops=quick?m.lessons:m.lessons.slice(1)
  return `<div class="stops" style="--x:${sx}%;--y:${sy}%">${stops.map(n=>{
    const label=quick?'Quick play · '+n.title:n.title
    return `<button class="satellite ${done(n)?'lit':''}" data-${quick?'quick':'side'}="${n.id}"
      title="${label}" aria-label="${label}" aria-pressed="${!quick&&selected.id===n.id}">
      <span>${icon(done(n)?'check':quick?'flask':n.icon,15)}</span><em>${label}</em></button>`
  }).join('')}</div>`
}
function route(ps){
  return `<svg viewBox="0 0 100 100" class="rails" preserveAspectRatio="none" aria-hidden="true">
    ${ps.slice(1).map((p,i)=>`<path d="M${ps[i].x} ${ps[i].y}L${p.x} ${p.y}" class="${ps[i].state}"/>`).join('')}
    ${ps.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="7" fill="${p.final?'var(--gold)':'currentColor'}"/>`).join('')}
  </svg>`
}
function scenery(id,index,ps,phase,sky,world){
  const plan=layout(id,index)
  const [portX,portY]=project(...plan.berth)
  if(id==='cloud'||id==='game')return `<canvas class="island" width="1" height="1" aria-hidden="true"></canvas>
    <div class="scene">${settlement(id,index,ps,phase)}${decorations(id,index,ps,world)}</div>
    ${airborne(id,index,portX,portY)}`
  return `<div class="coast-air" aria-hidden="true"></div><canvas class="island" width="1" height="1" aria-hidden="true"></canvas>
    <div class="scene">
    ${settlement(id,index,ps,phase)}${weather(sky,phase)}${coast(id,portX,portY)}${decorations(id,index,ps,world)}</div>
    <button type="button" data-prop="gull" class="jetty" style="left:${portX-7}%;top:${portY-.25}%" aria-label="Greet the gull on the pier">
     <i class="perch" aria-hidden="true"><svg viewBox="0 0 60 50">
      <ellipse cx="28" cy="41" rx="15" ry="4" fill="#45250c44"/>
      <path d="M25 33v7h4m2-7v7h4" fill="none" stroke="#ec9b33" stroke-width="2"/>
      <path d="M12 24Q23 32 32 22C38 4 50 17 42 26Q39 44 12 24" fill="#fffcea"/>
      <circle cx="41" cy="19" r="1.5" fill="#19252a"/>
      <path d="M44 20l8 3-8 1" fill="#ed8b26"/>
     </svg><i class="wing"><svg viewBox="0 0 60 50">
       <path d="M34 28Q31 25 10 24L20 32Q33 37 34 28" fill="#9cabb4"/>
     </svg></i><svg class="tail" viewBox="0 0 60 50">
       <path d="M19 25l-10-2 9 7" fill="#344861"/>
     </svg></i><span aria-hidden="true"></span>
    </button>
    <button type="button" data-prop="boat" class="skiff" aria-label="Sound the boat horn">
    ${vessel(id)}<span aria-hidden="true"><i></i><i></i></span></button>
    <div class="breeze" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="gulls" aria-hidden="true">
      <i><svg viewBox="0 0 80 54"><path d="M7 17q9-3 13 6 6-9 16-6"/></svg></i>
      <i><svg viewBox="0 0 80 54"><path d="M46 4q6-1 10 5 5-6 12-5"/></svg></i>
      <i><svg viewBox="0 0 80 54"><path d="M39 33q7-3 11 5 5-7 13-5"/></svg></i>
    </div>`
}
function fog(id,i,ps,phase){
  // Feather the entire moving bank before its finite mask can clip a puff.
  // Preserve each transparent opening over a discovered landmark.
  const bank=cloudBank(id,i,ps,phase)
  const fade='radial-gradient(ellipse 50% 50% at 50% 50%,#000 56%,rgb(0 0 0 / .82) 70%,rgb(0 0 0 / .18) 90%,transparent 100%)'
  return bank.includes('mask-image:')?bank.replace('mask-image:','mask-image:'+fade+','):
    bank.replace('style=""','style="mask-image:'+fade+'"')
}
export function mapView({tiers,selected,done,status,number,list,world,level=1}){
  const current=tiers.findIndex(t=>t.level===selected.level)
  const lands=tiers.map((t,tier)=>{
    const plan=layout(t.path.id,tier)
    const modules=t.path.modules.filter(m=>m.level===t.level)
    const pins=markers(plan,modules.map(m=>Math.max(1,m.lessons.length-1)))
    return modules.map((m,i)=>{
      const final=m===t.boss
      return {m,final,state:status(m),msg:final?'Boss · '+t.name:'Quest '+number(t.path.modules.indexOf(m)+1),
        ...pins[i]}
    })
  })
  if(list)return `<div class="listing">${lands[current].map(p=>pin(p,selected,true)).join('')}</div>`
  const districts=lands.map((ps,i)=>{
    const locked=ps.every(p=>p.state==='locked')
    const count=ps.filter(p=>p.state==='done').length
    const phase=locked?0:count===ps.length?4:count>=ps.length-1?3:count||ps.some(p=>p.m.lessons.some(done))?2:1
    const id=tiers[i].path.id
    return `<section data-growth="${phase}" aria-label="${tiers[i].level} quests" class="district ${i===current?'active':'offstage'} ${locked?'fog':''}" style="left:${i*100}%">
      <div class="islet">${scenery(id,i,ps,phase,world.get('weather','auto'),world)}
        ${fog(id,i,ps,phase)}${i===current?guide(ps,selected,world):''}
        ${ps.map(p=>pin(p,selected,false)+stops(p,selected,done)).join('')}
      </div>
    </section>`
  }).join('')
  return `<div class="map-window" data-region="${current}" data-rank="${level}">
    <div class="canvas">${districts}</div>
    <canvas class="precipitation" aria-hidden="true" width="1" height="1"></canvas>
    <div class="map-foot"><div class="zoom">${[['out','minus','Zoom out'],['in','plus','Zoom in'],['reset','fit','Recenter map']].map(([id,g,t])=>`<button class="tool" data-zoom="${id}" aria-label="${t}" title="${t}">${icon(g,17)}</button>`).join('')}</div>
      <div class="minimap" aria-label="Tier mini-map">${lands.map((ps,i)=>`<button title="Fly to ${tiers[i].level}" aria-label="Fly to ${tiers[i].level}" data-fly="${i}">${route(ps)}</button>`).join('')}<i></i></div>
    </div></div>`
}

let details,sizing,visible,prior,disconnectInput
let camera={x:0,y:0,z:1},key=''
export function wireMap(root,id,focus=false,world){
  disconnectInput?.()
  disconnectInput=null
  details?.disconnect()
  sizing?.disconnect()
  visible?.disconnect()
  sizing=visible=details=null
  const view=root.querySelector('.map-window')
  horizon(view?id:null)
  if(!view)return
  const plane=view.querySelector('.canvas')
  const zoomOut=view.querySelector('[data-zoom=out]'),zoomIn=view.querySelector('[data-zoom=in]')
  const index=Number(view.dataset.region),overview=view.querySelector('.minimap i')
  const count=plane.children.length
  let step,follow,terrain,width,height,isletWidth,originX,originY,initial
  function layout(){
    width=plane.clientWidth;height=plane.clientHeight
    originX=width/2
    originY=plane.offsetTop+height/2
    const islet=plane.querySelector('.islet')
    isletWidth=islet.clientWidth
    step=parseFloat(getComputedStyle(islet).width)*spacing/100
    // Read initial scenery metrics with the map layout, before writing
    // positions, transforms or canvas sizes that invalidate it.
    initial??={width:view.clientWidth,height:view.clientHeight,isletWidth,originY,
      accents:Array.from(plane.children,land=>getComputedStyle(land).getPropertyValue('--deep').trim()||'#a76540')}
    for(const [i,district] of [...plane.children].entries())district.style.left=i*step+'px'
  }
  layout()
  visible=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      target.classList.toggle('offstage',!isIntersecting)
      for(const prop of target.querySelectorAll('[data-prop]'))prop.tabIndex=isIntersecting?0:-1
    }
    refresh(view)
  },{root:view,rootMargin:'0px 16%'})
  for(const district of plane.children)visible.observe(district)
  // A glimpse of the neighboring bridge can activate an entire district.
  // Pause far decorations individually, with room to drift back into view.
  details=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries)target.classList.toggle('out-of-view',!isIntersecting)
  },{root:view,rootMargin:'48px'})
  for(const el of plane.querySelectorAll('.climate i,.mist i,.gulls,.jetty,.skiff,.aerostat,.sonde,.pebble,.dock-drone'))details.observe(el)
  const nodes=[...plane.querySelectorAll('.node,.satellite')]
  const focusTier=()=>-index*step
  let target=nodes.find(n=>n.classList.contains('node')&&n.getAttribute('aria-pressed')==='true')
  const fingers=new Map()
  let drag,pinch,pending,frame,skipClick=false,lastTarget,pulled
  let wheelDelta=0,wheelEnd,wheelX,wheelY,anchorX,anchorY,resizePending=false
  // A contact change can occur between two frames. Rebase on the pending
  // sample without publishing an intermediate camera transform.
  function sample(input){
    if(!input)return camera
    const {base,a,b}=input
    if(!b)return {x:base.x+(a.x-input.sx),y:base.y+(a.y-input.sy),z:base.z}
    const distance=Math.hypot(a.x-b.x,a.y-b.y)
    const z=clamp(Math.round(base.z*distance/input.distance*100)/100,.7,2)
    return {z,x:(a.x+b.x)/2-input.ox-input.ax*z,y:(a.y+b.y)/2-input.oy-input.ay*z}
  }
  function pan(a){
    return {a,base:sample(pending),sx:a.x,sy:a.y}
  }
  function moving(){return !!(pinch||drag&&skipClick||wheelEnd)}
  function paint(animate=false){
    const {z}=camera
    const w=width,h=height
    const dx=w*(z*.5-.12),dy=h*(small.matches?Math.max(.16,(z-.75)*.5):z*.5-.14)
    const active=moving(),target=z<1?Math.ceil(44/z):44
    if(!active&&lastTarget!==target){
      lastTarget=target
      plane.style.setProperty('--tap',target+'px')
    }
    if(!active)view.classList.toggle('magnified',z>1)
    camera.x=clamp(camera.x,-dx-step*z*(count-1),dx)
    camera.y=clamp(camera.y,-dy,dy)
    plane.classList.toggle('glide',animate&&!reduced())
    plane.style.transform=`matrix3d(${z},0,0,0,0,${z},0,0,0,0,1,0,${camera.x},${camera.y},0,1)`
    overview.classList.toggle('glide',animate&&!reduced())
    overview.style.transform=`translate3d(${(-camera.x/(step*z))*100}%,${-camera.y/(h*z)*100}%,0) scale(${1/z})`
    if(active&&touchTablet()){
      terrain?.freeze()
      return
    }
    terrain?.measure(z,camera.x,w,isletWidth,camera.y,!!pinch)
    refresh(view)
    if(zoomIn.disabled!==(z>=2))zoomIn.disabled=z>=2
    if(zoomOut.disabled!==(z<=.7))zoomOut.disabled=z<=.7
  }
  function reset(glide=true){follow=null;camera={x:focusTier(),y:0,z:1};paint(glide)}
  function center(node){
    const w=width,h=height
    const z=Math.max(small.matches?1.04:1.1,camera.z)
    const island=node.closest('.islet'),land=node.closest('.district')
    const cluster=node.closest('.stops')||node
    const x=land.offsetLeft+island.offsetLeft+cluster.offsetLeft
    const y=island.offsetTop+cluster.offsetTop
    follow=null
    const home=small.matches&&z<=1.04
    const extent=h*(z>1.12 ? .42:.13)
    camera={x:home?-land.offsetLeft*z:(w/2-x)*z,
      y:home?0:clamp((h/2-y)*z,-extent,extent),z}
    paint(true)
  }
  const travel=key===id&&prior!==index&&!reduced()&&view.querySelector('.path-guide')
  if(key!==id||(!focus&&prior!==index&&!travel)){key=id;reset(false)}
  else{paint();if(focus)plane.getBoundingClientRect()}
  // Commit the previous transform before starting a camera move on a fresh DOM.
  if(travel){
    follow={...camera}
    for(const district of [plane.children[prior],plane.children[index]])district.classList.remove('offstage')
  }else if(focus==='tier')reset()
  else if(focus&&target)center(target)
  terrain=arrive(view,id,focus,camera,(x,progress)=>{
    if(!follow)return
    const start=clamp(progress*6,0,1),end=clamp((progress-.8)*5,0,1)
    const blend=start*start*(3-2*start)
    const z=follow.z+(1-follow.z)*blend
    const track=(50-x)*step/spacing*z
    camera={z,x:follow.x*(1-blend)+blend*(track+(focusTier()-track)*end*end*(3-2*end)),y:follow.y*(1-blend)}
    if(progress>=1)follow=null
    paint()
  },initial)
  view.selectPost=(pin,post,move)=>{
    target=pin
    focus=move
    if(move)center(pin)
    terrain.select?.(post,move)
  }
  const sprig=view.querySelector('.path-guide')
  if(sprig&&world)sprig.insertAdjacentHTML('beforeend',outfit(Number(view.dataset.rank),world))
  animateWorld(view,world)
  // Coalesce high-frequency input before touching layout or the compositor.
  function queue(){
    if(frame)return
    frame=requestAnimationFrame(()=>{
      frame=0
      if(!view.isConnected)return
      if(pending){camera=sample(pending);pending=null}
      if(wheelDelta){
        zoom(wheelDelta,wheelX,wheelY)
        wheelDelta=0
      }
      if(!moving()&&!fingers.size){
        mapGesture(view,false)
        if(pulled){pulled.style.removeProperty('--pull');pulled=null}
        if(resizePending){resizePending=false;resize();return}
      }
      paint()
    })
  }
  function zoom(delta,x=0,y=0){
    follow=null
    const z=clamp(Math.round((camera.z+delta)*100)/100,.7,2)
    const ratio=z/camera.z
    camera={z,x:x-(x-camera.x)*ratio,y:y-(y-camera.y)*ratio}
  }
  for(const button of view.querySelectorAll('[data-zoom]'))button.onclick=()=>{
    if(fingers.size)return
    const action=button.dataset.zoom
    if(action==='reset')reset()
    else{zoom(action==='in' ? .15:-.15);paint(true)}
  }
  view.addEventListener('wheel',e=>{
    if(e.ctrlKey||small.matches||!e.deltaY||fingers.size||e.target.closest('.map-foot'))return
    e.preventDefault()
    if(!wheelEnd){
      const r=view.getBoundingClientRect()
      anchorX=r.left+originX;anchorY=r.top+originY
      mapGesture(view,true)
    }
    wheelDelta+=e.deltaY<0?.1:-.1
    wheelX=e.clientX-anchorX;wheelY=e.clientY-anchorY
    clearTimeout(wheelEnd)
    wheelEnd=setTimeout(()=>{wheelEnd=0;queue()},80)
    queue()
  },{passive:false})
  const nonPassive={passive:false,capture:true}
  view.addEventListener('pointerdown',e=>{
    if(e.button||fingers.size>=2||e.target.closest('.map-foot')||!fingers.size&&!e.isPrimary)return
    if(!fingers.size){
      // Only the first contact needs a layout read. A second contact or
      // a wheel-to-touch handoff keeps this same viewport origin.
      if(!wheelEnd){
        const r=view.getBoundingClientRect()
        anchorX=r.left+originX;anchorY=r.top+originY
      }
      clearTimeout(wheelEnd)
      wheelEnd=wheelDelta=0
      skipClick=false
      mapGesture(view,true)
    }
    // Retain the original button as the capture target for a real tap.
    const owner=e.target.closest('button')||view
    if(e.isTrusted)owner.setPointerCapture(e.pointerId)
    const point={x:e.clientX,y:e.clientY,owner}
    fingers.set(e.pointerId,point)
    if(fingers.size===1){drag=pan(point);return}
    const [a,b]=fingers.values(),base=sample(pending)
    pinch={a,b,base,ox:anchorX,oy:anchorY,distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),
      ax:((a.x+b.x)/2-anchorX-base.x)/base.z,ay:((a.y+b.y)/2-anchorY-base.y)/base.z}
    drag=follow=null
    skipClick=true
    queue()
  },nonPassive)
  view.addEventListener('pointermove',e=>{
    const p=fingers.get(e.pointerId)
    if(!p)return
    if(e.cancelable)e.preventDefault()
    e.stopPropagation()
    p.x=e.clientX;p.y=e.clientY
    if(!pinch&&!skipClick&&Math.hypot(p.x-drag.sx,p.y-drag.sy)<5)return
    skipClick=true
    follow=null
    pending=pinch||drag
    queue()
  },nonPassive)
  view.addEventListener('click',e=>{
    if(skipClick&&e.detail&&!e.target.closest('.map-foot')){e.stopPropagation();e.preventDefault()}
  },true)
  function release(e){
    const p=fingers.get(e.pointerId)
    if(!p||e.type==='lostpointercapture'&&e.target!==p.owner)return
    if(skipClick&&e.type==='pointerup'&&(p.x!==e.clientX||p.y!==e.clientY)){
      p.x=e.clientX;p.y=e.clientY
      pending=pinch||drag
    }
    fingers.delete(e.pointerId)
    if(p.owner.hasPointerCapture(e.pointerId))p.owner.releasePointerCapture(e.pointerId)
    pinch=null
    drag=fingers.size?pan(fingers.values().next().value):null
    if(skipClick||resizePending)queue()
    else{
      mapGesture(view,false)
      if(pulled){pulled.style.removeProperty('--pull');pulled=null}
    }
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(type,release,nonPassive)
  disconnectInput=()=>{
    cancelAnimationFrame(frame)
    clearTimeout(wheelEnd)
    mapGesture(view,false)
  }
  for(const node of nodes){
    node.onpointerenter=e=>{
      if(fingers.size||moving()||pending||e.pointerType!=='mouse'||reduced())return
      pulled=node
      const b=node.getBoundingClientRect()
      node.style.setProperty('--pull',`translate(${(e.clientX-b.left-b.width/2)*.14}px,${(e.clientY-b.top-b.height/2)*.14}px)`)
    }
    node.onpointerleave=()=>{
      if(fingers.size||moving())return
      node.style.removeProperty('--pull');pulled=null
    }
    node.onfocus=()=>{if(!fingers.size&&!moving()&&node.matches(':focus-visible')&&(!focus||node!==target))center(node)}
  }
  prior=index
  function resize(){
    if(fingers.size||moving()){resizePending=true;return}
    const old=step,oldHeight=height
    layout()
    if(!old||!oldHeight||!height)return reset(false)
    camera.x*=step/old;camera.y*=height/oldHeight
    if(view.dataset.size)paint(false)
    view.dataset.size=width+'x'+height
  }
  sizing=new ResizeObserver(resize)
  sizing.observe(view)
}
