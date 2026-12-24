import {islandArt,industry} from './island-art.js'
import {decorations,animateWorld} from './scenery.js'
import {icon} from './art.js'
import {reduced} from './game.js'

import {weather,cloudBank,settlement,guide,arrive} from './living.js'
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
const small=matchMedia('(max-width: 860px)')

// World coordinates in the 5:4 isometric camera frame. Markers sit just above
// the four roofs, with separate clickable stops at street level.
const plots=[
  {x:21,y:15,sx:17,sy:52},
  {x:51,y:8,sx:43,sy:38},
  {x:81,y:25,sx:83,sy:56},
  {x:51,y:80,sx:62,sy:62}
]
function pin(p,selected,list){
  const {m,final,msg,state,x,y}=p
  const glyph=state==='done'?'check':final?'crown':state==='locked'?'lock':m.icon
  return `<button class="node ${state} ${final?'boss':''}" data-node="${m.id}"
    style="--x:${x}%;--y:${y}%" aria-pressed="${m.id===selected.module}" aria-label="${msg}, ${m.title}, ${state}">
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
function route(ps,mini=false){
  const segments=['M21 15 Q34 1 51 8','M51 8 Q73 6 81 25','M81 25 C106 43 93 77 51 80']
  return `<svg viewBox="0 0 100 100" class="rails" preserveAspectRatio="none" aria-hidden="true">
    ${ps.slice(0,-1).map((p,i)=>`<path d="${segments[i]}" class="${p.state}"/>`).join('')}
    ${mini?ps.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="7" fill="${p.final?'var(--gold)':'currentColor'}"/>`).join(''):''}
  </svg>`
}
function scenery(id,index,active,ps,phase,sky){
  const file=islandArt(id,index)
  return `<div class="shoal" aria-hidden="true"></div>
    <div class="scene">
    <img class="island" ${active?'src="'+file+'" fetchpriority="high"':'data-src="'+file+'"'} width="1760" height="1408" alt="" draggable="false">
    ${settlement(id,index,ps,phase)}${weather(sky,phase)}${industry(id,index)||decorations(id,index)}</div>
    <button type="button" data-prop="boat" class="skiff" aria-label="Splash the sailboat"><span aria-hidden="true"><i></i><i></i></span></button>
    <div class="breeze" aria-hidden="true"><i></i><i></i><i></i></div>
    <svg class="gulls" viewBox="0 0 80 54" aria-hidden="true">
      <path d="M7 17q9-3 13 6 6-9 16-6M46 4q6-1 10 5 5-6 12-5M39 33q7-3 11 5 5-7 13-5"/>
    </svg>`
}
export function mapView({tiers,selected,done,status,number,list,world}){
  const current=tiers.findIndex(t=>t.level===selected.level)
  const lands=tiers.map(t=>{
    const modules=t.path.modules.filter(m=>m.level===t.level)
    return modules.map((m,i)=>{
      const final=m===t.boss
      return {m,final,state:status(m),msg:final?'Boss · '+t.name:'Quest '+number(t.path.modules.indexOf(m)+1),...plots[i]}
    })
  })
  if(list)return `<div class="listing">${lands[current].map(p=>pin(p,selected,true)).join('')}</div>`
  const districts=lands.map((ps,i)=>{
    const locked=ps.every(p=>p.state==='locked')
    const count=ps.filter(p=>p.state==='done').length
    const phase=locked?0:count===ps.length?4:count>=ps.length-1?3:count||ps.some(p=>p.m.lessons.some(done))?2:1
    const id=tiers[i].path.id
    return `<section data-growth="${phase}" aria-label="${tiers[i].level} quests" class="district ${i===current?'active':'offstage'} ${locked?'fog':''}" style="left:${i*100}%">
      <div class="islet">${route(ps)}${scenery(id,i,i===current,ps,phase,world.get('weather','auto'))}
        ${cloudBank(id,i,ps,phase)}${i===current?guide(ps,selected,world):''}
        ${ps.map(p=>pin(p,selected,false)+stops(p,selected,done)).join('')}
      </div>
    </section>`
  }).join('')
  return `<div class="map-window" data-region="${current}">
    <div class="canvas">${districts}</div>
    <div class="map-foot"><div class="zoom">${[['out','minus','Zoom out'],['in','plus','Zoom in'],['reset','fit','Recenter map']].map(([id,g,t])=>`<button class="tool" data-zoom="${id}" aria-label="${t}" title="${t}">${icon(g,17)}</button>`).join('')}</div>
      <div class="minimap" aria-label="Tier mini-map">${lands.map((ps,i)=>`<button title="Fly to ${tiers[i].level}" aria-label="Fly to ${tiers[i].level}" data-fly="${i}">${route(ps,true)}</button>`).join('')}<i></i></div>
    </div></div>`
}

let camera={x:0,y:0,z:1},key='',sizing,visible,prior
export function wireMap(root,id,focus=false){
  sizing?.disconnect()
  visible?.disconnect()
  sizing=visible=null
  const view=root.querySelector('.map-window')
  if(!view)return
  animateWorld(view)
  arrive(view,id,focus)
  const plane=view.querySelector('.canvas')
  const zoomOut=view.querySelector('[data-zoom=out]'),zoomIn=view.querySelector('[data-zoom=in]')
  const index=Number(view.dataset.region),overview=view.querySelector('.minimap i')
  const count=plane.children.length
  visible=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      target.classList.toggle('offstage',!isIntersecting)
      for(const prop of target.querySelectorAll('[data-prop]'))prop.tabIndex=isIntersecting?0:-1
      const image=target.querySelector('img[data-src]')
      if(isIntersecting&&image){image.src=image.dataset.src;image.removeAttribute('data-src')}
    }
  },{root:view,rootMargin:'0px -1px'})
  for(const district of plane.children)visible.observe(district)
  const nodes=[...plane.querySelectorAll('.node,.satellite')]
  const focusTier=()=>-index*plane.clientWidth
  const target=nodes.find(n=>n.classList.contains('node')&&n.getAttribute('aria-pressed')==='true')
  let drag,frame,skipClick=false
  const fingers=new Map()
  let pinch
  function paint(animate=false){
    const {z}=camera
    const w=plane.clientWidth,h=plane.clientHeight
    const dx=w*(z*.5-.12),dy=small.matches?h*Math.max(0,z-1)*.5:h*(z*.5-.14)
    view.classList.toggle('magnified',z>1)
    camera.x=clamp(camera.x,-dx-w*z*(count-1),dx)
    camera.y=clamp(camera.y,-dy,dy)
    plane.classList.toggle('glide',animate&&!reduced())
    plane.style.transform=`translate3d(${camera.x}px,${camera.y}px,0) scale(${z})`
    overview.classList.toggle('glide',animate&&!reduced())
    overview.style.transform=`translate3d(${(-camera.x/(w*z))*100}%,${-camera.y/(h*z)*100}%,0) scale(${1/z})`
    zoomIn.disabled=z>=2
    zoomOut.disabled=z<=.7
  }
  function reset(glide=true){camera={x:focusTier(),y:0,z:1};paint(glide)}
  function center(node){
    const w=plane.clientWidth,h=plane.clientHeight
    const z=Math.max(small.matches?1.04:1.1,camera.z)
    const island=node.closest('.islet'),land=node.closest('.district')
    const cluster=node.closest('.stops')||node
    const x=land.offsetLeft+island.offsetLeft+cluster.offsetLeft
    const y=island.offsetTop+cluster.offsetTop
    const home=small.matches&&z<=1.04
    const extent=h*(z>1.12 ? .42:.13)
    camera={x:home?-land.offsetLeft:(w/2-x)*z,
      y:home?0:clamp((h/2-y)*z,-extent,extent),z}
    paint(true)
  }
  if(key!==id||(!focus&&prior!==index)){key=id;reset(false)}
  else{paint();if(focus)plane.getBoundingClientRect()}
  // Commit the previous transform before starting a camera move on a fresh DOM.
  if(focus==='tier')reset()
  else if(focus&&target)center(target)
  function zoom(delta,x=0,y=0){
    const z=clamp(Math.round((camera.z+delta)*100)/100,.7,2)
    const ratio=z/camera.z
    camera={z,x:x-(x-camera.x)*ratio,y:y-(y-camera.y)*ratio}
    paint(true)
  }
  for(const button of view.querySelectorAll('[data-zoom]'))button.onclick=()=>{
    const action=button.dataset.zoom
    if(action==='reset')reset()
    else zoom(action==='in' ? .15:-.15)
  }
  view.addEventListener('wheel',e=>{
    if(e.ctrlKey||small.matches)return
    e.preventDefault()
    const rect=view.getBoundingClientRect()
    zoom(e.deltaY<0 ? .10:-.10,e.clientX-rect.left-rect.width/2,e.clientY-rect.top-plane.offsetTop-plane.clientHeight/2)
  },{passive:false})
  view.onpointerdown=e=>{
    if(e.button||e.target.closest('.map-foot'))return
    fingers.set(e.pointerId,e)
    if(fingers.size===2){
      const [a,b]=fingers.values()
      pinch={distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),z:camera.z}
      drag=null;skipClick=true;return
    }
    if(!e.isPrimary)return
    skipClick=false
    drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:camera.x,y:camera.y}
  }
  view.onpointermove=e=>{
    if(fingers.has(e.pointerId))fingers.set(e.pointerId,e)
    if(pinch&&fingers.size===2){
      const [a,b]=fingers.values(),rect=view.getBoundingClientRect()
      zoom(pinch.z*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/Math.max(pinch.distance,1)-camera.z,
        (a.clientX+b.clientX)/2-rect.left-rect.width/2,(a.clientY+b.clientY)/2-rect.top-plane.offsetTop-plane.clientHeight/2)
      return
    }
    if(!drag||drag.id!==e.pointerId)return
    const x=e.clientX-drag.sx,y=e.clientY-drag.sy
    if(!skipClick&&Math.hypot(x,y)<5)return
    if(!skipClick)view.setPointerCapture(e.pointerId)
    skipClick=true
    camera.x=drag.x+x;camera.y=drag.y+y
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(view.isConnected)paint()})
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
  let width=plane.clientWidth,height=plane.clientHeight
  sizing=new ResizeObserver(()=>{
    if(!width||!height)return reset(false)
    camera.x*=plane.clientWidth/width;camera.y*=plane.clientHeight/height
    width=plane.clientWidth;height=plane.clientHeight
    if(view.dataset.size)paint(false)
    view.dataset.size=width+'x'+height
  })
  sizing.observe(view)
}
