import {streets,walkTo} from './walkways.js'
import {industrialSpots} from './island-art.js'
import {reduced} from './game.js'
import {miniature} from './miniature.js'
import {animate,refresh} from './world.js'
const anchors=(id,tier)=>industrialSpots(id,tier)?.map(([,x,y])=>[6+.88*x,6+.87*y])||
 (id==='music'?[[25,36],[52,30],[79,35],[54,63]]:[[26,35],[50,27],[74,37],[50,62]])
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
 const spots=industrialSpots(id,tier)?.map(([,x,y])=>[x,y])||(id==='music'?[[22,35],[52,29],[82,34],[54,65]]:[[26,35],[50,27],[74,37],[50,62]])
 const here=spots.filter((_,i)=>ps[i]?.state==='done'||phase===4)
 const line=here.length>1?`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${here.map(([x,y])=>x+','+y).join(' L')+ (phase===4?' Z':'')}" /></svg>`:''
 return `<div aria-hidden="true" class="town-life ${id}">${line}${here.map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;animation-delay:-${i}s"><b>${decor[id][spots.findIndex(p=>p[0]===x&&p[1]===y)]}</b></i>`).join('')}
 ${['music','trade','game','ai'].includes(id)?Array.from({length:phase*2-3},(_,i)=>`<span style="left:${34+i*6}%;top:${60-5*Math.sin(i)}%;animation-delay:-${i*1.8}s"></span>`).join(''):''}</div>`
}
export function weather(mode,phase){
 if(mode==='off')return ''
 const date=new Date(),hour=date.getHours(),light=hour<7||hour>=18?'dusk':hour>=12?'noon':'morning'
 const effect=mode==='auto'?(light==='dusk'?'flies':['leaves','calm','rain','calm'][date.getDate()%4]):mode
 const season=date.getMonth()===11?'❄':date.getMonth()<5?'✿':'❧'
 return `<div class="climate ${light} ${['rain','flies','leaves'].includes(effect)?effect:'calm'}" aria-hidden="true">${Array.from({length:effect==='rain'?19:8},(_,i)=>`<i style="left:${8+i*29%85}%;top:${10+i*19%65}%;animation-delay:-${i*1.31}s"></i>`).join('')}${phase>=3?'<b>'+season+'</b>':''}</div>`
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
 return `<div class="path-guide" aria-hidden="true" data-post="${index}">${sprig()}</div><i class="walk-ring" aria-hidden="true" hidden></i>`
}
let last,actor
const limit=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
const angleDelta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const tilt=Math.sin(.46)
function traveler(el,key,earned,roads){
 const canvas=el.querySelector('canvas'),ground=el.parentElement,ring=ground.querySelector('.walk-ring')
 const paint=miniature(canvas),post=Number(el.dataset.post),stop=roads.stops[post],[x,y]=roads.points[stop]
 const fresh=actor?.key!==key
 if(fresh)actor={key,post,x,y,tx:x,ty:y,route:[],heading:x>50?-.49:.49,phase:0,walk:0,time:0,rest:0,manual:false}
 const a=actor
 let lastPaint=-1
 function moveTo(tx,ty,manual=false){
  a.route=walkTo(roads,a.x,a.y,tx,ty)
  ;[tx,ty]=a.route.at(-1)
  a.tx=tx;a.ty=ty;a.rest=0;a.manual=manual
  ring.style.left=tx+'%';ring.style.top=ty+'%'
  ring.hidden=reduced()||!manual
  refresh(canvas)
 }
 if(post!==a.post){a.post=post;moveTo(x,y)}
 else if(!fresh&&a.manual&&a.walk)moveTo(a.tx,a.ty,true)
 if(earned)a.celebrate=a.time+1.65
 // Measure movement on the ground plane, accounting for foreshortening and zoom.
 let sx,sz
 const measure=()=>{
  const m=canvas.offsetWidth/2.14
  sx=ground.clientWidth/(100*m)||1;sz=ground.clientHeight/(100*m*tilt)||1
 }
 measure()
 const resize=new ResizeObserver(measure)
 resize.observe(ground)
 function frame(t,dt){
  const still=reduced()
  if(still){a.x=a.tx;a.y=a.ty;a.walk=0;a.route=[];ring.hidden=true}
  a.time+=dt
  while(a.route.length&&Math.hypot(a.route[0][0]-a.x,a.route[0][1]-a.y)<.04)a.route.shift()
  const [tx,ty]=a.route[0]||[a.tx,a.ty]
  const dx=(tx-a.x)*sx,dz=(ty-a.y)*sz,len=Math.hypot(dx,dz)
  const moving=len>.005&&!still
  if(moving){
   const turn=angleDelta(a.heading,Math.atan2(dx,dz))
   a.heading+=limit(turn,-dt*11,dt*11)
   const speed=(a.route.length>1?1:Math.min(1,len*4))*Math.max(0,Math.cos(turn))
   a.walk+=limit(speed-a.walk,-dt*9,dt*6.5)
   const stride=Math.min(len,dt*2.06*a.walk)
   a.phase=(a.phase+stride/1.264)%1
   a.x+=stride*dx/(len*sx);a.y+=stride*dz/(len*sz)
   a.rest=0
  }else{
   a.x=a.tx;a.y=a.ty
   a.walk=Math.max(0,a.walk-dt*6)
   ring.hidden=true
   a.rest+=dt
   if(a.rest>.22)a.heading+=limit(angleDelta(a.heading,a.x>52?-.53:.46),-dt*5,dt*5)
   // A small out-and-back stroll keeps the guide near the quest until a player directs it.
   if(!still&&!a.manual&&a.rest>6.5){
    const home=Math.hypot(a.tx-x,a.ty-y)<.01
    const [px,py]=roads.points[roads.points[stop][2]??1]
    moveTo(home?px:x,home?py:y)
   }
  }
  el.style.left=a.x+'%';el.style.top=a.y+'%'
  const cheer=a.celebrate>a.time,wave=!a.manual&&a.time<1.65
  const mood=cheer?'cheer':wave?'wave':'idle'
  const gesture=still?0:(1-a.walk)*limit((cheer?a.celebrate-a.time:1.65-a.time)*3,0,1)
  const gap=moving||a.walk||cheer||wave?1/70:1/18
  if(still||t-lastPaint>=gap){
   lastPaint=t;paint({...a,mood,gesture})
  }
 }
 ground.addEventListener('click',e=>{
  if(!e.detail||e.defaultPrevented||e.target.closest('button:not(.landmark),a,input,summary'))return
  const box=ground.getBoundingClientRect()
  const px=100*(e.clientX-box.left)/box.width,py=100*(e.clientY-box.top)/box.height
  // Only accept points over the island. Roof taps land at the building entrance.
  if(Math.abs(px-50)/49+Math.abs(py-52)/43>1.04)return
  moveTo(px,py,true)
 })
 frame(0,0)
 animate(canvas,frame,()=>resize.disconnect())
}
export function arrive(view,id,focus){
 const land=view.querySelector('.active'),el=land.querySelector('.path-guide'),key=id+view.dataset.region
 const count=land.querySelectorAll('.node.done').length
 const open=last?.key===key&&count>last.count
 if(el)traveler(el,key,open,streets(id,Number(view.dataset.region)))
 else actor=null
 if(open&&!reduced()){
  land.classList.add('unveiling')
  const newNode=land.querySelector('.node.ready')||land.querySelector('.boss')
  const bits=document.createElement('span');bits.className='sunburst';bits.textContent='✦  ·  ✧  ·  ✦';newNode.append(bits)
  bits.addEventListener('animationend',()=>bits.remove(),{once:true})
 }
 last={count,key}
}
