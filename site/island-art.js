const districts={
  software:[['traffic bridge',24,49],['cache warehouse',40,23],['database silos',78,52],['API booth',50,75]],
  game:[['catapult',22,50],['sprite forge',36,23],['pendulum',79,30],['obstacle arena',52,67]],
  cloud:[['container dock',20,42],['server pods',53,20],['scaling turbine',80,30],['dispatch',51,69]]
}
export function islandArt(id,tier){
  if(id in districts)return './'+id+(id==='cloud'&&tier===3?'-3':'')+'.webp'
  return (id==='music'?'./':'./islands/')+id+(tier?'-'+tier:'')+'.webp'
}
// Landmark hit areas and motion paths share the sprite's projection.
export function industrialSpots(id,tier){
  return id==='cloud'&&tier===3?[['warehouse',26,42],['server pods',33,21],['turbine',86,24],['container crane',61,35]]:districts[id]
}
export function industry(id,tier){
  if(!(id in districts))return ''
  const port=id==='cloud'&&tier===3
  const spots=industrialSpots(id,tier)
  const buttons=spots.map(([name,x,y])=>`<button class="landmark" data-prop="${name}" aria-label="Explore ${name}" title="${name}" style="left:${x}%;top:${y}%;--origin:45%"><span></span></button>`).join('')
  const cargo=Array.from({length:2+tier},(_,i)=>`<i style="animation-delay:-${i*4.5/(2+tier)}s"></i>`).join('')
  const motion=id==='software'?`<div class="bridge-cars">${cargo}</div><i class="data-glow"></i>`:
    id==='game'?'<i class="sling"></i><i class="forge-light"></i><i class="pendulum"></i>':
    `<div class="${port?'shipping':'conveyor'}">${cargo}</div><i class="rotor ${port?'port':''}"></i>`
  return `<div class="moving-town" style="--pace:${4.5-.4*tier}s">${motion}</div>${buttons}`
}
