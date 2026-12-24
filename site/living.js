import {industrialSpots} from './island-art.js'
import {reduced} from './game.js'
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
// Original vector puppet. Separate limbs keep gestures legible at map scale.
export function sprig(pose='idle'){
 return `<svg viewBox="0 0 64 76" class="sprig ${pose}" aria-hidden="true" stroke="#553f2d" stroke-linejoin="round" stroke-width="2.1">
 <ellipse cx="32" cy="70" rx="21" ry="4" fill="#355c4638" stroke="none"/>
 <g class="body"><rect x="8" y="37" rx="5" width="20" height="23" fill="#bc793e"/>
 <g fill="#805236"><rect class="leg" x="21" y="56" width="10" height="13" rx="4"/><rect class="leg" x="35" y="56" width="10" height="13" rx="4"/></g>
 <path fill="#8ba978" d="M22 39Q12 47 18 60Q34 66 49 60L43 39Z"/><path fill="#fff0ce" d="M27 43H39L41 60H25Z"/>
 <path fill="#fff0ce" d="M18 44Q7 54 17 57L23 49Z"/><path class="arm" fill="#fff0ce" d="M43 45Q49 59 56 52Q60 46 47 41Z"/>
 <path fill="#c65436" d="M18 38Q32 44 46 37L44 46L33 47L22 55L18 50L25 46L17 44Z"/>
 <g class="head"><rect x="12" y="14" width="41" height="29" rx="14" fill="#ffe2b6"/>
 <path fill="#759c74" d="M12 24Q11 5 31 6Q50 5 52 24Z"/><path fill="#ffedc5" d="M5 22Q33 15 59 22Q66 28 31 25Q2 29 5 22Z"/>
 <path fill="#86b770" d="M31 12Q13 9 20 2Q30 1 31 12Q35 0 43 3Q44 10 31 12Z"/>
 <g class="eyes" fill="#3c3326"><ellipse cx="25" cy="32" rx="1.6" ry="2.6"/><ellipse cx="42" cy="32" rx="1.6" ry="2.6"/></g>
 <path d="M31 36Q34 39 37 36" stroke-linecap="round" fill="none"/><path stroke="#e49d79" stroke-width="3" d="M17 35h5m23 0h5"/></g></g></svg>`
}
export function guide(ps,n,j){
 if(j.get('sprig','always')!=='always')return ''
 const p=ps.find(p=>p.m.id===n.module)||ps[0]
 return `<div class="path-guide" aria-hidden="true" style="left:${p.sx+(p.sx>60?-10:10)}%;top:${p.sy+8}%">${sprig('wave')}</div>`
}
let last,prev
export function arrive(view,id,focus){
 const land=view.querySelector('.active'),el=land.querySelector('.path-guide'),key=id+view.dataset.region
 const count=land.querySelectorAll('.node.done').length
 const open=last?.key===key&&count>last.count
 if(el&&!reduced()){
  if(prev?.key===key&&focus){
   const r=el.parentElement
   el.animate([{transform:`translate(${(prev.x-parseFloat(el.style.left))*r.clientWidth/100}px,${(prev.y-parseFloat(el.style.top))*r.clientHeight/100}px)`},{transform:'none'}],{duration:680,easing:'ease-in-out'})
   el.firstChild.classList.add('walk')
  }
  prev={key,x:parseFloat(el.style.left),y:parseFloat(el.style.top)}
 }
 if(open&&!reduced()){
  land.classList.add('unveiling')
  const newNode=land.querySelector('.node.ready')||land.querySelector('.boss')
  const bits=document.createElement('span');bits.className='sunburst';bits.textContent='✦  ·  ✧  ·  ✦';newNode.append(bits)
  bits.addEventListener('animationend',()=>bits.remove(),{once:true})
 }
 last={count,key}
}
