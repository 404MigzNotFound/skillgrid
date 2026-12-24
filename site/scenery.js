import {plots,project} from './walkways.js'
import {industrialSpots} from './island-art.js'
import {boatHorn,reduced} from './game.js'

// Coordinates are percentages of the same 5:4 projection as the island renders.
// Keep the interactive layer separate so panning and quest selection still work.
const villages={
  cyber:['lighthouse','house','tower','house'],
  net:['tower','observatory','house','house'],
  trade:['pier','house','lighthouse','house'],
  ai:['observatory','greenhouse','castle','house']
}
const places=['west','hilltop','east','harbor']
function landmarks(id,tier){
  if(id==='music')return ['piano pavilion','concert hall','bell tower',tier===1||tier===2?'amphitheater':'vinyl studio']
  if(!tier)return villages[id]
  const order=(Object.keys(villages).indexOf(id)+tier)%4
  return [['castle','greenhouse','lighthouse','observatory'][order],
    tier===2?'tower':tier===3?'castle':'house',
    ['greenhouse','observatory','pier','castle'][order],tier===2?'greenhouse':'house']
}
export function decorations(id,tier){
  const industry=industrialSpots(id,tier)
  const spots=(industry?.map(([name])=>name)||landmarks(id,tier)).map((item,i)=>{
    const [x,y]=project(...plots[i],[74,71,77,52][i])
    const label=(industry?'':places[i]+' ')+(item==='tower'?'radio tower':item)
    const origin=item==='tower'?-18:item==='lighthouse'?-1:43
    return `<button type="button" data-prop="${item}" class="landmark" style="left:${x}%;top:${y}%;--origin:${origin}%" aria-label="Explore ${label}" title="${label}">
        <span aria-hidden="true"><i></i><i></i></span></button>`
  }).join('')
  const cargo=Array.from({length:2+tier},(_,i)=>`<i style="animation-delay:-${i*4.5/(2+tier)}s"></i>`).join('')
  const motion=id==='software'?`<div class="bridge-cars">${cargo}</div><i class="data-glow"></i>`:
    id==='game'?'<i class="sling"></i><i class="forge-light"></i><i class="pendulum"></i>':
    id==='cloud'?`<div class="${tier===3?'shipping':'conveyor'}">${cargo}</div><i class="rotor"></i>`:''
  return (motion?`<div class="moving-town" style="--pace:${4.5-.4*tier}s">${motion}</div>`:'')+spots
}
export function animateWorld(view){
  view.addEventListener('click',e=>{
    if(e.defaultPrevented)return
    const prop=e.target.closest('[data-prop]')
    if(!prop)return
    const kind=prop.dataset.prop
    const spot=prop.querySelector('span')
    prop.classList.add('awake')
    clearTimeout(prop.cooldown)
    prop.cooldown=setTimeout(()=>prop.classList.remove('awake'),850)
    if(kind==='boat')boatHorn()
    if(reduced()||kind==='gull')return
    const boat=kind==='boat',wave=kind==='tower'||kind==='bell tower'
    const count=wave?2:9
    for(let i=0;i<count;i++){
      const bit=document.createElement('i')
      bit.className=wave?'echo':boat?'splash':'glint'
      spot.append(bit)
      const angle=i*Math.PI*2/count,r=30+Math.random()*32
      const dx=Math.cos(angle)*r,dy=Math.sin(angle)*r*.64
      const frames=wave?[{transform:'scale(.2,.12)',opacity:1},{transform:'scale(9,5)',opacity:0}]:
        [{transform:'scale(.4)',opacity:1},
          {transform:`translate(${dx}px,${boat?-Math.abs(dy)-14:dy-20}px) rotate(120deg)`,offset:.52},
          {transform:`translate(${dx*1.3}px,${boat?8:dy-39}px) rotate(250deg)`,opacity:0}]
      const motion=bit.animate(frames,{duration:wave?1130:boat?690:940,delay:wave?i*190:i*16,easing:'ease-out',fill:'both'})
      motion.onfinish=motion.oncancel=()=>bit.remove()
    }
  })
}
