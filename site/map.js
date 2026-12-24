import {layout,waterline} from './layout.js'
import {spacing,project} from './walkways.js'
import {markers} from './markers.js'
import {refresh} from './world.js'
import {decorations,animateWorld} from './scenery.js'
import {horizon,airborne} from './horizons.js'
import {icon} from './art.js'
import {reduced} from './game.js'

import {weather,cloudBank,settlement,guide,arrive} from './living.js'
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
const small=matchMedia('(max-width: 860px)')

function pin(p,selected,list){
  const {m,final,msg,state,x,y}=p
  // A selected title expands horizontally on phones. Keep its edges
  // within the island even when the building sits on a headland.
  const left=m.id===selected.module?'clamp(63px,'+x+'%,100% - 63px)':x+'%'
  const glyph=state==='done'?'check':final?'crown':state==='locked'?'lock':m.icon
  return `<button class="node ${state} ${final?'boss':''}" data-node="${m.id}"
    style="--x:${left};--y:${y}%" aria-pressed="${m.id===selected.module}" aria-label="${msg}, ${m.title}, ${state}">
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
// Keep each crest in map coordinates. The camera can pan every crest
// with a single parent transform without repainting a screen-sized texture.
function wavelets(tier){
 const rows=[[-5,2],[14,3],[30,2],[53,1],[68,2],[84,3],[101,2]]
 const waves=[]
 let seed=41+tier*97
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(const [y,count] of rows)for(let i=0;i<count;i++){
  const left=(i+(rand()-.5)*.45)/(count-.5)*50
  const side=rand()<.5?1:-1
  for(const x of [left-6,100-left]){
   const style='left:'+x+'%;top:'+(y+rand()*12-6)+'%;width:'+(4+rand()*5)+'%;'+
     '--flow:'+(side*(20+rand()*28))+'px;animation-duration:'+(5+rand()*5)+'s;animation-delay:-'+(rand()*10)+'s'
   waves.push(`<svg aria-hidden="true" class="swell" viewBox="0 0 84 22" style="${style}">
    <path d="M2 8q19-5 42-1t37-2M17 14q12-3 23-1t19-1" stroke="#38766e66" stroke-width="2"/>
    <path d="M3 6q19-5 41-1t36-2M17 12q12-3 23-1m4 1h6m-23 6h9m-19-1h2"/>
   </svg>`)
  }
 }
 return waves.join('')
}
function scenery(id,index,ps,phase,sky){
  const plan=layout(id,index)
  const [portX,portY]=project(...plan.berth)
  if(id==='cloud'||id==='game')return `<canvas class="island" width="1" height="1" aria-hidden="true"></canvas>
    <div class="scene">${settlement(id,index,ps,phase)}${decorations(id,index)}</div>
    ${airborne(id,index,portX,portY)}`
  return `${wavelets(index)}<canvas class="island" width="1" height="1" aria-hidden="true"></canvas>
    <svg class="waterline" viewBox="0 0 1000 800" aria-hidden="true">
     <path d="${waterline(plan,38)}" />
     <path d="${waterline(plan,45)}" />
     <path transform="translate(${(portX-27)*10} ${(portY-66.75)*8})" d="M184 611q25 12 53 7m-22-9q14 9 39 3m-11-36q24 12 48 1" />
    </svg>
    <div class="scene">
    ${settlement(id,index,ps,phase)}${weather(sky,phase)}${decorations(id,index)}</div>
    <button type="button" data-prop="gull" class="jetty" style="left:${portX-7}%;top:${portY-.25}%" aria-label="Greet the gull on the pier">
     <svg viewBox="0 0 60 50" aria-hidden="true">
      <ellipse cx="28" cy="41" rx="15" ry="4" fill="#45250c44"/>
      <path d="M25 33v7h4m2-7v7h4" fill="none" stroke="#ec9b33" stroke-width="2"/>
      <path d="M12 24Q23 32 32 22C38 4 50 17 42 26Q39 44 12 24" fill="#fffcea"/>
      <circle cx="41" cy="19" r="1.5" fill="#19252a"/>
      <path d="M44 20l8 3-8 1" fill="#ed8b26"/>
      <path class="wing" d="M34 28Q31 25 10 24L20 32Q33 37 34 28" fill="#9cabb4"/>
      <path d="M19 25l-10-2 9 7" fill="#344861"/>
     </svg><span aria-hidden="true"></span>
    </button>
    <button type="button" data-prop="boat" class="skiff" aria-label="Splash the sailboat">
    <svg viewBox="0 0 130 104" aria-hidden="true">
     <g class="reflection" opacity=".38">
      <path d="M33 85L110 87 85 95 52 94Z" fill="#78462e"/>
      <path d="M62 92L26 94 59 101ZM69 92L97 94 72 103Z" fill="#ffefcd"/>
     </g>
     <path d="M23 81Q57 68 107 84L94 95 54 94Z" fill="#306565" opacity=".32"/>
     <path d="M31 91l25 5 26 1m-9 4h20M10 87l17 3M79 90l34-2" fill="none" stroke="#eaf6db" stroke-width="2"/>
     <path d="M11 66L116 75 92 89 47 86Z" fill="#934c2f"/>
     <path d="M11 66L116 75 85 60 41 56Z" fill="#edc181"/>
     <path d="M11 66L116 75" stroke="#fff5da" stroke-width="4"/>
     <path d="M64 69V4" stroke="#734428" stroke-width="3"/>
     <path d="M60 11Q35 48 18 59L60 64Z" fill="#fffbdf"/>
     <path d="M69 15L108 69 69 64Z" fill="#f6dbb5"/>
     <path d="M69 30L96 65 69 61Z" fill="#ce5833"/><path class="pennant" d="M64 4l21 5-21 6Z" fill="#ce5833"/>
    </svg><span aria-hidden="true"><i></i><i></i></span></button>
    <div class="breeze" aria-hidden="true"><i></i><i></i><i></i></div>
    <svg class="gulls" viewBox="0 0 80 54" aria-hidden="true">
      <path d="M7 17q9-3 13 6 6-9 16-6"/><path d="M46 4q6-1 10 5 5-6 12-5"/><path d="M39 33q7-3 11 5 5-7 13-5"/>
    </svg>`
}
export function mapView({tiers,selected,done,status,number,list,world}){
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
      <div class="islet">${scenery(id,i,ps,phase,world.get('weather','auto'))}
        ${cloudBank(id,i,ps,phase)}${i===current?guide(ps,selected,world):''}
        ${ps.map(p=>pin(p,selected,false)+stops(p,selected,done)).join('')}
      </div>
    </section>`
  }).join('')
  return `<div class="map-window" data-region="${current}">
    <div class="canvas">${districts}</div>
    <canvas class="precipitation" aria-hidden="true" width="1" height="1"></canvas>
    <div class="map-foot"><div class="zoom">${[['out','minus','Zoom out'],['in','plus','Zoom in'],['reset','fit','Recenter map']].map(([id,g,t])=>`<button class="tool" data-zoom="${id}" aria-label="${t}" title="${t}">${icon(g,17)}</button>`).join('')}</div>
      <div class="minimap" aria-label="Tier mini-map">${lands.map((ps,i)=>`<button title="Fly to ${tiers[i].level}" aria-label="Fly to ${tiers[i].level}" data-fly="${i}">${route(ps)}</button>`).join('')}<i></i></div>
    </div></div>`
}

let camera={x:0,y:0,z:1},key='',sizing,visible,prior
export function wireMap(root,id,focus=false){
  sizing?.disconnect()
  visible?.disconnect()
  sizing=visible=null
  const view=root.querySelector('.map-window')
  horizon(view?id:null)
  if(!view)return
  const plane=view.querySelector('.canvas')
  const zoomOut=view.querySelector('[data-zoom=out]'),zoomIn=view.querySelector('[data-zoom=in]')
  const index=Number(view.dataset.region),overview=view.querySelector('.minimap i')
  const count=plane.children.length
  let step,follow,terrain,width,height,isletWidth,originX,originY
  function layout(){
    width=plane.clientWidth;height=plane.clientHeight
    originX=width/2
    originY=plane.offsetTop+height/2
    const islet=plane.querySelector('.islet')
    isletWidth=islet.clientWidth
    step=parseFloat(getComputedStyle(islet).width)*spacing/100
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
  const nodes=[...plane.querySelectorAll('.node,.satellite')]
  const focusTier=()=>-index*step
  const target=nodes.find(n=>n.classList.contains('node')&&n.getAttribute('aria-pressed')==='true')
  let drag,frame,skipClick=false
  const fingers=new Map()
  let pinch
  function paint(animate=false){
    const {z}=camera
    const w=width,h=height
    const dx=w*(z*.5-.12),dy=small.matches?h*Math.max(0,z-1)*.5:h*(z*.5-.14)
    view.classList.toggle('magnified',z>1)
    camera.x=clamp(camera.x,-dx-step*z*(count-1),dx)
    camera.y=clamp(camera.y,-dy,dy)
    plane.classList.toggle('glide',animate&&!reduced())
    plane.style.transform=`matrix3d(${z},0,0,0,0,${z},0,0,0,0,1,0,${camera.x},${camera.y},0,1)`
    overview.classList.toggle('glide',animate&&!reduced())
    overview.style.transform=`translate3d(${(-camera.x/(step*z))*100}%,${-camera.y/(h*z)*100}%,0) scale(${1/z})`
    terrain?.measure(z,camera.x,w,isletWidth,camera.y)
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
  })
  animateWorld(view)
  // Coalesce high-frequency input before touching layout or the compositor.
  let wheelDelta=0,pointerX,pointerY
  function queue(){
    if(frame)return
    frame=requestAnimationFrame(()=>{
      frame=0
      if(!view.isConnected)return
      if(wheelDelta){
        const rect=view.getBoundingClientRect()
        zoom(wheelDelta,pointerX-rect.left-originX,pointerY-rect.top-originY)
        wheelDelta=0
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
    const action=button.dataset.zoom
    if(action==='reset')reset()
    else{zoom(action==='in' ? .15:-.15);paint(true)}
  }
  view.addEventListener('wheel',e=>{
    if(e.ctrlKey||small.matches||!e.deltaY)return
    e.preventDefault()
    pointerX=e.clientX;pointerY=e.clientY
    wheelDelta+=e.deltaY<0?.1:-.1
    queue()
  },{passive:false})
  view.onpointerdown=e=>{
    if(e.button||e.target.closest('.map-foot'))return
    fingers.set(e.pointerId,e)
    if(fingers.size===2){
      const [a,b]=fingers.values()
      pinch={rect:view.getBoundingClientRect(),distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),z:camera.z}
      drag=null;skipClick=true;return
    }
    if(!e.isPrimary)return
    skipClick=false
    drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:camera.x,y:camera.y}
  }
  view.onpointermove=e=>{
    if(fingers.has(e.pointerId))fingers.set(e.pointerId,e)
    if(pinch&&fingers.size===2){
      const [a,b]=fingers.values(),rect=pinch.rect
      zoom(pinch.z*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/Math.max(pinch.distance,1)-camera.z,
        (a.clientX+b.clientX)/2-rect.left-originX,(a.clientY+b.clientY)/2-rect.top-originY)
      queue()
      return
    }
    if(!drag||drag.id!==e.pointerId)return
    const x=e.clientX-drag.sx,y=e.clientY-drag.sy
    if(!skipClick&&Math.hypot(x,y)<5)return
    if(!skipClick)view.setPointerCapture(e.pointerId)
    skipClick=true
    follow=null
    camera.x=drag.x+x;camera.y=drag.y+y
    queue()
  }
  view.addEventListener('click',e=>{
    if(skipClick&&e.detail&&!e.target.closest('.map-foot')){e.stopPropagation();e.preventDefault()}
    skipClick=false
  },true)
  view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{
    fingers.delete(e.pointerId);pinch=null;drag=null
  }
  view.onpointerleave=()=>{if(!skipClick){drag=null;fingers.clear()}}
  for(const node of nodes){
    node.onpointerenter=e=>{
      if(drag||e.pointerType!=='mouse'||reduced())return
      const b=node.getBoundingClientRect()
      node.style.setProperty('--pull',`translate(${(e.clientX-b.left-b.width/2)*.14}px,${(e.clientY-b.top-b.height/2)*.14}px)`)
    }
    node.onpointerleave=()=>node.style.removeProperty('--pull')
    node.onfocus=()=>{if(node.matches(':focus-visible')&&(!focus||node!==target))center(node)}
  }
  prior=index
  sizing=new ResizeObserver(()=>{
    const old=step,oldHeight=height
    layout()
    if(!old||!oldHeight||!height)return reset(false)
    camera.x*=step/old;camera.y*=height/oldHeight
    if(view.dataset.size)paint(false)
    view.dataset.size=width+'x'+height
  })
  sizing.observe(view)
}
