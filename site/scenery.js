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
  const music=id==='music'
  const coords=music?[[22,35],[52,29],[82,34],[54,65]]:[[26.3,35],[50,27],[74,37],[50,62]]
  const spots=landmarks(id,tier).map((item,i)=>{
    const [x,y]=coords[i]
    const label=places[i]+' '+(item==='tower'?'radio tower':item)
    const origin=item==='tower'?[1.5,1.5,14][i]:item==='lighthouse'?25:43
    return `<button type="button" data-prop="${item}" class="landmark" style="left:${x}%;top:${y}%;--origin:${origin}%" aria-label="Explore ${label}" title="${label}">
        <span aria-hidden="true"><i></i><i></i></span></button>`
  }).join('')
  // A feathered crop of each crown moves around its trunk, with the base
  // art behind it. Share the decoded image and defer offscreen art.
  const trees=music?[[32,23,6,17],[71,23,7,17],[91,45,7,16]]:[[16,42,11,15],[88,43,10,16],[60,65,8,12]]
  const foliage=trees.map(([x,y,w,h],i)=>`<i aria-hidden="true" class="crown-leaves" style="left:${x-w/2}%;top:${y-h/2}%;width:${w}%;height:${h}%;background-size:${10000/w}% ${10000/h}%;background-position:${100*(x-w/2)/(100-w)}% ${100*(y-h/2)/(100-h)}%;animation-delay:-${1.7*i}s"></i>`).join('')
  return foliage+spots
}
export function animateWorld(view){
  for(const scene of view.querySelectorAll('.scene')){
    const image=scene.querySelector('img')
    const load=()=>scene.style.setProperty('--art',`url("${image.src}")`)
    if(image.complete&&image.naturalWidth)load()
    else image.addEventListener('load',load,{once:true})
  }
  view.addEventListener('click',e=>{
    const prop=e.target.closest('[data-prop]')
    if(!prop)return
    const kind=prop.dataset.prop
    const spot=prop.querySelector('span')
    prop.classList.add('awake')
    clearTimeout(prop.cooldown)
    prop.cooldown=setTimeout(()=>prop.classList.remove('awake'),850)
    if(kind==='boat')boatHorn()
    if(reduced())return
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
