import {sky} from './climate.js'
import {weatherPass} from './weather.js'
import {archipelago} from './archipelago.js'
import {streets,walkTo,spacing,distance,project} from './walkways.js'
import {reduced} from './game.js'
import {miniature} from './miniature.js'
import {animate,refresh,mapBusy,pixelRatio,touchTablet} from './world.js'
import {layout,onLand} from './layout.js'
const anchors=(id,tier)=>layout(id,tier).sites.map(([u,v])=>project(u,v,66))
// Each puff has an explicit finite radius and a transparent margin on all four sides.
// The untransformed mask stays over the open streets as banks travel past them.
export function cloudBank(id,tier,ps,phase){
 if(phase===4)return ''
 const points=anchors(id,tier),masks=[],clouds=[]
 let seed=Array.from(id).reduce((s,c)=>s*7+c.charCodeAt(0),tier+3)%65521
 const rand=()=>((seed=seed*173%65521)/65521)
 const puff=(x,y,w,h,a)=>`radial-gradient(ellipse ${w}% ${h}% at ${x}% ${y}%,rgb(245 247 232 / ${a}),rgb(233 243 234 / ${a*.78}) 36%,rgb(218 236 228 / ${a*.24}) 70%,transparent 100%)`
 for(const [i,[x,y]] of points.entries()){
  const state=ps[i]?.state||(phase===0?'locked':'ready')
  if(state!=='locked')masks.push(`radial-gradient(ellipse 24% 27% at ${x}% ${y}%,transparent ${state==='done'?49:20}%,#000 100%)`)
  if(state==='done')continue
  for(let l=0;l<(phase===0?2:1);l++){
   const w=48+rand()*12,h=43+rand()*16
   const cx=x+(l?(.5-x/100)*38:0),cy=y+(l?(48-y)*.6:0)
   const puffs=[puff(50,50,46,43,.54)]
   for(let j=0;j<5;j++){
    const angle=6.283*j/5+rand()*.6
    puffs.push(puff(50+Math.cos(angle)*19,50+Math.sin(angle)*14,20+rand()*8,19+rand()*12,.36+rand()*.28))
   }
   clouds.push(`<i style="left:${cx-w/2}%;top:${cy-h/2}%;width:${w}%;height:${h}%;opacity:${state==='ready'?.36:l?.57:.86};--duration:${18+i*2+l*7}s;--delay:-${(rand()*21).toFixed(2)}s;background:${puffs.join(',')}"></i>`)
  }
 }
 return `<div class="mist" aria-hidden="true" style="${masks.length?'mask-image:'+masks.join(',')+';mask-composite:intersect':''}">${clouds.join('')}</div>`
}
const decor={
 cyber:['♜','✧','◇','⚑'],net:['◉','◌','◈','⌁'],trade:['¤','▥','◆','⚑'],ai:['◈','✦','▣','◇'],
 music:['♫','♬','♪','♩'],software:['⇆','▦','▤','⇥'],game:['➹','⚑','◎','★'],cloud:['▣','▥','✧','☁']
}
export function settlement(id,tier,ps,phase){
 if(phase<2)return ''
 const spots=anchors(id,tier)
 const here=spots.filter((_,i)=>ps[i]?.state==='done'||phase===4)
 const line=here.length>1?`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${here.map(([x,y])=>x+','+y).join(' L')+ (phase===4?' Z':'')}" /></svg>`:''
 return `<div aria-hidden="true" class="town-life ${id}">${line}${here.map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;animation-delay:-${i}s"><b>${decor[id][spots.findIndex(p=>p[0]===x&&p[1]===y)]}</b></i>`).join('')}
 ${['music','trade','game','ai'].includes(id)?Array.from({length:phase*2-3},(_,i)=>`<span style="left:${34+i*6}%;top:${60-5*Math.sin(i)}%;animation-delay:-${i*1.8}s"></span>`).join(''):''}</div>`
}
export function weather(mode,phase){
 if(mode==='off')return ''
 const effect=mode==='leaves'?'leaves':mode==='flies'?'flies':'fireflies'
 const date=new Date(),season=date.getMonth()===11?'❄':date.getMonth()<5?'✿':'❧'
 return `<div class="climate ${effect}" aria-hidden="true">${effect==='fireflies'?'<canvas class="spark-batch" width="1" height="1"></canvas>':Array.from({length:8},(_,i)=>`<i style="left:${8+i*29%85}%;top:${10+i*19%65}%;animation-delay:-${i*1.31}s"></i>`).join('')}${phase>=3?'<b>'+season+'</b>':''}</div>`
}
export function sprig(pose='idle'){
 return `<canvas width="216" height="252" class="sprig" data-pose="${pose}" aria-hidden="true"></canvas>`
}
// Use the same miniature in hints and on the map. The game clock unmounts it
// when a lesson closes, and skips invisible actors and reduced-motion frames.
const portraits=new WeakSet()
function mountPortraits(){
 for(const el of document.querySelectorAll('dialog .sprig')){
  if(portraits.has(el))continue
  portraits.add(el)
  el.width=114;el.height=133
  const paint=miniature(el,true)
  let last=-1
  const pose={heading:.26,mood:el.dataset.pose,gesture:1}
  paint(pose)
  animate(el,t=>{
   if(t-last<1/24)return
   last=t
   paint({...pose,time:t,gesture:pose.mood==='cheer'?Math.max(0,Math.min(1,3-t*1.4)):1})
  })
 }
}
new MutationObserver(mountPortraits).observe(document.querySelector('dialog'),{childList:true,subtree:true})


export function guide(ps,n,j){
 if(j.get('sprig','always')!=='always')return ''
 const index=Math.max(0,ps.findIndex(p=>p.m.id===n.module))
 return `<div class="path-guide" aria-hidden="true" data-post="${index}">${sprig()}</div><canvas class="walk-ring" width="264" height="156" aria-hidden="true" hidden></canvas>`
}
let last,actor
const limit=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
const angleDelta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
function traveler(view,el,key,earned,focus,follow,islands){
 const canvas=el.querySelector('canvas'),ring=view.querySelector('.walk-ring')
 const tier=Number(view.dataset.region),offset=tier*spacing
 let post=Number(el.dataset.post)
 const roads=streets(key,tier,view.querySelectorAll('.district').length)
 let [x,y]=roads.points[roads.stops[post]]
 const fresh=actor?.key!==key
 if(fresh)actor={key,tier,post,x,y,tx:x,ty:y,route:[],heading:.49,phase:0,walk:0,time:0,rest:0,manual:false,dust:[]}
 const a=actor
 a.canvas=canvas
 a.ring=ring
 islands.interactions(a,walk)
 let paint,lastX,lastY,lastPaint=-1,total=0,remaining=0
 function measure(hiRes,width=el.parentElement.clientWidth){
  if(!width)return
  a.width=limit(100000/width,85,117)
  const pixels=Math.min(600,Math.ceil(a.width*width/1000*(hiRes&&!touchTablet()?1.25:1)*pixelRatio()/6)*6)
  if(!paint||canvas.width<pixels||canvas.width>pixels*1.1){
   canvas.width=pixels;canvas.height=pixels*7/6
   paint=miniature(canvas);lastPaint=-1
  }
 }
 function moveTo(tx,ty,manual=false,travel=false){
  a.route=walkTo(roads,a.x,a.y,tx,ty)
  ;[a.tx,a.ty]=a.route.at(-1)
  total=remaining=a.route.reduce((s,p,i)=>s+distance(p,a.route[i-1]||[a.x,a.y]),0)
  a.crossing=travel
  a.multiplier=travel?limit(total/63,1.8,6):1
  a.rest=0;a.manual=manual
  ring.style.left=(a.tx-offset)+'%';ring.style.top=a.ty+'%'
  ring.hidden=reduced()||!manual
  refresh(view)
 }
 if(tier!==a.tier||post!==a.post||focus===true){
  moveTo(x,y,true,tier!==a.tier)
  a.tier=tier;a.post=post
 }else if(!fresh&&a.route.length)moveTo(a.tx,a.ty,a.manual,a.crossing)
 if(earned)a.celebrate=a.time+1.65
 if(focus===true&&!reduced())a.arrival=post
 else delete a.arrival
 function frame(t,dt){
  if(!paint)return
  const still=reduced()
  a.time+=dt
  while(a.dust.length&&a.dust[0].age>=.37)a.dust.shift()
  for(const f of a.dust)f.age+=dt
  if(still){a.x=a.tx;a.y=a.ty;a.walk=0;a.route=[];a.dust=[]}
  while(a.route.length&&distance([a.x,a.y],a.route[0])<.01)a.route.shift()
  const moving=a.route.length>0
  if(moving){
   const [tx,ty]=a.route[0],len=distance([a.x,a.y],[tx,ty])
   const turn=angleDelta(a.heading,Math.atan2(tx-a.x,(ty-a.y)*.8*23/13))
   a.heading+=limit(turn,-dt*13,dt*13)
   const speed=Math.min(1,.22+remaining/3)*Math.max(.3,Math.cos(turn))
   a.walk+=limit(speed-a.walk,-dt*8,dt*7)
   const stride=Math.min(len,dt*16*a.multiplier*a.walk)
   remaining=Math.max(0,remaining-stride)
   const cycle=a.phase+stride/(a.width*.059*Math.sqrt(a.multiplier))
   if(key==='game'){
    // Emit from alternating nozzles behind the torso at most 20 times/s.
    if(stride&&(!a.dust.length||a.dust.at(-1).age>=.05)){
     const sin=Math.sin(a.heading),cos=Math.cos(a.heading),side=a.phase<.5?1:-1
     a.dust.push({x:a.x*10+a.width*(side*.09*cos-.15*sin),y:a.y*8-a.width*(side*.04*sin+.045*cos),age:0})
    }
   }else if(Math.floor(cycle*2)!==Math.floor(a.phase*2)){
    const side=Math.floor(cycle*2)%2?1:-1
    a.dust.push({x:a.x*10+side*5*Math.cos(a.heading),y:a.y*8-side*3*Math.sin(a.heading),age:0})
   }
   a.phase=cycle%1
   a.x+=stride*(tx-a.x)/len;a.y+=stride*(ty-a.y)/len
   a.rest=0
  }else{
   a.x=a.tx;a.y=a.ty
   a.walk=Math.max(0,a.walk-dt*6)
   if(!ring.hidden)ring.hidden=true
   if(a.arrival!==undefined){
    islands.activate(tier,a.arrival)
    delete a.arrival
   }
   a.rest+=dt
   if(a.rest>.22)a.heading+=limit(angleDelta(a.heading,a.waveUntil>a.time?0:a.x-offset>52?-.53:.46),-dt*5,dt*5)
   if(!still&&!a.manual&&a.rest>6.5){
    const home=Math.hypot(a.tx-x,a.ty-y)<.01
    const [px,py]=roads.points[roads.points[roads.stops[post]][2]]
    moveTo(home?px:x,home?py:y)
   }
  }
  if(a.crossing){
   follow(a.x,moving?Math.max(.002,1-remaining/(total||1)):1)
   if(!moving)a.crossing=false
  }
  if(a.x!==lastX){el.style.left=(a.x-offset)+'%';lastX=a.x}
  if(a.y!==lastY){el.style.top=a.y+'%';lastY=a.y}
  const cheer=a.celebrate>a.time,wave=a.waveUntil>a.time||!a.manual&&a.time<1.65
  const pause=a.rest%15.8,look=!still&&!moving&&!cheer&&!wave&&pause>3.2&&pause<5.7
  const mood=cheer?'cheer':wave?'wave':look?'think':'idle'
  const gesture=still?0:look?.84*Math.sin(Math.PI*(pause-3.2)/2.5)**2:(1-a.walk)*limit((cheer?a.celebrate-a.time:Math.max(a.waveUntil||0,1.65)-a.time)*3,0,1)
  // Keep breathing, blinking and the landscape on one cadence while at
  // rest. Gestures and walking can paint at the full animation rate.
  const active=moving||a.walk||cheer||wave
  if(still||lastPaint<0||(active?t-lastPaint>=1/70:Math.floor(t*20)!==Math.floor(lastPaint*20))){
   lastPaint=t
   a.pose=(a.pose||0)+1
   paint({key,time:a.time,heading:a.heading,phase:a.phase,walk:a.walk,mood,gesture})
  }
 }
 function walk(e,landmark){
  if(mapBusy())return
  const ground=view.querySelector('.active .islet'),box=ground.getBoundingClientRect()
  const px=offset+100*(e.clientX-box.left)/box.width,py=100*(e.clientY-box.top)/box.height
  if(landmark){
   const section=landmark.closest('.district')
   const n=[...view.querySelectorAll('.district')].indexOf(section)
   const index=[...section.querySelectorAll('.landmark')].indexOf(landmark)
   const [u,v]=roads.points[roads.entries[n][index]]
   moveTo(u,v,true)
  }else if(e.detail){
   const target=walkTo(roads,a.x,a.y,px,py).at(-1)
   const region=limit(Math.round((px-50)/spacing),0,roads.entries.length-1)
   if(onLand(layout(key,region),px-spacing*region,py)||distance(target,[px,py])<4)moveTo(px,py,true)
  }
 }
 function select(index,focus){
  if(!focus&&post===index)return
  post=a.post=index
  el.dataset.post=post
  ;[x,y]=roads.points[roads.stops[post]]
  moveTo(x,y,true)
  if(focus&&!reduced())a.arrival=post
  else delete a.arrival
 }
 function dispose(){
  // A new map can rebind the same actor before the old view is cleaned up.
  if(a.canvas===canvas)a.canvas=a.ring=null
 }
 return {frame,measure,a,select,dispose}
}
export function arrive(view,id,focus,camera,follow,initial){
 const land=view.querySelector('.active'),el=land.querySelector('.path-guide'),key=id+view.dataset.region
 const count=land.querySelectorAll('.node.done').length
 const open=last?.key===key&&count>last.count
 const islands=archipelago(view,id,reduced,refresh,initial)
 const walker=el?traveler(view,el,id,open,focus,follow,islands):null
 if(!walker){actor=null;islands.interactions(null)}
 // Above the cloud line and in orbit, the horizon interprets the
 // forecast. Inherit the live lighting clock without surface precipitation.
 const high=id==='cloud'||id==='game'
 const effects=weatherPass(view,high?Object.assign(Object.create(sky),{weather:'calm'}):sky,initial)
 // The island canvas already composites the baked tiles, terrain and buildings.
 // Flatten it once offscreen at gesture resolution. The compositor then moves
 // this buffer with the pins, without copying the large source on every frame.
 const layers=Array.from(view.querySelectorAll('.island'),source=>({source,land:source.closest('.district')}))
 let frozen=false,restore,hiRes=false,settle,measuredWidth,lastZoom
 function freeze(){
  if(restore){clearTimeout(restore);restore=0}
  if(frozen)return
  frozen=true
  clearTimeout(settle);settle=0
  view.setAttribute('data-gesturing','')
  const width=Math.round(measuredWidth*1.2*pixelRatio(1.25))
  for(const layer of layers){
   const {source,land}=layer
   if(source.width<=width||land.classList.contains('offstage'))continue
   const cache=layer.cache??=document.createElement('canvas')
   const height=Math.round(width*source.height/source.width)
   if(cache.width!==width||cache.height!==height){cache.width=width;cache.height=height}
   const context=cache.getContext('2d')
   if(!context)continue
   context.globalCompositeOperation='copy'
   context.drawImage(source,0,0,width,height)
   cache.className='pan-cache'
   cache.setAttribute('aria-hidden','true')
   source.after(cache)
   source.style.visibility='hidden'
  }
 }
 function thaw(){
  restore=0;frozen=false
  for(const layer of layers){
   if(!layer.cache?.isConnected)continue
   layer.source.style.removeProperty('visibility')
   layer.cache.remove()
  }
  view.removeAttribute('data-gesturing')
  refresh(view)
 }
 function measure(z,pan,viewport,isletWidth,y,pinching){
  if(frozen&&!restore)restore=setTimeout(thaw,120)
  islands.measure(z,pan,viewport,isletWidth,y)
  measuredWidth=isletWidth
  if(settle&&(pinching||z!==lastZoom)){clearTimeout(settle);settle=0}
  lastZoom=z
  if(z>1.25)hiRes=true
  else if(hiRes&&!pinching&&!settle)settle=setTimeout(()=>{
   settle=0
   if(!view.isConnected)return
   hiRes=false
   walker?.measure(false,measuredWidth)
   refresh(view)
  },580)
  walker?.measure(hiRes,isletWidth)
 }
 let elapsed=0,painted=false
 function frame(t,dt){
  if(frozen&&!restore)return
  const still=reduced()
  elapsed+=dt
  // Keep walking and travel responsive. Sample ambient passes at half
  // rate when animation frames are already taking over 16 ms.
  // Smaller surfaces keep their regional scene updates while zooming.
  if(!still&&(mapBusy()||dt>.016)&&elapsed<.032&&painted&&!walker?.a.route.length&&!walker?.a.walk)return
  dt=elapsed;elapsed=0
  walker?.frame(t,dt)
  painted=true
  const light=effects.draw(t,dt,still)
  light.condition=sky.weather
  islands.paint(walker?.a,dt,t,light,hiRes)
 }
 measure(camera.z,camera.x,initial.width,initial.isletWidth,camera.y)
 frame(0,0)
 animate(view,frame,()=>{clearTimeout(restore);clearTimeout(settle);islands.dispose();effects.dispose();walker?.dispose()})
 if(open&&!reduced()){
  land.classList.add('unveiling')
  const newNode=land.querySelector('.node.ready')||land.querySelector('.boss')
  const bits=document.createElement('span');bits.className='sunburst';bits.textContent='✦  ·  ✧  ·  ✦';newNode.append(bits)
  bits.addEventListener('animationend',()=>bits.remove(),{once:true})
 }
 last={count,key}
 return {measure,freeze,select:walker?.select}
}
