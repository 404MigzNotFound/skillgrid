import {icon} from './art.js'
import {reduced} from './game.js'

const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
const small=matchMedia('(max-width: 760px)')
const desktop={3:[[29,16],[69,49],[32,82]],4:[[27,15],[70,38],[30,62],[69,84]]}
function location(i,n,mobile=false){
  if(mobile)return [(i+.5)*100/n,49]
  return desktop[n]?.[i]||[i%2?70:30,(i+.5)*100/n]
}

// A topographic field around the route, drawn once. No per-frame noise sampling.
function terrain(){
  let lines=''
  for(const [x,y,sx,sy,tilt] of [[-40,328,1,1.26,-23],[500,25,1.25,.78,-32],[105,675,1.35,.82,20],[530,448,.69,.95,8]]){
    let contours=''
    for(let r=13;r<=174;r+=8){
      let d=''
      for(let i=0;i<66;i++){
        const a=2*Math.PI*i/66,v=r*(1+.11*Math.sin(3*a+r*.012)+.073*Math.cos(5*a)+.031*Math.sin(8*a+r*.019))
        d+=(i?'L':'M')+Math.round(v*Math.cos(a))+' '+Math.round(v*Math.sin(a))
      }
      contours+=`<path d="${d}Z"/>`
    }
    lines+=`<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${sx} ${sy})">${contours}</g>`
  }
  return `<g fill="none" stroke="currentColor" stroke-width=".85">${lines}</g>`
}
const geography=terrain()
// A satellite opens a constituent lesson. Single-lesson quests branch to a free drill.
function satellites(m,i,count,done){
  const [x,y]=location(i,count),[mx]=location(i,count,true)
  const children=m.lessons.slice(1),quick=!children.length
  return (quick?m.lessons:children).map((n,j)=>{
    const side=x<50?-1:1
    const x1=x+side*(j===2?2:17)
    const y1=y+(j===0?9:j===2?-13:-9)
    const mx1=mx+(j-(Math.max(children.length,1)-1)/2)*9
    const label=quick?'Quick play · '+n.title:n.title
    return {n,quick,label,done:done(n),large:[x1,y1],small:[mx1,12]}
  })
}
function cable(d,state,spur=false){
  return `<g class="${state} ${spur?'spur':''}"><path class="bed" d="${d}"/><path class="track" d="${d}"/>
    ${state==='energized'||state==='charging'?`<path class="flux" d="${d}" pathLength="100"/>`:''}</g>`
}
function wires(points,mini=false,mobile=false){
  let paths=''
  points.forEach((p,i)=>{
    const [x,y]=mobile?p.small:p.large
    if(i){
      const a=points[i-1],[x0,y0]=mobile?a.small:a.large
      const d=mobile?`M${x0} ${y}H${x}`:`M${x0} ${y0}C${x0} ${y0+15} ${x} ${y-15} ${x} ${y}`
      paths+=cable(d,a.state==='done'?'energized':a.state==='ready'?'charging':'')
    }
    if(!mini)for(const s of p.sides){
      const [u,v]=mobile?s.small:s.large
      paths+=cable(`M${x} ${y}Q${u} ${y} ${u} ${v}`,s.done?'energized':p.state==='ready'?'charging':'',true)
    }
  })
  if(mini)paths+=points.map(p=>{
    const [x,y]=mobile?p.small:p.large
    return `<circle cx="${x}" cy="${y}" r="${p.final?9:6}" fill="${p.final?'var(--gold)':p.state==='locked'?'#8a969e':'var(--bright)'}"/>`
  }).join('')
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" class="rails ${mobile?'rail-small':'rail-large'}">${paths}</svg>`
}
function pin(p,selected,list){
  const {m,final,msg,state,large:[x,y],small:[mx,my]}=p
  const shrine=`<svg class="wings" viewBox="0 0 142 102" aria-hidden="true">
    <g fill="currentColor"><path d="M37 38 1 22l8 16 25 8M37 52 12 43l8 12 19 6M105 38l36-16-8 16-25 8M105 52l25-9-8 12-19 6"/></g>
    <path d="M71 5 111 28V74L71 97 31 74V28Z" fill="#302410" stroke="currentColor" stroke-width="2"/>
    <path d="M71 13 104 32V70L71 89 38 70V32Z" fill="none" stroke="currentColor"/>
    <path d="M71 0l7 9-7 10-7-10zM71 83l7 10-7 9-7-9z" fill="#fff3ba"/>
    <g class="orbit"><circle cx="71" cy="51" r="47" fill="none" stroke="currentColor" stroke-dasharray="1 6"/>
      <circle cx="24" cy="51" r="3"/><circle cx="118" cy="51" r="2"/><circle cx="71" cy="4" r="2.2"/></g>
    </svg>`
  return `<button class="node ${state} ${x>50?'east':''} ${final?'boss':''}" data-node="${m.id}"
    style="--x:${x}%;--y:${y}%;--mx:${mx}%;--my:${my}%" aria-pressed="${m.id===selected.module}" aria-label="${msg}, ${m.title}, ${state}">
    <span class="orb">${final?shrine:''}<span class="face">${icon(final?'crown':m.icon,29)}</span>
      ${state==='ready'?'':`<i>${icon(state==='done'?'check':'lock',12)}</i>`}</span>
    <span class="node-name"><small>${msg}</small><strong>${m.title}</strong></span>${list?icon('arrow',16):''}</button>`
}
function satellite(s,selected){
  const [x,y]=s.large,[u,v]=s.small
  return `<button class="satellite ${s.done?'lit':''} ${x>50?'east':''}" data-${s.quick?'quick':'side'}="${s.n.id}"
    title="${s.label}" aria-label="${s.label}" aria-pressed="${!s.quick&&selected.id===s.n.id}"
    style="--x:${x}%;--y:${y}%;--mx:${u}%;--my:${v}%">
    <span>${icon(s.done?'check':s.quick?'flask':s.n.icon,15)}</span><em>${s.label}</em></button>`
}
export function mapView({tiers,selected,done,status,number,list}){
  const current=tiers.findIndex(t=>t.level===selected.level)
  const lands=tiers.map(t=>{
    const modules=t.path.modules.filter(m=>m.level===t.level)
    return modules.map((m,i)=>{
      const final=m===t.boss
      return {m,final,state:status(m),msg:final?'Boss · '+t.name:'Quest '+number(m),sides:satellites(m,i,modules.length,done),
        large:location(i,modules.length),small:location(i,modules.length,true)}
    })
  })
  if(list)return `<div class="listing">${lands[current].map(p=>pin(p,selected,true)).join('')}</div>`
  const world=lands.map((points,i)=>{
    const locked=points.every(p=>p.state==='locked')
    return `<section aria-label="${tiers[i].level} quests" class="district ${i===current?'active':''} ${locked?'fog':''}" style="left:${i*100}%">
      <svg class="terrain" viewBox="0 0 480 620" preserveAspectRatio="none" aria-hidden="true"><use href="#relief"/></svg>
      ${wires(points)}${wires(points,false,true)}
      ${i<lands.length-1?`<svg class="bridge" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        ${cable(`M${points.at(-1).large.join(' ')}Q97 95 100 54T${[100+lands[i+1][0].large[0],lands[i+1][0].large[1]].join(' ')}`,tiers[i].earned?'energized':'')}</svg>`:''}
      ${locked?'<div class="mist" aria-hidden="true"></div>':''}
      ${points.map(p=>pin(p,selected,false)+p.sides.map(s=>satellite(s,selected)).join('')).join('')}
    </section>`
  }).join('')
  return `<div class="map-window" data-region="${current}">
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><g id="relief">${geography}</g></defs></svg>
    <div class="canvas">${world}</div>
    <div class="map-foot"><div class="zoom">${[['out','minus','Zoom out'],['in','plus','Zoom in'],['reset','fit','Recenter map']].map(([id,g,t])=>`<button class="tool" data-zoom="${id}" aria-label="${t}" title="${t}">${icon(g,17)}</button>`).join('')}</div>
      <div class="minimap" aria-label="Tier mini-map">${lands.map((ps,i)=>`<button title="Fly to ${tiers[i].level}" aria-label="Fly to ${tiers[i].level}" data-fly="${i}">${wires(ps,true)}${wires(ps,true,true)}</button>`).join('')}<i></i></div>
    </div></div>`
}

let camera={x:0,y:0,z:1},key='',sizing,visible
export function wireMap(root,id,focus=false){
  sizing?.disconnect()
  visible?.disconnect()
  const view=root.querySelector('.map-window')
  if(!view)return
  const plane=view.querySelector('.canvas')
  const zoomOut=view.querySelector('[data-zoom=out]'),zoomIn=view.querySelector('[data-zoom=in]')
  const index=Number(view.dataset.region),overview=view.querySelector('.minimap i')
  const count=plane.children.length
  visible=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries)target.classList.toggle('offstage',!isIntersecting)
  },{root:view,rootMargin:'5%'})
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
    overview.style.width=100/(count*z)+'%'
    overview.style.height=100/z+'%'
    overview.style.left=(.5-camera.x/(w*z)-.5/z)*100/count+'%'
    overview.style.top=(.5-camera.y/(h*z)-.5/z)*100+'%'
    zoomIn.disabled=z>=2
    zoomOut.disabled=z<=.7
  }
  function reset(glide=true){camera={x:focusTier(),y:0,z:1};paint(glide)}
  function center(node){
    const w=plane.clientWidth,h=plane.clientHeight
    const z=small.matches?Math.max(1,camera.z):Math.max(1.1,camera.z)
    const bias=small.matches||node.classList.contains('satellite')?0:(node.classList.contains('east')?1:-1)*.16*w
    // Keep the end nodes clear of the toolbar at the default focus zoom.
    const extent=h*(z>1.12 ? .42 : .045)
    const home=small.matches&&z<=1
    camera={x:home?-node.parentElement.offsetLeft:(w/2-node.offsetLeft-node.parentElement.offsetLeft)*z+bias,
      y:home?0:clamp((h/2-node.offsetTop)*z,-extent,extent),z}
    paint(true)
  }
  if(key!==id){key=id;reset(false)}
  else paint()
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
    zoom(e.deltaY<0 ? .10:-.10,e.clientX-rect.left-rect.width/2,e.clientY-rect.top-plane.clientHeight/2)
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
        (a.clientX+b.clientX)/2-rect.left-rect.width/2,(a.clientY+b.clientY)/2-rect.top-plane.clientHeight/2)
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
    node.onpointermove=e=>{
      if(drag||e.pointerType!=='mouse'||reduced())return
      const b=node.getBoundingClientRect()
      node.style.setProperty('--pull',`translate(${(e.clientX-b.left-b.width/2)*.14}px,${(e.clientY-b.top-b.height/2)*.14}px)`)
    }
    node.onpointerleave=()=>node.style.removeProperty('--pull')
    node.onfocus=()=>{if(node.matches(':focus-visible')&&(!focus||node!==target))center(node)}
  }
  sizing=new ResizeObserver(()=>{
    if(view.dataset.size&&view.dataset.size!==String(view.clientWidth))reset(false)
    view.dataset.size=view.clientWidth
  })
  sizing.observe(view)
}
